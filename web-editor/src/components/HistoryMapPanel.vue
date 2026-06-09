<template>
  <div class="history-panel q-pa-sm">
    <!-- No document -->
    <div v-if="!store.doc" class="text-grey-6 text-caption q-pa-sm">
      No document open
    </div>

    <!-- Empty history -->
    <div v-else-if="store.historyEntries.length === 0" class="text-grey-6 text-caption q-pa-xs">
      No history yet
    </div>

    <!-- History list — newest on top -->
    <q-list v-else dense>
      <q-item
        v-for="(entry, i) in reversed"
        :key="i"
        :class="['history-item', { 'history-current': entry.isCurrent }]"
        clickable
        :disable="entry.isCurrent"
        @click="jump(entry.originalIndex)"
      >
        <q-item-section avatar style="min-width:28px">
          <q-icon
            :name="entry.isCurrent ? 'radio_button_checked' : (entry.originalIndex > store.historyIndex ? 'redo' : 'undo')"
            :color="entry.isCurrent ? 'primary' : (entry.originalIndex > store.historyIndex ? 'orange-6' : 'grey-5')"
            size="14px"
          />
        </q-item-section>
        <q-item-section>
          <q-item-label class="history-label">{{ entry.label }}</q-item-label>
          <q-item-label caption class="history-time">{{ relativeTime(entry.timestamp) }}</q-item-label>
        </q-item-section>
        <q-item-section side v-if="!entry.isCurrent">
          <q-icon
            name="arrow_forward"
            size="12px"
            color="grey-4"
            class="history-arrow"
          />
        </q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'

const store = usePdfStore()

/** History list reversed so newest is at the top, with original index preserved. */
const reversed = computed(() =>
  store.historyEntries
    .map((e, i) => ({ ...e, originalIndex: i }))
    .reverse()
)

async function jump(index: number): Promise<void> {
  await store.jumpToHistory(index)
}

function relativeTime(ts: number): string {
  const diff = Date.now() - ts
  if (diff < 5_000) return 'just now'
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s ago`
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  return `${Math.floor(diff / 3_600_000)}h ago`
}
</script>

<style scoped>
.history-panel {
  min-width: 0;
}
.history-item {
  border-radius: 4px;
  min-height: 36px;
}
.history-current {
  background: rgba(25, 118, 210, 0.08);
}
.history-label {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.history-time {
  font-size: 10px;
  color: var(--text-muted, #888);
}
.history-arrow {
  opacity: 0;
  transition: opacity 0.15s;
}
.history-item:hover .history-arrow {
  opacity: 1;
}
</style>
