#!/usr/bin/env node
/**
 * `npm run build:pages` post-step for Cloudflare Pages.
 *
 * With PREVIEW_NOINDEX=1 it writes `_headers` (X-Robots-Tag: noindex, nofollow on every path) and replaces
 * `robots.txt` with `Disallow: /`, for preview/staging deploys. Without the variable it writes neither.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '../docs/.vitepress/dist'));
if (process.env.PREVIEW_NOINDEX === '1') {
  writeFileSync(join(OUT, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
  writeFileSync(join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  console.log('docs-pages: PREVIEW_NOINDEX=1 -> wrote _headers and robots.txt (Disallow: /)');
} else {
  console.log('docs-pages: PREVIEW_NOINDEX not set; no _headers or preview robots.txt written');
}
