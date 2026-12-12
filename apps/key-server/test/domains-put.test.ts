import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { adminSub, call, countRows, decodeKey, dumpDb, refresh, S0, signup } from './helpers';
import { FakeDelivery, PRODUCT_ENT, sendEvent } from './webhook-helpers';

function put(token: string | null, body: unknown, over: Record<string, unknown> = {}) {
  return call('PUT', '/v1/domains', { token, body, ...over });
}

async function hosts(subscriptionId: string): Promise<string[]> {
  return (await env.DB.prepare('SELECT host FROM domains WHERE subscription_id = ? ORDER BY host').bind(subscriptionId).all<{ host: string }>()).results.map((r) => r.host);
}

describe('PUT /v1/domains: authentication and routing', () => {
  it('needs a valid, non-revoked bearer token', async () => {
    const { token, subscriptionId } = await adminSub();
    const before = await hosts(subscriptionId);
    expect((await put(null, { domains: ['x.example'] })).body['error']).toBe('missing_token');
    expect((await put('recto_nope', { domains: ['x.example'] })).body['error']).toBe('invalid_token');
    expect((await put(token, { domains: ['x.example'] })).res.status).toBe(200);
    expect((await call('PUT', '/v1/domains', { body: { domains: ['z.example'] }, headers: { Authorization: `Basic ${btoa('a:b')}` } })).res.status).toBe(401);
    await env.DB.prepare('UPDATE tokens SET revoked_at = 1').run();
    const revoked = await put(token, { domains: ['y.example'] });
    expect(revoked.res.status).toBe(401);
    expect(revoked.body['error']).toBe('token_revoked');
    expect(await hosts(subscriptionId)).toEqual(['x.example']);
    expect(before).toEqual(['app.devco.example']);
  });

  it('is PUT only', async () => {
    for (const method of ['GET', 'POST', 'DELETE', 'PATCH']) {
      const { res } = await call(method, '/v1/domains', { token: 'x' });
      expect(res.status, method).toBe(405);
      expect(res.headers.get('Allow')).toBe('PUT');
    }
  });

  it('checks the token before the body (a bad token learns nothing about validation)', async () => {
    const { res, body } = await put('recto_nope', 'not even json', { raw: '{broken' });
    expect(res.status).toBe(401);
    expect(body['error']).toBe('invalid_token');
  });
});

describe('PUT /v1/domains: replacing the list', () => {
  it('dev: replaces the whole list; the next key carries exactly the new domains', async () => {
    const { token, subscriptionId } = await adminSub({ domains: ['old1.example', 'old2.example'] });
    const { res, body } = await put(token, { domains: ['new.example', '*.new.example', 'localhost'] });
    expect(res.status).toBe(200);
    expect(body).toEqual({ domains: ['new.example', '*.new.example', 'localhost'], limits: { seats: 2, domains: 3, servers: 3 } });
    expect(await hosts(subscriptionId)).toEqual(['*.new.example', 'localhost', 'new.example']);
    expect((await call('GET', '/v1/status', { token })).body['domains']).toEqual(['*.new.example', 'localhost', 'new.example']);
    expect(decodeKey((await refresh(token, 'ci')).body['key']).domains).toEqual(['*.new.example', 'localhost', 'new.example']);
  });

  it('community has the same limit of 3', async () => {
    const { token, subscriptionId } = await signup();
    expect((await put(token, { domains: ['a.example', 'b.example', 'c.example'] })).res.status).toBe(200);
    expect(await hosts(subscriptionId)).toEqual(['a.example', 'b.example', 'c.example']);
    const four = await put(token, { domains: ['a.example', 'b.example', 'c.example', 'd.example'] });
    expect(four.res.status).toBe(400);
    expect(four.body['error']).toBe('invalid_domains');
    expect(await hosts(subscriptionId)).toEqual(['a.example', 'b.example', 'c.example']);
  });

  it('writes an audit row with the count only', async () => {
    const { token, subscriptionId } = await adminSub();
    await put(token, { domains: ['a.example', 'b.example'] });
    expect(await env.DB.prepare("SELECT at, subscription_id, action, detail FROM audit WHERE action = 'domains.replace'").first()).toEqual({
      at: S0,
      subscription_id: subscriptionId,
      action: 'domains.replace',
      detail: 'count=2',
    });
  });

  it('only changes the caller\'s own subscription', async () => {
    const a = await adminSub();
    const b = await adminSub({ email: 'b@devco.example', org: 'B Co', domains: ['b.example'] });
    await put(a.token, { domains: ['a-new.example'] });
    expect(await hosts(b.subscriptionId)).toEqual(['b.example']);
  });

  it('is allowed on a lapsed subscription (nothing is issued while it is lapsed)', async () => {
    const { token, subscriptionId } = await adminSub();
    await env.DB.prepare("UPDATE subscriptions SET status = 'canceled' WHERE id = ?").bind(subscriptionId).run();
    expect((await put(token, { domains: ['later.example'] })).res.status).toBe(200);
    expect((await refresh(token, 'd')).res.status).toBe(403);
  });

  it('re-sending the same list is idempotent', async () => {
    const { token, subscriptionId } = await adminSub();
    await put(token, { domains: ['a.example'] });
    await put(token, { domains: ['a.example'] });
    expect(await hosts(subscriptionId)).toEqual(['a.example']);
  });
});

