import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('../../../../pdf-editor-rust-core/tests/fixtures/multipage.pdf', import.meta.url));

test('opens a PDF through the file chooser, renders page 1, shows count/text and searches', async ({ page }) => {
  await page.goto('/harness.html');

  const chooser = page.waitForEvent('filechooser');
  await page.getByLabel('Open PDF').click();
  (await chooser).setFiles(fixture);

  await expect(page.locator('#status')).toHaveText('ready');
  await expect(page.locator('#page-count')).toHaveText(/^[2-9]\d*$/);
  await expect(page.locator('#page-size')).toHaveText(/^\d+x\d+$/);
  await expect(page.locator('#text')).toContainText('Page 1');

  // Canvas holds a real rendering: sized from the page and not blank.
  const canvas = page.locator('#page');
  const box = await canvas.boundingBox();
  expect(box && box.width).toBeGreaterThan(100);
  expect(box && box.height).toBeGreaterThan(100);
  await expect(canvas).toHaveScreenshot('multipage-p1.png');

  // Free-tier search through the real UI.
  await page.getByLabel('Search').fill('Page 2');
  await page.getByRole('button', { name: 'Find' }).click();
  await expect(page.locator('#hit-count')).toContainText('first on page 2');
});

test('reports an error in the DOM for a non-PDF file', async ({ page }) => {
  await page.goto('/harness.html');
  const chooser = page.waitForEvent('filechooser');
  await page.getByLabel('Open PDF').click();
  (await chooser).setFiles({ name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf') });
  await expect(page.locator('#status')).toContainText('error');
});
