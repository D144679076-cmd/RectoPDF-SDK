<template>
  <div class="column full-height">
    <!-- Thumbnail list -->
    <q-scroll-area class="col">
      <div class="q-pa-xs">
        <PageThumbnail
          v-for="i in store.pageCount"
          :key="i - 1"
          :page-index="i - 1"
          :is-active="store.currentPage === i - 1"
        />
      </div>
    </q-scroll-area>

    <!-- Page controls -->
    <q-separator color="grey-3" />
    <div class="q-pa-sm column" style="gap:6px">
      <div class="row q-gutter-xs">
        <q-btn
          icon="add"
          label="Add Page"
          size="sm"
          flat dense
          class="col"
          color="red-7"
          :disable="!store.doc"
          @click="handleAdd"
        />
        <q-btn
          icon="delete_outline"
          label="Delete"
          size="sm"
          flat dense
          class="col"
          color="negative"
          :disable="!store.doc || store.pageCount <= 1"
          @click="handleDelete"
        />
      </div>

      <div class="row items-center justify-between">
        <q-btn
          icon="chevron_left" flat dense round size="sm"
          :disable="store.currentPage <= 0"
          @click="store.setPage(store.currentPage - 1)"
        />
        <span style="font-size:12px; color:var(--text-primary)">
          {{ store.currentPage + 1 }} / {{ store.pageCount }}
        </span>
        <q-btn
          icon="chevron_right" flat dense round size="sm"
          :disable="store.currentPage >= store.pageCount - 1"
          @click="store.setPage(store.currentPage + 1)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar'
import { usePdfStore } from 'src/stores/usePdfStore'
import PageThumbnail from './PageThumbnail.vue'

const $q = useQuasar()
const store = usePdfStore()

async function handleAdd() {
  try {
    await store.addBlankPage()
    $q.notify({ type: 'positive', message: 'Blank page added', timeout: 1200 })
  } catch (e) {
    $q.notify({ type: 'negative', message: String(e) })
  }
}

async function handleDelete() {
  $q.dialog({
    title: 'Delete Page',
    message: `Delete page ${store.currentPage + 1}?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await store.deletePage()
      $q.notify({ type: 'positive', message: 'Page deleted', timeout: 1200 })
    } catch (e) {
      $q.notify({ type: 'negative', message: String(e) })
    }
  })
}
</script>
