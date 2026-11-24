import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

/** Extra, byte-level sanity check (never a substitute for the UI assertions below). */
function expectPdfBytes(path: string): void {
  const buf = readFileSync(path);
  expect(buf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  expect(buf.subarray(-64).toString('latin1')).toContain('%%EOF');
}

test.describe('save', () => {
  test('Save PDF button downloads a PDF that re-opens through the UI with the same pages and text', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);

    const download = await ed.saveViaButton();
    expect(download.suggestedFilename()).toBe('multipage.pdf');
    const saved = await ed.keep(download);
    expectPdfBytes(saved);
    await expect(ed.eventLog).toContainText('save:');
    await expect(ed.dirty).toBeHidden();
    await expect(ed.status).toContainText('Saved at');

    // Re-open the downloaded file through the file picker, like a user would.
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await ed.find('Page 3');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await expect(ed.pageIndicator).toHaveText('Page 3 / 3');
    expect(await ed.ink(2)).toBeGreaterThan(10);
  });

  test('Ctrl+S downloads and the file re-opens via drag and drop', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    const download = await ed.saveViaShortcut();
    const saved = await ed.keep(download);
    expectPdfBytes(saved);

    await page.reload();
    await ed.drop(saved);
    await ed.expectOpen(3);
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
    await expect(ed.thumbs).toHaveCount(3);
  });

  test('Save is reachable and activates from the keyboard', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.saveButton.focus();
    const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
    expect(download.suggestedFilename()).toBe('multipage.pdf');
  });

  test('Save is disabled and Ctrl+S does nothing when no document is open', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await expect(ed.saveButton).toBeDisabled();
    await ed.emptyState.click();
    await page.keyboard.press('Control+S');
    await expect(ed.eventLog).not.toContainText('save:');
  });
});
