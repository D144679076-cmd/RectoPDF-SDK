/**
 * Billing business logic (task K2). Consumes ONLY normalised {@link BillingEvent}s, never a provider payload.
 *
 * Contract:
 *  - Idempotent: a delivery id that was already processed changes nothing (`duplicate`).
 *  - Ordered: an event older than the newest one applied to the same subscription is recorded and ignored.
 *  - Atomic: the state change, the idempotency row and the audit row are ONE D1 batch.
 *  - No secrets: the bearer token of a new customer is returned to the caller in memory only; the database
 *    holds its SHA-256 hash.
 */

import { generateToken, newId } from './crypto';
import {
  findBillingCustomer,
  findBillingSubscription,
  findWebhookOutcome,
  insertAuditRow,
  insertBillingCustomer,
  insertBillingSubscription,
  insertFirstToken,
  insertWebhookEvent,
  reopenWebhookEvent,
  updateBillingCustomer,
  updateBillingSubscription,
} from './db-billing';
import type { BillingSubscriptionRow, BillingSubscriptionState } from './db-billing';
import { tokenHash } from './db';
import { licenseeFor } from './licensee';
import type { PaidPlanName } from './product-map';
import type { BillingEvent } from './providers/types';
import { plausibleEmail } from './validation';

/** What happened to one delivery. Stored as `webhook_events.outcome` (`duplicate` is never stored). */
export type BillingOutcome =
  | 'created'
  | 'updated'
  | 'ignored_stale'
  | 'ignored_unknown_product'
  | 'ignored_event_type'
  | 'ignored_invalid_payload'
  | 'duplicate';

/** A token minted for a subscription that just became entitled for the first time. In memory only. */
export interface IssuedToken {
  token: string;
  email: string;
  plan: PaidPlanName;
  subscriptionId: string;
}

export interface ProcessResult {
  outcome: BillingOutcome;
  subscriptionId: string | null;
  issued: IssuedToken | null;
}

/** K1 `subscriptions.status` values. */
type AccessStatus = 'active' | 'past_due' | 'canceled';

/** The part of a stored subscription the decision needs. */
export interface ExistingSubscription {
  status: string;
  periodEnd: number;
  lastEventMs: number | null;
  providerStatus: string | null;
}

export type Decision = { kind: 'stale' } | { kind: 'apply'; status: AccessStatus; periodEnd: number };

/**
 * Decide what an event does to a subscription (pure; `now` is Unix seconds).
 *
 * Ordering: an event older than `lastEventMs` is stale. An event with the SAME timestamp is applied (the
 * provider sends several events for one change, all with one snapshot), except that a subscription that has
 * `ended` is never resurrected by a tie.
 *
 * | event status | stored `status` | `period_end` |
 * |---|---|---|
 * | `active`, `canceled_at_period_end` | `active` | the provider's period end |
 * | `ended` | `canceled` (immediately) | unchanged |
 * | `past_due` on an `active` subscription | stays `active` | `min(stored, provider's)`: kept, never extended |
 * | `past_due` otherwise | unchanged (a new subscription starts on hold: `past_due`) | unchanged |
 * | `paused`, `pending` | `past_due` (on hold, no keys) unless already `canceled` | unchanged |
 */
export function decide(existing: ExistingSubscription | null, ev: BillingEvent, now: number): Decision {
  if (existing && existing.lastEventMs !== null) {
    if (ev.occurredAtMs < existing.lastEventMs) return { kind: 'stale' };
    if (ev.occurredAtMs === existing.lastEventMs && existing.providerStatus === 'ended') return { kind: 'stale' };
  }
  const keepEnd = existing?.periodEnd ?? ev.currentPeriodEnd ?? now;
  switch (ev.status) {
    case 'active':
    case 'canceled_at_period_end':
      return { kind: 'apply', status: 'active', periodEnd: ev.currentPeriodEnd ?? keepEnd };
    case 'ended':
      return { kind: 'apply', status: 'canceled', periodEnd: keepEnd };
    case 'past_due':
      if (!existing) return { kind: 'apply', status: 'past_due', periodEnd: keepEnd };
      if (existing.status === 'active') {
        return { kind: 'apply', status: 'active', periodEnd: Math.min(existing.periodEnd, ev.currentPeriodEnd ?? existing.periodEnd) };
      }
      return { kind: 'apply', status: existing.status as AccessStatus, periodEnd: existing.periodEnd };
    case 'paused':
    case 'pending':
      return { kind: 'apply', status: existing?.status === 'canceled' ? 'canceled' : 'past_due', periodEnd: keepEnd };
  }
}

function auditDetail(ev: BillingEvent, extra = ''): string {
  return `provider=${ev.provider} type=${ev.eventType} status=${ev.status}${extra}`;
}

/**
 * Process one verified event. See the module comment for the guarantees.
 *
 * `plan` is the plan the event's product maps to, or `undefined` when the product is unknown (the event is then
 * recorded as `ignored_unknown_product` and changes nothing else). A delivery that was recorded as
 * `ignored_unknown_product` earlier is evaluated again, so fixing `PRODUCT_PLAN_MAP` and using the provider's
 * "resend" works; every other replay is a no-op.
 */
