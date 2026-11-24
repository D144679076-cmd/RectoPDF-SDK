export { default as PdfViewer } from './PdfViewer.vue';
export { default as PdfPage } from './PdfPage.vue';
export { default as PdfThumbnails } from './PdfThumbnails.vue';
export { default as PdfSearchPanel } from './PdfSearchPanel.vue';
export { default as AnnotationLayer } from './AnnotationLayer.vue';
export { default as FormLayer } from './FormLayer.vue';
export { default as Toolbar } from './Toolbar.vue';

export { usePdfDocument } from './composables/usePdfDocument';
export { usePdfRenderer } from './composables/usePdfRenderer';
export { useSearch } from './composables/useSearch';
export type { UsePdfDocumentResult } from './composables/usePdfDocument';
export type { SearchResult } from './composables/useSearch';

export { default as PdfEditor } from './PdfEditor.vue';
