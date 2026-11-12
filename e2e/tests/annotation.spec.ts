import { test, expect } from '@playwright/test';
import { openPdf } from '../helpers/pdfHelpers';

test.describe('Annotations', () => {
  test('adds highlight annotation and it appears in render', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'multipage.pdf');

    // Switch to Edit mode → open Annotate submenu → click Highlight tool.
    // text-is (exact) is required: has-text("Annotate") also matches the
    // mode-switcher button "View / Annotate".
    await page.click('button:text-is("Edit")');
    await page.click('button:text-is("Annotate")');
    await page.click('[data-testid="tool-highlight"]');

    // Drag a diagonal area on page 0 — the overlay ignores zero-height drags
    // (drag-guard: <4pt both axes is treated as an accidental click), so the
    // rect must have real area. Start well below the fixed header/toolbars.
    const canvas = page.locator('canvas[data-page="0"]');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('canvas[data-page="0"] not found');

    await page.mouse.move(box.x + 50, box.y + 350);
    await page.mouse.down();
    await page.mouse.move(box.x + 200, box.y + 400);
    await page.mouse.up();

    // Allow re-render
    await page.waitForTimeout(500);

    // Annotation highlight rect should appear in the SVG overlay
    await expect(page.locator('[data-testid="annotation-highlight"]').first()).toBeVisible();
  });
});
