import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { makeLicenseKey } from '../../../editor/scripts/gen-test-license.mjs';

const fx = (n: string) => fileURLToPath(new URL(`../../../../pdf-editor-rust-core/tests/fixtures/${n}`, import.meta.url));

test('the published full SDK wasm signs and verifies a PDF (Enterprise test key)', async ({ page }) => {
  const key = makeLicenseKey({ tier: 2, domains: ['127.0.0.1'] });
  await page.goto(`/sign.html?license-key=${encodeURIComponent(key)}`);
  await expect(page.locator('#engine')).toHaveText('ready');
  await page.getByLabel('PDF').setInputFiles(fx('multipage.pdf'));
  await page.getByLabel('Key').setInputFiles(fx('test_key.der'));
  await page.getByLabel('Cert').setInputFiles(fx('test_cert.der'));
  await page.getByRole('button', { name: 'Sign and verify' }).click();
  await expect(page.locator('#status')).toHaveText('done');
  await expect(page.locator('#results li')).toHaveText('signer=Test Signer | integrity OK');
});
