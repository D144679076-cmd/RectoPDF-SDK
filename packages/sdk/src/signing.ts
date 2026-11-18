/**
 * Digital-signing glue for the WASM PAdES/LTV surface (Phase E).
 *
 * Pure TypeScript — no wasm imports, so the option-building helpers are
 * unit-testable without instantiating the module. The actual `sign_pdf_*`
 * methods only exist on wasm builds compiled with the `signatures` feature;
 * `PdfEditor` checks for them at call time and throws a typed error otherwise.
 */

/** PAdES baseline profile levels (ETSI EN 319 142-1). */
export type PadesLevel = 'B-B' | 'B-T' | 'B-LT' | 'B-LTA';

/** Signing options passed to {@link PdfEditor.signPdf} / {@link PdfEditor.signPdfWithTransport}. */
export interface SignOptions {
  /** Widget rectangle `[x1, y1, x2, y2]` in PDF user space (required). */
  rect: [number, number, number, number];
  /** PDF field name (`/T`). Default `"Sig1"`. */
  fieldName?: string;
  /** 0-based page index for the widget. Default `0`. */
  pageIndex?: number;
  reason?: string;
  location?: string;
  contactInfo?: string;
  /** Embed a `/DSS` with the certificate pool (PAdES B-LT and beyond). */
  ltv?: boolean;
  /** CRL DERs for the `/DSS /CRLs` pool — base64 strings or raw bytes. */
  ltvCrls?: Array<string | Uint8Array>;
  /** OCSP response DERs for the `/DSS /OCSPs` pool — base64 or raw bytes. */
  ltvOcsps?: Array<string | Uint8Array>;
  /** Signer chain certificates (intermediates/root) embedded in the CMS — base64 or raw bytes. */
  chainCerts?: Array<string | Uint8Array>;
  /** RFC 3161 TSA endpoint — enables the sign-time content timestamp (B-T+). Requires a transport. */
  tsaUrl?: string;
  /** Target PAdES level; validated against the provided inputs (never silently downgraded). */
  padesLevel?: PadesLevel;
}

/**
 * Synchronous fetch callback performed by the host during signing/verification:
 * `(url, method, contentType, body?) => Uint8Array`.
 *
 * The Rust `HttpTransport` trait is synchronous, so the callback must block
 * until the response bytes are available — browsers only offer that via a
 * **synchronous** `XMLHttpRequest` (see {@link createSyncXhrTransport}).
 * Throws on HTTP errors; the Rust side turns a JS throw into a typed error.
 */
export type FetchTransport = (url: string, method: string, contentType: string, body?: Uint8Array) => Uint8Array;

/** One entry of the `verifySignatures()` JSON result. */
export interface SignatureVerification {
  field_name: string;
  valid: boolean;
  covers_whole_file: boolean;
  signer_name?: string;
  error?: string;
  timestamp?: string;
  timestamp_trusted?: boolean;
  chain_valid?: boolean;
  chain_complete?: boolean;
  chain_len?: number;
  revocation: 'good' | 'revoked' | 'unknown';
  /** Derived PAdES baseline profile — only what the file's material proves. */
  pades_level: PadesLevel;
  /** `true` for ETSI.RFC3161 archive-timestamp (DocTimeStamp) entries. */
  doc_timestamp: boolean;
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Base64-encode bytes without depending on `btoa`/`Buffer` (works in browser + node). */
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : undefined;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : undefined;
    out += B64_CHARS[b0 >> 2];
    out += B64_CHARS[((b0 & 0x03) << 4) | (b1 === undefined ? 0 : b1 >> 4)];
    out += b1 === undefined ? '=' : B64_CHARS[((b1 & 0x0f) << 2) | (b2 === undefined ? 0 : b2 >> 6)];
    out += b2 === undefined ? '=' : B64_CHARS[b2 & 0x3f];
  }
  return out;
}

function b64(value: string | Uint8Array): string {
  return typeof value === 'string' ? value : bytesToBase64(value);
}

