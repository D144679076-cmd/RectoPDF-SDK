import { PdfDocument } from './document';
import { PdfEditor } from './editor';

/**
 * Open a document in an explicit-resource-management (`using`) scope.
 *
 * ```ts
 * using doc = openDocument(bytes);
 * // doc is freed at end of block
 * ```
 */
export function openDocument(bytes: Uint8Array): PdfDocument {
  return PdfDocument.open(bytes);
}

/**
 * Open an editor in an explicit-resource-management (`using`) scope.
 *
 * ```ts
 * using editor = openEditor(bytes);
 * ```
 */
export function openEditor(bytes: Uint8Array): PdfEditor {
  return PdfEditor.open(bytes);
}
