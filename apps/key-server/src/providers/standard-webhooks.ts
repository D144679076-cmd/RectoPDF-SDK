/**
 * Verification side of the Standard Webhooks scheme (https://github.com/standard-webhooks/standard-webhooks,
 * spec/standard-webhooks.md), the scheme Polar documents for its webhooks:
 *
 *   headers   webhook-id, webhook-timestamp (Unix seconds), webhook-signature (`v1,<base64>`, space separated)
 *   signed    `<webhook-id>.<webhook-timestamp>.<raw body>`
 *   signature base64(HMAC-SHA256(key, signed))
 *
 * The key encoding is configurable because Polar changed it: see `polar.ts`.
 */

import { base64Decode, equalBytes } from '../crypto';
import { WebhookVerificationError } from './types';

/** Timestamps further than this from the server clock are rejected (both directions). */
export const TOLERANCE_SECONDS = 300;

/** How the HMAC key is derived from the `whsec_...` secret string. */
export type KeyEncoding =
  /** Standard Webhooks: the key is the base64-decoded text after the `whsec_` prefix. */
  | 'base64'
  /** Polar's original scheme (secrets before 2026-09-08): the key is the UTF-8 bytes of the whole secret string. */
  | 'utf8';

const ID_RE = /^[\x21-\x7e]{1,256}$/;
const TIMESTAMP_RE = /^[0-9]{1,12}$/;
const MAX_SIGNATURES = 10;
const SIGNATURE_BYTES = 32;

/** The candidate HMAC keys for `secret` under the given encodings, without duplicates. Invalid encodings yield no key. */
export function candidateKeys(secret: string, encodings: readonly KeyEncoding[]): Uint8Array[] {
  const keys: Uint8Array[] = [];
  for (const enc of encodings) {
    const key = enc === 'utf8' ? new TextEncoder().encode(secret) : base64Decode(secret.startsWith('whsec_') ? secret.slice('whsec_'.length) : secret);
    if (key !== null && key.length > 0 && !keys.some((k) => equalBytes(k, key))) keys.push(key);
  }
  return keys;
}

/** `HMAC-SHA256(key, "<id>.<timestamp>.<body>")`, the Standard Webhooks signature of one message. */
export async function computeSignature(key: Uint8Array, id: string, timestamp: string, body: Uint8Array): Promise<Uint8Array> {
  const prefix = new TextEncoder().encode(`${id}.${timestamp}.`);
  const signed = new Uint8Array(prefix.length + body.length);
  signed.set(prefix, 0);
  signed.set(body, prefix.length);
  const hmac = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', hmac, signed));
}

export interface StandardWebhookCheck {
  headers: Headers;
  body: Uint8Array;
  secret: string;
  encodings: readonly KeyEncoding[];
  nowSeconds: number;
  toleranceSeconds?: number;
}

/**
 * Verify one Standard Webhooks request and return its `webhook-id`.
 *
 * Every candidate signature is compared against every candidate key's expected signature in constant
 * time and without early exit (secret rotation sends several `v1,` entries; the key encoding may be
 * either of two). Timestamps outside the tolerance (default 5 minutes, past or future) are rejected.
 * @throws WebhookVerificationError with a short static reason; callers must not echo it to the client.
 */
export async function verifyStandardWebhook(c: StandardWebhookCheck): Promise<string> {
  const id = c.headers.get('webhook-id');
  const timestamp = c.headers.get('webhook-timestamp');
  const signatureHeader = c.headers.get('webhook-signature');
  if (id === null || timestamp === null || signatureHeader === null) throw new WebhookVerificationError('missing_headers');
  if (!ID_RE.test(id)) throw new WebhookVerificationError('invalid_id');
  if (!TIMESTAMP_RE.test(timestamp)) throw new WebhookVerificationError('invalid_timestamp');
  const tolerance = c.toleranceSeconds ?? TOLERANCE_SECONDS;
  if (Math.abs(c.nowSeconds - Number(timestamp)) > tolerance) throw new WebhookVerificationError('timestamp_out_of_tolerance');

  const presented: Uint8Array[] = [];
  for (const entry of signatureHeader.split(/\s+/).slice(0, MAX_SIGNATURES)) {
    if (!entry.startsWith('v1,')) continue;
    const sig = base64Decode(entry.slice(3));
    if (sig && sig.length === SIGNATURE_BYTES) presented.push(sig);
  }
  if (presented.length === 0) throw new WebhookVerificationError('no_v1_signature');

  const keys = candidateKeys(c.secret, c.encodings);
  if (keys.length === 0) throw new WebhookVerificationError('unusable_secret');
  let matched = 0;
  for (const key of keys) {
    const expected = await computeSignature(key, id, timestamp, c.body);
    for (const sig of presented) matched |= equalBytes(expected, sig) ? 1 : 0;
  }
  if (matched !== 1) throw new WebhookVerificationError('signature_mismatch');
  return id;
}
