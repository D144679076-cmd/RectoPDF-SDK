#!/usr/bin/env node
/** One-off generator for docs/public icons (PWA) and og.png, drawn from the Recto mark. Run: node scripts/docs-assets.mjs */
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(ROOT, 'docs/package.json'))('@playwright/test');
const mark = (w, red = '#C42B1C', ink = '#16161A') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${(w * 28) / 22}" viewBox="0 0 22 28" fill="none"><path d="M1 1h13l7 7v19H1z" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 1v7h7" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 14h11M5 18h11M5 22h7" stroke="${red}" stroke-width="2" stroke-linecap="round"/></svg>`;
const icon = (size, scale) => `<body style="margin:0;background:#FAFAF7;display:grid;place-items:center;width:${size}px;height:${size}px">${mark(size * scale)}</body>`;
const og = `<body style="margin:0;width:1200px;height:630px;background:#FAFAF7;font-family:'Source Serif 4',Georgia,serif;color:#16161A;display:flex;flex-direction:column;justify-content:center;padding:0 90px;box-sizing:border-box">
<div style="display:flex;align-items:center;gap:18px;margin-bottom:36px">${mark(46)}<span style="font-size:44px;font-weight:600">Recto</span></div>
<div style="font-size:72px;font-weight:600;line-height:1.08;max-width:980px">Edit PDFs in the browser. The file never leaves the device.</div>
<div style="font-family:monospace;font-size:26px;color:#5A5A63;margin-top:40px">PDF SDK · Rust → WebAssembly · recto.lynx-lab.org</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:10px;background:#C42B1C"></div></body>`;
const b = await chromium.launch();
const shot = async (html, w, h, out) => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html);
  await p.screenshot({ path: join(ROOT, 'docs/public', out) });
  await p.close();
};
await shot(icon(192, 0.5), 192, 192, 'icons/icon-192.png');
await shot(icon(512, 0.5), 512, 512, 'icons/icon-512.png');
await shot(icon(512, 0.36), 512, 512, 'icons/maskable-512.png');
await shot(og, 1200, 630, 'og.png');
await b.close();
console.log('docs-assets: wrote icons and og.png');
