import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { localFixture } from '../helpers/fixtures';

const busy = (ed: EditorPage) => ed.page.locator('[data-testid="busy"]');

test.describe('loaders', () => {
  test('a slow PDF download shows "Opening document…", then it disappears', async ({ page }) => {
    await page.route('**/fixtures/multipage.pdf', async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    const ed = new EditorPage(page);
    await ed.goto({ src: '/fixtures/multipage.pdf' });
    await expect(busy(ed)).toBeVisible();
    await expect(busy(ed)).toHaveAttribute('role', 'status');
    await expect(busy(ed)).toContainText('Opening document…');
    await ed.expectOpen(3);
    await expect(busy(ed)).toBeHidden();
  });

  test('a slow engine (.wasm) download shows "Preparing engine…", then it disappears', async ({ page }) => {
    await page.route('**/*.wasm', async (route) => {
      await new Promise((r) => setTimeout(r, 2000));
      await route.continue();
    });
    const ed = new EditorPage(page);
    await ed.goto({ src: '/fixtures/multipage.pdf' });
    await expect(busy(ed)).toContainText('Preparing engine…');
    await ed.expectOpen(3);
    await expect(busy(ed)).toBeHidden();
  });

  test('fast steps show no loader at all', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await expect(busy(ed)).toBeHidden();
    await ed.openFile(localFixture('rotated-pages.pdf'));
    await ed.expectOpen(6);
    await expect(busy(ed)).toBeHidden();
  });

  test('page boxes keep their size from skeleton to painted canvas (no layout shift)', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ src: '/fixtures/multipage.pdf' });
    await expect(ed.pages).toHaveCount(3);
    const first = ed.pages.first();
    const skeleton = await first.boundingBox();
    await expect(first).toHaveAttribute('data-rendered', 'true');
    const painted = await first.boundingBox();
    expect(skeleton).not.toBeNull();
    expect(painted!.width).toBe(skeleton!.width);
    expect(painted!.height).toBe(skeleton!.height);
    // Every page box (rendered or not) has the real page aspect ratio.
    for (let i = 0; i < 3; i++) {
      const b = (await ed.pages.nth(i).boundingBox())!;
      expect(b.height / b.width).toBeCloseTo(792 / 612, 1);
    }
  });

  test('Saving shows no stuck loader and the editor stays usable', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ src: '/fixtures/multipage.pdf' });
    await ed.expectOpen(3);
    await ed.keep(await ed.saveViaButton());
    await expect(busy(ed)).toBeHidden();
  });
});
