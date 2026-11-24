import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

test.describe('visual snapshots', () => {
  test.beforeEach(async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.locator('.pdfe-thumb[data-rendered="true"]')).toHaveCount(3);
    await page.mouse.move(0, 0);
  });

  test('toolbar', async ({ page }) => {
    await expect(new EditorPage(page).header).toHaveScreenshot('toolbar.png');
  });

  test('thumbnail sidebar', async ({ page }) => {
    await expect(new EditorPage(page).sidebar).toHaveScreenshot('sidebar.png');
  });

  test('first page at 100%', async ({ page }) => {
    const ed = new EditorPage(page);
    await expect(ed.zoomLevel).toHaveText('100%');
    await expect(ed.pages.first()).toHaveScreenshot('page-100.png');
  });

  test('empty state', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await expect(ed.emptyState).toBeVisible();
    await expect(ed.emptyState).toHaveScreenshot('empty-state.png');
  });
});
