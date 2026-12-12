import { env } from 'cloudflare:test';
import { describe, expect, it, vi } from 'vitest';
import { adminSub, call, cfg, countRows, DAY, decodeKey, dumpDb, refresh, S0, signup, T0, verifyKey } from './helpers';
import { sha256Hex } from '../src/crypto';
import type { Signer } from '../src/signer';

describe('POST /v1/refresh: issuing keys', () => {
  it('community: 365-day key with licensee = org, the subscription domains, tier 2, valid signature', async () => {
    const { token } = await signup();
    const { res, body } = await refresh(token, 'laptop-1');
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(body).toMatchObject({ plan: 'community', kind: 'seat', expiresAt: new Date((S0 + 365 * DAY) * 1000).toISOString() });
    expect(body['activationId']).toMatch(/^[0-9a-f-]{36}$/);

    const k = decodeKey(body['key']);
    expect(k.magic).toBe('PDL2');
    expect(k.tier).toBe(2);
    expect(k.expiry).toBe(BigInt(S0 + 365 * DAY));
    expect(k.licensee).toBe('Acme Corp');
    expect(k.domains).toEqual(['*.acme.example', 'app.acme.example']);
    expect(await verifyKey(body['key'])).toBe(true);
  });

  it('dev: 35-day key (shorter than the 90-day period), domains from the subscription, tier 2', async () => {
    const { token } = await adminSub({ domains: ['a.devco.example', '*.devco.example', 'localhost'] });
    const { res, body } = await refresh(token, 'ci-runner');
    expect(res.status).toBe(200);
    expect(body['plan']).toBe('dev');
    const k = decodeKey(body['key']);
    expect(k.tier).toBe(2);
    expect(k.expiry).toBe(BigInt(S0 + 35 * DAY));
    expect(k.licensee).toBe('Dev Co');
    expect(k.domains).toEqual(['*.devco.example', 'a.devco.example', 'localhost']);
    expect(await verifyKey(body['key'])).toBe(true);
  });

  it('enterprise: 35-day key with NO domain list (unrestricted)', async () => {
    const { token } = await adminSub({ plan: 'enterprise', org: 'Big Corp' });
    const { res, body } = await refresh(token, 'any');
    expect(res.status).toBe(200);
    const k = decodeKey(body['key']);
    expect(body['plan']).toBe('enterprise');
    expect(k.tier).toBe(2);
    expect(k.domains).toEqual([]);
    expect(k.licensee).toBe('Big Corp');
    expect(k.expiry).toBe(BigInt(S0 + 35 * DAY));
    expect(await verifyKey(body['key'])).toBe(true);
  });

  it('enterprise keys never carry a domain list, even if domain rows exist for the subscription', async () => {
    const { token, subscriptionId } = await adminSub({ plan: 'enterprise' });
    await env.DB.prepare('INSERT INTO domains (subscription_id, host) VALUES (?, ?)').bind(subscriptionId, 'stray.example').run();
    const { body } = await refresh(token, 'any');
    expect(decodeKey(body['key']).domains).toEqual([]);
  });

  it('key expiry never exceeds period_end', async () => {
    const { token } = await adminSub({ periodEnd: new Date(T0 + 10 * DAY * 1000).toISOString() });
    const first = await refresh(token, 'd1');
    expect(decodeKey(first.body['key']).expiry).toBe(BigInt(S0 + 10 * DAY));
    // 9 days later only one day of subscription is left; the key is capped accordingly.
    const later = await refresh(token, 'd1', 'seat', T0 + 9 * DAY * 1000);
    expect(later.res.status).toBe(200);
    expect(decodeKey(later.body['key']).expiry).toBe(BigInt(S0 + 10 * DAY));
    expect(later.body['expiresAt']).toBe(new Date((S0 + 10 * DAY) * 1000).toISOString());
  });

  it('a community subscription renewed late in its year is capped at period_end too', async () => {
    const { token } = await signup();
    const { body } = await refresh(token, 'd1', 'seat', T0 + 300 * DAY * 1000);
    expect(decodeKey(body['key']).expiry).toBe(BigInt(S0 + 365 * DAY));
  });

  it('issues a fresh key on every refresh with the new clock', async () => {
    const { token } = await adminSub({ plan: 'enterprise' });
    const a = await refresh(token, 'd1', 'seat', T0);
    const b = await refresh(token, 'd1', 'seat', T0 + 20 * DAY * 1000);
    expect(decodeKey(b.body['key']).expiry).toBe(BigInt(S0 + 20 * DAY + 35 * DAY));
    expect(a.body['key']).not.toBe(b.body['key']);
  });

  it('uses an injected Signer instead of the secret (task L1 plug point)', async () => {
    const { token } = await adminSub();
    const fixed: Signer = { sign: async () => new Uint8Array(64).fill(9) };
    const { res, body } = await call('POST', '/v1/refresh', { token, body: { deviceId: 'd', kind: 'seat' }, signer: fixed, env: cfg({ SIGNING_KEY_SEED: undefined }) });
    expect(res.status).toBe(200);
    expect([...decodeKey(body['key']).signature]).toEqual(new Array(64).fill(9));
  });
});

