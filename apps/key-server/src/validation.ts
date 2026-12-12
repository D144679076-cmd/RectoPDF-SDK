/** Request-field validation shared by the sign-up and admin endpoints. All failures are 400 HttpErrors. */

import { validateDomainList } from './domains';
import { HttpError } from './http';
import { MAX_LICENSEE_BYTES } from './license';

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const CONTROL_RE = /[\u0000-\u001f\u007f]/;

/** A plausible email address (no verification): one `@`, a dotted domain, at most 254 characters. */
export function parseEmail(v: unknown): string {
  if (typeof v !== 'string') throw new HttpError(400, 'invalid_email', 'email must be a string');
  const email = v.trim();
  if (email.length > 254 || !EMAIL_RE.test(email)) throw new HttpError(400, 'invalid_email', 'email is not a valid address');
  return email;
}

/** The trimmed email when it looks like an address (same rule as {@link parseEmail}), else `null`. Never throws. */
export function plausibleEmail(v: string | null): string | null {
  if (v === null) return null;
  const email = v.trim();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : null;
}

/**
 * The organisation name. It becomes the key's licensee, so it must fit the key format:
 * 1..=64 bytes of UTF-8 without control characters (rejected, never silently truncated).
 */
export function parseOrg(v: unknown): string {
  if (typeof v !== 'string') throw new HttpError(400, 'invalid_org', 'org must be a string');
  const org = v.trim();
  if (org.length === 0 || CONTROL_RE.test(org)) throw new HttpError(400, 'invalid_org', 'org must be non-empty text without control characters');
  if (new TextEncoder().encode(org).length > MAX_LICENSEE_BYTES) {
    throw new HttpError(400, 'invalid_org', `org must be at most ${MAX_LICENSEE_BYTES} bytes of UTF-8`);
  }
  return org;
}

/** A domain list of `min..=max` distinct lowercase patterns (exact host or `*.host`). */
export function parseDomains(v: unknown, min: number, max: number): string[] {
  const r = validateDomainList(v, min, max);
  if (r.ok) return r.domains;
  const why: Record<typeof r.error, string> = {
    not_array: 'domains must be an array of strings',
    count: `domains must contain ${min === max ? min : `${min} to ${max}`} entries`,
    not_string: 'every domain must be a string',
    invalid_pattern: `invalid domain pattern '${r.detail ?? ''}': use a lowercase host (app.example.com) or *.host`,
    duplicate: `duplicate domain '${r.detail ?? ''}'`,
  };
  throw new HttpError(400, 'invalid_domains', why[r.error]);
}
