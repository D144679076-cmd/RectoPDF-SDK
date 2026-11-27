import { afterEach, describe, expect, it, vi } from 'vitest';
import { cssToPt, makeViewport, pdfRectToCss, ptToCss } from '../coords';
import { getDpr, logicalToPhysical, physicalToLogical } from '../dpi';
import { computeScale, pageCssSize } from '../layout';

const vp = makeViewport(600, 800, 2, 1);

describe('coords', () => {
  it('makeViewport stores its inputs', () => {
    expect(vp).toEqual({ pageWidthPt: 600, pageHeightPt: 800, scale: 2, dpr: 1 });
  });

  it('ptToCss flips the y axis (PDF origin bottom-left, CSS top-left)', () => {
    expect(ptToCss(0, 800, vp)).toEqual({ x: 0, y: 0 });
    expect(ptToCss(10, 0, vp)).toEqual({ x: 20, y: 1600 });
  });

  it('cssToPt is the inverse of ptToCss', () => {
    const p = ptToCss(123, 456, vp);
    expect(cssToPt(p.x, p.y, vp)).toEqual({ x: 123, y: 456 });
  });

  it('pdfRectToCss converts [x1,y1,x2,y2] to a top-left rect', () => {
    expect(pdfRectToCss([10, 700, 110, 780], vp)).toEqual({ left: 20, top: 40, width: 200, height: 160 });
  });
});

describe('layout', () => {
  it('actual is always 1', () => {
    expect(computeScale(600, 800, 100, 100, 'actual')).toBe(1);
  });

  it('fill fits the width, fit fits both dimensions', () => {
    expect(computeScale(600, 800, 300, 1000, 'fill')).toBe(0.5);
    expect(computeScale(600, 800, 300, 1000, 'fit')).toBe(0.5);
    expect(computeScale(600, 800, 1200, 400, 'fit')).toBe(0.5);
  });

  it('pageCssSize multiplies by scale', () => {
    expect(pageCssSize(600, 800, 1.5)).toEqual({ cssWidth: 900, cssHeight: 1200 });
  });
});

describe('dpi', () => {
  afterEach(() => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true });
  });

  it('reads window.devicePixelRatio and falls back to 1', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
    expect(getDpr()).toBe(2);
    Object.defineProperty(window, 'devicePixelRatio', { value: 0, configurable: true });
    expect(getDpr()).toBe(1);
  });

  it('returns 1 when there is no window (SSR)', () => {
    vi.stubGlobal('window', undefined);
    expect(getDpr()).toBe(1);
    vi.unstubAllGlobals();
  });

  it('converts between logical and physical pixels', () => {
    expect(logicalToPhysical(100, 2)).toBe(200);
    expect(physicalToLogical(200, 2)).toBe(100);
    Object.defineProperty(window, 'devicePixelRatio', { value: 3, configurable: true });
    expect(logicalToPhysical(10)).toBe(30);
    expect(physicalToLogical(30)).toBe(10);
  });
});
