<template>
  <div>
    <input
      type="search"
      placeholder="Search in document…"
      :value="query"
      style="width: 100%; padding: 6px 8px; box-sizing: border-box;"
      @input="search(($event.target as HTMLInputElement).value)"
    />
    <div style="margin-top: 8px;">
      <p v-if="results.length === 0 && query" style="color: #888; margin: 4px 8px;">No results</p>
      <button
        v-for="(r, i) in results"
        :key="i"
        style="display: block; width: 100%; text-align: left; padding: 4px 8px; background: none; border: none; cursor: pointer;"
        @click="$emit('resultClick', r.page_index)"
      >
        Page {{ r.page_index + 1 }} — {{ r.text }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { toRef } from 'vue'
import { useSearch } from './composables/useSearch'

const props = defineProps<{
  doc: import('@rectopdf/sdk/wasm').WasmDocument
}>()

defineEmits<{ resultClick: [pageIndex: number] }>()

const docRef = toRef(props, 'doc')
const { query, results, search } = useSearch(docRef)
</script>
