#!/usr/bin/env node
/**
 * Post-build step for the docs site (runs after `vitepress build`):
 *
 *   node scripts/docs-llms.mjs [outDir]
 *
 * - writes `llms.txt` (index of pages with descriptions) and `llms-full.txt` (all pages as plain
 *   markdown) next to the built HTML;
 * - copies a clean `.md` version of each page next to its `.html` (front matter stripped, URL tokens
 *   replaced, docs-check markers removed), so `https://<site>/recto/docs/guide/getting-started.md` works.
 *
 * The page list and names come from docs/.vitepress/recto.ts. The TypeScript file is transpiled with the
 * esbuild that ships with VitePress, so this works on Node 18+ (no native TypeScript support needed).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const OUT = resolve(process.argv[2] ?? join(DOCS, '.vitepress/dist'));
const esbuild = createRequire(join(DOCS, 'package.json'))('esbuild');
const compiled = esbuild.transformSync(readFileSync(join(DOCS, '.vitepress/recto.ts'), 'utf8'), { loader: 'ts', format: 'esm' }).code;
const recto = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const { DOCS_URL, HUB_URL, PRODUCT, PUBLISHER, SECTIONS, VI_PAGES, replaceTokens } = recto;

if (!existsSync(OUT)) {
  console.error(`docs-llms: output directory not found: ${OUT} (run vitepress build first)`);
  process.exit(1);
}

/** Split front matter from the body. */
function parse(src) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(src);
  const meta = {};
  let body = src;
  if (m) {
    body = src.slice(m[0].length);
    for (const line of m[1].split('\n')) {
      const kv = /^(title|description):\s*(.*)$/.exec(line);
      if (kv) meta[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '');
    }
  }
  return { meta, body };
}

/** Make markdown readable outside VitePress. */
function clean(body) {
  return replaceTokens(body)
    .replace(/<!--\s*docs-check:[\s\S]*?-->\n?/g, '')
    .replace(/^:::\s*code-group\s*$/gm, '')
    .replace(/^:::\s*(tip|warning|info|danger|details)\s*(.*)$/gm, (_, kind, title) => `> **${title || kind.toUpperCase()}**`)
    .replace(/^:::\s*$/gm, '')
    .replace(/<\/?div[^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const pages = [];
for (const s of SECTIONS) for (const p of s.pages) pages.push({ ...p, section: s.text });
for (const p of VI_PAGES) pages.push({ ...p, section: 'Tiếng Việt' });
pages.push({ path: 'index', text: 'Home', section: 'Start here' }, { path: 'vi/index', text: 'Trang chủ', section: 'Tiếng Việt' });

let index = `# ${PRODUCT} documentation\n\n> ${PRODUCT} is a client-side PDF SDK and the <pdf-editor> web component by ${PUBLISHER}. PDFs are opened, searched, edited and saved in the browser with Rust and WebAssembly and are not uploaded. Product page: ${HUB_URL}\n\n`;
let full = `# ${PRODUCT} documentation (full text)\n\nPublished by ${PUBLISHER}. Product page: ${HUB_URL}. Each section below is one documentation page.\n\n`;
let section = '';
let count = 0;
for (const p of pages) {
  const file = join(DOCS, `${p.path}.md`);
  if (!existsSync(file)) {
    console.warn(`docs-llms: missing source for ${p.path}`);
    continue;
  }
  const { meta, body } = parse(readFileSync(file, 'utf8'));
  const text = clean(body);
  const mdPath = p.path === 'index' ? 'index.md' : p.path.endsWith('/index') ? `${p.path}.md` : `${p.path}.md`;
  const url = `${DOCS_URL}${mdPath}`;
  if (p.section !== section) {
    section = p.section;
    index += `\n## ${section}\n\n`;
  }
  index += `- [${meta.title ?? p.text}](${url})${meta.description ? `: ${meta.description}` : ''}\n`;
  full += `\n---\n\n<!-- source: ${url} -->\n\n${/^#\s/m.test(text) ? '' : `# ${meta.title ?? p.text}\n\n`}${text}\n`;

  // Clean .md copy next to the HTML page.
  const dest = join(OUT, mdPath);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, `${/^#\s/m.test(text) ? '' : `# ${meta.title ?? p.text}\n\n`}${text}\n`);
  count++;
}
writeFileSync(join(OUT, 'llms.txt'), index);
writeFileSync(join(OUT, 'llms-full.txt'), full);
console.log(`docs-llms: wrote llms.txt, llms-full.txt and ${count} .md copies to ${OUT}`);
