import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { ENCRYPTED_PASSWORD, fixture } from '../helpers/fixtures';

const garbage = { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nope') };

test.describe('repeated opens', () => {
  test('encrypted, damaged and valid files can be opened back to back and the editor stays usable', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto();
    for (let i = 0; i < 6; i++) {
      await ed.openFile(fixture('encrypted_aes256.pdf'));
      await expect(ed.passwordDialog).toBeVisible();
      await ed.passwordInput.fill('definitely-wrong');
      await ed.passwordInput.press('Enter');
      await expect(ed.passwordError).toBeVisible();
      await ed.passwordInput.press('Escape');
      await expect(ed.passwordDialog).toBeHidden();

      await ed.openFile(garbage);
      await expect(ed.errorState).toBeVisible();

      await ed.openFile(fixture('multipage.pdf'));
      await ed.expectOpen(3);
    }
    // The last document is still fully interactive after all the failed and replaced opens.
    await ed.openFile(fixture('encrypted_aes256.pdf'));
    await ed.passwordInput.fill(ENCRYPTED_PASSWORD);
    await ed.passwordInput.press('Enter');
    await expect(ed.passwordDialog).toBeHidden();
    await ed.expectOpen(1);
    await ed.openFile(fixture('multipage.pdf'));
    await ed.expectOpen(3);
    await ed.zoomInBtn.click();
    await expect(ed.pages.first()).toHaveAttribute('data-rendered', 'true');
  });
});
