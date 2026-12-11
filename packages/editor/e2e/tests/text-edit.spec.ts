import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture, localFixture, viFixture } from '../helpers/fixtures';

/** Save through the button and re-open the downloaded file through the file picker. */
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

test.describe('text editing: basic flow', () => {
  test('double-click a word, replace the line, Done, save, reopen: new text found, old gone', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await expect(ed.textInput).toBeFocused();
    await expect(ed.doneButton).toBeEnabled();
    await expect(ed.cancelButton).toBeEnabled();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Seite 1');
    await ed.doneButton.click();
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.status).toContainText('Unsaved');

    await saveAndReopen(page, ed, 3);
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 2');
  });

  test('Esc cancels: nothing changes, document stays clean and the old text survives a save', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Discarded');
    await page.keyboard.press('Escape');
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.status).not.toContainText('Unsaved');

    await saveAndReopen(page, ed, 3);
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
    await ed.find('Discarded');
    await expect(ed.searchCount).toHaveText('No results');
  });

  test('Cancel button discards the edit', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Gone');
    await ed.cancelButton.click();
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.status).not.toContainText('Unsaved');
  });

  test('Enter commits like Done', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Entered 1');
    await page.keyboard.press('Enter');
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.status).toContainText('Unsaved');
    await saveAndReopen(page, ed, 3);
    await ed.find('Entered');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('Backspace, Delete, Home, End and arrows edit the text', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Hxallo');
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Delete'); // Hallo
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Backspace'); // Halo
    await page.keyboard.press('Shift+Home');
    await page.keyboard.type('Z'); // Zo
    await ed.doneButton.click();
    await saveAndReopen(page, ed, 3);
    await ed.find('Zo');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('clicking outside the text commits the edit', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Outside 1');
    const box = (await ed.pages.first().boundingBox())!;
    await page.mouse.click(box.x + box.width - 60, box.y + 300);
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.status).toContainText('Unsaved');
  });

  test('edits on page 2 of a multipage document', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page', 1);
    await expect(ed.pageIndicator).toHaveText('Page 2 / 3');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Zwei 2');
    await ed.doneButton.click();
    await saveAndReopen(page, ed, 3);
    await ed.find('Zwei');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await expect(ed.pageIndicator).toHaveText('Page 2 / 3');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 2');
  });

  test('editing two pages in one session keeps both edits', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Eins 1');
    await ed.doneButton.click();
    await ed.dblclickHit('Page', 1);
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Zwei 2');
    await page.keyboard.press('Enter');
    await saveAndReopen(page, ed, 3);
    await ed.find('Eins');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('Zwei');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('saving while a block is open flushes the edit', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Flushed 1');
    await saveAndReopen(page, ed, 3);
    await ed.find('Flushed');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('switching back to Select commits the open edit', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Tool 1');
    await ed.page.locator('[data-tool="select"]').click();
    await expect(ed.status).toContainText('Unsaved');
    await expect(ed.page.locator('.pdfe-tl-input')).toHaveCount(0);
    await saveAndReopen(page, ed, 3);
    await ed.find('Tool');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('panel shows Text format with Cancel and Done only in the text tool', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.getByRole('heading', { name: 'Document' })).toBeVisible();
    await ed.useTextTool();
    await expect(page.getByRole('heading', { name: 'Text format' })).toBeVisible();
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.cancelButton).toBeDisabled();
    await page.locator('[data-tool="select"]').click();
    await expect(page.getByRole('heading', { name: 'Document' })).toBeVisible();
  });

  test('hovering editable text outlines the block', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.find('Page');
    const box = (await page.locator('.pdfe-hit.is-current').boundingBox())!;
    await ed.search.fill('');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('.pdfe-tl-hover:not([hidden])')).toHaveCount(1);
    await page.mouse.move(box.x + 300, box.y + 300);
    await expect(page.locator('.pdfe-tl-hover:not([hidden])')).toHaveCount(0);
  });

  test('a line split across same-face font resources edits as one block', async ({ page }) => {
    // split-font.pdf draws one Helvetica line as /F1 + /F2 runs in separate BT
    // blocks (Word does this with simple/CID resources). Both runs must share one
    // edit box, and a full-line edit must keep each run in its own font.
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(localFixture('split-font.pdf'));
    await ed.expectOpen(1);
    await ed.useTextTool();

    await ed.find('cac');
    const hit = (await page.locator('.pdfe-hit.is-current').boundingBox())!;
    await ed.search.fill('');
    await expect(page.locator('.pdfe-hit')).toHaveCount(0);
    const pageBox = (await ed.pages.first().boundingBox())!;

    await page.mouse.move(hit.x + hit.width / 2, hit.y + hit.height / 2);
    const hover = page.locator('.pdfe-tl-hover:not([hidden])');
    await expect(hover).toHaveCount(1);
    const hoverBox = (await hover.boundingBox())!;
    expect(hoverBox.width).toBeGreaterThan(pageBox.width * 0.65);
    expect(hoverBox.x).toBeLessThan(hit.x);

    await page.mouse.dblclick(hit.x + hit.width / 2, hit.y + hit.height / 2);
    await expect(ed.textInput).toBeFocused();
    await ed.selectAllText();
    await page.keyboard.type('Tron ca dong');
    await ed.doneButton.click();
    await expect(ed.doneButton).toBeDisabled();

    await saveAndReopen(page, ed, 1);
    await ed.find('Tron ca dong');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('Nguyen');
    await expect(ed.searchCount).toHaveText('No results');
  });
});

