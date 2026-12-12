import { env } from 'cloudflare:test';
import { describe, expect, it, vi } from 'vitest';
import { ADMIN, adminSub, call, cfg, countRows, DAY, decodeKey, dumpDb, refresh, S0, signup } from './helpers';
import { FakeDelivery, sendEvent } from './webhook-helpers';

function rotate(id: string, token: string | null = ADMIN, over: Record<string, unknown> = {}) {
  return call('POST', `/admin/subscriptions/${id}/token`, { token, ...over });
}

async function liveTokens(subscriptionId: string): Promise<number> {
  return countRows('tokens', 'subscription_id = ? AND revoked_at IS NULL', subscriptionId);
}

describe('POST /admin/subscriptions/:id/token: authorisation', () => {
  it.each([
    ['no Authorization header', null],
    ['a wrong token', 'wrong-admin-token-0123456789abcdef'],
    ['the right token with one character appended', `${ADMIN}x`],
    ['the right token truncated', ADMIN.slice(0, -1)],
  ])('%s -> 401 and nothing changes', async (_n, token) => {
    const { token: customerToken, subscriptionId } = await adminSub();
    const before = await dumpDb();
    const { res, body } = await rotate(subscriptionId, token);
    expect(res.status).toBe(401);
    expect(body['error']).toBe('unauthorized');
    expect(await dumpDb()).toBe(before);
    expect((await refresh(customerToken, 'd1')).res.status).toBe(200); // the old token still works
  });

  it('a customer token (even of the same subscription) is not an admin token', async () => {
    const { token, subscriptionId } = await adminSub();
    expect((await rotate(subscriptionId, token)).res.status).toBe(401);
  });

  it('fails closed (500 misconfigured) when ADMIN_TOKEN is unset or short, before looking at the subscription', async () => {
    const { subscriptionId } = await adminSub();
    for (const secret of [undefined, '', 'short']) {
      const { res, body } = await rotate(subscriptionId, 'anything-at-all-123', { env: cfg({ ADMIN_TOKEN: secret }) });
      expect(res.status, String(secret)).toBe(500);
      expect(body['error']).toBe('misconfigured');
    }
    expect(await liveTokens(subscriptionId)).toBe(1);
  });

  it('is POST only', async () => {
    const { subscriptionId } = await adminSub();
    for (const method of ['GET', 'PUT', 'DELETE']) {
      const { res } = await call(method, `/admin/subscriptions/${subscriptionId}/token`, { token: ADMIN });
      expect(res.status, method).toBe(405);
      expect(res.headers.get('Allow')).toBe('POST');
    }
  });

  it('the paths without the /token suffix stay unrouted', async () => {
    const { subscriptionId } = await adminSub();
    expect((await call('POST', `/admin/subscriptions/${subscriptionId}`, { token: ADMIN })).res.status).toBe(404);
    expect((await call('POST', `/admin/subscriptions/${subscriptionId}/token/x`, { token: ADMIN })).res.status).toBe(404);
  });
});

