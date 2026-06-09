import { ref, watch, type Ref } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'
import { renderQueue, installRenderQueueWatchers } from 'src/composables/useRenderQueue'

/**
 * Per-page lazy renderer. Renders `pageIndex` only when `isVisible` is true.
 * Uses a shared two-tier render cache (ImageBitmap) and priority queue. A
 * full-res cache hit paints instantly; otherwise a cached low-res tier (if any)
 * is painted immediately as a placeholder while the full-res render is queued,
 * so there is no skeleton flash on scroll.
 *
 * Writes logical CSS-pixel dimensions into `localW` and `localH` after each paint
 * so the containing `LazyPageCanvas` can size the annotation overlay correctly.
 * CSS size comes from `store.pageSize` (not the bitmap), so a low-res bitmap
 * displays at the correct size (upscaled) rather than shrinking the page.
 *
 * Returns `isRendering` — true while a WASM render is in flight (cache miss only).
 */
export function useLazyRender(
  canvasRef: Ref<HTMLCanvasElement | null>,
  pageIndex: number,
  isVisible: Ref<boolean>,
  localW: Ref<number>,
  localH: Ref<number>,
) {
  installRenderQueueWatchers()

  const store = usePdfStore()
  const isRendering = ref(false)
  // Spinner shown only after a render has been in flight a short while, so quick
  // re-renders (e.g. a single-page refresh after a text edit) never flash it.
  const showSpinner = ref(false)
  let spinnerTimer: ReturnType<typeof setTimeout> | null = null
  const SPINNER_DELAY_MS = 150

  function startRender(): void {
    isRendering.value = true
    if (spinnerTimer === null) {
      spinnerTimer = setTimeout(() => {
        spinnerTimer = null
        if (isRendering.value) showSpinner.value = true
      }, SPINNER_DELAY_MS)
    }
  }
  function endRender(): void {
    isRendering.value = false
    showSpinner.value = false
    if (spinnerTimer !== null) { clearTimeout(spinnerTimer); spinnerTimer = null }
  }

  function cssSize(scale: number): [number, number] {
    const [wPt, hPt] = store.pageSize(pageIndex)
    return [wPt * scale, hPt * scale]
  }

  watch(
    [isVisible, () => store.doc, () => store.scale] as const,
    async ([vis, doc, scale]) => {
      const canvas = canvasRef.value
      if (!canvas || !doc || !vis) return

      const dpr = window.devicePixelRatio || 1
      const [cssW, cssH] = cssSize(scale)

      // Fast path: full-res cache hit — draw with no WASM call and no spinner.
      const full = renderQueue.getCached(pageIndex, scale, 'full')
      if (full) {
        applyBitmap(canvas, full, cssW, cssH, localW, localH)
        store.notifyPageRendered(pageIndex)
        if (pageIndex === 0 && store.loading) store.setLoaded()
        prefetchNext(doc, pageIndex, scale, dpr, store.pageCount)
        return
      }

      // Placeholder: paint a cached low-res tier immediately (no skeleton/spinner)
      // while the full-res render is queued.
      const low = renderQueue.getCached(pageIndex, scale, 'low')
      const havePlaceholder = !!low
      if (low) applyBitmap(canvas, low, cssW, cssH, localW, localH)

      // Slow path: queue a full-res render and wait.
      if (!havePlaceholder) startRender()
      try {
        const bitmap = await renderQueue.enqueue(doc, pageIndex, scale, dpr, 'IMMEDIATE', 'full')
        applyBitmap(canvas, bitmap, cssW, cssH, localW, localH)
        store.notifyPageRendered(pageIndex)
        if (pageIndex === 0 && store.loading) store.setLoaded()
        prefetchNext(doc, pageIndex, scale, dpr, store.pageCount)
      } catch (e) {
        console.error('[lazy-render] page', pageIndex, 'failed:', e)
        if (!havePlaceholder) { localW.value = 0; localH.value = 0 }
      } finally {
        if (!havePlaceholder) endRender()
      }
    },
    { immediate: false },
  )

  // Commit-paint: when a text/replace commit pushes a freshly-rendered bitmap for
  // *this* page into the cache (editor's no-reparse render), repaint from cache
  // immediately. Kept separate from the main watch — which re-derives on doc/scale
  // and bumps `renderTick` itself — to avoid a feedback loop, and guarded to the
  // committed page so other pages don't redundantly redraw.
  watch(
    () => store.commitPaintTick,
    () => {
      if (store.commitPaintPage !== pageIndex) return
      const canvas = canvasRef.value
      if (!canvas || !isVisible.value) return
      const [cssW, cssH] = cssSize(store.scale)
      const cached = renderQueue.getCached(pageIndex, store.scale, 'full')
      if (!cached) {
        // Cache miss: the bitmap was stored at a different scale key or was
        // evicted. Enqueue a fresh render so the canvas still gets updated.
        void store.editorRenderPage(pageIndex, store.scale * (window.devicePixelRatio || 1))
          .then(bmp => {
            if (!bmp) return
            const c = canvasRef.value
            if (!c || !isVisible.value) return
            const [w, h] = cssSize(store.scale)
            renderQueue.putPage(pageIndex, store.scale, bmp)
            applyBitmap(c, bmp, w, h, localW, localH)
            store.notifyPageRendered(pageIndex)
          })
        return
      }
      applyBitmap(canvas, cached, cssW, cssH, localW, localH)
      store.notifyPageRendered(pageIndex)
    },
  )

  return { isRendering, showSpinner }
}

function prefetchNext(
  doc: import('src/pkg/pdf_core').WasmDocument,
  pageIndex: number,
  scale: number,
  dpr: number,
  pageCount: number,
): void {
  const next1 = pageIndex + 1
  if (next1 < pageCount)
    renderQueue.enqueue(doc, next1, scale, dpr, 'IMMEDIATE', 'full').catch(() => {})
  const next2 = pageIndex + 2
  if (next2 < pageCount)
    renderQueue.enqueue(doc, next2, scale, dpr, 'PREFETCH', 'full').catch(() => {})
}

/**
 * Paint `bitmap` into `canvas`. The backing store matches the bitmap's pixels
 * (full- or low-res), while the CSS size is the page's full display size, so a
 * low-res bitmap shows upscaled (blurry → crisp on upgrade) at the right size.
 */
function applyBitmap(
  canvas: HTMLCanvasElement,
  bitmap: ImageBitmap,
  cssW: number,
  cssH: number,
  localW: Ref<number>,
  localH: Ref<number>,
): void {
  canvas.width  = bitmap.width
  canvas.height = bitmap.height
  canvas.style.width  = cssW + 'px'
  canvas.style.height = cssH + 'px'
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.drawImage(bitmap, 0, 0)
  if (localW.value !== cssW) localW.value = cssW
  if (localH.value !== cssH) localH.value = cssH
}
