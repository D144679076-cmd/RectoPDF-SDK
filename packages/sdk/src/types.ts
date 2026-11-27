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
  fontName: string;
}

export interface Annotation {
  subtype: string;
  rect: [number, number, number, number];
  color?: [number, number, number];
  quadPoints?: number[];
  contents?: string;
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
  style: string;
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
