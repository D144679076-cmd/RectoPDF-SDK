import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';
// Keys are minted in the test process (Node) with the committed TEST private
// key; the page only ever receives them through the `license-key` attribute.
import { makeLicenseKey } from '../../scripts/gen-test-license.mjs';

// The harness is served from http://127.0.0.1:5199, so the page hostname is 127.0.0.1.
const NOW = Math.floor(Date.now() / 1000);

async function openWithKey(page: import('@playwright/test').Page, key: string): Promise<EditorPage> {
  const ed = new EditorPage(page);
  await ed.goto({ 'license-key': key });
  await ed.openFile(fixture('multipage.pdf'));
  await ed.expectOpen(3);
  return ed;
}

test.describe('license keys (Ed25519 v2)', () => {
  test('a valid Pro key (expiry + this host) unlocks editing and shows no license error', async ({ page }) => {
    const ed = await openWithKey(page, makeLicenseKey({ tier: 1, expiry: NOW + 86_400, domains: ['127.0.0.1'] }));
    await expect(page.getByTestId('license-error')).toBeHidden();
    // Text editing is a Pro feature: edit, save, reopen through the UI and find the new text.
    await ed.useTextTool();
    await ed.dblclickHit('Page');
    await expect(ed.textInput).toBeFocused();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Seite 1');
    await ed.doneButton.click();
    await expect(ed.status).toContainText('Unsaved');
    const saved = await ed.keep(await ed.saveViaButton());
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await ed.find('Seite');
    await expect(ed.searchCount).toHaveText('1 / 1');
  });

  test('a key locked to this host (exact and wildcard lists) is accepted', async ({ page }) => {
    await openWithKey(page, makeLicenseKey({ domains: ['example.com', '127.0.0.1'] }));
    await expect(page.getByTestId('license-error')).toBeHidden();
  });

  test('a key domain-locked to another host shows a clear license error', async ({ page }) => {
    const ed = await openWithKey(page, makeLicenseKey({ domains: ['customer.example.com', '*.example.org'] }));
    const banner = page.getByTestId('license-error');
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute('role', 'alert');
    await expect(banner).toContainText('not valid for this website');
    await expect(ed.eventLog).toContainText('error: license');
    // The document itself still opens (Free tier: view-only features keep working).
    await expect(ed.pageIndicator).toHaveText('Page 1 / 3');
  });

  test('a wildcard does not match the bare IP/host it was not issued for', async ({ page }) => {
    await openWithKey(page, makeLicenseKey({ domains: ['*.127.0.0.1'] }));
    await expect(page.getByTestId('license-error')).toContainText('not valid for this website');
  });

  test('an expired key says it has expired', async ({ page }) => {
    await openWithKey(page, makeLicenseKey({ expiry: NOW - 3600 }));
    await expect(page.getByTestId('license-error')).toContainText('has expired');
  });

  test('an old v1 (HMAC) key asks for a new key', async ({ page }) => {
    const v1 = Buffer.alloc(105, 7);
    v1[0] = 1;
    await openWithKey(page, v1.toString('base64url'));
    await expect(page.getByTestId('license-error')).toContainText('Request a new key');
  });

  test('a key signed by someone else is rejected as invalid', async ({ page }) => {
    await openWithKey(page, makeLicenseKey({ seedHex: '11'.repeat(32) }));
    await expect(page.getByTestId('license-error')).toContainText('signature check failed');
  });

  test('the license error is shown in Vietnamese when lang="vi"', async ({ page }) => {
    const ed = new EditorPage(page);
    await ed.goto({ lang: 'vi', 'license-key': makeLicenseKey({ domains: ['other.example.com'] }) });
    await ed.openFile(fixture('multipage.pdf'));
    await expect(page.getByTestId('license-error')).toContainText('không hợp lệ cho trang web này');
  });
});
