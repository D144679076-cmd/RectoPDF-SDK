/**
 * Polar (https://polar.sh) webhook adapter.
 *
 * Sources read on 2026-12-12 (fetched pages; no Polar account or API call was made):
 *  - https://polar.sh/docs/integrate/webhooks/delivery   headers, signature, secret encoding, 5 minute tolerance, retries
 *  - https://polar.sh/docs/integrate/webhooks/events      event names and their ordering
 *  - https://polar.sh/docs/integrate/webhooks/endpoints   dashboard setup
 *  - https://polar.sh/docs/api-reference/webhooks/subscription.updated   payload fields (Subscription schema)
 *  - https://polar.sh/docs/api-reference/subscriptions/get               Subscription fields and `status` enum
 *
 * VERIFIED against those pages: header names, `v1,<base64 HMAC-SHA256>` of `{id}.{timestamp}.{body}`, the
 * two secret encodings, `webhook-id` being stable across retries, the 5 minute tolerance, the event names, the
 * Subscription field names and the `status` values.
 *
 * UNVERIFIED (inferred, no real Polar delivery was ever inspected; confirm with a sandbox delivery):
 *  - that the top-level `timestamp` is the emission time of the event (used to order events);
 *  - that `status: "canceled"` without `ended_at` means "canceled, access until the period end";
 *  - that an ISO timestamp without a UTC offset is UTC;
 *  - that `current_period_end` is the end of the PAID period in every status.
 * Every mapping below that rests on one of these is marked UNVERIFIED.
 */

import type { Env } from '../env';
import { verifyStandardWebhook } from './standard-webhooks';
import { ProviderConfigError } from './types';
import type { BillingEvent, BillingStatus, Parsed, ProviderAdapter, WebhookInput } from './types';

const MIN_SECRET_CHARS = 16;
const MAX_REF_CHARS = 128;
const MAX_TEXT_CHARS = 512;

/** Subscription events handled; all of them carry the full Subscription object, so the `status` field decides. */
const SUBSCRIPTION_EVENTS: ReadonlySet<string> = new Set([
  'subscription.created',
  'subscription.active',
  'subscription.updated',
  'subscription.canceled',
  'subscription.uncanceled',
  'subscription.cycled',
  'subscription.past_due',
  'subscription.revoked',
  'subscription.paused',
  'subscription.resumed',
]);

type Obj = Record<string, unknown>;

function asObject(v: unknown): Obj | null {
  return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Obj) : null;
}

/** A non-empty trimmed string of at most `max` characters, else `null`. */
function text(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length > 0 && t.length <= max ? t : null;
}

/** Epoch milliseconds of an ISO-8601 date-time, else `null`. UNVERIFIED: a value without an offset is read as UTC. */
function time(v: unknown): number | null {
  if (typeof v !== 'string' || v.length > 64) return null;
  const withZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(v) ? v : `${v}Z`;
  const ms = Date.parse(withZone);
  return Number.isNaN(ms) ? null : ms;
}

function safeType(v: unknown): string {
  return typeof v === 'string' && /^[a-z0-9_.]{1,64}$/.test(v) ? v : 'unknown';
}

/**
 * Map Polar's subscription state onto {@link BillingStatus}.
 *
 * | Polar | normalised |
 * |---|---|
 * | event `subscription.revoked`, `status: incomplete_expired`, or `ended_at` already reached | `ended` |
 * | `active` / `trialing` with `cancel_at_period_end: true` | `canceled_at_period_end` |
 * | `active` / `trialing` | `active` |
 * | `canceled` (no `ended_at` yet) | `canceled_at_period_end` (UNVERIFIED: only the revoke event ends access, per the events page) |
 * | `past_due` / `unpaid` | `past_due` |
 * | `paused` | `paused` |
 * | `incomplete` / `trial_ended` | `pending` |
 * | anything else | `null` (payload is rejected rather than guessed) |
 */
export function mapPolarStatus(type: string, data: Obj, occurredAtMs: number): BillingStatus | null {
  const status = data['status'];
  const endedAt = time(data['ended_at']);
  if (type === 'subscription.revoked' || status === 'incomplete_expired' || (endedAt !== null && endedAt <= occurredAtMs)) return 'ended';
  switch (status) {
    case 'active':
    case 'trialing':
      return data['cancel_at_period_end'] === true ? 'canceled_at_period_end' : 'active';
    case 'canceled':
      return 'canceled_at_period_end';
    case 'past_due':
    case 'unpaid':
      return 'past_due';
    case 'paused':
      return 'paused';
    case 'incomplete':
    case 'trial_ended':
      return 'pending';
    default:
      return null;
  }
}

