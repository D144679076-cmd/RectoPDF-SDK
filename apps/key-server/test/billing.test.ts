import { env } from 'cloudflare:test';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decide } from '../src/billing';
import type { ExistingSubscription } from '../src/billing';
import type { BillingEvent } from '../src/providers/types';
import { call, countRows, DAY, dumpDb, S0, T0 } from './helpers';
import type { Json } from './helpers';
import { CUSTOMER_REF, FakeDelivery, PRODUCT_DEV, PRODUCT_ENT, sendEvent, SUB_REF } from './webhook-helpers';
import type { PolarOptions, SendOptions } from './webhook-helpers';

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

const MIN = 60_000;
type Opts = PolarOptions & SendOptions;

async function sub(): Promise<Json> {
  return (await env.DB.prepare('SELECT * FROM subscriptions WHERE provider_ref = ?').bind(SUB_REF).first<Json>())!;
}

/** Send one event; the default delivery is a fake so tokens can be read back. */
function send(type: string, o: Opts = {}) {
  return sendEvent(type, { delivery: new FakeDelivery(), ...o });
}

describe('creating subscriptions from a webhook', () => {
  it('subscription.active creates customer + subscription + token and one delivery call', async () => {
    const delivery = new FakeDelivery();
    const { res, body } = await sendEvent('subscription.active', { delivery });
    expect(res.status).toBe(200);
    expect(body).toEqual({ received: true, outcome: 'created' });

    expect(await env.DB.prepare('SELECT email, org, revenue_attested, created_at, provider, provider_ref FROM customers').all().then((r) => r.results)).toEqual([
      { email: 'buyer@acme.example', org: 'Acme Corp', revenue_attested: 0, created_at: S0, provider: 'polar', provider_ref: CUSTOMER_REF },
    ]);
    const s = await sub();
    expect(s).toMatchObject({
      plan: 'dev',
      status: 'active',
      provider: 'polar',
      provider_ref: SUB_REF,
      period_end: S0 + 30 * DAY,
      created_at: S0,
      provider_status: 'active',
      provider_product_ref: PRODUCT_DEV,
      last_event_ms: T0,
    });
    expect(await countRows('tokens', 'subscription_id = ? AND revoked_at IS NULL', s['id'])).toBe(1);
    expect(delivery.sent).toHaveLength(1);
    expect(delivery.sent[0]).toMatchObject({ email: 'buyer@acme.example', plan: 'dev', subscriptionId: s['id'] });
    expect(await env.DB.prepare('SELECT provider, event_id, event_type, subscription_id, received_at, outcome FROM webhook_events').first()).toMatchObject({
      provider: 'polar',
      event_type: 'subscription.active',
      subscription_id: s['id'],
      received_at: S0,
      outcome: 'created',
    });
  });

  it('writes audit rows without personal data or tokens', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { delivery });
    const rows = (await env.DB.prepare('SELECT action, detail FROM audit ORDER BY id').all()).results;
    expect(rows).toEqual([
      { action: 'webhook.created', detail: 'provider=polar type=subscription.active status=active plan=dev' },
      { action: 'delivery.sent', detail: 'plan=dev' },
    ]);
    const audit = JSON.stringify((await env.DB.prepare('SELECT * FROM audit').all()).results);
    for (const secret of ['buyer@acme.example', 'Acme', 'Jane', delivery.sent[0]!.token]) expect(audit).not.toContain(secret);
    expect(await dumpDb()).not.toContain(delivery.sent[0]!.token);
  });

  it('licensee: billing name, else name, else email; long and multi-byte names are truncated at a UTF-8 boundary', async () => {
    const cases: Array<[Json, string]> = [
      [{ billing_name: 'Acme Corp', name: 'Jane' }, 'Acme Corp'],
      [{ billing_name: null, name: 'Jane Buyer' }, 'Jane Buyer'],
      [{ billing_name: null, name: null }, 'buyer@acme.example'],
      [{ billing_name: 'Công ty TNHH Phần mềm Nguyễn Văn A và Cộng sự Việt Nam' }, 'Công ty TNHH Phần mềm Nguyễn Văn A và Cộng sự Việ'],
      [{ billing_name: '漢'.repeat(40) }, '漢'.repeat(21)],
    ];
    for (const [i, [customer, expected]] of cases.entries()) {
      await sendEvent('subscription.active', { customer: { id: `c${i}`, ...customer }, data: { id: `s${i}`, customer_id: `c${i}` }, delivery: new FakeDelivery() });
      const org = (await env.DB.prepare('SELECT org FROM customers WHERE provider_ref = ?').bind(`c${i}`).first<{ org: string }>())!.org;
      expect(org, JSON.stringify(customer)).toBe(expected);
      expect(new TextEncoder().encode(org).length).toBeLessThanOrEqual(64);
    }
  });

  it('a customer with neither name nor email gets the fixed fallback licensee', async () => {
    await send('subscription.active', { customer: { name: null, billing_name: null, email: null } });
    expect(await env.DB.prepare('SELECT org, email FROM customers').first()).toEqual({ org: 'Recto customer', email: '' });
  });

  it('a second subscription of the same customer re-uses the customer row', async () => {
    await send('subscription.active');
    await send('subscription.active', { data: { id: 'second-subscription', product_id: PRODUCT_ENT } });
    expect(await countRows('customers')).toBe(1);
    expect(await countRows('subscriptions')).toBe(2);
    expect(await countRows('tokens')).toBe(2);
  });

  it('a subscription still being paid for (incomplete) gets no token until it becomes active', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.created', { at: T0, data: { status: 'incomplete' }, delivery });
    expect(await sub()).toMatchObject({ status: 'past_due', provider_status: 'pending' });
    expect(await countRows('tokens')).toBe(0);
    expect(delivery.sent).toHaveLength(0);

    await sendEvent('subscription.active', { at: T0 + 5000, delivery });
    expect(await sub()).toMatchObject({ status: 'active', provider_status: 'active', last_event_ms: T0 + 5000 });
    expect(await countRows('tokens')).toBe(1);
    expect(delivery.sent).toHaveLength(1);

    // later events never mint or deliver another token
    await sendEvent('subscription.updated', { at: T0 + 10_000, delivery });
    await sendEvent('subscription.cycled', { at: T0 + 20_000, delivery });
    expect(await countRows('tokens')).toBe(1);
    expect(delivery.sent).toHaveLength(1);
  });

  it('a revoked-and-rotated subscription never gets a second automatic token (even a revoked token counts)', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { delivery });
    await env.DB.exec('UPDATE tokens SET revoked_at = 1');
    await sendEvent('subscription.updated', { at: T0 + MIN, delivery });
    expect(await countRows('tokens')).toBe(1);
    expect(delivery.sent).toHaveLength(1);
  });

  it('keeps the customer\'s contact data current, but never blanks the licensee', async () => {
    await send('subscription.active');
    await send('subscription.updated', { at: T0 + MIN, customer: { email: 'new@acme.example', billing_name: 'Acme Holdings' } });
    expect(await env.DB.prepare('SELECT email, org FROM customers').first()).toEqual({ email: 'new@acme.example', org: 'Acme Holdings' });
    await send('subscription.updated', { at: T0 + 2 * MIN, customer: { email: null, billing_name: null, name: null } });
    expect(await env.DB.prepare('SELECT email, org FROM customers').first()).toEqual({ email: 'new@acme.example', org: 'Acme Holdings' });
  });

  it('does not touch community or manual customers that happen to share an email', async () => {
    await call('POST', '/v1/community', { body: { email: 'buyer@acme.example', org: 'Community Org', domains: ['a.example'], revenueUnder100k: true } });
    await send('subscription.active');
    expect(await env.DB.prepare("SELECT org FROM customers WHERE provider IS NULL").first()).toEqual({ org: 'Community Org' });
    expect(await countRows('customers')).toBe(2);
  });
});

