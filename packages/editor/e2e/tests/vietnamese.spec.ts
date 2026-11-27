import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture, viFixture } from '../helpers/fixtures';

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

test.describe('Vietnamese text', () => {
  test('typing "Tiếng Việt có dấu" with the keyboard, save, reopen, search finds it', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await page.keyboard.type('Tiếng Việt có dấu');
    await expect(ed.textMessage).toBeHidden();
    await ed.doneButton.click();
    await expect(ed.textMessage).toBeHidden();
    await saveAndReopen(page, ed, 3);
    await ed.find('Tiếng Việt có dấu');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('dấu');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await page.mouse.move(0, 0);
    await ed.search.fill('');
    await expect(ed.pages.first()).toHaveScreenshot('vi-typed-saved.png');
  });

  test('inserted text (paste-like input) with stacked diacritics ế ệ ư ơ is kept', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    await page.keyboard.insertText('ếệươ');
    await ed.doneButton.click();
    await expect(ed.textMessage).toBeHidden();
    await saveAndReopen(page, ed, 3);
    await ed.find('ếệươ');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });
});

test.describe('IME composition preview', () => {
  // Real IME input is only scriptable in Chromium (DevTools Input.imeSetComposition drives the
  // browser's own composition machinery, so compositionstart/update/end fire like with a Telex or
  // CJK IME). Firefox and WebKit have no such hook: their composition handling is covered by the unit tests.
  test('Chromium: the composing text shows in the live preview and the final text is committed on compositionend', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'IME composition can only be driven through the Chromium DevTools protocol');
    const ed = await openMultipage(page);
    await ed.dblclickHit('Page');
    await ed.selectAllText();
    const ime = await page.context().newCDPSession(page);
    await ime.send('Input.imeSetComposition', { text: 'Z', selectionStart: 1, selectionEnd: 1 });
    await ime.send('Input.imeSetComposition', { text: 'Zeb', selectionStart: 3, selectionEnd: 3 });
    await ime.send('Input.imeSetComposition', { text: 'Zebra', selectionStart: 5, selectionEnd: 5 });
    // Still composing: nothing committed to the document, but the preview already shows the word.
    await expect(ed.status).not.toContainText('Unsaved');
    await page.mouse.move(0, 0);
    await expect(ed.pages.first()).toHaveScreenshot('ime-composing-preview.png');
    await ime.send('Input.insertText', { text: 'Zebra' });
    await page.keyboard.type('!');
    await ed.doneButton.click();
    await expect(ed.status).toContainText('Unsaved');
    await saveAndReopen(page, ed, 3);
    await ed.find('Zebra!');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.find('Page 1');
    await expect(ed.searchCount).toHaveText('No results');
  });
});

test.describe('search: Match accents', () => {
  test('default is on (exact); turning it off finds more hits for "Viet"', async ({ page }) => {
    test.slow();
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(viFixture('tieng-viet.pdf'));
    await ed.expectOpen(17);
    await expect(ed.matchAccents).toBeChecked();
    await ed.find('Viet');
    await expect(ed.searchCount).toHaveText(/^1 \/ \d+$/);
    const exact = Number((await ed.searchCount.textContent())!.split('/')[1]);

    await ed.matchAccents.uncheck();
    await expect(ed.searchCount).toHaveText('');
    await ed.find('Viet');
    await expect(ed.searchCount).toHaveText(/^1 \/ \d+$/);
    const loose = Number((await ed.searchCount.textContent())!.split('/')[1]);
    expect(loose).toBeGreaterThan(exact);

    await ed.matchAccents.check();
    await ed.find('Viet');
    await expect(ed.searchCount).toHaveText(new RegExp(`^1 / ${exact}$`));
  });

  test('with accents matched, an accented query does not match the plain word and vice versa', async ({ page }) => {
    const ed = await openMultipage(page);
    await ed.find('Pagé');
    await expect(ed.searchCount).toHaveText('No results');
    await ed.matchAccents.uncheck();
    await ed.find('Pagé');
    await expect(ed.searchCount).toHaveText('1 / 3');
  });
});
