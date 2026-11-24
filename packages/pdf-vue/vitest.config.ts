import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: /^@pdf-core\/sdk\/wasm$/, replacement: resolve(__dirname, '../../pdf-editor-rust-core/pkg/pdf_core.js') },
      { find: /^@pdf-core\/sdk$/, replacement: resolve(__dirname, '../sdk/src/index.ts') },
      { find: /^@pdf-core\/pdf-ui-core$/, replacement: resolve(__dirname, '../pdf-ui-core/src/index.ts') },
      { find: /^@pdf-core\/editor$/, replacement: resolve(__dirname, '../editor/src/index.ts') },
    ],
  },
  test: {
    environment: 'jsdom',
    include: ['src/__tests__/**/*.test.ts'],
  },
});
