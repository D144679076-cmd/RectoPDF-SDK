export type PdfEditorErrorCode = 'fetch' | 'parse' | 'password' | 'save' | 'license' | 'render' | 'search';

/** `detail` of the `error` event. */
export interface PdfEditorErrorDetail {
  error: unknown;
  code: PdfEditorErrorCode;
  message: string;
}
