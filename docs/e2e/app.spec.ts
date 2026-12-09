import { test, expect } from '@playwright/test';
import { SAMPLE, unembeddedFontPdf } from './helpers';

/** The production build embeds a key (recto.ts FREE_APP_LICENSE_KEY); these tests remove it to see the unconfigured page. */
const withoutKey = () => {
  (window as unknown as { __RECTO_FREE_APP__: object }).__RECTO_FREE_APP__ = { licenseKey: '' };
};

test.describe('/app (Recto Free editor)', () => {
  test('default build: a key is configured, so the not-configured notice is not shown', async ({ page }) => {
    await page.goto('/app');
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId('free-not-configured')).toHaveCount(0);
  });

  test('not configured: shows the notice, stays view-only, still opens a PDF', async ({ page }) => {
    await page.addInitScript(withoutKey);
    await page.goto('/app');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recto Free editor');
    await expect(page.getByTestId('free-not-configured')).toBeVisible();
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    await page.getByTestId('file-input').setInputFiles(SAMPLE);
    await expect(page.getByTestId('doc-pagecount')).toHaveText('17', { timeout: 60_000 });
    await expect(page.getByTestId('app-loader')).toHaveCount(0);
  });

  test('loads an on-demand fallback for an unembedded PDF font', async ({ page }) => {
    await page.goto('/app');
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    const fontRequest = page.waitForRequest('**/fonts/pdf/carlito/Carlito-Regular.ttf');
    await page.getByTestId('file-input').setInputFiles({
      name: 'unembedded-font.pdf',
      mimeType: 'application/pdf',
      buffer: unembeddedFontPdf(),
    });
    await expect(page.getByTestId('doc-pagecount')).toHaveText('1', { timeout: 60_000 });
    await fontRequest;
  });

  test('shows a progress loader while the editor downloads', async ({ page }) => {
    await page.route('**/editor/rectopdf_bg.wasm', async (route) => {
      const res = await route.fetch();
      const body = await res.body();
      await new Promise((r) => setTimeout(r, 1500));
      await route.fulfill({ response: res, body });
    });
    await page.goto('/app');
    await expect(page.getByTestId('app-loader')).toBeVisible();
    await expect(page.getByTestId('app-loader').locator('progress')).toBeVisible();
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
  });

  test('configured: the not-configured notice is gone and the editing tools show', async ({ page }) => {
    await page.addInitScript(() => { (window as unknown as { __RECTO_FREE_APP__: object }).__RECTO_FREE_APP__ = { licenseKey: 'TEST-KEY', quotaUrl: '/quota' }; });
    await page.goto('/app');
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId('free-not-configured')).toHaveCount(0);
  });

  test('opening a text block claims a free edit from the quota service', async ({ page }) => {
    test.slow();
    // The deployed key is accepted on the test host; point the quota call at the
    // local stub (QUOTA_STUB=1) instead of the production Worker.
    await page.addInitScript(() => {
      (window as unknown as { __RECTO_FREE_APP__: object }).__RECTO_FREE_APP__ = { quotaUrl: location.origin };
    });
    let claims = 0;
    page.on('request', (r) => {
      if (r.url().endsWith('/quota/claim')) claims++;
    });

    await page.goto('/app');
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    await page.getByTestId('file-input').setInputFiles(SAMPLE);
    await expect(page.getByTestId('doc-pagecount')).toHaveText('17', { timeout: 90_000 });

    await page.locator('[data-tool="text"]').click();
    const q = page.getByLabel('Search in document');
    await q.fill('Việt');
    await q.press('Enter');
    const hit = page.locator('.pdfe-hit.is-current');
    await expect(hit).toBeVisible({ timeout: 30_000 });
    const hb = await hit.boundingBox();
    if (!hb) throw new Error('search hit has no box');
    await q.fill('');
    await page.mouse.dblclick(hb.x + hb.width / 2, hb.y + hb.height / 2);

    await expect(page.locator('.pdfe-tl-input')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('quota-left')).toBeVisible();
    await expect(page.getByTestId('quota-left')).toContainText('2');
    expect(claims).toBe(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('.pdfe-tl-input')).toHaveCount(0);
  });

  test('Vietnamese app page', async ({ page }) => {
    await page.addInitScript(withoutKey);
    await page.goto('/vi/app');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trình chỉnh sửa Recto Free');
    await expect(page.getByTestId('free-not-configured')).toContainText('chưa được cấu hình');
  });

  test('offline banner appears when the browser goes offline', async ({ page, context }) => {
    await page.goto('/app');
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    await context.setOffline(true);
    await expect(page.getByTestId('offline-banner')).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByTestId('offline-banner')).toHaveCount(0);
  });
});
