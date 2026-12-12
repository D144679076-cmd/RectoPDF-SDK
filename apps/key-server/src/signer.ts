/**
 * Signing behind an interface, so task L1 can replace the single root key with a sub-key signed by an
 * offline root (certificate chain) without touching the endpoints or the key encoder.
 */

import { fromHex } from './crypto';

/** Produces the Ed25519 signature the engine verifies. */
export interface Signer {
  /** Sign `payload` and return the raw 64-byte Ed25519 signature. */
  sign(payload: Uint8Array): Promise<Uint8Array>;
}

/** The signing secret is missing or malformed: a deployment problem, never a client error. */
export class SignerConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SignerConfigError';
  }
}

/** DER prefix of a PKCS#8 `PrivateKeyInfo` wrapping a raw 32-byte Ed25519 seed (RFC 8410). */
const PKCS8_ED25519_PREFIX = Uint8Array.from([
  0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20,
]);

/**
 * Ed25519 signer backed by WebCrypto (workerd supports `Ed25519` natively, so no JS crypto library is
 * needed). The 32-byte seed is wrapped into PKCS#8 for import; the key is non-extractable.
 */
export class WebCryptoEd25519Signer implements Signer {
  private constructor(private readonly key: CryptoKey) {}

  /**
   * Import `seedHex` (64 hex characters, the same format as the `keygen` private key file).
   * @throws SignerConfigError when the seed is not 32 hex-encoded bytes or cannot be imported.
   */
  static async fromSeedHex(seedHex: string): Promise<WebCryptoEd25519Signer> {
    const seed = fromHex(seedHex.trim());
    if (!seed || seed.length !== 32) throw new SignerConfigError('signing seed must be 64 hex characters');
    const der = new Uint8Array(PKCS8_ED25519_PREFIX.length + 32);
    der.set(PKCS8_ED25519_PREFIX, 0);
    der.set(seed, PKCS8_ED25519_PREFIX.length);
    try {
      const key = await crypto.subtle.importKey('pkcs8', der, { name: 'Ed25519' }, false, ['sign']);
      return new WebCryptoEd25519Signer(key);
    } catch {
      throw new SignerConfigError('signing seed could not be imported as an Ed25519 key');
    }
  }

  async sign(payload: Uint8Array): Promise<Uint8Array> {
    return new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, this.key, payload));
  }
}

/**
 * The production signer: reads the 32-byte seed from the `SIGNING_KEY_SEED` Worker secret.
 * @throws SignerConfigError when the secret is not set or invalid.
 */
export async function signerFromEnv(env: { SIGNING_KEY_SEED?: string }): Promise<Signer> {
  if (!env.SIGNING_KEY_SEED) throw new SignerConfigError('SIGNING_KEY_SEED is not set');
  return WebCryptoEd25519Signer.fromSeedHex(env.SIGNING_KEY_SEED);
}
