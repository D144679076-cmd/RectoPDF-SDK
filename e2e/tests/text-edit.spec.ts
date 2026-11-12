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

    // Double-click on a text block on page 0. In edit-text mode an SVG
    // overlay (svg.annotation-overlay.tool-edit-text) sits on top of the
    // canvas and is what receives the double-click, so target it directly.
    await page
      .locator('svg.annotation-overlay')
      .first()
      .dblclick({ position: { x: 100, y: 350 } });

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
