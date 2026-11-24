<template>
  <svg style="position: absolute; inset: 0; pointer-events: none;" width="100%" height="100%">
    <template v-for="(ann, i) in annotations" :key="i">
      <rect
        v-if="ann.subtype === 'Highlight'"
        :x="rect(ann).left"
        :y="rect(ann).top"
        :width="rect(ann).width"
        :height="rect(ann).height"
        :fill="annotationColor(ann)"
        fill-opacity="0.4"
      />
    </template>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { pdfRectToCss, makeViewport, type PdfViewport } from '@pdf-core/pdf-ui-core'

interface RawAnnotation {
  subtype: string
  rect: [number, number, number, number]
  color?: [number, number, number]
}

const props = defineProps<{
  doc: import('@pdf-core/sdk/wasm').WasmDocument
  pageIndex: number
  pageWidthPt: number
  pageHeightPt: number
  scale: number
}>()

const vp = computed<PdfViewport>(() =>
  makeViewport(props.pageWidthPt, props.pageHeightPt, props.scale, 1),
)

const annotations = computed<RawAnnotation[]>(() => {
  try {
    return JSON.parse(props.doc.list_annotations(props.pageIndex)) as RawAnnotation[]
  } catch {
    return []
  }
})

function rect(ann: RawAnnotation) {
  return pdfRectToCss(ann.rect, vp.value)
}

function annotationColor(ann: RawAnnotation): string {
  if (!ann.color) return 'yellow'
  return `rgb(${ann.color.map(c => Math.round(c * 255)).join(',')})`
}
</script>
