import type { TextSpan } from '@rectopdf/sdk';

/** Rectangle `[x1, y1, x2, y2]` in PDF user space (origin bottom-left). */
export type Box = [number, number, number, number];

/** A word of page text with its box in user space. */
export interface Word {
  text: string;
  box: Box;
}

/** Ascent / descent of a word box as a fraction of the font size. */
const ASCENT = 0.82;
const DESCENT = 0.22;

/** Turn the engine's word spans into word boxes (reading order is the engine's). */
export function wordsFromSpans(spans: readonly TextSpan[]): Word[] {
  const out: Word[] = [];
  for (const s of spans) {
    if (!s.text.trim() || !(s.width > 0)) continue;
    const size = s.height > 0 ? s.height : s.fontSize || 10;
    out.push({ text: s.text, box: [s.x, s.y - DESCENT * size, s.x + s.width, s.y + ASCENT * size] });
  }
  return out;
}

function dist(b: Box, x: number, y: number): number {
  const dx = x < b[0] ? b[0] - x : x > b[2] ? x - b[2] : 0;
  const dy = y < b[1] ? b[1] - y : y > b[3] ? y - b[3] : 0;
  return Math.hypot(dx, dy);
}

/** Index of the word under (x, y) or the nearest within `tolerance` points; -1 when none. */
export function wordIndexAt(words: readonly Word[], x: number, y: number, tolerance = 2): number {
  let best = -1;
  let bestD = tolerance;
  words.forEach((w, i) => {
    const d = dist(w.box, x, y);
    if (d <= bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

/** Words from the one at point `a` to the one at point `b` inclusive, in reading order; empty when either misses text. */
export function wordsBetween(words: readonly Word[], a: [number, number], b: [number, number], tolerance = 6): Word[] {
  const i = wordIndexAt(words, a[0], a[1], tolerance);
  const j = wordIndexAt(words, b[0], b[1], tolerance);
  if (i < 0 || j < 0) return [];
  return words.slice(Math.min(i, j), Math.max(i, j) + 1);
}

/** Words whose box intersects `rect` (used for rectangle redaction marks). */
export function wordsInRect(words: readonly Word[], rect: Box): Word[] {
  return words.filter((w) => w.box[0] < rect[2] && w.box[2] > rect[0] && w.box[1] < rect[3] && w.box[3] > rect[1]);
}

/** Bounding box of several boxes. */
export function unionBox(boxes: readonly Box[]): Box {
  return boxes.reduce<Box>(
    (u, b) => [Math.min(u[0], b[0]), Math.min(u[1], b[1]), Math.max(u[2], b[2]), Math.max(u[3], b[3])],
    [Infinity, Infinity, -Infinity, -Infinity],
  );
}

/** Merge words that sit on one line into one box per line. */
export function lineBoxes(words: readonly Word[]): Box[] {
  const lines: Box[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    const h = w.box[3] - w.box[1];
    if (last && Math.abs(last[1] - w.box[1]) < h * 0.5) lines[lines.length - 1] = unionBox([last, w.box]);
    else lines.push([...w.box]);
  }
  return lines;
}

/** Quad points (top-left, top-right, bottom-left, bottom-right per line) covering `words`. */
export function quadPoints(words: readonly Word[]): number[] {
  return lineBoxes(words).flatMap((b) => [b[0], b[3], b[2], b[3], b[0], b[1], b[2], b[1]]);
}

/** The selected text, words joined by spaces. */
export function textOf(words: readonly Word[]): string {
  return words.map((w) => w.text).join(' ');
}

/** Lazily extracted words per page; `clear` after the document changed. */
export class WordCache {
  private pages = new Map<number, Word[]>();

  constructor(private readonly extract: (page: number) => TextSpan[]) {}

  get(page: number): Word[] {
    let w = this.pages.get(page);
    if (!w) {
      try {
        w = wordsFromSpans(this.extract(page));
      } catch {
        w = [];
      }
      this.pages.set(page, w);
    }
    return w;
  }

  clear(): void {
    this.pages.clear();
  }
}
