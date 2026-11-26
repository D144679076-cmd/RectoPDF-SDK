// Tiny dependency-free static server for the viewer e2e harness.
//   /            -> e2e/harness.html
//   /pkg/*       -> packages/viewer/pkg (output of `make wasm-viewer`)
// Fixtures are supplied by the test through the file chooser, not served.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.VIEWER_E2E_PORT ?? 5198);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x').pathname;
  const rel = url === '/' || url === '/harness.html' ? 'e2e/harness.html' : normalize(url).replace(/^[/\\]+/, '');
  if (rel.includes('..') || !(rel.startsWith('pkg/') || rel === 'e2e/harness.html')) {
    res.writeHead(404).end();
    return;
  }
  try {
    const body = await readFile(join(root, rel));
    res.writeHead(200, { 'Content-Type': types[extname(rel)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1');
