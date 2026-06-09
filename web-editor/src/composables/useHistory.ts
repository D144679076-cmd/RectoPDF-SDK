import { ref, computed } from 'vue'

const MAX = 50

export interface HistoryEntry {
  bytes: Uint8Array
  label: string
  timestamp: number
  pageIndex?: number
}

// Flat history array: entries[0] = initial state, entries[n] = after n-th action.
// `_index` points to the currently active entry (-1 = empty).
// Everything after _index is the redo chain.
const entries: HistoryEntry[] = []
let _index = -1
const _tick = ref(0)

export function useHistory() {
  /** Initialise with the document's initial state (called on open/new). */
  function initHistory(bytes: Uint8Array, label = 'Open Document'): void {
    entries.length = 0
    entries.push({ bytes: new Uint8Array(bytes), label, timestamp: Date.now() })
    _index = 0
    _tick.value++
  }

  /**
   * Push the CURRENT bytes as a snapshot labelled with the action about to happen,
   * then advance the index. Clears any redo chain beyond the current position.
   */
  function pushSnapshot(bytes: Uint8Array, label: string, pageIndex?: number): void {
    // Drop the redo chain
    entries.splice(_index + 1)
    entries.push({ bytes: new Uint8Array(bytes), label, timestamp: Date.now(), pageIndex })
    // Evict oldest when over cap (keep entry[0] as initial when possible)
    if (entries.length > MAX) entries.shift()
    _index = entries.length - 1
    _tick.value++
  }

  /**
   * Undo: step back one entry. Returns the snapshot to restore, or null.
   * `currentBytes` is the live editor state — pushed as the next redo step.
   */
  function popUndo(currentBytes: Uint8Array): { bytes: Uint8Array; pageIndex?: number } | null {
    if (_index <= 0) return null
    // Save current live state at _index (overwrite with actual bytes in case
    // of the top-of-stack slot that only has the pre-action bytes so far).
    entries[_index] = { ...entries[_index], bytes: new Uint8Array(currentBytes) }
    _index--
    _tick.value++
    // pageIndex from the entry we're moving away from (the action being undone).
    const pageIndex = entries[_index + 1]?.pageIndex
    return { bytes: entries[_index].bytes, pageIndex }
  }

  /**
   * Redo: step forward one entry. Returns the snapshot to restore, or null.
   */
  function popRedo(): { bytes: Uint8Array; pageIndex?: number } | null {
    if (_index >= entries.length - 1) return null
    _index++
    _tick.value++
    return { bytes: entries[_index].bytes, pageIndex: entries[_index].pageIndex }
  }

  function clearHistory(): void {
    entries.length = 0
    _index = -1
    _tick.value++
  }

  /**
   * Jump to any absolute index in the flat history list.
   * Returns the bytes to restore, or null if already there / out of range.
   */
  function jumpToIndex(targetIndex: number, currentBytes: Uint8Array): Uint8Array | null {
    if (targetIndex < 0 || targetIndex >= entries.length) return null
    if (targetIndex === _index) return null
    // Save live state back into the current slot before moving
    entries[_index] = { ...entries[_index], bytes: new Uint8Array(currentBytes) }
    _index = targetIndex
    _tick.value++
    return entries[_index].bytes
  }

  const canUndo = computed(() => { void _tick.value; return _index > 0 })
  const canRedo = computed(() => { void _tick.value; return _index < entries.length - 1 })

  /** Read-only snapshot of all entries for the history map panel. */
  const historyEntries = computed<{ label: string; timestamp: number; isCurrent: boolean }[]>(() => {
    void _tick.value
    return entries.map((e, i) => ({
      label: e.label,
      timestamp: e.timestamp,
      isCurrent: i === _index,
    }))
  })

  /** Current position in the flat entry list. */
  const historyIndex = computed(() => { void _tick.value; return _index })

  return {
    initHistory,
    pushSnapshot,
    popUndo,
    popRedo,
    clearHistory,
    jumpToIndex,
    canUndo,
    canRedo,
    historyEntries,
    historyIndex,
  }
}
