import { describe, expect, it } from 'vitest';
import { FALLBACK_LICENSEE, licenseeFor, truncateUtf8 } from '../src/licensee';
import { mapPolarStatus, parsePolar, polarAdapter } from '../src/providers/polar';
import type { Parsed } from '../src/providers/types';
import { parseProductPlanMap, ProductMapError } from '../src/product-map';
import { DAY, S0, T0 } from './helpers';
import type { Json } from './helpers';
import { polarPayload, PRODUCT_DEV, SECRET_STANDARD, SUB_REF, CUSTOMER_REF, whCfg } from './webhook-helpers';

function parse(payload: unknown, id = 'evt_1'): Parsed {
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return parsePolar({ headers: new Headers({ 'webhook-id': id }), body: new TextEncoder().encode(body) });
}

function event(type: string, data: Json = {}, top: Json = {}) {
  const p = parse({ ...polarPayload(type, { data }), ...top });
  if (p.kind !== 'event') throw new Error(`expected an event, got ${JSON.stringify(p)}`);
  return p.event;
}

describe('Polar adapter: status mapping (hand-written payloads, docs-derived)', () => {
  // [event type, Polar data fields, expected normalised status]
  const table: Array<[string, Json, string]> = [
    ['subscription.created', { status: 'active' }, 'active'],
    ['subscription.active', { status: 'active' }, 'active'],
    ['subscription.updated', { status: 'active' }, 'active'],
    ['subscription.cycled', { status: 'active' }, 'active'],
    ['subscription.uncanceled', { status: 'active', cancel_at_period_end: false }, 'active'],
    ['subscription.resumed', { status: 'active' }, 'active'],
    ['subscription.created', { status: 'trialing' }, 'active'],
    ['subscription.canceled', { status: 'active', cancel_at_period_end: true }, 'canceled_at_period_end'],
    ['subscription.updated', { status: 'active', cancel_at_period_end: true }, 'canceled_at_period_end'],
    // UNVERIFIED reading: `canceled` without `ended_at` keeps access until the period end; only revoke ends it.
    ['subscription.canceled', { status: 'canceled', cancel_at_period_end: true }, 'canceled_at_period_end'],
    ['subscription.revoked', { status: 'canceled', ended_at: new Date(T0).toISOString() }, 'ended'],
    ['subscription.revoked', { status: 'active' }, 'ended'],
    ['subscription.updated', { status: 'canceled', ended_at: new Date(T0).toISOString() }, 'ended'],
    ['subscription.updated', { status: 'incomplete_expired' }, 'ended'],
    ['subscription.past_due', { status: 'past_due' }, 'past_due'],
    ['subscription.updated', { status: 'unpaid' }, 'past_due'],
    ['subscription.paused', { status: 'paused' }, 'paused'],
    ['subscription.created', { status: 'incomplete' }, 'pending'],
    ['subscription.updated', { status: 'trial_ended' }, 'pending'],
  ];
  it.each(table)('%s with %j -> %s', (type, data, expected) => {
    expect(event(type, data).status).toBe(expected);
  });

  it('an ended_at in the future does not end the subscription yet', () => {
    expect(event('subscription.updated', { status: 'active', ended_at: new Date(T0 + DAY * 1000).toISOString() }).status).toBe('active');
  });

  it('an unknown status is rejected, not guessed', () => {
    expect(parse(polarPayload('subscription.updated', { data: { status: 'frobnicated' } }))).toMatchObject({ kind: 'ignored', outcome: 'ignored_invalid_payload' });
    expect(mapPolarStatus('subscription.updated', { status: 5 }, T0)).toBeNull();
  });
});

