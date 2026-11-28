import { expect, test } from '@playwright/test';
import { ToolsPage } from '../helpers/annot';
import { fixture } from '../helpers/fixtures';

test.describe('redaction', () => {
  test('mark a word, apply with confirmation, save, reopen: the text is gone from search and the area is black', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    const before = await ed.strongInk(0);

    await ed.useTool(ed.redactTool, 'redact-panel');
    await expect(page.getByTestId('redact-intro')).toContainText('permanently deletes');
    const hit = await ed.hitCentre('Page 1');
    await page.mouse.click(hit.x, hit.y);
    await expect(page.getByTestId('redact-item')).toHaveCount(1);
    await expect(page.getByTestId('redact-mark')).toHaveCount(1);

    // Marks can be undone and redone before applying.
    await page.getByTestId('redact-undo').click();
    await expect(page.getByTestId('redact-item')).toHaveCount(0);
    await page.getByTestId('redact-redo').click();
    await expect(page.getByTestId('redact-item')).toHaveCount(1);

    await page.getByTestId('redact-apply').click();
    const dialog = page.getByTestId('redact-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('cannot be undone');
    const confirm = page.getByTestId('redact-confirm');
    await expect(confirm).toBeDisabled();
    await page.getByTestId('redact-cancel').click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('redact-item')).toHaveCount(1); // cancelling keeps the marks

    await page.getByTestId('redact-apply').click();
    await page.getByTestId('redact-ack').check();
    await expect(confirm).toBeEnabled();
    await confirm.click();
    await expect(page.getByTestId('redact-msg')).toContainText('Redactions applied');
    await expect(page.getByTestId('redact-item')).toHaveCount(0);

    // The page now has a black box where the text was; the text no longer matches a search.
    await expect.poll(() => ed.strongInk(0)).toBeGreaterThan(before + 250);
    await ed.find('Page 1');
    await expect(ed.searchCount).toHaveText('No results');
    await ed.find('Page 2');
    await expect(ed.searchCount).toHaveText('1 / 1');

    const saved = await ed.keep(await ed.saveViaButton());
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await ed.find('Page 1');
    await expect(ed.searchCount).toHaveText('No results');
    expect(await ed.strongInk(0)).toBeGreaterThan(before + 250);
  });
});
