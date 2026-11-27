<template>
  <section class="facts" aria-label="Facts">
    <div class="p-wrap">
      <dl class="facts-grid">
        <div><dt class="mono">{{ t.facts.rust }}</dt><dd>{{ RUST_TESTS }}</dd></div>
        <div><dt class="mono">{{ t.facts.browsers }}</dt><dd>Chrome · Firefox · Safari</dd></div>
        <div><dt class="mono">{{ t.facts.viewer }}</dt><dd>{{ fmt(SIZES.viewerBrotliMB) }} MB {{ t.facts.brotli }}</dd></div>
        <div><dt class="mono">{{ t.facts.sdk }}</dt><dd>{{ fmt(SIZES.sdkBrotliMB) }} MB {{ t.facts.brotli }}</dd></div>
        <div><dt class="mono">{{ t.facts.license }}</dt><dd>Elastic 2.0</dd></div>
      </dl>
      <p class="facts-note muted">{{ t.facts.note }}</p>
    </div>
  </section>
</template>
<script setup lang="ts">
import { useLang } from '../lib/useLang';
import { RUST_TESTS, SIZES } from '../../recto';
const { t, code } = useLang();
const fmt = (s: string): string => (code.value === 'vi' ? s.replace('.', ',') : s);
</script>
