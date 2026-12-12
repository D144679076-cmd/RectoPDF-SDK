/** All SQL lives here. Every statement is parameterised; nothing is built from user input. */

import { newId, sha256Hex } from './crypto';
import type { ActivationKind, PlanName } from './plans';

export interface SubscriptionRow {
  id: string;
  customer_id: string;
  plan: string;
  status: string;
  provider: string;
  provider_ref: string | null;
  period_end: number;
  created_at: number;
}

export interface ActivationRow {
  id: string;
  kind: ActivationKind;
  first_seen: number;
  last_seen: number;
}

/** What a bearer token resolves to. */
export interface TokenOwner {
  revokedAt: number | null;
  subscription: SubscriptionRow;
  org: string;
}

/** SHA-256 hex of a bearer token: the only form in which tokens are stored. */
export function tokenHash(token: string): Promise<string> {
  return sha256Hex(token);
}

/**
 * SHA-256 hex of a device id, scoped to the subscription so the same machine gets unrelated hashes
 * under different customers. The raw id is never stored.
 */
export function deviceHash(subscriptionId: string, deviceId: string): Promise<string> {
  return sha256Hex(`recto-device-v1\n${subscriptionId}\n${deviceId}`);
}

/** Resolve a token hash to its subscription and customer, or `null` when unknown. */
export async function findTokenOwner(db: D1Database, hash: string): Promise<TokenOwner | null> {
  const row = await db
    .prepare(
      `SELECT t.revoked_at AS revoked_at, c.org AS org,
              s.id, s.customer_id, s.plan, s.status, s.provider, s.provider_ref, s.period_end, s.created_at
         FROM tokens t
         JOIN subscriptions s ON s.id = t.subscription_id
         JOIN customers c ON c.id = s.customer_id
        WHERE t.token_hash = ?1`,
    )
    .bind(hash)
    .first<SubscriptionRow & { revoked_at: number | null; org: string }>();
  if (!row) return null;
  const { revoked_at, org, ...subscription } = row;
  return { revokedAt: revoked_at, org, subscription };
}

export interface NewSubscription {
  /** Reuse an existing customer; otherwise `email`/`org` create one. */
  customerId?: string;
  email?: string;
  org?: string;
  revenueAttested: boolean;
  plan: PlanName;
  provider: string;
  providerRef: string | null;
  periodEnd: number;
  domains: readonly string[];
  tokenHash: string;
  now: number;
  auditAction: string;
}

/** Ids of the rows created by {@link createSubscription}. */
export interface CreatedSubscription {
  customerId: string;
  subscriptionId: string;
}

/**
 * Create (customer +) subscription + domains + token + audit row in ONE atomic D1 batch.
 * The caller has already validated every field.
 */
export async function createSubscription(db: D1Database, s: NewSubscription): Promise<CreatedSubscription> {
  const customerId = s.customerId ?? newId();
  const subscriptionId = newId();
  const stmts: D1PreparedStatement[] = [];
  if (!s.customerId) {
    stmts.push(
      db
        .prepare('INSERT INTO customers (id, email, org, revenue_attested, created_at) VALUES (?1, ?2, ?3, ?4, ?5)')
        .bind(customerId, s.email ?? '', s.org ?? '', s.revenueAttested ? 1 : 0, s.now),
    );
  }
  stmts.push(
    db
      .prepare(
        `INSERT INTO subscriptions (id, customer_id, plan, status, provider, provider_ref, period_end, created_at)
         VALUES (?1, ?2, ?3, 'active', ?4, ?5, ?6, ?7)`,
      )
      .bind(subscriptionId, customerId, s.plan, s.provider, s.providerRef, s.periodEnd, s.now),
  );
  for (const host of s.domains) {
    stmts.push(db.prepare('INSERT INTO domains (subscription_id, host) VALUES (?1, ?2)').bind(subscriptionId, host));
  }
  stmts.push(
    db
      .prepare('INSERT INTO tokens (token_hash, subscription_id, created_at) VALUES (?1, ?2, ?3)')
      .bind(s.tokenHash, subscriptionId, s.now),
    auditStatement(db, s.now, subscriptionId, s.auditAction, `plan=${s.plan} provider=${s.provider}`),
  );
  await db.batch(stmts);
  return { customerId, subscriptionId };
}

/** True when a customer with this id exists. */
export async function customerExists(db: D1Database, id: string): Promise<boolean> {
  return (await db.prepare('SELECT 1 AS one FROM customers WHERE id = ?1').bind(id).first()) !== null;
}

/** The subscription's domain patterns, sorted. */
export async function listDomains(db: D1Database, subscriptionId: string): Promise<string[]> {
  const { results } = await db
    .prepare('SELECT host FROM domains WHERE subscription_id = ?1 ORDER BY host')
    .bind(subscriptionId)
    .all<{ host: string }>();
  return results.map((r) => r.host);
}

