import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

test.describe('viewport', () => {
  test('lazy-renders: only pages near the viewport are painted; scrolling updates the page indicator', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('Unit_1.pdf'));
    await expect(ed.pageIndicator).toHaveText('Page 1 / 23');
    await expect(ed.pages).toHaveCount(23);
    await expect(ed.pages.first()).toHaveAttribute('data-rendered', 'true');
    expect(await ed.renderedPages.count()).toBeLessThan(10);
    expect(await ed.ink(0)).toBeGreaterThan(50);

    await ed.wheel(1500);
    await expect(ed.pageIndicator).not.toHaveText('Page 1 / 23');

    await ed.scroller.click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('End');
    await expect(ed.pageIndicator).toHaveText('Page 23 / 23');
    const last = ed.pages.nth(22);
    await expect(last).toHaveAttribute('data-rendered', 'true');
    expect(await ed.ink(22)).toBeGreaterThan(0);
    // Far-away pages are released again.
    await expect(ed.pages.first()).not.toHaveAttribute('data-rendered', 'true');
    expect(await ed.renderedPages.count()).toBeLessThan(12);

    await page.keyboard.press('Home');
    await expect(ed.pageIndicator).toHaveText('Page 1 / 23');
  });

  test('zoom in / out / fit-width change the rendered page size', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    const first = ed.pages.first();
    await expect(ed.zoomLevel).toHaveText('100%');
    const w100 = (await first.boundingBox())!.width;
    expect(w100).toBeCloseTo(612, 0);

    await ed.zoomInBtn.click();
    await expect(ed.zoomLevel).toHaveText('125%');
    expect((await first.boundingBox())!.width).toBeCloseTo(w100 * 1.25, 0);

    await ed.zoomOutBtn.click();
    await ed.zoomOutBtn.click();
    await expect(ed.zoomLevel).toHaveText('75%');
    expect((await first.boundingBox())!.width).toBeCloseTo(w100 * 0.75, 0);

    await ed.fitWidthBtn.click();
    const scrollerBox = (await ed.scroller.boundingBox())!;
    const fitW = (await first.boundingBox())!.width;
    expect(fitW).toBeGreaterThan(w100 * 0.9);
    expect(fitW).toBeLessThanOrEqual(scrollerBox.width - 48 + 1);
    await expect(ed.fitWidthBtn).toHaveAttribute('aria-pressed', 'true');

    // The page is re-rendered crisply after zooming.
    await expect(first).toHaveAttribute('data-rendered', 'true');
    expect(await ed.ink(0)).toBeGreaterThan(10);
  });

  test('zoom attribute fit-width fills the viewport on open', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ zoom: 'fit-width' });
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    const scrollerBox = (await ed.scroller.boundingBox())!;
    const w = (await ed.pages.first().boundingBox())!.width;
    expect(w).toBeGreaterThan(scrollerBox.width - 60);
  });

  test('clicking a thumbnail jumps to that page and outlines it', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(ed.thumbs.nth(0)).toHaveAttribute('aria-current', 'page');
    await ed.thumbs.nth(2).click();
    await expect(ed.pageIndicator).toHaveText('Page 3 / 3');
    await expect(ed.thumbs.nth(2)).toHaveAttribute('aria-current', 'page');
    await expect(ed.thumbs.nth(0)).not.toHaveAttribute('aria-current', 'page');
    await ed.thumbs.nth(1).click();
    await expect(ed.pageIndicator).toHaveText('Page 2 / 3');
    await expect(ed.eventLog).toContainText('pagechange: 3');
  });

  test('thumbnails are painted', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.locator('.pdfe-thumb[data-rendered="true"]')).toHaveCount(3);
  });
});
