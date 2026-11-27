#!/usr/bin/env node
/** Screenshots of the built site (served on :4173) at 1440 and 390 px into docs/.screenshots/. */
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(ROOT, 'docs/package.json'))('@playwright/test');
const base = process.env.BASE ?? 'http://localhost:4173';
const pages = { home: '/', docs: '/docs/guide/getting-started', pricing: '/pricing', app: '/app', 'home-vi': '/vi/' };
const b = await chromium.launch();
for (const [w, h, tag] of [[1440, 900, '1440'], [390, 844, '390']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  for (const [name, path] of Object.entries(pages)) {
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: 'networkidle' });
    if (name === 'app') await p.waitForSelector('pdf-editor', { timeout: 60000 });
    await p.screenshot({ path: join(ROOT, `docs/.screenshots/${name}-${tag}.png`), fullPage: name !== 'app' });
    await p.close();
  }
  await ctx.close();
}
await b.close();
console.log('screenshots done');
