<template>
  <section class="p-wrap section tabs-sec" aria-labelledby="tabs-h">
    <div class="tabs-text">
      <h2 id="tabs-h">{{ t.tabs.h }}</h2>
      <p>{{ t.tabs.text }}</p>
      <ul class="linklist">
        <li v-for="[href, label] in t.tabs.links" :key="href"><a :href="href">{{ label }}</a></li>
      </ul>
    </div>
    <div class="tabs-code">
      <div role="tablist" :aria-label="t.tabs.label" class="tablist mono" @keydown="onKey">
        <button v-for="(s, i) in snippets" :id="`tab-${s.id}`" :key="s.id" ref="tabEls" role="tab" type="button"
          :aria-selected="i === sel" :aria-controls="`panel-${s.id}`" :tabindex="i === sel ? 0 : -1" @click="sel = i">{{ s.label }}</button>
      </div>
      <div v-for="(s, i) in snippets" v-show="i === sel" :id="`panel-${s.id}`" :key="s.id" role="tabpanel" :aria-labelledby="`tab-${s.id}`" tabindex="0" class="codeblock">
        <pre><code>{{ s.code }}</code></pre>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { nextTick, ref } from 'vue';
import raw from '../../../_snippets/home.md?raw';
import { useLang } from '../lib/useLang';
const { t } = useLang();
const LABELS: Record<string, string> = { html: 'HTML', react: 'React', vue: 'Vue', rust: 'Rust' };
const snippets = raw.split(/^## /m).slice(1).map((chunk) => {
  const id = chunk.split('\n')[0]!.trim();
  const m = /```[a-z]*\n([\s\S]*?)```/.exec(chunk);
  return { id, label: LABELS[id] ?? id, code: (m?.[1] ?? '').trimEnd() };
});
const sel = ref(0);
const tabEls = ref<HTMLElement[]>([]);
async function onKey(e: KeyboardEvent) {
  const n = snippets.length;
  let next = sel.value;
  if (e.key === 'ArrowRight') next = (next + 1) % n;
  else if (e.key === 'ArrowLeft') next = (next - 1 + n) % n;
  else if (e.key === 'Home') next = 0;
  else if (e.key === 'End') next = n - 1;
  else return;
  e.preventDefault();
  sel.value = next;
  await nextTick();
  tabEls.value[next]?.focus();
}
</script>
