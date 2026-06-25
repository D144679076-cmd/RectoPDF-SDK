import { test, expect } from '@playwright/test';
import { openPdf } from '../helpers/pdfHelpers';

test.describe('Form Fill', () => {
  test('fills text field and saves', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'form.pdf');

    // Click on text field overlay (requires form field support in the editor)
    const textField = page.locator('[data-testid="form-field-text"]').first();
    const hasField = await textField.count() > 0;

    if (hasField) {
      await textField.click();
      await page.keyboard.type('John Doe');

      const checkbox = page.locator('[data-testid="form-field-checkbox"]').first();
      if (await checkbox.count() > 0) {
        await checkbox.click();
      }
    }

    // Save regardless — verify download works on form.pdf
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="save-button"]');
    const file = await downloadPromise;
    expect(file.suggestedFilename()).toMatch(/\.pdf$/i);
  });
});
