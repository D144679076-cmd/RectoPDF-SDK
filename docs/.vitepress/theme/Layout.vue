<template>
  <ProductShell v-if="frontmatter.layout === 'product'"><Content /></ProductShell>
  <DefaultTheme.Layout v-else>
    <template #nav-bar-title-before><RectoMark :size="22" /></template>
    <template #nav-bar-title-after><span class="docs-brand-name">Recto</span><span class="docs-brand-tag mono">docs</span></template>
    <template #nav-bar-content-after>
      <a class="docs-lang" :href="alt" :hreflang="code === 'vi' ? 'en' : 'vi'">{{ t.nav.other }}</a>
    </template>
    <template #doc-before>
      <nav class="crumbs mono" aria-label="Breadcrumb">
        <a :href="l('/')">Recto</a> / <a :href="l('/docs/')">{{ t.nav.docs }}</a><template v-if="crumb"> / <span>{{ crumb }}</span></template>
      </nav>
    </template>
    <template #doc-footer-before>
      <p class="md-link mono"><a :href="mdUrl">View as Markdown</a></p>
    </template>
  </DefaultTheme.Layout>
</template>
<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { Content, useData } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import ProductShell from './components/ProductShell.vue';
import RectoMark from './components/RectoMark.vue';
import { useLang } from './lib/useLang';
import { registerSW } from './lib/register-sw';

const { frontmatter, page } = useData();
const { t, l, alt, code } = useLang();
const crumb = computed(() => {
  const parts = page.value.relativePath.replace(/\.md$/, '').split('/').filter((p) => p !== 'vi' && p !== 'docs' && p !== 'index');
  return parts.length ? parts.join(' / ') : '';
});
const mdUrl = computed(() => '/' + page.value.relativePath);
onMounted(registerSW);
</script>
