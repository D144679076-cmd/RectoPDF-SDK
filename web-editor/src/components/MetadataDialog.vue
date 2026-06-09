<template>
  <q-dialog ref="dialogRef" @hide="onDialogHide">
    <q-card style="min-width: 400px">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Document Metadata</div>
        <q-space />
        <q-btn icon="close" flat round dense @click="onDialogCancel" />
      </q-card-section>

      <q-card-section>
        <q-form @submit="handleSubmit" class="q-gutter-md">
          <q-input
            v-model="form.title"
            label="Title"
            outlined
            dense
            autofocus
          />
          <q-input
            v-model="form.author"
            label="Author"
            outlined
            dense
          />
          <q-input
            v-model="form.subject"
            label="Subject"
            outlined
            dense
          />
          <q-input
            v-model="form.keywords"
            label="Keywords"
            outlined
            dense
          />
        </q-form>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" @click="onDialogCancel" />
        <q-btn
          label="Apply"
          color="primary"
          :loading="saving"
          @click="handleSubmit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useDialogPluginComponent, useQuasar } from 'quasar'
import { usePdfStore } from 'src/stores/usePdfStore'
import type { PdfMetadata } from 'src/types/pdf'

defineEmits([...useDialogPluginComponent.emits])

const { dialogRef, onDialogHide, onDialogOK, onDialogCancel } = useDialogPluginComponent()
const $q = useQuasar()
const store = usePdfStore()
const saving = ref(false)

const form = reactive<PdfMetadata>({
  title: '',
  author: '',
  subject: '',
  keywords: '',
})

onMounted(() => {
  if (!store.doc) return
  try {
    const meta = JSON.parse(store.doc.get_metadata()) as Partial<PdfMetadata>
    form.title = meta.title ?? ''
    form.author = meta.author ?? ''
    form.subject = meta.subject ?? ''
    form.keywords = meta.keywords ?? ''
  } catch {
    // keep defaults
  }
})

async function handleSubmit() {
  saving.value = true
  try {
    await store.setMetadata({ ...form })
    $q.notify({ type: 'positive', message: 'Metadata saved', timeout: 1500 })
    onDialogOK()
  } catch (e) {
    $q.notify({ type: 'negative', message: String(e) })
  } finally {
    saving.value = false
  }
}
</script>
