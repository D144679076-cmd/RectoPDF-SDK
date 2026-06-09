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

/** Wraps a raw JsError from WASM into a typed PdfError subclass and throws it. */
export function wrapWasmError(e: unknown, cls: new (msg: string, cause?: unknown) => PdfError = PdfError): never {
  const msg = e instanceof Error ? e.message : String(e);
  throw new cls(msg, e);
}
