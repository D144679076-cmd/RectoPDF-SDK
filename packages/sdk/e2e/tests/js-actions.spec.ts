import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('../../../../pdf-editor-rust-core/tests/fixtures/js_actions.pdf', import.meta.url));

// Expected values are the exact ECMAScript results; the native build asserts
// the same list (tests/js_actions_fixture.rs), so wasm must agree bit for bit.
const expected = [
  '0.30000000000000004',
  '1e+21',
  '123.46',
  '1.235e+3',
  '0.00000123',
  'ff',
  '314.159',
  '1.4142135623730951',
  'true',
  '1.000000',
  '0.785398',
  '5e-324',
  '-5e-8',
  '2024-02-29T12:34:56.000Z',
  'number',
];

async function openFixture(page) {
  await page.goto('/harness.html');
  await expect(page.locator('#status')).toHaveText('idle'); // wasm instantiated
  const chooser = page.waitForEvent('filechooser');
  await page.getByLabel('Open PDF').click();
  (await chooser).setFiles(fixture);
  await expect(page.locator('#status')).toHaveText('ready');
}

test('PDF JavaScript runs in the wasm QuickJS engine with exact number formatting', async ({ page }) => {
  await openFixture(page);
  await page.getByRole('button', { name: 'Run format action' }).click();
  await expect(page.locator('#status')).toHaveText('ran');

  const parts = page.locator('#parts li');
  await expect(parts.nth(0)).toHaveText('0.30000000000000004');
  await expect(parts.nth(1)).toHaveText('1e+21');
  for (let i = 0; i < expected.length; i++) {
    await expect(parts.nth(i), `part ${i}`).toHaveText(expected[i]);
  }
  // 20000 strings "s0".."s19999": 10*2 + 90*3 + 900*4 + 9000*5 + 10000*6 chars.
  await expect(parts.nth(15)).toHaveText('108890');
  await expect(parts.nth(16)).toHaveText('{"a":[1,2.5,"x"],"b":null}');
  await expect(page.locator('#alerts')).toHaveText('done:17');
});

test('a field with no action runs cleanly and reports no value', async ({ page }) => {
  await openFixture(page);
  await page.getByLabel('Field').fill('missing');
  await page.getByRole('button', { name: 'Run format action' }).click();
  await expect(page.locator('#status')).toHaveText('ran');
  await expect(page.locator('#raw')).toHaveText('');
});
