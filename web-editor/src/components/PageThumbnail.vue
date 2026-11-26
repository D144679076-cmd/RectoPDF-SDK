<template>
  <div
    class="thumbnail-item"
    :class="{ active: isActive }"
    data-testid="thumbnail"
    :aria-current="isActive ? 'page' : undefined"
    :aria-label="`Page ${pageIndex + 1}`"
    role="button"
    tabindex="0"
    @click="store.setPage(pageIndex)"
    @keydown.enter="store.setPage(pageIndex)"
  >
    <canvas ref="canvasRef" />
    <span class="thumb-number">{{ pageIndex + 1 }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'

const props = defineProps<{
  pageIndex: number
  isActive: boolean
}>()

const store = usePdfStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)

const THUMB_SCALE = 0.15

watchEffect(async () => {
  const canvas = canvasRef.value
  if (!canvas || !store.doc) return

  try {
    const { WasmRenderer } = await import('src/pkg/rectopdf')
    const result = WasmRenderer.render_page(store.doc, props.pageIndex, THUMB_SCALE)
    canvas.width = result.width
    canvas.height = result.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.putImageData(
      new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
      0,
      0,
    )
    result.free()
  } catch {
    // thumbnail render failure is non-fatal
  }
})
</script>
