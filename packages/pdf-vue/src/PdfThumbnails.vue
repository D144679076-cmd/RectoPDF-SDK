<template>
  <div style="overflow-y: auto; display: flex; flex-direction: column; gap: 8px;">
    <button
      v-for="i in pageCount"
      :key="i - 1"
      :style="{
        border: (i - 1) === currentPage ? '2px solid #1976d2' : '2px solid transparent',
        background: 'none',
        padding: '4px',
        cursor: 'pointer',
      }"
      @click="$emit('pageSelect', i - 1)"
    >
      <PdfPage :doc="doc" :page-index="i - 1" :scale="thumbnailScale" />
      <div style="text-align: center; font-size: 11px; margin-top: 2px;">{{ i }}</div>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import PdfPage from './PdfPage.vue'

const props = withDefaults(defineProps<{
  doc: import('@pdf-core/sdk/wasm').WasmDocument
  currentPage: number
  thumbnailScale?: number
}>(), { thumbnailScale: 0.15 })

defineEmits<{ pageSelect: [pageIndex: number] }>()

const pageCount = computed(() => props.doc.page_count())
</script>
