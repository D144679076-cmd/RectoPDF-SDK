import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import golden from './fixtures/golden-keys.json';
import { decodeKey, TEST_PUBKEY_HEX, verifyKey } from './helpers';
import { constantTimeEqual, fromHex, sha256Hex } from '../src/crypto';
import { encodeLicenseKey, encodePayload, KeyEncodingError } from '../src/license';
import { FULL_ACCESS_TIER, keyExpiry, PLANS, planByName } from '../src/plans';
import { SignerConfigError, signerFromEnv, WebCryptoEd25519Signer } from '../src/signer';
import type { Signer } from '../src/signer';

async function testSigner(): Promise<Signer> {
  return WebCryptoEd25519Signer.fromSeedHex(env.TEST_SIGNING_SEED);
}

describe('golden cross-check against packages/editor/scripts/gen-test-license.mjs', () => {
  it('fixture documents the TEST public key', () => {
    expect(golden.publicKeyHex).toBe(TEST_PUBKEY_HEX);
  });

  it.each(golden.cases.map((c) => [c.name, c] as const))('%s: encoded + signed key equals the reference byte for byte', async (_name, c) => {
    const key = await encodeLicenseKey(c.input, await testSigner());
    expect(key).toBe(c.key);
  });

  it.each(golden.cases.map((c) => [c.name, c] as const))('%s: signature verifies with the TEST public key and fields round-trip', async (_name, c) => {
    const key = await encodeLicenseKey(c.input, await testSigner());
    expect(await verifyKey(key)).toBe(true);
    const d = decodeKey(key);
    expect(d.magic).toBe('PDL2');
    expect(d.tier).toBe(c.input.tier);
    expect(d.expiry).toBe(BigInt(c.input.expiry));
    expect(d.licensee).toBe(c.input.licensee);
    expect(d.domains).toEqual(c.input.domains.map((x) => x.toLowerCase()));
  });

  it('a key signed by a different seed does not verify under the TEST public key', async () => {
    const other = await WebCryptoEd25519Signer.fromSeedHex('11'.repeat(32));
    const key = await encodeLicenseKey(golden.cases[0]!.input, other);
    expect(await verifyKey(key)).toBe(false);
  });

  it('flipping one payload bit invalidates the signature', async () => {
    const key = await encodeLicenseKey(golden.cases[0]!.input, await testSigner());
    const d = decodeKey(key);
    const tampered = new Uint8Array([...d.payload, ...d.signature]);
    tampered[10] = tampered[10]! ^ 1;
    const bin = String.fromCharCode(...tampered);
    const tamperedKey = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(await verifyKey(tamperedKey)).toBe(false);
  });
});

describe('encodePayload / encodeLicenseKey errors (mirror the Rust Malformed errors)', () => {
  const ok = { tier: 2, expiry: 1_800_000_000, licensee: 'Acme', domains: [] as string[] };

  it('accepts the format limits: 64-byte licensee, 16 domains, perpetual expiry', () => {
    expect(() => encodePayload({ ...ok, licensee: 'x'.repeat(64) })).not.toThrow();
    expect(() => encodePayload({ ...ok, domains: Array.from({ length: 16 }, (_, i) => `d${i}.example`) })).not.toThrow();
    expect(() => encodePayload({ ...ok, expiry: 0 })).not.toThrow();
    expect(() => encodePayload({ ...ok, expiry: (1n << 64n) - 1n })).not.toThrow();
  });

  it.each([
    ['licensee over 64 bytes', { licensee: 'x'.repeat(65) }],
    ['licensee over 64 bytes in UTF-8 (32 two-byte chars + 1)', { licensee: 'é'.repeat(33) }],
    ['17 domains', { domains: Array.from({ length: 17 }, (_, i) => `d${i}.example`) }],
    ['bad domain', { domains: ['not a host'] }],
    ['empty domain', { domains: [''] }],
    ['non-ASCII uppercase domain is not lowercased into validity', { domains: ['É.example'] }],
    ['tier 3', { tier: 3 }],
    ['negative tier', { tier: -1 }],
    ['fractional tier', { tier: 1.5 }],
    ['negative expiry', { expiry: -1 }],
    ['fractional expiry', { expiry: 1.5 }],
    ['expiry beyond u64', { expiry: 1n << 64n }],
  ])('rejects %s', (_name, over) => {
    expect(() => encodePayload({ ...ok, ...over })).toThrow(KeyEncodingError);
  });

  it('lowercases ASCII domains like the Rust encoder', () => {
    const a = encodePayload({ ...ok, domains: ['App.EXAMPLE.com'] });
    const b = encodePayload({ ...ok, domains: ['app.example.com'] });
    expect(a).toEqual(b);
  });

  it('rejects a signer that returns a wrong-length signature', async () => {
    const bad: Signer = { sign: async () => new Uint8Array(63) };
    await expect(encodeLicenseKey(ok, bad)).rejects.toThrow(KeyEncodingError);
  });

  it('the Signer interface is swappable: a custom signer produces the signature bytes', async () => {
    const fixed: Signer = { sign: async () => new Uint8Array(64).fill(7) };
    const d = decodeKey(await encodeLicenseKey(ok, fixed));
    expect([...d.signature]).toEqual(new Array(64).fill(7));
  });
});

