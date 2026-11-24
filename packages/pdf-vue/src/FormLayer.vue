<template>
  <div v-if="fields.length > 0" style="position: absolute; inset: 0; pointer-events: none;">
    <template v-for="field in fields" :key="field.id">
      <input
        v-if="field.field_type === 'Btn'"
        type="checkbox"
        :checked="field.checked"
        :disabled="field.readonly"
        :style="fieldStyle(field)"
        @change="(e) => $emit('fieldChange', field.name, (e.target as HTMLInputElement).checked ? 'true' : 'false')"
      />
      <input
        v-else
        type="text"
        :value="field.value"
        :readonly="field.readonly"
        :required="field.required"
        :style="{ ...fieldStyle(field), border: '1px solid #1976d2', background: 'rgba(25,118,210,0.05)', padding: '0 2px' }"
        @blur="(e) => $emit('fieldChange', field.name, (e.target as HTMLInputElement).value)"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { pdfRectToCss, makeViewport } from '@pdf-core/pdf-ui-core'

interface FormField {
  id: number
  name: string
  field_type: string
  value: string
  checked: boolean
  readonly: boolean
  required: boolean
  rect: [number, number, number, number]
}

const props = defineProps<{
  doc: import('@pdf-core/sdk/wasm').WasmDocument
  pageIndex: number
  pageWidthPt: number
  pageHeightPt: number
  scale: number
}>()

defineEmits<{ fieldChange: [name: string, value: string] }>()

const vp = computed(() => makeViewport(props.pageWidthPt, props.pageHeightPt, props.scale, 1))

// FormLayer renders no fields by default — consumers can extend this by injecting
// per-page field data via a parent composable that calls WasmEditor.get_form_fields().
const fields = computed<FormField[]>(() => [])

function fieldStyle(field: FormField): Record<string, string> {
  const css = pdfRectToCss(field.rect, vp.value)
  return {
    position: 'absolute',
    left: `${css.left}px`,
    top: `${css.top}px`,
    width: `${css.width}px`,
    height: `${css.height}px`,
    pointerEvents: 'auto',
    boxSizing: 'border-box',
    fontSize: `${Math.max(10, css.height * 0.6)}px`,
  }
}
</script>