describe('status mapping, event by event', () => {
  it('active: entitled until the provider\'s period end, which a renewal moves forward', async () => {
    await send('subscription.active');
    await send('subscription.cycled', { at: T0 + MIN, data: { current_period_end: new Date(T0 + 60 * DAY * 1000).toISOString() } });
    expect(await sub()).toMatchObject({ status: 'active', period_end: S0 + 60 * DAY, provider_status: 'active' });
  });

  it('canceled at period end: stays usable, with the paid period end', async () => {
    await send('subscription.active');
    await send('subscription.canceled', { at: T0 + MIN, data: { cancel_at_period_end: true, ends_at: new Date(T0 + 30 * DAY * 1000).toISOString() } });
    expect(await sub()).toMatchObject({ status: 'active', period_end: S0 + 30 * DAY, provider_status: 'canceled_at_period_end' });
    // the customer changes their mind
    await send('subscription.uncanceled', { at: T0 + 2 * MIN, data: { cancel_at_period_end: false } });
    expect(await sub()).toMatchObject({ status: 'active', provider_status: 'active' });
  });

  it('revoked / ended: inactive immediately, period end untouched, tokens kept for status and slot clean-up', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { delivery });
    const token = delivery.sent[0]!.token;
    await send('subscription.revoked', { at: T0 + MIN, data: { status: 'canceled', ended_at: new Date(T0 + MIN).toISOString() } });
    expect(await sub()).toMatchObject({ status: 'canceled', period_end: S0 + 30 * DAY, provider_status: 'ended' });
    const status = await call('GET', '/v1/status', { token });
    expect(status.res.status).toBe(200);
    expect(status.body['status']).toBe('canceled');
  });

  it('revoked arriving as the only event still records the subscription (so later stale events cannot create it)', async () => {
    const delivery = new FakeDelivery();
    const { body } = await sendEvent('subscription.revoked', { data: { status: 'canceled', ended_at: new Date(T0).toISOString(), current_period_end: undefined }, delivery });
    expect(body['outcome']).toBe('created');
    expect(await sub()).toMatchObject({ status: 'canceled', provider_status: 'ended', period_end: S0 });
    expect(await countRows('tokens')).toBe(0);
    expect(delivery.sent).toHaveLength(0);
  });

  it('past_due on a paid subscription: keeps what was paid for and never extends it', async () => {
    await send('subscription.active');
    // renewal failed; Polar already shows the NEXT period end, which must not be granted
    await send('subscription.past_due', { at: T0 + MIN, data: { status: 'past_due', current_period_end: new Date(T0 + 60 * DAY * 1000).toISOString() } });
    expect(await sub()).toMatchObject({ status: 'active', period_end: S0 + 30 * DAY, provider_status: 'past_due' });
    // an earlier provider date does shorten it
    await send('subscription.updated', { at: T0 + 2 * MIN, data: { status: 'past_due', current_period_end: new Date(T0 + 5 * DAY * 1000).toISOString() } });
    expect(await sub()).toMatchObject({ status: 'active', period_end: S0 + 5 * DAY });
    // recovery extends again
    await send('subscription.active', { at: T0 + 3 * MIN, data: { current_period_end: new Date(T0 + 65 * DAY * 1000).toISOString() } });
    expect(await sub()).toMatchObject({ status: 'active', period_end: S0 + 65 * DAY, provider_status: 'active' });
  });

  it('past_due without a period end keeps the stored one; unpaid maps the same way', async () => {
    await send('subscription.active');
    await send('subscription.updated', { at: T0 + MIN, data: { status: 'unpaid', current_period_end: undefined } });
    expect(await sub()).toMatchObject({ status: 'active', period_end: S0 + 30 * DAY, provider_status: 'past_due' });
  });

  it('past_due as the first event puts the subscription on hold: no token', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.past_due', { data: { status: 'past_due' }, delivery });
    expect(await sub()).toMatchObject({ status: 'past_due', provider_status: 'past_due' });
    expect(delivery.sent).toHaveLength(0);
  });

  it('past_due cannot resurrect or end anything: a held or ended subscription keeps its state', async () => {
    await send('subscription.revoked', { data: { status: 'canceled', ended_at: new Date(T0).toISOString() } });
    await send('subscription.past_due', { at: T0 + MIN, data: { status: 'past_due' } });
    expect(await sub()).toMatchObject({ status: 'canceled', provider_status: 'past_due' });
  });

  it('paused: on hold immediately (no keys), back to active on resume', async () => {
    await send('subscription.active');
    await send('subscription.paused', { at: T0 + MIN, data: { status: 'paused' } });
    expect(await sub()).toMatchObject({ status: 'past_due', provider_status: 'paused', period_end: S0 + 30 * DAY });
    await send('subscription.resumed', { at: T0 + 2 * MIN, data: { current_period_end: new Date(T0 + 61 * DAY * 1000).toISOString() } });
    expect(await sub()).toMatchObject({ status: 'active', provider_status: 'active', period_end: S0 + 61 * DAY });
  });

  it('paused cannot resurrect an ended subscription', async () => {
    await send('subscription.revoked', { data: { status: 'canceled', ended_at: new Date(T0).toISOString() } });
    await send('subscription.paused', { at: T0 + MIN, data: { status: 'paused' } });
    expect(await sub()).toMatchObject({ status: 'canceled' });
  });

  it('a change of product changes the plan; both directions', async () => {
    await send('subscription.active');
    await send('subscription.updated', { at: T0 + MIN, data: { product_id: PRODUCT_ENT } });
    expect(await sub()).toMatchObject({ plan: 'enterprise', provider_product_ref: PRODUCT_ENT });
    await send('subscription.updated', { at: T0 + 2 * MIN, data: { product_id: PRODUCT_DEV } });
    expect(await sub()).toMatchObject({ plan: 'dev', provider_product_ref: PRODUCT_DEV });
  });

  it('a strictly newer active event after a revoke re-activates (the provider is the source of truth)', async () => {
    await send('subscription.revoked', { data: { status: 'canceled', ended_at: new Date(T0).toISOString() } });
    await send('subscription.active', { at: T0 + MIN });
    expect(await sub()).toMatchObject({ status: 'active', provider_status: 'active' });
  });
});

