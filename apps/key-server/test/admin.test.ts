import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { ADMIN, adminSub, call, cfg, countRows, DAY, decodeKey, dumpDb, refresh, S0, signup, T0 } from './helpers';
import { sha256Hex } from '../src/crypto';

const BASE = {
  plan: 'dev',
  email: 'ops@devco.example',
  org: 'Dev Co',
  domains: ['app.devco.example'],
  periodEnd: new Date(T0 + 30 * DAY * 1000).toISOString(),
};

function create(body: unknown, token: string | null = ADMIN, now = T0) {
  return call('POST', '/admin/subscriptions', { body, token, now });
}

describe('POST /admin/subscriptions: authorisation', () => {
  it.each([
    ['no Authorization header', null],
    ['wrong token', 'wrong-admin-token-0123456789abcdef'],
    ['the right token with one character appended', `${ADMIN}x`],
    ['the right token truncated', ADMIN.slice(0, -1)],
    ['empty bearer', ''],
  ])('%s -> 401 and nothing is created', async (_name, token) => {
    const before = await countRows('subscriptions');
    const { res, body } = await create(BASE, token);
    expect(res.status).toBe(401);
    expect(body['error']).toBe('unauthorized');
    expect(res.headers.get('WWW-Authenticate')).toBe('Bearer');
    expect(await countRows('subscriptions')).toBe(before);
    expect(await countRows('customers', 'email = ?', BASE.email)).toBe(0);
  });

  it('a non-bearer scheme is 401', async () => {
    const { res } = await call('POST', '/admin/subscriptions', { body: BASE, headers: { Authorization: `Basic ${btoa(`x:${ADMIN}`)}` } });
    expect(res.status).toBe(401);
  });

  it('a customer token is not an admin token', async () => {
    const { token } = await signup();
    expect((await create(BASE, token)).res.status).toBe(401);
  });

  it('the admin token is not accepted on customer endpoints', async () => {
    expect((await call('GET', '/v1/status', { token: ADMIN })).res.status).toBe(401);
  });

  it('fails closed (500 misconfigured) when ADMIN_TOKEN is unset, empty or short', async () => {
    for (const secret of [undefined, '', 'short']) {
      const { res, body } = await call('POST', '/admin/subscriptions', { body: BASE, token: secret || 'anything-at-all-123', env: cfg({ ADMIN_TOKEN: secret }) });
      expect(res.status, `secret=${String(secret)}`).toBe(500);
      expect(body['error']).toBe('misconfigured');
    }
    expect(await countRows('customers', 'email = ?', BASE.email)).toBe(0);
  });

  it('checks the token before reading the body', async () => {
    const { res } = await call('POST', '/admin/subscriptions', { raw: '{not json', token: 'wrong-admin-token-0123456789abcdef' });
    expect(res.status).toBe(401);
  });

  it('is POST only', async () => {
    const { res } = await call('GET', '/admin/subscriptions', { token: ADMIN });
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });
});

describe('POST /admin/subscriptions: creating subscriptions', () => {
  it('creates a dev subscription + new customer and returns a working token', async () => {
    const { res, body } = await create({ ...BASE, providerRef: 'INV-2026-001' });
    expect(res.status).toBe(201);
    expect(body['token']).toMatch(/^recto_[A-Za-z0-9_-]{43}$/);
    expect(body).toMatchObject({
      plan: 'dev',
      periodEnd: new Date((S0 + 30 * DAY) * 1000).toISOString(),
      domains: ['app.devco.example'],
      limits: { seats: 2, domains: 3, servers: 3 },
    });

    const sub = await env.DB.prepare('SELECT * FROM subscriptions WHERE id = ?').bind(body['subscriptionId']).first();
    expect(sub).toMatchObject({ customer_id: body['customerId'], plan: 'dev', status: 'active', provider: 'manual', provider_ref: 'INV-2026-001', period_end: S0 + 30 * DAY });
    const cust = await env.DB.prepare('SELECT * FROM customers WHERE id = ?').bind(body['customerId']).first();
    expect(cust).toMatchObject({ email: 'ops@devco.example', org: 'Dev Co', revenue_attested: 0 });
    const tok = await env.DB.prepare('SELECT token_hash FROM tokens WHERE subscription_id = ?').bind(body['subscriptionId']).first();
    expect(tok).toEqual({ token_hash: await sha256Hex(body['token']) });
    expect(await dumpDb()).not.toContain(body['token']);

    const key = await refresh(body['token'], 'ci');
    expect(key.res.status).toBe(200);
    expect(decodeKey(key.body['key']).licensee).toBe('Dev Co');
    expect(decodeKey(key.body['key']).domains).toEqual(['app.devco.example']);
  });

  it('creates an enterprise subscription with no domains (absent or empty list)', async () => {
    for (const domains of [undefined, []]) {
      const { res, body } = await create({ plan: 'enterprise', email: 'cio@big.example', org: 'Big', periodEnd: BASE.periodEnd, domains });
      expect(res.status).toBe(201);
      expect(body).toMatchObject({ plan: 'enterprise', domains: [], limits: { seats: null, domains: null, servers: null } });
      expect(await countRows('domains', 'subscription_id = ?', body['subscriptionId'])).toBe(0);
    }
  });

  it('rejects domains for enterprise: its keys carry no domain list', async () => {
    const { res, body } = await create({ plan: 'enterprise', email: 'cio@big.example', org: 'Big', periodEnd: BASE.periodEnd, domains: ['a.example'] });
    expect(res.status).toBe(400);
    expect(body['error']).toBe('domains_not_allowed');
  });

  it('attaches a new subscription to an existing customer without creating another customer', async () => {
    const first = await adminSub({ email: 'upgrade@co.example', org: 'Upgrade Co' });
    const customers = await countRows('customers');
    const { res, body } = await create({ plan: 'enterprise', customerId: first.body['customerId'], periodEnd: BASE.periodEnd });
    expect(res.status).toBe(201);
    expect(body['customerId']).toBe(first.body['customerId']);
    expect(body['subscriptionId']).not.toBe(first.subscriptionId);
    expect(await countRows('customers')).toBe(customers);
    // The key's licensee is the existing customer's org.
    expect(decodeKey((await refresh(body['token'], 'd1')).body['key']).licensee).toBe('Upgrade Co');
  });

  it('the new token and the old one are independent', async () => {
    const first = await adminSub();
    const second = await adminSub({ customerId: first.body['customerId'], email: undefined, org: undefined });
    expect(first.token).not.toBe(second.token);
    await refresh(first.token, 'a');
    await refresh(first.token, 'b');
    expect((await refresh(second.token, 'a')).res.status).toBe(200); // separate subscription, own slots
  });

  it('writes an audit row without personal data', async () => {
    const { subscriptionId } = await adminSub({ providerRef: 'INV-77' });
    const rows = await env.DB.prepare('SELECT at, action, detail FROM audit WHERE subscription_id = ?').bind(subscriptionId).all();
    expect(rows.results).toEqual([{ at: S0, action: 'admin.subscription.create', detail: 'plan=dev provider=manual' }]);
  });
});

