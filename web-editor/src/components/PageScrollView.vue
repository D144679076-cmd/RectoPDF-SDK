<template>
  <div class="canvas-area" ref="scrollEl">
    <div class="pages-container">
      <LazyPageCanvas
        v-for="i in store.pageCount"
        :key="i - 1"
        :page-index="i - 1"
        :ref="(el) => { if (el) pageRefs[i - 1] = el as ComponentPublicInstance }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, type ComponentPublicInstance } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'
import { renderQueue } from 'src/composables/useRenderQueue'
import { useTouchGestures } from 'src/composables/useTouchGestures'
import LazyPageCanvas from './LazyPageCanvas.vue'

const store    = usePdfStore()
const scrollEl = ref<HTMLElement | null>(null)

useTouchGestures(scrollEl, (s) => store.setScale(s), () => store.scale)
const pageRefs: Record<number, ComponentPublicInstance> = {}

// Feed the render queue a scroll hint (direction + whether the user is flinging)
// so prefetch biases ahead and backs off the full-res band during fast scroll.
// rAF-throttled; `fast` auto-clears shortly after scrolling settles.
let rafId = 0
let lastTop = 0
let fastTimer: ReturnType<typeof setTimeout> | null = null
const FAST_DELTA_PX = 60

function onScroll(): void {
  if (rafId) return
  rafId = requestAnimationFrame(() => {
    rafId = 0
    const el = scrollEl.value
    if (!el) return
    const top = el.scrollTop
    const delta = top - lastTop
    lastTop = top
    if (delta === 0) return
    const dir: 1 | -1 = delta > 0 ? 1 : -1
    const fast = Math.abs(delta) > FAST_DELTA_PX
    renderQueue.setScrollHint({ dir, fast })
    if (fast) {
      if (fastTimer) clearTimeout(fastTimer)
      fastTimer = setTimeout(() => {
        renderQueue.setScrollHint({ fast: false })
        fastTimer = null
      }, 150)
    }
  })
}

onMounted(() => {
  store.registerScrollFn((n: number, centerCssY?: number) => {
    const el = pageRefs[n]?.$el as HTMLElement | undefined
    const scroller = scrollEl.value
    if (!el || !scroller) return
    // No centre offset → page-level scroll (bring the page into view).
    if (centerCssY == null) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      return
    }
    // Centre `centerCssY` (CSS px from the page top) in the viewport. The page
    // wrapper reserves its true size via the skeleton, so this is correct even
    // before the page raster lands.
    const elRect = el.getBoundingClientRect()
    const scRect = scroller.getBoundingClientRect()
    const delta = elRect.top + centerCssY - (scRect.top + scRect.height / 2)
    scroller.scrollTo({ top: scroller.scrollTop + delta, behavior: 'smooth' })
  })
  const el = scrollEl.value
  if (el) {
    lastTop = el.scrollTop
    el.addEventListener('scroll', onScroll, { passive: true })
  }
})

onUnmounted(() => {
  // Deregister so stale DOM refs aren't held after unmount
  store.registerScrollFn(() => { /* noop */ })
  scrollEl.value?.removeEventListener('scroll', onScroll)
  if (rafId) cancelAnimationFrame(rafId)
  if (fastTimer) clearTimeout(fastTimer)
})
</script>
