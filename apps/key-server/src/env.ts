import type { TokenDelivery } from './delivery';
import type { Signer } from './signer';

/** Worker bindings and secrets. */
export interface Env {
  /** D1 database (schema in `migrations/`). */
  DB: D1Database;
  /** Secret: the 32-byte Ed25519 signing seed as 64 hex characters. Without it keys cannot be issued (500). */
  SIGNING_KEY_SEED?: string;
  /** Secret: guards `/admin/*`. Unset or shorter than 16 characters means every admin call fails (fail-closed). */
  ADMIN_TOKEN?: string;
  /**
   * Secret: the Polar webhook endpoint secret (`whsec_...`, copied from the Polar dashboard). Unset or shorter
   * than 16 characters means `POST /webhook/polar` fails closed with 500 `misconfigured`.
   */
  POLAR_WEBHOOK_SECRET?: string;
  /**
   * JSON object mapping the provider's product ids to plans, e.g. `{"<product id>":"dev"}`. Only `dev` and
   * `enterprise` are allowed. Unset or invalid: webhooks that need it fail with 500 `misconfigured`.
   */
  PRODUCT_PLAN_MAP?: string;
}

/** Injection points so tests control the clock and can swap the signer (task L1 plugs a sub-key signer here). */
export interface Deps {
  /** Current time in epoch milliseconds. */
  now: () => number;
  /** Overrides the signer normally built from `SIGNING_KEY_SEED`. */
  signer?: Signer;
  /** How a new customer's token is handed over. Defaults to {@link pendingDelivery}: nothing is sent. */
  delivery?: TokenDelivery;
}

/** Current Unix time in whole seconds. */
export function nowSeconds(deps: Deps): number {
  return Math.floor(deps.now() / 1000);
}

/** ISO-8601 UTC text of a Unix-seconds timestamp. */
export function iso(seconds: number): string {
  return new Date(seconds * 1000).toISOString();
}
