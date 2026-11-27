import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

// Solid-stroke pixels gained by making "Page 1" (12 pt) bold. Measured as a difference, not a ratio:
// WebKit and Firefox paint a constant ~33k / ~2.7k dark pixels on the page element (about +200 for
// bold on all three browsers, Chromium: 83 -> 283).
const BOLD_GAIN = 100;

async function saveAndReopen(page: Page, ed: EditorPage, pages: number): Promise<void> {
  const saved = await ed.keep(await ed.saveViaButton());
  await page.reload();
  await ed.openFile(saved);
  await ed.expectOpen(pages);
}

async function openMultipage(page: Page): Promise<EditorPage> {
  const ed = new EditorPage(page);
  await ed.goto();
  await ed.openFile(fixture('multipage.pdf'));
  await ed.expectOpen(3);
  await ed.useTextTool();
  return ed;
}

test.describe('text format panel', () => {
  test('controls are disabled until a block is open', async ({ page }) => {
    const ed = await openMultipage(page);
    await expect(ed.fmtBold).toBeDisabled();
    await expect(ed.fmtSize).toBeDisabled();
    await ed.dblclickHit('Page');
    await expect(ed.fmtBold).toBeEnabled();
    await expect(ed.fmtSize).toBeEnabled();
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'false');
    await ed.cancelButton.click();
    await expect(ed.fmtBold).toBeDisabled();
  });

  test('bold: darker live preview, saved, reopened, still bold and found by search', async ({ page }) => {
    const ed = await openMultipage(page);
    const before = await ed.strongInk(0);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await ed.fmtBold.click();
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'true');
    await expect(ed.textInput).toBeFocused();
    await ed.doneButton.click();
    await expect(ed.status).toContainText('Unsaved');
    await page.mouse.move(0, 0);
    await expect.poll(() => ed.strongInk(0)).toBeGreaterThan(before + BOLD_GAIN);
    // Select the block again (same session): the panel reports Bold.
    await ed.dblclickHit('Page');
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'true');
    await ed.cancelButton.click();

    await saveAndReopen(page, ed, 3);
    expect(await ed.strongInk(0)).toBeGreaterThan(before + BOLD_GAIN);
    await page.mouse.move(0, 0);
    await expect(ed.pages.first()).toHaveScreenshot('format-bold-saved.png');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
  });

  test('Ctrl+B toggles bold from the keyboard', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+B');
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Control+B');
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'false');
  });

  test('size and colour: applied, saved, reopened, visibly different', async ({ page }) => {
    const ed = await openMultipage(page);
    expect(await ed.redInk(0)).toBe(0);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await ed.fmtSize.fill('40');
    await ed.fmtSize.press('Enter');
    await ed.fmtColor.fill('#ff0000');
    await expect(ed.fmtSize).toHaveValue('40');
    await expect(ed.fmtColor).toHaveValue('#ff0000');
    await ed.doneButton.click();
    await expect(ed.doneButton).toBeDisabled();

    await saveAndReopen(page, ed, 3);
    expect(await ed.redInk(0)).toBeGreaterThan(300);
    await page.mouse.move(0, 0);
    await expect(ed.pages.first()).toHaveScreenshot('format-size-colour-saved.png');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
  });

  test('font family, italic, underline, strikethrough and alignment are accepted and saved', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await ed.fmtFont.selectOption('Times-Roman');
    await ed.fmtItalic.click();
    await ed.fmtUnderline.click();
    await ed.fmtStrike.click();
    await ed.alignButton('center').click();
    await expect(ed.fmtItalic).toHaveAttribute('aria-pressed', 'true');
    await expect(ed.fmtUnderline).toHaveAttribute('aria-pressed', 'true');
    await expect(ed.fmtStrike).toHaveAttribute('aria-pressed', 'true');
    await expect(ed.alignButton('center')).toHaveAttribute('aria-pressed', 'true');
    await expect(ed.fmtFont).toHaveValue('Times-Roman');
    await ed.doneButton.click();
    await expect(ed.textMessage).toBeHidden();
    await saveAndReopen(page, ed, 3);
    await page.mouse.move(0, 0);
    await expect(ed.pages.first()).toHaveScreenshot('format-mixed-saved.png');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
  });

  test('formatting only part of a block (selection) leaves the rest unformatted', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await page.keyboard.type('Ab Cd');
    await page.keyboard.press('Home');
    await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press('Shift+ArrowRight');
    await ed.fmtBold.click();
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('End');
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'false');
    await ed.doneButton.click();
    await saveAndReopen(page, ed, 3);
    await ed.find('Ab Cd');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });
});

test.describe('undo / redo', () => {
  test('keyboard: Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z undo and redo a text commit', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await page.keyboard.type('Seite 1');
    await page.keyboard.press('Enter');
    await expect(ed.undoButton).toBeEnabled();

    await ed.scroller.click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('Control+Z');
    await expect(ed.undoButton).toBeDisabled();
    await expect(ed.redoButton).toBeEnabled();
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('No results');

    await ed.scroller.click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('Control+Y');
    await expect(ed.redoButton).toBeDisabled();
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('1 / 1');

    await ed.scroller.click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('Control+Z');
    await expect(ed.redoButton).toBeEnabled();
    await page.keyboard.press('Control+Shift+Z');
    await expect(ed.redoButton).toBeDisabled();
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('Ctrl+Z while a block is open commits the typing, then undoes it', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await page.keyboard.type('Pending 1');
    await page.keyboard.press('Control+Z');
    await expect(ed.textInput).toHaveCount(0);
    await expect(ed.redoButton).toBeEnabled();
    await ed.find('Pending');
    await expect(ed.searchCount).toHaveText('No results');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
    await page.keyboard.press('Tab'); // leave the search box
    await ed.redoButton.click();
    await ed.find('Pending');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('a formatting change is its own undo step', async ({ page }) => {
    const ed = await openMultipage(page);
    const plain = await ed.strongInk(0);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await ed.fmtBold.click();
    await ed.doneButton.click();
    await expect.poll(() => ed.strongInk(0)).toBeGreaterThan(plain + BOLD_GAIN);
    await ed.undoButton.click();
    await expect(ed.undoButton).toBeDisabled();
    await expect.poll(() => ed.strongInk(0)).toBeLessThan(plain + BOLD_GAIN / 2);
    await ed.redoButton.click();
    await expect.poll(() => ed.strongInk(0)).toBeGreaterThan(plain + BOLD_GAIN);
  });

  test('undo then a new edit clears redo; two edits undo one by one', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await page.keyboard.type('Eins 1');
    await page.keyboard.press('Enter');
    await ed.dblclickHit('Page', 1);
    await ed.selectAllText();
    await page.keyboard.type('Zwei 2');
    await page.keyboard.press('Enter');
    await ed.undoButton.click();
    await ed.find('Zwei');
    await expect(ed.searchCount).toHaveText('No results');
    await ed.find('Eins');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await expect(ed.redoButton).toBeEnabled();
    await ed.dblclickHit('Page', 1);
    await ed.selectAllText();
    await page.keyboard.type('Drei 3');
    await page.keyboard.press('Enter');
    await expect(ed.redoButton).toBeDisabled();
    await ed.undoButton.click();
    await ed.undoButton.click();
    await expect(ed.undoButton).toBeDisabled();
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
  });
});
