<template>
  <canvas ref="canvasRef" :class="className" />
</template>

<script setup lang="ts">
import { ref, toRef } from 'vue'
import { usePdfRenderer } from './composables/usePdfRenderer'

const props = withDefaults(defineProps<{
  doc: import('@pdf-core/sdk/wasm').WasmDocument
  pageIndex: number
  scale?: number
  className?: string
}>(), { scale: 1.0 })

const emit = defineEmits<{ rendered: [width: number, height: number] }>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const docRef = toRef(props, 'doc')
const pageIndexRef = toRef(props, 'pageIndex')
const scaleRef = toRef(props, 'scale')

usePdfRenderer(canvasRef, docRef, pageIndexRef, scaleRef, (w, h) => emit('rendered', w, h))
</script>
