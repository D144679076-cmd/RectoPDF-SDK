import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { DAILY_LIMIT, RATE_LIMIT_PER_MINUTE, handle, nextResetAt, sha256Hex, utcDay } from '../src/index';
import type { Env } from '../src/index';

const ORIGIN = 'https://recto.test';
const H = (n: number): string => n.toString(16).padStart(64, '0');
const T0 = Date.UTC(2026, 10, 27, 10, 0, 0);

let ipCounter = 0;
const freshIp = (): string => `203.0.113.${++ipCounter}`;

function cfg(over: Partial<Env> = {}): Env {
  return { QUOTA_KV: env.QUOTA_KV, QUOTA_SALT: 'test-salt', ALLOWED_ORIGINS: `${ORIGIN}, https://other.test/`, ...over };
}

function claimReq(docHash: unknown, ip: string | null, origin: string | null = ORIGIN, raw?: string): Request {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (ip) headers['CF-Connecting-IP'] = ip;
  if (origin) headers['Origin'] = origin;
  return new Request('https://api.test/quota/claim', { method: 'POST', headers, body: raw ?? JSON.stringify({ docHash }) });
}

async function claim(docHash: unknown, ip: string, now = T0, e: Env = cfg()) {
  const res = await handle(claimReq(docHash, ip), e, { now: () => now });
  return { res, body: (await res.json()) as Record<string, unknown> };
}

describe('POST /quota/claim', () => {
  it('allows 3 different files and blocks the 4th', async () => {
    const ip = freshIp();
    for (let i = 1; i <= 3; i++) {
      const { res, body } = await claim(H(i), ip);
      expect(res.status).toBe(200);
      expect(body).toMatchObject({ allowed: true, used: i, remaining: DAILY_LIMIT - i, limit: 3 });
    }
    const { res, body } = await claim(H(4), ip);
    expect(res.status).toBe(200);
    expect(body).toMatchObject({ allowed: false, used: 3, remaining: 0, limit: 3 });
    expect(body['resetAt']).toBe('2026-11-28T00:00:00.000Z');
  });

  it('re-claiming a known file is allowed and does not consume quota, even when the day is full', async () => {
    const ip = freshIp();
    await claim(H(1), ip);
    expect((await claim(H(1), ip)).body).toMatchObject({ allowed: true, used: 1, remaining: 2 });
    await claim(H(2), ip);
    await claim(H(3), ip);
    expect((await claim(H(1), ip)).body).toMatchObject({ allowed: true, used: 3, remaining: 0 });
    expect((await claim(H(9), ip)).body).toMatchObject({ allowed: false });
  });

  it('treats hex case-insensitively (same file)', async () => {
    const ip = freshIp();
    await claim('AB'.repeat(32), ip);
    expect((await claim('ab'.repeat(32), ip)).body).toMatchObject({ allowed: true, used: 1 });
  });

  it('is per visitor: another IP has its own quota', async () => {
    const a = freshIp();
    const b = freshIp();
    for (let i = 1; i <= 3; i++) await claim(H(i), a);
    expect((await claim(H(4), a)).body['allowed']).toBe(false);
    expect((await claim(H(4), b)).body).toMatchObject({ allowed: true, used: 1 });
  });

  it('resets on a new UTC day', async () => {
    const ip = freshIp();
    const lateNight = Date.UTC(2026, 10, 27, 23, 59, 30);
    for (let i = 1; i <= 3; i++) await claim(H(i), ip, lateNight);
    expect((await claim(H(4), ip, lateNight)).body['allowed']).toBe(false);
    const after = Date.UTC(2026, 10, 28, 0, 0, 5);
    expect((await claim(H(4), ip, after)).body).toMatchObject({ allowed: true, used: 1, remaining: 2, resetAt: '2026-11-29T00:00:00.000Z' });
  });

  it('stores only hashes: no raw IP in any KV key or value, 48h TTL on the day key', async () => {
    const ip = freshIp();
    await claim(H(7), ip);
    const ipHash = await sha256Hex('test-salt' + ip);
    const keys = (await env.QUOTA_KV.list({ prefix: 'q:' })).keys;
    const mine = keys.find((k) => k.name === `q:2026-11-27:${ipHash}`);
    expect(mine).toBeDefined();
    expect(await env.QUOTA_KV.get(mine!.name)).toBe(JSON.stringify([H(7)]));
    const all = (await env.QUOTA_KV.list()).keys;
    expect(all.some((k) => k.name.includes(ip))).toBe(false);
    const ttl = mine!.expiration! - Date.now() / 1000; // KV TTLs run on the real clock
    expect(ttl).toBeGreaterThan(47 * 3600);
    expect(ttl).toBeLessThanOrEqual(48 * 3600 + 5);
  });

  it.each([
    ['missing docHash', undefined],
    ['too short', 'abc'],
    ['65 chars', '0'.repeat(65)],
    ['non-hex', 'g'.repeat(64)],
    ['number', 12345],
    ['null', null],
  ])('400 on bad input: %s', async (_n, v) => {
    const { res, body } = await claim(v, freshIp());
    expect(res.status).toBe(400);
    expect(body['error']).toBe('bad_request');
  });

  it('400 on invalid JSON, oversized bodies and a missing client IP', async () => {
    const e = cfg();
    expect((await handle(claimReq(null, freshIp(), ORIGIN, '{nope'), e)).status).toBe(400);
    expect((await handle(claimReq(null, freshIp(), ORIGIN, JSON.stringify({ docHash: H(1), pad: 'x'.repeat(2000) })), e)).status).toBe(400);
    expect((await handle(claimReq(H(1), null), e)).status).toBe(400);
  });

  it('500 without a salt (fail-closed) and never writes to KV', async () => {
    const ip = freshIp();
    const { res, body } = await claim(H(1), ip, T0, cfg({ QUOTA_SALT: undefined }));
    expect(res.status).toBe(500);
    expect(body['error']).toBe('misconfigured');
    expect((await env.QUOTA_KV.list({ prefix: 'q:' })).keys.some((k) => k.name.includes(ip))).toBe(false);
    expect((await claim(H(1), ip, T0, cfg({ QUOTA_SALT: '' }))).res.status).toBe(500);
  });

  it('405 for GET on the claim route', async () => {
    const res = await handle(new Request('https://api.test/quota/claim', { method: 'GET', headers: { Origin: ORIGIN } }), cfg());
    expect(res.status).toBe(405);
  });
});

