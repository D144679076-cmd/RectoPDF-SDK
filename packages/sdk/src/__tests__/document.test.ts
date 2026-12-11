import { describe, it, expect, beforeAll } from 'vitest';
import { initPdfSdkSync } from '../_wasm';
import { PdfDocument } from '../document';
import { PdfParseError, PdfSearchError } from '../errors';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const FIXTURES = resolve(__dirname, '../../../../pdf-editor-rust-core/tests/fixtures');
const WASM     = resolve(__dirname, '../../pkg/rectopdf_bg.wasm');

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

  it('extractTextSpans maps spans to camelCase with key, raw and display font names', () => {
    // Unit_1.pdf (Word export) names every font `CIDFont+Fn`; the real family
    // comes from the embedded font program.
    using doc = PdfDocument.open(fixture('Unit_1.pdf'));
    const span = doc.extractTextSpans(0).find((s) => s.fontKey === 'F1');
    expect(span).toBeDefined();
    expect(span!.fontSize).toBeGreaterThan(0);
    expect(span!.baseFont).toBe('CIDFont+F1');
    expect(span!.displayFont).toBe('Calibri');
    expect(span!.fontName).toBe('Calibri');
    expect(span).not.toHaveProperty('font_size');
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
    const doc = new PdfDocument({ search_text_opts: () => bad } as never);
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
    const doc = new PdfDocument({ search_text_opts: () => ok } as never);
    expect(doc.search('Việt')).toEqual([{ pageIndex: 2, text: 'Việt', bounds: [1, 2, 3, 4] }]);
  });
});

describe('PdfDocument.search options', () => {
  const calls: unknown[][] = [];
  const fake = new PdfDocument({
    search_text_opts: (...a: unknown[]) => {
      calls.push(a);
      return '[]';
    },
  } as never);

  it('defaults to case-insensitive, diacritics significant', () => {
    calls.length = 0;
    fake.search('Viet');
    expect(calls[0]).toEqual(['Viet', false, false]);
  });

  it('keeps the legacy boolean caseSensitive argument', () => {
    calls.length = 0;
    fake.search('Viet', true);
    expect(calls[0]).toEqual(['Viet', true, false]);
  });

  it('passes the options object through', () => {
    calls.length = 0;
    fake.search('Viet', { ignoreDiacritics: true });
    fake.search('Viet', { caseSensitive: true, ignoreDiacritics: true });
    expect(calls).toEqual([
      ['Viet', false, true],
      ['Viet', true, true],
    ]);
  });
});

describe('PdfDocument.search diacritics (real engine)', () => {
  const vi = () => PdfDocument.open(fixture('vi/tieng-viet.pdf'));

  it('exact mode: Viet and Việt are distinct (285 vs 65)', () => {
    using doc = vi();
    expect(doc.search('Việt', { caseSensitive: true })).toHaveLength(285);
    expect(doc.search('Viet', { caseSensitive: true })).toHaveLength(65);
  });

  it('ignoreDiacritics: Viet also finds Việt, keeps accented text', () => {
    using doc = vi();
    const hits = doc.search('Viet', { caseSensitive: true, ignoreDiacritics: true });
    expect(hits).toHaveLength(285 + 65);
    expect(hits.some((h) => h.text.includes('Việt'))).toBe(true);
  });

  it('ignoreDiacritics + case-insensitive: VIET equals Việt; duong finds đường', () => {
    using doc = vi();
    const o = { ignoreDiacritics: true };
    expect(doc.search('VIET', o).length).toBe(doc.search('Việt', o).length);
    const d = doc.search('duong', o);
    expect(d.length).toBeGreaterThan(0);
    expect(d.some((h) => h.text.toLowerCase().includes('đường'))).toBe(true);
    expect(doc.search('duong')).toHaveLength(0);
  });

  it('NFD and NFC queries return the same hits', () => {
    using doc = vi();
    const nfc = doc.search('Việt', { caseSensitive: true });
    const nfd = doc.search('Vie\u0323\u0302t', { caseSensitive: true });
    expect(nfd).toHaveLength(nfc.length);
  });
});
