import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { createReadStream, existsSync } from 'fs';
import { resolve, basename } from 'path';
import { aliases, fixturesDir, wasmPkg } from './vite.aliases';
import { makeLicenseKey } from './scripts/gen-test-license.mjs';

/** Serve the Rust fixtures under /fixtures/<name>.pdf for the harness `src` parameter. */
function fixtures(): Plugin {
  return {
    name: 'pdfe-fixtures',
    configureServer(server) {
      server.middlewares.use('/fixtures', (req, res, next) => {
        const name = basename((req.url ?? '').split('?')[0] ?? '');
        const file = resolve(fixturesDir, name);
        if (!name || !existsSync(file)) return next();
        res.setHeader('Content-Type', name.endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream');
        createReadStream(file).pipe(res);
      });
    },
  };
}

export default defineConfig({
  root: resolve(__dirname, 'e2e'),
  cacheDir: resolve(__dirname, 'node_modules/.vite-harness'),
  resolve: { alias: aliases },
  // Test-only Pro key so licensed features (search) work in the harness; see scripts/gen-test-license.mjs.
  define: { __PDFE_LICENSE_KEY__: JSON.stringify(process.env['PDFE_LICENSE_KEY'] ?? makeLicenseKey()) },
  plugins: [fixtures()],
  server: {
    port: 5199,
    strictPort: true,
    host: '127.0.0.1',
    fs: { allow: [resolve(__dirname, '../..'), wasmPkg] },
  },
  build: { outDir: resolve(__dirname, 'node_modules/.harness-dist'), emptyOutDir: true },
});
