import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));

/** Absolute path of a PDF in the engine's tests/fixtures directory. */
export function fixture(name: string): string {
  return resolve(here, '../../../../pdf-editor-rust-core/tests/fixtures', name);
}

/** Password of encrypted_aes256.pdf (documented in the engine's tests). */
export const ENCRYPTED_PASSWORD = 'test';

/** Absolute path of a fixture in packages/editor/e2e/fixtures (see scripts/gen-rotation-fixtures.mjs). */
export function localFixture(name: string): string {
  return resolve(here, '../fixtures', name);
}

/** Absolute path of a Vietnamese fixture (`tieng-viet.pdf`, `truyen-kieu.pdf`; CC BY-SA, see tests/fixtures/vi/ATTRIBUTION.md). */
export function viFixture(name: string): string {
  return fixture(`vi/${name}`);
}
