import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env['CI'] ? 2 : 0,
  reporter: [
    ['html', { open: 'never' }],
    ['json', { outputFile: 'results/e2e-results.json' }],
    ['list'],
  ],
  use: {
    baseURL: 'http://localhost:9000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'npm run dev --prefix ../web-editor',
    port: 9000,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000, // quasar dev cold start (vite dep optimisation) can exceed 30s
  },
  snapshotDir: './snapshots',
});
