import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { fixture } from '../helpers/fixtures';

test('a wrong wasm-url shows an engine-load error, not "file is damaged"', async ({ page }) => {
  const ed = new EditorPage(page);
  await ed.goto({ 'wasm-url': '/does-not-exist.wasm' });
  await ed.openFile(fixture('multipage.pdf'));
  await expect(ed.errorState).toBeVisible();
  await expect(ed.errorState).toContainText('PDF engine could not be loaded');
  await expect(ed.errorState).not.toContainText('damaged');
  await expect(ed.eventLog).toContainText('error: engine');
});
