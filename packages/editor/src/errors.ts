/**
 * `engine`: the WASM engine failed to download or instantiate (bad `wasm-url`, blocked,
 * unsupported browser) — not a problem with the PDF itself.
 */
export type PdfEditorErrorCode = 'fetch' | 'engine' | 'parse' | 'password' | 'save' | 'license' | 'render' | 'search' | 'pages' | 'sign';

/** `detail` of the `error` event. */
export interface PdfEditorErrorDetail {
  error: unknown;
  code: PdfEditorErrorCode;
  message: string;
  /** For `code: 'license'`: the engine's rejection reason (`expired`, `wrong_domain`, `v1_format`, `bad_signature`, ...). */
  licenseKind?: string;
}
