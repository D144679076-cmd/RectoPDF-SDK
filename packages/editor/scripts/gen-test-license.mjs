// Generate a Pro-tier license key for UI tests.
//
// The engine validates keys with an HMAC-SHA256 secret baked in at compile time
// (PDF_CORE_LICENSE_SECRET; build.rs falls back to a placeholder when unset).
// Build the WASM with a known test secret and pass the same value here.
// This mirrors `license::encode_license_key` in the Rust crate (105-byte key).
import { createHmac } from 'node:crypto';

const DEFAULT_SECRET = 'REPLACE_BEFORE_PRODUCTION_DO_NOT_SHIP_THIS';

/** Tier byte: 0 Free, 1 Pro, 2 Enterprise. `expiry` 0 = perpetual. */
export function makeLicenseKey({ tier = 1, expiry = 0, licensee = 'pdf-editor UI tests', secret = process.env.PDF_CORE_LICENSE_SECRET || DEFAULT_SECRET } = {}) {
  const payload = Buffer.alloc(73);
  payload[0] = tier;
  payload.writeBigUInt64BE(BigInt(expiry), 1);
  Buffer.from(licensee, 'utf8').subarray(0, 64).copy(payload, 9);
  const sig = createHmac('sha256', secret).update(payload).digest();
  return Buffer.concat([payload, sig]).toString('base64url');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.stdout.write(makeLicenseKey());
}
