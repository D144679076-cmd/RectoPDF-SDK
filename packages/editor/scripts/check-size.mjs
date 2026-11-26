// Fail when the published editor bundle (dist/index.js, excluding the SDK and
// WASM which are peer/external) exceeds the gzip budget.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const LIMIT = 50 * 1024;
const file = resolve(fileURLToPath(new URL('.', import.meta.url)), '../dist/index.js');
const raw = readFileSync(file);
const gz = gzipSync(raw, { level: 9 }).length;
const kb = (n) => `${(n / 1024).toFixed(2)} KB`;
console.log(`@rectopdf/editor dist/index.js: ${kb(raw.length)} raw, ${kb(gz)} gzip (limit ${kb(LIMIT)})`);
if (gz > LIMIT) {
  console.error(`FAIL: gzip size ${kb(gz)} exceeds ${kb(LIMIT)}`);
  process.exit(1);
}
