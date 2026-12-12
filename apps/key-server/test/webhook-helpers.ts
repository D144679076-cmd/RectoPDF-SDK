/**
 * Test helpers for the payment webhook (task K2).
 *
 * `signWebhook` is the SIGNING side of Standard Webhooks, written independently of `src/providers/` (it shares
 * no code with the verifier under test). The Polar payloads below are HAND-WRITTEN from the field names on
 * https://polar.sh/docs/api-reference/webhooks/subscription.updated (read 2026-12-12). They are NOT captured
 * from a real Polar delivery, so they prove the mapping against the documentation only.
 */

import { call, cfg, DAY, S0, T0 } from './helpers';
import type { Json } from './helpers';
import type { Env } from '../src/index';
import type { TokenDelivery, TokenMessage } from '../src/delivery';

/** A fake secret in the current Polar / Standard Webhooks form: `whsec_` + base64 of 24 fixed bytes. */
export const SECRET_STANDARD = `whsec_${btoa(String.fromCharCode(...Array.from({ length: 24 }, (_, i) => 100 + i)))}`;
/** A fake secret in Polar's original form (before 2026-09-08): the key is the UTF-8 bytes of the whole string. */
export const SECRET_LEGACY = 'whsec_polar_legacy_secret_for_tests_only_0123456789';
/** Another well-formed standard secret, to prove a wrong secret is refused. */
export const SECRET_OTHER = `whsec_${btoa(String.fromCharCode(...Array.from({ length: 24 }, (_, i) => 7 * i + 3)))}`;

export const PRODUCT_DEV = 'test-product-dev-0001';
export const PRODUCT_ENT = 'test-product-ent-0002';
export const PRODUCT_MAP = JSON.stringify({ [PRODUCT_DEV]: 'dev', [PRODUCT_ENT]: 'enterprise' });
export const CUSTOMER_REF = 'test-customer-0001';
export const SUB_REF = 'test-subscription-0001';

export type SigningScheme = 'standard' | 'legacy';

function b64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

/** `HMAC-SHA256(key, "<id>.<timestamp>.<body>")` as base64, key derived from `secret` per `scheme`. */
export async function signatureFor(secret: string, scheme: SigningScheme, id: string, timestamp: string | number, body: string): Promise<string> {
  const keyBytes =
    scheme === 'legacy'
      ? new TextEncoder().encode(secret)
      : Uint8Array.from(atob(secret.replace(/^whsec_/, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${id}.${timestamp}.${body}`));
  return b64(new Uint8Array(mac));
}

export interface SignOptions {
  secret?: string;
  scheme?: SigningScheme;
  id?: string;
  /** Seconds; default {@link S0}. */
  timestamp?: number;
}

let counter = 0;
/** A fresh delivery id. */
export function nextEventId(): string {
  counter += 1;
  return `evt_test_${counter.toString().padStart(6, '0')}`;
}

/** The three Standard Webhooks headers for `body`. */
export async function signWebhook(body: string, o: SignOptions = {}): Promise<Record<string, string>> {
  const id = o.id ?? nextEventId();
  const timestamp = o.timestamp ?? S0;
  const sig = await signatureFor(o.secret ?? SECRET_STANDARD, o.scheme ?? 'standard', id, timestamp, body);
  return { 'webhook-id': id, 'webhook-timestamp': String(timestamp), 'webhook-signature': `v1,${sig}` };
}

/** Env with the webhook secret and product map set (override or unset any field). */
export function whCfg(over: Partial<Env> = {}): Env {
  return cfg({ POLAR_WEBHOOK_SECRET: SECRET_STANDARD, PRODUCT_PLAN_MAP: PRODUCT_MAP, ...over });
}

const iso = (ms: number) => new Date(ms).toISOString();

export interface PolarOptions {
  /** Event time, epoch ms (the top-level `timestamp`); default {@link T0}. */
  at?: number;
  /** Fields merged into `data` (a key set to `undefined` is removed). */
  data?: Json;
  /** Fields merged into `data.customer` (a key set to `undefined` is removed). */
  customer?: Json;
}

function merge(base: Json, over: Json | undefined): Json {
  const out = { ...base, ...over };
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
  return out;
}

/** A hand-written Polar subscription webhook payload (see the file comment: not a captured delivery). */
export function polarPayload(type: string, o: PolarOptions = {}): Json {
  const at = o.at ?? T0;
  const customer = merge({ id: CUSTOMER_REF, email: 'buyer@acme.example', name: 'Jane Buyer', billing_name: 'Acme Corp', external_id: null }, o.customer);
  const data = merge(
    {
      id: SUB_REF,
      created_at: iso(T0 - DAY * 1000),
      modified_at: iso(at),
      status: 'active',
      current_period_start: iso(T0),
      current_period_end: iso(T0 + 30 * DAY * 1000),
      cancel_at_period_end: false,
      canceled_at: null,
      started_at: iso(T0 - DAY * 1000),
      ends_at: null,
      ended_at: null,
      customer_id: customer['id'],
      product_id: PRODUCT_DEV,
      customer,
      product: { id: PRODUCT_DEV, name: 'Recto Dev' },
    },
    o.data,
  );
  return { type, timestamp: iso(at), api_version: '2026-10', data };
}

export interface SendOptions extends SignOptions {
  env?: Env;
  /** Raw body text; default `JSON.stringify(payload)`. */
  raw?: string;
  /** Headers to drop or replace after signing (value `undefined` removes the header). */
  headers?: Record<string, string | undefined>;
  /** Clock, epoch ms; default {@link T0}. */
  now?: number;
  delivery?: TokenDelivery;
}

/** POST a signed Polar payload to `/webhook/polar`. */
export async function sendPolar(payload: Json, o: SendOptions = {}) {
  const raw = o.raw ?? JSON.stringify(payload);
  const headers: Record<string, string> = { ...(await signWebhook(raw, o)) };
  for (const [k, v] of Object.entries(o.headers ?? {})) {
    if (v === undefined) delete headers[k];
    else headers[k] = v;
  }
  return { ...(await call('POST', '/webhook/polar', { raw, headers, env: o.env ?? whCfg(), now: o.now, delivery: o.delivery })), eventId: headers['webhook-id'] };
}

/** Convenience: send one hand-written subscription event. */
export function sendEvent(type: string, o: PolarOptions & SendOptions = {}) {
  return sendPolar(polarPayload(type, o), o);
}

/** A token delivery that records what it was given (the only delivery implementation in K2 tests). */
export class FakeDelivery implements TokenDelivery {
  readonly sent: TokenMessage[] = [];
  constructor(private readonly status: 'sent' | 'pending' = 'sent', private readonly failWith?: Error) {}
  async deliver(message: TokenMessage): Promise<{ status: 'sent' | 'pending' }> {
    this.sent.push(message);
    if (this.failWith) throw this.failWith;
    return { status: this.status };
  }
}
