import { describe, expect, it } from 'vitest';
import { cssToPt } from '@pdf-core/pdf-ui-core';
import {
  PAD_BOTTOM, PAD_TOP, PAGE_GAP, MAX_ZOOM, MIN_ZOOM,
  clampZoom, currentPageFor, fitWidthScale, layoutPages, pdfRectToPageCss,
  percentLabel, scrollTopForPage, stepZoom, visibleRange,
} from '../geometry';

const letter = { widthPt: 612, heightPt: 792 };

describe('zoom helpers', () => {
  it('clamps and sanitises', () => {
    expect(clampZoom(100)).toBe(MAX_ZOOM);
    expect(clampZoom(0)).toBe(MIN_ZOOM);
    expect(clampZoom(NaN)).toBe(1);
    expect(clampZoom(1.5)).toBe(1.5);
  });
  it('steps through presets in both directions', () => {
    expect(stepZoom(1, 1)).toBe(1.25);
    expect(stepZoom(1, -1)).toBe(0.75);
    expect(stepZoom(0.9, 1)).toBe(1);
    expect(stepZoom(0.9, -1)).toBe(0.75);
    expect(stepZoom(4, 1)).toBe(4);
    expect(stepZoom(0.25, -1)).toBe(0.25);
  });
  it('formats percentages', () => {
    expect(percentLabel(1)).toBe('100%');
    expect(percentLabel(1.256)).toBe('126%');
  });
  it('computes fit-width with the side padding removed', () => {
    expect(fitWidthScale(600, 648)).toBeCloseTo(1, 5);
    expect(fitWidthScale(600, 1248)).toBeCloseTo(2, 5);
    expect(fitWidthScale(0, 800)).toBe(1);
    expect(fitWidthScale(600, 0)).toBe(1);
  });
});

describe('page layout', () => {
  const layout = layoutPages([letter, letter, letter], 1);
  it('stacks pages with padding and gap', () => {
    expect(layout.tops).toEqual([PAD_TOP, PAD_TOP + 792 + PAGE_GAP, PAD_TOP + 2 * (792 + PAGE_GAP)]);
    expect(layout.total).toBe(PAD_TOP + 3 * 792 + 2 * PAGE_GAP + PAD_BOTTOM);
    expect(layout.widths[0]).toBe(612);
  });
  it('scales with zoom', () => {
    expect(layoutPages([letter], 2).heights[0]).toBe(1584);
  });
  it('empty layout has only padding', () => {
    expect(layoutPages([], 1).total).toBe(PAD_TOP + PAD_BOTTOM);
  });
  it('finds the visible range', () => {
    expect(visibleRange(layout, 0, 600)).toEqual([0, 0]);
    expect(visibleRange(layout, 700, 600)).toEqual([0, 1]);
    expect(visibleRange(layout, 5000, 600)).toEqual([2, 2]);
    expect(visibleRange(layoutPages([], 1), 0, 600)).toEqual([0, -1]);
  });
  it('snaps to nearest page when scrolled into padding', () => {
    const tiny = layoutPages([{ widthPt: 10, heightPt: 10 }], 1);
    expect(visibleRange(tiny, 0, 5)).toEqual([0, 0]);
    expect(visibleRange(tiny, 70, 5)).toEqual([0, 0]);
  });
  it('picks the current page from scroll offset', () => {
    expect(currentPageFor(layout, 0, 600)).toBe(0);
    expect(currentPageFor(layout, layout.tops[1]! - 10, 600)).toBe(1);
    expect(currentPageFor(layout, layout.tops[1]!, 600)).toBe(1);
    expect(currentPageFor(layout, layout.tops[2]!, 600)).toBe(2);
    expect(currentPageFor(layout, layout.total - 600, 600)).toBe(2);
    expect(currentPageFor(layoutPages([], 1), 0, 600)).toBe(0);
  });
  it('computes scroll offsets for pages', () => {
    expect(scrollTopForPage(layout, 0)).toBe(PAD_TOP / 2);
    expect(scrollTopForPage(layout, 99)).toBe(layout.tops[2]! - PAD_TOP / 2);
  });
});

describe('PDF ↔ CSS mapping', () => {
  it.each([0.5, 1, 1.5, 2, 4])('maps a rect at zoom %s and round-trips with cssToPt', (scale) => {
    const r = pdfRectToPageCss([100, 700, 200, 720], letter, scale);
    expect(r.left).toBeCloseTo(100 * scale);
    expect(r.top).toBeCloseTo((792 - 720) * scale);
    expect(r.width).toBeCloseTo(100 * scale);
    expect(r.height).toBeCloseTo(20 * scale);
    const back = cssToPt(r.left, r.top, { pageWidthPt: 612, pageHeightPt: 792, scale, dpr: 1 });
    expect(back.x).toBeCloseTo(100);
    expect(back.y).toBeCloseTo(720);
  });
  it('normalises inverted rects', () => {
    const r = pdfRectToPageCss([200, 720, 100, 700], letter, 1);
    expect(r.width).toBeGreaterThan(0);
    expect(r.height).toBeGreaterThan(0);
  });
});
