import { ref, computed } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'

export interface PdfTab {
  id: string
  fileName: string
  /** Bytes at the time this tab was last active (or opened). */
  savedBytes: Uint8Array
  currentPage: number
  isDirty: boolean
}

// Module-level singletons — shared across all component instances.
const tabs = ref<PdfTab[]>([])
const activeTabId = ref<string | null>(null)

export function useTabManager() {
  const store = usePdfStore()
  const activeTab = computed(() => tabs.value.find(t => t.id === activeTabId.value) ?? null)

  /** Call right after store.openFile() to register the new document as a tab. */
  function registerCurrentAsTab(): void {
    if (!store.editor) return
    const existing = tabs.value.find(t => t.fileName === store.filename)
    if (existing) {
      existing.savedBytes = store.editor.save()
      existing.currentPage = store.currentPage
      existing.isDirty = store.dirty
      activeTabId.value = existing.id
      return
    }
    const id = crypto.randomUUID()
    tabs.value.push({
      id,
      fileName: store.filename,
      savedBytes: store.editor.save(),
      currentPage: store.currentPage,
      isDirty: store.dirty,
    })
    activeTabId.value = id
  }

  /** Sync current store state back into the active tab entry before switching. */
  function syncActiveTab(): void {
    const tab = activeTab.value
    if (!tab || !store.editor) return
    tab.savedBytes = store.editor.save()
    tab.currentPage = store.currentPage
    tab.isDirty = store.dirty
  }

  async function switchToTab(id: string): Promise<void> {
    if (id === activeTabId.value) return
    syncActiveTab()
    const target = tabs.value.find(t => t.id === id)
    if (!target) return
    activeTabId.value = id
    await store.openFile(target.savedBytes, target.fileName)
    store.setPage(target.currentPage)
    if (target.isDirty) store.dirty = true
  }

  async function closeTab(id: string): Promise<void> {
    const idx = tabs.value.findIndex(t => t.id === id)
    if (idx === -1) return
    const isActive = activeTabId.value === id
    tabs.value.splice(idx, 1)
    if (!isActive) return
    const next = tabs.value[Math.max(0, idx - 1)]
    if (next) {
      activeTabId.value = next.id
      await store.openFile(next.savedBytes, next.fileName)
      store.setPage(next.currentPage)
      if (next.isDirty) store.dirty = true
    } else {
      activeTabId.value = null
      store.clearDocument()
    }
  }

  return { tabs, activeTabId, activeTab, registerCurrentAsTab, syncActiveTab, switchToTab, closeTab }
}