describe('POST /v1/refresh: seat and server limits', () => {
  it('dev allows 2 seats; the 3rd is 409 seat_limit_reached and takes no slot', async () => {
    const { token, subscriptionId } = await adminSub();
    expect((await refresh(token, 'dev-a')).res.status).toBe(200);
    expect((await refresh(token, 'dev-b')).res.status).toBe(200);
    const third = await refresh(token, 'dev-c');
    expect(third.res.status).toBe(409);
    expect(third.body['error']).toBe('seat_limit_reached');
    expect(third.body['key']).toBeUndefined();
    expect(await countRows('activations', 'subscription_id = ? AND kind = ?', subscriptionId, 'seat')).toBe(2);
    const audit = await env.DB.prepare("SELECT detail FROM audit WHERE subscription_id = ? AND action = 'activation.limit'").bind(subscriptionId).all();
    expect(audit.results).toEqual([{ detail: 'kind=seat' }]);
  });

  it('community has the same limits: 2 seats, 3 servers', async () => {
    const { token } = await signup();
    expect((await refresh(token, 's1', 'seat')).res.status).toBe(200);
    expect((await refresh(token, 's2', 'seat')).res.status).toBe(200);
    expect((await refresh(token, 's3', 'seat')).res.status).toBe(409);
    for (const d of ['v1', 'v2', 'v3']) expect((await refresh(token, d, 'server')).res.status).toBe(200);
    const fourth = await refresh(token, 'v4', 'server');
    expect(fourth.res.status).toBe(409);
    expect(fourth.body['error']).toBe('server_limit_reached');
  });

  it('a known device re-uses its slot, updates last_seen and does not count twice', async () => {
    const { token, subscriptionId } = await adminSub();
    const first = await refresh(token, 'dev-a', 'seat', T0);
    await refresh(token, 'dev-b', 'seat', T0);
    // Both slots are taken, yet dev-a may keep refreshing.
    const again = await refresh(token, 'dev-a', 'seat', T0 + 10 * DAY * 1000);
    expect(again.res.status).toBe(200);
    expect(again.body['activationId']).toBe(first.body['activationId']);
    const row = await env.DB.prepare('SELECT first_seen, last_seen FROM activations WHERE id = ?').bind(first.body['activationId']).first();
    expect(row).toEqual({ first_seen: S0, last_seen: S0 + 10 * DAY });
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(2);
    expect((await refresh(token, 'dev-c')).res.status).toBe(409);
  });

  it('seats and servers are counted separately, and the same device id may hold one of each', async () => {
    const { token, subscriptionId } = await adminSub();
    expect((await refresh(token, 'box', 'seat')).res.status).toBe(200);
    expect((await refresh(token, 'box', 'server')).res.status).toBe(200);
    expect((await refresh(token, 'x1', 'seat')).res.status).toBe(200);
    expect((await refresh(token, 'x2', 'seat')).res.status).toBe(409);
    expect((await refresh(token, 'x2', 'server')).res.status).toBe(200);
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(4);
  });

  it('limits are per subscription: another customer has its own slots', async () => {
    const a = await adminSub({ email: 'a@a.example' });
    const b = await adminSub({ email: 'b@b.example' });
    await refresh(a.token, 'shared-device-id');
    await refresh(a.token, 'a2');
    expect((await refresh(a.token, 'a3')).res.status).toBe(409);
    expect((await refresh(b.token, 'shared-device-id')).res.status).toBe(200);
    expect((await refresh(b.token, 'b2')).res.status).toBe(200);
  });

  it('enterprise is unlimited: 30 seats and 30 servers', async () => {
    const { token, subscriptionId } = await adminSub({ plan: 'enterprise' });
    for (let i = 0; i < 30; i++) {
      expect((await refresh(token, `seat-${i}`, 'seat')).res.status).toBe(200);
      expect((await refresh(token, `srv-${i}`, 'server')).res.status).toBe(200);
    }
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(60);
  });

  it('concurrent first refreshes of new devices cannot exceed the limit', async () => {
    const { token, subscriptionId } = await adminSub();
    const results = await Promise.all(Array.from({ length: 8 }, (_, i) => refresh(token, `race-${i}`)));
    const statuses = results.map((r) => r.res.status).sort();
    expect(statuses.filter((s) => s === 200)).toHaveLength(2);
    expect(statuses.filter((s) => s === 409)).toHaveLength(6);
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(2);
  });

  it('concurrent refreshes of the SAME new device take exactly one slot and all succeed', async () => {
    const { token, subscriptionId } = await adminSub();
    const results = await Promise.all(Array.from({ length: 6 }, () => refresh(token, 'same-device')));
    expect(results.map((r) => r.res.status)).toEqual(new Array(6).fill(200));
    expect(new Set(results.map((r) => r.body['activationId'])).size).toBe(1);
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(1);
  });
});

