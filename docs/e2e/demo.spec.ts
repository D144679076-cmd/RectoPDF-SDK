import { test, expect, type Page } from '@playwright/test';
import { join } from 'node:path';
import { SAMPLE, unembeddedFontPdf } from './helpers';

const ENCRYPTED = join(process.cwd(), 'e2e/fixtures/encrypted_aes256.pdf');

/** Fraction of non-white pixels of the demo canvas (read-only measurement). */
async function inkRatio(page: Page): Promise<number> {
  return page.getByTestId('demo-canvas').evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let ink = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i]! < 200 || d[i + 1]! < 200 || d[i + 2]! < 200) ink++;
    return ink / (d.length / 16);
  });
}

test.describe('demo viewer tab', () => {
  // Routes cannot intercept requests that go through the service worker, so these tests run without it (offline.spec.ts covers the SW).
  test.use({ serviceWorkers: 'block' });

  test('sample: 17 pages, canvas painted, paging, search, text panel', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('sample-btn').click();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await expect(page.getByTestId('page-current')).toHaveText('1');
    await expect(page.getByTestId('page-skeleton')).toHaveCount(0);
    expect(await inkRatio(page)).toBeGreaterThan(0.01);
    await page.getByTestId('next').click();
    await expect(page.getByTestId('page-current')).toHaveText('2');
    expect(await inkRatio(page)).toBeGreaterThan(0.005);
    await page.getByTestId('prev').click();
    await expect(page.getByTestId('page-current')).toHaveText('1');
    await page.getByTestId('search-input').fill('Việt');
    await page.getByTestId('search-go').click();
    await expect(page.getByTestId('hit-count')).toContainText(/\d+\s*hits/, { timeout: 90_000 });
    await expect(page.locator('.hit-rect').first()).toBeVisible();
    await page.getByTestId('text-summary').click();
    await expect(page.getByTestId('demo-text')).toContainText('Tiếng Việt');
    await expect(page.getByTestId('credit')).toContainText('CC BY-SA 4.0');
    await page.getByTestId('search-input').fill('zzzqqqxx');
    await page.getByTestId('search-go').click();
    await expect(page.getByTestId('hit-count')).toContainText('No matches', { timeout: 90_000 });
  });

  test('a non-PDF shows a friendly error', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('demo-file-input').setInputFiles({ name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('hello, I am just text') });
    await expect(page.getByTestId('demo-error')).toContainText("doesn't look like a PDF");
    await expect(page.getByTestId('page-count')).toBeHidden();
  });

  test('an encrypted PDF tells the user to use the full SDK', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('demo-file-input').setInputFiles(ENCRYPTED);
    await expect(page.getByTestId('demo-error')).toContainText('password-protected', { timeout: 60_000 });
    await expect(page.getByTestId('demo-error')).toContainText('full SDK');
  });

  test('own file via the file picker renders', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('demo-file-input').setInputFiles(SAMPLE);
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await expect(page.getByTestId('credit')).toBeHidden();
  });

  test('loads an on-demand fallback for an unembedded PDF font', async ({ page }) => {
    await page.goto('/');
    const fontRequest = page.waitForRequest('**/fonts/pdf/carlito/Carlito-Regular.ttf');
    await page.getByTestId('demo-file-input').setInputFiles({
      name: 'unembedded-font.pdf',
      mimeType: 'application/pdf',
      buffer: unembeddedFontPdf(),
    });
    await expect(page.getByTestId('page-count')).toHaveText('1', { timeout: 60_000 });
    await fontRequest;
    expect(await inkRatio(page)).toBeGreaterThan(0.0005);
  });

  test('engine load shows a progress bar and compile state, then disappears; page box keeps its size', async ({ page }) => {
    // Slow the WASM down so the loader is observable (throttling via route; the body is still the real file).
    await page.route('**/demo/rectopdf_viewer_bg.wasm', async (route) => {
      const res = await route.fetch();
      const body = await res.body();
      await new Promise((r) => setTimeout(r, 1500));
      await route.fulfill({ response: res, body });
    });
    await page.goto('/');
    await page.getByTestId('sample-btn').click();
    const loader = page.getByTestId('engine-loader');
    await expect(loader).toBeVisible();
    await expect(loader).toHaveAttribute('role', 'status');
    await expect(page.getByTestId('engine-progress')).toBeVisible();
    await expect(page.getByTestId('engine-mb')).toContainText('MB');
    const box = page.getByTestId('page-box');
    const before = await box.boundingBox();
    await expect(page.getByTestId('page-skeleton')).toBeVisible();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await expect(loader).toHaveCount(0);
    await expect(page.getByTestId('page-skeleton')).toHaveCount(0);
    const after = await box.boundingBox();
    expect(Math.abs(after!.width - before!.width)).toBeLessThan(1);
    expect(Math.abs(after!.height - before!.height)).toBeLessThan(Math.max(2, before!.height * 0.06)); // A4 default vs. real page ratio
  });

  test('a failed engine download shows an error with a retry that recovers', async ({ page }) => {
    let fail = true;
    await page.route('**/demo/rectopdf_viewer_bg.wasm', (route) => (fail ? route.abort() : route.continue()));
    await page.goto('/');
    await page.getByTestId('sample-btn').click();
    await expect(page.getByTestId('demo-error')).toContainText("Couldn't load the viewer engine", { timeout: 30_000 });
    fail = false;
    await page.getByTestId('retry').click();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
  });

  test('no layout shift while the page renders', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries() as unknown as { hadRecentInput: boolean; value: number }[]) if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.getByTestId('sample-btn').scrollIntoViewIfNeeded();
    await page.getByTestId('sample-btn').click();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await page.waitForTimeout(500);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.1);
  });
});
