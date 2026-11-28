// Fail when the eagerly loaded part of the published editor bundle (dist/index.js plus every chunk
// it imports statically; excluding the SDK and WASM, which are peer/external) exceeds the gzip
// budget. Lazily loaded tool modules (dynamic `import()`: annotations, forms, redaction) are
// listed but not counted: they only download when the user opens that tool.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { readdirSync } from 'node:fs';

const LIMIT = 50 * 1024;
const dist = resolve(fileURLToPath(new URL('.', import.meta.url)), '../dist');
const kb = (n) => `${(n / 1024).toFixed(2)} KB`;
const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;

/** Chunks reached through static imports only. */
function eager(entry, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  const src = readFileSync(entry, 'utf8');
  // `import ... from "./x.js"` and bare `import "./x.js"`, but not `import("./x.js")`.
  for (const m of src.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[^'"()]*?from\s*)?["'](\.\/[^"']+\.js)["']/g)) {
    eager(resolve(dirname(entry), m[1]), seen);
  }
  return seen;
}

const files = [...eager(resolve(dist, 'index.js'))];
let total = 0;
for (const f of files) {
  const g = gz(f);
  total += g;
  console.log(`  eager  ${f.slice(dist.length + 1).padEnd(32)} ${kb(g)} gzip`);
}
for (const f of readdirSync(dist).filter((n) => n.endsWith('.js'))) {
  const full = resolve(dist, f);
  if (!files.includes(full)) console.log(`  lazy   ${f.padEnd(32)} ${kb(gz(full))} gzip`);
}
console.log(`@rectopdf/editor eager bundle: ${kb(total)} gzip (limit ${kb(LIMIT)})`);
if (total > LIMIT) {
  console.error(`FAIL: gzip size ${kb(total)} exceeds ${kb(LIMIT)}`);
  process.exit(1);
}
