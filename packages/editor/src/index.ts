import { defineEditor } from './element';

export { PdfEditorElement, defineEditor } from './element';
export type { PdfEditorErrorCode, PdfEditorErrorDetail } from './errors';
export { registerTool, registeredTools } from './tools';
export type { ToolDef } from './tools';
export { registerIcon } from './icons';
export { createTranslator, SUPPORTED_LANGS } from './i18n';
export type { StringKey, Strings, Translate } from './i18n';
export type { BeforeEditContext, BeforeEditHook, EditBlockedDetail } from './gate';
export type { EditorState } from './state';

defineEditor();

declare global {
  interface HTMLElementTagNameMap {
    'pdf-editor': import('./element').PdfEditorElement;
  }
}
