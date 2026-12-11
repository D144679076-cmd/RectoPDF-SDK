import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

// Unit_1.pdf is a Microsoft Word export: every font's /BaseFont is the generic
// `CIDFont+Fn`, so the family the picker shows can only come from the font
// program embedded in the file.
test.describe('font picker: original font name', () => {
  test('a Word line shows "Arial (original)" instead of the raw CIDFont name; Cancel resets the label', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('Unit_1.pdf'));
    await ed.expectOpen(23);
    await ed.useTextTool();

    await ed.dblclickHit('Instructor');
    await expect(ed.textInput).toBeFocused();
    const original = ed.fmtFont.locator('option').first();
    await expect(ed.fmtFont).toHaveValue('');
    await expect(original).toHaveText('Arial (original)');
    await expect(ed.fmtFont).not.toContainText('CIDFont');

    await ed.cancelButton.click();
    await expect(ed.fmtFont).toBeDisabled();
    await expect(original).toHaveText('Original font');
  });
});
