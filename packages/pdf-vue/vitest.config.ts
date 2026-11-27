import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: /^@rectopdf\/sdk\/wasm$/, replacement: resolve(__dirname, 'src/__tests__/wasm-stub.ts') },
      { find: /^@rectopdf\/sdk$/, replacement: resolve(__dirname, '../sdk/src/index.ts') },
      { find: /^@rectopdf\/ui-core$/, replacement: resolve(__dirname, '../pdf-ui-core/src/index.ts') },
      { find: /^@rectopdf\/editor$/, replacement: resolve(__dirname, '../editor/src/index.ts') },
    ],
  },
  test: {
    environment: 'jsdom',
    include: ['src/__tests__/**/*.test.ts'],
    setupFiles: ['src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/__tests__/**'],
      reporter: ['text-summary', 'text', 'lcov'],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 70 },
    },
  },
});
