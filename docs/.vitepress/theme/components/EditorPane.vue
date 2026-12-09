<template>
  <div class="editor-pane" data-testid="editor-pane">
    <p class="muted hint">{{ t.demo.editorHint }}</p>
    <div v-if="st.phase === 'download' || st.phase === 'compile'" class="loader" role="status" aria-live="polite" data-testid="editor-loader">
      <template v-if="st.phase === 'compile'"><span class="spin" aria-hidden="true"></span> {{ t.demo.compiling }}</template>
      <template v-else>
        {{ t.demo.loadingEditor }}
        <progress :value="st.loaded" :max="st.total" :aria-label="t.demo.loadingEditor"></progress>
        <span class="mono">{{ fmtMB(st) }}</span>
      </template>
    </div>
    <div v-if="failed" class="demo-error" role="alert" data-testid="editor-error">
      <span>{{ t.demo.editorFail }}</span>
      <button type="button" class="btn btn-outline btn-sm" @click="boot">{{ t.demo.retry }}</button>
    </div>
    <div ref="host" class="editor-host" role="region" :aria-label="t.app.label" data-testid="editor-host"></div>
  </div>
</template>
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useLang } from '../lib/useLang';
import { EDITOR_BASE } from '../../recto';
import { fmtMB, loadEditorBundle, onEditorState, type LoadState } from '../lib/engine';

const props = defineProps<{ source: { bytes: Uint8Array; id: number; name: string } | null; active: boolean }>();
const { t, code } = useLang();
const host = ref<HTMLElement | null>(null);
const st = ref<LoadState>({ phase: 'idle', loaded: 0, total: 1 });
onEditorState((s) => (st.value = s));
const failed = ref(false);
let el: (HTMLElement & { load(src: Uint8Array, pw?: string, name?: string): Promise<void> }) | null = null;
let loadedId = -1;

async function boot() {
  failed.value = false;
  try {
    await loadEditorBundle();
  } catch {
    failed.value = true;
    return;
  }
  if (!host.value) return;
  if (!el) {
    const e = document.createElement('pdf-editor') as unknown as NonNullable<typeof el>;
    e.setAttribute('lang', code.value);
    e.setAttribute('tools', 'view');
    e.setAttribute('wasm-url', `${EDITOR_BASE}rectopdf_bg.wasm`);
    e.setAttribute('font-assets-url', '/fonts/pdf');
    host.value.append(e);
    el = e;
  }
  push();
}
function push() {
  const s = props.source;
  if (el && s && s.id !== loadedId && props.active) {
    loadedId = s.id;
    void el.load(s.bytes.slice(), undefined, s.name).catch(() => undefined);
  }
}
onMounted(() => void boot());
watch(() => [props.source?.id, props.active], push);
onBeforeUnmount(() => el?.remove());
</script>
