import { getWasm } from './_wasm';
import { toLicenseError } from './errors';
import type { LicenseInfo } from './types';

/**
 * Validate and activate a license key for this WASM session.
 *
 * @throws PdfLicenseError with a distinct `kind` (`expired`, `wrong_domain`,
 *   `v1_format`, `bad_signature`, `malformed`, ...). Domain-locked keys are
 *   checked against `location.hostname` by the engine; that check deters
 *   copying a key to another site and is not DRM.
 */
export function activateLicense(key: string, nowUnixSecs = Math.floor(Date.now() / 1000)): void {
  try {
    getWasm().activate_license(key, nowUnixSecs);
  } catch (e) {
    throw toLicenseError(e);
  }
}

/** Return the active license details. */
export function currentLicenseInfo(): LicenseInfo {
  return JSON.parse(getWasm().current_license_info()) as LicenseInfo;
}

/** Return the active license tier name: `"Free"`, `"Pro"`, or `"Enterprise"`. */
export function currentLicenseTier(): string {
  return getWasm().current_license_tier();
}

/** Quickly check whether PDF bytes are encrypted (only parses XRef trailer). */
export function isPdfEncrypted(bytes: Uint8Array): boolean {
  return getWasm().is_pdf_encrypted(bytes);
}

/** JSON array of font family names the editor can render, for a font picker. */
export function availableFonts(): string[] {
  return JSON.parse(getWasm().available_fonts()) as string[];
}

/** Register fallback font bytes under a PDF `/BaseFont` name for this WASM session. */
export function registerFont(name: string, data: Uint8Array): void {
  getWasm().register_font(name, data);
}

/** Initialise the Rust logger. Routes log calls to `console.*` and installs a panic hook. */
export function initLogging(): void {
  getWasm().init_logging();
}
