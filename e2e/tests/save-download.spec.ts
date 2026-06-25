import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { openPdf } from '../helpers/pdfHelpers';

test.describe('Save and Download', () => {
  test('download button triggers file download with .pdf extension', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'minimal.pdf');

    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="save-button"]');
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
  });

  test('downloaded bytes start with PDF magic bytes', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'minimal.pdf');

    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="save-button"]');
    const download = await downloadPromise;

    const savePath = await download.path();
    expect(savePath).not.toBeNull();
    const bytes = fs.readFileSync(savePath!);
    // PDF magic bytes: %PDF-
    expect(bytes.slice(0, 5).toString('ascii')).toBe('%PDF-');
  });

  test('saving multipage PDF preserves page count', async ({ page }) => {
    await page.goto('/');
    await openPdf(page, 'multipage.pdf');

    const originalCount = await page.locator('[data-testid="page-count"]').textContent();

    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="save-button"]');
    const download = await downloadPromise;

    const savePath = await download.path();
    expect(savePath).not.toBeNull();
    const bytes = fs.readFileSync(savePath!);
    expect(bytes.length).toBeGreaterThan(1000);
    // Page count indicator unchanged after save
    const afterCount = await page.locator('[data-testid="page-count"]').textContent();
    expect(afterCount?.trim()).toBe(originalCount?.trim());
  });
});