describe('CORS', () => {
  it('echoes an allowed origin (trailing slash in the list is tolerated)', async () => {
    for (const o of [ORIGIN, 'https://other.test']) {
      const res = await handle(claimReq(H(1), freshIp(), o), cfg());
      expect(res.headers.get('Access-Control-Allow-Origin')).toBe(o);
      expect(res.headers.get('Vary')).toBe('Origin');
    }
  });

  it('rejects an origin that is not listed, and a missing origin, with 403 and no CORS headers', async () => {
    const e = cfg();
    for (const o of ['https://evil.test', 'http://recto.test', 'https://recto.test.evil.test', null]) {
      const res = await handle(claimReq(H(1), freshIp(), o), e);
      expect(res.status).toBe(403);
      expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    }
  });

  it('with no ALLOWED_ORIGINS nobody is allowed', async () => {
    const res = await handle(claimReq(H(1), freshIp()), cfg({ ALLOWED_ORIGINS: undefined }));
    expect(res.status).toBe(403);
  });

  it('answers preflight for an allowed origin and rejects others', async () => {
    const pre = (o: string) =>
      handle(
        new Request('https://api.test/quota/claim', {
          method: 'OPTIONS',
          headers: { Origin: o, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' },
        }),
        cfg(),
      );
    const ok = await pre(ORIGIN);
    expect(ok.status).toBe(204);
    expect(ok.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect(ok.headers.get('Access-Control-Allow-Methods')).toContain('POST');
    expect(ok.headers.get('Access-Control-Allow-Headers')).toContain('Content-Type');
    const bad = await pre('https://evil.test');
    expect(bad.status).toBe(403);
    expect(bad.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });
});

describe('rate limit', () => {
  it(`returns 429 after ${RATE_LIMIT_PER_MINUTE} claims per minute from one IP, then recovers next minute`, async () => {
    const ip = freshIp();
    for (let i = 0; i < RATE_LIMIT_PER_MINUTE; i++) {
      expect((await claim(H(1), ip)).res.status).toBe(200);
    }
    const { res, body } = await claim(H(1), ip);
    expect(res.status).toBe(429);
    expect(body['error']).toBe('rate_limited');
    expect(res.headers.get('Retry-After')).toBe('60');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect((await claim(H(1), freshIp())).res.status).toBe(200);
    expect((await claim(H(1), ip, T0 + 61_000)).res.status).toBe(200);
  });
});

describe('GET /quota/health and routing', () => {
  it('reports ok', async () => {
    const res = await handle(new Request('https://api.test/quota/health'), cfg());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it('404 for unknown paths', async () => {
    expect((await handle(new Request('https://api.test/nope'), cfg())).status).toBe(404);
  });
});

describe('date helpers', () => {
  it('computes UTC days and the next reset', () => {
    expect(utcDay(Date.UTC(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31');
    expect(nextResetAt(Date.UTC(2026, 11, 31, 23, 59, 59))).toBe('2027-01-01T00:00:00.000Z');
  });
});
