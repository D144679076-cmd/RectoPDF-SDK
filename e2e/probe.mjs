import { chromium } from '@playwright/test';
import * as fs from 'node:fs';

const browser = await chromium.launch();
const page = await browser.newPage();
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text().slice(0, 200)}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${String(e).slice(0, 200)}`));

await page.goto('http://localhost:9000/', { waitUntil: 'load' });
const bytes = fs.readFileSync('fixtures/multipage.pdf');
const input = page.locator('input[type="file"][accept=".pdf"]').first();
await input.setInputFiles({ name: 'multipage.pdf', mimeType: 'application/pdf', buffer: bytes });
await page.waitForSelector('canvas[data-page="0"]', { timeout: 15000 });

// focused element
const focused = await page.evaluate(() => {
  const el = document.activeElement;
  return el ? `${el.tagName}${el.getAttribute('data-testid') ? `[${el.getAttribute('data-testid')}]` : ''}` : 'none';
});
console.log('=== focused after openPdf:', focused);

// Ctrl+F
await page.keyboard.press('Control+f');
await page.waitForTimeout(1500);
let n = await page.locator('[data-testid="search-input"]').count();
console.log('=== after Ctrl+F (press):', n, 'search inputs');
const focused2 = await page.evaluate(() => document.activeElement?.tagName);
console.log('=== focused after ctrl+f:', focused2);

// try click on search toolbar button instead
if (n === 0) {
  const btn = page.locator('button[aria-label*="Search" i]').first();
  const btnCount = await page.locator('button[aria-label*="Search" i]').count();
  console.log('=== search toolbar buttons:', btnCount);
  if (btnCount > 0) {
    await btn.click();
    await page.waitForTimeout(1000);
    n = await page.locator('[data-testid="search-input"]').count();
    console.log('=== after button click:', n, 'search inputs');
  }
}

// annotation flow
const editBtn = await page.locator('button:has-text("Edit")').count();
console.log('=== "Edit" buttons:', editBtn);
await page.click('button:has-text("Edit")').catch((e) => console.log('edit click fail', String(e).slice(0, 100)));
await page.waitForTimeout(500);
const annotateBtn = await page.locator('button:has-text("Annotate")').count();
console.log('=== "Annotate" buttons after Edit mode:', annotateBtn);
const bodyNow = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700);
console.log('=== body:', bodyNow);
await browser.close();
