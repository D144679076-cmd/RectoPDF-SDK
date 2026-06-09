import { resolve } from 'path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    vue(),
    dts({ include: ['src'], outDir: 'dist' }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: ['vue', 'pdf-core', '@pdf-core/pdf-ui-core'],
    },
  },
  resolve: {
    alias: {
      '@pdf-core/pdf-ui-core': resolve(__dirname, '../pdf-ui-core/src/index.ts'),
    },
  },
});
