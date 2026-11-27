import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  plugins: [dts({ include: ['src'], exclude: ['src/__tests__'] })],
  // Relative base so `new URL('./assets/render-worker-*.js', import.meta.url)` resolves next to dist/index.js.
  base: './',
  // The render worker is a separate chunk (dist/assets). Its engine import stays external, like the main bundle's.
  worker: {
    format: 'es',
    rollupOptions: { external: ['@rectopdf/sdk/wasm'] },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: (format) => format === 'es' ? 'index.js' : 'index.cjs',
    },
    rollupOptions: {
      external: ['@rectopdf/sdk/wasm'],
    },
  },
});
