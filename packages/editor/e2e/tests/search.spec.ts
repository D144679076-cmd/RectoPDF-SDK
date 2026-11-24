import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

test.describe('search', () => {
  test('finds text, shows x / y, highlights and jumps to the page', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);

    await ed.find('Page 2');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await expect(ed.pageIndicator).toHaveText('Page 2 / 3');
    await expect(ed.pages.nth(1).locator('.pdfe-hit.is-current')).toBeVisible();

    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
    await expect(page.locator('.pdfe-hit')).toHaveCount(3);
    await expect(ed.pageIndicator).toHaveText('Page 1 / 3');

    await ed.search.press('Enter');
    await expect(ed.searchCount).toHaveText('2 / 3');
    await expect(ed.pageIndicator).toHaveText('Page 2 / 3');
    await ed.search.press('Enter');
    await expect(ed.searchCount).toHaveText('3 / 3');
    await expect(ed.pageIndicator).toHaveText('Page 3 / 3');
    await ed.search.press('Enter');
    await expect(ed.searchCount).toHaveText('1 / 3');
    await ed.search.press('Shift+Enter');
    await expect(ed.searchCount).toHaveText('3 / 3');
  });

  test('reports no results and clears highlights when the query changes', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.find('zzzzqq');
    await expect(ed.searchCount).toHaveText('No results');
    await ed.find('Page 3');
    await expect(page.locator('.pdfe-hit')).toHaveCount(1);
    await ed.search.fill('Page');
    await expect(page.locator('.pdfe-hit')).toHaveCount(0);
    await expect(ed.searchCount).toHaveText('');
  });

  test('search works on the Free tier (no licence key)', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ free: '1' });
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.find('Page 2');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await expect(ed.pageIndicator).toHaveText('Page 2 / 3');
    await expect(ed.pages.nth(1).locator('.pdfe-hit.is-current')).toBeVisible();
    await ed.find('Page');
    await expect(ed.searchCount).toHaveText('1 / 3');
    await expect(page.locator('.pdfe-hit')).toHaveCount(3);
    await ed.find('zzzzqq');
    await expect(ed.searchCount).toHaveText('No results');
    await expect(ed.eventLog).not.toContainText('error: search');
  });

  test('Ctrl+F focuses the search box', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.scroller.click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('Control+F');
    await expect(ed.search).toBeFocused();
  });

  test('highlights follow zoom', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.find('Page 1');
    const hit = page.locator('.pdfe-hit.is-current');
    const before = (await hit.boundingBox())!;
    await ed.zoomInBtn.click();
    await expect(ed.zoomLevel).toHaveText('125%');
    await expect.poll(async () => (await hit.boundingBox())!.width).toBeCloseTo(before.width * 1.25, 0);
  });
});
