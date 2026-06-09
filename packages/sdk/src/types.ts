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

export interface PageSize {
  widthPt: number;
  heightPt: number;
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
