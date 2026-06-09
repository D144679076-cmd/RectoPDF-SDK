<template>
  <div style="display: flex; align-items: center; gap: 6px; padding: 4px 8px; background: #f5f5f5; border-bottom: 1px solid #ddd; flex-shrink: 0;">
    <button :style="btn" title="Zoom out" @click="$emit('zoomOut')">−</button>
    <span style="min-width: 44px; text-align: center; font-size: 13px;">{{ Math.round(scale * 100) }}%</span>
    <button :style="btn" title="Zoom in" @click="$emit('zoomIn')">+</button>
    <button :style="btn" title="Fit page" @click="$emit('fitPage')">Fit Page</button>
    <button :style="btn" title="Fit width" @click="$emit('fitWidth')">Fit Width</button>
    <button v-if="showRotate" :style="btn" title="Rotate" @click="$emit('rotate')">Rotate</button>
    <button v-if="showDownload" :style="btn" title="Download" @click="$emit('download')">Download</button>
    <button v-if="showPrint" :style="btn" title="Print" @click="$emit('print')">Print</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  scale: number
  showRotate?: boolean
  showDownload?: boolean
  showPrint?: boolean
}>()

defineEmits<{
  zoomIn: []
  zoomOut: []
  fitPage: []
  fitWidth: []
  rotate: []
  download: []
  print: []
}>()

const btn = {
  padding: '4px 8px',
  border: '1px solid #ccc',
  background: '#fff',
  cursor: 'pointer',
  borderRadius: '3px',
}
</script>