describe('ordering: events arrive late and out of order', () => {
  it('an older event is recorded and ignored: no rollback of status, period end or product', async () => {
    await send('subscription.active', { at: T0 + 10 * MIN });
    const before = await sub();
    const late = await send('subscription.revoked', { at: T0 + 5 * MIN, data: { status: 'canceled', ended_at: new Date(T0 + 5 * MIN).toISOString(), product_id: PRODUCT_ENT } });
    expect(late.body).toEqual({ received: true, outcome: 'ignored_stale' });
    expect(await sub()).toEqual(before);
    expect(await env.DB.prepare('SELECT outcome, subscription_id FROM webhook_events WHERE event_id = ?').bind(late.eventId).first()).toEqual({ outcome: 'ignored_stale', subscription_id: before['id'] });
    expect(await countRows('audit', "action = 'webhook.ignored_stale'")).toBe(1);
  });

  it('delivery order revoked -> active (older) leaves the subscription ended', async () => {
    await send('subscription.revoked', { at: T0 + 10 * MIN, data: { status: 'canceled', ended_at: new Date(T0 + 10 * MIN).toISOString() } });
    const delivery = new FakeDelivery();
    const late = await sendEvent('subscription.active', { at: T0 + 5 * MIN, delivery });
    expect(late.body['outcome']).toBe('ignored_stale');
    expect(await sub()).toMatchObject({ status: 'canceled', provider_status: 'ended', last_event_ms: T0 + 10 * MIN });
    expect(await countRows('tokens')).toBe(0);
    expect(delivery.sent).toHaveLength(0);
  });

  it('a stale event does not refresh the customer data either', async () => {
    await send('subscription.active', { at: T0 + 10 * MIN });
    await send('subscription.updated', { at: T0 + MIN, customer: { email: 'old@acme.example', billing_name: 'Old Name' } });
    expect(await env.DB.prepare('SELECT email, org FROM customers').first()).toEqual({ email: 'buyer@acme.example', org: 'Acme Corp' });
  });

  it('events with the SAME timestamp are applied in arrival order (one change is announced by several events)', async () => {
    await send('subscription.active');
    await send('subscription.updated', { data: { cancel_at_period_end: true } });
    await send('subscription.canceled', { data: { cancel_at_period_end: true } });
    expect(await sub()).toMatchObject({ provider_status: 'canceled_at_period_end', status: 'active' });
  });

  it('but a tie never resurrects an ended subscription (revoked, updated and canceled share one snapshot time)', async () => {
    const revoked = { status: 'canceled', ended_at: new Date(T0 + MIN).toISOString() };
    await send('subscription.revoked', { at: T0 + MIN, data: revoked });
    const tie = await send('subscription.canceled', { at: T0 + MIN, data: { cancel_at_period_end: true } });
    expect(tie.body['outcome']).toBe('ignored_stale');
    expect(await sub()).toMatchObject({ status: 'canceled', provider_status: 'ended' });
  });

  it('every event of a normal lifecycle applies in order: created, active, cycled, canceled, revoked', async () => {
    const delivery = new FakeDelivery();
    const steps: Array<[string, number, Json]> = [
      ['subscription.created', 0, { status: 'incomplete' }],
      ['subscription.active', 1, {}],
      ['subscription.cycled', 30, { current_period_end: new Date(T0 + 60 * DAY * 1000).toISOString() }],
      ['subscription.canceled', 31, { cancel_at_period_end: true, current_period_end: new Date(T0 + 60 * DAY * 1000).toISOString() }],
      ['subscription.revoked', 60, { status: 'canceled', ended_at: new Date(T0 + 60 * DAY * 1000).toISOString() }],
    ];
    const seen: string[] = [];
    for (const [type, day, data] of steps) {
      await sendEvent(type, { at: T0 + day * DAY * 1000, data, delivery });
      seen.push(`${(await sub())['status']}/${(await sub())['provider_status']}`);
    }
    expect(seen).toEqual(['past_due/pending', 'active/active', 'active/active', 'active/canceled_at_period_end', 'canceled/ended']);
    expect(delivery.sent).toHaveLength(1);
  });
});

