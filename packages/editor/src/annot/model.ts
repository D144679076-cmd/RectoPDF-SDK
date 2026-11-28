import type { MarkupAnnotation, MarkupKind } from '@rectopdf/sdk';
import { cssToUser, userToDisplay } from '../geometry';
import type { PageDims } from '../geometry';
import type { AnnotKey } from './strings';

export type Rgb = [number, number, number];
export type Box = [number, number, number, number];

/** Sub-tools of the Annotate tool. */
export type AnnotTool = 'select' | 'highlight' | 'underline' | 'strikeout' | 'note' | 'ink' | 'square' | 'circle';

export const ANNOT_TOOLS: ReadonlyArray<{ id: AnnotTool; label: AnnotKey; hint: AnnotKey }> = [
  { id: 'select', label: 'select', hint: 'hintSelect' },
  { id: 'highlight', label: 'highlight', hint: 'hintMarkup' },
  { id: 'underline', label: 'underline', hint: 'hintMarkup' },
  { id: 'strikeout', label: 'strikeout', hint: 'hintMarkup' },
  { id: 'note', label: 'note', hint: 'hintNote' },
  { id: 'ink', label: 'ink', hint: 'hintInk' },
  { id: 'square', label: 'square', hint: 'hintShape' },
  { id: 'circle', label: 'circle', hint: 'hintShape' },
];

export const PALETTE: ReadonlyArray<{ key: AnnotKey; rgb: Rgb }> = [
  { key: 'swatchYellow', rgb: [1, 0.92, 0.2] },
  { key: 'swatchGreen', rgb: [0.3, 0.85, 0.4] },
  { key: 'swatchBlue', rgb: [0.2, 0.45, 0.95] },
  { key: 'swatchRed', rgb: [0.9, 0.15, 0.15] },
  { key: 'swatchOrange', rgb: [1, 0.55, 0.1] },
  { key: 'swatchBlack', rgb: [0, 0, 0] },
];

/** The colour a tool starts with until the user picks one. */
export function defaultColor(tool: AnnotTool): Rgb {
  switch (tool) {
    case 'highlight': return PALETTE[0]!.rgb;
    case 'underline': return PALETTE[2]!.rgb;
    case 'strikeout': case 'square': case 'circle': case 'ink': return PALETTE[3]!.rgb;
    case 'note': return [1, 0.85, 0.2];
    default: return PALETTE[0]!.rgb;
  }
}

/** Default opacity of a tool (highlights are see-through). */
export function defaultOpacity(tool: AnnotTool): number {
  return tool === 'highlight' ? 0.5 : 1;
}

export function isMarkup(tool: AnnotTool): tool is 'highlight' | 'underline' | 'strikeout' {
  return tool === 'highlight' || tool === 'underline' || tool === 'strikeout';
}

export function isShape(tool: AnnotTool): tool is 'square' | 'circle' {
  return tool === 'square' || tool === 'circle';
}

export function rgbToHex(c: Rgb): string {
  return `#${c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** Parse `#rrggbb`; `null` when malformed. */
export function hexToRgb(hex: string): Rgb | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  return m ? [parseInt(m[1]!, 16) / 255, parseInt(m[2]!, 16) / 255, parseInt(m[3]!, 16) / 255] : null;
}

/** An annotation of the document with the page it is on. */
export interface Annot extends MarkupAnnotation {
  page: number;
}

/** String key naming an annotation subtype. */
export function typeKey(subtype: string): AnnotKey {
  switch (subtype) {
    case 'Highlight': return 'typeHighlight';
    case 'Underline': return 'typeUnderline';
    case 'StrikeOut': return 'typeStrike';
    case 'Text': return 'typeNote';
    case 'Ink': return 'typeInk';
    case 'Square': return 'typeSquare';
    case 'Circle': return 'typeCircle';
    default: return 'typeOther';
  }
}

/** Engine kind for a drawing tool; `null` for `select`. */
export function kindOf(tool: AnnotTool): MarkupKind | null {
  return tool === 'select' ? null : tool;
}

/** Observable state of the Annotate tool (pure data + subscriptions). */
export interface AnnotView {
  tool: AnnotTool;
  color: Rgb;
  opacity: number;
  width: number;
  selected: number | null;
  /** A note waiting for its text: page, x, y in user space. */
  pendingNote: { page: number; x: number; y: number } | null;
}