describe('WebCryptoEd25519Signer', () => {
  it('is deterministic (Ed25519) and 64 bytes long', async () => {
    const s = await testSigner();
    const a = await s.sign(new Uint8Array([1, 2, 3]));
    const b = await s.sign(new Uint8Array([1, 2, 3]));
    expect(a.length).toBe(64);
    expect([...a]).toEqual([...b]);
  });

  it.each(['', 'zz'.repeat(32), 'ab'.repeat(31), 'ab'.repeat(33), 'not hex at all'])('rejects the malformed seed %j', async (seed) => {
    await expect(WebCryptoEd25519Signer.fromSeedHex(seed)).rejects.toThrow(SignerConfigError);
  });

  it('signerFromEnv fails closed when the secret is missing, accepts surrounding whitespace', async () => {
    await expect(signerFromEnv({})).rejects.toThrow(SignerConfigError);
    await expect(signerFromEnv({ SIGNING_KEY_SEED: '' })).rejects.toThrow(SignerConfigError);
    await expect(signerFromEnv({ SIGNING_KEY_SEED: `${env.TEST_SIGNING_SEED}\n` })).resolves.toBeDefined();
  });

  it('derives the documented TEST public key (signatures verify under it)', async () => {
    const sig = await (await testSigner()).sign(new Uint8Array([9]));
    const pub = await crypto.subtle.importKey('raw', fromHex(TEST_PUBKEY_HEX)!, { name: 'Ed25519' }, false, ['verify']);
    expect(await crypto.subtle.verify({ name: 'Ed25519' }, pub, sig, new Uint8Array([9]))).toBe(true);
  });
});

describe('plans', () => {
  it('encodes the decided limits', () => {
    expect(PLANS.community).toMatchObject({ seats: 2, domains: 3, servers: 3, keyDays: 365 });
    expect(PLANS.dev).toMatchObject({ seats: 2, domains: 3, servers: 3, keyDays: 35 });
    expect(PLANS.enterprise).toMatchObject({ seats: null, domains: null, servers: null, keyDays: 35 });
  });

  it('every plan unlocks everything: the engine tier byte is Enterprise (2)', () => {
    expect(FULL_ACCESS_TIER).toBe(2);
    for (const p of Object.values(PLANS)) expect(p.tier).toBe(2);
  });

  it('planByName ignores inherited object keys', () => {
    expect(planByName('dev')).toBe(PLANS.dev);
    expect(planByName('toString')).toBeUndefined();
    expect(planByName('')).toBeUndefined();
  });

  it('key expiry is min(now + keyDays, period_end)', () => {
    const now = 1_800_000_000;
    expect(keyExpiry(PLANS.dev, now, now + 100 * 86_400)).toBe(now + 35 * 86_400);
    expect(keyExpiry(PLANS.dev, now, now + 10 * 86_400)).toBe(now + 10 * 86_400);
    expect(keyExpiry(PLANS.community, now, now + 365 * 86_400)).toBe(now + 365 * 86_400);
  });
});

describe('crypto helpers', () => {
  it('sha256Hex matches the known vector for "abc"', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('constantTimeEqual compares by value, including different lengths and empty strings', async () => {
    expect(await constantTimeEqual('secret-token', 'secret-token')).toBe(true);
    expect(await constantTimeEqual('secret-token', 'secret-tokeN')).toBe(false);
    expect(await constantTimeEqual('secret-token', 'secret-token-longer')).toBe(false);
    expect(await constantTimeEqual('', '')).toBe(true);
    expect(await constantTimeEqual('', 'x')).toBe(false);
  });
});
