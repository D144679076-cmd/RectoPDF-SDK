import { expect, test } from '@playwright/test';
import { ToolsPage } from '../helpers/annot';
import { fixture } from '../helpers/fixtures';

test.describe('annotations', () => {
  test('highlight a word, save, reopen: listed in Comments and drawn on the page', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    expect(await ed.yellow(0)).toBe(0);

    await ed.useTool(ed.annotTool, 'annot-panel');
    await ed.annotSubTool('highlight');
    const hit = await ed.hitCentre('Page');
    await page.mouse.click(hit.x, hit.y);

    await expect(ed.commentItems).toHaveCount(1);
    await expect(ed.commentItems.first()).toContainText('Highlight');
    await expect(ed.commentItems.first()).toContainText('Page');
    await expect.poll(() => ed.yellow(0)).toBeGreaterThan(50);

    const saved = await ed.keep(await ed.saveViaButton());
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await expect.poll(() => ed.yellow(0)).toBeGreaterThan(50);
    await ed.useTool(ed.annotTool, 'annot-panel');
    await expect(ed.commentItems).toHaveCount(1);
    await expect(ed.commentItems.first()).toContainText('Highlight');
    await expect(page).toHaveScreenshot('highlight-reopened.png', { clip: (await ed.pages.first().boundingBox())! });
  });

  test('a note keeps its text through save and reopen (Vietnamese included)', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    await ed.annotSubTool('note');
    const box = (await ed.pages.first().boundingBox())!;
    await page.mouse.click(box.x + 300, box.y + 250);
    const text = 'Ghi chú: đường Việt Nam';
    await page.getByTestId('annot-note-text').fill(text);
    await page.getByTestId('annot-note-add').click();
    await expect(ed.commentItems).toHaveCount(1);
    await expect(ed.commentItems.first()).toContainText(text);
    await expect(page.getByTestId('annot-selected')).toBeVisible();

    const saved = await ed.keep(await ed.saveViaButton());
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    await expect(ed.commentItems).toHaveCount(1);
    await expect(ed.commentItems.first()).toContainText(text);
    await ed.commentItems.first().click();
    await expect(page.getByTestId('annot-contents')).toHaveValue(text);
  });

  test('keyboard alternatives: note at the centre, and mark the current search match', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    await ed.annotSubTool('note');
    await page.getByTestId('annot-centre').focus();
    await page.keyboard.press('Enter');
    await page.getByTestId('annot-note-text').fill('centre note');
    await page.keyboard.press('Control+Enter');
    await expect(ed.commentItems).toHaveCount(1);

    await ed.annotSubTool('highlight');
    await ed.find('Page 2');
    await page.getByTestId('annot-match').click();
    await expect(ed.commentItems).toHaveCount(2);
    await expect(ed.commentItems.nth(1)).toContainText('Page 2');
    await ed.settle();
    expect(await ed.yellow(1)).toBeGreaterThan(50);
  });

  test('draw ink and shapes, pick a colour, then move, resize and delete a rectangle; undo restores it', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    const box = (await ed.pages.first().boundingBox())!;

    await ed.annotSubTool('ink');
    const red0 = await ed.redInk(0);
    await page.mouse.move(box.x + 100, box.y + 300);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + 100 + i * 15, box.y + 300 + Math.sin(i) * 20);
    await page.mouse.up();
    await expect(ed.commentItems).toHaveCount(1);
    await expect.poll(() => ed.redInk(0)).toBeGreaterThan(red0 + 100);

    await ed.annotSubTool('square');
    await page.getByRole('button', { name: 'Blue' }).click();
    await page.mouse.move(box.x + 100, box.y + 400);
    await page.mouse.down();
    await page.mouse.move(box.x + 200, box.y + 450, { steps: 4 });
    await page.mouse.move(box.x + 260, box.y + 480, { steps: 4 });
    await page.mouse.up();
    await expect(ed.commentItems).toHaveCount(2);
    await ed.annotSubTool('circle');
    await page.mouse.move(box.x + 350, box.y + 400);
    await page.mouse.down();
    await page.mouse.move(box.x + 450, box.y + 480, { steps: 5 });
    await page.mouse.up();
    await expect(ed.commentItems).toHaveCount(3);

    // Select the rectangle by clicking its list entry, then move it with the mouse.
    await ed.annotSubTool('select');
    const rectItem = ed.commentItems.filter({ hasText: 'Rectangle' });
    await rectItem.click();
    const sel = page.locator('.pdfe-an.is-selected');
    await expect(sel).toBeVisible();
    const b0 = (await sel.boundingBox())!;
    await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2);
    await page.mouse.down();
    await page.mouse.move(b0.x + b0.width / 2 + 60, b0.y + b0.height / 2 + 20, { steps: 5 });
    await page.mouse.up();
    await expect.poll(async () => (await page.locator('.pdfe-an.is-selected').boundingBox())!.x).toBeGreaterThan(b0.x + 40);
    const b1 = (await page.locator('.pdfe-an.is-selected').boundingBox())!;

    // Resize with the east handle.
    const handle = page.locator('.pdfe-an.is-selected [data-handle="e"]');
    const hb = (await handle.boundingBox())!;
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
    await page.mouse.down();
    await page.mouse.move(hb.x + hb.width / 2 + 50, hb.y + hb.height / 2, { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => (await page.locator('.pdfe-an.is-selected').boundingBox())!.width).toBeGreaterThan(b1.width + 30);

    // Delete via the panel, then undo brings it back.
    await page.getByTestId('annot-delete').click();
    await expect(ed.commentItems).toHaveCount(2);
    await ed.undoButton.click();
    await expect(ed.commentItems).toHaveCount(3);
  });

  test('colour and opacity are stored with the annotation and shown again when it is selected', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    await ed.annotSubTool('underline');
    await page.getByRole('button', { name: 'Green' }).click();
    await page.getByTestId('annot-opacity').fill('60');
    const hit = await ed.hitCentre('Page');
    await page.mouse.click(hit.x, hit.y);
    await expect(ed.commentItems).toHaveCount(1);
    const saved = await ed.keep(await ed.saveViaButton());
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    await ed.commentItems.first().click();
    await expect(page.getByTestId('annot-opacity')).toHaveValue('60');
    await expect(page.getByRole('button', { name: 'Green' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('the Free tier sees the upsell in the Annotate, Redact and Forms tools', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto({ free: '1' });
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.annotTool, 'annot-panel');
    await expect(page.getByTestId('annot-upsell')).toBeVisible();
    await expect(page.getByTestId('annot-upsell')).toContainText('Pro');
    await ed.useTool(ed.redactTool, 'redact-panel');
    await expect(page.getByTestId('redact-upsell')).toBeVisible();
    await expect(page.getByTestId('redact-apply')).toBeHidden();
    await ed.useTool(ed.formsTool, 'forms-panel');
    await expect(page.getByTestId('forms-upsell')).toBeVisible();
  });
});
