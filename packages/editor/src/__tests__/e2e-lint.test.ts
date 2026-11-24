// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ESLint } from 'eslint';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../..');
const eslint = new ESLint({ cwd: root, overrideConfigFile: resolve(root, 'eslint.config.js') });

async function lint(code: string, file = 'e2e/tests/sample.spec.ts'): Promise<string[]> {
  const [res] = await eslint.lintText(code, { filePath: resolve(root, file) });
  return res!.messages.map((m) => m.message);
}

describe('e2e lint rules (user-like tests only)', () => {
  it.each([
    ['page.evaluate', 'await page.evaluate(() => 1);'],
    ['evaluateHandle', 'await page.evaluateHandle(() => 1);'],
    ['locator.evaluate', "await page.locator('x').evaluate((n) => n);"],
    ['$eval', "await page.$eval('x', (n) => n);"],
    ['dispatchEvent', "await page.locator('x').dispatchEvent('drop');"],
    ['waitForFunction', 'await page.waitForFunction(() => true);'],
    ['addInitScript', 'await page.addInitScript(() => 1);'],
    ['el.load()', "await el.load('x.pdf');"],
    ['el.save()', 'const b = await el.save();'],
    ['el.setTool()', "el.setTool('text');"],
    ['.editor access', 'const x = el.editor;'],
    ['undo/redo', 'el.undo(); el.redo();'],
  ])('rejects %s', async (_name, code) => {
    expect((await lint(code)).length).toBeGreaterThan(0);
  });

  it.each([
    ["await page.locator('button').click();"],
    ["await page.keyboard.press('Control+S');"],
    ["await page.mouse.wheel(0, 100);"],
    ["await input.setInputFiles('/tmp/a.pdf');"],
    ["await expect(page.locator('.x')).toHaveText('y');"],
    ["const [d] = await Promise.all([page.waitForEvent('download'), btn.click()]); await d.saveAs('/tmp/x');"],
  ])('allows user-like call: %s', async (code) => {
    expect(await lint(code)).toEqual([]);
  });

  it('exempts only the synthetic-drop helper from the script rules', async () => {
    const code = 'await page.evaluateHandle(() => new DataTransfer()); await t.dispatchEvent("drop");';
    expect(await lint(code, 'e2e/helpers/synthetic-drop.ts')).toEqual([]);
    expect((await lint(code, 'e2e/helpers/other.ts')).length).toBeGreaterThan(0);
    // ...but even the helper must not call the component API.
    expect((await lint("await el.load('x');", 'e2e/helpers/synthetic-drop.ts')).length).toBeGreaterThan(0);
  });

  it('the real e2e directory is clean', async () => {
    const results = await eslint.lintFiles(['e2e']);
    const errors = results.flatMap((r) => r.messages.map((m) => `${r.filePath}: ${m.message}`));
    expect(errors).toEqual([]);
  });
});
