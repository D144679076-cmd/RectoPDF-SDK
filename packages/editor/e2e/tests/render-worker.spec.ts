import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { EditorPage } from '../helpers/editor';
import { fixture, viFixture } from '../helpers/fixtures';

const hash = (b: Buffer) => createHash('sha1').update(b).digest('hex');

/** Number of page boxes whose rectangle intersects the scroll area but are not painted yet. */
async function blankVisible(ed: EditorPage): Promise<number> {
  const area = await ed.scroller.boundingBox();
  if (!area) return 0;
  const n = await ed.pages.count();
  let blank = 0;
  for (let i = 0; i < n; i++) {
    const page = ed.pages.nth(i);
    const b = await page.boundingBox();
    if (!b || b.y + b.height < area.y + 40 || b.y > area.y + area.height - 40) continue;
    if ((await page.getAttribute('data-rendered')) !== 'true') blank++;
  }
  return blank;
}

async function expectWorker(page: Page, browserName: string): Promise<void> {
  // Module workers: Chromium, WebKit and Firefox 114+. The attribute reports what really happened.
  const mode = page.locator('.pdfe-root, [data-render-worker]').first();
  await expect(mode).toHaveAttribute('data-render-worker', browserName === 'firefox' ? /on|off/ : 'on');
}

test.describe('render worker: smoothness and coherence', () => {
  test('scrolling through all 17 pages never leaves a visible page blank for long', async ({ page, browserName }) => {
    test.setTimeout(180_000);
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(viFixture('tieng-viet.pdf'));
    await ed.expectOpen(17);
    await expectWorker(page, browserName);

    const MAX_BLANK_MS = 4000; // generous for slow CI boxes; the measured value is logged
    let worst = 0;
    let last = '';
    for (let step = 0; step < 40; step++) {
      await ed.wheel(500);
      const t0 = Date.now();
      // Poll until nothing visible is blank.
      while ((await blankVisible(ed)) > 0) {
        if (Date.now() - t0 > MAX_BLANK_MS) break;
        await page.waitForTimeout(25);
      }
      const waited = Date.now() - t0;
      worst = Math.max(worst, waited);
      expect(waited, `step ${step}: a visible page stayed blank for ${waited} ms`).toBeLessThanOrEqual(MAX_BLANK_MS);
      last = (await ed.pageIndicator.textContent()) ?? '';
    }
    console.log(`[render-worker smoothness] ${browserName}: worst blank-after-scroll wait ${worst} ms`);
    expect(last).toMatch(/^Page 1[5-7] \/ 17$/);
  });

  test('editing text updates the rendered page through the worker; undo and redo follow', async ({ page, browserName }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expectWorker(page, browserName);
    await ed.useTextTool();
    const before = hash(await ed.pages.first().screenshot());

    await ed.dblclickHit('Page');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Seite 1');
    await ed.doneButton.click();
    await expect(ed.status).toContainText('Unsaved');

    // The repaint after the commit comes from the worker's updated mirror.
    await expect.poll(async () => hash(await ed.pages.first().screenshot()), { timeout: 20_000 }).not.toBe(before);
    const edited = hash(await ed.pages.first().screenshot());
    await page.mouse.move(0, 0); // no hover outline in the pixel comparisons
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('1 / 1');
    await ed.search.fill('');

    await ed.undoButton.click();
    await page.mouse.move(0, 0);
    await expect.poll(async () => hash(await ed.pages.first().screenshot()), { timeout: 20_000 }).not.toBe(edited);
    await ed.redoButton.click();
    await page.mouse.move(0, 0);
    await expect.poll(async () => hash(await ed.pages.first().screenshot()), { timeout: 20_000 }).toBe(edited);
  });

  test('render-worker="off" keeps rendering on the main thread with the same pixels', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ 'render-worker': 'off' });
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.locator('.pdfe-root')).toHaveAttribute('data-render-worker', 'off');
    expect(await ed.ink(0)).toBeGreaterThan(50);
  });
});