describe('Polar adapter: field extraction', () => {
  it('maps ids, customer data, product, period end and event time', () => {
    const e = event('subscription.active', {}, {});
    expect(e).toEqual({
      provider: 'polar',
      eventId: 'evt_1',
      eventType: 'subscription.active',
      occurredAtMs: T0,
      customerRef: CUSTOMER_REF,
      email: 'buyer@acme.example',
      name: 'Acme Corp', // billing_name wins over name
      productRef: PRODUCT_DEV,
      subscriptionRef: SUB_REF,
      status: 'active',
      currentPeriodEnd: S0 + 30 * DAY,
    });
  });

  it('prefers billing_name, then name, then null; trims; ignores blanks', () => {
    const name = (customer: Json) => {
      const p = parse(polarPayload('subscription.active', { customer }));
      return p.kind === 'event' ? p.event.name : 'NOT AN EVENT';
    };
    expect(name({ billing_name: '  Acme  ' })).toBe('Acme');
    expect(name({ billing_name: null })).toBe('Jane Buyer');
    expect(name({ billing_name: '   ', name: 'Jane' })).toBe('Jane');
    expect(name({ billing_name: null, name: null })).toBeNull();
  });

  it('falls back to customer_id / product.id and to modified_at when the top-level fields are missing', () => {
    const payload = polarPayload('subscription.active');
    const data = payload['data'] as Json;
    delete data['customer'];
    delete data['product_id'];
    delete payload['timestamp'];
    const p = parse(payload);
    expect(p).toMatchObject({ kind: 'event', event: { customerRef: CUSTOMER_REF, productRef: PRODUCT_DEV, occurredAtMs: T0, email: null, name: null } });
  });

  it('reads fractional seconds with microseconds and an offset-less timestamp as UTC (UNVERIFIED)', () => {
    const e = event('subscription.active', { current_period_end: '2027-01-11T10:00:00.123456' }, { timestamp: '2026-12-12T10:00:00.123456+00:00' });
    expect(e.currentPeriodEnd).toBe(Date.UTC(2027, 0, 11, 10, 0, 0) / 1000);
    expect(e.occurredAtMs).toBe(T0 + 123);
  });

  it('canceled_at_period_end never exceeds ends_at; other statuses ignore ends_at', () => {
    const end = new Date(T0 + 10 * DAY * 1000).toISOString();
    expect(event('subscription.canceled', { status: 'active', cancel_at_period_end: true, ends_at: end }).currentPeriodEnd).toBe(S0 + 10 * DAY);
    expect(event('subscription.canceled', { status: 'active', cancel_at_period_end: true, ends_at: new Date(T0 + 90 * DAY * 1000).toISOString() }).currentPeriodEnd).toBe(S0 + 30 * DAY);
    expect(event('subscription.updated', { status: 'active', ends_at: end }).currentPeriodEnd).toBe(S0 + 30 * DAY);
    expect(event('subscription.canceled', { status: 'active', cancel_at_period_end: true, current_period_end: undefined, ends_at: end }).currentPeriodEnd).toBe(S0 + 10 * DAY);
  });

  it('a period end is optional for past_due / ended / paused / pending, required for active and canceled_at_period_end', () => {
    expect(event('subscription.past_due', { status: 'past_due', current_period_end: undefined }).currentPeriodEnd).toBeNull();
    expect(event('subscription.revoked', { status: 'canceled', current_period_end: undefined }).currentPeriodEnd).toBeNull();
    for (const data of [{ status: 'active' }, { status: 'active', cancel_at_period_end: true }]) {
      const p = parse(polarPayload('subscription.updated', { data: { ...data, current_period_end: undefined } }));
      expect(p, JSON.stringify(data)).toMatchObject({ kind: 'ignored', outcome: 'ignored_invalid_payload' });
    }
  });
});

describe('Polar adapter: events it does not act on', () => {
  it.each(['order.created', 'order.paid', 'customer.state_changed', 'benefit_grant.created', 'checkout.updated', 'subscription.migrated', 'subscription.unknown_future_event'])(
    '%s -> ignored_event_type',
    (type) => {
      expect(parse({ type, timestamp: new Date(T0).toISOString(), data: {} })).toEqual({ kind: 'ignored', eventId: 'evt_1', eventType: type, outcome: 'ignored_event_type' });
    },
  );

  it.each([
    ['not JSON', '{nope'],
    ['not UTF-8', '\u0000'],
    ['an array', '[]'],
    ['no type', '{"data":{}}'],
    ['a type that is not a string', '{"type":5}'],
  ])('%s -> ignored_invalid_payload or ignored_event_type, never an exception', (_n, body) => {
    const p = parse(body);
    expect(p.kind).toBe('ignored');
  });

  it('raw invalid UTF-8 bytes are an invalid payload', () => {
    const p = parsePolar({ headers: new Headers({ 'webhook-id': 'x' }), body: new Uint8Array([0xff, 0xfe, 0x7b]) });
    expect(p).toMatchObject({ kind: 'ignored', outcome: 'ignored_invalid_payload' });
  });

  it.each([
    ['missing data', (p: Json) => delete p['data']],
    ['data is a string', (p: Json) => (p['data'] = 'x')],
    ['no subscription id', (p: Json) => delete (p['data'] as Json)['id']],
    ['subscription id too long', (p: Json) => ((p['data'] as Json)['id'] = 'x'.repeat(129))],
    ['no customer id anywhere', (p: Json) => { delete (p['data'] as Json)['customer']; delete (p['data'] as Json)['customer_id']; }],
    ['no product anywhere', (p: Json) => { delete (p['data'] as Json)['product']; delete (p['data'] as Json)['product_id']; }],
    ['no usable time', (p: Json) => { delete p['timestamp']; delete (p['data'] as Json)['modified_at']; delete (p['data'] as Json)['created_at']; }],
    ['status missing', (p: Json) => delete (p['data'] as Json)['status']],
    ['period end garbage', (p: Json) => ((p['data'] as Json)['current_period_end'] = 'tomorrow')],
  ])('%s -> ignored_invalid_payload', (_n, mutate) => {
    const payload = polarPayload('subscription.updated');
    mutate(payload);
    expect(parse(payload)).toMatchObject({ kind: 'ignored', outcome: 'ignored_invalid_payload', eventType: expect.any(String) });
  });

  it('a hostile event type is stored as "unknown", never as free text', () => {
    expect(parse({ type: "x'; DROP TABLE audit;--", data: {} })).toMatchObject({ eventType: 'unknown', outcome: 'ignored_event_type' });
  });
});