/** The subscription's activations, oldest first. */
export async function listActivations(db: D1Database, subscriptionId: string): Promise<ActivationRow[]> {
  const { results } = await db
    .prepare('SELECT id, kind, first_seen, last_seen FROM activations WHERE subscription_id = ?1 ORDER BY first_seen, id')
    .bind(subscriptionId)
    .all<ActivationRow>();
  return results;
}

export type RegisterResult = { ok: true; id: string; created: boolean } | { ok: false };

/**
 * Take (or re-use) an activation slot.
 *
 * A known device keeps its slot: `last_seen` is updated and nothing is counted. A new device is
 * inserted by ONE statement that only inserts while fewer than `limit` activations of that kind exist,
 * so concurrent requests cannot overshoot the limit (`limit === null` means unlimited).
 */
export async function registerActivation(
  db: D1Database,
  a: { subscriptionId: string; kind: ActivationKind; deviceHash: string; limit: number | null; now: number },
): Promise<RegisterResult> {
  const known = await db
    .prepare(
      `UPDATE activations SET last_seen = ?4
        WHERE subscription_id = ?1 AND kind = ?2 AND device_hash = ?3
        RETURNING id`,
    )
    .bind(a.subscriptionId, a.kind, a.deviceHash, a.now)
    .first<{ id: string }>();
  if (known) return { ok: true, id: known.id, created: false };

  const id = newId();
  const ins = await db
    .prepare(
      `INSERT OR IGNORE INTO activations (id, subscription_id, kind, device_hash, first_seen, last_seen)
       SELECT ?1, ?2, ?3, ?4, ?5, ?5
        WHERE ?6 IS NULL
           OR (SELECT COUNT(*) FROM activations WHERE subscription_id = ?2 AND kind = ?3) < ?6`,
    )
    .bind(id, a.subscriptionId, a.kind, a.deviceHash, a.now, a.limit)
    .run();
  if (ins.meta.changes === 1) return { ok: true, id, created: true };

  // Nothing inserted: the limit is reached, or a concurrent request just registered this very device.
  const raced = await db
    .prepare('SELECT id FROM activations WHERE subscription_id = ?1 AND kind = ?2 AND device_hash = ?3')
    .bind(a.subscriptionId, a.kind, a.deviceHash)
    .first<{ id: string }>();
  return raced ? { ok: true, id: raced.id, created: false } : { ok: false };
}

/** Delete one activation of `subscriptionId`; false when it does not exist (or belongs to another subscription). */
export async function deleteActivation(db: D1Database, subscriptionId: string, id: string): Promise<boolean> {
  const res = await db
    .prepare('DELETE FROM activations WHERE id = ?1 AND subscription_id = ?2')
    .bind(id, subscriptionId)
    .run();
  return res.meta.changes === 1;
}

function auditStatement(db: D1Database, at: number, subscriptionId: string | null, action: string, detail: string): D1PreparedStatement {
  return db
    .prepare('INSERT INTO audit (at, subscription_id, action, detail) VALUES (?1, ?2, ?3, ?4)')
    .bind(at, subscriptionId, action, detail);
}

/** Append an audit row. `detail` must not contain emails, org names, tokens or device ids. */
export async function audit(db: D1Database, at: number, subscriptionId: string | null, action: string, detail = ''): Promise<void> {
  await auditStatement(db, at, subscriptionId, action, detail).run();
}

/** True when a subscription with this id exists. */
export async function subscriptionExists(db: D1Database, id: string): Promise<boolean> {
  return (await db.prepare('SELECT 1 AS one FROM subscriptions WHERE id = ?1').bind(id).first()) !== null;
}

/**
 * Revoke every live token of a subscription and add one new token, atomically (one batch) with an audit row.
 * Returns how many tokens were revoked. Only the new token's hash is stored.
 */
export async function rotateTokens(db: D1Database, subscriptionId: string, newTokenHash: string, now: number, auditAction: string): Promise<number> {
  const results = await db.batch([
    db.prepare('UPDATE tokens SET revoked_at = ?2 WHERE subscription_id = ?1 AND revoked_at IS NULL').bind(subscriptionId, now),
    db.prepare('INSERT INTO tokens (token_hash, subscription_id, created_at) VALUES (?1, ?2, ?3)').bind(newTokenHash, subscriptionId, now),
    auditStatement(db, now, subscriptionId, auditAction, ''),
  ]);
  return results[0]?.meta.changes ?? 0;
}

/** Replace the subscription's whole domain list (and audit it) in one atomic batch. */
export async function replaceDomains(db: D1Database, subscriptionId: string, hosts: readonly string[], now: number): Promise<void> {
  await db.batch([
    db.prepare('DELETE FROM domains WHERE subscription_id = ?1').bind(subscriptionId),
    ...hosts.map((h) => db.prepare('INSERT INTO domains (subscription_id, host) VALUES (?1, ?2)').bind(subscriptionId, h)),
    auditStatement(db, now, subscriptionId, 'domains.replace', `count=${hosts.length}`),
  ]);
}
