<template>
  <q-page>
    <template v-if="store.doc">
      <PageScrollView />
    </template>
    <template v-else>
      <!-- ILovePDF-style upload screen -->
      <div
        class="upload-screen"
        @dragover.prevent="dragOver = true"
        @dragleave.prevent="dragOver = false"
        @drop.prevent="onDrop"
      >
        <div class="upload-card" :class="{ 'drag-over': dragOver }">
          <q-icon name="picture_as_pdf" size="72px" color="red" />
          <div class="upload-title">Edit PDF</div>
          <div class="upload-sub">Add text, annotations, shapes and more</div>
          <q-btn
            unelevated no-caps
            label="Select PDF file"
            icon="folder_open"
            color="red"
            padding="10px 32px"
            style="font-size:14px; font-weight:600; border-radius:8px"
            @click="triggerOpen"
          />
          <div class="upload-hint">or drop a PDF file here</div>
          <q-btn
            flat no-caps
            label="Create blank document"
            icon="note_add"
            color="grey-7"
            size="sm"
            @click="fileOps.newPdf()"
          />
        </div>
        <input ref="fileInput" type="file" accept=".pdf" style="display:none" @change="onFileChange" />
      </div>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'
import { useFileOps } from 'src/composables/useFileOps'
import PageScrollView from 'src/components/PageScrollView.vue'

const store = usePdfStore()
const fileOps = useFileOps()
const fileInput = ref<HTMLInputElement | null>(null)
const dragOver = ref(false)

function triggerOpen() { fileInput.value?.click() }

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) {
    await fileOps.openFile(file)
    ;(e.target as HTMLInputElement).value = ''
  }
}

async function onDrop(e: DragEvent) {
  dragOver.value = false
  const file = e.dataTransfer?.files[0]
  if (file?.name.endsWith('.pdf')) {
    await fileOps.openFile(file)
  }
}
</script>

<style scoped>
/* q-page needs full height for the upload-screen flex centering to work */
:deep(.q-page) {
  min-height: 100vh;
}
</style>
