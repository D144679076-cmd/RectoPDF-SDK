import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { call, cfg, COMMUNITY_BODY, countRows, dumpDb, S0, DAY, T0, signup } from './helpers';
import { sha256Hex } from '../src/crypto';
import { handle } from '../src/index';

describe('POST /v1/community', () => {
  it('creates customer + 365-day community subscription and returns a token once', async () => {
    const { res, body } = await call('POST', '/v1/community', { body: COMMUNITY_BODY });
    expect(res.status).toBe(201);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(body['token']).toMatch(/^recto_[A-Za-z0-9_-]{43}$/);
    expect(body).toMatchObject({
      plan: 'community',
      periodEnd: new Date((S0 + 365 * DAY) * 1000).toISOString(),
      domains: ['app.acme.example', '*.acme.example'],
      limits: { seats: 2, domains: 3, servers: 3 },
    });

    const sub = await env.DB.prepare('SELECT * FROM subscriptions WHERE id = ?').bind(body['subscriptionId']).first<Record<string, unknown>>();
    expect(sub).toMatchObject({ plan: 'community', status: 'active', provider: 'community', provider_ref: null, period_end: S0 + 365 * DAY, created_at: S0 });
    const cust = await env.DB.prepare('SELECT * FROM customers WHERE id = ?').bind(sub!['customer_id']).first<Record<string, unknown>>();
    expect(cust).toMatchObject({ email: 'dev@acme.example', org: 'Acme Corp', revenue_attested: 1, created_at: S0 });
    const domains = await env.DB.prepare('SELECT host FROM domains WHERE subscription_id = ? ORDER BY host').bind(body['subscriptionId']).all();
    expect(domains.results.map((r) => r['host'])).toEqual(['*.acme.example', 'app.acme.example']);
  });

  it('stores only the SHA-256 hash of the token', async () => {
    const { token, subscriptionId } = await signup();
    const row = await env.DB.prepare('SELECT * FROM tokens WHERE subscription_id = ?').bind(subscriptionId).first<Record<string, unknown>>();
    expect(row).toMatchObject({ token_hash: await sha256Hex(token), revoked_at: null, created_at: S0 });
    expect(await dumpDb()).not.toContain(token);
  });

  it('every sign-up gets a different token and subscription', async () => {
    const a = await signup();
    const b = await signup();
    expect(a.token).not.toBe(b.token);
    expect(a.subscriptionId).not.toBe(b.subscriptionId);
  });

  it('accepts one, two and three domains incl. wildcards; trims email and org', async () => {
    expect((await call('POST', '/v1/community', { body: { ...COMMUNITY_BODY, domains: ['a.example'] } })).res.status).toBe(201);
    const three = await call('POST', '/v1/community', {
      body: { ...COMMUNITY_BODY, email: '  x@y.example ', org: ' Org  ', domains: ['a.example', '*.b.example', 'localhost'] },
    });
    expect(three.res.status).toBe(201);
    const cust = await env.DB.prepare('SELECT email, org FROM customers ORDER BY created_at DESC, rowid DESC LIMIT 1').first();
    expect(cust).toEqual({ email: 'x@y.example', org: 'Org' });
  });

  it('accepts an org of exactly 64 UTF-8 bytes (the key licensee limit)', async () => {
    const org = 'é'.repeat(32);
    expect(new TextEncoder().encode(org).length).toBe(64);
    expect((await call('POST', '/v1/community', { body: { ...COMMUNITY_BODY, org } })).res.status).toBe(201);
  });

  it('writes an audit row without personal data', async () => {
    const { subscriptionId } = await signup();
    const rows = await env.DB.prepare('SELECT * FROM audit WHERE subscription_id = ?').bind(subscriptionId).all<Record<string, unknown>>();
    expect(rows.results).toHaveLength(1);
    expect(rows.results[0]).toMatchObject({ action: 'community.signup', detail: 'plan=community provider=community', at: S0 });
  });

  describe('revenue attestation', () => {
    it.each([
      ['false', false],
      ['missing', undefined],
      ['string "true"', 'true'],
      ['number 1', 1],
      ['null', null],
    ])('is required: %s -> 400 and nothing is stored', async (_n, value) => {
      const before = await countRows('customers');
      const body: Record<string, unknown> = { ...COMMUNITY_BODY };
      if (value === undefined) delete body['revenueUnder100k'];
      else body['revenueUnder100k'] = value;
      const { res, body: out } = await call('POST', '/v1/community', { body });
      expect(res.status).toBe(400);
      expect(out['error']).toBe('revenue_attestation_required');
      expect(await countRows('customers')).toBe(before);
    });
  });

  describe('field validation', () => {
    it.each([
      ['missing email', { email: undefined }, 'invalid_email'],
      ['numeric email', { email: 5 }, 'invalid_email'],
      ['no at sign', { email: 'dev.acme.example' }, 'invalid_email'],
      ['no domain dot', { email: 'dev@acme' }, 'invalid_email'],
      ['two at signs', { email: 'a@b@c.example' }, 'invalid_email'],
      ['space inside', { email: 'a b@c.example' }, 'invalid_email'],
      ['empty label', { email: 'a@b..example' }, 'invalid_email'],
      ['254+ chars', { email: `${'a'.repeat(250)}@b.example` }, 'invalid_email'],
      ['missing org', { org: undefined }, 'invalid_org'],
      ['blank org', { org: '   ' }, 'invalid_org'],
      ['numeric org', { org: 7 }, 'invalid_org'],
      ['org with control char', { org: 'Acme\u0000Corp' }, 'invalid_org'],
      ['org with newline', { org: 'Acme\nCorp' }, 'invalid_org'],
      ['org of 65 bytes', { org: 'a'.repeat(65) }, 'invalid_org'],
      ['org of 33 two-byte chars (66 bytes)', { org: 'é'.repeat(33) }, 'invalid_org'],
      ['missing domains', { domains: undefined }, 'invalid_domains'],
      ['domains not an array', { domains: 'app.acme.example' }, 'invalid_domains'],
      ['zero domains', { domains: [] }, 'invalid_domains'],
      ['four domains', { domains: ['a.example', 'b.example', 'c.example', 'd.example'] }, 'invalid_domains'],
      ['uppercase domain', { domains: ['App.Acme.Example'] }, 'invalid_domains'],
      ['domain with scheme', { domains: ['https://acme.example'] }, 'invalid_domains'],
      ['domain with port', { domains: ['acme.example:8080'] }, 'invalid_domains'],
      ['bare wildcard', { domains: ['*'] }, 'invalid_domains'],
      ['duplicate domains', { domains: ['a.example', 'a.example'] }, 'invalid_domains'],
      ['non-string domain', { domains: [42] }, 'invalid_domains'],
    ])('%s -> 400 %s and nothing is stored', async (_name, over, code) => {
      const before = [await countRows('customers'), await countRows('subscriptions'), await countRows('tokens'), await countRows('domains')];
      const body: Record<string, unknown> = { ...COMMUNITY_BODY, ...over };
      for (const k of Object.keys(body)) if (body[k] === undefined) delete body[k];
      const { res, body: out } = await call('POST', '/v1/community', { body });
      expect(res.status).toBe(400);
      expect(out['error']).toBe(code);
      expect(typeof out['message']).toBe('string');
      expect([await countRows('customers'), await countRows('subscriptions'), await countRows('tokens'), await countRows('domains')]).toEqual(before);
    });
  });

  describe('body handling', () => {
    it('rejects invalid JSON, non-objects, empty and non-UTF-8 bodies with 400', async () => {
      for (const raw of ['{not json', '[]', '"str"', 'null', '42', '']) {
        const { res, body } = await call('POST', '/v1/community', { raw });
        expect(res.status, `raw=${JSON.stringify(raw)}`).toBe(400);
        expect(body['error']).toBe('invalid_json');
      }
      const noBody = await call('POST', '/v1/community');
      expect(noBody.res.status).toBe(400);
      const bad = await handleBytes(new Uint8Array([0x7b, 0xff, 0xfe, 0x7d]));
      expect(bad.status).toBe(400);
    });

    it('rejects a body over the size limit with 413, with and without Content-Length', async () => {
      const big = JSON.stringify({ ...COMMUNITY_BODY, org: 'a'.repeat(5000) });
      const streamed = await call('POST', '/v1/community', { raw: big });
      expect(streamed.res.status).toBe(413);
      expect(streamed.body['error']).toBe('body_too_large');
      const declared = await call('POST', '/v1/community', { raw: big, headers: { 'Content-Length': String(big.length) } });
      expect(declared.res.status).toBe(413);
      expect(await countRows('customers', 'org LIKE ?', 'aaaa%')).toBe(0);
    });

    it('accepts a body just under the limit', async () => {
      const pad = 4096 - JSON.stringify({ ...COMMUNITY_BODY, pad: '' }).length;
      const raw = JSON.stringify({ ...COMMUNITY_BODY, pad: 'x'.repeat(pad) });
      expect(raw.length).toBe(4096);
      expect((await call('POST', '/v1/community', { raw })).res.status).toBe(201);
    });

    it('is POST only', async () => {
      const get = await call('GET', '/v1/community');
      expect(get.res.status).toBe(405);
      expect(get.res.headers.get('Allow')).toBe('POST');
      expect(get.body['error']).toBe('method_not_allowed');
    });
  });

  it('uses the injected clock for period_end', async () => {
    const later = Date.UTC(2027, 5, 1, 0, 0, 0);
    const { body } = await call('POST', '/v1/community', { body: COMMUNITY_BODY, now: later });
    expect(body['periodEnd']).toBe(new Date(later + 365 * DAY * 1000).toISOString());
    expect(T0).toBeLessThan(later);
  });
});

function handleBytes(bytes: Uint8Array): Promise<Response> {
  return handle(new Request('https://keys.test/v1/community', { method: 'POST', body: bytes }), cfg(), { now: () => T0 });
}