describe('POST /v1/refresh: subscription and token state', () => {
  it('rejects a subscription past period_end with 403 subscription_expired and takes no slot', async () => {
    const { token, subscriptionId } = await adminSub({ periodEnd: new Date(T0 + 5 * DAY * 1000).toISOString() });
    const atEnd = await refresh(token, 'd1', 'seat', T0 + 5 * DAY * 1000);
    expect(atEnd.res.status).toBe(403);
    expect(atEnd.body['error']).toBe('subscription_expired');
    expect(atEnd.body['key']).toBeUndefined();
    const justBefore = await refresh(token, 'd1', 'seat', T0 + 5 * DAY * 1000 - 1000);
    expect(justBefore.res.status).toBe(200);
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(1);
  });

  it('an expired community subscription is rejected a year later', async () => {
    const { token } = await signup();
    const { res, body } = await refresh(token, 'd1', 'seat', T0 + 366 * DAY * 1000);
    expect(res.status).toBe(403);
    expect(body['error']).toBe('subscription_expired');
  });

  it.each(['past_due', 'canceled'])('rejects a %s subscription with 403 subscription_inactive', async (status) => {
    const { token, subscriptionId } = await adminSub();
    await env.DB.prepare('UPDATE subscriptions SET status = ? WHERE id = ?').bind(status, subscriptionId).run();
    const { res, body } = await refresh(token, 'd1');
    expect(res.status).toBe(403);
    expect(body['error']).toBe('subscription_inactive');
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(0);
  });

  it('rejects a revoked token with 401 token_revoked, even on an active subscription', async () => {
    const { token, subscriptionId } = await adminSub();
    expect((await refresh(token, 'd1')).res.status).toBe(200);
    await env.DB.prepare('UPDATE tokens SET revoked_at = ? WHERE subscription_id = ?').bind(S0 + 1, subscriptionId).run();
    const { res, body } = await refresh(token, 'd1');
    expect(res.status).toBe(401);
    expect(body['error']).toBe('token_revoked');
  });

  it('rejects unknown, malformed and missing credentials with 401', async () => {
    const unknown = await refresh('recto_' + 'A'.repeat(43), 'd1');
    expect(unknown.res.status).toBe(401);
    expect(unknown.body['error']).toBe('invalid_token');
    expect(unknown.res.headers.get('WWW-Authenticate')).toBe('Bearer');

    const none = await call('POST', '/v1/refresh', { body: { deviceId: 'd', kind: 'seat' } });
    expect(none.res.status).toBe(401);
    expect(none.body['error']).toBe('missing_token');

    const basic = await call('POST', '/v1/refresh', { body: { deviceId: 'd', kind: 'seat' }, headers: { Authorization: 'Basic dXNlcjpwYXNz' } });
    expect(basic.res.status).toBe(401);
    expect(basic.body['error']).toBe('missing_token');

    const empty = await call('POST', '/v1/refresh', { body: { deviceId: 'd', kind: 'seat' }, headers: { Authorization: 'Bearer ' } });
    expect(empty.res.status).toBe(401);
  });

  it('the admin token is not a customer token', async () => {
    const { res, body } = await refresh('test-admin-token-0123456789abcdef', 'd1');
    expect(res.status).toBe(401);
    expect(body['error']).toBe('invalid_token');
  });
});

