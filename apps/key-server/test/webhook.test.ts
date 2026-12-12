import { env } from 'cloudflare:test';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { call, cfg, countRows, DAY, dumpDb, S0, T0 } from './helpers';
import {
  FakeDelivery,
  nextEventId,
  polarPayload,
  PRODUCT_ENT,
  PRODUCT_MAP,
  SECRET_LEGACY,
  SECRET_OTHER,
  SECRET_STANDARD,
  sendEvent,
  sendPolar,
  signWebhook,
  SUB_REF,
  whCfg,
} from './webhook-helpers';

// The verifier logs the (static) rejection reason; keep the test output quiet and assert on it where it matters.
let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

async function unchanged(run: () => Promise<void>): Promise<void> {
  const before = await dumpDb();
  await run();
  expect(await dumpDb()).toBe(before);
}

describe('POST /webhook/:provider: routing', () => {
  it('an unknown provider is 404 (for any method) and changes nothing', async () => {
    await unchanged(async () => {
      for (const method of ['POST', 'GET']) {
        const { res, body } = await call(method, '/webhook/stripe', { raw: method === 'POST' ? '{}' : undefined, env: whCfg() });
        expect(res.status, method).toBe(404);
        expect(body['error']).toBe('unknown_provider');
      }
    });
  });

  it('only POST is allowed on a known provider; deeper or empty paths are 404', async () => {
    for (const method of ['GET', 'PUT', 'DELETE']) {
      const { res } = await call(method, '/webhook/polar', { env: whCfg() });
      expect(res.status, method).toBe(405);
      expect(res.headers.get('Allow')).toBe('POST');
    }
    for (const path of ['/webhook', '/webhook/', '/webhook/polar/extra']) {
      expect((await call('POST', path, { raw: '{}' })).res.status, path).toBe(404);
    }
  });

  it('responses are JSON and never cacheable', async () => {
    const { res } = await sendEvent('subscription.active', { delivery: new FakeDelivery() });
    expect(res.headers.get('Content-Type')).toBe('application/json');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });
});

