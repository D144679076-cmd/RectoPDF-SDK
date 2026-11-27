import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

async function openForEdit(page: Page, gate: string): Promise<EditorPage> {
  const ed = new EditorPage(page);
  await ed.goto({ gate });
  await ed.openFile(fixture('multipage.pdf'));
  await ed.expectOpen(3);
  await ed.useTextTool();
  return ed;
}

const calls = (ed: EditorPage) => ed.eventLog.locator('[data-event="before-edit"]');

test.describe('host beforeEdit hook', () => {
  test('allow: hook gets the SHA-256 and file name once; two edits in a row ask only once', async ({ page }) => {
    const ed = await openForEdit(page, 'allow');
    await ed.dblclickHit('Page');
    await expect(ed.textInput).toBeFocused();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Seite 1');
    await ed.doneButton.click();
    await expect(ed.status).toContainText('Unsaved');
    await ed.dblclickHit('Seite');
    await expect(ed.textInput).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(calls(ed)).toHaveCount(1);
    const sha = createHash('sha256').update(readFileSync(fixture('multipage.pdf'))).digest('hex');
    await expect(calls(ed).first()).toHaveText(`before-edit: ${sha} multipage.pdf`);
    await expect(ed.eventLog.locator('[data-event="edit-blocked"]')).toHaveCount(0);
  });

  test('deny: the block never opens, the document stays clean and edit-blocked is emitted; viewing and search still work', async ({ page }) => {
    const ed = await openForEdit(page, 'deny');
    await ed.dblclickHit('Page');
    await expect(ed.eventLog).toContainText('edit-blocked: denied');
    await expect(ed.textInput).toHaveCount(0);
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.status).not.toContainText('Unsaved');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
  });

  test('throw: the edit is refused with edit-blocked: error', async ({ page }) => {
    const ed = await openForEdit(page, 'throw');
    await ed.dblclickHit('Page');
    await expect(ed.eventLog).toContainText('edit-blocked: error');
    await expect(ed.textInput).toHaveCount(0);
    await expect(ed.status).not.toContainText('Unsaved');
  });

  test('no hook: editing is unaffected', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTextTool();
    await ed.dblclickHit('Page');
    await expect(ed.textInput).toBeFocused();
    await expect(calls(ed)).toHaveCount(0);
  });
});
