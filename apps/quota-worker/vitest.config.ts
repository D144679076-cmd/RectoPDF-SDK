import { defineWorkersConfig } from '@cloudflare/vitest-pool-workers/config';

// Local Miniflare only: no Cloudflare account or network needed.
export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        singleWorker: true,
        miniflare: {
          compatibilityDate: '2025-01-01',
          kvNamespaces: ['QUOTA_KV'],
        },
      },
    },
  },
});
