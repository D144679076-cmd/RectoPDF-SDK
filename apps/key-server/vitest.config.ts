import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineWorkersConfig, readD1Migrations } from '@cloudflare/vitest-pool-workers/config';

// Local Miniflare only: no Cloudflare account, network or real D1 database needed.
export default defineWorkersConfig(async () => {
  const migrations = await readD1Migrations(fileURLToPath(new URL('./migrations', import.meta.url)));
  // The committed TEST signing seed (a copy of pdf-editor-rust-core/tests/fixtures/license/test-ed25519.key).
  // Never a real key: the tests must not be able to mint release keys.
  const testSeed = readFileSync(fileURLToPath(new URL('./test/fixtures/test-ed25519.key', import.meta.url)), 'utf8').trim();
  return {
    test: {
      setupFiles: ['./test/apply-migrations.ts'],
      poolOptions: {
        workers: {
          singleWorker: true,
          miniflare: {
            compatibilityDate: '2025-01-01',
            d1Databases: ['DB'],
            bindings: { TEST_MIGRATIONS: migrations, TEST_SIGNING_SEED: testSeed },
          },
        },
      },
    },
  };
});
