<template>
  <section class="hero p-wrap" aria-labelledby="hero-h1">
    <div class="hero-text">
      <p class="eyebrow mono">{{ t.hero.eyebrow }}</p>
      <h1 id="hero-h1" class="hero-h1">{{ t.hero.h1 }}</h1>
      <p class="hero-lead">{{ t.hero.lead }}</p>
      <div class="hero-cta">
        <div class="install" role="group" aria-label="Install command">
          <code class="mono" data-testid="install-cmd">{{ cmd }}</code>
          <button type="button" class="copy" data-testid="copy-btn" @click="copy">
            <span aria-live="polite">{{ copied ? t.hero.copied : t.hero.copy }}</span>
          </button>
        </div>
        <a class="btn btn-outline" :href="l('/docs/')">{{ t.hero.docs }}</a>
      </div>
      <p class="small muted">{{ t.hero.small }}</p>
    </div>
    <figure class="hero-fig">
      <div class="paper" role="img" :aria-label="t.hero.caption">
        <p class="paper-cap mono">{{ t.hero.cap }}</p>
        <p class="paper-title">{{ t.hero.docTitle }}</p>
        <p class="paper-body" lang="vi">
          <template v-for="(s, i) in pre" :key="i"><mark v-if="s === 'thuê'" class="hit">{{ s }}</mark><template v-else>{{ s }}</template></template>
          {{ ' ' }}<span class="edit"><s>12</s><u>24</u></span>{{ t.hero.body[1] }}
          <s class="gone">12</s> {{ t.hero.body[2] }} <span class="redact" aria-hidden="true"></span>
        </p>
        <p class="chips"><span class="chip chip-ink">{{ t.hero.chipSigned }}</span><span class="chip chip-red">{{ t.hero.chipRedact }}</span></p>
      </div>
      <figcaption class="muted">{{ t.hero.caption }}</figcaption>
    </figure>
  </section>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLang } from '../lib/useLang';
import { PKG } from '../../recto';
const { t, l } = useLang();
const cmd = `npm i ${PKG.editor}`;
const copied = ref(false);
const pre = computed(() => t.value.hero.body[0]!.split(/(thuê)/));
async function copy() {
  try {
    await navigator.clipboard.writeText(cmd);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = cmd;
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  copied.value = true;
  setTimeout(() => (copied.value = false), 1800);
}
</script>
