import { describe, it, expect, beforeAll } from 'vitest';
import { initPdfSdkSync } from '../_wasm';
import { PdfDocument } from '../document';
import { PdfParseError, PdfSearchError } from '../errors';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const FIXTURES = resolve(__dirname, '../../../../pdf-editor-rust-core/tests/fixtures');
const WASM     = resolve(__dirname, '../../../../web-editor/src/pkg/rectopdf_bg.wasm');

const fixture = (name: string) => new Uint8Array(readFileSync(resolve(FIXTURES, name)));

beforeAll(() => {
  initPdfSdkSync(readFileSync(WASM));
});

describe('PdfDocument', () => {
  it('opens minimal.pdf and returns page count', () => {
    using doc = PdfDocument.open(fixture('minimal.pdf'));
    expect(doc.pageCount()).toBe(1);
  });

  it('returns positive page size for page 0', () => {
    using doc = PdfDocument.open(fixture('minimal.pdf'));
    const size = doc.pageSize(0);
    expect(size.widthPt).toBeGreaterThan(0);
    expect(size.heightPt).toBeGreaterThan(0);
  });

  it('throws PdfParseError on garbage bytes', () => {
    expect(() => PdfDocument.open(new Uint8Array([0, 1, 2, 3]))).toThrow(PdfParseError);
  });

  it('returns defined metadata without throwing', () => {
    using doc = PdfDocument.open(fixture('minimal.pdf'));
    const meta = doc.getMetadata();
    expect(meta).toBeDefined();
  });

  it('returns an array from getOutline', () => {
    using doc = PdfDocument.open(fixture('minimal.pdf'));
    expect(Array.isArray(doc.getOutline())).toBe(true);
  });

  it('returns an array from listAnnotations', () => {
    using doc = PdfDocument.open(fixture('minimal.pdf'));
    expect(Array.isArray(doc.listAnnotations(0))).toBe(true);
  });

  it('search returns an array or throws license error', () => {
    using doc = PdfDocument.open(fixture('multipage.pdf'));
    try {
      const results = doc.search('test');
      expect(Array.isArray(results)).toBe(true);
    } catch (e) {
      expect((e as Error).message).toMatch(/license/i);
    }
  });

  it('search results have correct shape when licensed', () => {
    using doc = PdfDocument.open(fixture('multipage.pdf'));
    try {
      const results = doc.search('the');
      for (const r of results) {
        expect(typeof r.pageIndex).toBe('number');
        expect(typeof r.text).toBe('string');
        expect(Array.isArray(r.bounds)).toBe(true);
      }
    } catch (e) {
      expect((e as Error).message).toMatch(/license/i);
    }
  });

  it('extractTextSpans returns an array', () => {
    using doc = PdfDocument.open(fixture('minimal.pdf'));
    expect(Array.isArray(doc.extractTextSpans(0))).toBe(true);
  });

  it('pageCount matches on multipage.pdf', () => {
    using doc = PdfDocument.open(fixture('multipage.pdf'));
    expect(doc.pageCount()).toBeGreaterThan(1);
  });
});

describe('PdfDocument.search error handling', () => {
  it('wraps malformed engine JSON in a PdfSearchError with kind "search"', () => {
    // Raw NUL inside a JSON string is invalid JSON: JSON.parse throws.
    const bad = '[{"page_index":0,"text":"Vi\u0000t","bounds":[0,0,1,1]}]';
    const doc = new PdfDocument({ search_text: () => bad } as never);
    let err: unknown;
    try {
      doc.search('Việt');
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(PdfSearchError);
    expect((err as PdfSearchError).kind).toBe('search');
    expect((err as PdfSearchError).code).toBe('search');
    expect((err as PdfSearchError).message).toMatch(/^search failed: /);
    expect((err as PdfSearchError).cause).toBeInstanceOf(SyntaxError);
  });

  it('still parses well-formed output', () => {
    const ok = '[{"page_index":2,"text":"Việt","bounds":[1,2,3,4]}]';
    const doc = new PdfDocument({ search_text: () => ok } as never);
    expect(doc.search('Việt')).toEqual([{ pageIndex: 2, text: 'Việt', bounds: [1, 2, 3, 4] }]);
  });
});