describe('POST /webhook/polar: authentication (nothing is written when it fails)', () => {
  const payload = () => polarPayload('subscription.active');

  it('a validly signed event is accepted (control case)', async () => {
    const { res, body } = await sendPolar(payload(), { delivery: new FakeDelivery() });
    expect(res.status).toBe(200);
    expect(body).toEqual({ received: true, outcome: 'created' });
  });

  it('a wrong secret is 401 invalid_signature and writes nothing', async () => {
    await unchanged(async () => {
      for (const secret of [SECRET_OTHER, SECRET_LEGACY]) {
        const { res, body } = await sendPolar(payload(), { secret, scheme: secret === SECRET_LEGACY ? 'legacy' : 'standard' });
        expect(res.status).toBe(401);
        expect(body['error']).toBe('invalid_signature');
      }
    });
  });

  it('a tampered body (signature of another body) is 401', async () => {
    const original = JSON.stringify(payload());
    const headers = await signWebhook(original);
    await unchanged(async () => {
      const tampered = original.replace('"active"', '"revoked"');
      const { res } = await call('POST', '/webhook/polar', { raw: tampered, headers, env: whCfg() });
      expect(res.status).toBe(401);
    });
  });

  it.each([
    ['a timestamp 301 seconds in the past', -301],
    ['a timestamp 301 seconds in the future', 301],
    ['a timestamp a day old', -86_400],
  ])('%s is 401 (injected clock) and writes nothing', async (_n, offset) => {
    await unchanged(async () => {
      const { res, body } = await sendPolar(payload(), { timestamp: S0 + offset });
      expect(res.status).toBe(401);
      expect(body['error']).toBe('invalid_signature');
    });
    expect(warn).toHaveBeenCalledWith('webhook rejected:', 'timestamp_out_of_tolerance');
  });

  it.each([-300, 300, 0])('a timestamp %i seconds from the clock is accepted', async (offset) => {
    const { res } = await sendPolar(payload(), { timestamp: S0 + offset, delivery: new FakeDelivery() });
    expect(res.status).toBe(200);
  });

  it.each(['webhook-id', 'webhook-timestamp', 'webhook-signature'])('a missing %s header is 401', async (name) => {
    await unchanged(async () => {
      const { res } = await sendPolar(payload(), { headers: { [name]: undefined } });
      expect(res.status).toBe(401);
    });
  });

  it('a garbage, empty or wrong-version signature is 401', async () => {
    await unchanged(async () => {
      for (const sig of ['', 'v1,', 'v1,AAAA', 'v2,AAAA', 'not a signature', `v1,${'A'.repeat(43)}=`]) {
        const { res } = await sendPolar(payload(), { headers: { 'webhook-signature': sig } });
        expect(res.status, sig).toBe(401);
      }
    });
  });

  it('a request without a body is 401 when the signature was made for a body; a correctly signed empty body is just unusable', async () => {
    const forBody = await signWebhook(JSON.stringify(payload()));
    expect((await call('POST', '/webhook/polar', { headers: forBody, env: whCfg() })).res.status).toBe(401);
    const forEmpty = await signWebhook('');
    const { res, body } = await call('POST', '/webhook/polar', { headers: forEmpty, env: whCfg() });
    expect(res.status).toBe(200);
    expect(body['outcome']).toBe('ignored_invalid_payload');
  });

  it('401 comes before any database access: a broken database is not touched', async () => {
    const broken = whCfg({
      DB: {
        prepare: () => {
          throw new Error('database must not be used');
        },
        batch: () => {
          throw new Error('database must not be used');
        },
      } as unknown as D1Database,
    });
    expect((await sendPolar(payload(), { env: broken, secret: SECRET_OTHER })).res.status).toBe(401);
  });

  it('both Polar secret encodings are accepted: current (base64 key) and original (UTF-8 key of the whole string)', async () => {
    const a = await sendEvent('subscription.active', { env: whCfg({ POLAR_WEBHOOK_SECRET: SECRET_STANDARD }), secret: SECRET_STANDARD, scheme: 'standard', delivery: new FakeDelivery() });
    expect(a.res.status).toBe(200);
    const b = await sendEvent('subscription.active', {
      env: whCfg({ POLAR_WEBHOOK_SECRET: SECRET_LEGACY }),
      secret: SECRET_LEGACY,
      scheme: 'legacy',
      data: { id: 'second-sub', customer_id: 'second-customer' },
      customer: { id: 'second-customer' },
      delivery: new FakeDelivery(),
    });
    expect(b.res.status).toBe(200);
    expect(await countRows('subscriptions')).toBe(2);
  });
});

