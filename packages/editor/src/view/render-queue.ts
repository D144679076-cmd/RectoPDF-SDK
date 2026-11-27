/** Pixel buffer produced by the engine (structurally an `ImageData`). */
export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export type Priority = 'IMMEDIATE' | 'PREFETCH' | 'BACKGROUND';
const ORDER: Priority[] = ['IMMEDIATE', 'PREFETCH', 'BACKGROUND'];

interface Waiter {
  resolve: (p: Pixels) => void;
  reject: (e: unknown) => void;
}

interface Job {
  key: string;
  epoch: number;
  page: number;
  scale: number;
  priority: Priority;
  running: boolean;
  waiters: Waiter[];
}

interface CacheEntry {
  pixels: Pixels;
  bytes: number;
  used: number;
}

export interface RenderQueueOptions {
  maxEntries?: number;
  maxBytes?: number;
}

/** Error used to reject jobs dropped by `clear()` / `prune()`; callers ignore it. */
export class StaleRenderError extends Error {
  constructor() {
    super('stale render');
    this.name = 'StaleRenderError';
  }
}

const yieldToEventLoop = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/**
 * Priority render queue with an LRU pixel cache (port of web-editor's
 * `useRenderQueue`, adapted to vanilla TS). Jobs for the same page+scale are
 * de-duplicated and may be promoted to a higher priority. Rendering happens
 * one job at a time with a macrotask yield in between so scrolling stays smooth; the
 * render function may be async (render worker), in which case at most one job is in
 * flight and queued (not yet started) jobs can still be re-prioritised or pruned.
 */
export class RenderQueue {
  private cache = new Map<string, CacheEntry>();
  private cacheBytes = 0;
  private queues: Record<Priority, Job[]> = { IMMEDIATE: [], PREFETCH: [], BACKGROUND: [] };
  private jobs = new Map<string, Job>();
  private draining = false;
  private epoch = 0;
  private tick = 0;
  private readonly maxEntries: number;
  private readonly maxBytes: number;

  constructor(
    private readonly renderFn: (page: number, scale: number) => Pixels | Promise<Pixels>,
    opts: RenderQueueOptions = {},
  ) {
    this.maxEntries = opts.maxEntries ?? 48;
    this.maxBytes = opts.maxBytes ?? 256 * 1024 * 1024;
  }

  private keyOf(page: number, scale: number): string {
    return `${this.epoch}:${page}@${scale.toFixed(3)}`;
  }

  /** Cached pixels for `(page, scale)`, if present. */
  getCached(page: number, scale: number): Pixels | undefined {
    const hit = this.cache.get(this.keyOf(page, scale));
    if (hit) hit.used = ++this.tick;
    return hit?.pixels;
  }

  /** Request pixels; resolves from cache or after the render job runs. */
  enqueue(page: number, scale: number, priority: Priority): Promise<Pixels> {
    const key = this.keyOf(page, scale);
    const hit = this.cache.get(key);
    if (hit) {
      hit.used = ++this.tick;
      return Promise.resolve(hit.pixels);
    }
    return new Promise<Pixels>((resolve, reject) => {
      const waiter = { resolve, reject };
      const existing = this.jobs.get(key);
      if (existing) {
        existing.waiters.push(waiter);
        if (!existing.running && ORDER.indexOf(priority) < ORDER.indexOf(existing.priority)) {
          this.queues[existing.priority] = this.queues[existing.priority].filter((j) => j !== existing);
          existing.priority = priority;
          this.queues[priority].push(existing);
        }
        return;
      }
      const job: Job = { key, epoch: this.epoch, page, scale, priority, running: false, waiters: [waiter] };
      this.jobs.set(key, job);
      this.queues[priority].push(job);
      void this.drain();
    });
  }

  /** Drop all cached pixels and pending work (document replaced or content changed). */
  clear(): void {
    this.epoch++;
    this.cache.clear();
    this.cacheBytes = 0;
    for (const p of ORDER) {
      for (const job of this.queues[p]) this.failJob(job);
      this.queues[p] = [];
    }
  }

  /** Reject queued PREFETCH jobs for pages failing `keep` (BACKGROUND jobs are thumbnails and stay). */
  prune(keep: (page: number) => boolean): void {
    this.queues.PREFETCH = this.queues.PREFETCH.filter((job) => {
      if (keep(job.page)) return true;
      this.failJob(job);
      return false;
    });
  }

  /** Number of jobs waiting (not including the one rendering). */
  get pending(): number {
    return ORDER.reduce((n, p) => n + this.queues[p].length, 0);
  }

  /** Number of cached entries. */
  get cached(): number {
    return this.cache.size;
  }

  private failJob(job: Job): void {
    this.jobs.delete(job.key);
    for (const w of job.waiters) w.reject(new StaleRenderError());
  }

  private insert(key: string, pixels: Pixels): void {
    const bytes = pixels.width * pixels.height * 4;
    while ((this.cache.size >= this.maxEntries || this.cacheBytes + bytes > this.maxBytes) && this.cache.size > 0) {
      let oldest = '';
      let t = Infinity;
      for (const [k, e] of this.cache) {
        if (e.used < t) {
          t = e.used;
          oldest = k;
        }
      }
      this.cacheBytes -= this.cache.get(oldest)!.bytes;
      this.cache.delete(oldest);
    }
    this.cache.set(key, { pixels, bytes, used: ++this.tick });
    this.cacheBytes += bytes;
  }

  private next(): Job | undefined {
    return this.queues.IMMEDIATE.shift() ?? this.queues.PREFETCH.shift() ?? this.queues.BACKGROUND.shift();
  }

  private async drain(): Promise<void> {
    if (this.draining) return;
    this.draining = true;
    try {
      for (;;) {
        // Yield first so jobs enqueued in the same tick compete by priority.
        await yieldToEventLoop();
        const job = this.next();
        if (!job) break;
        job.running = true;
        if (job.epoch !== this.epoch) {
          this.failJob(job); // cleared while waiting: never render against a stale document
          continue;
        }
        try {
          const out = this.renderFn(job.page, job.scale);
          const pixels = out instanceof Promise ? await out : out;
          if (job.epoch !== this.epoch) {
            // The document changed while an async render was running: never cache or deliver it.
            this.failJob(job);
            continue;
          }
          this.jobs.delete(job.key);
          this.insert(job.key, pixels);
          for (const w of job.waiters) w.resolve(pixels);
        } catch (e) {
          this.jobs.delete(job.key);
          for (const w of job.waiters) w.reject(e);
        }
      }
    } finally {
      this.draining = false;
    }
  }
}
