import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

async function open(page: Page): Promise<EditorPage> {
  const ed = new EditorPage(page);
  await ed.goto();
  await ed.openFile(fixture('multipage.pdf'));
  await ed.expectOpen(3);
  return ed;
}

const tool = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Search for `text` and report the page the match is on (from the page indicator). */
async function pageOf(ed: EditorPage, text: string): Promise<number> {
  await ed.find(text);
  await expect(ed.searchCount).toHaveText('1 / 1');
  const t = (await ed.pageIndicator.textContent()) ?? '';
  return Number(/Page (\d+) \//.exec(t)![1]);
}

test.describe('page tools (Pro)', () => {
  test('rotate page 2 right, save, reopen: the page stays landscape', async ({ page }) => {
    const ed = await open(page);
    const before = await ed.thumbs.nth(1).boundingBox();
    expect(before!.height).toBeGreaterThan(before!.width);
    await ed.thumbs.nth(1).click();
    await expect(ed.thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await tool(page, 'Rotate right').click();
    await expect(page.getByTestId('pages-status')).toHaveText('1 page(s) rotated');
    await expect(ed.thumbs.nth(1)).toHaveAttribute('data-rotate', '90');
    await expect(ed.status).toContainText('Unsaved');
    const after = await ed.thumbs.nth(1).boundingBox();
    expect(after!.width).toBeGreaterThan(after!.height);
    const saved = await ed.keep(await ed.saveViaButton());

    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await expect(ed.thumbs.nth(1)).toHaveAttribute('data-rotate', '90');
    const reopened = await ed.pages.nth(1).boundingBox();
    expect(reopened!.width).toBeGreaterThan(reopened!.height);
    const first = await ed.pages.nth(0).boundingBox();
    expect(first!.height).toBeGreaterThan(first!.width);
  });

  test('rotate left twice from the keyboard-activated button returns past 0 to 180', async ({ page }) => {
    const ed = await open(page);
    await ed.thumbs.nth(0).click();
    const left = tool(page, 'Rotate left');
    await left.click();
    await expect(ed.thumbs.nth(0)).toHaveAttribute('data-rotate', '270');
    await left.press('Enter');
    await expect(ed.thumbs.nth(0)).toHaveAttribute('data-rotate', '180');
  });

  test('delete a page with confirmation, then undo and redo', async ({ page }) => {
    const ed = await open(page);
    await ed.thumbs.nth(1).click();
    await tool(page, 'Delete pages').click();
    const dialog = page.getByTestId('confirm-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('role', 'alertdialog');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    // Cancel keeps all pages and returns focus to the button that opened the dialog.
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(tool(page, 'Delete pages')).toBeFocused();
    await expect(ed.thumbs).toHaveCount(3);

    await tool(page, 'Delete pages').click();
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(ed.thumbs).toHaveCount(2);
    await expect(ed.pages).toHaveCount(2);
    await expect(ed.pageIndicator).toHaveText(/\/ 2$/);
    await expect(page.getByTestId('doc-pagecount')).toHaveText('2');
    await ed.find('Page 2');
    await expect(ed.searchCount).toHaveText('No results');

    await ed.undoButton.click();
    await expect(ed.thumbs).toHaveCount(3);
    await expect(ed.pages).toHaveCount(3);
    expect(await pageOf(ed, 'Page 2')).toBe(2);

    await ed.redoButton.click();
    await expect(ed.thumbs).toHaveCount(2);
    await ed.find('Page 2');
    await expect(ed.searchCount).toHaveText('No results');
  });

  test('reorder with the move buttons and by dragging, then save, reopen and search', async ({ page }) => {
    const ed = await open(page);
    // Move page 1 down twice with the buttons: order becomes 2, 3, 1.
    await ed.thumbs.nth(0).click();
    await tool(page, 'Move page down').click();
    await expect(ed.thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await tool(page, 'Move page down').click();
    await expect(ed.thumbs.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(tool(page, 'Move page down')).toBeDisabled();
    expect(await pageOf(ed, 'Page 1')).toBe(3);

    // Drag the first thumbnail (now page 2) below the last one: order becomes 3, 1, 2.
    const a = (await ed.thumbs.nth(0).boundingBox())!;
    const c = (await ed.thumbs.nth(2).boundingBox())!;
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + 20, { steps: 4 });
    await page.mouse.move(c.x + c.width / 2, c.y + c.height - 4, { steps: 8 });
    await expect(page.getByTestId('drop-indicator')).toBeVisible();
    await page.mouse.up();
    await expect(page.getByTestId('pages-status')).toHaveText('Page moved to position 3');
    expect(await pageOf(ed, 'Page 1')).toBe(2);
    expect(await pageOf(ed, 'Page 2')).toBe(3);
    expect(await pageOf(ed, 'Page 3')).toBe(1);

    // Undo the drag: back to 2, 3, 1.
    await ed.undoButton.click();
    expect(await pageOf(ed, 'Page 1')).toBe(3);

    // Swap pages 1 and 3 of the original order via keyboard (Alt+Arrow on the focused thumbnail).
    await ed.thumbs.nth(0).focus();
    await page.keyboard.press('Alt+ArrowDown');
    await expect(ed.thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    const saved = await ed.keep(await ed.saveViaButton());

    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    expect(await pageOf(ed, 'Page 1')).toBe(3);
    expect(await pageOf(ed, 'Page 2')).toBe(2);
    expect(await pageOf(ed, 'Page 3')).toBe(1);
  });

  test('extract the selected pages to a new PDF and open the download', async ({ page }) => {
    const ed = await open(page);
    await ed.thumbs.nth(0).click();
    await ed.thumbs.nth(2).click({ modifiers: ['Control'] });
    await expect(page.locator('.pdfe-thumb.is-selected')).toHaveCount(2);
    const [download] = await Promise.all([page.waitForEvent('download'), tool(page, 'Extract pages to a new PDF').click()]);
    expect(download.suggestedFilename()).toMatch(/-pages\.pdf$/);
    await expect(page.getByTestId('pages-status')).toHaveText('2 page(s) extracted');
    const path = await ed.keep(download);

    await page.reload();
    await ed.openFile(path);
    await ed.expectOpen(2);
    expect(await pageOf(ed, 'Page 3')).toBe(2);
    await ed.find('Page 2');
    await expect(ed.searchCount).toHaveText('No results');
  });

  test('the last remaining pages cannot all be deleted', async ({ page }) => {
    const ed = await open(page);
    await ed.thumbs.nth(0).click();
    await ed.thumbs.nth(2).click({ modifiers: ['Shift'] });
    await expect(page.locator('.pdfe-thumb.is-selected')).toHaveCount(3);
    await expect(tool(page, 'Delete pages')).toBeDisabled();
  });
});

test.describe('page tools gating', () => {
  test('without a license the engine reports Free: an upsell replaces the tools', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ free: '1' });
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.getByTestId('pages-upsell')).toBeVisible();
    await expect(page.getByTestId('pages-upsell')).toContainText('Pro');
    await expect(page.getByTestId('page-tools')).toBeHidden();
  });
});
