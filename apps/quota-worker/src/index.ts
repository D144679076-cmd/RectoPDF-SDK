/**
 * Recto Free quota Worker: limits the hosted web app to 3 edited files per day per visitor.
 *
 * Privacy: the visitor IP is never stored. Only sha256(QUOTA_SALT + ip) is used in KV keys,
 * together with the SHA-256 hashes of the files edited that UTC day (no names, no content).
 */

export interface Env {
  QUOTA_KV: KVNamespace;
  /** Secret. Without it every claim fails with 500 (fail-closed). */
  QUOTA_SALT?: string;
  /** Comma-separated list of exact origins allowed to call the API, e.g. `https://recto.example`. */
  ALLOWED_ORIGINS?: string;
}

export const DAILY_LIMIT = 3;
/** Max claims per IP-hash per minute (approximate: KV is eventually consistent). */
export const RATE_LIMIT_PER_MINUTE = 30;
const DAY_TTL_SECONDS = 48 * 3600;
const MAX_BODY_BYTES = 1024;
const HASH_RE = /^[0-9a-f]{64}$/;

/** Clock injection point so tests can move across UTC days. */
export interface Deps {
  now: () => number;
}

/** UTC calendar day `YYYY-MM-DD` of an epoch-ms timestamp. */
export function utcDay(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** ISO timestamp of the next UTC midnight after `ms`. */
export function nextResetAt(ms: number): string {
  const d = new Date(ms);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)).toISOString();
}

/** Lowercase hex SHA-256 of a UTF-8 string. */
export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function allowedOrigins(env: Env): string[] {
  return (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  const h: Record<string, string> = { Vary: 'Origin' };
  if (origin && allowedOrigins(env).includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'POST, GET, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

function json(body: unknown, status: number, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra },
  });
}

async function readClaim(request: Request): Promise<string | null> {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return null;
  try {
    const body = JSON.parse(text) as { docHash?: unknown };
    if (typeof body.docHash !== 'string') return null;
    const h = body.docHash.toLowerCase();
    return HASH_RE.test(h) ? h : null;
  } catch {
    return null;
  }
}

/** Count this claim in the per-minute bucket; false when the caller is over the limit. */
async function underRateLimit(env: Env, ipHash: string, now: number): Promise<boolean> {
  const key = `r:${Math.floor(now / 60_000)}:${ipHash}`;
  const n = Number((await env.QUOTA_KV.get(key)) ?? '0');
  if (n >= RATE_LIMIT_PER_MINUTE) return false;
  await env.QUOTA_KV.put(key, String(n + 1), { expirationTtl: 120 });
  return true;
}

async function claim(request: Request, env: Env, deps: Deps, cors: Record<string, string>): Promise<Response> {
  const salt = env.QUOTA_SALT;
  if (!salt) return json({ error: 'misconfigured' }, 500, cors);
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return json({ error: 'no_client_ip' }, 400, cors);
  const docHash = await readClaim(request);
  if (!docHash) return json({ error: 'bad_request', message: 'docHash must be 64 hex characters' }, 400, cors);

  const now = deps.now();
  const ipHash = await sha256Hex(salt + ip);
  if (!(await underRateLimit(env, ipHash, now))) {
    return json({ error: 'rate_limited' }, 429, { ...cors, 'Retry-After': '60' });
  }

  const key = `q:${utcDay(now)}:${ipHash}`;
  const stored = await env.QUOTA_KV.get(key);
  let hashes: string[] = [];
  try {
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    if (Array.isArray(parsed)) hashes = parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    hashes = [];
  }

  let allowed = true;
  if (!hashes.includes(docHash)) {
    if (hashes.length >= DAILY_LIMIT) {
      allowed = false;
    } else {
      hashes.push(docHash);
      await env.QUOTA_KV.put(key, JSON.stringify(hashes), { expirationTtl: DAY_TTL_SECONDS });
    }
  }
  const used = hashes.length;
  return json({ allowed, remaining: DAILY_LIMIT - used, used, limit: DAILY_LIMIT, resetAt: nextResetAt(now) }, 200, cors);
}

/** Route one request. Exported for tests (with an injected clock). */
export async function handle(request: Request, env: Env, deps: Deps = { now: Date.now }): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  const cors = corsHeaders(origin, env);
  const originOk = 'Access-Control-Allow-Origin' in cors;

  if (url.pathname === '/quota/health' && request.method === 'GET') return json({ ok: true }, 200, cors);

  if (url.pathname === '/quota/claim') {
    if (request.method === 'OPTIONS') {
      return originOk ? new Response(null, { status: 204, headers: cors }) : json({ error: 'origin_not_allowed' }, 403);
    }
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST, OPTIONS' });
    if (!originOk) return json({ error: 'origin_not_allowed' }, 403);
    return claim(request, env, deps, cors);
  }
  return json({ error: 'not_found' }, 404, cors);
}

export default {
  fetch: (request: Request, env: Env): Promise<Response> => handle(request, env),
} satisfies ExportedHandler<Env>;
