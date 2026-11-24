import { describe, expect, it } from 'vitest';
import { cssToPt } from '@pdf-core/pdf-ui-core';
import {
  PAD_BOTTOM, PAD_TOP, PAGE_GAP, MAX_ZOOM, MIN_ZOOM,
  clampZoom, currentPageFor, fitWidthScale, layoutPages, pdfRectToPageCss,
  percentLabel, scrollTopForPage, stepZoom, visibleRange,
  cssToUser, dimsFromGeometry, displayToUser, userToDisplay,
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

describe('rotation and MediaBox origin mapping', () => {
  type R = 0 | 90 | 180 | 270;
  const BOX: [number, number, number, number] = [100, 50, 400, 250]; // 300 x 200, non-zero origin
  const ZERO: [number, number, number, number] = [0, 0, 300, 200];
  const cases: Array<[R, [number, number, number, number]]> = [
    [0, ZERO], [90, ZERO], [180, ZERO], [270, ZERO],
    [0, BOX], [90, BOX], [180, BOX], [270, BOX],
  ];

  it('swaps display size for 90/270 only', () => {
    expect(dimsFromGeometry(ZERO, 0)).toMatchObject({ widthPt: 300, heightPt: 200 });
    expect(dimsFromGeometry(ZERO, 90)).toMatchObject({ widthPt: 200, heightPt: 300 });
    expect(dimsFromGeometry(ZERO, 180)).toMatchObject({ widthPt: 300, heightPt: 200 });
    expect(dimsFromGeometry(BOX, 270)).toMatchObject({ widthPt: 200, heightPt: 300 });
  });

  // Lower-left user corner and upper-right user corner land where a clockwise /Rotate puts them
  // (matches the engine render: tests/render_rotation.rs in pdf-core).
  it.each([
    [0, 'bottom-left', [0, 200], [300, 0]],
    [90, 'top-left', [0, 0], [200, 300]],
    [180, 'top-right', [300, 0], [0, 200]],
    [270, 'bottom-right', [200, 300], [0, 0]],
  ] as Array<[R, string, [number, number], [number, number]]>)(
    'rotate %i puts the user lower-left at the display %s',
    (rot, _name, ll, ur) => {
      for (const box of [ZERO, BOX]) {
        const page = dimsFromGeometry(box, rot);
        expect(userToDisplay(page, box[0], box[1])).toEqual(ll);
        expect(userToDisplay(page, box[2], box[3])).toEqual(ur);
      }
    },
  );

  it.each(cases)('round-trips user <-> display at rotate %i', (rot, box) => {
    const page = dimsFromGeometry(box, rot);
    for (const [x, y] of [[box[0], box[1]], [box[0] + 40, box[1] + 140], [box[2], box[3]], [box[0] + 123.5, box[1] + 7.25]] as Array<[number, number]>) {
      const [dx, dy] = userToDisplay(page, x, y);
      expect(dx).toBeGreaterThanOrEqual(0);
      expect(dy).toBeGreaterThanOrEqual(0);
      expect(dx).toBeLessThanOrEqual(page.widthPt);
      expect(dy).toBeLessThanOrEqual(page.heightPt);
      const [rx, ry] = displayToUser(page, dx, dy);
      expect(rx).toBeCloseTo(x, 9);
      expect(ry).toBeCloseTo(y, 9);
    }
  });

  it('maps a text rect (fixture "Hello") into the rotated CSS box', () => {
    // Fixture text bounds [40,140,160,164] on page 0..300x0..200.
    const r0 = pdfRectToPageCss([40, 140, 160, 164], dimsFromGeometry(ZERO, 0), 1);
    expect(r0).toEqual({ left: 40, top: 36, width: 120, height: 24 });
    const r90 = pdfRectToPageCss([40, 140, 160, 164], dimsFromGeometry(ZERO, 90), 2);
    expect(r90).toEqual({ left: 280, top: 80, width: 48, height: 240 });
    const r180 = pdfRectToPageCss([40, 140, 160, 164], dimsFromGeometry(ZERO, 180), 1);
    expect(r180).toEqual({ left: 140, top: 140, width: 120, height: 24 });
    const r270 = pdfRectToPageCss([40, 140, 160, 164], dimsFromGeometry(ZERO, 270), 1);
    expect(r270).toEqual({ left: 36, top: 140, width: 24, height: 120 });
  });

  it('applies the non-zero MediaBox origin', () => {
    const page = dimsFromGeometry(BOX, 0);
    expect(pdfRectToPageCss([140, 190, 260, 214], page, 1)).toEqual({ left: 40, top: 36, width: 120, height: 24 });
  });

  it('maps a CSS click back to user space at zoom 1.5 for every rotation', () => {
    for (const [rot, box] of cases) {
      const page = dimsFromGeometry(box, rot);
      const [dx, dy] = userToDisplay(page, box[0] + 40, box[1] + 140);
      const [ux, uy] = cssToUser(page, dx * 1.5, dy * 1.5, 1.5);
      expect(ux).toBeCloseTo(box[0] + 40, 9);
      expect(uy).toBeCloseTo(box[1] + 140, 9);
    }
  });

  it('treats pages without geometry as unrotated zero-origin boxes', () => {
    expect(userToDisplay({ widthPt: 300, heightPt: 200 }, 10, 20)).toEqual([10, 180]);
  });
});
