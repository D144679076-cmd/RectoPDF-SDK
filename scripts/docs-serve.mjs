#!/usr/bin/env node
/**
 * Tiny static server for the built site that mimics Cloudflare Pages: clean URLs (`/x` serves `x.html`,
 * `/dir/` serves `dir/index.html`), no trailing-slash redirect for files, `application/wasm` MIME type.
 *   node scripts/docs-serve.mjs [port] [dir]
 * `/quota/claim` answers like the quota Worker when QUOTA_STUB=1 (used by the e2e tests).
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const root = resolve(process.argv[3] ?? join(dirname(fileURLToPath(import.meta.url)), '../docs/.vitepress/dist'));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.md': 'text/markdown; charset=utf-8', '.webmanifest': 'application/manifest+json' };

function resolveFile(path) {
  const p = normalize(decodeURIComponent(path)).replace(/^(\.\.[/\\])+/, '');
  const f = join(root, p);
  if (p.endsWith('/')) { const i = join(f, 'index.html'); return existsSync(i) ? i : null; }
  if (existsSync(f) && statSync(f).isFile()) return f;
  if (existsSync(f + '.html')) return f + '.html';
  return null;
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/quota/claim' && process.env.QUOTA_STUB === '1') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ allowed: true, remaining: 2, used: 1, limit: 3, resetAt: new Date(Date.now() + 36e5).toISOString() }));
    return;
  }
  let file = resolveFile(url.pathname);
  if (!file && existsSync(join(root, url.pathname.replace(/\/$/, ''), 'index.html')) && !url.pathname.endsWith('/')) {
    res.writeHead(308, { location: url.pathname + '/' + url.search }); res.end(); return; // directory -> trailing slash, as Pages does
  }
  let status = 200;
  if (!file) { file = join(root, '404.html'); status = 404; }
  if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  const size = statSync(file).size;
  res.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'content-length': size, 'cache-control': 'no-cache' });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`docs-serve: http://localhost:${port} (${root})`));
