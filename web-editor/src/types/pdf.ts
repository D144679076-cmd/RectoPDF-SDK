export interface PdfMetadata {
  title: string
  author: string
  subject: string
  keywords: string
}

export interface OutlineNode {
  title: string
  dest_page: number | null
  open: boolean
  children: OutlineNode[]
}

export type Tool =
  | 'select'
  | 'pan'
  | 'highlight'
  | 'underline'
  | 'strikeout'
  | 'squiggly'
  | 'note'
  | 'link'
  | 'text'
  | 'redact'
  | 'draw'
  | 'freehand-highlight'
  | 'rect'
  | 'ellipse'
  | 'line-shape'
  | 'image'
  | 'edit-text'

export interface TextSpanData {
  text: string
  x: number
  y: number
  width: number
  height: number
  font_size: number
  /** Page resource key (e.g. `F1`). */
  font_name: string
  /** Page resource key (same as `font_name`, explicit). */
  font_key?: string
  /** Raw `/BaseFont` PostScript name (e.g. `ArialMT`). */
  base_font?: string
  /** Human-facing family name (e.g. `Arial`). */
  display_font?: string
}

export interface EditFrameData {
  id: number
  text: string
  x: number
  y: number
  font_size: number
  font_name: string
  resource_key: string
  /** Fill color RGB, each component 0.0–1.0. */
  color: [number, number, number]
  /** Fill alpha 0.0–1.0. */
  alpha: number
  /** Rendered width in PDF points (from glyph metrics, not a heuristic). */
  width: number
  /** Rotation angle in degrees CCW (0 = upright). */
  rotation: number
  char_spacing: number
  word_spacing: number
  /** Horizontal scaling percentage (default 100). */
  horiz_scaling: number
  /** Text render mode (0 = fill, 1 = stroke, etc.). */
  render_mode: number
  rise: number
  /** Distance above baseline in PDF points (from FontDescriptor /Ascent). */
  ascent: number
  /** Distance below baseline in PDF points, positive magnitude (from FontDescriptor /Descent). */
  descent: number
  /** Per-character advance widths in PDF user-space (from /W + Tc/Tw/Tz). One per Unicode char. */
  char_advances: number[]
}

/** One editable text block from `text_edit_enter` (Word-style editing). */
export interface EditBlockData {
  id: number
  text: string
  /** Left edge x, PDF user-space (origin bottom-left). */
  x: number
  /** Baseline y, PDF user-space. */
  y: number
  /** Advance width in PDF points. */
  width: number
  font_size: number
  font_name: string
  /** Human-facing family name (e.g. `Arial`); falls back to `font_name`. */
  display_font?: string
  font_key: string
  /** True for Type0/CID fonts: the pixel-exact WASM preview can't re-encode them
   *  yet, so the host previews typed text via Canvas2D (decoded Unicode). */
  composite: boolean
  /** Source frame ids used by `render_edit_block` / commit. */
  frame_ids: number[]
}

/** Live caret/selection state from `text_edit_state` for the open block. */
export interface TextEditState {
  block_id: number
  /** The block's original PDF font family name (e.g. "Calibri"). Used by the
   *  font-family picker when no font override is active (`style.font === ""`). */
  block_font_name: string
  text: string
  /** Caret index (character offset). */
  caret: number
  /** Caret x-offset from the block origin, in PDF points. */
  caret_x: number
  /** Selection start char index, or null when no selection. */
  sel_start: number | null
  /** Selection end char index, or null when no selection. */
  sel_end: number | null
  /** Selection start x-offset from block origin (PDF points), or null. */
  sel_start_x: number | null
  /** Selection end x-offset from block origin (PDF points), or null. */
  sel_end_x: number | null
  /** Block origin x, PDF user-space. */
  x: number
  /** Block baseline y, PDF user-space. */
  y: number
  font_size: number
  /** Current text advance width, in PDF points. */
  width: number
  /** Ascent above the baseline (PDF points), sized from the largest run font. */
  ascent: number
  /** Descent below the baseline (PDF points); covers underline depth. */
  descent: number
  /** Resolved style of the current selection (or pending typing style). */
  style: TextEditStyle
}

/** Resolved formatting of the current selection from `text_edit_state`.
 *  Each field is `null` when the selection spans multiple values ("mixed").
 *  `font` is `""` for the block's own (unchanged) font, or a chosen family. */
export interface TextEditStyle {
  /** Fill colour `[r, g, b]` (0–1), or null if mixed. */
  color: [number, number, number] | null
  /** Font family (`""` = original/unchanged), or null if mixed. */
  font: string | null
  /** Font size in points, or null if mixed. */
  size: number | null
  bold: boolean | null
  italic: boolean | null
  underline: boolean | null
  strike: boolean | null
  /** Block alignment (always concrete). */
  align: 'left' | 'center' | 'right'
}

export interface TextStyle {
  fontFamily: 'Helvetica' | 'Times-Roman' | 'Courier'
  fontSize: number
  bold: boolean
  italic: boolean
  color: string
  align: 0 | 1 | 2
}

export interface SearchMatch {
  page: number
}
