import { describe, expect, it } from 'vitest';
import { dimsFromGeometry } from '../geometry';
import { blockRect, hitBlock, paddedCss, pageFontSize, thicken, tileMatrix, tileRect, xPtsAt } from '../text/geo';

const block = { x: 100, y: 700, width: 60, fontSize: 12 };
const upright = dimsFromGeometry([0, 0, 612, 792], 0);

describe('text geometry', () => {
  it('builds the line rect around the baseline', () => {
    const r = blockRect(block);
    expect(r[0]).toBe(100);
    expect(r[2]).toBe(160);
    expect(r[1]).toBeCloseTo(700 - 3.6);
    expect(r[3]).toBeCloseTo(700 + 10.2);
    expect(blockRect(block, 10)[2]).toBe(110);
  });

  it('sizes the line from the page-space font size, not the raw Tf operand', () => {
    const scaled = { x: 100, y: 700, width: 60, fontSize: 20, fontSizePage: 10 };
    expect(pageFontSize(scaled)).toBe(10);
    const r = blockRect(scaled);
    expect(r[1]).toBeCloseTo(700 - 3);
    expect(r[3]).toBeCloseTo(700 + 8.5);
  });

  it('uses engine ascent/descent when the block is open', () => {
    const r = blockRect(block, 40, { ascent: 8, descent: 2.5 });
    expect(r).toEqual([100, 697.5, 140, 708]);
  });

  it('hits blocks in an upright page (css y is flipped)', () => {
    const cssY = 792 - 702; // just above the baseline
    expect(hitBlock([block], upright, 120, cssY, 1)).toBe(block);
    expect(hitBlock([block], upright, 120, cssY + 100, 1)).toBeNull();
    expect(hitBlock([block], upright, 400, cssY, 1)).toBeNull();
    expect(hitBlock([block], upright, 120 * 2, cssY * 2, 2)).toBe(block);
  });

  it('hit-tests a scaled block by its page-space height', () => {
    const scaled = { x: 100, y: 700, width: 60, fontSize: 20, fontSizePage: 10 };
    expect(hitBlock([scaled], upright, 120, 792 - 708, 1)).toBe(scaled);
    expect(hitBlock([scaled], upright, 120, 792 - 690, 1)).toBeNull();
  });

  it('prefers the block whose baseline is nearest when boxes overlap', () => {
    const a = { x: 0, y: 100, width: 50, fontSize: 20 };
    const b = { x: 0, y: 110, width: 50, fontSize: 20 };
    expect(hitBlock([a, b], upright, 10, 792 - 109, 1)).toBe(b);
    expect(hitBlock([a, b], upright, 10, 792 - 101, 1)).toBe(a);
  });

  for (const rotate of [0, 90, 180, 270] as const) {
    it(`xPtsAt returns the offset along the baseline on a /Rotate ${rotate} page`, () => {
      const dims = dimsFromGeometry([0, 0, 300, 200], rotate);
      // Display position of the user point 25 pt right of the block origin.
      const b = { x: 40, y: 100, width: 80, fontSize: 12 };
      const rect = paddedCss([65, 100, 65, 100], dims, 1.5);
      expect(xPtsAt(b, dims, rect.left, rect.top, 1.5)).toBeCloseTo(25);
    });
  }

  it('honours a MediaBox origin', () => {
    const dims = dimsFromGeometry([100, 50, 400, 250], 0);
    const b = { x: 140, y: 100, width: 80, fontSize: 12 };
    const r = paddedCss([b.x + 10, b.y, b.x + 10, b.y], dims, 1);
    expect(xPtsAt(b, dims, r.left, r.top, 1)).toBeCloseTo(10);
  });

  it('thickens a zero-width caret rect in the thin direction only', () => {
    expect(thicken({ left: 10, top: 5, width: 0, height: 20 })).toEqual({ left: 9.25, top: 5, width: 1.5, height: 20 });
    expect(thicken({ left: 10, top: 5, width: 20, height: 0 })).toEqual({ left: 10, top: 4.25, width: 20, height: 1.5 });
    expect(thicken({ left: 1, top: 1, width: 4, height: 6 })).toEqual({ left: 1, top: 1, width: 4, height: 6 });
  });

  it('places the engine tile upright for rotation 0', () => {
    const [a, b, c, d, e, f] = tileMatrix(block, 30, upright, 2);
    expect([a, b, c, d]).toEqual([1, 0, 0, 1]);
    const pad = Math.max(0.15 * 12, 1);
    expect(e).toBeCloseTo((100 - pad) * 2);
    // tile top in user space = baseline - descent + height/k
    expect(f).toBeCloseTo((792 - (700 - 3.6 + 15)) * 2);
  });

  it('rotates the tile with the page', () => {
    const m = (r: 0 | 90 | 180 | 270) => tileMatrix(block, 30, dimsFromGeometry([0, 0, 612, 792], r), 1).slice(0, 4);
    expect(m(90)).toEqual([0, 1, -1, 0]);
    expect(m(180)).toEqual([-1, 0, 0, -1]);
    expect(m(270)).toEqual([0, -1, 1, 0]);
  });

  it('computes the tile rect in user space', () => {
    const r = tileRect(block, 120, 30, 2);
    expect(r[0]).toBeCloseTo(100 - 1.8);
    expect(r[2] - r[0]).toBeCloseTo(60);
    expect(r[3] - r[1]).toBeCloseTo(15);
  });

  it('places the tile from page-space metrics and the engine descent', () => {
    const scaled = { x: 100, y: 700, width: 60, fontSize: 20, fontSizePage: 10 };
    const [a, b, c, d, e, f] = tileMatrix(scaled, 30, upright, 2, 2.5);
    expect([a, b, c, d]).toEqual([1, 0, 0, 1]);
    expect(e).toBeCloseTo((100 - 1.5) * 2);
    expect(f).toBeCloseTo((792 - (700 - 2.5 + 15)) * 2);

    const r = tileRect(scaled, 120, 30, 2, 2.5);
    expect(r[0]).toBeCloseTo(100 - 1.5);
    expect(r[1]).toBeCloseTo(700 - 2.5);
    expect(r[2] - r[0]).toBeCloseTo(60);
    expect(r[3] - r[1]).toBeCloseTo(15);
  });
});