describe('POST /webhook/polar: configuration (fail closed)', () => {
  it.each([
    ['unset', undefined],
    ['empty', ''],
    ['too short', 'whsec_x'],
  ])('a %s POLAR_WEBHOOK_SECRET is 500 misconfigured, even for a correctly signed request', async (_n, secret) => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await unchanged(async () => {
      const { res, body } = await sendEvent('subscription.active', { env: whCfg({ POLAR_WEBHOOK_SECRET: secret }) });
      expect(res.status).toBe(500);
      expect(body).toEqual({ error: 'misconfigured', message: 'the webhook endpoint is not configured' });
    });
    expect(err).toHaveBeenCalled();
  });

  it.each([
    ['unset', undefined],
    ['not JSON', 'nope'],
    ['an array', '[]'],
    ['an unknown plan', '{"p":"gold"}'],
    ['community', '{"p":"community"}'],
  ])('a %s PRODUCT_PLAN_MAP is 500 misconfigured after the signature check and writes nothing', async (_n, map) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await unchanged(async () => {
      const { res, body } = await sendEvent('subscription.active', { env: whCfg({ PRODUCT_PLAN_MAP: map }) });
      expect(res.status).toBe(500);
      expect(body['error']).toBe('misconfigured');
    });
    // a forged request still gets 401, not a configuration hint
    expect((await sendEvent('subscription.active', { env: whCfg({ PRODUCT_PLAN_MAP: map }), secret: SECRET_OTHER })).res.status).toBe(401);
  });

  it('events that need no product lookup do not need PRODUCT_PLAN_MAP', async () => {
    const { res, body } = await sendPolar({ type: 'order.paid', timestamp: new Date(T0).toISOString(), data: {} }, { env: whCfg({ PRODUCT_PLAN_MAP: undefined }) });
    expect(res.status).toBe(200);
    expect(body['outcome']).toBe('ignored_event_type');
  });

  it('a body over 256 KiB is 413 before any verification work', async () => {
    const huge = JSON.stringify({ type: 'x', pad: 'a'.repeat(300 * 1024) });
    const { res, body } = await sendPolar({}, { raw: huge });
    expect(res.status).toBe(413);
    expect(body['error']).toBe('body_too_large');
    // a large but legitimate payload (Polar embeds product, prices, benefits) is fine
    const big = polarPayload('subscription.active', { data: { product: { id: 'p', benefits: Array.from({ length: 400 }, (_, i) => ({ id: `b${i}`, description: 'x'.repeat(200) })) } } });
    expect(JSON.stringify(big).length).toBeGreaterThan(80_000);
    expect((await sendPolar(big, { delivery: new FakeDelivery() })).res.status).toBe(200);
  });
});

describe('POST /webhook/polar: deliveries that carry no subscription change', () => {
  it('a subscription-unrelated event is answered 200, recorded and audited without payload data', async () => {
    const { res, body } = await sendPolar({ type: 'order.paid', timestamp: new Date(T0).toISOString(), data: { customer: { email: 'private@example.org' } } }, {});
    expect(res.status).toBe(200);
    expect(body).toEqual({ received: true, outcome: 'ignored_event_type' });
    const row = await env.DB.prepare('SELECT provider, event_type, subscription_id, received_at, outcome FROM webhook_events').first();
    expect(row).toEqual({ provider: 'polar', event_type: 'order.paid', subscription_id: null, received_at: S0, outcome: 'ignored_event_type' });
    expect(await dumpDb()).not.toContain('private@example.org');
    expect(await countRows('subscriptions')).toBe(0);
    expect(await countRows('customers')).toBe(0);
  });

  it('an authentic but unusable subscription payload is 200 ignored_invalid_payload (retrying cannot fix it)', async () => {
    const bad = polarPayload('subscription.updated', { data: { status: 'frobnicated' } });
    const { res, body } = await sendPolar(bad);
    expect(res.status).toBe(200);
    expect(body['outcome']).toBe('ignored_invalid_payload');
    expect(await countRows('subscriptions')).toBe(0);
    expect(await countRows('audit', "action = 'webhook.ignored_invalid_payload'")).toBe(1);
    const notJson = await sendPolar({}, { raw: '{broken' });
    expect(notJson.body['outcome']).toBe('ignored_invalid_payload');
  });

  it('a replay of an ignored delivery is a duplicate', async () => {
    const first = await sendPolar({ type: 'order.paid', timestamp: new Date(T0).toISOString(), data: {} }, { id: 'evt_order_1' });
    const again = await sendPolar({ type: 'order.paid', timestamp: new Date(T0).toISOString(), data: {} }, { id: 'evt_order_1' });
    expect(first.body['outcome']).toBe('ignored_event_type');
    expect(again.body).toEqual({ received: true, duplicate: true });
    expect(await countRows('webhook_events')).toBe(1);
    expect(await countRows('audit')).toBe(1);
  });
});

