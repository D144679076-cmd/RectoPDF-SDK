import { vi } from 'vitest';

/**
 * Test double for `@rectopdf/sdk/wasm` (aliased in vitest.config.ts), so unit tests
 * never load the real WebAssembly module. Concurrent dynamic imports of a
 * `vi.mock`ed module are not reliable in vitest 1.x (some resolve to the real
 * module), an aliased stub is.
 */
export const WasmDocument = { parse: vi.fn(), parse_with_password: vi.fn() };
export const WasmRenderer = { render_page: vi.fn() };
export default vi.fn(async () => undefined);
