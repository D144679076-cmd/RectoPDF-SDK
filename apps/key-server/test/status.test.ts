import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { adminSub, call, DAY, refresh, S0, signup, T0 } from './helpers';

describe('GET /v1/status', () => {
  it('community: plan, period, limits, empty usage and the domains', async () => {
    const { token } = await signup();
    const { res, body } = await call('GET', '/v1/status', { token });
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(body).toEqual({
      plan: 'community',
      status: 'active',
      periodEnd: new Date((S0 + 365 * DAY) * 1000).toISOString(),
      keyDays: 365,
      limits: { seats: 2, domains: 3, servers: 3 },
      usage: { seats: 0, servers: 0 },
      domains: ['*.acme.example', 'app.acme.example'],
      activations: [],
    });
  });

  it('reports seats/servers used and lists activations by id and time only', async () => {
    const { token } = await adminSub();
    const seat = await refresh(token, 'secret-device-name', 'seat', T0);
    await refresh(token, 'srv-1', 'server', T0 + DAY * 1000);
    await refresh(token, 'srv-2', 'server', T0 + DAY * 1000);
    const { body } = await call('GET', '/v1/status', { token, now: T0 + 2 * DAY * 1000 });
    expect(body['usage']).toEqual({ seats: 1, servers: 2 });
    expect(body['activations']).toHaveLength(3);
    expect(body['activations'][0]).toEqual({
      id: seat.body['activationId'],
      kind: 'seat',
      firstSeen: new Date(T0).toISOString(),
      lastSeen: new Date(T0).toISOString(),
    });
    expect(JSON.stringify(body)).not.toContain('secret-device-name');
    expect(JSON.stringify(body)).not.toContain('device_hash');
  });

  it('enterprise: unlimited limits are null and there are no domains', async () => {
    const { token } = await adminSub({ plan: 'enterprise' });
    const { body } = await call('GET', '/v1/status', { token });
    expect(body).toMatchObject({ plan: 'enterprise', keyDays: 35, limits: { seats: null, domains: null, servers: null }, domains: [] });
  });

  it('still works for a lapsed subscription, so the owner can see why refresh fails', async () => {
    const { token, subscriptionId } = await adminSub();
    const expired = await call('GET', '/v1/status', { token, now: T0 + 91 * DAY * 1000 });
    expect(expired.res.status).toBe(200);
    expect(expired.body['status']).toBe('active');
    expect(expired.body['periodEnd']).toBe(new Date((S0 + 90 * DAY) * 1000).toISOString());
    await env.DB.prepare("UPDATE subscriptions SET status = 'canceled' WHERE id = ?").bind(subscriptionId).run();
    expect((await call('GET', '/v1/status', { token })).body['status']).toBe('canceled');
  });

  it('does not leak other subscriptions', async () => {
    const a = await adminSub({ email: 'a@a.example' });
    const b = await adminSub({ email: 'b@b.example' });
    await refresh(b.token, 'b-device');
    expect((await call('GET', '/v1/status', { token: a.token })).body['usage']).toEqual({ seats: 0, servers: 0 });
  });

  it('401 for a revoked, unknown or missing token; 405 for other methods', async () => {
    const { token, subscriptionId } = await adminSub();
    await env.DB.prepare('UPDATE tokens SET revoked_at = ? WHERE subscription_id = ?').bind(S0, subscriptionId).run();
    const revoked = await call('GET', '/v1/status', { token });
    expect(revoked.res.status).toBe(401);
    expect(revoked.body['error']).toBe('token_revoked');
    expect((await call('GET', '/v1/status', { token: 'recto_nope' })).body['error']).toBe('invalid_token');
    expect((await call('GET', '/v1/status')).body['error']).toBe('missing_token');
    const post = await call('POST', '/v1/status', { token, body: {} });
    expect(post.res.status).toBe(405);
    expect(post.res.headers.get('Allow')).toBe('GET');
  });
});
