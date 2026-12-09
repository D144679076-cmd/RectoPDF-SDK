import { defineConfig } from 'vite';
import { resolve } from 'path';

/**
 * Self-contained browser bundle of `<pdf-editor>` for static hosting (the Recto Free web app).
 * Unlike the npm build, `@rectopdf/sdk` and `@rectopdf/ui-core` are inlined (built from the
 * workspace sources). Only the wasm-bindgen glue stays external and is loaded from the same
 * folder as `./rectopdf.js`; the page passes `wasm-url` for the `.wasm` binary.
 *
 *   npm run build:webapp   ->  dist-webapp/pdf-editor.js (+ assets/*.js: render worker and lazily loaded tool modules)
 */
const root = resolve(__dirname, '..', '..');

export default defineConfig({
  // Relative base: the worker chunk URL is resolved against pdf-editor.js, not the site root.
  base: './',
  resolve: {
    alias: [
      { find: /^@rectopdf\/sdk$/, replacement: resolve(root, 'packages/sdk/src/index.ts') },
      { find: /^@rectopdf\/ui-core$/, replacement: resolve(root, 'packages/pdf-ui-core/src/index.ts') },
    ],
  },
  // The SDK's render worker is emitted as its own chunk (assets/render-worker-*.js, ~3 kB); like the
  // main bundle it loads the wasm-bindgen glue from the folder above `assets/`. If the chunk or glue
  // is missing the editor silently falls back to rendering on the main thread.
  worker: {
    format: 'es',
    rollupOptions: {
      external: ['@rectopdf/sdk/wasm'],
      output: { paths: { '@rectopdf/sdk/wasm': '../rectopdf.js' } },
    },
  },
  build: {
    outDir: 'dist-webapp',
    emptyOutDir: true,
    target: 'es2020',
    minify: 'esbuild',
    lib: { entry: resolve(__dirname, 'src/index.ts'), formats: ['es'], fileName: () => 'pdf-editor.js' },
    rollupOptions: {
      external: ['@rectopdf/sdk/wasm'],
      // The tool modules (annotations, forms, redaction) are separate chunks next to the render worker,
      // so hosts copy one folder: `assets/`. They are fetched the first time a tool is used.
      output: { paths: { '@rectopdf/sdk/wasm': '../rectopdf.js' }, chunkFileNames: 'assets/[name]-[hash].js' },
    },
  },
});
