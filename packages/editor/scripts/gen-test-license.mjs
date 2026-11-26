// Generate license keys for UI tests, signed with the committed TEST Ed25519
// private key (pdf-editor-rust-core/tests/fixtures/license/test-ed25519.key).
//
// The engine verifies keys with a public key embedded at build time. Dev/CI
// builds without RECTOPDF_LICENSE_PUBKEY embed the matching TEST public key,
// so these keys work there and ONLY there (release builds use a different key).
//
// Mirrors `license::issue::encode_license_key_with` in the Rust crate (key v2):
//   "PDL\x02" | tier | expiry u64 BE | len+licensee | count + (len+domain)* | sig(64)
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TEST_KEY_PATH = fileURLToPath(
  new URL('../../../pdf-editor-rust-core/tests/fixtures/license/test-ed25519.key', import.meta.url),
);
const PKCS8_ED25519_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');

function loadPrivateKey(seedHex) {
  const hex = (seedHex ?? readFileSync(TEST_KEY_PATH, 'utf8')).trim();
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error('private key must be 64 hex characters');
  return createPrivateKey({
    key: Buffer.concat([PKCS8_ED25519_PREFIX, Buffer.from(hex, 'hex')]),
    format: 'der',
    type: 'pkcs8',
  });
}

/**
 * Tier byte: 0 Free, 1 Pro, 2 Enterprise. `expiry` 0 = perpetual (Unix seconds).
 * `domains`: host patterns (`app.example.com`, `*.example.com`); empty = unrestricted.
 */
export function makeLicenseKey({
  tier = 1,
  expiry = 0,
  licensee = 'pdf-editor UI tests',
  domains = [],
  seedHex,
} = {}) {
  const name = Buffer.from(licensee, 'utf8');
  if (name.length > 64) throw new Error('licensee longer than 64 bytes');
  const exp = Buffer.alloc(8);
  exp.writeBigUInt64BE(BigInt(expiry));
  const parts = [Buffer.from([0x50, 0x44, 0x4c, 2, tier]), exp, Buffer.from([name.length]), name, Buffer.from([domains.length])];
  for (const d of domains) {
    const b = Buffer.from(d.toLowerCase(), 'ascii');
    parts.push(Buffer.from([b.length]), b);
  }
  const payload = Buffer.concat(parts);
  const sig = sign(null, payload, loadPrivateKey(seedHex));
  return Buffer.concat([payload, sig]).toString('base64url');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.stdout.write(makeLicenseKey());
}
