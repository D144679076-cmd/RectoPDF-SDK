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
const { SITE_URL, HUB_URL, PRODUCT, PUBLISHER, SECTIONS, VI_PAGES, PRODUCT_PAGES, replaceTokens } = recto;

const i18nJs = esbuild.transformSync(readFileSync(join(DOCS, '.vitepress/theme/lib/i18n.ts'), 'utf8'), { loader: 'ts', format: 'esm' }).code;
const { en, vi } = await import(`data:text/javascript;base64,${Buffer.from(i18nJs).toString('base64')}`);
const { SIZES, RUST_TESTS } = recto;

/** Markdown for the product pages, composed from the same strings the Vue components render. */
function productMd(path) {
  const isVi = path.startsWith('vi/');
  const s = isVi ? vi : en;
  const key = path.replace(/^vi\//, '');
  const table = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n`;
  const faq = `## ${s.faq.h}\n\n${s.faq.items.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}\n`;
  const pricing = `## ${s.pricing.h}\n\n${s.pricing.lead}\n\n### ${s.pricing.free}: $0\n\n${s.pricing.freeList.map((x) => `- ${x}`).join('\n')}\n\n### ${s.pricing.pro}: $150 ${s.pricing.perYear}\n\n${s.pricing.proList.map((x) => `- ${x}`).join('\n')}\n\n### ${s.pricing.ent}: ${s.pricing.entPrice}\n\n${s.pricing.entList.map((x) => `- ${x}`).join('\n')}\n\n${s.pricing.note}\n`;
  if (key === 'pricing') return `# ${s.pricing.h} Recto\n\n${pricing.split('\n\n').slice(1).join('\n\n')}`;
  if (key === 'faq') return `# ${s.faq.h} Recto\n\n${faq.split('\n\n').slice(1).join('\n\n')}`;
  if (key === 'compare/pdfjs') return `# ${s.compare.h}\n\n${s.compare.lead}\n\n${table(s.compare.cols.map((c, i) => c || (i ? '' : '-')), s.compare.rows)}\n${s.compare.foot}\n`;
  if (key === 'app') return `# ${s.app.h}\n\n${s.app.intro}\n\n${s.app.limitNote.replace('{limit}', '3')}\n`;
  // home
  return `# Recto\n\n${s.hero.h1} ${s.hero.lead}\n\n${s.hero.small}\n\n- ${s.facts.rust}: ${RUST_TESTS}\n- ${s.facts.viewer}: ${SIZES.viewerBrotliMB} MB brotli\n- ${s.facts.sdk}: ${SIZES.sdkBrotliMB} MB brotli\n- ${s.facts.license}: Elastic License 2.0\n\n${s.facts.note}\n\n## ${s.what.h}\n\n${table([s.what.cap, s.what.how, s.what.tier], s.what.rows)}\n${s.limits.h ? `## ${s.limits.h}\n\n${s.limits.items.map((x) => `- ${x}`).join('\n')}\n\n` : ''}${pricing}\n${faq}`;
}
const PRODUCT_SET = new Set(['index', 'pricing', 'faq', 'app', 'compare/pdfjs', 'vi/index', 'vi/pricing', 'vi/faq', 'vi/app', 'vi/compare/pdfjs']);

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
for (const p of PRODUCT_PAGES) pages.unshift({ ...p, section: 'Product' });
pages.push({ path: 'docs/index', text: 'Documentation home', section: 'Start' }, { path: 'vi/docs/index', text: 'Trang chủ tài liệu', section: 'Tiếng Việt' }, { path: 'vi/index', text: 'Trang chủ', section: 'Tiếng Việt' }, { path: 'vi/pricing', text: 'Bảng giá', section: 'Tiếng Việt' }, { path: 'vi/faq', text: 'Hỏi đáp', section: 'Tiếng Việt' }, { path: 'vi/app', text: 'Trình chỉnh sửa miễn phí', section: 'Tiếng Việt' }, { path: 'vi/compare/pdfjs', text: 'Recto và PDF.js', section: 'Tiếng Việt' });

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
  const { meta, body: rawBody } = parse(readFileSync(file, 'utf8'));
  const body = PRODUCT_SET.has(p.path) ? productMd(p.path) : rawBody;
  const text = clean(body);
  const mdPath = p.path === 'index' ? 'index.md' : p.path.endsWith('/index') ? `${p.path}.md` : `${p.path}.md`;
  const url = `${SITE_URL}/${mdPath}`;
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