describe('POST /webhook/polar: unknown product', () => {
  const unknown = { data: { product_id: 'someone-elses-product', product: { id: 'someone-elses-product' } } };

  it('is 200 with outcome ignored_unknown_product, an event row and an audit row, and creates nothing', async () => {
    const delivery = new FakeDelivery();
    const { res, body, eventId } = await sendEvent('subscription.active', { ...unknown, delivery });
    expect(res.status).toBe(200);
    expect(body).toEqual({ received: true, outcome: 'ignored_unknown_product' });
    expect(await countRows('customers')).toBe(0);
    expect(await countRows('subscriptions')).toBe(0);
    expect(await countRows('tokens')).toBe(0);
    expect(delivery.sent).toHaveLength(0);
    expect(await env.DB.prepare('SELECT event_id, outcome FROM webhook_events').first()).toEqual({ event_id: eventId, outcome: 'ignored_unknown_product' });
    expect(await env.DB.prepare('SELECT action, detail, subscription_id FROM audit').first()).toEqual({
      action: 'webhook.ignored_unknown_product',
      detail: 'provider=polar type=subscription.active status=active',
      subscription_id: null,
    });
  });

  it('an empty PRODUCT_PLAN_MAP object makes every product unknown (still 200)', async () => {
    const { res, body } = await sendEvent('subscription.active', { env: whCfg({ PRODUCT_PLAN_MAP: '{}' }) });
    expect(res.status).toBe(200);
    expect(body['outcome']).toBe('ignored_unknown_product');
  });

  it('re-sending the same delivery while the product is still unknown records nothing new', async () => {
    await sendEvent('subscription.active', { ...unknown, id: 'evt_u1' });
    const again = await sendEvent('subscription.active', { ...unknown, id: 'evt_u1' });
    expect(again.body['outcome']).toBe('ignored_unknown_product');
    expect(await countRows('webhook_events')).toBe(1);
    expect(await countRows('audit')).toBe(1);
  });

  it('after the maintainer fixes PRODUCT_PLAN_MAP, the provider\'s "resend" of that delivery applies it once', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { ...unknown, id: 'evt_fix' });
    const fixed = whCfg({ PRODUCT_PLAN_MAP: JSON.stringify({ 'someone-elses-product': 'dev' }) });
    const resend = await sendEvent('subscription.active', { ...unknown, id: 'evt_fix', env: fixed, delivery });
    expect(resend.body).toEqual({ received: true, outcome: 'created' });
    expect(await countRows('subscriptions')).toBe(1);
    expect(delivery.sent).toHaveLength(1);
    expect(await countRows('webhook_events')).toBe(1);
    expect(await env.DB.prepare('SELECT outcome FROM webhook_events').first()).toEqual({ outcome: 'created' });
    // and now it is a normal replay
    const replay = await sendEvent('subscription.active', { ...unknown, id: 'evt_fix', env: fixed, delivery });
    expect(replay.body).toEqual({ received: true, duplicate: true });
    expect(delivery.sent).toHaveLength(1);
  });

  it('an already known subscription is not changed by an event whose product is unknown', async () => {
    await sendEvent('subscription.active', { delivery: new FakeDelivery() });
    const before = await env.DB.prepare('SELECT plan, status, period_end, last_event_ms FROM subscriptions').first();
    await sendEvent('subscription.revoked', { at: T0 + 1000, data: { product_id: 'other', product: { id: 'other' } } });
    expect(await env.DB.prepare('SELECT plan, status, period_end, last_event_ms FROM subscriptions').first()).toEqual(before);
  });
});

