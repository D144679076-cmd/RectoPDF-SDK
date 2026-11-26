#!/usr/bin/env node
/**
 * Type-check every ts/tsx/js (and Vue <script>) code block in docs/**\/*.md.
 *
 *   node scripts/docs-check-ts.mjs
 *
 * - `@rectopdf/*` imports (and the legacy `@pdf-core/*` names that the sources still use until the
 *   rename task runs) are mapped to packages/<dir>/src through tsconfig `paths`.
 * - Runs `tsc --noEmit` with the TypeScript installed in packages/editor/node_modules.
 * - Opt-out: put `<!-- docs-check: skip <reason> -->` on the line directly before a code fence.
 *   Every skip is listed in the output with its reason. Use it sparingly.
 * - Only diagnostics located in the extracted snippets fail the run (errors inside the package
 *   sources are the packages' own business and are covered by their own builds).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const WORK = join(DOCS, '.docs-check');
const TSC = join(ROOT, 'packages/editor/node_modules/typescript/bin/tsc');
const EXCLUDE_DIRS = new Set(['node_modules', '.vitepress', '.docs-check']);
const EXCLUDE_FILES = [/^status-report-/, /^competitive-feature-report-/, /^README\.md$/];
const LANGS = new Set(['ts', 'typescript', 'tsx', 'js', 'javascript', 'jsx', 'mjs', 'vue']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (EXCLUDE_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.md') && !EXCLUDE_FILES.some((r) => r.test(name))) out.push(p);
  }
  return out;
}

/** Extract fenced blocks with their start line and skip reason. */
function extract(file) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const blocks = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^(\s*)```+\s*([A-Za-z0-9_+-]*)\s*(.*)$/.exec(lines[i]);
    if (!m || !m[2]) continue; // opening fence with a language only
    const fence = /^(\s*```+)/.exec(lines[i])[1].trim();
    let j = i + 1;
    while (j < lines.length && !lines[j].trim().startsWith(fence)) j++;
    let prev = i - 1;
    while (prev >= 0 && lines[prev].trim() === '') prev--;
    const skip = prev >= 0 ? /<!--\s*docs-check:\s*skip\s*(.*?)\s*-->/.exec(lines[prev]) : null;
    blocks.push({ lang: m[2].toLowerCase(), startLine: i + 2, code: lines.slice(i + 1, j).join('\n'), skip: skip ? skip[1] || '(no reason given)' : null });
    i = j;
  }
  return blocks;
}

const pkgDir = (d) => `packages/${d}`;
const pairs = [
  ['sdk', 'sdk/src/index.ts'], ['editor', 'editor/src/index.ts'], ['ui-core', 'pdf-ui-core/src/index.ts'],
  ['react', 'pdf-react/src/index.ts'], ['vue', 'pdf-vue/src/index.ts'],
];
const paths = {};
for (const [name, file] of pairs) {
  for (const scope of ['@rectopdf/', '@pdf-core/']) {
    const key = scope === '@pdf-core/' && name === 'ui-core' ? '@pdf-core/pdf-ui-core' : scope === '@pdf-core/' && ['react', 'vue'].includes(name) ? `@pdf-core/pdf-${name}` : `${scope}${name}`;
    paths[key] = [pkgDir(file)];
  }
}
const wasmD = ['packages/sdk/pkg/pdf_core.d.ts', 'pdf-editor-rust-core/pkg/pdf_core.d.ts'];
for (const scope of ['@rectopdf/', '@pdf-core/']) paths[`${scope}sdk/wasm`] = wasmD;
for (const scope of ['@rectopdf/', '@pdf-core/']) paths[`${scope}viewer`] = ['packages/viewer/pkg/pdf_core_viewer.d.ts'];
const reactTypes = 'packages/pdf-react/node_modules/@types';
paths['react'] = [`${reactTypes}/react`];
paths['react/*'] = [`${reactTypes}/react/*`];
paths['react-dom'] = [`${reactTypes}/react-dom`];
paths['react-dom/*'] = [`${reactTypes}/react-dom/*`];
paths['vue'] = ['packages/pdf-vue/node_modules/vue'];
paths['vite'] = ['packages/editor/node_modules/vite'];

