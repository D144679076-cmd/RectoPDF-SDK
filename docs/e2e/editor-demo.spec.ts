import { test, expect } from '@playwright/test';
import { unembeddedFontPdf } from './helpers';

test.describe('demo editor tab (real <pdf-editor>, Free mode)', () => {
  test.use({ serviceWorkers: 'block' });

  test('shows a progress loader while the editor downloads, then the editor', async ({ page }) => {
    await page.route('**/editor/rectopdf_bg.wasm', async (route) => {
      const res = await route.fetch();
      const body = await res.body();
      await new Promise((r) => setTimeout(r, 1500));
      await route.fulfill({ response: res, body });
    });
    await page.goto('/');
    await page.getByTestId('tab-editor').click();
    const loader = page.getByTestId('editor-loader');
    await expect(loader).toBeVisible();
    await expect(loader).toHaveAttribute('role', 'status');
    await expect(loader.locator('progress')).toBeVisible();
    await expect(loader).toHaveCount(0, { timeout: 60_000 });
    await expect(page.getByTestId('editor-host').locator('pdf-editor')).toBeVisible();
  });

  test('same sample loads, thumbnails appear, search works, save downloads a file that reopens with 17 pages', async ({ page }, info) => {
    await page.goto('/');
    await page.getByTestId('tab-editor').click();
    await page.getByTestId('sample-btn').click();
    const ed = page.getByTestId('editor-host');
    await expect(ed.getByTestId('doc-pagecount')).toHaveText('17', { timeout: 90_000 });
    await expect(ed.locator('.pdfe-thumb')).toHaveCount(17);
    await expect(ed.locator('.pdfe-thumb-img').first()).toBeVisible();

    const q = ed.getByLabel('Search in document');
    await q.fill('Việt');
    await q.press('Enter');
    await expect(ed.locator('.pdfe-count')).toContainText(/\d/, { timeout: 30_000 });

    const [dl] = await Promise.all([page.waitForEvent('download'), ed.locator('[data-action=save]').click()]);
    const path = info.outputPath('saved.pdf');
    await dl.saveAs(path);
    expect(dl.suggestedFilename()).toMatch(/\.pdf$/i);

    // Reopen the saved file through the Viewer tab's file picker and check the page count.
    await page.getByTestId('tab-viewer').click();
    await page.getByTestId('demo-file-input').setInputFiles(path);
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
  });

  test('loads an on-demand fallback for an unembedded PDF font', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('tab-editor').click();
    await expect(page.locator('pdf-editor')).toBeVisible({ timeout: 60_000 });
    const fontRequest = page.waitForRequest('**/fonts/pdf/carlito/Carlito-Regular.ttf');
    await page.getByTestId('demo-file-input').setInputFiles({
      name: 'unembedded-font.pdf',
      mimeType: 'application/pdf',
      buffer: unembeddedFontPdf(),
    });
    await expect(page.getByTestId('editor-host').getByTestId('doc-pagecount')).toHaveText('1', { timeout: 90_000 });
    await fontRequest;
  });

  test('pages render through the SDK render worker (data-render-worker="on")', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('tab-editor').click();
    await page.getByTestId('sample-btn').click();
    const ed = page.getByTestId('editor-host');
    await expect(ed.getByTestId('doc-pagecount')).toHaveText('17', { timeout: 90_000 });
    await expect(ed.locator('.pdfe-root')).toHaveAttribute('data-render-worker', 'on', { timeout: 30_000 });
  });

  test('switching tabs keeps one shared drop zone and the sample works in both', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('sample-btn').click();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await page.getByTestId('tab-editor').click();
    await expect(page.getByTestId('editor-host').getByTestId('doc-pagecount')).toHaveText('17', { timeout: 90_000 });
    await expect(page.getByTestId('demo-dropzone')).toHaveCount(1);
  });

  test('editor tab is read-only on purpose (tools="view", no text tool)', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('tab-editor').click();
    const ed = page.getByTestId('editor-host').locator('pdf-editor');
    await expect(ed).toBeVisible({ timeout: 60_000 });
    await expect(ed).toHaveAttribute('tools', 'view');
    await expect(ed.locator('[data-tool="text"]')).toHaveCount(0);
    await expect(page.getByTestId('editor-pane')).toContainText('Free mode');
  });

  test('editor tab is keyboard reachable', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('tab-viewer').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('tab-editor')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('tab-editor')).toBeFocused();
  });
});
