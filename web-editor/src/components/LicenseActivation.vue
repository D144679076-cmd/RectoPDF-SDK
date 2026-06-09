<template>
  <q-dialog v-model="open" persistent>
    <q-card style="min-width: 420px">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Activate License</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section>
        <div v-if="licenseStore.tier !== 'Free'" class="text-positive q-mb-md">
          <q-icon name="verified" /> Active: <strong>{{ licenseStore.tier }}</strong>
          <span v-if="licenseStore.licensee"> — {{ licenseStore.licensee }}</span>
        </div>

        <q-input
          v-model="keyInput"
          label="License key"
          autofocus
          outlined
          :error="!!licenseStore.activationError"
          :error-message="licenseStore.activationError ?? undefined"
          hint="Paste the base64 key you received from your license issuer"
          @keyup.enter="submit"
        />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" v-close-popup />
        <q-btn
          color="primary"
          label="Activate"
          :loading="busy"
          :disable="!keyInput.trim()"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useLicenseStore } from 'src/stores/useLicenseStore'

const open = defineModel<boolean>({ default: false })
const licenseStore = useLicenseStore()
const keyInput = ref('')
const busy = ref(false)

async function submit() {
  if (!keyInput.value.trim()) return
  busy.value = true
  const ok = await licenseStore.activate(keyInput.value.trim())
  busy.value = false
  if (ok) {
    keyInput.value = ''
    open.value = false
  }
}
</script>
