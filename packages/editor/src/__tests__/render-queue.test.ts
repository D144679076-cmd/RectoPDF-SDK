import { describe, expect, it, vi } from 'vitest';
import { RenderQueue, StaleRenderError } from '../view/render-queue';
import type { Pixels } from '../view/render-queue';

const px = (w = 2, h = 2): Pixels => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });

describe('RenderQueue', () => {
  it('renders, caches and serves repeat requests from cache', async () => {
    const fn = vi.fn(() => px());
    const q = new RenderQueue(fn);
    const a = await q.enqueue(0, 1, 'IMMEDIATE');
    const b = await q.enqueue(0, 1, 'IMMEDIATE');
    expect(a).toBe(b);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(q.getCached(0, 1)).toBe(a);
    expect(q.getCached(0, 2)).toBeUndefined();
    expect(q.cached).toBe(1);
  });

  it('runs IMMEDIATE before PREFETCH before BACKGROUND', async () => {
    const order: number[] = [];
    const q = new RenderQueue((p) => (order.push(p), px()));
    const jobs = [q.enqueue(3, 1, 'BACKGROUND'), q.enqueue(2, 1, 'PREFETCH'), q.enqueue(1, 1, 'IMMEDIATE')];
    await Promise.all(jobs);
    expect(order[0]).toBe(1);
    expect(order.slice(1)).toEqual([2, 3]);
  });

  it('de-duplicates in-flight jobs and promotes priority', async () => {
    const order: number[] = [];
    const q = new RenderQueue((p) => (order.push(p), px()));
    const slow = q.enqueue(5, 1, 'BACKGROUND');
    const other = q.enqueue(6, 1, 'PREFETCH');
    const promoted = q.enqueue(5, 1, 'IMMEDIATE');
    const [a, , c] = await Promise.all([slow, other, promoted]);
    expect(a).toBe(c);
    expect(order).toEqual([5, 6]);
  });

  it('propagates render errors and keeps draining', async () => {
    const q = new RenderQueue((p) => {
      if (p === 0) throw new Error('boom');
      return px();
    });
    const bad = q.enqueue(0, 1, 'IMMEDIATE');
    const good = q.enqueue(1, 1, 'IMMEDIATE');
    await expect(bad).rejects.toThrow('boom');
    await expect(good).resolves.toBeTruthy();
  });

  it('clear() rejects pending jobs with StaleRenderError and drops the cache', async () => {
    const fn = vi.fn(() => px());
    const q = new RenderQueue(fn);
    await q.enqueue(0, 1, 'IMMEDIATE');
    const pending = q.enqueue(1, 1, 'PREFETCH');
    q.clear();
    await expect(pending).rejects.toBeInstanceOf(StaleRenderError);
    expect(q.cached).toBe(0);
    await q.enqueue(0, 1, 'IMMEDIATE');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('clear() while a job waits for its turn never renders against the stale document', async () => {
    const fn = vi.fn(() => px());
    const q = new RenderQueue(fn);
    const p = q.enqueue(0, 1, 'IMMEDIATE');
    q.clear();
    await expect(p).rejects.toBeInstanceOf(StaleRenderError);
    expect(fn).not.toHaveBeenCalled();
  });

  it('prune() drops only PREFETCH jobs outside the keep window', async () => {
    const order: number[] = [];
    const q = new RenderQueue((p) => (order.push(p), px()));
    const first = q.enqueue(0, 1, 'IMMEDIATE');
    const far = q.enqueue(50, 1, 'PREFETCH');
    const near = q.enqueue(1, 1, 'PREFETCH');
    const thumb = q.enqueue(60, 1, 'BACKGROUND');
    q.prune((p) => p < 10);
    await expect(far).rejects.toBeInstanceOf(StaleRenderError);
    await Promise.all([first, near, thumb]);
    expect(order).toEqual([0, 1, 60]);
    expect(q.pending).toBe(0);
  });

  it('evicts least-recently-used entries over the entry limit', async () => {
    const q = new RenderQueue(() => px(), { maxEntries: 2 });
    await q.enqueue(0, 1, 'IMMEDIATE');
    await q.enqueue(1, 1, 'IMMEDIATE');
    q.getCached(0, 1); // touch 0 so 1 is the oldest
    await q.enqueue(2, 1, 'IMMEDIATE');
    expect(q.getCached(1, 1)).toBeUndefined();
    expect(q.getCached(0, 1)).toBeDefined();
    expect(q.getCached(2, 1)).toBeDefined();
  });

  it('evicts to stay under the byte budget', async () => {
    const q = new RenderQueue(() => px(10, 10), { maxBytes: 900 });
    await q.enqueue(0, 1, 'IMMEDIATE');
    await q.enqueue(1, 1, 'IMMEDIATE');
    expect(q.cached).toBe(2);
    await q.enqueue(2, 1, 'IMMEDIATE');
    expect(q.cached).toBe(2);
  });

  it('awaits an async render function (render worker) one job at a time', async () => {
    let active = 0;
    let maxActive = 0;
    const q = new RenderQueue(async (p) => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setTimeout(r, 2));
      active--;
      return px(p + 1, 1);
    });
    const out = await Promise.all([q.enqueue(0, 1, 'IMMEDIATE'), q.enqueue(1, 1, 'IMMEDIATE'), q.enqueue(2, 1, 'PREFETCH')]);
    expect(out.map((o) => o.width)).toEqual([1, 2, 3]);
    expect(maxActive).toBe(1);
  });

  it('never caches or delivers an async render that finished after clear()', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const q = new RenderQueue(async () => {
      await gate;
      return px();
    });
    const p = q.enqueue(0, 1, 'IMMEDIATE');
    const caught = p.catch((e: unknown) => e);
    await new Promise((r) => setTimeout(r, 5)); // job is now running
    q.clear(); // e.g. an edit was committed
    release();
    expect(await caught).toBeInstanceOf(StaleRenderError);
    expect(q.cached).toBe(0);
  });

  it('rejects an async render error without breaking later jobs', async () => {
    let n = 0;
    const q = new RenderQueue(async () => {
      if (n++ === 0) throw new Error('boom');
      return px();
    });
    await expect(q.enqueue(0, 1, 'IMMEDIATE')).rejects.toThrow('boom');
    await expect(q.enqueue(1, 1, 'IMMEDIATE')).resolves.toBeDefined();
  });
});
