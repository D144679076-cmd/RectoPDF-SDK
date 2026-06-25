<template>
  <div class="outline-panel q-pa-sm">
    <div v-if="!store.doc" class="text-grey-6 text-caption q-pa-sm">
      No document open
    </div>
    <template v-else>
      <div class="row items-center q-pa-xs q-gutter-xs">
        <q-btn
          flat dense no-caps size="sm" icon="bookmark_add" label="Add"
          color="grey-7"
          :disable="true"
          aria-label="Add bookmark (coming in phase 2)"
        >
          <q-tooltip>Bookmark write support coming in phase 2</q-tooltip>
        </q-btn>
      </div>
      <q-separator color="grey-3" />
      <div v-if="nodes.length === 0" class="text-grey-6 text-caption q-pa-sm">
        No bookmarks
      </div>
      <q-tree
        v-else
        :nodes="nodes"
        node-key="id"
        label-key="label"
        dense
        @lazy-load="() => {}"
        @update:selected="handleSelect"
        :selected="selectedId"
        selected-color="primary"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'
import type { OutlineNode } from 'src/types/pdf'

const store = usePdfStore()
const selectedId = ref<string | null>(null)

interface TreeNode {
  id: string
  label: string
  page: number
  children?: TreeNode[]
}

let nodeCounter = 0

function toTreeNodes(items: OutlineNode[], prefix = ''): TreeNode[] {
  return items.map((item) => {
    const id = `${prefix}-${nodeCounter++}`
    const page = item.dest_page ?? 0
    return {
      id,
      label: item.title || (item.dest_page != null ? `Page ${item.dest_page + 1}` : 'Bookmark'),
      page,
      children: item.children.length > 0 ? toTreeNodes(item.children, id) : undefined,
    }
  })
}

const nodes = computed<TreeNode[]>(() => {
  if (!store.doc) return []
  try {
    const raw = JSON.parse(store.doc.get_outline()) as OutlineNode[]
    nodeCounter = 0
    return toTreeNodes(raw)
  } catch {
    return []
  }
})

// Reset selection when document changes
watch(() => store.doc, () => { selectedId.value = null })

function handleSelect(id: string | null) {
  selectedId.value = id
  if (!id) return
  const node = findNode(nodes.value, id)
  if (node) store.setPage(node.page)
}

function findNode(items: TreeNode[], id: string): TreeNode | null {
  for (const item of items) {
    if (item.id === id) return item
    if (item.children) {
      const found = findNode(item.children, id)
      if (found) return found
    }
  }
  return null
}
</script>
