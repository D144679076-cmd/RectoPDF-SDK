<template>
  <div class="version-panel q-pa-sm">
    <!-- No document -->
    <div v-if="!store.doc" class="text-grey-6 text-caption q-pa-sm">
      No document open
    </div>

    <!-- Panel body -->
    <template v-else>
      <!-- Commit action -->
      <div class="q-mb-sm">
        <q-input
          v-model="commitMsg"
          dense outlined
          placeholder="Commit message…"
          @keyup.enter="doCommit"
          style="font-size:12px"
        />
        <q-btn
          unelevated no-caps
          label="Commit"
          icon="save_alt"
          color="primary"
          size="sm"
          class="q-mt-xs full-width"
          :disable="!commitMsg.trim()"
          @click="doCommit"
        />
      </div>

      <q-separator class="q-mb-sm" />

      <!-- Empty state -->
      <div v-if="!vc.hasCommits.value" class="text-grey-6 text-caption q-pa-xs">
        No commits yet
      </div>

      <!-- Commit list -->
      <q-list v-else dense separator>
        <q-item
          v-for="c in vc.commitList.value"
          :key="c.id"
          :class="['commit-item', { 'commit-head': c.id === vc.headId.value }]"
          clickable
          @click="checkout(c.id)"
        >
          <q-item-section avatar>
            <q-icon
              :name="c.id === vc.headId.value ? 'radio_button_checked' : 'radio_button_unchecked'"
              :color="c.id === vc.headId.value ? 'primary' : 'grey-5'"
              size="16px"
            />
          </q-item-section>
          <q-item-section>
            <q-item-label class="commit-msg">{{ c.message }}</q-item-label>
            <q-item-label caption class="commit-time">{{ formatTime(c.timestamp) }}</q-item-label>
          </q-item-section>
          <q-item-section side v-if="c.id !== vc.headId.value">
            <q-btn flat dense round icon="restore" size="xs" color="grey-6"
              title="Checkout this version"
              @click.stop="checkout(c.id)" />
          </q-item-section>
        </q-item>
      </q-list>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { usePdfStore } from 'src/stores/usePdfStore'
import { useVersionControl } from 'src/composables/useVersionControl'

const store = usePdfStore()
const vc = useVersionControl()
const $q = useQuasar()

const commitMsg = ref('')

function doCommit(): void {
  if (!store.editor || !commitMsg.value.trim()) return
  const bytes = store.editor.save()
  vc.commit(commitMsg.value, bytes)
  commitMsg.value = ''
  $q.notify({ type: 'positive', message: 'Version saved', timeout: 1500 })
}

async function checkout(id: string): Promise<void> {
  if (id === vc.headId.value) return
  const snap = vc.getSnapshot(id)
  if (!snap) return

  if (store.dirty) {
    const ok = await new Promise<boolean>(resolve => {
      $q.dialog({
        title: 'Unsaved changes',
        message: 'Checkout will discard uncommitted edits. Continue?',
        ok: { label: 'Checkout', color: 'primary', unelevated: true, noCaps: true },
        cancel: { label: 'Cancel', flat: true, noCaps: true },
      }).onOk(() => resolve(true)).onCancel(() => resolve(false))
    })
    if (!ok) return
  }

  const { WasmEditor, WasmDocument } = await import('src/pkg/rectopdf')
  store.editor?.free()
  store.doc?.free()
  // @ts-expect-error — store exposes shallowRef internals via defineStore
  store.editor = WasmEditor.open(snap)
  // @ts-expect-error
  store.doc = WasmDocument.parse(snap)
  // @ts-expect-error
  store.pageCount = store.doc.page_count()
  // @ts-expect-error
  store.currentPage = 0
  // @ts-expect-error
  store.dirty = false

  vc.setHead(id)
  await store.refreshDoc()
  $q.notify({ type: 'info', message: 'Restored version', timeout: 1500 })
}

function formatTime(d: Date): string {
  return d.toLocaleString(undefined, {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}
</script>

<style scoped>
.version-panel {
  min-width: 0;
}
.commit-item {
  border-radius: 4px;
  min-height: 40px;
}
.commit-head {
  background: rgba(var(--q-primary-rgb, 25, 118, 210), 0.08);
}
.commit-msg {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.commit-time {
  font-size: 10px;
  color: var(--text-muted, #888);
}
</style>
