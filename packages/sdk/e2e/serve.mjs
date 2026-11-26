// Tiny dependency-free static server for the SDK e2e harness.
//   /            -> harness.html
//   /pkg/*       -> packages/sdk/pkg (output of `make wasm-sdk`)
// Fixtures are supplied by the test through the file chooser, not served.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.SDK_E2E_PORT ?? 5199);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x').pathname;
  const rel = url === '/' || url === '/harness.html' ? 'harness.html' : normalize(url).replace(/^[/\\]+/, '');
  const page = rel === 'harness.html' || rel === 'sign.html';
  if (rel.includes('..') || !(rel.startsWith('pkg/') || page)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const file = rel.startsWith('pkg/') ? join(here, '..', rel) : join(here, rel);
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(rel)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1');
