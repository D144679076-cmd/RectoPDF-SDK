import { expect, test } from '@playwright/test';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';
import { makeLicenseKey } from '../../scripts/gen-test-license.mjs';

// Signing needs an Enterprise licence. The key is minted here, in Node, with the
// committed TEST key; the page only sees it through the URL.
const ENTERPRISE = makeLicenseKey({ tier: 2, domains: ['127.0.0.1'] });

async function openSignPage(page: import('@playwright/test').Page, key = ENTERPRISE): Promise<void> {
  await page.goto(`/sign.html?license-key=${encodeURIComponent(key)}`);
  await expect(page.getByTestId('engine')).toHaveText('ready');
}

async function chooseInputs(page: import('@playwright/test').Page): Promise<void> {
  await page.getByLabel('PDF to sign').setInputFiles(fixture('multipage.pdf'));
  await page.getByLabel('Private key (PKCS#8 DER)').setInputFiles(fixture('test_key.der'));
  await page.getByLabel('Certificate (X.509 DER)').setInputFiles(fixture('test_cert.der'));
}

/** Sign through the page, click the download link, return the saved file path. */
async function signAndDownload(page: import('@playwright/test').Page): Promise<string> {
  await chooseInputs(page);
  await page.getByRole('button', { name: 'Sign', exact: true }).click();
  await expect(page.getByTestId('status')).toHaveText('signed');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download signed PDF' }).click()]);
  const dir = mkdtempSync(join(tmpdir(), 'pdfe-sign-'));
  const path = join(dir, download.suggestedFilename());
  await download.saveAs(path);
  return path;
}

test.describe('PDF signing in the browser build (E1-3)', () => {
  test('sign, download, re-verify: valid signature, signer name, integrity OK', async ({ page }) => {
    await openSignPage(page);
    const signed = await signAndDownload(page);
    expect(readFileSync(signed).includes(Buffer.from('/ByteRange'))).toBe(true);

    await page.getByLabel('PDF to verify').setInputFiles(signed);
    await expect(page.getByTestId('status')).toHaveText('verified');
    const sig = page.getByTestId('sig');
    await expect(sig).toHaveCount(1);
    await expect(sig).toContainText('signer=Test Signer');
    await expect(sig).toContainText('integrity OK');
    await expect(sig).toContainText('whole-file=true');
  });

  test('the signed file reopens in <pdf-editor> and the Document panel shows the signer', async ({ page }) => {
    await openSignPage(page);
    const signed = await signAndDownload(page);

    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(signed);
    await ed.expectOpen(3);
    const panel = page.getByTestId('doc-signatures');
    await expect(panel).not.toContainText('unavailable');
    await expect(panel).toContainText('1 valid signature');
    await expect(page.getByTestId('doc-signature')).toHaveText('Test Signer: Integrity OK');
  });

  test('a tampered copy is reported invalid in the verifier and in <pdf-editor>', async ({ page }) => {
    await openSignPage(page);
    const signed = await signAndDownload(page);
    const bytes = readFileSync(signed);
    // Flip one byte of page content inside the signed range (the first "Page" text run).
    const at = bytes.indexOf(Buffer.from('Page'));
    expect(at).toBeGreaterThan(0);
    bytes[at] = bytes[at] ^ 0x01;
    const tampered = join(mkdtempSync(join(tmpdir(), 'pdfe-tamper-')), 'tampered.pdf');
    writeFileSync(tampered, bytes);

    await page.getByLabel('PDF to verify').setInputFiles(tampered);
    await expect(page.getByTestId('status')).toHaveText('verified');
    await expect(page.getByTestId('sig')).not.toContainText('integrity OK');
    await expect(page.getByTestId('sig')).toContainText('invalid');

    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(tampered);
    await ed.expectOpen(3);
    await expect(page.getByTestId('doc-signatures')).toContainText('invalid');
    await expect(page.getByTestId('doc-signature')).toHaveText('Unknown signer: Integrity check failed');
  });

  test('without an Enterprise licence signing is refused with a clear error', async ({ page }) => {
    await openSignPage(page, makeLicenseKey({ tier: 1, domains: ['127.0.0.1'] }));
    await chooseInputs(page);
    await page.getByRole('button', { name: 'Sign', exact: true }).click();
    await expect(page.getByTestId('status')).toContainText('error');
    await expect(page.getByTestId('status')).toContainText(/enterprise/i);
    await expect(page.getByRole('link', { name: 'Download signed PDF' })).toBeHidden();
  });

  test('B-T path calls the injected transport against the TSA with a timestamp request', async ({ page }) => {
    await openSignPage(page);
    await chooseInputs(page);
    await page.getByRole('button', { name: 'Sign with timestamp (mock TSA)' }).click();
    await expect(page.getByTestId('transport')).toContainText('POST https://tsa.test/ts application/timestamp-query');
    // The mock TSA is offline, so signing fails closed instead of silently downgrading to B-B.
    await expect(page.getByTestId('status')).toContainText('error');
  });
});
