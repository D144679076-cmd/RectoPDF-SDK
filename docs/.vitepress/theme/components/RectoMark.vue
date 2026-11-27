<template>
  <svg class="mark" :width="size * 22 / 28" :height="size" viewBox="0 0 22 28" fill="none" aria-hidden="true" focusable="false">
    <path d="M1 1h13l7 7v19H1z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
    <path d="M14 1v7h7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
    <path d="M5 14h11M5 18h11M5 22h7" stroke="#C42B1C" stroke-width="2" stroke-linecap="round" />
  </svg>
</template>
<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 28 });
</script>