describe('POST /webhook/polar: token handover', () => {
  it('hands a new customer\'s token to the delivery service exactly once and audits delivery.sent', async () => {
    const delivery = new FakeDelivery('sent');
    await sendEvent('subscription.active', { delivery });
    expect(delivery.sent).toHaveLength(1);
    const msg = delivery.sent[0]!;
    expect(msg).toMatchObject({ email: 'buyer@acme.example', plan: 'dev' });
    expect(msg.token).toMatch(/^recto_[A-Za-z0-9_-]{43}$/);
    const sub = await env.DB.prepare('SELECT id FROM subscriptions').first<{ id: string }>();
    expect(msg.subscriptionId).toBe(sub!.id);
    expect(await env.DB.prepare("SELECT action, detail FROM audit WHERE action LIKE 'delivery.%'").first()).toEqual({ action: 'delivery.sent', detail: 'plan=dev' });
    // the token works, and only its hash is stored
    expect((await call('GET', '/v1/status', { token: msg.token })).res.status).toBe(200);
    expect(await dumpDb()).not.toContain(msg.token);
  });

  it('without an email provider (the production default) nothing is sent: delivery.pending, no token stored or logged', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => undefined));
    const { res } = await sendEvent('subscription.active'); // no delivery injected
    expect(res.status).toBe(200);
    expect(await env.DB.prepare("SELECT action, detail FROM audit WHERE action LIKE 'delivery.%'").first()).toEqual({ action: 'delivery.pending', detail: 'plan=dev' });
    expect(await countRows('tokens')).toBe(1); // the hash exists; the plaintext does not
    const stored = await dumpDb();
    expect(stored).not.toMatch(/recto_[A-Za-z0-9_-]{43}/);
    for (const s of spies) expect(JSON.stringify(s.mock.calls)).not.toMatch(/recto_[A-Za-z0-9_-]{43}/);
  });

  it('a delivery that reports "pending" is audited as such', async () => {
    await sendEvent('subscription.active', { delivery: new FakeDelivery('pending') });
    expect(await countRows('audit', "action = 'delivery.pending'")).toBe(1);
  });

  it('a delivery that throws is audited delivery.failed, still answered 200, and never leaks the token', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const delivery = new FakeDelivery('sent', new Error('smtp exploded'));
    const { res, body } = await sendEvent('subscription.active', { delivery });
    expect(res.status).toBe(200);
    expect(body['outcome']).toBe('created');
    expect(await countRows('subscriptions')).toBe(1);
    expect(await countRows('audit', "action = 'delivery.failed'")).toBe(1);
    expect(JSON.stringify(logged.mock.calls)).not.toContain(delivery.sent[0]!.token);
    // Polar's retry of the same delivery is a duplicate: no second token, no second send
    const retry = await sendEvent('subscription.active', { id: (await env.DB.prepare('SELECT event_id FROM webhook_events').first<{ event_id: string }>())!.event_id, delivery });
    expect(retry.body).toEqual({ received: true, duplicate: true });
    expect(delivery.sent).toHaveLength(1);
  });

  it('a customer without a usable email cannot be reached: delivery.pending (no_email) and the service is not called', async () => {
    const delivery = new FakeDelivery();
    for (const email of [null, 'not-an-address']) {
      await env.DB.exec('DELETE FROM audit');
      const { res } = await sendEvent('subscription.active', { customer: { email }, data: { id: `sub-${String(email)}`, customer_id: `cust-${String(email)}` }, delivery });
      expect(res.status).toBe(200);
      expect(await env.DB.prepare("SELECT action, detail FROM audit WHERE action LIKE 'delivery.%'").first()).toEqual({ action: 'delivery.pending', detail: 'plan=dev reason=no_email' });
    }
    expect(delivery.sent).toHaveLength(0);
  });
});

describe('POST /webhook/polar: plans', () => {
  it('the product decides the plan', async () => {
    const delivery = new FakeDelivery();
    await sendEvent('subscription.active', { data: { product_id: PRODUCT_ENT }, delivery });
    expect(await env.DB.prepare('SELECT plan FROM subscriptions').first()).toEqual({ plan: 'enterprise' });
    expect(delivery.sent[0]!.plan).toBe('enterprise');
  });

  it('PRODUCT_PLAN_MAP is exactly what the tests configured', () => {
    expect(JSON.parse(PRODUCT_MAP)).toMatchObject({ 'test-product-dev-0001': 'dev', 'test-product-ent-0002': 'enterprise' });
    expect(cfg().PRODUCT_PLAN_MAP).toBeUndefined(); // K1 tests run without it
    expect(nextEventId()).toMatch(/^evt_test_\d{6}$/);
    expect(SUB_REF).toBe('test-subscription-0001');
    expect(30 * DAY).toBe(2_592_000);
  });
});
