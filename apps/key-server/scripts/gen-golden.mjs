// Regenerates the golden license-key fixture used by test/license.test.ts.
//
//   cd apps/key-server && npm run gen:golden        (= node scripts/gen-golden.mjs)
//
// The expected keys come from the REFERENCE encoder, packages/editor/scripts/gen-test-license.mjs
// (a node:crypto port of the Rust `encode_license_key_with`), signed with the committed TEST key
// pdf-editor-rust-core/tests/fixtures/license/test-ed25519.key. The Worker's own encoder must
// reproduce every key byte for byte. No real key is involved anywhere.
//
// It also refreshes test/fixtures/test-ed25519.key, a verbatim copy of that TEST seed (the Worker
// tests run inside workerd and cannot read the other submodule at test time).
import { createPrivateKey, createPublicKey } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeLicenseKey } from '../../../packages/editor/scripts/gen-test-license.mjs';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const ORIGINAL = here('../../../pdf-editor-rust-core/tests/fixtures/license/test-ed25519.key');
const COPY = here('../test/fixtures/test-ed25519.key');
const OUT = here('../test/fixtures/golden-keys.json');
// Public half documented in pdf-editor-rust-core/tests/fixtures/license/README.md.
const DOCUMENTED_TEST_PUBKEY = 'e8f73b1da84debdf09a3b17c67ec0920de7dcce5fd6c307029e94a0cc1799a7d';

if (existsSync(ORIGINAL)) writeFileSync(COPY, readFileSync(ORIGINAL));
const seedHex = readFileSync(COPY, 'utf8').trim();

const pkcs8 = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), Buffer.from(seedHex, 'hex')]);
const spki = createPublicKey(createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' })).export({ format: 'der', type: 'spki' });
const publicKeyHex = spki.subarray(spki.length - 32).toString('hex');
if (publicKeyHex !== DOCUMENTED_TEST_PUBKEY) throw new Error(`test key mismatch: derived ${publicKeyHex}`);

const midnight = (y, m, d) => Date.UTC(y, m - 1, d) / 1000; // midnight UTC dates also work with the Rust `keygen --expiry`
const exactly64Bytes = (() => {
  let s = 'Công ty TNHH Phần mềm Việt';
  while (Buffer.byteLength(s) < 63) s += 'a';
  while (Buffer.byteLength(s) < 64) s += 'b';
  return s;
})();

const cases = [
  { name: 'enterprise-plan-no-domain-list', tier: 2, expiry: midnight(2027, 1, 17), licensee: 'Acme Corp', domains: [] },
  {
    name: 'dev-plan-three-domains-mixed-case-input',
    tier: 2,
    expiry: midnight(2027, 1, 17),
    licensee: 'Dev Co',
    domains: ['App.Example.COM', '*.example.org', 'localhost'],
  },
  { name: 'licensee-exactly-64-utf8-bytes', tier: 2, expiry: midnight(2027, 6, 1), licensee: exactly64Bytes, domains: ['a.example'] },
  {
    name: 'sixteen-domains-and-expiry-beyond-u32',
    tier: 2,
    expiry: midnight(2110, 1, 1), // > 2^32 (4294967296): exercises the high bytes of the u64
    licensee: 'Many Domains Ltd',
    domains: Array.from({ length: 16 }, (_, i) => (i % 2 ? `*.site${i}.example.net` : `app${i}.example.com`)),
  },
  { name: 'perpetual-pro-tier-empty-licensee', tier: 1, expiry: 0, licensee: '', domains: [] },
].map(({ name, ...input }) => ({ name, input, key: makeLicenseKey({ ...input, seedHex }) }));

writeFileSync(
  OUT,
  JSON.stringify(
    {
      generatedBy: 'apps/key-server/scripts/gen-golden.mjs via packages/editor/scripts/gen-test-license.mjs (TEST key only)',
      publicKeyHex,
      cases,
    },
    null,
    2,
  ) + '\n',
);
console.log(`wrote ${cases.length} golden keys to ${OUT}`);
