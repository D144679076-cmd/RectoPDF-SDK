<template>
  <section id="demo" ref="root" class="demo band" aria-labelledby="demo-h">
    <div class="p-wrap demo-grid">
      <div class="demo-intro">
        <p class="mono eyebrow">{{ t.demo.label }}</p>
        <h2 id="demo-h">{{ t.demo.h }}</h2>
        <p>{{ t.demo.lead }}</p>
        <p class="muted">{{ t.demo.privacy }}</p>
      </div>
      <div class="demo-main">
        <div class="drop" :class="{ over: dragging }" data-testid="demo-dropzone" @dragover.prevent="dragging = true" @dragleave.prevent="dragging = false" @drop.prevent="onDrop">
          <p class="drop-title">{{ t.demo.drop }}</p>
          <p class="muted drop-or">{{ t.demo.or }}</p>
          <div class="drop-actions">
            <button type="button" class="btn btn-ink" data-testid="pick-btn" @click="fileInput?.click()" @pointerenter="warm" @focus="warm" @touchstart.passive="warm">{{ t.demo.pick }}</button>
            <button type="button" class="btn btn-outline" data-testid="sample-btn" :disabled="busy" @click="loadSample" @pointerenter="warm" @focus="warm" @touchstart.passive="warm">{{ t.demo.sample }}</button>
          </div>
          <input ref="fileInput" class="file-input" type="file" accept="application/pdf,.pdf" :aria-label="t.demo.pick" tabindex="-1" data-testid="demo-file-input" @change="onPick" />
        </div>

        <div class="tablist mono demo-tabs" role="tablist" :aria-label="t.demo.label" @keydown="onKey">
          <button id="dtab-viewer" role="tab" type="button" :aria-selected="tab === 'viewer'" aria-controls="dpanel-viewer" :tabindex="tab === 'viewer' ? 0 : -1" data-testid="tab-viewer" @click="select('viewer')">{{ t.demo.tabViewer }}</button>
          <button id="dtab-editor" role="tab" type="button" :aria-selected="tab === 'editor'" aria-controls="dpanel-editor" :tabindex="tab === 'editor' ? 0 : -1" data-testid="tab-editor" @click="select('editor')" @pointerenter="preloadEditor()" @focus="preloadEditor()">{{ t.demo.tabEditor }}</button>
        </div>

        <div v-if="fileError" class="demo-error" role="alert" data-testid="demo-error">
          <span>{{ t.demo[fileError] }}</span>
          <button v-if="canRetry" type="button" class="btn btn-outline btn-sm" data-testid="retry" @click="loadSample">{{ t.demo.retry }}</button>
        </div>
        <p v-if="busy" class="loader" role="status" aria-live="polite" data-testid="sample-loader"><span class="spin" aria-hidden="true"></span> {{ t.demo.fetching }}</p>

        <div v-show="tab === 'viewer'" id="dpanel-viewer" role="tabpanel" aria-labelledby="dtab-viewer">
          <ViewerPane :source="source" />
        </div>
        <div v-if="editorVisited" v-show="tab === 'editor'" id="dpanel-editor" role="tabpanel" aria-labelledby="dtab-editor">
          <EditorPane :source="source" :active="tab === 'editor'" />
        </div>
        <p v-if="showCredit" class="credit muted" data-testid="credit">{{ t.demo.credit }}</p>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import ViewerPane from './ViewerPane.vue';
import EditorPane from './EditorPane.vue';
import { useLang } from '../lib/useLang';
import { SAMPLE_URL, preloadEditor, preloadEngine } from '../lib/engine';
import type { ErrKey } from '../lib/types';

const { t } = useLang();
const root = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const tab = ref<'viewer' | 'editor'>('viewer');
const editorVisited = ref(false);
const dragging = ref(false);
const busy = ref(false);
const fileError = ref<ErrKey | ''>('');
const canRetry = ref(false);
const showCredit = ref(false);
const source = ref<{ bytes: Uint8Array; id: number; name: string } | null>(null);
let counter = 0;
let io: IntersectionObserver | null = null;

/** Start loading the engine of the visible tab (hover, focus, touchstart, scrolled into view). */
function warm() {
  if (tab.value === 'viewer') preloadEngine();
  else preloadEditor();
}
function select(k: 'viewer' | 'editor') {
  tab.value = k;
  if (k === 'editor') editorVisited.value = true;
}
async function onKey(e: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const k = e.key === 'Home' || e.key === 'ArrowLeft' ? 'viewer' : 'editor';
  select(k);
  await Promise.resolve();
  document.getElementById(`dtab-${k}`)?.focus();
}

function looksLikePdf(bytes: Uint8Array): boolean {
  return new TextDecoder('latin1').decode(bytes.subarray(0, 1024)).includes('%PDF-');
}
function open(bytes: Uint8Array, name: string, sample = false) {
  fileError.value = '';
  canRetry.value = false;
  if (!looksLikePdf(bytes)) { fileError.value = 'errNotPdf'; return; }
  showCredit.value = sample;
  source.value = { bytes, id: ++counter, name };
}
async function readFile(f: File) {
  open(new Uint8Array(await f.arrayBuffer()), f.name);
}
function onPick(ev: Event) {
  const f = (ev.target as HTMLInputElement).files?.[0];
  if (f) void readFile(f);
  (ev.target as HTMLInputElement).value = '';
}
function onDrop(ev: DragEvent) {
  dragging.value = false;
  const f = ev.dataTransfer?.files?.[0];
  if (f) void readFile(f);
}
async function loadSample() {
  busy.value = true;
  fileError.value = '';
  try {
    if (tab.value === 'viewer') preloadEngine();
    const res = await fetch(SAMPLE_URL);
    if (!res.ok) throw new Error('sample');
    open(new Uint8Array(await res.arrayBuffer()), 'tieng-viet.pdf', true);
  } catch {
    fileError.value = 'errGeneric';
    canRetry.value = true;
  } finally {
    busy.value = false;
  }
}

onMounted(() => {
  const saveData = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (root.value && 'IntersectionObserver' in window && !saveData) {
    io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { warm(); io?.disconnect(); } }, { rootMargin: '200px' });
    io.observe(root.value);
  }
});
onBeforeUnmount(() => io?.disconnect());
</script>
