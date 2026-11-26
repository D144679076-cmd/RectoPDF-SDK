export class PdfError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'PdfError';
  }
}

export class PdfParseError extends PdfError {
  constructor(message: string, cause?: unknown) {
    super(message, cause);
    this.name = 'PdfParseError';
  }
}

export class PdfRenderError extends PdfError {
  constructor(message: string, cause?: unknown) {
    super(message, cause);
    this.name = 'PdfRenderError';
  }
}

export class PdfEditError extends PdfError {
  constructor(message: string, cause?: unknown) {
    super(message, cause);
    this.name = 'PdfEditError';
  }
}

/** Thrown when a text search fails (engine error or malformed engine output). */
export class PdfSearchError extends PdfError {
  /** Machine-readable failure kind. */
  readonly kind = 'search' as const;
  /** Alias of `kind`, matching the `code` field used by editor error events. */
  readonly code = 'search' as const;
  constructor(message: string, cause?: unknown) {
    super(message, cause);
    this.name = 'PdfSearchError';
  }
}

/** Why a license key was rejected (stable codes from the Rust engine). */
export type LicenseErrorKind =
  | 'malformed'
  | 'v1_format'
  | 'bad_signature'
  | 'expired'
  | 'wrong_domain'
  | 'domain_unavailable'
  | 'already_activated'
  | 'no_release_key'
  | 'unknown';

const LICENSE_KINDS: ReadonlySet<string> = new Set([
  'malformed', 'v1_format', 'bad_signature', 'expired', 'wrong_domain', 'domain_unavailable', 'already_activated', 'no_release_key',
]);

/** Thrown by `activateLicense` when the engine rejects a key. */
export class PdfLicenseError extends PdfError {
  /** Machine-readable rejection reason. */
  readonly kind: LicenseErrorKind;
  /** `license_<kind>`, matching the `code` field used by other typed errors. */
  readonly code: `license_${LicenseErrorKind}`;
  constructor(kind: LicenseErrorKind, message: string, cause?: unknown) {
    super(message, cause);
    this.name = 'PdfLicenseError';
    this.kind = kind;
    this.code = `license_${kind}`;
  }
}

/**
 * Convert an engine license failure (message `"[license:<kind>] <text>"`) into a
 * {@link PdfLicenseError}. Messages without the token map to kind `unknown`.
 */
export function toLicenseError(e: unknown): PdfLicenseError {
  if (e instanceof PdfLicenseError) return e;
  const raw = e instanceof Error ? e.message : String(e);
  const m = /^\s*(?:Error:\s*)?\[license:([a-z0-9_]+)\]\s*([\s\S]*)$/.exec(raw);
  if (m && LICENSE_KINDS.has(m[1]!)) return new PdfLicenseError(m[1] as LicenseErrorKind, m[2]!.trim(), e);
  return new PdfLicenseError('unknown', raw, e);
}

/** Wraps a raw JsError from WASM into a typed PdfError subclass and throws it. */
export function wrapWasmError(e: unknown, cls: new (msg: string, cause?: unknown) => PdfError = PdfError): never {
  const msg = e instanceof Error ? e.message : String(e);
  throw new cls(msg, e);
}
