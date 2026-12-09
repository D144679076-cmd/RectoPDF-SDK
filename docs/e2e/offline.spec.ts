import { test, expect, type Page } from '@playwright/test';
import { SAMPLE, unembeddedFontPdf } from './helpers';

/** Wait until the service worker is active AND controls this page. */
async function swControlled(page: Page) {
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 20_000 }).toBe(true);
}
/** Wait until the SW cache holds the heavy files (the page asks the worker to keep them). */
async function heavyCached(page: Page, files: string[]) {
  await expect.poll(async () => page.evaluate(async (fs) => {
    const names = (await caches.keys()).filter((k) => k.startsWith('recto-heavy-'));
    for (const n of names) { const c = await caches.open(n); const have = await Promise.all(fs.map((f) => c.match(f))); if (have.every(Boolean)) return true; }
    return false;
  }, files), { timeout: 60_000 }).toBe(true);
}

test.describe('offline', () => {
  test.beforeEach(({ browserName }) => {
    test.skip(browserName === 'webkit', 'Playwright WebKit does not run service workers reliably; covered on chromium and firefox');
  });

  test('after one visit: demo, /app and /docs work with the network off', async ({ page, context }) => {
    test.setTimeout(180_000);
    // 1. online visit: home + demo (viewer), editor tab, /app, a docs page
    await page.goto('/');
    await swControlled(page);
    await page.getByTestId('sample-btn').click();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await heavyCached(page, ['/demo/rectopdf_viewer_bg.wasm', '/demo/sample.pdf', '/demo/rectopdf_viewer.js']);
    await page.getByTestId('tab-editor').click();
    await expect(page.getByTestId('editor-host').getByTestId('doc-pagecount')).toHaveText('17', { timeout: 90_000 });
    await page.goto('/app');
    await swControlled(page);
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    await heavyCached(page, ['/editor/pdf-editor.js', '/editor/rectopdf_bg.wasm', '/editor/rectopdf.js']);
    await page.goto('/docs/guide/licensing');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // 2. go offline and reload everything
    await context.setOffline(true);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Edit PDFs in the browser/);
    await page.getByTestId('sample-btn').click();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await page.getByTestId('search-input').fill('Việt');
    await page.getByTestId('search-go').click();
    await expect(page.getByTestId('hit-count')).toContainText(/\d+\s*hits/, { timeout: 90_000 });

    await page.goto('/app');
    await expect(page.getByTestId('offline-banner')).toContainText("You're offline");
    await expect(page.getByTestId('offline-banner')).toContainText('editing needs a connection to count your free edits');
    await page.getByTestId('file-input').setInputFiles(SAMPLE);
    await expect(page.getByTestId('doc-pagecount')).toHaveText('17', { timeout: 60_000 });
    const q = page.getByLabel('Search in document');
    await q.fill('Việt');
    await q.press('Enter');
    await expect(page.locator('pdf-editor .pdfe-count, .pdfe-count').first()).toContainText(/\d/, { timeout: 30_000 });

    await page.goto('/docs/guide/licensing');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goto('/docs/recipes/open-and-render');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goto('/pricing');
    await expect(page.locator('#pricing .plan')).toHaveCount(3);
    await context.setOffline(false);
  });

  test('fallback fonts are cached on demand, not during service-worker install', async ({ page }) => {
    const fontPath = '/fonts/pdf/carlito/Carlito-Regular.ttf';
    await page.goto('/');
    await swControlled(page);
    const cachedBeforeOpen = await page.evaluate(async (path) => {
      for (const name of await caches.keys()) {
        if (await (await caches.open(name)).match(path)) return true;
      }
      return false;
    }, fontPath);
    expect(cachedBeforeOpen).toBe(false);

    const fontRequest = page.waitForRequest(`**${fontPath}`);
    await page.getByTestId('demo-file-input').setInputFiles({
      name: 'unembedded-font.pdf',
      mimeType: 'application/pdf',
      buffer: unembeddedFontPdf(),
    });
    await expect(page.getByTestId('page-count')).toHaveText('1', { timeout: 60_000 });
    await fontRequest;
    await expect.poll(() => page.evaluate(async (path) => {
      for (const name of await caches.keys()) {
        if (await (await caches.open(name)).match(path)) return true;
      }
      return false;
    }, fontPath)).toBe(true);
  });

  test('the manifest is installable-shaped: scope /app, standalone, icons', async ({ page }) => {
    await page.goto('/app');
    const m = await (await page.request.get('/manifest.webmanifest')).json();
    expect(m.display).toBe('standalone');
    expect(m.scope).toBe('/app');
    expect(m.start_url).toBe('/app');
    expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    for (const i of m.icons) expect((await page.request.get(i.src)).status()).toBe(200);
  });

  test('old caches are removed when the worker activates', async ({ page }) => {
    await page.addInitScript(() => { void caches.open('recto-shell-OLD'); void caches.open('recto-heavy-OLD'); });
    await page.goto('/');
    await swControlled(page);
    await expect.poll(() => page.evaluate(async () => (await caches.keys()).sort()), { timeout: 20_000 }).not.toContain('recto-shell-OLD');
    expect(await page.evaluate(async () => (await caches.keys()).includes('recto-heavy-OLD'))).toBe(false);
  });
});
