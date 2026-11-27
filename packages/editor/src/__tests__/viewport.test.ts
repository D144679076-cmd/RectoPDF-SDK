import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RenderQueue } from '../view/render-queue';
import type { Pixels } from '../view/render-queue';
import { Viewport } from '../view/viewport';
import { PAD_TOP } from '../geometry';

const px = (): Pixels => ({ width: 4, height: 4, data: new Uint8ClampedArray(64) });
const sizes = Array.from({ length: 20 }, () => ({ widthPt: 600, heightPt: 800 }));

function setup(viewH = 900) {
  const scroller = document.createElement('div');
  const pagesEl = document.createElement('div');
  scroller.append(pagesEl);
  document.body.append(scroller);
  Object.defineProperty(scroller, 'clientHeight', { value: viewH, configurable: true });
  const rendered: number[] = [];
  const queue = new RenderQueue((p) => (rendered.push(p), px()));
  const onPageChange = vi.fn();
  const onError = vi.fn();
  const vp = new Viewport(scroller, pagesEl, { onPageChange, onError, pageLabel: (n) => `Page ${n}` }, () => 2);
  return { scroller, pagesEl, queue, rendered, vp, onPageChange, onError };
}

const settle = () => new Promise((r) => setTimeout(r, 30));

describe('Viewport', () => {
  beforeEach(() => document.body.replaceChildren());
  afterEach(() => vi.restoreAllMocks());

  it('creates sized page boxes for every page but renders only the visible window', async () => {
    const { vp, queue, pagesEl, rendered } = setup();
    vp.setDocument(sizes, queue, 1);
    expect(pagesEl.querySelectorAll('.pdfe-page')).toHaveLength(20);
    const first = pagesEl.querySelector<HTMLElement>('.pdfe-page')!;
    expect(first.style.width).toBe('600px');
    expect(first.style.height).toBe('800px');
    await settle();
    expect(new Set(rendered).size).toBeLessThan(20);
    expect(rendered).toContain(0);
    expect(rendered).toContain(1);
    expect(vp.paintedCount).toBeGreaterThan(0);
    expect(pagesEl.querySelector('[data-rendered="true"]')).toBeTruthy();
    expect(pagesEl.querySelector('canvas')!.getAttribute('aria-label')).toBe('Page 1');
  });

  it('renders at device resolution (scale × dpr), screen resolution first', async () => {
    const { vp, queue } = setup();
    const spy = vi.spyOn(queue, 'enqueue');
    vp.setDocument(sizes, queue, 1.5);
    // First request for the first page: provisional at screen resolution (dpr 1), then the upgrade at 3.
    expect(spy.mock.calls[0]![1]).toBe(1.5);
    expect(spy.mock.calls[0]![2]).toBe('IMMEDIATE');
    expect(spy.mock.calls[1]![1]).toBe(3);
    expect(spy.mock.calls[1]![2]).toBe('PREFETCH');
    await settle();
    expect(vp.paintedCount).toBeGreaterThan(0);
  });

  it('warms up pages beyond the prefetch window at BACKGROUND priority', async () => {
    const { vp, queue } = setup();
    const spy = vi.spyOn(queue, 'enqueue');
    vp.setDocument(sizes, queue, 1);
    await settle();
    expect(spy.mock.calls.some((c) => c[2] === 'BACKGROUND')).toBe(true);
  });

  it('keeps the page box size unchanged between skeleton and painted canvas', async () => {
    const { vp, queue, pagesEl } = setup();
    vp.setDocument(sizes, queue, 1);
    const el = pagesEl.querySelector<HTMLElement>('.pdfe-page')!;
    const before = [el.style.width, el.style.height, el.hasAttribute('data-rendered')];
    await settle();
    expect(before).toEqual(['600px', '800px', false]);
    expect([el.style.width, el.style.height, el.hasAttribute('data-rendered')]).toEqual(['600px', '800px', true]);
  });

  it('renders newly visible pages after scrolling and reports the current page', async () => {
    const { vp, queue, scroller, rendered, onPageChange } = setup();
    vp.setDocument(sizes, queue, 1);
    await settle();
    scroller.scrollTop = vp.layout.tops[10]!;
    vp.update();
    await settle();
    expect(rendered).toContain(10);
    expect(onPageChange).toHaveBeenLastCalledWith(10);
  });

  it('releases canvases far from the viewport', async () => {
    const { vp, queue, scroller, pagesEl } = setup();
    vp.setDocument(sizes, queue, 1);
    await settle();
    expect(pagesEl.querySelector('[data-page="0"]')!.getAttribute('data-rendered')).toBe('true');
    scroller.scrollTop = vp.layout.tops[19]!;
    vp.update();
    await settle();
    expect(pagesEl.querySelector('[data-page="0"]')!.hasAttribute('data-rendered')).toBe(false);
    expect(pagesEl.querySelector<HTMLCanvasElement>('[data-page="0"] canvas')!.width).toBe(0);
  });

  it('scrollToPage jumps to the page top', async () => {
    const { vp, queue, scroller } = setup();
    vp.setDocument(sizes, queue, 1);
    vp.scrollToPage(3);
    expect(scroller.scrollTop).toBe(vp.layout.tops[3]! - PAD_TOP / 2);
    vp.scrollToPage(999);
    expect(scroller.scrollTop).toBeGreaterThan(vp.layout.tops[18]!);
    await settle();
  });

  it('zoom resizes pages and keeps the anchor page', async () => {
    const { vp, queue, scroller, pagesEl } = setup();
    vp.setDocument(sizes, queue, 1);
    vp.scrollToPage(5);
    vp.setScale(2);
    expect(pagesEl.querySelector<HTMLElement>('.pdfe-page')!.style.width).toBe('1200px');
    expect(scroller.scrollTop).toBeGreaterThan(vp.layout.tops[4]!);
    expect(vp.scale).toBe(2);
    vp.setScale(2); // no-op
    await settle();
  });

  it('draws and moves search highlights with zoom', () => {
    const { vp, queue, pagesEl } = setup();
    vp.setDocument(sizes, queue, 1);
    vp.setHits(
      [
        { pageIndex: 0, bounds: [100, 700, 200, 720] },
        { pageIndex: 1, bounds: [10, 10, 20, 20] },
      ],
      1,
    );
    const hits = pagesEl.querySelectorAll<HTMLElement>('.pdfe-hit');
    expect(hits).toHaveLength(2);
    expect(hits[0]!.style.left).toBe('100px');
    expect(hits[0]!.style.top).toBe('80px');
    expect(hits[1]!.classList.contains('is-current')).toBe(true);
    vp.setScale(2);
    expect(pagesEl.querySelector<HTMLElement>('.pdfe-hit')!.style.left).toBe('200px');
    vp.setHits([], -1);
    expect(pagesEl.querySelectorAll('.pdfe-hit')).toHaveLength(0);
  });

  it('scrollToRect centres a match in the upper third', () => {
    const { vp, queue, scroller } = setup(900);
    vp.setDocument(sizes, queue, 1);
    vp.scrollToRect(4, [10, 400, 50, 420]);
    expect(scroller.scrollTop).toBeCloseTo(vp.layout.tops[4]! + (800 - 420) - 300);
    vp.scrollToRect(99, [0, 0, 1, 1]); // unknown page ignored
  });

  it('invalidate() repaints pages', async () => {
    const { vp, queue, rendered } = setup();
    vp.setDocument(sizes, queue, 1);
    await settle();
    const before = rendered.length;
    queue.clear();
    vp.invalidate();
    await settle();
    expect(rendered.length).toBeGreaterThan(before);
  });

  it('reports render failures but ignores stale ones', async () => {
    const { vp, scroller, pagesEl, onError } = setup();
    const bad = new RenderQueue(() => {
      throw new Error('render exploded');
    });
    vp.setDocument(sizes, bad, 1);
    await settle();
    expect(onError).toHaveBeenCalled();
    bad.clear();
    vp.setDocument(null, null, 1);
    expect(pagesEl.children).toHaveLength(0);
    vp.update();
    vp.scrollToPage(0);
    scroller.dispatchEvent(new Event('scroll'));
  });

  it('scroll events are coalesced into one update via rAF', async () => {
    const { vp, queue, scroller } = setup();
    vp.setDocument(sizes, queue, 1);
    const spy = vi.spyOn(vp, 'update');
    scroller.scrollTop = 2000;
    scroller.dispatchEvent(new Event('scroll'));
    scroller.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 50));
    expect(spy).toHaveBeenCalledTimes(1);
    vp.destroy();
    scroller.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 50));
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
