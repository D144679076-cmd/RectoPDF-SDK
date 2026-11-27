import { defineConfig } from 'vite';
import { resolve } from 'path';

/**
 * Self-contained browser bundle of `<pdf-editor>` for static hosting (the Recto Free web app).
 * Unlike the npm build, `@rectopdf/sdk` and `@rectopdf/ui-core` are inlined (built from the
 * workspace sources). Only the wasm-bindgen glue stays external and is loaded from the same
 * folder as `./rectopdf.js`; the page passes `wasm-url` for the `.wasm` binary.
 *
 *   npm run build:webapp   ->  dist-webapp/pdf-editor.js
 */
const root = resolve(__dirname, '..', '..');

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@rectopdf\/sdk$/, replacement: resolve(root, 'packages/sdk/src/index.ts') },
      { find: /^@rectopdf\/ui-core$/, replacement: resolve(root, 'packages/pdf-ui-core/src/index.ts') },
    ],
  },
  build: {
    outDir: 'dist-webapp',
    emptyOutDir: true,
    target: 'es2020',
    minify: 'esbuild',
    lib: { entry: resolve(__dirname, 'src/index.ts'), formats: ['es'], fileName: () => 'pdf-editor.js' },
    rollupOptions: {
      external: ['@rectopdf/sdk/wasm'],
      output: { paths: { '@rectopdf/sdk/wasm': './rectopdf.js' } },
    },
  },
});