describe('POST /admin/subscriptions/:id/token: rotation', () => {
  it('revokes the old token and returns a working new one', async () => {
    const { token: oldToken, subscriptionId } = await adminSub();
    const { res, body } = await rotate(subscriptionId);
    expect(res.status).toBe(200);
    expect(body['token']).toMatch(/^recto_[A-Za-z0-9_-]{43}$/);
    expect(body).toMatchObject({ subscriptionId, revokedTokens: 1 });
    expect(res.headers.get('Cache-Control')).toBe('no-store');

    const old = await call('GET', '/v1/status', { token: oldToken });
    expect(old.res.status).toBe(401);
    expect(old.body['error']).toBe('token_revoked');
    expect((await refresh(oldToken, 'd1')).body['error']).toBe('token_revoked');
    expect((await call('GET', '/v1/status', { token: body['token'] })).res.status).toBe(200);
    expect((await refresh(body['token'], 'd1')).res.status).toBe(200);
    expect(await liveTokens(subscriptionId)).toBe(1);
  });

  it('keeps exactly one live token however often it is called, and revokes every older live token', async () => {
    const { subscriptionId } = await adminSub();
    // a second live token (not creatable through the API; inserted directly)
    await env.DB.prepare("INSERT INTO tokens (token_hash, subscription_id, created_at) VALUES (?, ?, ?)").bind('a'.repeat(64), subscriptionId, S0).run();
    expect(await liveTokens(subscriptionId)).toBe(2);
    const first = await rotate(subscriptionId);
    expect(first.body['revokedTokens']).toBe(2);
    const second = await rotate(subscriptionId);
    expect(second.body['revokedTokens']).toBe(1);
    expect(await liveTokens(subscriptionId)).toBe(1);
    expect(await countRows('tokens', 'subscription_id = ?', subscriptionId)).toBe(4);
    expect((await call('GET', '/v1/status', { token: first.body['token'] })).res.status).toBe(401);
    expect((await call('GET', '/v1/status', { token: second.body['token'] })).res.status).toBe(200);
  });

  it('only touches the named subscription', async () => {
    const a = await adminSub();
    const b = await adminSub({ email: 'other@devco.example', org: 'Other Co' });
    await rotate(a.subscriptionId);
    expect(await liveTokens(b.subscriptionId)).toBe(1);
    expect((await call('GET', '/v1/status', { token: b.token })).res.status).toBe(200);
  });

  it('stores only the hash, audits the action without the token, and logs nothing', async () => {
    const spies = (['log', 'warn', 'error'] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => undefined));
    const { subscriptionId } = await adminSub();
    const { body } = await rotate(subscriptionId);
    expect(await dumpDb()).not.toContain(body['token']);
    expect(await env.DB.prepare("SELECT at, subscription_id, action, detail FROM audit WHERE action = 'admin.token.rotate'").first()).toEqual({
      at: S0,
      subscription_id: subscriptionId,
      action: 'admin.token.rotate',
      detail: '',
    });
    for (const s of spies) expect(JSON.stringify(s.mock.calls)).not.toContain(body['token']);
    vi.restoreAllMocks();
  });

  it('needs no body, and ignores a garbage one', async () => {
    const { subscriptionId } = await adminSub();
    expect((await rotate(subscriptionId, ADMIN, { raw: '{not json' })).res.status).toBe(200);
    expect((await rotate(subscriptionId)).res.status).toBe(200);
  });

  it('works on any subscription: community, enterprise, and a lapsed one (the owner can read why)', async () => {
    const community = await signup();
    expect((await rotate(community.subscriptionId)).res.status).toBe(200);
    const ent = await adminSub({ plan: 'enterprise' });
    expect((await rotate(ent.subscriptionId)).res.status).toBe(200);
    await env.DB.prepare("UPDATE subscriptions SET status = 'canceled' WHERE id = ?").bind(ent.subscriptionId).run();
    const again = await rotate(ent.subscriptionId);
    const status = await call('GET', '/v1/status', { token: again.body['token'] });
    expect(status.res.status).toBe(200);
    expect(status.body['status']).toBe('canceled');
    expect((await refresh(again.body['token'], 'd')).res.status).toBe(403);
  });

  it.each([
    ['an unknown id', '11111111-1111-4111-8111-111111111111'],
    ['a malformed id', 'not-a-uuid'],
    ['an injection attempt', "x' OR '1'='1"],
    ['an upper-case uuid', '11111111-1111-4111-8111-11111111111A'],
  ])('%s -> 404 subscription_not_found and nothing is written', async (_n, id) => {
    const before = await dumpDb();
    const { res, body } = await rotate(encodeURIComponent(id));
    expect(res.status).toBe(404);
    expect(body['error']).toBe('subscription_not_found');
    expect(await dumpDb()).toBe(before);
  });

  it('is the manual hand-over for a webhook-created customer when no email provider exists', async () => {
    const { res } = await sendEvent('subscription.active', { data: { product_id: 'test-product-ent-0002' } }); // default delivery: pending
    expect(res.status).toBe(200);
    const sub = (await env.DB.prepare('SELECT id FROM subscriptions').first<{ id: string }>())!;
    expect(await env.DB.prepare("SELECT action FROM audit WHERE action LIKE 'delivery.%'").first()).toEqual({ action: 'delivery.pending' });
    const { body } = await rotate(sub.id);
    const key = await refresh(body['token'], 'ci');
    expect(key.res.status).toBe(200);
    expect(decodeKey(key.body['key']).licensee).toBe('Acme Corp');
    expect(Number(decodeKey(key.body['key']).expiry)).toBe(S0 + 30 * DAY); // min(35 days, period_end 30 days)
  });

  it('revokes the token that the delivery service received', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { data: { product_id: 'test-product-ent-0002' }, delivery });
    const sub = (await env.DB.prepare('SELECT id FROM subscriptions').first<{ id: string }>())!;
    const sent = delivery.sent[0]!.token;
    expect((await refresh(sent, 'd1')).res.status).toBe(200);
    await rotate(sub.id);
    expect((await refresh(sent, 'd1')).body['error']).toBe('token_revoked');
  });

  // The query documented in README.md ("Which customers still wait for their token?") must keep working.
  const PENDING_QUERY = `SELECT a.subscription_id AS id, c.email AS email, a.action AS action
      FROM audit a
      JOIN subscriptions s ON s.id = a.subscription_id
      JOIN customers c ON c.id = s.customer_id
     WHERE a.action IN ('delivery.pending', 'delivery.failed')
       AND NOT EXISTS (SELECT 1 FROM audit r WHERE r.subscription_id = a.subscription_id AND r.action = 'admin.token.rotate' AND r.at >= a.at)`;

  it('the README query lists customers waiting for a hand-over until the token has been rotated', async () => {
    await sendEvent('subscription.active', { data: { product_id: 'test-product-ent-0002' } }); // default delivery: pending
    const sub = (await env.DB.prepare('SELECT id FROM subscriptions').first<{ id: string }>())!;
    expect((await env.DB.prepare(PENDING_QUERY).all()).results).toEqual([{ id: sub.id, email: 'buyer@acme.example', action: 'delivery.pending' }]);
    await rotate(sub.id);
    expect((await env.DB.prepare(PENDING_QUERY).all()).results).toEqual([]);
  });
});
