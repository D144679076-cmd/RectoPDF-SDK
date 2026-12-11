import type { EditBlockRender, RenderResult, WasmEditor } from '@rectopdf/sdk/wasm';
import { getWasm } from './_wasm';
import { PdfEditError, wrapWasmError } from './errors';
import { PdfDocument } from './document';
import type {
  EditBlock, EditState, EditStyle, FormField, FormFieldInfo, MarkupAnnotation, MarkupKind, MarkupOptions,
  MarkupPatch, TextEditCommitResult,
} from './types';
import {
  buildSignOptionsJson,
  SIGNATURES_MISSING,
  type FetchTransport,
  type SignOptions,
  type SignatureVerification,
  type SigningWasm,
} from './signing';

export interface TextBoxOptions {
  fontName?: string;
  fontSize?: number;
  color?: [number, number, number];
  align?: 0 | 1 | 2;
}

export interface StrokeOptions {
  color?: [number, number, number];
  lineWidth?: number;
}

export interface PageImageData {
  imageData: ImageData;
  widthPx: number;
  heightPx: number;
}

export interface EditBlockImageData {
  imageData: ImageData;
  widthPx: number;
  heightPx: number;
  /** Top-left x in full-page device pixels at the requested scale. */
  x: number;
  /** Top-left y in full-page device pixels at the requested scale. */
  y: number;
}

/** Engine methods added for the editor UI (typed locally so older generated bindings still compile). */
interface UiWasm {
  annot_add(page: number, kind: string, coords: Float64Array, r: number, g: number, b: number, opacity: number, width: number, contents: string): number;
  annot_list(page: number): string;
  annot_update(id: number, color: Float64Array, opacity: number, contents: string | undefined, translate: Float64Array, rect: Float64Array): void;
  annot_delete(page: number, id: number): void;
  form_list(): string;
  form_set(id: number, value: string): void;
}

export class PdfEditor {
  constructor(private readonly _wasm: WasmEditor) {}

