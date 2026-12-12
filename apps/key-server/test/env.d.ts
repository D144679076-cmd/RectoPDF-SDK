import type { D1Migration } from '@cloudflare/vitest-pool-workers/config';

declare module 'cloudflare:test' {
  interface ProvidedEnv {
    DB: D1Database;
    TEST_MIGRATIONS: D1Migration[];
    /** The committed TEST Ed25519 seed (64 hex characters). */
    TEST_SIGNING_SEED: string;
  }
}
