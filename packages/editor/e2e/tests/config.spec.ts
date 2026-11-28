import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

test.describe('attributes', () => {
  test('tools attribute controls which tool buttons render', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ tools: 'view' });
    await expect(page.locator('[data-tool]')).toHaveCount(1);
    await expect(page.locator('[data-tool="select"]')).toBeVisible();
    await ed.goto({ tools: 'annotate' });
    await expect(page.locator('[data-tool]')).toHaveCount(1);
    await expect(page.locator('[data-tool="annotate"]')).toBeVisible();
    await ed.goto({ tools: 'nothing' });
    await expect(page.locator('[data-tool]')).toHaveCount(0);
  });

  test('tools that are not part of the editor are not rendered', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    for (const name of ['Highlight', 'Draw', 'Note', 'Rectangle', 'Insert image']) {
      await expect(page.getByRole('button', { name })).toHaveCount(0);
    }
  });

  test('lang="vi" switches the UI to Vietnamese; unknown languages fall back to English', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ lang: 'vi' });
    await expect(ed.saveButton).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Lưu PDF' })).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Tìm trong tài liệu' })).toBeVisible();
    await ed.openFile(fixture('multipage.pdf'));
    await expect(ed.pageIndicator).toHaveText('Trang 1 / 3');
    await ed.goto({ lang: 'xx' });
    await expect(page.getByRole('button', { name: 'Save PDF' })).toBeVisible();
  });

  test('theme="dark" restyles the editor', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ theme: 'dark' });
    await expect(ed.header).toHaveCSS('background-color', 'rgb(23, 26, 33)');
  });

  test('side columns are hidden under 900px', async ({ page }) => {
    const ed = new EditorPage(page);
    await page.setViewportSize({ width: 800, height: 700 });
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await expect(ed.pageIndicator).toHaveText('Page 1 / 3');
    await expect(ed.sidebar).toBeHidden();
    await expect(page.locator('.pdfe-panel')).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(ed.sidebar).toBeVisible();
    await expect(page.locator('.pdfe-panel')).toBeVisible();
  });
});
