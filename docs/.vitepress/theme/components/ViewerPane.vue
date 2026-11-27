<template>
  <div class="viewer" data-testid="viewer-pane">
    <div v-if="stage === 'engine'" class="loader" role="status" aria-live="polite" data-testid="engine-loader">
      <template v-if="eng.phase === 'compile'"><span class="spin" aria-hidden="true"></span> {{ t.demo.compiling }}</template>
      <template v-else>
        {{ t.demo.loadingEngine }}
        <progress :value="eng.loaded" :max="eng.total" :aria-label="t.demo.loadingEngine" data-testid="engine-progress"></progress>
        <span class="mono" data-testid="engine-mb">{{ fmtMB(eng) }}</span>
      </template>
    </div>
    <p v-else-if="stage === 'opening'" class="loader" role="status" aria-live="polite" data-testid="open-loader"><span class="spin" aria-hidden="true"></span> {{ t.demo.opening }}</p>

    <div v-show="pageCount > 0 || stage === 'engine' || stage === 'opening'" class="viewer-body">
      <div v-show="pageCount > 0" class="toolbar">
        <div class="pager">
          <button type="button" class="icon-btn" :aria-label="t.demo.prev" :disabled="pageIndex <= 0" data-testid="prev" @click="goTo(pageIndex - 1)">‹</button>
          <span class="page-info" data-testid="page-info" aria-live="polite">{{ t.demo.page }} <b data-testid="page-current">{{ pageIndex + 1 }}</b> {{ t.demo.of }} <b data-testid="page-count">{{ pageCount }}</b></span>
          <button type="button" class="icon-btn" :aria-label="t.demo.next" :disabled="pageIndex >= pageCount - 1" data-testid="next" @click="goTo(pageIndex + 1)">›</button>
        </div>
        <form class="search" role="search" @submit.prevent="runSearch">
          <label class="sr-only" for="demo-q">{{ t.demo.search }}</label>
          <input id="demo-q" v-model="query" type="search" class="search-input" :placeholder="t.demo.search" autocomplete="off" data-testid="search-input" />
          <button type="submit" class="btn btn-outline btn-sm" data-testid="search-go" :disabled="searching">{{ t.demo.go }}</button>
        </form>
        <p class="hits" role="status" aria-live="polite" data-testid="hit-count">
          <template v-if="searching"><span class="spin" aria-hidden="true"></span> {{ t.demo.searching.replace('{n}', String(pageCount)) }} <button v-if="slowSearch" type="button" class="btn btn-outline btn-sm" data-testid="search-cancel" @click="cancelSearch">{{ t.demo.cancel }}</button></template>
          <template v-else-if="searched"><template v-if="hits.length"><b>{{ hits.length }}</b> {{ t.demo.hits }} · {{ hitsOnPage }} {{ t.demo.onPage }}</template><template v-else>{{ t.demo.noHits }}</template></template>
        </p>
      </div>

      <div class="page-box" data-testid="page-box" :style="{ aspectRatio: `${boxW} / ${boxH}` }" :aria-busy="rendering">
        <canvas ref="canvas" :width="canvasW" :height="canvasH" class="page-canvas" role="img" :aria-label="t.demo.canvas" data-testid="demo-canvas"></canvas>
        <span v-for="(r, i) in pageRects" :key="i" class="hit-rect" :style="{ left: r.l + '%', top: r.t + '%', width: r.w + '%', height: r.h + '%' }" aria-hidden="true"></span>
        <div v-if="rendering || pageCount === 0" class="skeleton" data-testid="page-skeleton" aria-hidden="true"></div>
        <p v-if="rendering && pageCount > 0" class="sr-only" role="status">{{ t.demo.rendering }}</p>
      </div>

      <details v-show="pageCount > 0" class="text-panel" @toggle="onToggle">
        <summary data-testid="text-summary">{{ t.demo.text }}</summary>
        <p v-if="extracting" class="loader" role="status" aria-live="polite"><span class="spin" aria-hidden="true"></span> {{ t.demo.extracting }}</p>
        <pre v-else class="text-body" data-testid="demo-text">{{ pageText || t.demo.textEmpty }}</pre>
      </details>
    </div>

    <div v-if="err" class="demo-error" role="alert" data-testid="demo-error">
      <span>{{ t.demo[err] }}</span>
      <button v-if="err === 'errEngine' || err === 'errGeneric'" type="button" class="btn btn-outline btn-sm" data-testid="retry" @click="open()">{{ t.demo.retry }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useLang } from '../lib/useLang';
