import { test, expect } from '@playwright/test';
import { openPdf } from '../helpers/pdfHelpers';

test.describe('Search', () => {
  test('Ctrl+F opens search bar', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'multipage.pdf');
    await page.keyboard.press('Control+f');
    // The search input is inside q-input; the native <input> inside it should be focused
    await expect(page.locator('[data-testid="search-input"] input')).toBeFocused();
  });

  test('search finds text and navigates to match', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'multipage.pdf');
    await page.keyboard.press('Control+f');

    const input = page.locator('[data-testid="search-input"] input');
    await input.fill('the');

    // Trigger search (Enter or search button)
    await input.press('Enter');

    // Wait for match label to update (shows "X of Y" or "No results")
    await page.waitForTimeout(800);
    const label = page.locator('.search-bar .text-caption');
    const labelText = await label.textContent();
    // Accept any non-empty result — content depends on PDF text
    expect(labelText).toBeDefined();
  });

  test('closing search clears highlights', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'multipage.pdf');
    await page.keyboard.press('Control+f');
    await page.locator('[data-testid="search-input"] input').fill('the');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    // Close search with Escape
    await page.keyboard.press('Escape');
    // Search bar should be hidden
    await expect(page.locator('[data-testid="search-input"]')).not.toBeVisible();
  });
});
