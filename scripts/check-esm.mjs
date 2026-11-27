#!/usr/bin/env node
// Smoke test: every published package's built entry must load in bare Node ESM
// (no bundler), i.e. its emitted relative imports carry `.js` extensions and its
// `exports` map resolves.
//
// Run after the packages are built:   node scripts/check-esm.mjs
//
// Two tiers:
//   plain     the entry imports with no globals (sdk, ui-core, viewer: the WASM glue
//             only touches the browser when you call init()).
//   dom-stub  the entry defines a custom element at import time, so it needs
//             `HTMLElement` and `customElements` (editor, and react/vue which re-export
//             it). A two-global stub is enough; no jsdom, no WASM.
//
// It also statically checks every relative specifier in dist/**/*.js (tsc emits one file
// per module for ui-core and react), so a regression is caught even for a package that
// could not be imported.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'packages');
const PACKAGES = [
  { dir: 'sdk', name: '@rectopdf/sdk', tier: 'plain' },
  { dir: 'pdf-ui-core', name: '@rectopdf/ui-core', tier: 'plain' },
  { dir: 'viewer', name: '@rectopdf/viewer', tier: 'plain' },
  { dir: 'editor', name: '@rectopdf/editor', tier: 'dom-stub' },
  { dir: 'pdf-react', name: '@rectopdf/react', tier: 'dom-stub' },
  { dir: 'pdf-vue', name: '@rectopdf/vue', tier: 'dom-stub' },
];
const DOM_STUB = 'globalThis.HTMLElement = class {}; globalThis.customElements = { define() {}, get() {} };';

function* jsFiles(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* jsFiles(p);
    else if (p.endsWith('.js')) yield p;
  }
}

let failed = 0;
const fail = (msg) => {
  failed++;
  console.error(`  FAIL ${msg}`);
};

for (const { dir, name, tier } of PACKAGES) {
  const pkgDir = join(root, dir);
  console.log(`${name} (${tier})`);
  const dist = join(pkgDir, dir === 'viewer' ? 'pkg' : 'dist');
  if (!existsSync(dist)) {
    fail(`${dist} does not exist; build the package first`);
    continue;
  }

  // 1. static: relative specifiers must end in .js (or another real extension) and exist
  const spec = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]+)\1/g;
  for (const file of jsFiles(dist)) {
    // drop comment lines (wasm-bindgen glue quotes example imports in doc comments)
    const text = readFileSync(file, 'utf8')
      .split('\n')
      .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
      .join('\n');
    for (const m of text.matchAll(spec)) {
      const target = resolve(dirname(file), m[2]);
      if (!/\.(m?js|cjs|json|wasm)$/.test(m[2])) fail(`${file}: extensionless import '${m[2]}'`);
      else if (!existsSync(target)) fail(`${file}: '${m[2]}' does not exist`);
    }
  }

  // 2. dynamic: import it by package name from inside the package (self-reference
  //    goes through `exports`) in a fresh Node process.
  const code = `${tier === 'dom-stub' ? DOM_STUB : ''} const m = await import(${JSON.stringify(name)}); if (Object.keys(m).length === 0) throw new Error('no exports');`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: pkgDir, encoding: 'utf8' });
  if (r.status !== 0) fail(`import('${name}') failed:\n${(r.stderr || r.stdout).split('\n').slice(0, 8).join('\n')}`);
  else console.log('  ok');
}

if (failed) {
  console.error(`\n${failed} problem(s)`);
  process.exit(1);
}
console.log('\nAll packages load in bare Node ESM.');
