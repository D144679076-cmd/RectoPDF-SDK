/**
 * Domain pattern validation, identical to the engine's `is_valid_domain_pattern`
 * (`pdf-editor-rust-core/src/license/domain.rs`): lowercase `[a-z0-9-]` labels separated by dots,
 * optionally prefixed by `*.`, 1..=253 bytes, no empty labels, labels of 1..=63 bytes that neither
 * start nor end with `-`.
 */

const LABEL_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

/** True when `p` is a legal license domain pattern (exact host or `*.host`, already lowercase). */
export function isValidDomainPattern(p: string): boolean {
  const body = p.startsWith('*.') ? p.slice(2) : p;
  if (p.length === 0 || p.length > 253 || body.length === 0) return false;
  return body.split('.').every((label) => label.length <= 63 && LABEL_RE.test(label));
}

export type DomainListError = 'not_array' | 'count' | 'not_string' | 'invalid_pattern' | 'duplicate';

/**
 * Validate a user-supplied domain list: an array of `min..=max` distinct, valid, lowercase patterns.
 * Returns the list on success or a short error code (the caller maps it to an HTTP error).
 * Patterns are NOT normalised: what is accepted is exactly what ends up in the key.
 */
export function validateDomainList(
  value: unknown,
  min: number,
  max: number,
): { ok: true; domains: string[] } | { ok: false; error: DomainListError; detail?: string } {
  if (!Array.isArray(value)) return { ok: false, error: 'not_array' };
  if (value.length < min || value.length > max) return { ok: false, error: 'count' };
  const seen = new Set<string>();
  for (const d of value) {
    if (typeof d !== 'string') return { ok: false, error: 'not_string' };
    if (!isValidDomainPattern(d)) return { ok: false, error: 'invalid_pattern', detail: d.slice(0, 80) };
    if (seen.has(d)) return { ok: false, error: 'duplicate', detail: d };
    seen.add(d);
  }
  return { ok: true, domains: [...value] as string[] };
}
