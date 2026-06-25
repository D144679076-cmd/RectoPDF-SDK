import { type Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Open a PDF fixture in the editor by injecting it via the hidden file input.
 * Waits for the first page canvas to appear before returning.
 */
export async function openPdf(page: Page, filename: string): Promise<void> {
  const bytes = fs.readFileSync(path.join(__dirname, '../fixtures', filename));
  const input = page.locator('input[type="file"][accept=".pdf"]').first();
  await input.setInputFiles({
    name: filename,
    mimeType: 'application/pdf',
    buffer: Buffer.from(bytes),
  });
  await page.waitForSelector('canvas[data-page="0"]', { timeout: 15_000 });
}