describe('POST /v1/refresh: request validation and server faults', () => {
  it.each([
    ['kind missing', { deviceId: 'd' }, 'invalid_kind'],
    ['kind unknown', { deviceId: 'd', kind: 'laptop' }, 'invalid_kind'],
    ['kind wrong case', { deviceId: 'd', kind: 'Seat' }, 'invalid_kind'],
    ['deviceId missing', { kind: 'seat' }, 'invalid_device_id'],
    ['deviceId empty', { deviceId: '', kind: 'seat' }, 'invalid_device_id'],
    ['deviceId number', { deviceId: 7, kind: 'seat' }, 'invalid_device_id'],
    ['deviceId over 200 chars', { deviceId: 'x'.repeat(201), kind: 'seat' }, 'invalid_device_id'],
  ])('%s -> 400 %s', async (_name, body, code) => {
    const { token, subscriptionId } = await adminSub();
    const r = await call('POST', '/v1/refresh', { token, body });
    expect(r.res.status).toBe(400);
    expect(r.body['error']).toBe(code);
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(0);
  });

  it('accepts a 200-character deviceId', async () => {
    const { token } = await adminSub();
    expect((await refresh(token, 'x'.repeat(200))).res.status).toBe(200);
  });

  it('rejects invalid JSON with 400 and an oversized body with 413 (after auth)', async () => {
    const { token } = await adminSub();
    expect((await call('POST', '/v1/refresh', { token, raw: '{oops' })).res.status).toBe(400);
    const big = await call('POST', '/v1/refresh', { token, raw: JSON.stringify({ deviceId: 'x'.repeat(5000), kind: 'seat' }) });
    expect(big.res.status).toBe(413);
    // Without credentials the body is never read: 401, not 413.
    expect((await call('POST', '/v1/refresh', { raw: 'x'.repeat(5000) })).res.status).toBe(401);
  });

  it('is POST only', async () => {
    const { res } = await call('GET', '/v1/refresh');
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });

  it('fails closed with 500 misconfigured when the signing secret is missing or malformed, without using a slot', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { token, subscriptionId } = await adminSub();
    for (const seed of [undefined, '', 'not-hex', 'ab'.repeat(31)]) {
      const { res, body } = await call('POST', '/v1/refresh', { token, body: { deviceId: 'd1', kind: 'seat' }, env: cfg({ SIGNING_KEY_SEED: seed }) });
      expect(res.status, `seed=${seed}`).toBe(500);
      expect(body['error']).toBe('misconfigured');
      expect(JSON.stringify(body)).not.toContain('SIGNING_KEY_SEED');
    }
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(0);
    spy.mockRestore();
  });
});

describe('privacy: what is (not) stored', () => {
  it('device ids and tokens appear nowhere in the database; only hashes do', async () => {
    const { token, subscriptionId } = await adminSub();
    const deviceId = 'my-laptop-hostname.local';
    const { body } = await refresh(token, deviceId, 'seat');
    const dump = await dumpDb();
    expect(dump).not.toContain(token);
    expect(dump).not.toContain(deviceId);
    expect(dump).not.toContain(body['key']);
    const row = await env.DB.prepare('SELECT device_hash FROM activations WHERE id = ?').bind(body['activationId']).first<{ device_hash: string }>();
    expect(row!.device_hash).toMatch(/^[0-9a-f]{64}$/);
    // Scoped to the subscription: not the bare hash of the device id.
    expect(row!.device_hash).not.toBe(await sha256Hex(deviceId));
    expect(subscriptionId).toBeTruthy();
  });

  it('audit rows hold no email, org, token, device id or key', async () => {
    const { token } = await adminSub({ email: 'secret.person@devco.example', org: 'Dev Co' });
    const { body } = await refresh(token, 'device-xyz');
    const audit = JSON.stringify((await env.DB.prepare('SELECT * FROM audit').all()).results);
    for (const needle of ['secret.person', 'devco.example', 'Dev Co', token, 'device-xyz', body['key']]) {
      expect(audit).not.toContain(needle);
    }
    expect(audit).toContain('key.issue');
    expect(audit).toContain('activation.create');
  });
});
