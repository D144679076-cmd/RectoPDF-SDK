/** SQL of the payment-webhook flow (task K2). Every statement is parameterised. Companion of `db.ts`. */

import type { PlanName } from './plans';

/** The subscription columns the webhook flow reads. */
export interface BillingSubscriptionRow {
  id: string;
  customer_id: string;
  plan: string;
  status: string;
  period_end: number;
  last_event_ms: number | null;
  provider_status: string | null;
}

export interface BillingCustomerRow {
  id: string;
  email: string;
  org: string;
}

/** The subscription the provider's subscription id maps to, or `null`. */
export function findBillingSubscription(db: D1Database, provider: string, providerRef: string): Promise<BillingSubscriptionRow | null> {
  return db
    .prepare(
      `SELECT id, customer_id, plan, status, period_end, last_event_ms, provider_status
         FROM subscriptions WHERE provider = ?1 AND provider_ref = ?2`,
    )
    .bind(provider, providerRef)
    .first<BillingSubscriptionRow>();
}

/** The customer the provider's customer id maps to, or `null`. */
export function findBillingCustomer(db: D1Database, provider: string, providerRef: string): Promise<BillingCustomerRow | null> {
  return db
    .prepare('SELECT id, email, org FROM customers WHERE provider = ?1 AND provider_ref = ?2')
    .bind(provider, providerRef)
    .first<BillingCustomerRow>();
}

/** The stored outcome of an already processed delivery, or `null` for a new one. */
export async function findWebhookOutcome(db: D1Database, provider: string, eventId: string): Promise<string | null> {
  const row = await db
    .prepare('SELECT outcome FROM webhook_events WHERE provider = ?1 AND event_id = ?2')
    .bind(provider, eventId)
    .first<{ outcome: string }>();
  return row ? row.outcome : null;
}

export interface WebhookRecord {
  provider: string;
  eventId: string;
  eventType: string;
  subscriptionId: string | null;
  outcome: string;
  now: number;
}

/**
 * The row that marks a delivery as processed. A plain INSERT on purpose: when a concurrent delivery of the
 * same event won the race, the UNIQUE constraint fails and the whole batch is rolled back.
 */
export function insertWebhookEvent(db: D1Database, r: WebhookRecord): D1PreparedStatement {
  return db
    .prepare('INSERT INTO webhook_events (provider, event_id, event_type, subscription_id, received_at, outcome) VALUES (?1, ?2, ?3, ?4, ?5, ?6)')
    .bind(r.provider, r.eventId, r.eventType, r.subscriptionId, r.now, r.outcome);
}

/** Re-evaluate a delivery that was recorded as `ignored_unknown_product` (the product map was fixed since). */
export function reopenWebhookEvent(db: D1Database, r: WebhookRecord): D1PreparedStatement {
  return db
    .prepare(
      `UPDATE webhook_events SET event_type = ?3, subscription_id = ?4, received_at = ?5, outcome = ?6
        WHERE provider = ?1 AND event_id = ?2 AND outcome = 'ignored_unknown_product'`,
    )
    .bind(r.provider, r.eventId, r.eventType, r.subscriptionId, r.now, r.outcome);
}

export interface NewBillingCustomer {
  id: string;
  email: string;
  org: string;
  provider: string;
  providerRef: string;
  now: number;
}

export function insertBillingCustomer(db: D1Database, c: NewBillingCustomer): D1PreparedStatement {
  return db
    .prepare('INSERT INTO customers (id, email, org, revenue_attested, created_at, provider, provider_ref) VALUES (?1, ?2, ?3, 0, ?4, ?5, ?6)')
    .bind(c.id, c.email, c.org, c.now, c.provider, c.providerRef);
}

/** Refresh the contact data of a webhook-managed customer (never touches community/manual customers). */
export function updateBillingCustomer(db: D1Database, id: string, provider: string, email: string, org: string): D1PreparedStatement {
  return db
    .prepare('UPDATE customers SET email = ?3, org = ?4 WHERE id = ?1 AND provider = ?2')
    .bind(id, provider, email, org);
}

export interface BillingSubscriptionState {
  plan: PlanName;
  /** K1 `status`: 'active' | 'past_due' | 'canceled'. */
  status: string;
  periodEnd: number;
  providerStatus: string;
  productRef: string;
  lastEventMs: number;
}

export function insertBillingSubscription(
  db: D1Database,
  s: BillingSubscriptionState & { id: string; customerId: string; provider: string; providerRef: string; now: number },
): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO subscriptions
         (id, customer_id, plan, status, provider, provider_ref, period_end, created_at, provider_status, provider_product_ref, last_event_ms)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`,
    )
    .bind(s.id, s.customerId, s.plan, s.status, s.provider, s.providerRef, s.periodEnd, s.now, s.providerStatus, s.productRef, s.lastEventMs);
}

/**
 * Apply a newer provider state to a subscription. The `last_event_ms` guard makes a concurrent, newer
 * event win even when two deliveries raced past the application-level check.
 */
export function updateBillingSubscription(db: D1Database, id: string, s: BillingSubscriptionState): D1PreparedStatement {
  return db
    .prepare(
      `UPDATE subscriptions
          SET plan = ?2, status = ?3, period_end = ?4, provider_status = ?5, provider_product_ref = ?6, last_event_ms = ?7
        WHERE id = ?1 AND (last_event_ms IS NULL OR last_event_ms <= ?7)`,
    )
    .bind(id, s.plan, s.status, s.periodEnd, s.providerStatus, s.productRef, s.lastEventMs);
}

/** The first token of a subscription: inserted only while the subscription has never had one (even a revoked one). */
export function insertFirstToken(db: D1Database, tokenHash: string, subscriptionId: string, now: number): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO tokens (token_hash, subscription_id, created_at)
       SELECT ?1, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM tokens WHERE subscription_id = ?2)`,
    )
    .bind(tokenHash, subscriptionId, now);
}

export function insertAuditRow(db: D1Database, at: number, subscriptionId: string | null, action: string, detail: string): D1PreparedStatement {
  return db
    .prepare('INSERT INTO audit (at, subscription_id, action, detail) VALUES (?1, ?2, ?3, ?4)')
    .bind(at, subscriptionId, action, detail);
}
