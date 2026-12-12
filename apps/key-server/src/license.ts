/**
 * License key v2 encoder. Reproduces, byte for byte, the Rust encoder
 * (`pdf-editor-rust-core/src/license/issue.rs`, `encode_license_key_with`) and its JS port
 * (`packages/editor/scripts/gen-test-license.mjs`). Wire format (`src/license/format.rs`):
 *
 *   "PDL\x02" | tier u8 | expiry u64 BE (0 = perpetual) | licensee len u8 + UTF-8 (<= 64)
 *   | domain count u8 (<= 16) + (len u8 + lowercase host or `*.host`)* | Ed25519 signature (64)
 *
 * The signature covers every preceding byte; the whole key is base64url without padding.
 * Signing is behind the {@link Signer} interface (see signer.ts).
 */

import { base64UrlEncode } from './crypto';
import { isValidDomainPattern } from './domains';
import type { Signer } from './signer';

export const MAGIC = new Uint8Array([0x50, 0x44, 0x4c, 2]); // "PDL" + format version 2
export const MAX_LICENSEE_BYTES = 64;
export const MAX_KEY_DOMAINS = 16;
export const SIGNATURE_LEN = 64;
const U64_MAX = (1n << 64n) - 1n;

/** Input of the encoder: the fields of one license key. */
export interface KeyFields {
  /** Engine tier byte: 0 Free, 1 Pro, 2 Enterprise. */
  tier: number;
  /** Expiry in Unix seconds; `0` means perpetual (the issuing service never uses it). */
  expiry: number | bigint;
  /** Licensee name, at most 64 bytes of UTF-8. */
  licensee: string;
  /** Domain patterns (`app.example.com`, `*.example.com`); lowercased; empty = unrestricted. */
  domains: readonly string[];
}

/** Thrown for an input the key format cannot represent (mirrors the Rust `Malformed` errors). */
export class KeyEncodingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KeyEncodingError';
  }
}

/** ASCII-only lowercase, like Rust's `to_ascii_lowercase` (non-ASCII is left for validation to reject). */
function asciiLower(s: string): string {
  return s.replace(/[A-Z]/g, (c) => c.toLowerCase());
}

/**
 * Build the unsigned payload (everything the signature covers) of a v2 key.
 * @throws KeyEncodingError for a bad tier, expiry, licensee or domain list.
 */
export function encodePayload(fields: KeyFields): Uint8Array {
  const { tier, licensee } = fields;
  if (!Number.isInteger(tier) || tier < 0 || tier > 2) throw new KeyEncodingError('tier must be 0, 1 or 2');
  const licenseeBytes = new TextEncoder().encode(licensee);
  if (licenseeBytes.length > MAX_LICENSEE_BYTES) throw new KeyEncodingError('licensee longer than 64 bytes');
  if (fields.domains.length > MAX_KEY_DOMAINS) throw new KeyEncodingError('too many domains (max 16)');

  let expiry: bigint;
  try {
    expiry = BigInt(fields.expiry);
  } catch {
    throw new KeyEncodingError('expiry must be an integer number of seconds');
  }
  if (expiry < 0n || expiry > U64_MAX) throw new KeyEncodingError('expiry out of range for u64');

  const out: number[] = [...MAGIC, tier];
  for (let shift = 56n; shift >= 0n; shift -= 8n) out.push(Number((expiry >> shift) & 0xffn));
  out.push(licenseeBytes.length, ...licenseeBytes);
  out.push(fields.domains.length);
  for (const raw of fields.domains) {
    const d = asciiLower(raw);
    if (!isValidDomainPattern(d)) throw new KeyEncodingError(`invalid domain pattern '${d.slice(0, 80)}'`);
    out.push(d.length, ...new TextEncoder().encode(d));
  }
  return Uint8Array.from(out);
}

/**
 * Encode and sign a v2 license key.
 * @returns the base64url (no padding) key string.
 * @throws KeyEncodingError for unrepresentable fields; signer errors propagate.
 */
export async function encodeLicenseKey(fields: KeyFields, signer: Signer): Promise<string> {
  const payload = encodePayload(fields);
  const sig = await signer.sign(payload);
  if (sig.length !== SIGNATURE_LEN) throw new KeyEncodingError('signer returned a signature of the wrong length');
  const key = new Uint8Array(payload.length + SIGNATURE_LEN);
  key.set(payload, 0);
  key.set(sig, payload.length);
  return base64UrlEncode(key);
}
