<template>
  <section id="limits" class="p-wrap section" aria-labelledby="limits-h">
    <div class="limits">
      <h2 id="limits-h">{{ t.limits.h }}</h2>
      <ul><li v-for="x in t.limits.items" :key="x">{{ x }}</li></ul>
      <p class="muted small">{{ t.limits.foot }}</p>
    </div>
  </section>
</template>
<script setup lang="ts">
import { useLang } from '../lib/useLang';
const { t } = useLang();
</script>
