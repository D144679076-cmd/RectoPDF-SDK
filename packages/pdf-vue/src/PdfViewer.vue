<template>
  <div ref="containerRef" style="display: flex; flex-direction: column; height: 100%; overflow: hidden;">
    <Toolbar
      :scale="scale"
      @zoom-in="changeScale(scale + ZOOM_STEP)"
      @zoom-out="changeScale(scale - ZOOM_STEP)"
      @fit-page="changeScale(1.0)"
      @fit-width="fitWidth"
    />
    <div style="display: flex; flex: 1; overflow: hidden;">
      <aside v-if="showThumbnails" style="width: 140px; border-right: 1px solid #ddd; overflow-y: auto; flex-shrink: 0;">
        <PdfThumbnails :doc="doc" :current-page="currentPage" @page-select="scrollToPage" />
      </aside>
      <div
        ref="scrollRef"
        style="flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 16px;"
      >
        <div
          v-for="i in pageCount"
          :key="i - 1"
          :data-page="i - 1"
          style="position: relative;"
        >
          <PdfPage :doc="doc" :page-index="i - 1" :scale="scale" />
        </div>
      </div>
      <aside v-if="showSearch" style="width: 240px; border-left: 1px solid #ddd; padding: 8px; overflow-y: auto; flex-shrink: 0;">
        <PdfSearchPanel :doc="doc" @result-click="scrollToPage" />
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import PdfPage from './PdfPage.vue'
import PdfThumbnails from './PdfThumbnails.vue'
import PdfSearchPanel from './PdfSearchPanel.vue'
import Toolbar from './Toolbar.vue'

const ZOOM_STEP = 0.25
const MIN_SCALE = 0.25
const MAX_SCALE = 5

const props = withDefaults(defineProps<{
  doc: import('@pdf-core/sdk/wasm').WasmDocument
  initialScale?: number
  showThumbnails?: boolean
  showSearch?: boolean
}>(), { initialScale: 1.0 })

const emit = defineEmits<{ scaleChange: [scale: number] }>()

const scale = ref(props.initialScale)
const currentPage = ref(0)
const scrollRef = ref<HTMLDivElement | null>(null)

const pageCount = computed(() => props.doc.page_count())

function changeScale(next: number) {
  scale.value = Math.max(MIN_SCALE, Math.min(MAX_SCALE, next))
  emit('scaleChange', scale.value)
}

function scrollToPage(pageIndex: number) {
  currentPage.value = pageIndex
  const el = scrollRef.value?.querySelector<HTMLElement>(`[data-page="${pageIndex}"]`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function fitWidth() {
  const container = scrollRef.value
  if (!container) { changeScale(1.0); return }
  const [widthPt] = props.doc.page_size(0)
  changeScale((container.clientWidth - 32) / widthPt)
}

onMounted(() => {
  const scroll = scrollRef.value
  if (!scroll) return
  const observer = new IntersectionObserver(
    entries => {
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) {
        const idx = Number((visible.target as HTMLElement).dataset.page)
        if (!Number.isNaN(idx)) currentPage.value = idx
      }
    },
    { root: scroll, threshold: 0.5 },
  )
  scroll.querySelectorAll<HTMLElement>('[data-page]').forEach(el => observer.observe(el))
})
</script>
