import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import type { Locator, Page } from '@playwright/test';

/**
 * Drop a real file onto `target`, as a user dragging it from the desktop.
 * Builds a DataTransfer containing the file bytes and fires the drag sequence.
 * This is the only helper allowed to run script in the page (see eslint.config.js).
 */
export async function dropFile(page: Page, target: Locator, filePath: string, mime = 'application/pdf'): Promise<void> {
  const b64 = readFileSync(filePath).toString('base64');
  const dataTransfer = await page.evaluateHandle(
    ({ b64: data, name, type }) => {
      const bin = atob(data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const dt = new DataTransfer();
      dt.items.add(new File([bytes], name, { type }));
      return dt;
    },
    { b64, name: basename(filePath), type: mime },
  );
  for (const type of ['dragenter', 'dragover', 'drop']) {
    await target.dispatchEvent(type, { dataTransfer });
  }
}
