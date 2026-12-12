/** End to end: what a webhook does to the keys a customer can get from POST /v1/refresh. */
import { env } from 'cloudflare:test';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { call, DAY, decodeKey, refresh, S0, T0, verifyKey } from './helpers';
import type { Json } from './helpers';
import { FakeDelivery, PRODUCT_ENT, sendEvent } from './webhook-helpers';
import type { PolarOptions, SendOptions } from './webhook-helpers';

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

const MIN = 60_000;
const iso = (ms: number) => new Date(ms).toISOString();

/** Activate an enterprise subscription (no domains needed) whose paid period ends `days` from T0. Returns its token. */
async function activate(days = 30, o: PolarOptions & SendOptions = {}): Promise<string> {
  const delivery = new FakeDelivery();
  await sendEvent('subscription.active', { ...o, data: { product_id: PRODUCT_ENT, current_period_end: iso(T0 + days * DAY * 1000), ...o.data }, delivery });
  return delivery.sent[0]!.token;
}

const event = (type: string, data: Json, at: number) => sendEvent(type, { at, data: { product_id: PRODUCT_ENT, ...data }, delivery: new FakeDelivery() });

describe('refresh after a webhook', () => {
  it('works right after activation: licensee, expiry = min(35 days, paid period), valid signature, enterprise key has no domains', async () => {
    const token = await activate(60);
    const { res, body } = await refresh(token, 'ci-1');
    expect(res.status).toBe(200);
    const k = decodeKey(body['key']);
    expect(k.licensee).toBe('Acme Corp');
    expect(k.domains).toEqual([]);
    expect(k.tier).toBe(2);
    expect(k.expiry).toBe(BigInt(S0 + 35 * DAY));
    expect(await verifyKey(body['key'])).toBe(true);
    const short = await activate(10, { data: { id: 'short-sub', customer_id: 'c2' }, customer: { id: 'c2', billing_name: 'Short Co' } });
    expect(decodeKey((await refresh(short, 'ci-2')).body['key']).expiry).toBe(BigInt(S0 + 10 * DAY));
  });

  it('works for dev once domains are set, with the webhook licensee truncated to 64 bytes', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { customer: { billing_name: 'Công ty TNHH Phần mềm Nguyễn Văn A và Cộng sự Việt Nam' }, delivery });
    const token = delivery.sent[0]!.token;
    await call('PUT', '/v1/domains', { token, body: { domains: ['app.acme.example'] } });
    const k = decodeKey((await refresh(token, 'ci')).body['key']);
    expect(k.licensee).toBe('Công ty TNHH Phần mềm Nguyễn Văn A và Cộng sự Việ');
    expect(new TextEncoder().encode(k.licensee).length).toBeLessThanOrEqual(64);
    expect(k.domains).toEqual(['app.acme.example']);
  });

  it('is refused immediately after subscription.revoked, and a status call explains why', async () => {
    const token = await activate();
    expect((await refresh(token, 'ci')).res.status).toBe(200);
    await event('subscription.revoked', { status: 'canceled', ended_at: iso(T0 + MIN) }, T0 + MIN);
    const refused = await refresh(token, 'ci');
    expect(refused.res.status).toBe(403);
    expect(refused.body['error']).toBe('subscription_inactive');
    const status = await call('GET', '/v1/status', { token });
    expect(status.body).toMatchObject({ status: 'canceled', periodEnd: iso((S0 + 30 * DAY) * 1000) });
  });

  it('canceled at period end: keys keep coming until period_end (capped to it), then it is refused', async () => {
    const token = await activate(10);
    await event('subscription.canceled', { cancel_at_period_end: true, current_period_end: iso(T0 + 10 * DAY * 1000), ends_at: iso(T0 + 10 * DAY * 1000) }, T0 + MIN);
    const dayNine = await refresh(token, 'ci', 'seat', T0 + 9 * DAY * 1000);
    expect(dayNine.res.status).toBe(200);
    expect(decodeKey(dayNine.body['key']).expiry).toBe(BigInt(S0 + 10 * DAY)); // never beyond what was paid
    const justBefore = await refresh(token, 'ci', 'seat', T0 + 10 * DAY * 1000 - 1000);
    expect(justBefore.res.status).toBe(200);
    const atEnd = await refresh(token, 'ci', 'seat', T0 + 10 * DAY * 1000);
    expect(atEnd.res.status).toBe(403);
    expect(atEnd.body['error']).toBe('subscription_expired');
    // the revoke event that Polar sends at the end changes nothing more
    await event('subscription.revoked', { status: 'canceled', ended_at: iso(T0 + 10 * DAY * 1000) }, T0 + 10 * DAY * 1000);
    expect((await refresh(token, 'ci', 'seat', T0 + 10 * DAY * 1000 + 1000)).body['error']).toBe('subscription_inactive');
  });

  it('uncancel keeps the subscription going', async () => {
    const token = await activate(10);
    await event('subscription.canceled', { cancel_at_period_end: true, current_period_end: iso(T0 + 10 * DAY * 1000) }, T0 + MIN);
    await event('subscription.uncanceled', { cancel_at_period_end: false, current_period_end: iso(T0 + 10 * DAY * 1000) }, T0 + 2 * MIN);
    await event('subscription.cycled', { current_period_end: iso(T0 + 40 * DAY * 1000) }, T0 + 10 * DAY * 1000);
    expect((await refresh(token, 'ci', 'seat', T0 + 11 * DAY * 1000)).res.status).toBe(200);
  });

  it('past_due: keys keep coming until the old period end, the failed renewal buys no extra time, and recovery restores it', async () => {
    const token = await activate(10);
    await event('subscription.past_due', { status: 'past_due', current_period_end: iso(T0 + 40 * DAY * 1000) }, T0 + 10 * DAY * 1000);
    expect((await refresh(token, 'ci', 'seat', T0 + 9 * DAY * 1000)).res.status).toBe(200);
    const lapsed = await refresh(token, 'ci', 'seat', T0 + 10 * DAY * 1000 + 1000);
    expect(lapsed.res.status).toBe(403);
    expect(lapsed.body['error']).toBe('subscription_expired');
    await event('subscription.active', { current_period_end: iso(T0 + 40 * DAY * 1000) }, T0 + 10 * DAY * 1000 + 2000);
    expect((await refresh(token, 'ci', 'seat', T0 + 10 * DAY * 1000 + 3000)).res.status).toBe(200);
  });

  it('paused: refused at once, allowed again after resume', async () => {
    const token = await activate();
    await event('subscription.paused', { status: 'paused' }, T0 + MIN);
    expect((await refresh(token, 'ci')).body['error']).toBe('subscription_inactive');
    await event('subscription.resumed', {}, T0 + 2 * MIN);
    expect((await refresh(token, 'ci')).res.status).toBe(200);
  });

  it('a late stale revoke cannot take keys away from a subscription that is active at the provider', async () => {
    const token = await activate();
    await event('subscription.revoked', { status: 'canceled', ended_at: iso(T0 - MIN) }, T0 - MIN); // older than the activation
    expect((await refresh(token, 'ci')).res.status).toBe(200);
  });

  it('seat limits still apply to webhook-created dev subscriptions (2 seats)', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { delivery });
    const token = delivery.sent[0]!.token;
    await call('PUT', '/v1/domains', { token, body: { domains: ['a.example'] } });
    expect((await refresh(token, 'd1')).res.status).toBe(200);
    expect((await refresh(token, 'd2')).res.status).toBe(200);
    const third = await refresh(token, 'd3');
    expect(third.res.status).toBe(409);
    expect(third.body['error']).toBe('seat_limit_reached');
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM activations WHERE kind = 'seat'").first()).toEqual({ n: 2 });
  });
});
