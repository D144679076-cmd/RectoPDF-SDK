import { watch } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'

type WasmDocument = import('src/pkg/pdf_core').WasmDocument
type WasmEditor   = import('src/pkg/pdf_core').WasmEditor
type RenderResult  = import('src/pkg/pdf_core').RenderResult

// The active editor used by renderOne when set. When present, all page renders
// go through editor.render_page() (which applies writer-pool CoW overrides)
// instead of WasmRenderer.render_page(doc, ...). This means the render queue
// always shows the latest committed content without requiring a store.doc swap
// after every text commit.
let activeEditor: WasmEditor | null = null

type Priority = 'IMMEDIATE' | 'PREFETCH' | 'BACKGROUND'
// Render quality tier. `full` = crisp device-resolution; `low` = a cheap
// reduced-resolution placeholder (¼ the bytes) used to fill a wide prefetch
// band, upgraded to `full` as a page approaches the viewport.
export type Quality = 'full' | 'low'

// Low-res tier renders at this fraction of device resolution (½ → ¼ the bytes).
const LOW_RES_FACTOR = 0.5

interface CacheEntry {
  bitmap: ImageBitmap
  byteSize: number
  lastUsed: number
}

interface QueueItem {
  cacheKey: string
  doc: WasmDocument
  pageIndex: number
  scale: number
  dpr: number
  quality: Quality
  priority: Priority
  resolve: (b: ImageBitmap) => void
  reject: (err: unknown) => void
}

// Cache cap. Entry count is generous (low-res entries are small); the real
// bound is the byte budget, derived from device memory so large PDFs stay
// within a machine-appropriate footprint instead of a fixed 200 MB everywhere.
const MAX_ENTRIES = 64
function computeByteBudget(): number {
  const MB = 1024 * 1024
  // `navigator.deviceMemory` (GB) is Chromium-only; assume 4 GB elsewhere.
  const gb = (navigator as { deviceMemory?: number }).deviceMemory ?? 4
  return Math.min(512 * MB, Math.max(128 * MB, Math.round(gb * 64) * MB))
}
const MAX_BYTES = computeByteBudget()

const cache = new Map<string, CacheEntry>()
let cacheBytes = 0
// Cache keys are versioned by a structural `docEpoch` (bumped when the whole
// document is replaced) plus a per-page epoch (bumped when only one page changes).
// This lets a single-page edit invalidate just that page while every other page
// keeps its still-correct cached bitmap.
let docEpoch = 0
const pageEpoch = new Map<number, number>()
// When set, the next `store.doc` swap invalidates only this page instead of all.
let pendingPageScope: number | null = null

// Latest scroll hint (direction + whether the user is flinging). Fed by the
// scroll container so prefetch can bias ahead and back off during fast scroll.
let scrollDir: 1 | -1 = 1
let scrollFast = false

const queues: Record<Priority, QueueItem[]> = { IMMEDIATE: [], PREFETCH: [], BACKGROUND: [] }
const inFlight = new Set<string>()
let draining = false

// requestIdleCallback with fallback for environments that don't have it
const idle: (cb: () => void) => void =
  typeof requestIdleCallback !== 'undefined'
    ? (cb) => requestIdleCallback(() => cb())
    : (cb) => setTimeout(cb, 0)

function idlePromise(): Promise<void> {
  return new Promise((resolve) => idle(resolve))
}

function cacheKey(pageIndex: number, scale: number, quality: Quality): string {
  return `${docEpoch}.${pageEpoch.get(pageIndex) ?? 0}-${pageIndex}@${scale.toFixed(2)}~${quality}`
}

/** Drop every cached bitmap (structural change: new/reordered pages, undo, etc.). */
function invalidateAll(): void {
  docEpoch++
  pageEpoch.clear()
  for (const entry of cache.values()) entry.bitmap.close()
  cache.clear()
  cacheBytes = 0
}

