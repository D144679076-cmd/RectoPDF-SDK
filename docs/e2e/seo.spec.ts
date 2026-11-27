import { test, expect, type Page } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = join(process.cwd(), '.vitepress/dist');
const SITE = 'https://recto.lynx-lab.org';

async function jsonLd(page: Page): Promise<any[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  return raw.map((r) => JSON.parse(r));
}

const pages: [string, string[]][] = [
  ['/', ['Organization', 'SoftwareApplication', 'FAQPage']],
  ['/pricing', ['SoftwareApplication', 'BreadcrumbList']],
  ['/faq', ['FAQPage', 'BreadcrumbList']],
  ['/docs/guide/getting-started', ['TechArticle', 'BreadcrumbList']],
  ['/docs/recipes/edit-text', ['TechArticle', 'HowTo', 'BreadcrumbList']],
  ['/vi/', ['Organization', 'SoftwareApplication', 'FAQPage']],
];
for (const [path, types] of pages) {
  test(`JSON-LD parses with expected types: ${path}`, async ({ page }) => {
    await page.goto(path);
    const got = (await jsonLd(page)).map((o) => o['@type']);
    for (const t of types) expect(got).toContain(t);
  });
}

test('software offers: Free 0 and Pro 150 USD', async ({ page }) => {
  await page.goto('/');
  const app = (await jsonLd(page)).find((o) => o['@type'] === 'SoftwareApplication');
  expect(app.offers.map((o: any) => [o.price, o.priceCurrency])).toEqual([['0', 'USD'], ['150', 'USD']]);
});

test('canonical, hreflang, OG and Twitter tags', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${SITE}/pricing`);
  await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href', `${SITE}/pricing`);
  await expect(page.locator('link[rel=alternate][hreflang=vi]')).toHaveAttribute('href', `${SITE}/vi/pricing`);
  await expect(page.locator('link[rel=alternate][hreflang=x-default]')).toHaveAttribute('href', `${SITE}/pricing`);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}/og.png`);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  await page.goto('/docs/guide/getting-started');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${SITE}/docs/guide/getting-started`);
});

test('built layout: clean-URL files, no index.html redirect traps, sitemap, robots, llms, md copies', async () => {
  for (const f of ['pricing.html', 'faq.html', 'app.html', 'compare/pdfjs.html', 'docs/guide/getting-started.html', 'docs/index.html', 'vi/index.html', 'vi/docs/faq.html', 'sw.js', 'manifest.webmanifest', 'llms.txt', 'llms-full.txt', 'docs/guide/getting-started.md', 'pricing.md', 'robots.txt', 'sitemap.xml', '_redirects']) {
    if (f === '_redirects') continue;
    expect(existsSync(join(DIST, f)), f).toBe(true);
  }
  expect(existsSync(join(DIST, 'status-report-2026-11-07.html'))).toBe(false);
  expect(existsSync(join(DIST, 'competitive-feature-report-2026-11-07.html'))).toBe(false);
  const sm = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  expect(sm).toContain(`<loc>${SITE}/pricing</loc>`);
  expect(sm).toContain(`<loc>${SITE}/docs/guide/getting-started</loc>`);
  expect(sm).not.toMatch(/\.html<\/loc>/);
  expect(sm).toContain('<lastmod>');
  const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Bingbot', 'Applebot-Extended']) expect(robots).toContain(`User-agent: ${bot}`);
  expect(robots).not.toContain('Disallow: /');
  expect(readFileSync(join(DIST, 'llms.txt'), 'utf8')).toContain(`${SITE}/docs/guide/getting-started.md`);
  for (const f of ['index.html', 'docs/guide/licensing.html']) expect(readFileSync(join(DIST, f), 'utf8')).not.toContain('href="/recto/');
});

test('internal links in the built docs all resolve', async ({ request }) => {
  const seen = new Set<string>();
  const queue = ['/', '/pricing', '/faq', '/docs/', '/vi/', '/docs/guide/getting-started', '/vi/docs/guide/licensing'];
  const broken: string[] = [];
  for (const start of queue) {
    const html = await (await request.get(start)).text();
    for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
      const href = m[1]!;
      if (seen.has(href) || /\.(js|css|png|svg|woff2|xml|txt|webmanifest|md|pdf)$/.test(href)) continue;
      seen.add(href);
      const r = await request.get(href, { maxRedirects: 0 });
      if (r.status() >= 400) broken.push(`${start} -> ${href} (${r.status()})`);
    }
  }
  expect(broken).toEqual([]);
});
