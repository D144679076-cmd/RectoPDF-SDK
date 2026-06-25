<template>
  <div class="tab-bar row no-wrap items-stretch" role="tablist" aria-label="Open documents">
    <div
      v-for="tab in tabs"
      :key="tab.id"
      role="tab"
      :aria-selected="tab.id === activeTabId"
      class="tab-item row no-wrap items-center"
      :class="{ 'tab-active': tab.id === activeTabId }"
      @click="onSwitch(tab.id)"
    >
      <span class="tab-label">{{ tab.fileName }}</span>
      <q-icon v-if="tab.isDirty" name="circle" size="5px" color="red-5" class="q-ml-xs tab-dirty" />
      <q-btn
        flat dense round icon="close" size="xs" color="grey-5"
        class="tab-close q-ml-xs"
        :aria-label="`Close ${tab.fileName}`"
        @click.stop="onClose(tab.id)"
      />
    </div>
    <q-btn
      flat dense round icon="add" size="xs" color="grey-6"
      class="self-center q-ml-xs"
      aria-label="Open new PDF"
      @click="emit('openNew')"
    />
  </div>
</template>

<script setup lang="ts">
import { useTabManager } from 'src/composables/useTabManager'

const emit = defineEmits<{ openNew: [] }>()
const { tabs, activeTabId, switchToTab, closeTab } = useTabManager()

async function onSwitch(id: string): Promise<void> {
  await switchToTab(id)
}

async function onClose(id: string): Promise<void> {
  await closeTab(id)
}
</script>

<style scoped>
.tab-bar {
  background: var(--toolbar-bg, #f5f5f5);
  border-bottom: 1px solid var(--border-color, rgba(0,0,0,0.12));
  min-height: 32px;
  overflow-x: auto;
  overflow-y: hidden;
}

.tab-item {
  padding: 0 8px;
  min-width: 100px;
  max-width: 200px;
  cursor: pointer;
  border-right: 1px solid var(--border-color, rgba(0,0,0,0.12));
  font-size: 12px;
  color: var(--text-muted, #888);
  white-space: nowrap;
  user-select: none;
  flex-shrink: 0;
}

.tab-item:hover {
  background: rgba(0,0,0,0.04);
}

.tab-active {
  background: white;
  color: var(--text-primary, #222);
  font-weight: 500;
  border-bottom: 2px solid #e53935;
}

.tab-label {
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.tab-close {
  opacity: 0;
  transition: opacity 0.1s;
}
.tab-item:hover .tab-close,
.tab-active .tab-close {
  opacity: 1;
}
</style>