/**
 * word-mixed-font.pdf mirrors how Word 2019 writes Vietnamese: every line alternates
 * a WinAnsi TrueType font (ASCII runs) and a Type0/Identity-H font (letters with
 * diacritics) of the same embedded face, each run in its own BT/ET with an absolute
 * Tm. A user's letter opened a box around "n sinh - " instead of the whole line.
 */
test.describe('text editing: Word-style Vietnamese lines (TrueType + Type0 runs)', () => {
  const LINE = 'Hội đồng tuyển sinh - Trường Đại học Mẫu';

  async function openWordFixture(page: Page): Promise<EditorPage> {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(viFixture('word-mixed-font.pdf'));
    await ed.expectOpen(1);
    await ed.useTextTool();
    return ed;
  }

  /** Bounding box of the current search hit for `query`, then clear the search. */
  async function hitBox(page: Page, ed: EditorPage, query: string) {
    await ed.find(query);
    const hit = page.locator('.pdfe-hit.is-current');
    await expect(hit).toBeVisible();
    const box = (await hit.boundingBox())!;
    await ed.search.fill('');
    await expect(page.locator('.pdfe-hit')).toHaveCount(0);
    return box;
  }

  /** Hover the middle of `box` and return the hover outline's bounding box. */
  async function hoverOutline(page: Page, box: { x: number; y: number; width: number; height: number }) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const hover = page.locator('.pdfe-tl-hover:not([hidden])');
    await expect(hover).toHaveCount(1);
    return (await hover.boundingBox())!;
  }

  test('hovering a word mid-line outlines the whole bold line, not one font run', async ({ page }) => {
    const ed = await openWordFixture(page);
    const kinh = await hitBox(page, ed, 'Kính gửi');
    const hoi = await hitBox(page, ed, 'Hội đồng');
    const mau = await hitBox(page, ed, 'Mẫu');
    const sinh = await hitBox(page, ed, 'sinh');

    const outline = await hoverOutline(page, sinh);
    expect(outline.x).toBeLessThanOrEqual(hoi.x + 2);
    expect(outline.x + outline.width).toBeGreaterThanOrEqual(mau.x + mau.width - 2);
    // The regular "Kính gửi:" label is a different face: it stays outside.
    expect(outline.x).toBeGreaterThan(kinh.x + kinh.width - 2);
  });

  test('two columns on one baseline stay two boxes', async ({ page }) => {
    const ed = await openWordFixture(page);
    const right = await hitBox(page, ed, 'được');
    const left = await hitBox(page, ed, 'giới thiệu');
    const outline = await hoverOutline(page, left);
    expect(outline.x + outline.width).toBeLessThan(right.x - 20);
  });

  test('typing letters the line never used, Done, save, reopen: found, and drawn with real widths', async ({ page }) => {
    // Word writes 0 in /Widths for every code the page doesn't use, so "K", "h", "V"
    // can't go into the line's own simple font: they must not collapse on top of each other.
    const ed = await openWordFixture(page);
    const mauBefore = await hitBox(page, ed, 'Mẫu');
    await ed.dblclickHit('sinh');
    await expect(ed.textInput).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.type(' – Khoa Vật lý');
    await expect(ed.textMessage).toBeHidden();
    await ed.doneButton.click();
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.textMessage).toBeHidden();

    await saveAndReopen(page, ed, 1);
    await ed.find(`${LINE} – Khoa Vật lý`);
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('Kính gửi');
    await expect(ed.searchCount).toHaveText('1 / 1');
    // " – Khoa Vật lý" is about 6 em wide at 14 pt; collapsed glyphs would add ~nothing.
    const ly = await hitBox(page, ed, 'lý');
    expect(ly.x - (mauBefore.x + mauBefore.width)).toBeGreaterThan(mauBefore.height * 3);
  });

  test('retyping the whole line with diacritics commits and stays one box after reopen', async ({ page }) => {
    const ed = await openWordFixture(page);
    await ed.dblclickHit('tuyển');
    await ed.selectAllText();
    const retyped = 'Đại học Mẫu - Hội đồng tuyển sinh';
    await page.keyboard.type(retyped);
    await ed.doneButton.click();
    await expect(ed.doneButton).toBeDisabled();
    await expect(ed.textMessage).toBeHidden();

    await saveAndReopen(page, ed, 1);
    await ed.find(retyped);
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('Trường');
    await expect(ed.searchCount).toHaveText('No results');

    await ed.useTextTool();
    const dai = await hitBox(page, ed, 'Đại học');
    const sinh = await hitBox(page, ed, 'sinh');
    const outline = await hoverOutline(page, dai);
    expect(outline.x + outline.width).toBeGreaterThanOrEqual(sinh.x + sinh.width - 2);
  });
});

