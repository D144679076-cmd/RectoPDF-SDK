#!/usr/bin/env node
/**
 * Lighthouse on the built home page (mobile and desktop). Needs the built site served on :4173
 * (`node scripts/docs-serve.mjs`) and a Chromium (uses the Playwright one).
 *   node scripts/docs-lighthouse.mjs [url]
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(ROOT, 'docs/package.json'));
const lighthouse = (await import(req.resolve('lighthouse'))).default;
const chromeLauncher = await import(req.resolve('chrome-launcher'));
const { chromium } = req('@playwright/test');
const url = process.argv[2] ?? 'http://localhost:4173/';
const chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
const out = {};
for (const mode of ['mobile', 'desktop']) {
  const flags = { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] };
  const config = mode === 'desktop' ? (await import(req.resolve('lighthouse/core/config/desktop-config.js'))).default : undefined;
  const r = await lighthouse(url, flags, config);
  const c = r.lhr.categories;
  out[mode] = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.round(v.score * 100)]));
  out[mode].metrics = { LCP: r.lhr.audits['largest-contentful-paint'].displayValue, TBT: r.lhr.audits['total-blocking-time'].displayValue, CLS: r.lhr.audits['cumulative-layout-shift'].displayValue };
  out[mode].failing = Object.values(r.lhr.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative').map((a) => `${a.id}=${a.score}`).slice(0, 12);
}
await chrome.kill();
writeFileSync(join(ROOT, 'docs/.screenshots/lighthouse.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
