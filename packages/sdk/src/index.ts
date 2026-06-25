export { initPdfSdk, initPdfSdkSync } from './_wasm';

export { PdfDocument } from './document';
export { PdfEditor } from './editor';
export { PdfRenderer } from './renderer';
export { PdfWriter } from './writer';

export { PdfError, PdfParseError, PdfRenderError, PdfEditError } from './errors';

export { activateLicense, currentLicenseInfo, currentLicenseTier, isPdfEncrypted, availableFonts, initLogging } from './license';

export { openDocument, openEditor } from './memory';
export { openRemote } from './remote';
export type { RemoteOpenOptions } from './remote';

export type {
  PdfMetadata, OutlineItem, TextSpan, Annotation, PageSize,
  SearchMatch, FormField, EditBlock, EditState, TextEditCommitResult, LicenseInfo,
} from './types';
export type { RenderOptions, PageImageData } from './renderer';
export type { TextBoxOptions, StrokeOptions, EditBlockImageData, PageImageData as EditorPageImageData } from './editor';