describe('POST /admin/subscriptions: validation (400/404, nothing stored)', () => {
  const cases: Array<[string, Record<string, unknown>, number, string]> = [
    ['community plan', { plan: 'community' }, 400, 'invalid_plan'],
    ['unknown plan', { plan: 'gold' }, 400, 'invalid_plan'],
    ['missing plan', { plan: undefined }, 400, 'invalid_plan'],
    ['dev without domains', { domains: undefined }, 400, 'invalid_domains'],
    ['dev with empty domains', { domains: [] }, 400, 'invalid_domains'],
    ['dev with 4 domains', { domains: ['a.example', 'b.example', 'c.example', 'd.example'] }, 400, 'invalid_domains'],
    ['dev with an uppercase domain', { domains: ['A.example'] }, 400, 'invalid_domains'],
    ['bad email', { email: 'nope' }, 400, 'invalid_email'],
    ['bad org', { org: '' }, 400, 'invalid_org'],
    ['org over 64 bytes', { org: 'x'.repeat(65) }, 400, 'invalid_org'],
    ['missing periodEnd', { periodEnd: undefined }, 400, 'invalid_period_end'],
    ['periodEnd not a string', { periodEnd: 1_900_000_000 }, 400, 'invalid_period_end'],
    ['periodEnd garbage', { periodEnd: 'next year' }, 400, 'invalid_period_end'],
    ['periodEnd in the past', { periodEnd: new Date(T0 - 1000).toISOString() }, 400, 'invalid_period_end'],
    ['periodEnd exactly now', { periodEnd: new Date(T0).toISOString() }, 400, 'invalid_period_end'],
    ['periodEnd over 10 years away', { periodEnd: new Date(T0 + 4000 * DAY * 1000).toISOString() }, 400, 'invalid_period_end'],
    ['empty providerRef', { providerRef: '' }, 400, 'invalid_provider_ref'],
    ['numeric providerRef', { providerRef: 5 }, 400, 'invalid_provider_ref'],
    ['providerRef over 128 chars', { providerRef: 'x'.repeat(129) }, 400, 'invalid_provider_ref'],
    ['unknown customerId', { customerId: '11111111-1111-4111-8111-111111111111', email: undefined, org: undefined }, 404, 'customer_not_found'],
    ['customerId not a uuid', { customerId: "x' OR '1'='1", email: undefined, org: undefined }, 404, 'customer_not_found'],
    ['customerId not a string', { customerId: 5, email: undefined, org: undefined }, 404, 'customer_not_found'],
  ];
  it.each(cases)('%s', async (_name, over, status, code) => {
    const before = [await countRows('customers'), await countRows('subscriptions'), await countRows('tokens'), await countRows('domains')];
    const body: Record<string, unknown> = { ...BASE, ...over };
    for (const k of Object.keys(body)) if (body[k] === undefined) delete body[k];
    const { res, body: out } = await create(body);
    expect(res.status).toBe(status);
    expect(out['error']).toBe(code);
    expect([await countRows('customers'), await countRows('subscriptions'), await countRows('tokens'), await countRows('domains')]).toEqual(before);
  });

  it('accepts a periodEnd just under 10 years and an ISO date without time', async () => {
    expect((await create({ ...BASE, periodEnd: new Date(T0 + 3650 * DAY * 1000).toISOString() })).res.status).toBe(201);
    expect((await create({ ...BASE, periodEnd: '2027-03-01' })).res.status).toBe(201);
  });

  it('rejects invalid JSON with 400 and an oversized body with 413', async () => {
    expect((await call('POST', '/admin/subscriptions', { raw: '{oops', token: ADMIN })).res.status).toBe(400);
    expect((await call('POST', '/admin/subscriptions', { raw: JSON.stringify({ ...BASE, org: 'x'.repeat(5000) }), token: ADMIN })).res.status).toBe(413);
  });
});