/** Drop only `pageIndex`'s cached bitmaps (both tiers; single-page content edit). */
function invalidatePage(pageIndex: number): void {
  pageEpoch.set(pageIndex, (pageEpoch.get(pageIndex) ?? 0) + 1)
  const suffix = `-${pageIndex}@`
  for (const [k, entry] of cache) {
    if (k.includes(suffix)) {
      entry.bitmap.close()
      cacheBytes -= entry.byteSize
      cache.delete(k)
    }
  }
}

function evictLru(): void {
  if (cache.size === 0) return
  let oldestKey = ''
  let oldestTime = Infinity
  for (const [k, e] of cache) {
    if (e.lastUsed < oldestTime) { oldestTime = e.lastUsed; oldestKey = k }
  }
  if (!oldestKey) return
  const entry = cache.get(oldestKey)!
  entry.bitmap.close()
  cacheBytes -= entry.byteSize
  cache.delete(oldestKey)
}

function insertCache(key: string, bitmap: ImageBitmap, byteSize: number): void {
  // Evict until within limits
  while ((cache.size >= MAX_ENTRIES || cacheBytes + byteSize > MAX_BYTES) && cache.size > 0) {
    evictLru()
  }
  cache.set(key, { bitmap, byteSize, lastUsed: Date.now() })
  cacheBytes += byteSize
}

function pruneQueues(currentPage: number, radius: number): void {
  for (const priority of ['PREFETCH', 'BACKGROUND'] as const) {
    queues[priority] = queues[priority].filter(item => {
      if (Math.abs(item.pageIndex - currentPage) > radius) {
        inFlight.delete(item.cacheKey)
        item.reject(new Error('pruned'))
        return false
      }
      return true
    })
  }
}

async function renderOne(item: QueueItem): Promise<void> {
  const { WasmRenderer } = await import('src/pkg/pdf_core')
  let result: RenderResult | null = null
  try {
    const deviceScale = item.scale * item.dpr * (item.quality === 'low' ? LOW_RES_FACTOR : 1)
    // Prefer the active editor (always reflects latest committed content via CoW
    // overrides) over the WasmDocument stored in the queue item.
    result = activeEditor
      ? activeEditor.render_page(item.pageIndex, deviceScale)
      : WasmRenderer.render_page(item.doc, item.pageIndex, deviceScale)
    const imageData = new ImageData(
      new Uint8ClampedArray(result.rgba_bytes()),
      result.width,
      result.height,
    )
    const byteSize = imageData.width * imageData.height * 4
    result.free()
    result = null
    const bitmap = await createImageBitmap(imageData)
    insertCache(item.cacheKey, bitmap, byteSize)
    item.resolve(bitmap)
  } catch (e) {
    result?.free()
    item.reject(e)
  }
}

async function drain(): Promise<void> {
  if (draining) return
  draining = true
  while (true) {
    const item =
      queues.IMMEDIATE.shift() ??
      queues.PREFETCH.shift()  ??
      queues.BACKGROUND.shift()
    if (!item) break

    // Re-check cache (may have been filled by a concurrent IMMEDIATE)
    const hit = cache.get(item.cacheKey)
    if (hit) {
      hit.lastUsed = Date.now()
      item.resolve(hit.bitmap)
      inFlight.delete(item.cacheKey)
      continue
    }

    // Yield BACKGROUND if higher-priority work is waiting
    if (
      item.priority === 'BACKGROUND' &&
      (queues.IMMEDIATE.length > 0 || queues.PREFETCH.length > 0)
    ) {
      queues.BACKGROUND.push(item)
      await idlePromise()
      continue
    }

    await renderOne(item)
    inFlight.delete(item.cacheKey)
  }
  draining = false
}

// ── Public API ────────────────────────────────────────────────────────────────