test.describe('text editing: rotated pages and Vietnamese fixtures', () => {
  // rotated-pages.pdf: page 2 = /Rotate 90, 3 = 180, 4 = 270, 5 = MediaBox origin (100,50).
  // Expected display rect of the "Howdy" hit (24 pt Helvetica, AFM width 3.056 em = 73.3 pt;
  // Helvetica ascent 0.718 / descent 0.207 em = 22.2 pt tall, baseline at user y=140, x=40).
  const CASES = [
    { n: 1, tag: 'R90', hit: { x: 135, y: 40, w: 22.2, h: 73.3 } },
    { n: 2, tag: 'R180', hit: { x: 186.7, y: 135, w: 73.3, h: 22.2 } },
    { n: 3, tag: 'R270', hit: { x: 42.8, y: 186.7, w: 22.2, h: 73.3 } },
    { n: 4, tag: 'O0', hit: { x: 40, y: 42.8, w: 73.3, h: 22.2 } },
  ];
  for (const c of CASES) {
    test(`edit on ${c.tag} lands where the original text was`, async ({ page }) => {
      const ed = new EditorPage(page);
      await ed.goto();
      await ed.openFile(localFixture('rotated-pages.pdf'));
      await ed.expectOpen(6);
      await ed.useTextTool();
      await ed.dblclickHit('Hello', c.n);
      await page.keyboard.press('Control+A');
      await page.keyboard.type('Howdy');
      const pageBox = ed.pages.nth(c.n);
      await page.mouse.move(0, 0);
      await expect(pageBox).toHaveScreenshot(`textedit-live-${c.tag}.png`);
      await ed.doneButton.click();
      await expect(ed.doneButton).toBeDisabled();

      await saveAndReopen(page, ed, 6);
      await ed.find('Howdy');
      await expect(ed.searchCount).toHaveText('1 / 1');
      const hit = ed.pages.nth(c.n).locator('.pdfe-hit');
      await expect(hit).toHaveCount(1);
      const hb = (await hit.boundingBox())!;
      const pb = (await ed.pages.nth(c.n).boundingBox())!;
      expect(Math.abs(hb.x - pb.x - c.hit.x)).toBeLessThan(6);
      expect(Math.abs(hb.y - pb.y - c.hit.y)).toBeLessThan(6);
      await ed.search.fill('');
      await page.mouse.move(0, 0);
      await expect(ed.pages.nth(c.n)).toHaveScreenshot(`textedit-saved-${c.tag}.png`);
    });
  }

  test('Vietnamese (Chromium) fixture: edit a word on page 1, save, reopen, search finds the new word', async ({ page }) => {
    // Real engine work on a 17-page document, measured alone on Chromium (T2):
    // open 3 s, search 2 s, commit 4.4 s, save + reopen 3.5 s, three more searches
    // ~2 s each, ~21 s in total, and over 30 s when other workers compete for CPU.
    // The waits are already event-driven (Playwright polls at 100-1000 ms), so there
    // is no cheaper wait strategy and each assertion stays; give the test the slow
    // multiplier (3 x the 60 s default) instead of risking a flaky timeout.
    test.slow();
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(viFixture('tieng-viet.pdf'));
    await ed.expectOpen(17);
    // Before the E2-1 fix the blocks of this Chromium-printed PDF were thousands
    // of points off the page, so a real double-click on a word hit nothing.
    await ed.find('Vietic');
    await expect(ed.searchCount).toHaveText('1 / 4');
    await ed.useTextTool();
    await ed.dblclickHit('Vietic', 0);
    await expect(ed.textInput).toBeVisible();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Zebrafish');
    await ed.doneButton.click();
    await expect(ed.eventLog).not.toContainText('error:');

    await saveAndReopen(page, ed, 17);
    await ed.find('Zebrafish');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('Vietic');
    await expect(ed.searchCount).toHaveText('1 / 3');
  });
});

