/**
 * Provider-agnostic billing layer (task K2).
 *
 * A payment provider (Polar, later Dodo, Lemon Squeezy, Paddle...) is an adapter that (1) verifies the
 * authenticity of a raw webhook request and (2) turns the provider's payload into a {@link BillingEvent}.
 * `src/billing.ts` consumes ONLY BillingEvents, so a new provider needs a new adapter and nothing else.
 */

import type { Env } from '../env';

/**
 * Subscription state as the business logic understands it.
 *
 * - `active`: paid, entitled until `currentPeriodEnd`.
 * - `canceled_at_period_end`: the customer canceled, but the paid period has not ended: still entitled
 *   until `currentPeriodEnd`.
 * - `past_due`: a renewal payment failed. Policy: keep what was already paid for, never extend.
 * - `paused` / `pending`: not entitled (paused by the customer; not yet paid / trial ended).
 * - `ended`: revoked or fully canceled: not entitled, immediately.
 */
export type BillingStatus = 'active' | 'canceled_at_period_end' | 'past_due' | 'paused' | 'pending' | 'ended';

/** A verified, normalised subscription event. */
export interface BillingEvent {
  /** Adapter name, e.g. `polar`. Stored as `subscriptions.provider`. */
  provider: string;
  /** Unique id of this delivery at the provider; replays carry the same id. */
  eventId: string;
  /** The provider's own event type, kept for the audit trail only. */
  eventType: string;
  /** When the described state was true at the provider, epoch milliseconds. Orders events of one subscription. */
  occurredAtMs: number;
  /** The provider's customer id. */
  customerRef: string;
  email: string | null;
  /** The best human or company name the payload offers, or `null`. */
  name: string | null;
  /** The provider's product id (mapped to a plan via `PRODUCT_PLAN_MAP`). */
  productRef: string;
  /** The provider's subscription id. */
  subscriptionRef: string;
  status: BillingStatus;
  /** End of the paid period, Unix seconds; `null` when the provider gave none (never for `active`). */
  currentPeriodEnd: number | null;
}

/** Why an authentic delivery produced no BillingEvent. */
export type IgnoredOutcome = 'ignored_event_type' | 'ignored_invalid_payload';

/** Result of {@link ProviderAdapter.parse}. */
export type Parsed =
  | { kind: 'event'; event: BillingEvent }
  | { kind: 'ignored'; eventId: string; eventType: string; outcome: IgnoredOutcome };

/** The raw, unparsed request an adapter works on. The body is the exact bytes that were signed. */
export interface WebhookInput {
  headers: Headers;
  body: Uint8Array;
}

/** Signature, timestamp or header check failed. Mapped to `401 invalid_signature`; never touches the DB. */
export class WebhookVerificationError extends Error {
  constructor(readonly reason: string) {
    super(reason);
    this.name = 'WebhookVerificationError';
  }
}

/** The provider's secret (or other required configuration) is missing. Mapped to `500 misconfigured`. */
export class ProviderConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProviderConfigError';
  }
}

export interface ProviderAdapter {
  /** Route name: `POST /webhook/<name>`. */
  readonly name: string;
  /** @throws ProviderConfigError when the webhook secret is not configured. Checked before the body is read. */
  requireConfig(env: Env): void;
  /**
   * Authenticate the request (signature + timestamp tolerance). Must not touch the database.
   * @throws WebhookVerificationError on any failure; ProviderConfigError when the secret is missing.
   */
  verify(input: WebhookInput, env: Env, nowSeconds: number): Promise<void>;
  /** Normalise an already verified request. Never throws: unusable payloads are reported as `ignored`. */
  parse(input: WebhookInput): Parsed;
}
