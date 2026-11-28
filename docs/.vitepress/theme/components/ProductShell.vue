<template>
  <div class="product">
    <a class="skip" href="#main">Skip to content</a>
    <header class="p-header">
      <div class="p-wrap p-header-in">
        <a class="p-brand" :href="l('/')"><RectoMark :size="26" /><span>Recto</span></a>
        <nav class="p-nav" aria-label="Main">
          <a :href="l('/docs/')">{{ t.nav.docs }}</a>
          <a :href="l('/') + '#demo'">{{ t.nav.demo }}</a>
          <a :href="l('/pricing')">{{ t.nav.pricing }}</a>
          <a :href="l('/') + '#limits'">{{ t.nav.limits }}</a>
          <a :href="l('/faq')">{{ t.nav.faq }}</a>
        </nav>
        <div class="p-right">
          <a class="p-lang" :href="alt" :hreflang="code === 'vi' ? 'en' : 'vi'">{{ t.nav.other }}</a>
          <a class="btn btn-outline p-open" :href="l('/app')">{{ t.nav.open }}</a>
        </div>
      </div>
    </header>
    <main id="main" class="p-main"><slot /></main>
    <footer class="p-footer">
      <div class="p-wrap p-footer-in">
        <p>{{ t.footer.by }} <a href="https://lynx-lab.org" rel="noopener">{{ t.footer.credit }}</a></p>
        <nav aria-label="Footer">
          <a :href="l('/docs/')">{{ t.footer.docs }}</a>
          <a :href="l('/pricing')">{{ t.footer.pricing }}</a>
          <a :href="l('/docs/guide/licensing')">{{ t.footer.license }}</a>
          <a :href="footContact.href" :target="footContact.external ? '_blank' : undefined" :rel="footContact.external ? 'noopener' : undefined">{{ t.footer.contact }}</a>
        </nav>
        <p class="mono muted">{{ t.footer.updated }} {{ LAST_UPDATED }}</p>
      </div>
    </footer>
  </div>
</template>
<script setup lang="ts">
import RectoMark from './RectoMark.vue';
import { useLang } from '../lib/useLang';
import { LAST_UPDATED, contactLink } from '../../recto';
const { t, l, alt, code } = useLang();
const footContact = contactLink();
</script>
