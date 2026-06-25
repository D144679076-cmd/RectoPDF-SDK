import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { initPdfSdkSync } from '../_wasm';
import { PdfDocument } from '../document';
import { PdfEditor } from '../editor';

const FIXTURES = resolve(__dirname, '../../../../pdf-editor-rust-core/tests/fixtures');
const WASM     = resolve(__dirname, '../../../../web-editor/src/pkg/pdf_core_bg.wasm');

const MINIMAL    = () => new Uint8Array(readFileSync(resolve(FIXTURES, 'minimal.pdf')));
const MULTIPAGE  = () => new Uint8Array(readFileSync(resolve(FIXTURES, 'multipage.pdf')));
const FORM       = () => new Uint8Array(readFileSync(resolve(FIXTURES, 'form.pdf')));

beforeAll(() => {
  initPdfSdkSync(readFileSync(WASM));
});

describe('PdfDocument SDK', () => {
  it('page count', () => {
    using d = PdfDocument.open(MINIMAL());
    expect(d.pageCount()).toBe(1);
  });

  it('page size', () => {
    using d = PdfDocument.open(MINIMAL());
    const s = d.pageSize(0);
    expect(s.widthPt).toBeGreaterThan(0);
    expect(s.heightPt).toBeGreaterThan(0);
  });

  it('metadata', () => {
    using d = PdfDocument.open(MINIMAL());
    expect(d.getMetadata()).toBeDefined();
  });

  it('outline empty', () => {
    using d = PdfDocument.open(MINIMAL());
    expect(Array.isArray(d.getOutline())).toBe(true);
  });

  it('extract text', () => {
    using d = PdfDocument.open(MULTIPAGE());
    expect(typeof d.extractText(0)).toBe('string');
  });

  it('text spans', () => {
    using d = PdfDocument.open(MULTIPAGE());
    expect(Array.isArray(d.extractTextSpans(0))).toBe(true);
  });

  it('annotations empty', () => {
    using d = PdfDocument.open(MINIMAL());
    expect(Array.isArray(d.listAnnotations(0))).toBe(true);
  });

  it('multipage page count > 1', () => {
    using d = PdfDocument.open(MULTIPAGE());
    expect(d.pageCount()).toBeGreaterThan(1);
  });
});

describe('PdfEditor SDK', () => {
  it('saves without error', () => {
    using e = PdfEditor.open(MINIMAL());
    const saved = e.save();
    expect(saved.length).toBeGreaterThan(100);
  });

  it('add blank page increments page count', () => {
    using e = PdfEditor.open(MINIMAL());
    e.addBlankPage(1);
    const saved = e.save();
    using d = PdfDocument.open(saved);
    expect(d.pageCount()).toBe(2);
  });

  it('page count matches after open', () => {
    using e = PdfEditor.open(MULTIPAGE());
    using d = PdfDocument.open(MULTIPAGE());
    expect(e.pageCount()).toBe(d.pageCount());
  });
});

// PdfRenderer requires browser ImageData API — tested in Playwright E2E, not here.
