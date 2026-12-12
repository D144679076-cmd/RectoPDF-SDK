import { describe, expect, it } from 'vitest';
import { base64Decode, equalBytes } from '../src/crypto';
import { candidateKeys, TOLERANCE_SECONDS, verifyStandardWebhook } from '../src/providers/standard-webhooks';
import { WebhookVerificationError } from '../src/providers/types';
import { S0 } from './helpers';
import { SECRET_LEGACY, SECRET_OTHER, SECRET_STANDARD, signWebhook } from './webhook-helpers';

const enc = (s: string) => new TextEncoder().encode(s);

async function check(body: string, headers: Record<string, string>, secret = SECRET_STANDARD, nowSeconds = S0, encodings: ('base64' | 'utf8')[] = ['base64', 'utf8']) {
  return verifyStandardWebhook({ headers: new Headers(headers), body: enc(body), secret, encodings, nowSeconds });
}

async function reason(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (e) {
    if (e instanceof WebhookVerificationError) return e.reason;
    throw e;
  }
  return 'accepted';
}

describe('Standard Webhooks verification: public test vectors', () => {
  it('accepts the worked example of https://docs.svix.com/receiving/verifying-payloads/how-manual', async () => {
    const headers = {
      'webhook-id': 'msg_loFOjxBNrRLzqYUf',
      'webhook-timestamp': '1731705121',
      'webhook-signature': 'v1,rAvfW3dJ/X/qxhsaXPOyyCGmRKsaKWcsNccKXlIktD0=',
    };
    const body = '{"event_type":"ping","data":{"success":true}}';
    expect(await check(body, headers, 'whsec_plJ3nmyCDGBKInavdOK15jsl', 1731705121, ['base64'])).toBe('msg_loFOjxBNrRLzqYUf');
    // and refuses the same signature for a different body
    expect(await reason(check(`${body} `, headers, 'whsec_plJ3nmyCDGBKInavdOK15jsl', 1731705121, ['base64']))).toBe('signature_mismatch');
  });

  it('accepts the second Svix vector (whsec_MfKQ9r8G...), cross-checked with node:crypto when written', async () => {
    const headers = {
      'webhook-id': 'msg_p5jXN8AQM9LWM0D4loKWxJek',
      'webhook-timestamp': '1614265330',
      'webhook-signature': 'v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=',
    };
    expect(await check('{"test": 2432232314}', headers, 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw', 1614265330, ['base64'])).toBe('msg_p5jXN8AQM9LWM0D4loKWxJek');
  });
});

describe('Standard Webhooks verification: secrets and signatures', () => {
  const body = '{"type":"subscription.active"}';

  it('accepts a standard secret (base64 key) and a legacy Polar secret (UTF-8 key of the whole string)', async () => {
    expect(await check(body, await signWebhook(body, { secret: SECRET_STANDARD, scheme: 'standard', id: 'a1' }))).toBe('a1');
    expect(await check(body, await signWebhook(body, { secret: SECRET_LEGACY, scheme: 'legacy', id: 'a2' }), SECRET_LEGACY)).toBe('a2');
  });

  it('a signature made with the other key encoding is refused when that encoding is not allowed', async () => {
    const headers = await signWebhook(body, { secret: SECRET_STANDARD, scheme: 'legacy' });
    expect(await reason(check(body, headers, SECRET_STANDARD, S0, ['base64']))).toBe('signature_mismatch');
    expect(await check(body, headers, SECRET_STANDARD, S0, ['utf8'])).toMatch(/^evt_test_/);
    // a legacy-style secret that is not even base64 cannot be used with the base64 encoding at all
    expect(await reason(check(body, await signWebhook(body, { secret: SECRET_LEGACY, scheme: 'legacy' }), SECRET_LEGACY, S0, ['base64']))).toBe('unusable_secret');
  });

  it('rejects a wrong secret, another secret scheme, and a tampered body', async () => {
    const headers = await signWebhook(body, { secret: SECRET_OTHER, scheme: 'standard' });
    expect(await reason(check(body, headers, SECRET_STANDARD))).toBe('signature_mismatch');
    const good = await signWebhook(body, {});
    expect(await reason(check(`${body}\n`, good))).toBe('signature_mismatch');
    expect(await reason(check(body.replace('active', 'revoked'), good))).toBe('signature_mismatch');
  });

  it('binds the signature to the message id and the timestamp', async () => {
    const good = await signWebhook(body, { id: 'msg_1', timestamp: S0 });
    expect(await reason(check(body, { ...good, 'webhook-id': 'msg_2' }))).toBe('signature_mismatch');
    expect(await reason(check(body, { ...good, 'webhook-timestamp': String(S0 + 1) }))).toBe('signature_mismatch');
  });

  it('accepts when any of several v1 signatures matches (secret rotation) and ignores other versions', async () => {
    const good = (await signWebhook(body, { id: 'rot' }))['webhook-signature']!;
    const other = (await signWebhook(body, { id: 'rot', secret: SECRET_OTHER }))['webhook-signature']!;
    const base = await signWebhook(body, { id: 'rot' });
    expect(await check(body, { ...base, 'webhook-signature': `${other} ${good}` })).toBe('rot');
    expect(await check(body, { ...base, 'webhook-signature': `${good} ${other}` })).toBe('rot');
    expect(await check(body, { ...base, 'webhook-signature': `v2,AAAA ${good}` })).toBe('rot');
    expect(await reason(check(body, { ...base, 'webhook-signature': other }))).toBe('signature_mismatch');
    expect(await reason(check(body, { ...base, 'webhook-signature': good.replace('v1,', 'v2,') }))).toBe('no_v1_signature');
  });

  it.each([
    ['empty header', ''],
    ['no comma', 'v1'],
    ['empty signature', 'v1,'],
    ['not base64', 'v1,!!!!'],
    ['wrong length', 'v1,AAAA'],
    ['no version prefix', 'abcdefghijklmnopqrstuvwxyz0123456789abcdefg='],
  ])('a malformed signature header (%s) is rejected', async (_n, value) => {
    const base = await signWebhook(body, {});
    expect(await reason(check(body, { ...base, 'webhook-signature': value }))).toBe('no_v1_signature');
  });

  it('refuses an unusable secret (never verifies against an empty key)', async () => {
    const headers = await signWebhook(body, {});
    expect(await reason(check(body, headers, 'whsec_', S0, ['base64']))).toBe('unusable_secret');
    expect(await reason(check(body, headers, 'whsec_!!notbase64!!', S0, ['base64']))).toBe('unusable_secret');
  });

  it('missing or malformed id/timestamp/signature headers are rejected', async () => {
    const good = await signWebhook(body, {});
    for (const name of ['webhook-id', 'webhook-timestamp', 'webhook-signature']) {
      const h: Record<string, string> = { ...good };
      delete h[name];
      expect(await reason(check(body, h)), name).toBe('missing_headers');
    }
    expect(await reason(check(body, { ...good, 'webhook-id': 'has space' }))).toBe('invalid_id');
    expect(await reason(check(body, { ...good, 'webhook-id': 'x'.repeat(257) }))).toBe('invalid_id');
    for (const ts of ['abc', '-5', '1.5', '', '1e9', '99999999999999']) {
      expect(await reason(check(body, { ...good, 'webhook-timestamp': ts })), ts).toBe('invalid_timestamp');
    }
  });
});

describe('Standard Webhooks verification: timestamp tolerance (injected clock)', () => {
  const body = '{}';
  it('accepts up to 5 minutes in the past and in the future and rejects 1 second more', async () => {
    expect(TOLERANCE_SECONDS).toBe(300);
    for (const offset of [0, 1, 299, 300, -1, -299, -300]) {
      const headers = await signWebhook(body, { timestamp: S0 + offset });
      expect(await reason(check(body, headers)), `offset ${offset}`).toBe('accepted');
    }
    for (const offset of [301, 3600, -301, -86_400]) {
      const headers = await signWebhook(body, { timestamp: S0 + offset });
      expect(await reason(check(body, headers)), `offset ${offset}`).toBe('timestamp_out_of_tolerance');
    }
  });

  it('checks the timestamp before doing any signature work (a stale message with a bad signature says "stale")', async () => {
    const headers = await signWebhook(body, { timestamp: S0 - 10_000 });
    expect(await reason(check(body, { ...headers, 'webhook-signature': 'v1,AAAA' }))).toBe('timestamp_out_of_tolerance');
  });
});

describe('helpers', () => {
  it('candidateKeys derives the base64 key, the UTF-8 key, no duplicates and nothing for undecodable input', () => {
    const keys = candidateKeys('whsec_QUJD', ['base64', 'utf8']);
    expect(keys).toHaveLength(2);
    expect(new TextDecoder().decode(keys[0]!)).toBe('ABC');
    expect(new TextDecoder().decode(keys[1]!)).toBe('whsec_QUJD');
    expect(candidateKeys('whsec_QUJD', ['utf8', 'utf8'])).toHaveLength(1);
    expect(candidateKeys('whsec_***', ['base64'])).toHaveLength(0);
    expect(candidateKeys('QUJD', ['base64'])).toHaveLength(1); // no prefix: the whole text is base64
  });

  it('base64Decode accepts padded/unpadded standard base64 and nothing else', () => {
    expect(Array.from(base64Decode('QUJD')!)).toEqual([65, 66, 67]);
    expect(Array.from(base64Decode('QQ==')!)).toEqual([65]);
    expect(Array.from(base64Decode('QQ')!)).toEqual([65]);
    expect(base64Decode('QQ=')).not.toBeNull();
    for (const bad of ['Q', '@@@@', 'QQ==QQ==', 'Q-Q_', 'a b c']) expect(base64Decode(bad), bad).toBeNull();
  });

  it('equalBytes compares content and length', () => {
    expect(equalBytes(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(equalBytes(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(equalBytes(new Uint8Array([1, 2]), new Uint8Array([1, 2, 3]))).toBe(false);
    expect(equalBytes(new Uint8Array(), new Uint8Array())).toBe(true);
  });
});
