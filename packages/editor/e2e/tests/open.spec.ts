import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { ENCRYPTED_PASSWORD, fixture } from '../helpers/fixtures';

test.describe('opening documents', () => {
  test('shows an empty drop-zone before anything is opened', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await expect(ed.emptyState).toBeVisible();
    await expect(ed.saveButton).toBeDisabled();
    await expect(ed.fileName).toHaveText('No file open');
  });

  test('open via the file picker', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(ed.pageIndicator).toHaveText('Page 1 / 3');
    await expect(ed.fileName).toHaveText('multipage.pdf');
    await expect(ed.emptyState).toBeHidden();
    await expect(ed.saveButton).toBeEnabled();
    expect(await ed.ink(0)).toBeGreaterThan(10);
    await expect(ed.eventLog).toContainText('ready: 3');
  });

  test('open via drag and drop onto the editor', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.drop(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(ed.fileName).toHaveText('multipage.pdf');
  });

  test('open via the src attribute', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ src: '/fixtures/multipage.pdf' });
    await ed.expectOpen(3);
    await expect(ed.fileName).toHaveText('multipage.pdf');
  });

  test('a missing src shows an error state and emits an error event', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ src: '/fixtures/does-not-exist.pdf' });
    await expect(ed.errorState).toBeVisible();
    await expect(ed.eventLog).toContainText('error: fetch');
  });

  test('the Document panel shows page count, version and encryption', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(page.locator('[data-testid="doc-pagecount"]')).toHaveText('3');
    await expect(page.locator('[data-testid="doc-version"]')).toHaveText(/^PDF \d\.\d$/);
    await expect(page.locator('[data-testid="doc-encryption"]')).toHaveText('None');
    await expect(page.locator('[data-testid="doc-signatures"]')).toBeVisible();
  });

  test('a corrupt file shows an error state and the editor keeps working', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('this is definitely not a pdf') });
    await expect(ed.errorState).toBeVisible();
    await expect(ed.errorState).toContainText('Could not open this PDF');
    await expect(ed.eventLog).toContainText('error: parse');
    await expect(ed.saveButton).toBeDisabled();
    // Recover by opening a good file.
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await expect(ed.errorState).toBeHidden();
  });

  test('an encrypted file prompts for a password; wrong password errors, right password opens', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('encrypted_aes256.pdf'));
    await expect(ed.passwordDialog).toBeVisible();
    await expect(ed.passwordInput).toBeFocused();

    await ed.passwordInput.fill('definitely-wrong');
    await ed.passwordInput.press('Enter');
    await expect(ed.passwordError).toBeVisible();
    await expect(ed.passwordError).toContainText('Incorrect password');
    await expect(ed.passwordDialog).toBeVisible();

    await ed.passwordInput.fill(ENCRYPTED_PASSWORD);
    await ed.passwordInput.press('Enter');
    await expect(ed.passwordDialog).toBeHidden();
    await ed.expectOpen(1);
    await expect(page.locator('[data-testid="doc-encryption"]')).toHaveText('Password protected');
  });

  test('cancelling the password dialog (Escape) returns to the empty state', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(fixture('encrypted_aes256.pdf'));
    await expect(ed.passwordDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(ed.passwordDialog).toBeHidden();
    await expect(ed.emptyState).toBeVisible();
  });
});
