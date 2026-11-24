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

/** Wraps a raw JsError from WASM into a typed PdfError subclass and throws it. */
export function wrapWasmError(e: unknown, cls: new (msg: string, cause?: unknown) => PdfError = PdfError): never {
  const msg = e instanceof Error ? e.message : String(e);
  throw new cls(msg, e);
}
