<template>
  <section class="p-wrap section app" aria-labelledby="app-h1">
    <h1 id="app-h1" class="page-h1">{{ t.app.h }}</h1>
    <p class="lead">{{ t.app.intro }}</p>
    <p class="muted">{{ t.app.limitNote.replace('{limit}', String(FREE_DAILY_LIMIT)) }}</p>

    <div v-if="offline" class="notice notice-warn" role="status" data-testid="offline-banner">{{ t.app.offline }}</div>
    <div v-if="notConfigured" class="notice notice-warn" role="status" data-testid="free-not-configured"><strong>{{ t.app.notConfiguredTitle }}</strong> <span>{{ t.app.notConfiguredText }}</span></div>

    <div v-if="mode === 'limit'" class="notice notice-limit" role="alert" data-testid="limit-banner">
      <div><strong>{{ t.app.limitTitle }}</strong> <span>{{ t.app.limitText.replace('{limit}', String(FREE_DAILY_LIMIT)).replace('{time}', resetLabel) }}</span> <span class="muted">{{ t.app.proText }}</span></div>
      <a class="btn btn-ink btn-sm" data-testid="get-pro" :href="l('/pricing')">{{ t.app.getPro }}</a>
    </div>
    <div v-else-if="mode === 'unavailable'" class="notice notice-warn" role="alert" data-testid="unavailable-banner"><strong>{{ t.app.unavailable }}</strong> <span>{{ t.app.unavailableText }}</span></div>
    <p v-else-if="mode === 'ok' && claim" class="notice" role="status" data-testid="quota-left">{{ remainingLabel }}</p>

    <div v-if="loadSt.phase === 'download' || loadSt.phase === 'compile'" class="loader" role="status" aria-live="polite" data-testid="app-loader">
      <template v-if="loadSt.phase === 'compile'"><span class="spin" aria-hidden="true"></span> {{ t.demo.compiling }}</template>
      <template v-else>{{ t.demo.loadingEditor }} <progress :value="loadSt.loaded" :max="loadSt.total"></progress> <span class="mono">{{ fmtMB(loadSt) }}</span></template>
    </div>
    <div v-if="loadError" class="demo-error" role="alert" data-testid="app-load-error"><span>{{ t.app.loadError }}</span> <button type="button" class="btn btn-outline btn-sm" @click="boot">{{ t.demo.retry }}</button></div>

    <div ref="host" class="editor-host app-host" role="region" :aria-label="t.app.label" data-free-app-host></div>
    <p class="muted small">{{ t.app.privacy }}</p>
  </section>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useLang } from '../lib/useLang';
import { FREE_DAILY_LIMIT } from '../../recto';
import { fmtMB, loadEditorBundle, onEditorState, type LoadState } from '../lib/engine';
import { claimEdit, isConfigured, resolveConfig, type BeforeEditContext, type ClaimResult } from '../lib/freeapp';

const { t, l, code } = useLang();
const host = ref<HTMLElement | null>(null);
const notConfigured = ref(false);
const offline = ref(false);
const loadError = ref(false);
const loadSt = ref<LoadState>({ phase: 'idle', loaded: 0, total: 1 });
onEditorState((s) => (loadSt.value = s));
type Mode = 'idle' | 'ok' | 'limit' | 'unavailable';
const mode = ref<Mode>('idle');
const claim = ref<ClaimResult | null>(null);
let editor: HTMLElement | null = null;

const remainingLabel = computed(() => {
  const c = claim.value;
  if (!c) return '';
  return (c.remaining === 1 ? t.value.app.leftOne : t.value.app.left).replace('{n}', String(c.remaining)).replace('{limit}', String(c.limit));
});
const resetLabel = computed(() => {
  const d = claim.value?.resetAt ? new Date(claim.value.resetAt) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString(code.value === 'vi' ? 'vi-VN' : 'en-US', { hour: '2-digit', minute: '2-digit' }) : '';
});
const setOnline = () => (offline.value = !navigator.onLine);

async function boot() {
  loadError.value = false;
  const cfg = resolveConfig();
  const configured = isConfigured(cfg);
  notConfigured.value = !configured;
  try {
    await loadEditorBundle(cfg.base);
  } catch {
    loadError.value = true;
    return;
  }
  if (!host.value || editor) return;
  const el = document.createElement('pdf-editor');
  el.setAttribute('lang', code.value);
  el.setAttribute('wasm-url', `${cfg.base}rectopdf_bg.wasm`);
  el.setAttribute('font-assets-url', '/fonts/pdf');
  if (configured) {
    el.setAttribute('license-key', cfg.licenseKey);
    // Fail-closed: the editor asks before the first edit of every opened file; any error (or being offline) refuses the edit.
    (el as unknown as { beforeEdit: (c: BeforeEditContext) => Promise<boolean> }).beforeEdit = async ({ docHash }) => {
      if (!navigator.onLine) { mode.value = 'unavailable'; return false; }
      try {
        const res = await claimEdit(cfg.quotaUrl, docHash);
        claim.value = res;
        mode.value = res.allowed ? 'ok' : 'limit';
        return res.allowed;
      } catch {
        mode.value = 'unavailable';
        return false;
      }
    };
  } else {
    el.setAttribute('tools', 'view'); // no key: Free tier only (open, view, search)
  }
  host.value.append(el);
  editor = el;
}
onMounted(() => {
  setOnline();
  window.addEventListener('online', setOnline);
  window.addEventListener('offline', setOnline);
  void boot();
});
onBeforeUnmount(() => {
  window.removeEventListener('online', setOnline);
  window.removeEventListener('offline', setOnline);
  editor?.remove();
});
</script>