export const renderQueue = {
  /**
   * Request a rendered ImageBitmap for `(pageIndex, scale, quality)`.
   * Resolves immediately on cache hit; otherwise queues a WASM render.
   */
  enqueue(
    doc: WasmDocument,
    pageIndex: number,
    scale: number,
    dpr: number,
    priority: Priority,
    quality: Quality = 'full',
  ): Promise<ImageBitmap> {
    const key = cacheKey(pageIndex, scale, quality)

    const hit = cache.get(key)
    if (hit) {
      hit.lastUsed = Date.now()
      return Promise.resolve(hit.bitmap)
    }

    if (inFlight.has(key)) {
      // Already rendering — wait for it by attaching a new Promise that polls the queue drain
      return new Promise((resolve, reject) => {
        queues[priority].push({ cacheKey: key, doc, pageIndex, scale, dpr, quality, priority, resolve, reject })
        void drain()
      })
    }

    return new Promise((resolve, reject) => {
      inFlight.add(key)
      queues[priority].push({ cacheKey: key, doc, pageIndex, scale, dpr, quality, priority, resolve, reject })
      void drain()
    })
  },

  /** Synchronous cache read for a tier. Returns the bitmap if available (updates lastUsed). */
  getCached(pageIndex: number, scale: number, quality: Quality = 'full'): ImageBitmap | undefined {
    const key = cacheKey(pageIndex, scale, quality)
    const hit = cache.get(key)
    if (hit) { hit.lastUsed = Date.now(); return hit.bitmap }
    return undefined
  },

  /**
   * Insert an externally-produced bitmap under the *current* epoch key, so a
   * later `getCached(pageIndex, scale)` returns it. Used to paint a committed
   * page immediately from the editor's no-reparse `render_page`, bypassing the
   * WASM render queue. Replaces (and closes) any existing entry for the key.
   */
  putPage(pageIndex: number, scale: number, bitmap: ImageBitmap, quality: Quality = 'full'): void {
    const key = cacheKey(pageIndex, scale, quality)
    const existing = cache.get(key)
    if (existing) {
      existing.bitmap.close()
      cacheBytes -= existing.byteSize
      cache.delete(key)
    }
    insertCache(key, bitmap, bitmap.width * bitmap.height * 4)
  },

  /**
   * Mark the *next* `store.doc` swap as a single-page change: the doc-swap watcher
   * then invalidates only `pageIndex` instead of the whole cache. Call this right
   * before swapping `store.doc` for an edit that touches one page.
   */
  markPageScope(pageIndex: number): void {
    pendingPageScope = pageIndex
  },

  /**
   * Set the active editor used by `renderOne`. When set, all page renders go
   * through `editor.render_page()` instead of `WasmRenderer.render_page(doc, ...)`,
   * so the render queue always reflects the latest committed content without
   * a `store.doc` swap after text commits. Pass `null` to revert to doc-based
   * rendering (e.g. when no editor is open).
   */
  setActiveEditor(editor: WasmEditor | null): void {
    activeEditor = editor
  },

  /**
   * Bump the cache epoch for `pageIndex` directly, without a `store.doc` swap.
   * Use after a text commit so the render queue re-renders the committed page
   * from the active editor (background priority) while the tile-composited
   * bitmap remains visible in the meantime.
   */
  invalidatePageDirect(pageIndex: number): void {
    invalidatePage(pageIndex)
  },

  /**
   * Report the latest scroll state so prefetch biases ahead in `dir` and backs
   * off the full-res band while `fast` (flinging). rAF-throttled by the caller.
   */
  setScrollHint(hint: { dir?: 1 | -1; fast?: boolean }): void {
    if (hint.dir !== undefined) scrollDir = hint.dir
    if (hint.fast !== undefined) scrollFast = hint.fast
  },
}

// ── Adaptive prefetch planning ────────────────────────────────────────────────

interface PlanItem { p: number; quality: Quality; priority: Priority }
const LOW_BAND_CAP = 40

/**
 * Build the ahead-biased, memory-budgeted prefetch plan around `page`:
 * a small full-res near band (skipped while flinging) plus a wide low-res band
 * sized so the whole cache stays within the byte budget. Returns the max page
 * distance touched (for queue pruning).
 */
