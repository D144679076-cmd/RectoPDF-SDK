import { ref, computed } from 'vue'

export interface Commit {
  id: string
  message: string
  timestamp: Date
  snapshot: Uint8Array
}

// Singleton state — shared across all composable calls.
const commits = ref<Commit[]>([])
const headId = ref<string | null>(null)
const _tick = ref(0)

let _idCounter = 0
function genId(): string {
  return `c${Date.now().toString(36)}${(_idCounter++).toString(36)}`
}

export function useVersionControl() {
  /** Save current bytes as a named commit. Returns the new commit id. */
  function commit(message: string, bytes: Uint8Array): string {
    const id = genId()
    commits.value = [...commits.value, {
      id,
      message: message.trim() || 'Untitled commit',
      timestamp: new Date(),
      snapshot: new Uint8Array(bytes),
    }]
    headId.value = id
    _tick.value++
    return id
  }

  /** Get snapshot bytes for a given commit id. Returns null if not found. */
  function getSnapshot(id: string): Uint8Array | null {
    return commits.value.find(c => c.id === id)?.snapshot ?? null
  }

  /** Set HEAD to an existing commit id (after restoring its bytes externally). */
  function setHead(id: string): void {
    headId.value = id
    _tick.value++
  }

  function clearAll(): void {
    commits.value = []
    headId.value = null
    _tick.value++
  }

  const commitList = computed<Commit[]>(() => {
    void _tick.value
    return [...commits.value].reverse()
  })

  const hasCommits = computed(() => { void _tick.value; return commits.value.length > 0 })

  const headCommit = computed<Commit | null>(() => {
    void _tick.value
    return commits.value.find(c => c.id === headId.value) ?? null
  })

  return { commit, getSnapshot, setHead, clearAll, commitList, hasCommits, headCommit, headId }
}