function ignored(input: WebhookInput, eventType: string, outcome: 'ignored_event_type' | 'ignored_invalid_payload'): Parsed {
  return { kind: 'ignored', eventId: input.headers.get('webhook-id') ?? '', eventType, outcome };
}

/** Normalise a verified Polar delivery. Pure; exported for tests. */
export function parsePolar(input: WebhookInput): Parsed {
  let root: Obj | null;
  try {
    root = asObject(JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(input.body)));
  } catch {
    root = null;
  }
  if (!root) return ignored(input, 'unparseable', 'ignored_invalid_payload');
  const type = safeType(root['type']);
  if (!SUBSCRIPTION_EVENTS.has(type)) return ignored(input, type, 'ignored_event_type');

  const data = asObject(root['data']);
  const customer = asObject(data?.['customer']);
  const product = asObject(data?.['product']);
  if (!data) return ignored(input, type, 'ignored_invalid_payload');

  // Ordering key. UNVERIFIED: the top-level `timestamp` is the event's emission time. One consistent source
  // is used on purpose (mixing `timestamp` and `modified_at` could order two events of one subscription wrongly).
  const occurredAtMs = time(root['timestamp']) ?? time(data['modified_at']) ?? time(data['created_at']);
  const subscriptionRef = text(data['id'], MAX_REF_CHARS);
  const customerRef = text(customer?.['id'] ?? data['customer_id'], MAX_REF_CHARS);
  const productRef = text(data['product_id'] ?? product?.['id'], MAX_REF_CHARS);
  if (occurredAtMs === null || !subscriptionRef || !customerRef || !productRef) return ignored(input, type, 'ignored_invalid_payload');

  const status = mapPolarStatus(type, data, occurredAtMs);
  if (status === null) return ignored(input, type, 'ignored_invalid_payload');

  let periodEndMs = time(data['current_period_end']);
  if (status === 'canceled_at_period_end') {
    // Never grant more than either date says: the paid period or the scheduled end, whichever is earlier.
    const endsAt = time(data['ends_at']);
    if (endsAt !== null) periodEndMs = periodEndMs === null ? endsAt : Math.min(periodEndMs, endsAt);
  }
  if (periodEndMs === null && (status === 'active' || status === 'canceled_at_period_end')) {
    return ignored(input, type, 'ignored_invalid_payload');
  }

  const event: BillingEvent = {
    provider: 'polar',
    eventId: input.headers.get('webhook-id') ?? '',
    eventType: type,
    occurredAtMs,
    customerRef,
    email: text(customer?.['email'], MAX_TEXT_CHARS),
    // `billing_name` is what the customer typed as invoice name (often the company); `name` is the person.
    name: text(customer?.['billing_name'], MAX_TEXT_CHARS) ?? text(customer?.['name'], MAX_TEXT_CHARS),
    productRef,
    subscriptionRef,
    status,
    currentPeriodEnd: periodEndMs === null ? null : Math.floor(periodEndMs / 1000),
  };
  return { kind: 'event', event };
}

function secretOf(env: Env): string {
  const secret = env.POLAR_WEBHOOK_SECRET;
  if (!secret || secret.length < MIN_SECRET_CHARS) throw new ProviderConfigError('POLAR_WEBHOOK_SECRET is not set (or too short)');
  return secret;
}

/**
 * The Polar adapter. Secret encoding (docs, "Delivery"): secrets generated on or after 2026-09-08 are plain
 * Standard Webhooks secrets (key = base64-decoded text after `whsec_`); earlier secrets use the UTF-8 bytes
 * of the whole `whsec_...` string as the key. Both keys are tried, like Polar's own SDK does, so the
 * maintainer does not have to know which scheme the endpoint uses.
 */
export const polarAdapter: ProviderAdapter = {
  name: 'polar',
  requireConfig(env: Env): void {
    secretOf(env);
  },
  async verify(input: WebhookInput, env: Env, nowSeconds: number): Promise<void> {
    await verifyStandardWebhook({
      headers: input.headers,
      body: input.body,
      secret: secretOf(env),
      encodings: ['base64', 'utf8'],
      nowSeconds,
    });
  },
  parse: parsePolar,
};