import { fmtMB, loadEngine, onEngineState, resetEngine, type EngineClient, type LoadState, type SearchHit } from '../lib/engine';
import type { ErrKey } from '../lib/types';

const props = defineProps<{ source: { bytes: Uint8Array; id: number } | null }>();
const { t } = useLang();

const stage = ref<'idle' | 'engine' | 'opening' | 'ready'>('idle');
const eng = ref<LoadState>({ phase: 'idle', loaded: 0, total: 1 });
onEngineState((s) => (eng.value = s));
const err = ref<ErrKey | ''>('');

const canvas = ref<HTMLCanvasElement | null>(null);
const canvasW = ref(595);
const canvasH = ref(842);
const boxW = ref(595);
const boxH = ref(842);
const rendering = ref(false);
let client: EngineClient | null = null;
const pageCount = ref(0);
const pageIndex = ref(0);
let sizes: [number, number][] = [];
const pageSize = ref<[number, number]>([595, 842]);
const pageText = ref('');
const extracting = ref(false);
const textOpen = ref(false);
const query = ref('');
const searched = ref(false);
const searching = ref(false);
const slowSearch = ref(false);
const hits = ref<SearchHit[]>([]);
/** Final-quality pages (RGBA) so a page flip is a putImageData. */
const cache = new Map<number, { w: number; h: number; px: Uint8ClampedArray }>();
const inflight = new Map<number, Promise<void>>();
let gen = 0;

const hitsOnPage = computed(() => hits.value.filter((h) => h.page_index === pageIndex.value).length);
const pageRects = computed(() => {
  const [w, h] = pageSize.value;
  if (!w || !h) return [];
  return hits.value.filter((x) => x.page_index === pageIndex.value && x.bounds.length === 4).map((x) => {
    const [x0, y0, x1, y1] = x.bounds;
    return { l: (x0 / w) * 100, t: ((h - y1) / h) * 100, w: ((x1 - x0) / w) * 100, h: ((y1 - y0) / h) * 100 };
  });
});

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

/** Scale giving about one device pixel per screen pixel for the page box, so we never render more than needed. */
function finalScale(i: number): number {
  const cssW = Math.min(640, canvas.value?.parentElement?.clientWidth || 640);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  return Math.max(0.6, Math.min(2, (cssW / sizes[i]![0]) * dpr));
}

function paint(e: { w: number; h: number; px: Uint8ClampedArray }) {
  const c = canvas.value;
  if (!c) return;
  if (c.width !== e.w) c.width = e.w;
  if (c.height !== e.h) c.height = e.h;
  c.getContext('2d')?.putImageData(new ImageData(e.px as Uint8ClampedArray<ArrayBuffer>, e.w, e.h), 0, 0);
}

/** Render page i at final quality into the cache (deduplicated). */
function ensure(i: number, low: boolean): Promise<void> {
  if (cache.has(i)) return Promise.resolve();
  let p = inflight.get(i);
  if (!p) {
    const my = gen;
    const c = client!;
    p = c.render(i, finalScale(i), low).then((r) => { if (my === gen) { cache.set(i, r); trim(i); } }).finally(() => inflight.delete(i));
    inflight.set(i, p);
  }
  return p;
}
function trim(keep: number) { for (const k of [...cache.keys()]) if (Math.abs(k - keep) > 3) cache.delete(k); }

