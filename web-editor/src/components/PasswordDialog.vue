<template>
  <q-dialog ref="dialogRef" @hide="onDialogHide">
    <q-card style="min-width: 380px">
      <q-card-section class="row items-center q-pb-none">
        <q-icon name="lock" color="warning" size="sm" class="q-mr-sm" />
        <div class="text-h6">Password Required</div>
        <q-space />
        <q-btn icon="close" flat round dense @click="onDialogCancel" />
      </q-card-section>

      <q-card-section>
        <div class="text-body2 text-grey-7 q-mb-md">
          <span class="text-weight-medium">{{ filename }}</span> is password-protected.
          Enter the password to open it.
        </div>
        <q-input
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          label="Password"
          outlined
          dense
          autofocus
          :error="!!errorMsg"
          :error-message="errorMsg"
          @keyup.enter="submit"
        >
          <template #append>
            <q-icon
              :name="showPassword ? 'visibility_off' : 'visibility'"
              class="cursor-pointer"
              @click="showPassword = !showPassword"
            />
          </template>
        </q-input>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" @click="onDialogCancel" />
        <q-btn
          label="Open"
          color="primary"
          :loading="opening"
          :disable="!password"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useDialogPluginComponent } from 'quasar'

const props = defineProps<{ filename: string }>()

defineEmits([...useDialogPluginComponent.emits])

const { dialogRef, onDialogHide, onDialogOK, onDialogCancel } = useDialogPluginComponent()

const password = ref('')
const showPassword = ref(false)
const errorMsg = ref('')
const opening = ref(false)

function submit() {
  if (!password.value) return
  errorMsg.value = ''
  opening.value = true
  onDialogOK(password.value)
}
</script>
