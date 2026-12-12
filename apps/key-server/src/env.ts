import type { Signer } from './signer';

/** Worker bindings and secrets. */
export interface Env {
  /** D1 database (schema in `migrations/`). */
  DB: D1Database;
  /** Secret: the 32-byte Ed25519 signing seed as 64 hex characters. Without it keys cannot be issued (500). */
  SIGNING_KEY_SEED?: string;
  /** Secret: guards `/admin/*`. Unset or shorter than 16 characters means every admin call fails (fail-closed). */
  ADMIN_TOKEN?: string;
}

/** Injection points so tests control the clock and can swap the signer (task L1 plugs a sub-key signer here). */
export interface Deps {
  /** Current time in epoch milliseconds. */
  now: () => number;
  /** Overrides the signer normally built from `SIGNING_KEY_SEED`. */
  signer?: Signer;
}

/** Current Unix time in whole seconds. */
export function nowSeconds(deps: Deps): number {
  return Math.floor(deps.now() / 1000);
}

/** ISO-8601 UTC text of a Unix-seconds timestamp. */
export function iso(seconds: number): string {
  return new Date(seconds * 1000).toISOString();
}
