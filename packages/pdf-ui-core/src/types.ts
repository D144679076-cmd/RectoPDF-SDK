export interface PdfViewport {
  pageWidthPt: number;
  pageHeightPt: number;
  scale: number;
  dpr: number;
}

export interface CssRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CssPoint {
  x: number;
  y: number;
}

export interface PageLayout {
  cssWidth: number;
  cssHeight: number;
}

export type FitMode = 'actual' | 'fit' | 'fill';
