<template>
  <div class="search-bar">
    <q-spinner v-if="searching" color="grey-5" size="18px" :thickness="2" />
    <q-btn
      v-else
      flat round dense icon="search" size="xs" color="grey-6"
      :disable="!store.doc || query.length < 2"
      @click="onSearchClick"
    >
      <q-tooltip>Search</q-tooltip>
    </q-btn>
    <q-input
      ref="inputRef"
      v-model="query"
      dense outlined
      placeholder="Find in document…"
      style="width: 220px"
      data-testid="search-input"
      @keyup.enter="onEnter"
      @keyup.escape="$emit('close')"
    />
    <span class="text-caption" style="min-width: 64px; white-space: nowrap; color: var(--text-muted)">
      {{ matchLabel }}
    </span>
    <q-btn
      flat round dense icon="keyboard_arrow_up" size="xs" color="grey-6"
      :disable="store.searchMatches.length === 0 || searching"
      @click="prevMatch"
    >
      <q-tooltip>Previous match</q-tooltip>
    </q-btn>
    <q-btn
      flat round dense icon="keyboard_arrow_down" size="xs" color="grey-6"
      :disable="store.searchMatches.length === 0 || searching"
      @click="nextMatch"
    >
      <q-tooltip>Next match</q-tooltip>
    </q-btn>
    <q-separator vertical inset class="q-mx-xs" color="grey-4" />
    <q-btn flat round dense icon="close" size="xs" color="grey-6" @click="onClose" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { QInput } from 'quasar'
import { usePdfStore } from 'src/stores/usePdfStore'

const emit = defineEmits<{ close: [] }>()

type Match = { page_index: number; bounds: [number, number, number, number] }

const store = usePdfStore()
const inputRef = ref<QInput | null>(null)
const searching = ref(false)

const query = ref('')
let lastQuery = ''

const matchLabel = computed(() => {
  if (!query.value) return ''
  if (searching.value) return 'Searching…'
  if (store.searchMatches.length === 0) return lastQuery ? 'No results' : ''
  return `${store.searchMatchIdx + 1} of ${store.searchMatches.length}`
})

// Scroll so the match sits in the vertical middle of the viewport. Bounds are
// PDF user-space (origin bottom-left); convert the match's mid-Y to CSS px
// measured from the page's top edge.
function focusMatch(m: Match): void {
  const [, hPt] = store.pageSize(m.page_index)
  const sc = store.scale
  const midPdfY = (m.bounds[1] + m.bounds[3]) / 2
  store.scrollToMatch(m.page_index, hPt * sc - midPdfY * sc)
}

async function doSearch() {
  if (!store.doc || query.value.length < 2) {
    lastQuery = ''
    store.setSearchResults([], 0)
    return
  }
  // Skip the (expensive) whole-document scan when the query is unchanged.
  if (query.value === lastQuery) return
  lastQuery = query.value

  searching.value = true
  // Yield one frame so the spinner paints before the synchronous WASM scan
  // (search_text blocks the main thread, so without this the spinner never shows).
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  try {
    const raw = store.doc.search_text(query.value, false)
    const found: Match[] = JSON.parse(raw)
    store.setSearchResults(found, 0)
    if (found.length > 0) focusMatch(found[0]!)
  } finally {
    searching.value = false
  }
}

// Enter runs a fresh search when the term changed; otherwise steps to the next match.
function onEnter() {
  if (query.value !== lastQuery || store.searchMatches.length === 0) void doSearch()
  else nextMatch()
}

function onSearchClick() {
  void doSearch()
}

function nextMatch() {
  if (!store.searchMatches.length) return
  const idx = (store.searchMatchIdx + 1) % store.searchMatches.length
  store.setSearchResults(store.searchMatches, idx)
  focusMatch(store.searchMatches[idx]!)
}

function prevMatch() {
  if (!store.searchMatches.length) return
  const idx = (store.searchMatchIdx - 1 + store.searchMatches.length) % store.searchMatches.length
  store.setSearchResults(store.searchMatches, idx)
  focusMatch(store.searchMatches[idx]!)
}

function onClose() {
  lastQuery = ''
  store.setSearchResults([], 0)
  emit('close')
}

onMounted(() => {
  inputRef.value?.focus()
})
</script>