test.describe('undo / redo and tool shortcuts', () => {
  test('a text commit enables Undo; Undo restores the original text, Redo re-applies the edit', async ({ page }) => {
    const ed = await openMultipage(page);
    const undo = page.getByRole('button', { name: 'Undo' });
    const redo = page.getByRole('button', { name: 'Redo' });
    await expect(undo).toBeDisabled();
    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Seite 1');
    await ed.doneButton.click();
    await expect(undo).toBeEnabled();
    await expect(redo).toBeDisabled();
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('1 / 1');

    await undo.click();
    await expect(undo).toBeDisabled();
    await expect(redo).toBeEnabled();
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('No results');
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');

    await redo.click();
    await expect(undo).toBeEnabled();
    await expect(redo).toBeDisabled();
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('the "V" shortcut advertised by the Select tooltip switches to Select; typing v in a field does not', async ({ page }) => {
    const ed = await openMultipage(page);
    const select = page.locator('[data-tool="select"]');
    await expect(select).toHaveAttribute('title', 'Select (V)');
    await ed.dblclickHit('Page');
    await expect(ed.textInput).toBeFocused();
    await page.keyboard.type('v');
    await expect(ed.textTool).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await ed.scroller.click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('v');
    await expect(select).toHaveAttribute('aria-pressed', 'true');
    await expect(ed.textTool).toHaveAttribute('aria-pressed', 'false');
  });
});
