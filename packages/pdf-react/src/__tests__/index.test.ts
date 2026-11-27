import { describe, expect, it, vi } from 'vitest';

// The index pulls in the <pdf-editor> wrapper; stub the element so no WASM loads.
vi.mock('@rectopdf/editor', () => ({}));

import * as api from '../index';

describe('package index', () => {
  it('exports components, hooks and the editor wrapper', () => {
    for (const name of [
      'PdfViewer', 'PdfPage', 'PdfThumbnails', 'PdfSearchPanel', 'AnnotationLayer', 'FormLayer', 'Toolbar',
      'usePdfDocument', 'usePdfRenderer', 'useSearch', 'PdfEditor',
    ]) {
      expect(api).toHaveProperty(name);
      expect((api as Record<string, unknown>)[name]).toBeTypeOf(name === 'PdfEditor' ? 'object' : 'function');
    }
  });
});
