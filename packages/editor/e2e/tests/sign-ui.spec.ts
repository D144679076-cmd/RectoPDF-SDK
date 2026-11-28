import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';
import { makeLicenseKey } from '../../scripts/gen-test-license.mjs';

// Keys are minted in Node with the committed TEST key; the page only sees them through the URL.
const ENTERPRISE = makeLicenseKey({ tier: 2, domains: ['127.0.0.1'] });
const PRO = makeLicenseKey({ tier: 1, domains: ['127.0.0.1'] });

async function open(page: Page, key: string): Promise<EditorPage> {
  const ed = new EditorPage(page);
  await ed.goto({ 'license-key': key });
  await ed.openFile(fixture('multipage.pdf'));
  await ed.expectOpen(3);
  return ed;
}

test.describe('Sign tool (Enterprise)', () => {
  test('a Pro key shows the upsell instead of the Sign button', async ({ page }) => {
    await open(page, PRO);
    await page.locator('[data-tool="sign"]').click();
    await expect(page.getByTestId('sign-upsell')).toBeVisible();
    await expect(page.getByTestId('sign-upsell')).toContainText('Enterprise');
    await expect(page.getByTestId('sign-button')).toBeHidden();
    await expect(page.getByLabel('Private key (PKCS#8 DER)')).toBeHidden();
  });

  test('sign visibly with a key and certificate, save, reopen: 1 valid signature and a visible appearance', async ({ page }) => {
    const ed = await open(page, ENTERPRISE);
    await page.locator('[data-tool="sign"]').click();
    await expect(page.getByTestId('sign-privacy')).toContainText('stay on this device');
    const button = page.getByTestId('sign-button');
    await expect(button).toBeDisabled();

    await page.getByLabel('Private key (PKCS#8 DER)').setInputFiles(fixture('test_key.der'));
    await page.getByLabel('Certificate (X.509 DER)').setInputFiles(fixture('test_cert.der'));
    await page.getByLabel('Reason').fill('Approved');
    await page.getByLabel('Location').fill('Hanoi');
    await expect(button).toBeDisabled(); // visible placement still needs a rectangle

    // Draw the signature rectangle on page 1 with the mouse.
    const box = (await ed.pages.first().boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + box.height - 700);
    await page.mouse.down();
    await page.mouse.move(box.x + 120, box.y + box.height - 670, { steps: 5 });
    await page.mouse.move(box.x + 240, box.y + box.height - 630, { steps: 5 });
    await page.mouse.up();
    await expect(page.getByTestId('sign-rect')).toBeVisible();
    await expect(page.getByTestId('sign-hint')).toContainText('Placed on page 1');
    await expect(button).toBeEnabled();
    await button.click();

    // The document is replaced by the signed one and the Document panel shows the verification.
    const panel = page.getByTestId('doc-signatures');
    await expect(panel).toContainText('1 valid signature');
    await expect(page.getByTestId('doc-signature')).toHaveText('Test Signer: Integrity OK');
    await expect(page.getByTestId('announcer')).toContainText('Document signed');
    // Key material is gone from the form.
    await page.locator('[data-tool="sign"]').click();
    await expect(page.getByLabel('Private key (PKCS#8 DER)')).toHaveValue('');
    await expect(button).toBeDisabled();
    await page.locator('[data-tool="select"]').click();
    await expect(ed.pages.first()).toHaveAttribute('data-rendered', 'true');

    const saved = await ed.keep(await ed.saveViaButton());
    // The engine's page renderer does not draw annotations yet, so the visible appearance is
    // checked in the saved file: a widget appearance stream with the signature text and reason.
    const bytes = readFileSync(saved);
    expect(bytes.includes(Buffer.from('(Digitally signed) Tj'))).toBe(true);
    expect(bytes.includes(Buffer.from('(Reason: Approved) Tj'))).toBe(true);
    expect(bytes.includes(Buffer.from('(Location: Hanoi) Tj'))).toBe(true);
    await page.reload();
    await ed.openFile(saved);
    await ed.expectOpen(3);
    await expect(page.getByTestId('doc-signatures')).toContainText('1 valid signature');
  });

  test('an invisible signature needs no rectangle', async ({ page }) => {
    const ed = await open(page, ENTERPRISE);
    await page.locator('[data-tool="sign"]').click();
    await page.getByLabel('Private key (PKCS#8 DER)').setInputFiles(fixture('test_key.der'));
    await page.getByLabel('Certificate (X.509 DER)').setInputFiles(fixture('test_cert.der'));
    await page.getByRole('radio', { name: 'Invisible' }).check();
    await expect(page.getByTestId('sign-button')).toBeEnabled();
    await page.getByTestId('sign-button').click();
    await expect(page.getByTestId('doc-signatures')).toContainText('1 valid signature');
    await expect(ed.pageIndicator).toHaveText('Page 1 / 3');
  });

  test('a wrong key file reports the failure and clears the inputs', async ({ page }) => {
    await open(page, ENTERPRISE);
    await page.locator('[data-tool="sign"]').click();
    await page.getByLabel('Private key (PKCS#8 DER)').setInputFiles(fixture('test_cert.der'));
    await page.getByLabel('Certificate (X.509 DER)').setInputFiles(fixture('test_cert.der'));
    await page.getByRole('radio', { name: 'Invisible' }).check();
    await page.getByTestId('sign-button').click();
    await expect(page.getByTestId('sign-status')).toContainText('Signing failed');
    await expect(page.getByTestId('sign-status')).toHaveAttribute('role', 'alert');
    await expect(page.getByLabel('Private key (PKCS#8 DER)')).toHaveValue('');
  });
});