describe('idempotency', () => {
  it('a replayed delivery id is answered 200 duplicate and changes nothing', async () => {
    const delivery = new FakeDelivery();
    const first = await sendEvent('subscription.active', { id: 'evt_replay', delivery });
    const snapshot = await dumpDb();
    for (let i = 0; i < 3; i++) {
      const again = await sendEvent('subscription.active', { id: 'evt_replay', delivery });
      expect(again.res.status).toBe(200);
      expect(again.body).toEqual({ received: true, duplicate: true });
    }
    expect(first.body['outcome']).toBe('created');
    expect(await dumpDb()).toBe(snapshot);
    expect(delivery.sent).toHaveLength(1);
  });

  it('the delivery id decides, not the content: a different (also validly signed) body under a used id is a duplicate', async () => {
    await send('subscription.active', { id: 'evt_same' });
    const snapshot = await dumpDb();
    const again = await send('subscription.revoked', { id: 'evt_same', at: T0 + MIN, data: { status: 'canceled', ended_at: new Date(T0 + MIN).toISOString() } });
    expect(again.body).toEqual({ received: true, duplicate: true });
    expect(await dumpDb()).toBe(snapshot);
  });

  it('a replay does not undo later events: only the newest state counts', async () => {
    await send('subscription.active', { id: 'evt_old' });
    await send('subscription.revoked', { at: T0 + MIN, data: { status: 'canceled', ended_at: new Date(T0 + MIN).toISOString() } });
    await send('subscription.active', { id: 'evt_old' });
    expect(await sub()).toMatchObject({ status: 'canceled' });
  });

  it('the same id under another provider name would be distinct (unique per provider, event id)', async () => {
    await send('subscription.active', { id: 'evt_x' });
    await env.DB.prepare("INSERT INTO webhook_events (provider, event_id, event_type, received_at, outcome) VALUES ('other', 'evt_x', 't', 1, 'created')").run();
    expect(await countRows('webhook_events', "event_id = 'evt_x'")).toBe(2);
    await expect(env.DB.prepare("INSERT INTO webhook_events (provider, event_id, event_type, received_at, outcome) VALUES ('other', 'evt_x', 't', 1, 'created')").run()).rejects.toThrow();
  });

  it('six identical deliveries at once apply exactly once', async () => {
    const delivery = new FakeDelivery();
    const results = await Promise.all(Array.from({ length: 6 }, () => sendEvent('subscription.active', { id: 'evt_race', delivery })));
    for (const r of results) expect(r.res.status).toBe(200);
    expect(results.filter((r) => r.body['outcome'] === 'created')).toHaveLength(1);
    expect(results.filter((r) => r.body['duplicate'] === true)).toHaveLength(5);
    expect(await countRows('subscriptions')).toBe(1);
    expect(await countRows('customers')).toBe(1);
    expect(await countRows('tokens')).toBe(1);
    expect(await countRows('webhook_events')).toBe(1);
    expect(delivery.sent).toHaveLength(1);
  });

  it('created + active + updated delivered concurrently for one new subscription: one row, one token, one delivery, newest state', async () => {
    const delivery = new FakeDelivery();
    const results = await Promise.all([
      sendEvent('subscription.created', { at: T0, data: { status: 'incomplete' }, delivery }),
      sendEvent('subscription.active', { at: T0 + 1000, delivery }),
      sendEvent('subscription.updated', { at: T0 + 2000, data: { cancel_at_period_end: true }, delivery }),
    ]);
    for (const r of results) expect(r.res.status, JSON.stringify(r.body)).toBe(200);
    expect(await countRows('subscriptions')).toBe(1);
    expect(await countRows('customers')).toBe(1);
    expect(await countRows('tokens')).toBe(1);
    expect(await countRows('webhook_events')).toBe(3);
    expect(delivery.sent).toHaveLength(1);
    expect(await sub()).toMatchObject({ status: 'active', provider_status: 'canceled_at_period_end', last_event_ms: T0 + 2000 });
  });
});

