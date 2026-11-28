import { expect, test } from '@playwright/test';
import { ToolsPage } from '../helpers/annot';
import { fixture } from '../helpers/fixtures';

test.describe('forms', () => {
  test('fill a text field and a checkbox, save, reopen: the values persist', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('form.pdf'));
    await ed.expectOpen(1);
    await ed.useTool(ed.formsTool, 'forms-panel');

    const name = page.getByRole('textbox', { name: 'FullName' });
    const terms = page.getByRole('checkbox', { name: 'AcceptTerms' });
    await expect(name).toHaveValue('Initial Value');
    await expect(terms).not.toBeChecked();
    await expect(page.getByTestId('forms-item')).toHaveCount(2);

    await name.fill('Nguyễn Văn An');
    await name.press('Tab');
    await expect(terms).toBeFocused(); // tab order follows the page
    await terms.check();
    await expect(ed.status).toContainText('Unsaved');

    const saved = await ed.keep(await ed.saveViaButton());
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(1);
    await ed.useTool(ed.formsTool, 'forms-panel');
    await expect(page.getByRole('textbox', { name: 'FullName' })).toHaveValue('Nguyễn Văn An');
    await expect(page.getByRole('checkbox', { name: 'AcceptTerms' })).toBeChecked();
  });

  test('undo reverts a form edit', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('form.pdf'));
    await ed.expectOpen(1);
    await ed.useTool(ed.formsTool, 'forms-panel');
    const terms = page.getByRole('checkbox', { name: 'AcceptTerms' });
    await terms.check();
    await expect(ed.undoButton).toBeEnabled();
    await ed.undoButton.click();
    await expect(page.getByRole('checkbox', { name: 'AcceptTerms' })).not.toBeChecked();
  });

  test('a document without fields says so', async ({ page }) => {
    const ed = new ToolsPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.useTool(ed.formsTool, 'forms-panel');
    await expect(page.getByTestId('forms-none')).toBeVisible();
  });
});
