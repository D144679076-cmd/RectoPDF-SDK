import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { ToolsPage } from '../helpers/annot';
import { fixture } from '../helpers/fixtures';

async function serious(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
}

test.describe('accessibility', () => {
  test('no serious or critical axe violations on the empty editor', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    expect(await serious(page)).toEqual([]);
  });

  test('no serious or critical axe violations with a document loaded', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.locator('.pdfe-thumb[data-rendered="true"]')).toHaveCount(3);
    expect(await serious(page)).toEqual([]);
  });

  test('no serious or critical axe violations in the text tool, idle and while editing', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTextTool();
    expect(await serious(page)).toEqual([]);
    await ed.dblclickHit('Page');
    await expect(ed.textInput).toBeFocused();
    expect(await serious(page)).toEqual([]);
  });

  test('no serious or critical axe violations with the format panel active (block open, then Vietnamese idle)', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTextTool();
    await ed.dblclickHit('Page');
    await expect(ed.textInput).toBeFocused();
    await ed.fmtBold.click();
    await expect(ed.fmtBold).toHaveAttribute('aria-pressed', 'true');
    expect(await serious(page)).toEqual([]);

    await ed.goto({ lang: 'vi' });
    await ed.openFile(fixture('multipage.pdf'));
    await expect(ed.pageIndicator).toHaveText('Trang 1 / 3');
    await page.locator('[data-tool="text"]').click();
    await expect(page.getByRole('group', { name: 'Định dạng chữ' })).toBeVisible();
    expect(await serious(page)).toEqual([]);
  });

  test('no serious or critical axe violations in the Annotate panel, with a note selected, and in Vietnamese', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    expect(await serious(page)).toEqual([]);
    await ed.annotSubTool('note');
    await page.getByTestId('annot-centre').click();
    await page.getByTestId('annot-note-text').fill('a note');
    expect(await serious(page)).toEqual([]);
    await page.getByTestId('annot-note-add').click();
    await expect(page.getByTestId('annot-selected')).toBeVisible();
    expect(await serious(page)).toEqual([]);

    await ed.goto({ lang: 'vi' });
    await ed.openFile(fixture('multipage.pdf'));
    await expect(ed.pageIndicator).toHaveText('Trang 1 / 3');
    await ed.useTool(ed.annotTool, 'annot-panel');
    await expect(page.getByRole('group', { name: 'Công cụ chú thích' })).toBeVisible();
    expect(await serious(page)).toEqual([]);
  });

  test('no serious or critical axe violations in the Redact panel and its confirmation dialog', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.redactTool, 'redact-panel');
    expect(await serious(page)).toEqual([]);
    await page.getByRole('button', { name: 'Draw area' }).click();
    await page.getByTestId('redact-centre').click();
    await expect(page.getByTestId('redact-item')).toHaveCount(1);
    expect(await serious(page)).toEqual([]);
    await page.getByTestId('redact-apply').click();
    await expect(page.getByTestId('redact-dialog')).toBeVisible();
    await expect(page.getByTestId('redact-cancel')).toBeFocused();
    // Focus stays trapped in the dialog: Tab cycles among its controls only.
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('redact-ack')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByTestId('redact-cancel')).toBeFocused();
    expect(await serious(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('redact-dialog')).toBeHidden();
  });

  test('no serious or critical axe violations in the Forms panel with widgets on the page', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('form.pdf'));
    await ed.expectOpen(1);
    await ed.useTool(ed.formsTool, 'forms-panel');
    await expect(page.getByTestId('form-widget')).toHaveCount(2);
    expect(await serious(page)).toEqual([]);
  });

  // T3 (.fix_plan/known-limitations-2026-11-24.md): Firefox's content process occasionally dies with
  // SIGSEGV inside axe while the password dialog is open; unrelated to the editor, SDK or engine.
  test.describe('password dialog', () => {
    test.describe.configure({ retries: 2 });
    test('no serious or critical axe violations in the password dialog and error state', async ({ page }) => {
      const ed = new EditorPage(page);
      await ed.goto();
      await ed.openFile(fixture('encrypted_aes256.pdf'));
      await expect(ed.passwordDialog).toBeVisible();
      expect(await serious(page)).toEqual([]);
      await page.keyboard.press('Escape');
      await ed.openFile({ name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nope') });
      await expect(ed.errorState).toBeVisible();
      expect(await serious(page)).toEqual([]);
    });
  });

  test('Vietnamese UI also passes axe', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ lang: 'vi' });
    await ed.openFile(fixture('multipage.pdf'));
    await expect(ed.pageIndicator).toHaveText('Trang 1 / 3');
    expect(await serious(page)).toEqual([]);
  });
});

test.describe('keyboard', () => {
  test('Tab reaches tools, search, open, save, then thumbnails, page area and zoom controls', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.page.locator('body').click({ position: { x: 1, y: 1 } });

    const select = page.getByRole('button', { name: 'Select' });
    const order = [select, ed.textTool, page.locator('[data-tool="annotate"]'), page.locator('[data-tool="forms"]'), page.locator('[data-tool="redact"]'), page.locator('[data-tool="sign"]'), ed.search, ed.matchAccents, ed.openButton, ed.saveButton, ...[0, 1, 2, 3, 4].map((i) => page.locator('.pdfe-pagetools button:not([disabled])').nth(i)), ed.thumbs.nth(0), ed.thumbs.nth(1), ed.thumbs.nth(2), ed.scroller, ed.zoomOutBtn, ed.zoomInBtn, ed.fitWidthBtn];
    for (const target of order) {
      await page.keyboard.press('Tab');
      // Firefox makes an overflowing scroll container a tab stop; step over it.
      if (await page.locator('.pdfe-side-scroll:focus').count()) await page.keyboard.press('Tab');
      await expect(target).toBeFocused();
    }
  });

  test('toolbar buttons expose labels and pressed state', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.getByRole('button', { name: 'Select' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Redo' })).toBeDisabled();
  });
});

test.describe('accessibility: page tools and signing (E4)', () => {
  test('no serious axe violations with the page tools, the delete dialog and the sign panel', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.locator('.pdfe-thumb[data-rendered="true"]')).toHaveCount(3);
    expect(await serious(page)).toEqual([]);
    await ed.thumbs.nth(1).click();
    await page.getByRole('button', { name: 'Delete pages', exact: true }).click();
    await expect(page.getByTestId('confirm-dialog')).toBeVisible();
    expect(await serious(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await page.locator('[data-tool="sign"]').click();
    await expect(page.getByTestId('sign-panel')).toBeVisible();
    expect(await serious(page)).toEqual([]);
  });

  test('no serious axe violations on the Free-tier upsells', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ free: '1' });
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await page.locator('[data-tool="sign"]').click();
    await expect(page.getByTestId('sign-upsell')).toBeVisible();
    expect(await serious(page)).toEqual([]);
  });
});
