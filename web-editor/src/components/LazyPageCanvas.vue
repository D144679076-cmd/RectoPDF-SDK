<template>
  <div class="page-wrapper" ref="wrapperRef">
    <div v-if="showSkeleton" class="page-skeleton" :style="skeletonStyle">
      <q-skeleton type="rect" animation="wave" class="page-skeleton__bg" />
      <div class="page-skeleton__spinner">
        <q-spinner color="white" size="32px" :thickness="2" />
      </div>
    </div>

    <div v-else-if="showSpinner" class="page-rerender-overlay">
      <q-spinner color="primary" size="24px" :thickness="2" />
    </div>

    <canvas ref="canvasRef" v-show="!showSkeleton" :data-page="props.pageIndex" />
    <canvas
      ref="editorCanvasRef"
      v-show="!showSkeleton"
      style="position:absolute;top:0;left:0;pointer-events:none;z-index:10"
    />
    <AnnotationOverlay
      v-if="!showSkeleton"
      :page-index="props.pageIndex"
      :canvas-width="localW"
      :canvas-height="localH"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, provide, watch } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'
import { useLazyRender } from 'src/composables/useLazyRender'
import AnnotationOverlay from './AnnotationOverlay.vue'

const props = defineProps<{ pageIndex: number }>()

const store = usePdfStore()
const canvasRef       = ref<HTMLCanvasElement | null>(null)
const editorCanvasRef = ref<HTMLCanvasElement | null>(null)
const wrapperRef      = ref<HTMLElement | null>(null)
const localW          = ref(0)
const localH          = ref(0)

provide('editorCanvas', editorCanvasRef)

// Keep editor canvas dimensions in sync with the PDF canvas.
watch([localW, localH], ([w, h]) => {
  const ec = editorCanvasRef.value
  if (!ec || w === 0 || h === 0) return
  const dpr = window.devicePixelRatio || 1
  ec.width        = Math.round(w * dpr)
  ec.height       = Math.round(h * dpr)
  ec.style.width  = w + 'px'
  ec.style.height = h + 'px'
})
const isVisible  = ref(false)

const { showSpinner } = useLazyRender(canvasRef, props.pageIndex, isVisible, localW, localH)

const showSkeleton = computed(() => localW.value === 0)

// Reserve the page's true size (from `page_size`) so the scrollbar geometry is
// correct and the low-res → full-res swap doesn't reflow. Falls back to A4.
const skeletonStyle = computed(() => {
  const [wPt, hPt] = store.pageSize(props.pageIndex)
  return {
    width:  Math.round(wPt * store.scale) + 'px',
    height: Math.round(hPt * store.scale) + 'px',
  }
})

onMounted(() => {
  const el = wrapperRef.value
  if (!el) return

  const observer = new IntersectionObserver(
    ([entry]) => {
      isVisible.value = entry?.isIntersecting ?? false
      if (entry?.isIntersecting && (entry.intersectionRatio ?? 0) > 0.5) {
        store.onPageScrolledIntoView(props.pageIndex)
      }
    },
    { threshold: [0, 0.5, 1.0], rootMargin: '200px' },
  )
  observer.observe(el)
  onUnmounted(() => observer.disconnect())
})
</script>

<style scoped>
.page-skeleton {
  position: relative;
  overflow: hidden;
  border-radius: 2px;
  background: #d8d8d8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
}

.page-skeleton__bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 0;
}

.page-skeleton__spinner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.page-rerender-overlay {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.75);
  border-radius: 50%;
  padding: 4px;
  line-height: 0;
  pointer-events: none;
}
</style>
