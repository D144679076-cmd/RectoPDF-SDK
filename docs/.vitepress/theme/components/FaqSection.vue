<template>
  <section id="faq" class="p-wrap section faq" aria-labelledby="faq-h">
    <h2 id="faq-h">{{ t.faq.h }}</h2>
    <details v-for="[q, a] in t.faq.items" :key="q"><summary>{{ q }}</summary><p>{{ a }}</p></details>
  </section>
</template>
<script setup lang="ts">
import { useLang } from '../lib/useLang';
const { t } = useLang();
</script>