async function show(i: number) {
  if (!client) return;
  const my = gen;
  pageIndex.value = i;
  pageSize.value = sizes[i]!;
  boxW.value = sizes[i]![0]; boxH.value = sizes[i]![1];
  client.dropRenders();
  inflight.clear();
  if (!cache.has(i)) {
    rendering.value = true;
    // Quick low-resolution preview first (about 1/11 of the pixels), then the final render replaces it.
    const preview = client.render(i, finalScale(i) * 0.3).then((r) => { if (my === gen && pageIndex.value === i && !cache.has(i)) { paint(r); rendering.value = false; } }).catch(() => undefined);
    const full = ensure(i, false);
    await preview;
    await full.catch(() => undefined);
    if (my !== gen || pageIndex.value !== i) return;
  }
  if (my !== gen || pageIndex.value !== i) return;
  const e = cache.get(i);
  if (e) paint(e);
  rendering.value = false;
  if (textOpen.value) void loadText(i);
  // Background: pre-render the next page while the user reads.
  if (i + 1 < pageCount.value) void ensure(i + 1, true).catch(() => undefined);
}

async function open() {
  const src = props.source;
  if (!src) return;
  err.value = '';
  const my = ++gen;
  cache.clear();
  inflight.clear();
  stage.value = 'engine';
  await nextTick();
  try {
    client = await loadEngine();
  } catch {
    stage.value = 'idle';
    err.value = 'errEngine';
    return;
  }
  stage.value = 'opening';
  await frame();
  if (my !== gen) return;
  try {
    const r = await client.open(src.bytes);
    if (my !== gen) return;
    if (r.encrypted) { stage.value = 'idle'; pageCount.value = 0; err.value = 'errEncrypted'; return; }
    sizes = r.sizes!;
    pageCount.value = r.pages!;
    hits.value = []; searched.value = false; query.value = '';
    stage.value = 'ready';
    await nextTick();
    await show(0);
  } catch (e) {
    stage.value = 'idle';
    pageCount.value = 0;
    err.value = /encrypt|password/i.test(e instanceof Error ? e.message : String(e)) ? 'errEncrypted' : 'errGeneric';
  }
}

async function goTo(i: number) {
  if (i < 0 || i >= pageCount.value) return;
  await show(i);
}

let slowTimer: ReturnType<typeof setTimeout> | undefined;
async function runSearch() {
  if (!client || !query.value.trim()) return;
  searching.value = true;
  slowSearch.value = false;
  slowTimer = setTimeout(() => (slowSearch.value = true), 800);
  const my = gen;
  const t0 = performance.now();
  try {
    hits.value = await client.search(query.value);
  } catch {
    if (my !== gen) return;
    hits.value = [];
  }
  performance.measure('recto:search-total', { start: t0 });
  clearTimeout(slowTimer);
  searching.value = false;
  searched.value = true;
  const first = hits.value[0];
  if (first && hitsOnPage.value === 0) await goTo(first.page_index);
}
/** Cancel a slow search by restarting the engine (its WASM is cached) and reopening the document. */
async function cancelSearch() {
  clearTimeout(slowTimer);
  searching.value = false;
  slowSearch.value = false;
  searched.value = false;
  resetEngine();
  await open();
}

async function loadText(i: number) {
  extracting.value = true;
  try {
    const txt = await client!.text(i);
    pageText.value = i === pageIndex.value ? txt : pageText.value;
  } catch {
    pageText.value = '';
  }
  extracting.value = false;
}
function onToggle(e: Event) {
  textOpen.value = (e.target as HTMLDetailsElement).open;
  if (textOpen.value) void loadText(pageIndex.value);
}

watch(() => props.source?.id, () => { pageCount.value = 0; void open(); });
onBeforeUnmount(() => { gen++; clearTimeout(slowTimer); });
</script>
