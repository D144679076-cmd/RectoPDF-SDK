import { resolve } from 'path';

/**
 * Resolve workspace packages to their TypeScript sources and the WASM bindings
 * to the wasm-pack output (`make wasm-sdk-no-js` → pdf-editor-rust-core/pkg).
 * Override the bindings location with PDFE_WASM_PKG.
 */
const root = resolve(__dirname, '..', '..');
export const wasmPkg = process.env['PDFE_WASM_PKG'] ?? resolve(root, 'pdf-editor-rust-core/pkg');

export const aliases = [
  { find: /^@pdf-core\/sdk\/wasm$/, replacement: resolve(wasmPkg, 'pdf_core.js') },
  { find: /^@pdf-core\/sdk$/, replacement: resolve(root, 'packages/sdk/src/index.ts') },
  { find: /^@pdf-core\/pdf-ui-core$/, replacement: resolve(root, 'packages/pdf-ui-core/src/index.ts') },
];

export const fixturesDir = resolve(root, 'pdf-editor-rust-core/tests/fixtures');
