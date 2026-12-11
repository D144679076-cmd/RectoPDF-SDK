import type { WasmDocument } from '@rectopdf/sdk/wasm';
import { getWasm } from './_wasm';
import { PdfParseError, PdfSearchError, wrapWasmError } from './errors';
import type { Annotation, OutlineItem, PageGeometry, PageSize, PdfMetadata, SearchMatch, SearchOptions, TextSpan } from './types';

export class PdfDocument {
  /** Do not call directly — use `PdfDocument.open()` or `PdfDocument.openWithPassword()`. */
  constructor(private readonly _wasm: WasmDocument) {}

  /** Parse PDF bytes and return a `PdfDocument`. */
  static open(bytes: Uint8Array): PdfDocument {
    const { WasmDocument } = getWasm();
    try {
      return new PdfDocument(WasmDocument.parse(bytes));
    } catch (e) {
      wrapWasmError(e, PdfParseError);
    }
  }

  /** Parse a password-protected PDF. */
  static openWithPassword(bytes: Uint8Array, password: string): PdfDocument {
    const { WasmDocument } = getWasm();
    try {
      const enc = new TextEncoder().encode(password);
      return new PdfDocument(WasmDocument.parse_with_password(bytes, enc));
    } catch (e) {
      wrapWasmError(e, PdfParseError);
    }
  }

  /** Total number of pages. */
  pageCount(): number {
    return this._wasm.page_count();
  }

  /** Page size in PDF points (1 pt = 1/72 inch). */
  pageSize(pageIndex: number): PageSize {
    const arr = this._wasm.page_size(pageIndex);
    return { widthPt: arr[0], heightPt: arr[1] };
  }

  /**
   * MediaBox and rotation of a page. Search bounds, text-edit blocks and annotation
   * rects are in user space; use this to map them onto the (rotated) render.
   * Falls back to a zero-origin, unrotated box on engines without `page_geometry`.
   */
  pageGeometry(pageIndex: number): PageGeometry {
    const w = this._wasm as unknown as { page_geometry?: (i: number) => ArrayLike<number> };
    if (typeof w.page_geometry === 'function') {
      const a = w.page_geometry(pageIndex);
      const r = (((a[4] ?? 0) % 360) + 360) % 360;
      return { box: [a[0]!, a[1]!, a[2]!, a[3]!], rotate: (r === 90 || r === 180 || r === 270 ? r : 0) };
    }
    const s = this.pageSize(pageIndex);
    return { box: [0, 0, s.widthPt, s.heightPt], rotate: 0 };
  }

  /** Plain text of one page (0-based). */
  extractText(pageIndex: number): string {
    return this._wasm.extract_text(pageIndex);
  }

  /** Detailed text spans with position data for one page. Coordinates are PDF user-space (origin bottom-left). */
  extractTextSpans(pageIndex: number): TextSpan[] {
    type RawSpan = {
      text: string; x: number; y: number; width: number; height: number;
      font_size: number; font_name?: string; font_key?: string;
      base_font?: string; display_font?: string;
    };
    const raw = JSON.parse(this._wasm.extract_text_spans(pageIndex)) as RawSpan[];
    return raw.map((s) => {
      const key = s.font_key ?? s.font_name ?? '';
      const display = s.display_font || s.font_name || key;
      return {
        text: s.text, x: s.x, y: s.y, width: s.width, height: s.height,
        fontSize: s.font_size,
        fontName: display,
        fontKey: key,
        baseFont: s.base_font ?? s.font_name ?? key,
        displayFont: display,
      };
    });
  }

  /** Document-level metadata (title, author, etc.). */
  getMetadata(): PdfMetadata {
    return JSON.parse(this._wasm.get_metadata()) as PdfMetadata;
  }

  /** Bookmark tree (outline/table of contents). */
  getOutline(): OutlineItem[] {
    return JSON.parse(this._wasm.get_outline()) as OutlineItem[];
  }

  /** All annotations on a page. */
  listAnnotations(pageIndex: number): Annotation[] {
    return JSON.parse(this._wasm.list_annotations(pageIndex)) as Annotation[];
  }

  /**
   * Search all pages for a query string. Returns matches with page index, surrounding text, and bounds.
   * Bounds are PDF user-space coordinates [x1, y1, x2, y2] (origin bottom-left).
   *
   * The second argument is either a `caseSensitive` boolean (legacy form) or a
   * {@link SearchOptions} object, e.g. `{ caseSensitive: false, ignoreDiacritics: true }`.
   * `match.text` is always the original page text (with accents).
   */
  search(query: string, options: boolean | SearchOptions = false): SearchMatch[] {
    const opts: SearchOptions = typeof options === 'boolean' ? { caseSensitive: options } : options;
    const caseSensitive = opts.caseSensitive ?? false;
    const ignoreDiacritics = opts.ignoreDiacritics ?? false;
    type RawMatch = { page_index: number; text: string; bounds: [number, number, number, number] };
    let raw: RawMatch[];
    try {
      raw = JSON.parse(this._wasm.search_text_opts(query, caseSensitive, ignoreDiacritics)) as RawMatch[];
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      throw new PdfSearchError(`search failed: ${msg}`, e);
    }
    return raw.map((m) => ({ pageIndex: m.page_index, text: m.text, bounds: m.bounds }));
  }

  /** Resolve a PDF font resource key (e.g. `"F1"`) to the actual font name. */
  resolveFontName(pageIndex: number, resourceKey: string): string {
    return this._wasm.resolve_font_name(pageIndex, resourceKey);
  }

  /** Names of distinct fonts used in the PDF without an embedded font program. */
  unembeddedFontNames(): string[] {
    return JSON.parse(this._wasm.unembedded_font_names()) as string[];
  }

  /** Expose raw WASM object for composable integration (web-editor internal use). */
  get raw(): WasmDocument { return this._wasm; }

  free(): void { this._wasm.free(); }
  [Symbol.dispose](): void { this.free(); }
}