/**
 * Build the sign-options JSON consumed by the wasm `sign_pdf_with_options*`
 * methods (see Rust `signatures::options_json` for the exact schema).
 *
 * @throws if `rect` is missing or not 4 numbers — placement is never guessed.
 */
export function buildSignOptionsJson(options: SignOptions): string {
  const { rect } = options;
  if (!Array.isArray(rect) || rect.length !== 4 || rect.some((n) => typeof n !== 'number' || Number.isNaN(n))) {
    throw new Error('SignOptions.rect must be [x1, y1, x2, y2] (numbers)');
  }
  const parts: string[] = [`"rect":[${rect.join(',')}]`];
  if (options.fieldName !== undefined) parts.push(`"field_name":${JSON.stringify(options.fieldName)}`);
  if (options.pageIndex !== undefined) parts.push(`"page_index":${options.pageIndex}`);
  if (options.reason !== undefined) parts.push(`"reason":${JSON.stringify(options.reason)}`);
  if (options.location !== undefined) parts.push(`"location":${JSON.stringify(options.location)}`);
  if (options.contactInfo !== undefined) parts.push(`"contact_info":${JSON.stringify(options.contactInfo)}`);
  if (options.ltv !== undefined) parts.push(`"ltv":${options.ltv}`);
  if (options.ltvCrls?.length) {
    parts.push(`"ltv_crls":[${options.ltvCrls.map((c) => JSON.stringify(b64(c))).join(',')}]`);
  }
  if (options.ltvOcsps?.length) {
    parts.push(`"ltv_ocsps":[${options.ltvOcsps.map((c) => JSON.stringify(b64(c))).join(',')}]`);
  }
  if (options.chainCerts?.length) {
    parts.push(`"chain_certs":[${options.chainCerts.map((c) => JSON.stringify(b64(c))).join(',')}]`);
  }
  if (options.tsaUrl !== undefined) parts.push(`"tsa_url":${JSON.stringify(options.tsaUrl)}`);
  if (options.padesLevel !== undefined) parts.push(`"pades_level":${JSON.stringify(options.padesLevel)}`);
  return `{${parts.join(',')}}`;
}

/**
 * A {@link FetchTransport} backed by a **synchronous** `XMLHttpRequest`
 * (the only blocking HTTP primitive browsers expose — required because the
 * Rust `HttpTransport` interface is synchronous).
 *
 * Throws on non-2xx responses so the Rust side fails closed.
 */
export function createSyncXhrTransport(): FetchTransport {
  return (url, method, contentType, body) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, /* async */ false);
    if (contentType) xhr.setRequestHeader('Content-Type', contentType);
    xhr.responseType = 'arraybuffer';
    // `Uint8Array` is a valid `BufferSource` at runtime; the cast bridges a
    // lib.dom/TS generic-array typing gap (`ArrayBufferLike` vs `ArrayBuffer`).
    xhr.send(body ? (body as unknown as XMLHttpRequestBodyInit) : null);
    if (xhr.status < 200 || xhr.status >= 300) {
      throw new Error(`fetch transport: ${method} ${url} failed with HTTP ${xhr.status}`);
    }
    return new Uint8Array(xhr.response as ArrayBuffer);
  };
}

/**
 * The optional wasm methods provided by a `signatures`-enabled build.
 * Absent from the default `wasm-render`/`wasm-no-js` pkg builds.
 */
export interface SigningWasm {
  sign_pdf_with_options?: (privateKey: Uint8Array, cert: Uint8Array, optionsJson: string) => Uint8Array;
  sign_pdf_with_options_and_transport?: (
    privateKey: Uint8Array,
    cert: Uint8Array,
    optionsJson: string,
    transport: FetchTransport,
  ) => Uint8Array;
  verify_signatures?: () => string;
  verify_signatures_with_transport?: (transport: FetchTransport) => string;
}

/** Error message when the wasm build lacks the signatures feature. */
export const SIGNATURES_MISSING =
  'signing APIs unavailable: build pdf-core with `--features wasm-render-no-js,signatures` (or wasm,signatures)';