const files = walk(DOCS);
rmSync(WORK, { recursive: true, force: true });
mkdirSync(join(WORK, 'snippets'), { recursive: true });
mkdirSync(join(WORK, 'shims'), { recursive: true });

// Minimal ambient shims for things we do not install (framework config files and import.meta.env).
writeFileSync(join(WORK, 'shims/ambient.d.ts'), `
declare module '*.css?inline' { const css: string; export default css; }
declare module '*.vue' { import type { DefineComponent } from 'vue'; const c: DefineComponent<{}, {}, any>; export default c; }
declare module 'vite-plugin-wasm' { const p: () => unknown; export default p; }
declare module 'next/dynamic' {
  import type { ComponentType } from 'react';
  export default function dynamic<P>(loader: () => Promise<ComponentType<P>>, opts?: { ssr?: boolean }): ComponentType<P>;
}
declare const module: { exports: any };
declare const __dirname: string;
declare const process: { env: Record<string, string | undefined> };
declare function require(id: string): any;
interface ImportMeta { readonly env: Record<string, string | undefined> }
`);

const snippets = [];
const skipped = [];
let n = 0;
for (const file of files) {
  const rel = relative(ROOT, file);
  for (const b of extract(file)) {
    if (!LANGS.has(b.lang)) continue;
    if (b.skip !== null) { skipped.push({ where: `${rel}:${b.startLine}`, reason: b.skip }); continue; }
    let code = b.code;
    let ext = b.lang === 'tsx' || b.lang === 'jsx' ? 'tsx' : b.lang === 'js' || b.lang === 'javascript' || b.lang === 'mjs' ? 'js' : 'ts';
    if (b.lang === 'vue') {
      const m = /<script\b[^>]*\blang=["']ts["'][^>]*>([\s\S]*?)<\/script>/.exec(code);
      if (!m) continue; // template-only block
      code = m[1].replace(/^\n/, '');
      ext = 'ts';
    }
    const name = `s${String(++n).padStart(3, '0')}.${ext}`;
    writeFileSync(join(WORK, 'snippets', name), `export {}; ${code}\n`);
    snippets.push({ name, where: `${rel}:${b.startLine}` });
  }
}

writeFileSync(join(WORK, 'tsconfig.json'), JSON.stringify({
  compilerOptions: {
    target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler',
    lib: ['ESNext', 'DOM', 'DOM.Iterable'],
    strict: true, noEmit: true, skipLibCheck: true, allowJs: true, checkJs: true,
    jsx: 'react-jsx', types: [], baseUrl: ROOT, paths, useDefineForClassFields: true,
  },
  include: ['snippets/**/*', 'shims/*.d.ts'],
}, null, 2));

if (!existsSync(TSC)) { console.error(`TypeScript not found at ${TSC}. Run npm install in packages/editor.`); process.exit(2); }
const r = spawnSync(process.execPath, [TSC, '-p', join(WORK, 'tsconfig.json'), '--pretty', 'false'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const out = `${r.stdout}${r.stderr}`;
const byName = new Map(snippets.map((s) => [s.name, s.where]));
const errors = [];
for (const line of out.split('\n')) {
  const m = /^(?:.*[\\/])?snippets[\\/](s\d+\.\w+)\((\d+),(\d+)\): (.*)$/.exec(line);
  if (m) errors.push(`${byName.get(m[1])} (+${Number(m[2]) - 1}): ${m[4]}`);
}

console.log(`docs-check-ts: ${snippets.length} snippets checked, ${skipped.length} skipped`);
for (const s of skipped) console.log(`  skipped ${s.where}: ${s.reason}`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
if (r.status !== 0 && !/error TS/.test(out)) { console.error(out); process.exit(1); }
if (process.env.DOCS_CHECK_KEEP !== '1') rmSync(WORK, { recursive: true, force: true });
console.log('docs-check-ts: OK');