describe('decide() as a pure function', () => {
  const ev = (over: Partial<BillingEvent>): BillingEvent => ({
    provider: 'polar',
    eventId: 'e',
    eventType: 't',
    occurredAtMs: 1000,
    customerRef: 'c',
    email: null,
    name: null,
    productRef: 'p',
    subscriptionRef: 's',
    status: 'active',
    currentPeriodEnd: 5000,
    ...over,
  });
  const existing = (over: Partial<ExistingSubscription> = {}): ExistingSubscription => ({ status: 'active', periodEnd: 4000, lastEventMs: 500, providerStatus: 'active', ...over });

  it.each([
    ['new + active', null, { status: 'active' as const }, { status: 'active', periodEnd: 5000 }],
    ['new + canceled_at_period_end', null, { status: 'canceled_at_period_end' as const }, { status: 'active', periodEnd: 5000 }],
    ['new + ended without end date uses the clock', null, { status: 'ended' as const, currentPeriodEnd: null }, { status: 'canceled', periodEnd: 77 }],
    ['new + past_due', null, { status: 'past_due' as const }, { status: 'past_due', periodEnd: 5000 }],
    ['new + pending', null, { status: 'pending' as const }, { status: 'past_due', periodEnd: 5000 }],
    ['active + past_due keeps the smaller end', existing(), { status: 'past_due' as const, currentPeriodEnd: 9000 }, { status: 'active', periodEnd: 4000 }],
    ['active + past_due shortens', existing(), { status: 'past_due' as const, currentPeriodEnd: 3000 }, { status: 'active', periodEnd: 3000 }],
    ['held + past_due stays held', existing({ status: 'past_due' }), { status: 'past_due' as const }, { status: 'past_due', periodEnd: 4000 }],
    ['canceled + past_due stays canceled', existing({ status: 'canceled' }), { status: 'past_due' as const }, { status: 'canceled', periodEnd: 4000 }],
    ['active + ended', existing(), { status: 'ended' as const }, { status: 'canceled', periodEnd: 4000 }],
    ['active + paused', existing(), { status: 'paused' as const }, { status: 'past_due', periodEnd: 4000 }],
    ['canceled + paused stays canceled', existing({ status: 'canceled' }), { status: 'paused' as const }, { status: 'canceled', periodEnd: 4000 }],
  ])('%s', (_n, current, over, expected) => {
    expect(decide(current, ev(over), 77)).toEqual({ kind: 'apply', ...expected });
  });

  it('stale: older than the last applied event; a tie only when the subscription has ended', () => {
    expect(decide(existing({ lastEventMs: 2000 }), ev({ occurredAtMs: 1999 }), 0)).toEqual({ kind: 'stale' });
    expect(decide(existing({ lastEventMs: 1000 }), ev({}), 0).kind).toBe('apply');
    expect(decide(existing({ lastEventMs: 1000, providerStatus: 'ended' }), ev({}), 0)).toEqual({ kind: 'stale' });
    expect(decide(existing({ lastEventMs: 999, providerStatus: 'ended' }), ev({}), 0).kind).toBe('apply');
    expect(decide(existing({ lastEventMs: null }), ev({ occurredAtMs: 1 }), 0).kind).toBe('apply');
  });
});
