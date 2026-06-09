import { getWasm } from './_wasm';
import type { LicenseInfo } from './types';

/** Validate and activate a license key for this WASM session. */
export function activateLicense(key: string, nowUnixSecs = Math.floor(Date.now() / 1000)): void {
  getWasm().activate_license(key, nowUnixSecs);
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

/** Initialise the Rust logger. Routes log calls to `console.*` and installs a panic hook. */
export function initLogging(): void {
  getWasm().init_logging();
}
