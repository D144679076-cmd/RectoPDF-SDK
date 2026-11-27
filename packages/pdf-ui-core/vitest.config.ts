// Plain object (no `vitest/config` import) so the config also loads when this
// package has no node_modules of its own and relies on the workspace install.
export default {
  test: {
    environment: 'jsdom',
    include: ['src/__tests__/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/__tests__/**', 'src/index.ts', 'src/types.ts'],
      reporter: ['text-summary', 'text', 'lcov'],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 70 },
    },
  },
};
