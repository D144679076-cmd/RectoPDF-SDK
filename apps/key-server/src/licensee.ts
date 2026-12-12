/** Licensee text for webhook-created customers. */

import { MAX_LICENSEE_BYTES } from './license';

const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f]+/g;
/** Used when the provider gives neither a name nor an email. */
export const FALLBACK_LICENSEE = 'Recto customer';

/**
 * Cut `s` to at most `maxBytes` bytes of UTF-8 without splitting a code point (a surrogate pair or a
 * multi-byte character is dropped whole, never cut in half).
 */
export function truncateUtf8(s: string, maxBytes: number): string {
  const enc = new TextEncoder();
  let out = '';
  let used = 0;
  for (const ch of s) {
    const n = enc.encode(ch).length;
    if (used + n > maxBytes) break;
    out += ch;
    used += n;
  }
  return out;
}

/** Control characters become single spaces, runs of whitespace collapse, ends are trimmed. */
function clean(s: string): string {
  return s.replace(CONTROL_RE, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * The licensee (the key's holder name, 1..=64 bytes of UTF-8) of a customer created by a webhook:
 * the provider's name/company, else the email, else {@link FALLBACK_LICENSEE}. Unlike `POST /v1/community`
 * a webhook cannot be rejected (the customer has already paid), so a long value is TRUNCATED at a code
 * point boundary instead of refused.
 */
export function licenseeFor(name: string | null, email: string | null): string {
  for (const candidate of [name, email]) {
    if (candidate === null) continue;
    const cut = truncateUtf8(clean(candidate), MAX_LICENSEE_BYTES).trim();
    if (cut.length > 0) return cut;
  }
  return FALLBACK_LICENSEE;
}
