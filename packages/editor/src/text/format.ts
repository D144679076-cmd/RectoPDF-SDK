import type { PdfEditor } from '@rectopdf/sdk';

/** The SDK editor methods that change character/paragraph formatting (fakeable in tests). */
export type FormatApi = Pick<
  PdfEditor,
  | 'textEditToggleBold' | 'textEditToggleItalic' | 'textEditToggleUnderline' | 'textEditToggleStrike'
  | 'textEditSetFont' | 'textEditSetSize' | 'textEditApplyColor' | 'textEditSetAlign'
>;

export type Align = 'left' | 'center' | 'right';

/** A formatting command for the open block (applies to the selection, or the typing style when none). */
export type FormatCmd =
  | { type: 'bold' }
  | { type: 'italic' }
  | { type: 'underline' }
  | { type: 'strike' }
  | { type: 'font'; family: string }
  | { type: 'size'; size: number }
  | { type: 'color'; hex: string }
  | { type: 'align'; align: Align };

export const MIN_SIZE = 1;
export const MAX_SIZE = 400;

/** Parse `#rrggbb` into 0..1 channels, or `null` when malformed. */
export function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return null;
  return [parseInt(m[1]!, 16) / 255, parseInt(m[2]!, 16) / 255, parseInt(m[3]!, 16) / 255];
}

/** `[r,g,b]` in 0..1 to `#rrggbb` (clamped). */
export function rgbToHex(rgb: readonly [number, number, number] | null): string {
  if (!rgb) return '#000000';
  return '#' + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
}

/**
 * Run a formatting command against the engine. Returns `false` (and does nothing) when the
 * command is invalid: empty family, non-finite or out-of-range size, malformed colour.
 */
export function applyFormat(api: FormatApi, cmd: FormatCmd): boolean {
  switch (cmd.type) {
    case 'bold': api.textEditToggleBold(); return true;
    case 'italic': api.textEditToggleItalic(); return true;
    case 'underline': api.textEditToggleUnderline(); return true;
    case 'strike': api.textEditToggleStrike(); return true;
    case 'font':
      if (!cmd.family) return false;
      api.textEditSetFont(cmd.family);
      return true;
    case 'size':
      if (!Number.isFinite(cmd.size) || cmd.size < MIN_SIZE || cmd.size > MAX_SIZE) return false;
      api.textEditSetSize(cmd.size);
      return true;
    case 'color': {
      const rgb = hexToRgb(cmd.hex);
      if (!rgb) return false;
      api.textEditApplyColor(...rgb);
      return true;
    }
    case 'align': api.textEditSetAlign(cmd.align); return true;
  }
}
