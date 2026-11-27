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
          <template v-if="searching"><span class="spin" aria-hidden="true"></span> {{ t.demo.searching.replace('{n}', String(pageCount)) }}</template>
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
import { fmtMB, loadEngine, onEngineState, type LoadState, type SearchHit, type ViewerModule, type WasmDoc } from '../lib/engine';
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
let engine: ViewerModule | null = null;
let doc: WasmDoc | null = null;
const pageCount = ref(0);
const pageIndex = ref(0);
const pageSize = ref<[number, number]>([595, 842]);
const pageText = ref('');
const extracting = ref(false);
const textOpen = ref(false);
const query = ref('');
const searched = ref(false);
const searching = ref(false);
const hits = ref<SearchHit[]>([]);
const SCALE = 1.4;
/** Pre-rendered pages (RGBA bytes) so a page flip is a putImageData. */
const cache = new Map<number, { w: number; h: number; px: Uint8ClampedArray; sharp: boolean }>();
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
const idle = (f: () => void): void => { const w = window as unknown as { requestIdleCallback?: (cb: () => void) => void }; (w.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 50)))(f); };

function looksEncrypted(bytes: Uint8Array): boolean {
  return !!engine?.is_pdf_encrypted && engine.is_pdf_encrypted(bytes);
}

/** Renders page `i` into RGBA at `scale` (null if the doc changed meanwhile). */
function renderRaw(i: number, scale: number) {
  if (!doc || !engine) return null;
  const r = engine.WasmRenderer.render_page(doc, i, scale);
  const out = { w: r.width, h: r.height, px: new Uint8ClampedArray(r.rgba_bytes()), sharp: scale > SCALE };
  r.free();
  return out;
}

function paint(entry: { w: number; h: number; px: Uint8ClampedArray }) {
  const c = canvas.value;
  if (!c) return;
  if (c.width !== entry.w) c.width = entry.w;
  if (c.height !== entry.h) c.height = entry.h;
  c.getContext('2d')?.putImageData(new ImageData(entry.px as unknown as Uint8ClampedArray<ArrayBuffer>, entry.w, entry.h), 0, 0);
}

async function show(i: number) {
  if (!doc) return;
  const my = gen;
  const size = doc.page_size(i);
  pageSize.value = [size[0]!, size[1]!];
  boxW.value = size[0]!; boxH.value = size[1]!;
  pageIndex.value = i;
  let entry = cache.get(i);
  if (!entry) {
    rendering.value = true;
    await frame();
    if (my !== gen) return;
    entry = renderRaw(i, SCALE)!;
    cache.set(i, entry);
    trimCache(i);
  }
  paint(entry);
  rendering.value = false;
  if (textOpen.value) void loadText(i);
  // Sharpen for HiDPI, then pre-render the neighbour, both in idle time.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  idle(() => {
    if (my !== gen || pageIndex.value !== i) return;
    if (dpr > 1 && !entry!.sharp) {
      const s = renderRaw(i, SCALE * dpr);
      if (s) { cache.set(i, s); if (pageIndex.value === i) paint(s); }
    }
    const n = i + 1;
    if (n < pageCount.value && !cache.has(n)) setTimeout(() => { if (my === gen && !cache.has(n)) { const e = renderRaw(n, SCALE); if (e) cache.set(n, e); } }, 0);
  });
}
function trimCache(keep: number) {
  for (const k of [...cache.keys()]) if (Math.abs(k - keep) > 2) cache.delete(k);
}

async function open() {
  const src = props.source;
  if (!src) return;
  err.value = '';
  const my = ++gen;
  cache.clear();
  stage.value = 'engine';
  await nextTick();
  try {
    engine = await loadEngine();
  } catch {
    stage.value = 'idle';
    err.value = 'errEngine';
    return;
  }
  stage.value = 'opening';
  await frame();
  if (my !== gen) return;
  try {
    if (looksEncrypted(src.bytes)) { stage.value = 'idle'; pageCount.value = 0; err.value = 'errEncrypted'; return; }
    const next = engine.WasmDocument.parse(src.bytes);
    doc?.free();
    doc = next;
    pageCount.value = doc.page_count();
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

async function runSearch() {
  if (!doc || !query.value.trim()) return;
  searching.value = true;
  await frame(); // let the "Searching…" status paint before the (synchronous) engine call
  try {
    hits.value = JSON.parse(doc.search_text(query.value, false)) as SearchHit[];
  } catch {
    hits.value = [];
  }
  searched.value = true;
  searching.value = false;
  const first = hits.value[0];
  if (first && hitsOnPage.value === 0) await goTo(first.page_index);
}

async function loadText(i: number) {
  extracting.value = true;
  await frame();
  pageText.value = doc && i === pageIndex.value ? doc.extract_text(i) : '';
  extracting.value = false;
}
function onToggle(e: Event) {
  textOpen.value = (e.target as HTMLDetailsElement).open;
  if (textOpen.value) void loadText(pageIndex.value);
}

watch(() => props.source?.id, () => { pageCount.value = 0; void open(); });
onBeforeUnmount(() => { doc?.free(); doc = null; });
</script>