function buildPrefetchPlan(
  page: number,
  pageCount: number,
  dir: 1 | -1,
  fast: boolean,
  fullBytes: number,
  out: PlanItem[],
): number {
  const push = (p: number, quality: Quality, priority: Priority) => {
    if (p >= 0 && p < pageCount) out.push({ p, quality, priority })
  }

  // Full-res near band, ahead-biased (3 ahead, 1 behind). Skipped while flinging.
  const fullAhead = fast ? 0 : 3
  const fullBehind = fast ? 0 : 1
  for (let k = 1; k <= fullAhead; k++) push(page + dir * k, 'full', 'PREFETCH')
  for (let k = 1; k <= fullBehind; k++) push(page - dir * k, 'full', 'PREFETCH')

  // Low-res wide band: as many pages as fit the remaining byte budget, ~70 %
  // ahead / 30 % behind, starting just past the full-res band.
  const lowBytes = Math.max(1, fullBytes * LOW_RES_FACTOR * LOW_RES_FACTOR)
  const reserved = (fullAhead + fullBehind + 1) * fullBytes // near band + visible page
  const maxLow = Math.max(
    0,
    Math.min(LOW_BAND_CAP, Math.floor((MAX_BYTES * 0.9 - reserved) / lowBytes)),
  )
  const aheadLow = Math.ceil(maxLow * 0.7)
  const behindLow = maxLow - aheadLow
  let reach = Math.max(fullAhead, fullBehind)
  for (let k = 0; k < aheadLow; k++) {
    const off = fullAhead + 1 + k
    push(page + dir * off, 'low', 'BACKGROUND')
    reach = Math.max(reach, off)
  }
  for (let k = 0; k < behindLow; k++) {
    const off = fullBehind + 1 + k
    push(page - dir * off, 'low', 'BACKGROUND')
    reach = Math.max(reach, off)
  }
  return reach
}

// ── Store watchers (run once at module init) ──────────────────────────────────
// Use a lazy init so the store isn't accessed before the Pinia instance exists.
let watchersInstalled = false
export function installRenderQueueWatchers(): void {
  if (watchersInstalled) return
  watchersInstalled = true

  const store = usePdfStore()

  // Doc swap → invalidate. A single-page edit calls `markPageScope` first so only
  // that page is dropped (other pages keep their still-correct bitmaps); any other
  // swap (open / new / undo / redo / version-restore) clears the whole cache.
  watch(
    () => store.doc,
    () => {
      if (pendingPageScope !== null) {
        invalidatePage(pendingPageScope)
        pendingPageScope = null
      } else {
        invalidateAll()
      }
    },
  )

  // Adaptive prefetch — recomputed when the current page changes or doc loads.
  watch(
    [() => store.doc, () => store.currentPage] as const,
    ([doc, page], prev) => {
      if (!doc) return
      const { scale, pageCount } = store
      const dpr = window.devicePixelRatio || 1

      // Direction: prefer the scroll hint; fall back to the page delta.
      let dir = scrollDir
      const prevPage = prev?.[1]
      if (typeof prevPage === 'number' && page !== prevPage) dir = page > prevPage ? 1 : -1

      // Estimate a full-res page's footprint from its true dimensions.
      const [wPt, hPt] = store.pageSize(page)
      const fullBytes = Math.max(1, wPt * scale * dpr * (hPt * scale * dpr) * 4)

      const plan: PlanItem[] = []
      const reach = buildPrefetchPlan(page, pageCount, dir, scrollFast, fullBytes, plan)
      pruneQueues(page, reach + 2)

      for (const { p, quality, priority } of plan) {
        renderQueue
          .enqueue(doc, p, scale, dpr, priority, quality)
          .catch(() => {/* prefetch best-effort */})
      }
    },
    { immediate: false },
  )
}
