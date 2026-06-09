<template>
  <q-chip
    :color="chipColor"
    text-color="white"
    :icon="chipIcon"
    :label="licenseStore.tier"
    clickable
    dense
    @click="showActivation = true"
  />
  <LicenseActivation v-model="showActivation" />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useLicenseStore } from 'src/stores/useLicenseStore'
import LicenseActivation from './LicenseActivation.vue'

const licenseStore = useLicenseStore()
const showActivation = ref(false)

const chipColor = computed(() => {
  if (licenseStore.tier === 'Enterprise') return 'deep-purple'
  if (licenseStore.tier === 'Pro') return 'primary'
  return 'grey-6'
})

const chipIcon = computed(() => {
  if (licenseStore.tier === 'Free') return 'lock'
  return 'verified'
})
</script>