export class AnnotState {
  private s: AnnotView = { tool: 'select', color: defaultColor('highlight'), opacity: 1, width: 2, selected: null, pendingNote: null };
  private colorTouched = false;
  private opacityTouched = false;
  private listeners = new Set<(s: Readonly<AnnotView>) => void>();

  get view(): Readonly<AnnotView> {
    return this.s;
  }

  subscribe(fn: (s: Readonly<AnnotView>) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private set(p: Partial<AnnotView>): void {
    this.s = { ...this.s, ...p };
    for (const fn of [...this.listeners]) fn(this.s);
  }

  setTool(tool: AnnotTool): void {
    const p: Partial<AnnotView> = { tool, pendingNote: null };
    if (!this.colorTouched && tool !== 'select') p.color = defaultColor(tool);
    if (!this.opacityTouched && tool !== 'select') p.opacity = defaultOpacity(tool);
    if (tool !== 'select') p.selected = null;
    this.set(p);
  }

  /** Pick a colour (the user's choice then survives tool changes). */
  setColor(color: Rgb): void {
    this.colorTouched = true;
    this.set({ color });
  }

  setOpacity(opacity: number): void {
    this.opacityTouched = true;
    this.set({ opacity: Math.max(0.05, Math.min(1, opacity)) });
  }

  setWidth(width: number): void {
    this.set({ width: Math.max(0.5, Math.min(20, width)) });
  }

  select(id: number | null): void {
    if (this.s.selected !== id) this.set({ selected: id });
  }

  setPendingNote(n: AnnotView['pendingNote']): void {
    this.set({ pendingNote: n });
  }

  /** Reflect the properties of the selected annotation in the pickers (does not count as a user choice). */
  adopt(a: Annot): void {
    this.set({ color: a.color, opacity: a.opacity, width: a.width });
  }
}

/** Move a user-space rect. */
export function translateBox(b: Box, dx: number, dy: number): Box {
  return [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy];
}

/** User-space delta for a display-space delta in points (honours page rotation). */
export function userDelta(dims: PageDims, dxPt: number, dyPt: number): [number, number] {
  const a = cssToUser(dims, 0, 0, 1);
  const b = cssToUser(dims, dxPt, dyPt, 1);
  return [b[0] - a[0], b[1] - a[1]];
}

/** Normalised user-space rect spanned by two page CSS points. */
export function boxFromCss(dims: PageDims, scale: number, x0: number, y0: number, x1: number, y1: number): Box {
  const [ax, ay] = cssToUser(dims, x0, y0, scale);
  const [bx, by] = cssToUser(dims, x1, y1, scale);
  return [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)];
}

/** Resize handles of a shape, as the sides they move. */
export type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
export const HANDLES: readonly Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

/**
 * New display-space rect (CSS px: left, top, right, bottom) after dragging `handle` by (dx, dy);
 * never smaller than `min` px on a side.
 */
export function resizeCss(r: Box, handle: Handle, dx: number, dy: number, min = 8): Box {
  let [l, t, rt, b] = r;
  if (handle.includes('w')) l = Math.min(l + dx, rt - min);
  if (handle.includes('e')) rt = Math.max(rt + dx, l + min);
  if (handle.includes('n')) t = Math.min(t + dy, b - min);
  if (handle.includes('s')) b = Math.max(b + dy, t + min);
  return [l, t, rt, b];
}

/** CSS-pixel box (left, top, right, bottom) of a user-space rect. */
export function cssBox(dims: PageDims, scale: number, r: Box): Box {
  const [ax, ay] = userToDisplay(dims, r[0], r[1]);
  const [bx, by] = userToDisplay(dims, r[2], r[3]);
  return [Math.min(ax, bx) * scale, Math.min(ay, by) * scale, Math.max(ax, bx) * scale, Math.max(ay, by) * scale];
}

/** Keep points that are at least `minDist` apart (drops jitter from a freehand stroke). */
export function thinStroke(points: ReadonlyArray<[number, number]>, minDist = 1.5): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= minDist) out.push(p);
  }
  const end = points[points.length - 1];
  if (end && out.length && out[out.length - 1] !== end) out.push(end);
  return out;
}

/** A default shape (rectangle or ellipse) centred in the page, 160 x 90 pt, in user space. */
export function centredBox(dims: PageDims, w = 160, h = 90): Box {
  const [cx, cy] = cssToUser(dims, dims.widthPt / 2, dims.heightPt / 2, 1);
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}
