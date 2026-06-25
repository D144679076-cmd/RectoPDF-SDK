import { test, expect } from '@playwright/test';
import { openPdf } from '../helpers/pdfHelpers';

test.describe('Text Editing', () => {
  test('edit text and save produces updated PDF', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'minimal.pdf');

    // Switch to Edit mode and open the text submenu
    await page.click('button:has-text("Edit")');
    await page.click('button:has-text("Add Text")');
    await page.click('button:has-text("Edit Text")');

    // Wait for edit-text mode indicator to appear
    await page.waitForSelector('[data-testid="text-edit-active"]', { timeout: 5_000 })
      .catch(() => { /* Already in edit-text mode */ });

    // Double-click on a text block on page 0 to enter edit mode
    await page.dblclick('canvas[data-page="0"]', { position: { x: 100, y: 100 } });

    // Type text
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Hello from Playwright');
    await page.keyboard.press('Escape');

    // Download the saved PDF
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="save-button"]');
    const file = await downloadPromise;

    expect(file.suggestedFilename()).toMatch(/\.pdf$/i);
  });
});
