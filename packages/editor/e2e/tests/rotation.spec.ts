import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { localFixture } from '../helpers/fixtures';

// rotated-pages.pdf: 300x200 pt pages with identical unrotated content (red square at the
// lower-left, blue at the upper-right, "Hello <tag>" text).
//   1 R0   2 R90   3 R180   4 R270   5 O0 (MediaBox origin 100,50)   6 O90
const CASES = [
  { i: 0, tag: 'R0', w: 300, h: 200 },
  { i: 1, tag: 'R90', w: 200, h: 300 },
  { i: 2, tag: 'R180', w: 300, h: 200 },
  { i: 3, tag: 'R270', w: 200, h: 300 },
  { i: 4, tag: 'O0', w: 300, h: 200 },
  { i: 5, tag: 'O90', w: 200, h: 300 },
];

test.describe('rotated pages and MediaBox origin', () => {
  test.beforeEach(async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(localFixture('rotated-pages.pdf'));
    await ed.expectOpen(6);
  });

  for (const c of CASES) {
    test(`page ${c.tag}: size, orientation snapshot and search highlight`, async ({ page }) => {
      const ed = new EditorPage(page);
      await ed.thumbs.nth(c.i).click();
      const pageBox = ed.pages.nth(c.i);
      await expect(pageBox).toHaveAttribute('data-rendered', 'true');
      const box = await pageBox.boundingBox();
      expect(Math.round(box!.width)).toBe(c.w);
      expect(Math.round(box!.height)).toBe(c.h);
      await page.mouse.move(0, 0);
      await expect(pageBox).toHaveScreenshot(`rotated-${c.tag}.png`);

      // The highlight of "Hello <tag>" must sit over the rendered word, not at its unrotated place.
      // "Hello" matches once on every page; each page shows its own highlight.
      await ed.find('Hello');
      await expect(ed.searchCount).toHaveText(/ \/ 6$/);
      const hit = pageBox.locator('.pdfe-hit');
      await expect(hit).toHaveCount(1);
      await expect(hit).toBeVisible();
      const hb = (await hit.boundingBox())!;
      const pb = (await pageBox.boundingBox())!;
      const rel = { x: hb.x - pb.x, y: hb.y - pb.y };
      // Engine bounds of "Hello" are [40,135.2,160,159.2] (origin-relative) in user space: baseline y=140,
      // 24 pt font, 0.2 descent below / 0.8 ascent above the baseline. Expected display rect:
      const expected = {
        R0: { x: 40, y: 40.8, w: 120, h: 24 }, O0: { x: 40, y: 40.8, w: 120, h: 24 },
        R90: { x: 135.2, y: 40, w: 24, h: 120 }, O90: { x: 135.2, y: 40, w: 24, h: 120 },
        R180: { x: 140, y: 135.2, w: 120, h: 24 },
        R270: { x: 40.8, y: 140, w: 24, h: 120 },
      }[c.tag]!;
      expect(Math.abs(rel.x - expected.x)).toBeLessThan(3);
      expect(Math.abs(rel.y - expected.y)).toBeLessThan(3);
      expect(Math.abs(hb.width - expected.w)).toBeLessThan(3);
      expect(Math.abs(hb.height - expected.h)).toBeLessThan(3);
    });
  }
});