describe('Polar adapter: configuration', () => {
  it('requires a secret of at least 16 characters', () => {
    expect(() => polarAdapter.requireConfig(whCfg())).not.toThrow();
    for (const secret of [undefined, '', 'whsec_short']) {
      expect(() => polarAdapter.requireConfig(whCfg({ POLAR_WEBHOOK_SECRET: secret })), String(secret)).toThrow(/POLAR_WEBHOOK_SECRET/);
    }
  });

  it('verify uses the secret from the environment', async () => {
    const body = new TextEncoder().encode('{}');
    await expect(polarAdapter.verify({ headers: new Headers(), body }, whCfg({ POLAR_WEBHOOK_SECRET: SECRET_STANDARD }), S0)).rejects.toThrow();
    await expect(polarAdapter.verify({ headers: new Headers(), body }, whCfg({ POLAR_WEBHOOK_SECRET: '' }), S0)).rejects.toThrow(/POLAR_WEBHOOK_SECRET/);
  });
});

describe('PRODUCT_PLAN_MAP', () => {
  it('parses dev and enterprise products', () => {
    const m = parseProductPlanMap('{"p1":"dev","p2":"enterprise"}');
    expect([...m]).toEqual([['p1', 'dev'], ['p2', 'enterprise']]);
    expect(parseProductPlanMap('{}').size).toBe(0);
  });

  it.each([
    ['unset', undefined],
    ['blank', '  '],
    ['not JSON', '{p1:dev}'],
    ['an array', '["p1"]'],
    ['null', 'null'],
    ['a string', '"dev"'],
    ['community', '{"p1":"community"}'],
    ['an unknown plan', '{"p1":"gold"}'],
    ['a non-string plan', '{"p1":2}'],
    ['an empty product id', '{"":"dev"}'],
    ['an over-long product id', `{"${'x'.repeat(129)}":"dev"}`],
  ])('%s is a configuration error', (_n, raw) => {
    expect(() => parseProductPlanMap(raw)).toThrow(ProductMapError);
  });

  it('a product id such as __proto__ is an ordinary key', () => {
    const m = parseProductPlanMap('{"__proto__":"dev"}');
    expect(m.get('__proto__')).toBe('dev');
    expect(m.get('toString')).toBeUndefined();
  });
});

describe('licensee derivation for webhook-created customers', () => {
  it('uses the name, else the email, else a fixed fallback', () => {
    expect(licenseeFor('Acme Corp', 'a@b.example')).toBe('Acme Corp');
    expect(licenseeFor(null, 'a@b.example')).toBe('a@b.example');
    expect(licenseeFor(null, null)).toBe(FALLBACK_LICENSEE);
    expect(licenseeFor('   ', '')).toBe(FALLBACK_LICENSEE);
  });

  it('truncates at a UTF-8 boundary instead of rejecting, and never exceeds 64 bytes', () => {
    const ascii = licenseeFor('A'.repeat(100), null);
    expect(ascii).toBe('A'.repeat(64));
    // 3-byte characters: 21 fit (63 bytes), the 22nd would cross 64
    const vi = licenseeFor('Công ty TNHH Phần mềm Hà Nội '.repeat(5), null);
    expect(new TextEncoder().encode(vi).length).toBeLessThanOrEqual(64);
    expect(vi.length).toBeGreaterThan(20);
    const han = licenseeFor('漢'.repeat(30), null);
    expect(han).toBe('漢'.repeat(21));
    expect(new TextEncoder().encode(han).length).toBe(63);
    // 4-byte characters (surrogate pairs) are dropped whole
    const emoji = licenseeFor('🔑'.repeat(20), null);
    expect(emoji).toBe('🔑'.repeat(16));
    expect(new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(new TextEncoder().encode(emoji))).toBe(emoji);
  });

  it('truncateUtf8 handles zero, exact fits and boundaries', () => {
    expect(truncateUtf8('abc', 0)).toBe('');
    expect(truncateUtf8('abc', 3)).toBe('abc');
    expect(truncateUtf8('aé', 2)).toBe('a'); // é is 2 bytes
    expect(truncateUtf8('aé', 3)).toBe('aé');
  });

  it('control characters become spaces and runs of spaces collapse', () => {
    expect(licenseeFor('Acme\u0000\n\tCorp', null)).toBe('Acme Corp');
    expect(licenseeFor('\u0000\u0001', 'x@y.example')).toBe('x@y.example');
    expect(licenseeFor('  a   b  ', null)).toBe('a b');
  });

  it('a name whose truncation leaves trailing whitespace is trimmed', () => {
    expect(licenseeFor(`${'a'.repeat(63)} bbbb`, null)).toBe('a'.repeat(63));
  });
});
