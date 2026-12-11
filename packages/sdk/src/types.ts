export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
}

export interface OutlineItem {
  title: string;
  destPage: number;
  open: boolean;
  children: OutlineItem[];
}

export interface TextSpan {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  /** Human-facing family name (`Arial`), falling back to the resource key. */
  fontName: string;
  /** Page resource key the span was drawn with (e.g. `F1`). */
  fontKey: string;
  /** Raw `/BaseFont` PostScript name (e.g. `ABCDEF+ArialMT`). */
  baseFont: string;
  /** Display family (`ArialMT` → `Arial`). */
  displayFont: string;
}

export interface Annotation {
  subtype: string;
  rect: [number, number, number, number];
  color?: [number, number, number];
  quadPoints?: number[];
  contents?: string;
}

/** Kinds of annotation the editor can create. */
export type MarkupKind = 'highlight' | 'underline' | 'strikeout' | 'square' | 'circle' | 'ink' | 'note';

/** An annotation as listed by `PdfEditor.listMarkup` (pending edits included). */
export interface MarkupAnnotation {
  /** Object number; stable until the annotation is deleted. */
  id: number;
  /** PDF subtype: `Highlight`, `Underline`, `StrikeOut`, `Square`, `Circle`, `Ink`, `Text`, … */
  subtype: string;
  rect: [number, number, number, number];
  color: [number, number, number];
  opacity: number;
  contents: string;
  /** Stroke width of ink and shapes. */
  width: number;
}

/** Options of `PdfEditor.addMarkup`. */
export interface MarkupOptions {
  color?: [number, number, number];
  /** 0..1 (default 1). */
  opacity?: number;
  /** Stroke width for ink, square and circle. */
  width?: number;
  /** Text of a note. */
  contents?: string;
}

/** Changes accepted by `PdfEditor.updateMarkup`; omitted properties stay as they are. */
export interface MarkupPatch {
  color?: [number, number, number];
  opacity?: number;
  contents?: string;
  /** Move by `[dx, dy]` in PDF points. */
  translate?: [number, number];
  /** New bounds (square and circle only). */
  rect?: [number, number, number, number];
}

/** A form field as listed by `PdfEditor.listFormFields` (pending edits included). */
export interface FormFieldInfo extends FormField {
  multiline: boolean;
  maxLen: number | null;
  /** 0-based page of the widget. */
  page: number;
  /** Radio groups: one entry per button; `state` is the value to pass to `setFormValue`. */
  kids: Array<{ id: number; rect: [number, number, number, number]; state: string }>;
}

/** MediaBox (PDF user space) and `/Rotate` of a page. */
export interface PageGeometry {
  /** `[x1, y1, x2, y2]` MediaBox in user space. */
  box: [number, number, number, number];
  /** Page rotation in degrees clockwise: 0, 90, 180 or 270. */
  rotate: 0 | 90 | 180 | 270;
}

export interface PageSize {
  widthPt: number;
  heightPt: number;
}

/** Options for {@link PdfDocument.search}. */
export interface SearchOptions {
  /** Match case exactly. Default `false` (case-insensitive). */
  caseSensitive?: boolean;
  /**
   * Ignore diacritics: `Viet` matches `Việt`, `duong` matches `đường`
   * (`đ`/`Đ` fold to `d`/`D`; `ø ł ð ı æ œ ß` also fold to plain letters).
   * Default `false` (exact). Matching is always insensitive to Unicode
   * normalisation form (NFC vs NFD) regardless of this flag.
   */
  ignoreDiacritics?: boolean;
}

export interface SearchMatch {
  pageIndex: number;
  text: string;
  bounds: [number, number, number, number];
}

export interface FormField {
  id: number;
  name: string;
  fullName: string;
  fieldType: string;
  value: string;
  checked: boolean;
  readonly: boolean;
  required: boolean;
  rect: [number, number, number, number];
  options: string[];
}

export interface EditBlock {
  id: number;
  text: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  /** Font size in page space (Tf × vertical scale of Tm·CTM); use for on-page heights. */
  fontSizePage?: number;
  fontName: string;
  /** Human-facing family name (`Arial`), for the format picker. */
  displayFont: string;
  fontKey: string;
  frameIds: number[];
}

export interface EditState {
  blockId: number;
  blockFontName: string;
  text: string;
  caret: number;
  caretX: number;
  selStart: number | null;
  selEnd: number | null;
  selStartX: number | null;
  selEndX: number | null;
  x: number;
  y: number;
  fontSize: number;
  width: number;
  /** Ascent of the tallest run above the baseline, in page points (0 when the engine does not report it). */
  ascent: number;
  /** Descent below the baseline, in page points (0 when not reported). */
  descent: number;
  /** Active formatting at the caret / selection (`null` fields = mixed or not set). */
  style: EditStyle;
}

/** Formatting at the caret or over the selection, as reported by the engine. */
export interface EditStyle {
  /** Fill colour as `[r, g, b]` in 0..1, or `null` when unset/mixed. */
  color: [number, number, number] | null;
  /** Chosen family; `''` = the block's original font; `null` = mixed. */
  font: string | null;
  /** Visual size in points, or `null` when mixed. */
  size: number | null;
  bold: boolean | null;
  italic: boolean | null;
  underline: boolean | null;
  strike: boolean | null;
  align: 'left' | 'center' | 'right';
}

export interface TextEditCommitResult {
  committed: boolean;
  missing: string;
}

export interface LicenseInfo {
  tier: string;
  licensee: string;
  expiry: number | null;
}