describe('PUT /v1/domains: validation (nothing changes on failure)', () => {
  const cases: Array<[string, unknown, string]> = [
    ['missing domains', {}, 'invalid_domains'],
    ['domains not an array', { domains: 'a.example' }, 'invalid_domains'],
    ['an empty list', { domains: [] }, 'invalid_domains'],
    ['4 domains', { domains: ['a.example', 'b.example', 'c.example', 'd.example'] }, 'invalid_domains'],
    ['a non-string entry', { domains: ['a.example', 5] }, 'invalid_domains'],
    ['an uppercase domain (not normalised)', { domains: ['A.example'] }, 'invalid_domains'],
    ['a scheme', { domains: ['https://a.example'] }, 'invalid_domains'],
    ['a port', { domains: ['a.example:8080'] }, 'invalid_domains'],
    ['a path', { domains: ['a.example/x'] }, 'invalid_domains'],
    ['a wildcard in the middle', { domains: ['a.*.example'] }, 'invalid_domains'],
    ['a bare wildcard', { domains: ['*.'] }, 'invalid_domains'],
    ['a duplicate', { domains: ['a.example', 'a.example'] }, 'invalid_domains'],
    ['a label over 63 bytes', { domains: [`${'x'.repeat(64)}.example`] }, 'invalid_domains'],
    ['a leading hyphen', { domains: ['-a.example'] }, 'invalid_domains'],
  ];
  it.each(cases)('%s -> 400 %s', async (_n, body, code) => {
    const { token, subscriptionId } = await adminSub();
    const before = await dumpDb();
    const { res, body: out } = await put(token, body);
    expect(res.status).toBe(400);
    expect(out['error']).toBe(code);
    expect(await hosts(subscriptionId)).toEqual(['app.devco.example']);
    expect(await dumpDb()).toBe(before);
  });

  it('invalid JSON is 400 and an oversized body is 413', async () => {
    const { token } = await adminSub();
    expect((await put(token, undefined, { raw: '{oops' })).res.status).toBe(400);
    expect((await put(token, undefined, { raw: JSON.stringify({ domains: ['a.example'], pad: 'x'.repeat(5000) }) })).res.status).toBe(413);
    expect((await call('PUT', '/v1/domains', { token })).res.status).toBe(400); // no body at all
  });
});

describe('PUT /v1/domains: enterprise', () => {
  it('is rejected with domains_not_allowed whatever the body says; enterprise keys stay unrestricted', async () => {
    const { token, subscriptionId } = await adminSub({ plan: 'enterprise' });
    for (const body of [{ domains: ['a.example'] }, { domains: [] }, {}, 'junk']) {
      const { res, body: out } = await put(token, body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(out['error']).toBe('domains_not_allowed');
    }
    expect(await countRows('domains', 'subscription_id = ?', subscriptionId)).toBe(0);
    expect(decodeKey((await refresh(token, 'd')).body['key']).domains).toEqual([]);
  });
});

describe('webhook-created dev subscriptions must set their domains before they get a key', () => {
  async function devToken(): Promise<{ token: string; subscriptionId: string }> {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { delivery });
    const sub = (await env.DB.prepare('SELECT id FROM subscriptions').first<{ id: string }>())!;
    return { token: delivery.sent[0]!.token, subscriptionId: sub.id };
  }

  it('refresh is refused with 409 domains_required (no key, no slot consumed) until PUT /v1/domains', async () => {
    const { token, subscriptionId } = await devToken();
    const refused = await refresh(token, 'ci');
    expect(refused.res.status).toBe(409);
    expect(refused.body['error']).toBe('domains_required');
    expect(refused.body).not.toHaveProperty('key');
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(0);

    expect((await put(token, { domains: ['app.acme.example'] })).res.status).toBe(200);
    const ok = await refresh(token, 'ci');
    expect(ok.res.status).toBe(200);
    const key = decodeKey(ok.body['key']);
    expect(key.domains).toEqual(['app.acme.example']);
    expect(key.licensee).toBe('Acme Corp');
  });

  it('an unrestricted dev key can never be minted, even if the domain list is emptied afterwards', async () => {
    const { token, subscriptionId } = await adminSub();
    await env.DB.prepare('DELETE FROM domains WHERE subscription_id = ?').bind(subscriptionId).run();
    const refused = await refresh(token, 'ci');
    expect(refused.res.status).toBe(409);
    expect(refused.body['error']).toBe('domains_required');
  });

  it('enterprise webhook customers need no domains', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { data: { product_id: PRODUCT_ENT }, delivery });
    expect((await refresh(delivery.sent[0]!.token, 'ci')).res.status).toBe(200);
  });
});
