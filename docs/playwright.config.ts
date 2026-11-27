import { defineConfig, devices } from '@playwright/test';

/**
 * E2E tests run against the BUILT site (`npm run build`) served by scripts/docs-serve.mjs, which mimics Cloudflare
 * Pages (clean URLs, application/wasm). Real UI only (R19): tests click, type, press keys and choose files.
 * Environment on this machine: LD_LIBRARY_PATH=$HOME/.cache/pdfe-pw-libs/root/usr/lib/x86_64-linux-gnu PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 2,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'off', serviceWorkers: 'allow' },
  webServer: {
    command: 'QUOTA_STUB=1 node ../scripts/docs-serve.mjs 4173',
    url: 'http://localhost:4173/pricing',
    reuseExistingServer: true,
    timeout: 20_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
