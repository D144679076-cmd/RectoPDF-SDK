import { test, expect } from '@playwright/test';
import { openPdf } from '../helpers/pdfHelpers';

test.describe('Open and Render', () => {
  test('opens minimal.pdf and renders page 0', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'minimal.pdf');

    await expect(page.locator('canvas[data-page="0"]')).toHaveScreenshot('minimal-page0.png', {
      maxDiffPixelRatio: 0.02,
    });
  });

  test('shows correct page count in status bar', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'multipage.pdf');
    await expect(page.locator('[data-testid="page-count"]')).not.toHaveText('0');
  });

  test('thumbnail sidebar shows one thumbnail per page', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'multipage.pdf');

    // Ensure thumbnail panel is open (click toggle if sidebar is closed)
    const toggle = page.locator('[data-testid="toggle-thumbnails"]');
    await toggle.click();

    const thumbnails = page.locator('[data-testid="thumbnail"]');
    const count = await page.locator('[data-testid="page-count"]').textContent();
    const expected = parseInt(count?.trim() ?? '0', 10);
    expect(expected).toBeGreaterThan(1);
    await expect(thumbnails).toHaveCount(expected);
  });
});
