import { watchEffect, type Ref } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'

export function usePageRenderer(canvasRef: Ref<HTMLCanvasElement | null>) {
  const store = usePdfStore()

  watchEffect(async () => {
    // Capture ALL reactive reads synchronously before the first await.
    // Vue stops tracking dependencies at the first await boundary, so any
    // reactive state read after an await is invisible to the watcher.
    const canvas = canvasRef.value
    const doc    = store.doc
    const page   = store.currentPage
    const scale  = store.scale

    console.log('[renderer] watchEffect — doc:', !!doc, 'page:', page, 'scale:', scale, 'canvas:', !!canvas)

    if (!canvas || !doc) {
      store.setCanvasSize(0, 0)
      return
    }

    try {
      const { WasmRenderer } = await import('src/pkg/pdf_core')
      const dpr = window.devicePixelRatio || 1
      const pageSize = doc.page_size(page)
      console.log('[renderer] page_size:', pageSize[0], 'x', pageSize[1], 'pts | scale:', scale, 'dpr:', dpr, 'render_scale:', scale * dpr)
      const result = WasmRenderer.render_page(doc, page, scale * dpr)

      // Physical bitmap matches WASM output (scaled by dpr for sharpness).
      canvas.width  = result.width
      canvas.height = result.height
      // CSS size is the logical pixel size so the SVG overlay and scroll area match.
      const logicalW = result.width  / dpr
      const logicalH = result.height / dpr
      canvas.style.width  = logicalW + 'px'
      canvas.style.height = logicalH + 'px'

      const ctx = canvas.getContext('2d')
      if (!ctx) { result.free(); return }
      ctx.putImageData(
        new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
        0,
        0,
      )
      result.free()

      // Publish logical (CSS-pixel) dimensions so useAnnotations coordinate math is correct.
      store.setCanvasSize(logicalW, logicalH)
      console.log('[renderer] render done — logical:', logicalW, 'x', logicalH)
    } catch (e) {
      console.error('[renderer] Failed to render page:', e)
      store.setCanvasSize(0, 0)
    }
  })
}