export async function processBillingEvent(
  db: D1Database,
  ev: BillingEvent,
  plan: PaidPlanName | undefined,
  now: number,
): Promise<ProcessResult> {
  const previous = await findWebhookOutcome(db, ev.provider, ev.eventId);
  if (previous !== null && previous !== 'ignored_unknown_product') return { outcome: 'duplicate', subscriptionId: null, issued: null };
  const reopen = previous !== null;

  const record = (outcome: BillingOutcome, subscriptionId: string | null) => {
    const r = { provider: ev.provider, eventId: ev.eventId, eventType: ev.eventType, subscriptionId, outcome, now };
    return reopen ? reopenWebhookEvent(db, r) : insertWebhookEvent(db, r);
  };

  if (plan === undefined) {
    if (!reopen) await db.batch([record('ignored_unknown_product', null), insertAuditRow(db, now, null, 'webhook.ignored_unknown_product', auditDetail(ev))]);
    return { outcome: 'ignored_unknown_product', subscriptionId: null, issued: null };
  }

  // A concurrent delivery for the same new subscription (Polar sends `created` and `active` back to back) can
  // win a UNIQUE index between our read and our batch; the batch then rolls back as a whole and we re-read once.
  for (let attempt = 0; ; attempt++) {
    const sub = await findBillingSubscription(db, ev.provider, ev.subscriptionRef);
    const decision = decide(
      sub && { status: sub.status, periodEnd: sub.period_end, lastEventMs: sub.last_event_ms, providerStatus: sub.provider_status },
      ev,
      now,
    );
    try {
      if (decision.kind === 'stale') {
        await db.batch([record('ignored_stale', sub?.id ?? null), insertAuditRow(db, now, sub?.id ?? null, 'webhook.ignored_stale', auditDetail(ev))]);
        return { outcome: 'ignored_stale', subscriptionId: sub?.id ?? null, issued: null };
      }
      return await apply(db, ev, plan, now, sub, decision, record);
    } catch (e) {
      if (!reopen && (await findWebhookOutcome(db, ev.provider, ev.eventId)) !== null) {
        return { outcome: 'duplicate', subscriptionId: null, issued: null };
      }
      if (attempt >= 1) throw e;
    }
  }
}

async function apply(
  db: D1Database,
  ev: BillingEvent,
  plan: PaidPlanName,
  now: number,
  sub: BillingSubscriptionRow | null,
  decision: Extract<Decision, { kind: 'apply' }>,
  record: (outcome: BillingOutcome, subscriptionId: string | null) => D1PreparedStatement,
): Promise<ProcessResult> {
  const state: BillingSubscriptionState = {
    plan,
    status: decision.status,
    periodEnd: decision.periodEnd,
    providerStatus: ev.status,
    productRef: ev.productRef,
    lastEventMs: ev.occurredAtMs,
  };
  const email = plausibleEmail(ev.email);
  const hasIdentity = ev.name !== null || ev.email !== null;
  const outcome: BillingOutcome = sub ? 'updated' : 'created';
  const stmts: D1PreparedStatement[] = [];

  let subscriptionId: string;
  let customerEmail: string;
  if (sub) {
    subscriptionId = sub.id;
    const customer = await findBillingCustomer(db, ev.provider, ev.customerRef);
    customerEmail = email ?? customer?.email ?? '';
    // Keep the contact data current; the licensee only changes when the provider still sends a name or email.
    if (customer && customer.id === sub.customer_id) {
      stmts.push(updateBillingCustomer(db, customer.id, ev.provider, customerEmail, hasIdentity ? licenseeFor(ev.name, email) : customer.org));
    }
    stmts.push(updateBillingSubscription(db, sub.id, state));
  } else {
    subscriptionId = newId();
    const customer = await findBillingCustomer(db, ev.provider, ev.customerRef);
    customerEmail = email ?? customer?.email ?? '';
    let customerId: string;
    if (customer) {
      customerId = customer.id;
      stmts.push(updateBillingCustomer(db, customer.id, ev.provider, customerEmail, hasIdentity ? licenseeFor(ev.name, email) : customer.org));
    } else {
      customerId = newId();
      stmts.push(insertBillingCustomer(db, { id: customerId, email: customerEmail, org: licenseeFor(ev.name, email), provider: ev.provider, providerRef: ev.customerRef, now }));
    }
    stmts.push(insertBillingSubscription(db, { ...state, id: subscriptionId, customerId, provider: ev.provider, providerRef: ev.subscriptionRef, now }));
  }

  // The first time a subscription is entitled it gets its token (never earlier: a checkout that is still
  // `incomplete` has nothing to hand over). `NOT EXISTS` makes concurrent first events mint only one.
  let tokenIndex = -1;
  let token = '';
  if (decision.status === 'active') {
    token = generateToken();
    tokenIndex = stmts.length;
    stmts.push(insertFirstToken(db, await tokenHash(token), subscriptionId, now));
  }
  stmts.push(record(outcome, subscriptionId), insertAuditRow(db, now, subscriptionId, `webhook.${outcome}`, auditDetail(ev, ` plan=${plan}`)));

  const results = await db.batch(stmts);
  const issuedNow = tokenIndex >= 0 && results[tokenIndex]?.meta.changes === 1;
  return {
    outcome,
    subscriptionId,
    issued: issuedNow ? { token, email: customerEmail, plan, subscriptionId } : null,
  };
}

/** Record a verified delivery that carries no usable event (`ignored_event_type` / `ignored_invalid_payload`). */
export async function recordIgnoredDelivery(
  db: D1Database,
  r: { provider: string; eventId: string; eventType: string; outcome: BillingOutcome },
  now: number,
): Promise<BillingOutcome> {
  if ((await findWebhookOutcome(db, r.provider, r.eventId)) !== null) return 'duplicate';
  try {
    await db.batch([
      insertWebhookEvent(db, { ...r, subscriptionId: null, now }),
      insertAuditRow(db, now, null, `webhook.${r.outcome}`, `provider=${r.provider} type=${r.eventType}`),
    ]);
  } catch (e) {
    if ((await findWebhookOutcome(db, r.provider, r.eventId)) !== null) return 'duplicate';
    throw e;
  }
  return r.outcome;
}
