import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));

/** Absolute path of a PDF in the engine's tests/fixtures directory. */
export function fixture(name: string): string {
  return resolve(here, '../../../../pdf-editor-rust-core/tests/fixtures', name);
}

/** Password of encrypted_aes256.pdf (documented in the engine's tests). */
export const ENCRYPTED_PASSWORD = 'test';
