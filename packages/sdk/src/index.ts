export { initPdfSdk, initPdfSdkSync } from './_wasm';

export { PdfDocument } from './document';
export { PdfEditor } from './editor';
export { PdfRenderer } from './renderer';
export { PdfRenderWorker, RenderCancelledError } from './worker/client';
export type { RenderHandle, RenderWorkerOptions, WorkerLike } from './worker/client';
export type { WorkerPixels } from './worker/protocol';
export { PdfWriter } from './writer';

export { PdfError, PdfParseError, PdfRenderError, PdfEditError, PdfSearchError, PdfLicenseError } from './errors';
export type { LicenseErrorKind } from './errors';

export { activateLicense, currentLicenseInfo, currentLicenseTier, isPdfEncrypted, availableFonts, registerFont, initLogging } from './license';

export { openDocument, openEditor } from './memory';
export { openRemote } from './remote';
export type { RemoteOpenOptions } from './remote';

export type {
  PdfMetadata, OutlineItem, TextSpan, Annotation, PageSize, PageGeometry,
  SearchMatch, SearchOptions, FormField, FormFieldInfo, MarkupKind, MarkupAnnotation, MarkupOptions, MarkupPatch, EditBlock, EditState, EditStyle, TextEditCommitResult, LicenseInfo,
} from './types';
export type { RenderOptions, PageImageData } from './renderer';
export type { TextBoxOptions, StrokeOptions, EditBlockImageData, PageImageData as EditorPageImageData } from './editor';
export { buildSignOptionsJson, bytesToBase64, createSyncXhrTransport, SIGNATURES_MISSING } from './signing';
export type { SignOptions, FetchTransport, SignatureVerification, SigningWasm, PadesLevel } from './signing';
