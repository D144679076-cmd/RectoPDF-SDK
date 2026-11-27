import { EDITOR_BASE, FREE_APP_LICENSE_KEY, QUOTA_URL } from '../../recto';

/** Response of POST /quota/claim (apps/quota-worker in the product repo). */
export interface ClaimResult { allowed: boolean; remaining: number; used: number; limit: number; resetAt: string }
export interface FreeAppConfig { licenseKey: string; quotaUrl: string; base: string }
export interface BeforeEditContext { docHash: string; fileName?: string }

declare global {
  interface Window {
    /** Test hook: lets the e2e suite inject a test-signed key and a local quota server. Unset in production. */
    __RECTO_FREE_APP__?: Partial<FreeAppConfig>;
  }
}

/** Build-time config from recto.ts, optionally overridden by `window.__RECTO_FREE_APP__` (tests). */
export function resolveConfig(): FreeAppConfig {
  const o = (typeof window !== 'undefined' && window.__RECTO_FREE_APP__) || {};
  return {
    licenseKey: o.licenseKey ?? FREE_APP_LICENSE_KEY,
    quotaUrl: (o.quotaUrl ?? QUOTA_URL).replace(/\/+$/, ''),
    base: o.base ?? EDITOR_BASE,
  };
}

/** Editing needs both a key and a quota server: without the server the limit cannot be enforced (fail-closed). */
export function isConfigured(c: FreeAppConfig): boolean {
  return c.licenseKey !== '' && c.quotaUrl !== '';
}

/**
 * Ask the quota server to count an edit of the file with this SHA-256.
 * Throws on any network error, timeout, non-200 status or malformed answer, so the caller can fail closed.
 */
export async function claimEdit(quotaUrl: string, docHash: string, timeoutMs = 8000): Promise<ClaimResult> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${quotaUrl}/quota/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docHash }),
      signal: ctrl.signal,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`quota server answered ${res.status}`);
    const j = (await res.json()) as Partial<ClaimResult>;
    if (typeof j.allowed !== 'boolean' || typeof j.remaining !== 'number' || typeof j.limit !== 'number') {
      throw new Error('unexpected quota response');
    }
    return { allowed: j.allowed, remaining: j.remaining, used: j.used ?? j.limit - j.remaining, limit: j.limit, resetAt: j.resetAt ?? '' };
  } finally {
    clearTimeout(timer);
  }
}