  /** Open a PDF for editing. */
  static open(bytes: Uint8Array): PdfEditor {
    const { WasmEditor } = getWasm();
    try {
      return new PdfEditor(WasmEditor.open(bytes));
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Open a password-protected PDF for editing. */
  static openWithPassword(bytes: Uint8Array, password: string): PdfEditor {
    const { WasmEditor } = getWasm();
    try {
      return new PdfEditor(WasmEditor.open_with_password(bytes, password));
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Return the current page count. */
  pageCount(): number {
    return this._wasm.page_count();
  }

  /**
   * Clone the editor's parsed document for read-only inspection / rendering.
   * Does not share state with the editor — safe to use alongside active edits.
   */
  document(): PdfDocument {
    return new PdfDocument(this._wasm.borrow_doc());
  }

  /**
   * Return a document that reflects every committed edit without serialising.
   * Cheaper than `save()` + `PdfDocument.open()` for render-after-edit.
   */
  committedDocument(): PdfDocument {
    return new PdfDocument(this._wasm.make_committed_doc());
  }

  /**
   * Serialise the committed state (original bytes + edits) WITHOUT the trial watermark and
   * without changing the editor, so a render worker can mirror it after every commit.
   * Returns `null` on engine builds that predate `committed_snapshot`.
   */
  committedSnapshot(): Uint8Array | null {
    const w = this._wasm as unknown as { committed_snapshot?: () => Uint8Array };
    if (typeof w.committed_snapshot !== 'function') return null;
    try {
      return w.committed_snapshot();
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Save and return updated PDF bytes. */
  save(): Uint8Array {
    try {
      return this._wasm.save();
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  // ── Page management ──────────────────────────────────────────────────────

  /** Insert a blank page at `index`. Pass `pageCount()` to append. */
  addBlankPage(index: number, widthPt = 595, heightPt = 842): void {
    this._wasm.add_blank_page(index, widthPt, heightPt);
  }

  /** Delete the page at `index` (0-based). */
  deletePage(index: number): void {
    this._wasm.delete_page(index);
  }

  /** Move the page at `fromIndex` to `toIndex`. */
  movePage(fromIndex: number, toIndex: number): void {
    this._wasm.move_page(fromIndex, toIndex);
  }

  /** Rotate a page. `degrees` must be a multiple of 90. */
  rotatePage(index: number, degrees: number): void {
    this._wasm.rotate_page(index, degrees);
  }

  /** Set or replace the crop box on a page. Coordinates in PDF user-space points. */
  setCropBox(index: number, x1: number, y1: number, x2: number, y2: number): void {
    this._wasm.set_crop_box(index, x1, y1, x2, y2);
  }

  /**
   * Extract pages `start..end` (0-based, exclusive end) into a new PDF.
   * Requires a Pro license.
   */
  extractPages(start: number, end: number): Uint8Array {
    try {
      return this._wasm.extract_pages(start, end);
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  // ── Annotations ──────────────────────────────────────────────────────────

  /** Add a highlight annotation. `quadPoints` is a flat array of 8·n values. */
  addHighlight(pageIndex: number, quadPoints: number[], color: [number, number, number] = [1, 1, 0]): void {
    this._wasm.add_highlight(pageIndex, new Float64Array(quadPoints), ...color);
  }

  /** Add an underline annotation. `quadPoints` is a flat array of 8·n values. */
  addUnderline(pageIndex: number, quadPoints: number[], color: [number, number, number] = [0, 0, 1]): void {
    this._wasm.add_underline(pageIndex, new Float64Array(quadPoints), ...color);
  }

  /** Add a strikeout annotation. `quadPoints` is a flat array of 8·n values. */
  addStrikeout(pageIndex: number, quadPoints: number[], color: [number, number, number] = [1, 0, 0]): void {
    this._wasm.add_strikeout(pageIndex, new Float64Array(quadPoints), ...color);
  }

  /** Add a freehand ink annotation. `points` is a flat array of x,y pairs. */
  addInk(pageIndex: number, points: number[], color: [number, number, number] = [0, 0, 0], lineWidth = 1): void {
    this._wasm.add_ink(pageIndex, new Float64Array(points), ...color, lineWidth);
  }

  /** Add a styled free-text box annotation. */
  addTextBox(
    pageIndex: number,
    x: number, y: number, width: number, height: number,
    text: string,
    opts: TextBoxOptions = {},
  ): void {
    const { fontName = 'Helvetica', fontSize = 12, color = [0, 0, 0], align = 0 } = opts;
    this._wasm.add_text_box(
      pageIndex, x, y, width, height, text,
      fontName, fontSize,
      color[0] / 255, color[1] / 255, color[2] / 255,
      align,
    );
  }

  /** Add a text (sticky note) annotation. Coordinates in PDF user-space points. */
  addTextAnnotation(pageIndex: number, x: number, y: number, width: number, height: number, contents: string): void {
    this._wasm.add_text_annotation(pageIndex, x, y, width, height, contents);
  }

  /** Add a link annotation with a URI target. */
  addLink(pageIndex: number, x: number, y: number, width: number, height: number, uri: string): void {
    this._wasm.add_link(pageIndex, x, y, width, height, uri);
  }

  /** Mark a rectangular area for redaction. */
  addRedact(pageIndex: number, x: number, y: number, width: number, height: number): void {
    this._wasm.add_redact(pageIndex, x, y, width, height, 0, 0, 0);
  }

  /** Permanently apply all pending redactions. */
  applyRedactions(): void {
    this._wasm.apply_redactions();
  }

  /** Flatten all annotations on a single page into the content stream. */
  flattenAnnotations(pageIndex: number): void {
    this._wasm.flatten_annotations(pageIndex);
  }

  /** Flatten annotations on every page. */
  flattenAllAnnotations(): void {
    this._wasm.flatten_all_annotations();
  }

  // ── Markup annotations (editor UI) ───────────────────────────────────────

  private get ui(): UiWasm {
    return this._wasm as unknown as UiWasm;
  }

  /**
   * Add an annotation as one undo step and return its id. `coords`: quad points (8 per quad) for
   * highlight/underline/strikeout, `[x1,y1,x2,y2]` for square/circle, x,y pairs for ink, `[x,y]`
   * (top-left of the icon) for a note. The annotation carries an appearance stream, so
   * `renderPage` draws it. Requires a Pro licence.
   */
  addMarkup(pageIndex: number, kind: MarkupKind, coords: number[], opts: MarkupOptions = {}): number {
    const [r, g, b] = opts.color ?? (kind === 'highlight' ? [1, 0.92, 0.2] : [0.9, 0.1, 0.1]);
    try {
      return this.ui.annot_add(pageIndex, kind, new Float64Array(coords), r, g, b, opts.opacity ?? 1, opts.width ?? 2, opts.contents ?? '');
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Annotations of a page, including edits not yet saved. */
  listMarkup(pageIndex: number): MarkupAnnotation[] {
    try {
      return JSON.parse(this.ui.annot_list(pageIndex)) as MarkupAnnotation[];
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Change colour, opacity, text, position or size of an annotation (one undo step). */
  updateMarkup(id: number, patch: MarkupPatch): void {
    try {
      this.ui.annot_update(
        id,
        new Float64Array(patch.color ?? []),
        patch.opacity ?? -1,
        patch.contents,
        new Float64Array(patch.translate ?? []),
        new Float64Array(patch.rect ?? []),
      );
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Delete an annotation (one undo step). */
  deleteMarkup(pageIndex: number, id: number): void {
    try {
      this.ui.annot_delete(pageIndex, id);
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Form fields with their current values (pending edits included), page and radio buttons. */
  listFormFields(): FormFieldInfo[] {
    type Raw = {
      id: number; name: string; full_name: string; field_type: string; value: string; checked: boolean;
      readonly: boolean; required: boolean; multiline: boolean; max_len: number | null; page: number;
      rect: [number, number, number, number]; options: string[]; kids: FormFieldInfo['kids'];
    };
    try {
      return (JSON.parse(this.ui.form_list()) as Raw[]).map((f) => ({
        id: f.id, name: f.name, fullName: f.full_name, fieldType: f.field_type, value: f.value, checked: f.checked,
        readonly: f.readonly, required: f.required, rect: f.rect, options: f.options,
        multiline: f.multiline, maxLen: f.max_len, page: f.page, kids: f.kids,
      }));
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Set a field by id as one undo step (text value, `true`/`false`, option, or radio state / `Off`). */
  setFormValue(fieldId: number, value: string): void {
    try {
      this.ui.form_set(fieldId, value);
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  // ── Drawing ───────────────────────────────────────────────────────────────

  /** Draw a single line of text. `color` is RGB 0.0–1.0. */
  drawText(pageIndex: number, x: number, y: number, text: string, fontName: string, fontSize: number, color: [number, number, number] = [0, 0, 0]): void {
    this._wasm.draw_text(pageIndex, x, y, text, fontName, fontSize, ...color);
  }

  /** Draw a straight line. */
  drawLine(pageIndex: number, x1: number, y1: number, x2: number, y2: number, opts: StrokeOptions = {}): void {
    const { color = [0, 0, 0], lineWidth = 1 } = opts;
    this._wasm.draw_line(pageIndex, x1, y1, x2, y2, ...color, lineWidth);
  }

  /** Draw a filled rectangle. `color` is RGB 0.0–1.0. */
  drawFilledRect(pageIndex: number, x: number, y: number, width: number, height: number, color: [number, number, number] = [0, 0, 0]): void {
    this._wasm.draw_filled_rect(pageIndex, x, y, width, height, ...color);
  }

  /** Draw a stroked (outline) rectangle. */
  drawStrokedRect(pageIndex: number, x: number, y: number, width: number, height: number, opts: StrokeOptions = {}): void {
    const { color = [0, 0, 0], lineWidth = 1 } = opts;
    this._wasm.draw_stroked_rect(pageIndex, x, y, width, height, ...color, lineWidth);
  }

  /**
   * Draw an ellipse. Pass negative fill or stroke RGB values to skip that paint.
   * Colors are 0.0–1.0.
   */
  drawEllipse(
    pageIndex: number,
    cx: number, cy: number, rx: number, ry: number,
    fill: [number, number, number] | null = null,
    stroke: [number, number, number] | null = null,
    lineWidth = 1,
  ): void {
    const [fr, fg, fb] = fill ?? [-1, -1, -1];
    const [sr, sg, sb] = stroke ?? [-1, -1, -1];
    this._wasm.draw_ellipse(pageIndex, cx, cy, rx, ry, fr, fg, fb, sr, sg, sb, lineWidth);
  }

  /** Place a JPEG image on a page. `pixelWidth`/`pixelHeight` are the JPEG dimensions. */
  placeJpeg(pageIndex: number, x: number, y: number, displayW: number, displayH: number, jpegData: Uint8Array, pixelWidth: number, pixelHeight: number): void {
    this._wasm.place_jpeg(pageIndex, x, y, displayW, displayH, jpegData, pixelWidth, pixelHeight);
  }

  /** Place a raw RGB image. `pixels` is row-major RGB bytes (3 bytes/pixel). */
  placeRgbImage(pageIndex: number, x: number, y: number, displayW: number, displayH: number, pixels: Uint8Array, width: number, height: number): void {
    this._wasm.place_rgb_image(pageIndex, x, y, displayW, displayH, pixels, width, height);
  }

  // ── Forms ─────────────────────────────────────────────────────────────────

  /** Return all interactive form fields. */
  getFormFields(): FormField[] {
    type Raw = {
      id: number; name: string; full_name: string; field_type: string;
      value: string; checked: boolean; readonly: boolean; required: boolean;
      rect: [number, number, number, number]; options: string[];
    };
    const raw = JSON.parse(this._wasm.get_form_fields()) as Raw[];
    return raw.map((f) => ({
      id: f.id,
      name: f.name,
      fullName: f.full_name,
      fieldType: f.field_type,
      value: f.value,
      checked: f.checked,
      readonly: f.readonly,
      required: f.required,
      rect: f.rect,
      options: f.options,
    }));
  }

  /** Get the current value of a form field by name. */
  getFieldValue(fieldName: string): string {
    return this._wasm.get_field_value(fieldName);
  }

  /**
   * Set a form field value. For checkboxes pass `"true"` / `"Yes"` (checked)
   * or any other value (unchecked). For combo/list fields pass the export value.
   */
  setFieldValue(fieldName: string, value: string): void {
    this._wasm.set_field_value(fieldName, value);
  }

  // ── Metadata & signing ───────────────────────────────────────────────────

  /** Update document metadata. Pass an empty string to leave a field unchanged. */
  setMetadata(title: string, author: string, subject: string, keywords: string): void {
    this._wasm.set_metadata(title, author, subject, keywords);
  }

  /** Whether this PDF carries a digital signature. Editing will invalidate it. */
  isSigned(): boolean {
    return this._wasm.is_signed();
  }

  /**
   * Sign the PDF **offline** (no network I/O) and return the signed bytes.
   *
   * `options` follows {@link SignOptions} — a `tsaUrl` (or `padesLevel`
   * B-T and above) requires {@link signPdfWithTransport} instead. The wasm
   * build must include the `signatures` feature. Requires an Enterprise
   * license.
   */
  signPdf(privateKey: Uint8Array, cert: Uint8Array, options: SignOptions): Uint8Array {
    return this.signWithTransport(privateKey, cert, options, undefined);
  }

  /**
   * Sign with a fetch callback for TSA/revocation network I/O — the path
   * for PAdES B-T/B-LT/B-LTA (`tsaUrl`, `ltv` AIA chasing). Pass
   * {@link createSyncXhrTransport} for the default synchronous XHR.
   */
  signPdfWithTransport(
    privateKey: Uint8Array,
    cert: Uint8Array,
    options: SignOptions,
    transport: FetchTransport,
  ): Uint8Array {
    return this.signWithTransport(privateKey, cert, options, transport);
  }

  private signWithTransport(
    privateKey: Uint8Array,
    cert: Uint8Array,
    options: SignOptions,
    transport?: FetchTransport,
  ): Uint8Array {
    const wasm = this._wasm as WasmEditor & SigningWasm;
    try {
      const json = buildSignOptionsJson(options);
      if (transport) {
        if (typeof wasm.sign_pdf_with_options_and_transport !== 'function') {
          throw new PdfEditError(SIGNATURES_MISSING);
        }
        return wasm.sign_pdf_with_options_and_transport(privateKey, cert, json, transport);
      }
      if (typeof wasm.sign_pdf_with_options !== 'function') {
        throw new PdfEditError(SIGNATURES_MISSING);
      }
      return wasm.sign_pdf_with_options(privateKey, cert, json);
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /**
   * Verify all signatures (offline — embedded DSS/CMS material only) and
   * return the parsed result list, each entry carrying `pades_level` (the
   * derived PAdES profile) and `doc_timestamp`.
   */
  verifySignatures(): SignatureVerification[] {
    return this.verifyWithTransport(undefined);
  }

  /**
   * Verify, fetching missing revocation material (OCSP/CRL) over `transport`
   * when an offline verdict comes back `unknown` (offline-first).
   */
  verifySignaturesWithTransport(transport: FetchTransport): SignatureVerification[] {
    return this.verifyWithTransport(transport);
  }

  private verifyWithTransport(transport?: FetchTransport): SignatureVerification[] {
    const wasm = this._wasm as WasmEditor & SigningWasm;
    try {
      let raw: string | undefined;
      if (transport) {
        if (typeof wasm.verify_signatures_with_transport !== 'function') {
          throw new PdfEditError(SIGNATURES_MISSING);
        }
        raw = wasm.verify_signatures_with_transport(transport);
      } else {
        if (typeof wasm.verify_signatures !== 'function') {
          throw new PdfEditError(SIGNATURES_MISSING);
        }
        raw = wasm.verify_signatures();
      }
      return JSON.parse(raw) as SignatureVerification[];
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  // ── Undo / redo ──────────────────────────────────────────────────────────

  /** Undo the most recent committed edit. Returns `true` if a change was reverted. */
  undo(): boolean { return this._wasm.undo(); }

  /** Redo the most recently undone edit. Returns `true` if a change was re-applied. */
  redo(): boolean { return this._wasm.redo(); }

  canUndo(): boolean { return this._wasm.can_undo(); }
  canRedo(): boolean { return this._wasm.can_redo(); }

  // ── Rendering from editor ────────────────────────────────────────────────

  /** Render the editor's current (edited) state without a byte reparse. */
  renderPage(pageIndex: number, scale = 1.0): PageImageData {
    let result: RenderResult | null = null;
    try {
      result = this._wasm.render_page(pageIndex, scale);
      const { width, height } = result;
      const rgba = result.rgba_bytes();
      return { imageData: new ImageData(new Uint8ClampedArray(rgba), width, height), widthPx: width, heightPx: height };
    } finally {
      result?.free();
    }
  }

  // ── Word-style text editing ───────────────────────────────────────────────

  /**
   * Enter Word-style text-edit mode for a page. Returns editable block descriptors.
   * Call `textEditExit()` when done to flush edits to the writer pool.
   */
  textEditEnter(pageIndex: number): EditBlock[] {
    type RawBlock = { id: number; text: string; x: number; y: number; width: number; font_size: number; font_size_page?: number; font_name: string; display_font?: string; font_key: string; frame_ids: number[] };
    const raw = JSON.parse(this._wasm.text_edit_enter(pageIndex)) as RawBlock[];
    return raw.map((b) => ({
      id: b.id, text: b.text, x: b.x, y: b.y, width: b.width,
      fontSize: b.font_size, fontSizePage: b.font_size_page, fontName: b.font_name,
      displayFont: b.display_font ?? b.font_name, fontKey: b.font_key,
      frameIds: b.frame_ids,
    }));
  }

  /**
   * Flush all in-memory text edits to the writer pool and exit edit mode.
   * Call `save()` afterwards to persist to bytes.
   */
  textEditExit(): void {
    this._wasm.text_edit_exit();
  }

  /** Open a block for caret editing. Returns `false` if the block id is not found. */
  textEditOpen(blockId: number): boolean {
    return this._wasm.text_edit_open(blockId);
  }

  /** Close the active block without committing. */
  textEditCancel(): void {
    this._wasm.text_edit_cancel();
  }

  /** Commit the open block's edited text into the page content stream. */
  textEditCommit(blockId: number): TextEditCommitResult {
    return JSON.parse(this._wasm.text_edit_commit(blockId)) as TextEditCommitResult;
  }

  /** Current edit state (caret position, selection, style). */
  textEditState(): EditState {
    type Raw = {
      block_id: number; block_font_name: string; text: string; caret: number;
      caret_x: number; sel_start: number | null; sel_end: number | null;
      sel_start_x: number | null; sel_end_x: number | null;
      x: number; y: number; font_size: number; width: number; ascent?: number; descent?: number; style: EditStyle;
    };
    const raw = JSON.parse(this._wasm.text_edit_state()) as Raw;
    return {
      blockId: raw.block_id, blockFontName: raw.block_font_name, text: raw.text,
      caret: raw.caret, caretX: raw.caret_x,
      selStart: raw.sel_start, selEnd: raw.sel_end,
      selStartX: raw.sel_start_x, selEndX: raw.sel_end_x,
      x: raw.x, y: raw.y, fontSize: raw.font_size, width: raw.width, ascent: raw.ascent ?? 0, descent: raw.descent ?? 0, style: raw.style,
    };
  }

  textEditInsert(s: string): void { this._wasm.text_edit_insert(s); }
  textEditBackspace(): void { this._wasm.text_edit_backspace(); }
  textEditDeleteForward(): void { this._wasm.text_edit_delete_forward(); }
  textEditDeleteAll(): void { this._wasm.text_edit_delete_all(); }
  textEditMove(left: boolean, extend: boolean): void { this._wasm.text_edit_move(left, extend); }
  textEditHome(extend: boolean): void { this._wasm.text_edit_home(extend); }
  textEditEnd(extend: boolean): void { this._wasm.text_edit_end(extend); }
  textEditClick(xPts: number, extend: boolean): void { this._wasm.text_edit_click(xPts, extend); }
  textEditSelectAll(): void { this._wasm.text_edit_select_all(); }
  textEditSelectWord(xPts: number): void { this._wasm.text_edit_select_word(xPts); }
  textEditText(): string { return this._wasm.text_edit_text(); }

  textEditSetFont(family: string): void { this._wasm.text_edit_set_font(family); }
  textEditSetSize(size: number): void { this._wasm.text_edit_set_size(size); }
  textEditSetAlign(align: 'left' | 'center' | 'right'): void { this._wasm.text_edit_set_align(align); }
  textEditApplyColor(r: number, g: number, b: number): void { this._wasm.text_edit_apply_color(r, g, b); }
  textEditToggleBold(): void { this._wasm.text_edit_toggle_bold(); }
  textEditToggleItalic(): void { this._wasm.text_edit_toggle_italic(); }
  textEditToggleUnderline(): void { this._wasm.text_edit_toggle_underline(); }
  textEditToggleStrike(): void { this._wasm.text_edit_toggle_strike(); }

  /** Render an editable block cropped at `scale` device px per PDF pt. */
  textEditRenderBlock(blockId: number, scale: number): EditBlockImageData {
    let result: EditBlockRender | null = null;
    try {
      result = this._wasm.text_edit_render_block(blockId, scale);
      const { width, height, x, y } = result;
      const rgba = result.rgba_bytes();
      return { imageData: new ImageData(new Uint8ClampedArray(rgba), width, height), widthPx: width, heightPx: height, x, y };
    } finally {
      result?.free();
    }
  }

  /** Expose raw WASM object for composable integration (web-editor internal use). */
  get raw(): WasmEditor { return this._wasm; }

  free(): void { this._wasm.free(); }
  [Symbol.dispose](): void { this.free(); }
}
