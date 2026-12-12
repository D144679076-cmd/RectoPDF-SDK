import { env } from 'cloudflare:test';
import { fromHex } from '../src/crypto';
import { handle } from '../src/index';
import type { Env } from '../src/index';
import type { TokenDelivery } from '../src/delivery';
import type { Signer } from '../src/signer';

/** Documented public half of the committed TEST key (pdf-editor-rust-core/tests/fixtures/license/README.md). */
export const TEST_PUBKEY_HEX = 'e8f73b1da84debdf09a3b17c67ec0920de7dcce5fd6c307029e94a0cc1799a7d';
export const ADMIN = 'test-admin-token-0123456789abcdef';
/** Fixed test clock: 2026-12-12T10:00:00Z in epoch milliseconds. */
export const T0 = Date.UTC(2026, 11, 12, 10, 0, 0);
export const S0 = T0 / 1000;
export const DAY = 86_400;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Json = Record<string, any>;

/** Worker env wired to the local D1 and the committed TEST signing seed. */
export function cfg(over: Partial<Env> = {}): Env {
  return { DB: env.DB, SIGNING_KEY_SEED: env.TEST_SIGNING_SEED, ADMIN_TOKEN: ADMIN, ...over };
}

export interface CallOptions {
  body?: unknown;
  /** Raw request body text (overrides `body`). */
  raw?: string;
  /** Bearer token; `null`/absent = no Authorization header. */
  token?: string | null;
  /** Clock in epoch ms (default {@link T0}). */
  now?: number;
  env?: Env;
  headers?: Record<string, string>;
  signer?: Signer;
  delivery?: TokenDelivery;
}

/** Send one request through `handle` with an injected clock. */
export async function call(method: string, path: string, o: CallOptions = {}): Promise<{ res: Response; body: Json }> {
  const headers: Record<string, string> = { ...o.headers };
  if (o.token) headers['Authorization'] = `Bearer ${o.token}`;
  const text = o.raw ?? (o.body !== undefined ? JSON.stringify(o.body) : undefined);
  if (text !== undefined) headers['Content-Type'] = 'application/json';
  const res = await handle(new Request(`https://keys.test${path}`, { method, headers, body: text }), o.env ?? cfg(), {
    now: () => o.now ?? T0,
    signer: o.signer,
    delivery: o.delivery,
  });
  const out = await res.text();
  let body: Json;
  try {
    body = JSON.parse(out) as Json;
  } catch {
    body = { _raw: out };
  }
  return { res, body };
}

export const COMMUNITY_BODY = {
  email: 'dev@acme.example',
  org: 'Acme Corp',
  domains: ['app.acme.example', '*.acme.example'],
  revenueUnder100k: true,
};

export interface Created {
  token: string;
  subscriptionId: string;
  body: Json;
}

/** Community sign-up; throws when it is not 201. */
export async function signup(over: Json = {}, now = T0): Promise<Created> {
  const { res, body } = await call('POST', '/v1/community', { body: { ...COMMUNITY_BODY, ...over }, now });
  if (res.status !== 201) throw new Error(`signup failed: ${res.status} ${JSON.stringify(body)}`);
  return { token: body['token'], subscriptionId: body['subscriptionId'], body };
}

/** Admin-created subscription (default: dev plan, 90 days, one domain); throws when it is not 201. */
export async function adminSub(over: Json = {}, now = T0): Promise<Created> {
  const plan = over['plan'] ?? 'dev';
  const base: Json = {
    plan,
    email: 'ops@devco.example',
    org: 'Dev Co',
    periodEnd: new Date(now + 90 * DAY * 1000).toISOString(),
    ...(plan === 'enterprise' ? {} : { domains: ['app.devco.example'] }),
  };
  const { res, body } = await call('POST', '/admin/subscriptions', { body: { ...base, ...over }, token: ADMIN, now });
  if (res.status !== 201) throw new Error(`admin create failed: ${res.status} ${JSON.stringify(body)}`);
  return { token: body['token'], subscriptionId: body['subscriptionId'], body };
}

/** `POST /v1/refresh` for a device. */
export function refresh(token: string, deviceId: string, kind: 'seat' | 'server' = 'seat', now = T0) {
  return call('POST', '/v1/refresh', { token, body: { deviceId, kind }, now });
}

function b64urlDecode(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export interface DecodedKey {
  magic: string;
  tier: number;
  expiry: bigint;
  licensee: string;
  domains: string[];
  payload: Uint8Array;
  signature: Uint8Array;
}

/** Independent v2 key decoder (does not share code with the encoder under test). */
export function decodeKey(key: string): DecodedKey {
  const b = b64urlDecode(key);
  const dec = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const magic = dec.decode(b.slice(0, 3)) + b[3];
  const tier = b[4]!;
  const expiry = view.getBigUint64(5);
  let pos = 13;
  const nameLen = b[pos++]!;
  const licensee = dec.decode(b.slice(pos, pos + nameLen));
  pos += nameLen;
  const count = b[pos++]!;
  const domains: string[] = [];
  for (let i = 0; i < count; i++) {
    const len = b[pos++]!;
    domains.push(dec.decode(b.slice(pos, pos + len)));
    pos += len;
  }
  if (pos + 64 !== b.length) throw new Error(`key has ${b.length - pos} trailing/missing bytes, expected 64 (signature)`);
  return { magic, tier, expiry, licensee, domains, payload: b.slice(0, pos), signature: b.slice(pos) };
}

/** Verify a key's Ed25519 signature with a raw public key (default: the TEST public key). */
export async function verifyKey(key: string, publicKeyHex = TEST_PUBKEY_HEX): Promise<boolean> {
  const { payload, signature } = decodeKey(key);
  const pub = await crypto.subtle.importKey('raw', fromHex(publicKeyHex)!, { name: 'Ed25519' }, false, ['verify']);
  return crypto.subtle.verify({ name: 'Ed25519' }, pub, signature, payload);
}

export async function countRows(table: string, where = '1=1', ...params: unknown[]): Promise<number> {
  const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${where}`).bind(...params).first<{ n: number }>();
  return row?.n ?? -1;
}

/** Every row of every table as one JSON string, for "this text is stored nowhere" assertions. */
export async function dumpDb(): Promise<string> {
  const tables = ['customers', 'subscriptions', 'tokens', 'activations', 'domains', 'audit', 'webhook_events'];
  const out: Record<string, unknown[]> = {};
  for (const t of tables) out[t] = (await env.DB.prepare(`SELECT * FROM ${t}`).all()).results;
  return JSON.stringify(out);
}
