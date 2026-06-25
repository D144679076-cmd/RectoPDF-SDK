# FE Phase 1 — Web Editor Missing Features

**Status:** Complete — 2026-06-19
**Effort:** ~6–10 weeks
**Priority:** P1 — required for a shippable editor product

## Context

The `web-editor/` app is a working prototype but has significant gaps versus ONLYOFFICE, PSPDFKit, or Adobe Acrobat Reader web. This phase closes the most visible UX gaps. Many backend APIs (search, thumbnails, outline) are already implemented — this is purely FE work.

## Existing Components (already present, may need integration/polish)

| File | Status |
|---|---|
| `src/components/SearchBar.vue` | Exists — needs results panel wired |
| `src/components/PageThumbnail.vue` | Exists — needs sidebar layout |
| `src/components/OutlinePanel.vue` | Exists — read-only; needs edit capability |
| `src/components/HistoryMapPanel.vue` | Exists — needs keyboard shortcut integration |
| `src/components/PagePanel.vue` | Exists — needs drag-to-reorder |
| `src/composables/useLazyRender.ts` | Exists |
| `src/composables/useRenderQueue.ts` | Exists |

## Missing Features & Files to Create

### 1. Search Panel — Results List + Highlight Overlay

**Gap:** `SearchBar.vue` exists but the results list and page-highlight overlay are not connected.

**File: `src/components/SearchResultsPanel.vue`**

```vue
<template>
  <div class="search-results">
    <q-list v-if="results.length">
      <q-item
        v-for="(r, i) in results"
        :key="i"
        clickable
        @click="emit('jump', r.page)"
      >
        <q-item-section>Page {{ r.page + 1 }}</q-item-section>
        <q-item-section side>
          <q-badge>{{ r.page + 1 }}</q-badge>
        </q-item-section>
      </q-item>
    </q-list>
    <p v-else-if="query" class="text-grey q-px-md">No results for "{{ query }}"</p>
  </div>
</template>

<script setup lang="ts">
import type { SearchResult } from '@pdf-core/sdk';
defineProps<{ results: SearchResult[]; query: string }>();
defineEmits<{ jump: [pageIndex: number] }>();
</script>
```

**File: `src/composables/useSearch.ts`** (update existing SearchBar.vue to use this)

```typescript
import { ref } from 'vue';
import { usePdfStore } from '../stores/usePdfStore';
import type { SearchResult } from '@pdf-core/sdk';

export function useSearch() {
  const store = usePdfStore();
  const query = ref('');
  const results = ref<SearchResult[]>([]);
  const isSearching = ref(false);

  function search(q: string) {
    query.value = q;
    if (!q.trim() || !store.document) { results.value = []; return; }
    isSearching.value = true;
    try {
      results.value = store.document.search(q);
    } finally {
      isSearching.value = false;
    }
  }

  function clear() { query.value = ''; results.value = []; }

  return { query, results, isSearching, search, clear };
}
```

---

### 2. Thumbnail Sidebar Layout

**Gap:** `PageThumbnail.vue` exists but there is no collapsible sidebar that wraps it.

**File: `src/components/ThumbnailSidebar.vue`**

```vue
<template>
  <transition name="sidebar">
    <aside v-if="visible" class="thumbnail-sidebar">
      <div class="sidebar-header row items-center q-px-sm">
        <span class="text-caption text-weight-medium">Pages</span>
        <q-space />
        <q-btn flat dense round icon="close" size="sm" @click="emit('close')" />
      </div>
      <q-scroll-area class="sidebar-scroll">
        <PageThumbnail
          v-for="n in pageCount"
          :key="n - 1"
          :page-index="n - 1"
          :is-current="n - 1 === currentPage"
          @click="emit('pageSelect', n - 1)"
        />
      </q-scroll-area>
    </aside>
  </transition>
</template>

<script setup lang="ts">
import { usePdfStore } from '../stores/usePdfStore';
import PageThumbnail from './PageThumbnail.vue';

defineProps<{ visible: boolean; currentPage: number }>();
const emit = defineEmits<{ close: []; pageSelect: [page: number] }>();
const store = usePdfStore();
const pageCount = computed(() => store.document?.pageCount() ?? 0);
</script>

<style scoped>
.thumbnail-sidebar {
  width: 140px;
  border-right: 1px solid rgba(0,0,0,0.12);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.sidebar-scroll { flex: 1; }
.sidebar-enter-active, .sidebar-leave-active { transition: width 0.2s ease; }
.sidebar-enter-from, .sidebar-leave-to { width: 0; overflow: hidden; }
</style>
```

---

### 3. Zoom Controls + Fit Modes

**Gap:** No zoom in/out buttons, no fit-to-width, no fit-to-page, no keyboard shortcuts.

**File: `src/composables/useZoom.ts`**

```typescript
import { ref, computed } from 'vue';

const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0, 4.0, 5.0];
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 5.0;

export function useZoom(initialScale = 1.0) {
  const scale = ref(initialScale);

  function zoomIn() {
    const next = ZOOM_STEPS.find(s => s > scale.value);
    scale.value = next ?? MAX_ZOOM;
  }

  function zoomOut() {
    const prev = [...ZOOM_STEPS].reverse().find(s => s < scale.value);
    scale.value = prev ?? MIN_ZOOM;
  }

  function setScale(s: number) {
    scale.value = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, s));
  }

  function fitToWidth(containerWidthPx: number, pageWidthPt: number) {
    const PT_TO_CSS_PX = 96 / 72;
    scale.value = (containerWidthPx - 32) / (pageWidthPt * PT_TO_CSS_PX);
  }

  function fitToPage(containerWidthPx: number, containerHeightPx: number, pageWidthPt: number, pageHeightPt: number) {
    const PT_TO_CSS_PX = 96 / 72;
    const scaleW = containerWidthPx / (pageWidthPt * PT_TO_CSS_PX);
    const scaleH = containerHeightPx / (pageHeightPt * PT_TO_CSS_PX);
    scale.value = Math.min(scaleW, scaleH) * 0.95;
  }

  const displayPercent = computed(() => `${Math.round(scale.value * 100)}%`);

  return { scale, displayPercent, zoomIn, zoomOut, setScale, fitToWidth, fitToPage };
}
```

**File: `src/components/ZoomControl.vue`**

```vue
<template>
  <div class="row items-center no-wrap zoom-control">
    <q-btn flat dense icon="remove" @click="zoomOut" :disable="scale <= 0.25" />
    <q-input
      dense borderless
      :model-value="displayPercent"
      @change="onManualInput"
      style="width: 60px; text-align: center"
    />
    <q-btn flat dense icon="add" @click="zoomIn" :disable="scale >= 5" />
    <q-btn flat dense icon="fit_screen" @click="onFitPage" title="Fit page" />
    <q-btn flat dense icon="fit_width" @click="onFitWidth" title="Fit width" />
  </div>
</template>

<script setup lang="ts">
import { useZoom } from '../composables/useZoom';
const { scale, displayPercent, zoomIn, zoomOut, setScale, fitToPage, fitToWidth } = useZoom();

function onManualInput(val: string) {
  const n = parseFloat(val.replace('%', ''));
  if (!isNaN(n)) setScale(n / 100);
}
function onFitPage() { /* emit to parent with container dimensions */ }
function onFitWidth() { /* emit to parent with container width */ }
</script>
```

**Keyboard shortcuts** — add to `src/composables/useKeyboardShortcuts.ts`:

```typescript
import { onMounted, onUnmounted } from 'vue';
import type { ReturnType } from './useZoom';

export function useZoomShortcuts(zoom: ReturnType<typeof import('./useZoom').useZoom>) {
  function handler(e: KeyboardEvent) {
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key === '=') { e.preventDefault(); zoom.zoomIn(); }
    if (ctrl && e.key === '-') { e.preventDefault(); zoom.zoomOut(); }
    if (ctrl && e.key === '0') { e.preventDefault(); zoom.setScale(1.0); }
  }
  onMounted(() => window.addEventListener('keydown', handler));
  onUnmounted(() => window.removeEventListener('keydown', handler));
}
```

---

### 4. Print Support

**File: `src/composables/usePrint.ts`**

```typescript
import { usePdfStore } from '../stores/usePdfStore';
import { PdfRenderer } from '@pdf-core/sdk';

export function usePrint() {
  const store = usePdfStore();

  async function printDocument() {
    const doc = store.document;
    if (!doc) return;

    const count = doc.pageCount();
    const printWindow = window.open('', '_blank')!;
    printWindow.document.write('<html><head><title>Print</title><style>canvas{display:block;page-break-after:always;}@media print{body{margin:0}}</style></head><body>');

    for (let i = 0; i < count; i++) {
      const canvas = printWindow.document.createElement('canvas');
      printWindow.document.body.appendChild(canvas);
      PdfRenderer.renderToCanvas(canvas, doc, i, 1.5);  // higher scale for print quality
    }

    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  }

  return { printDocument };
}
```

---

### 5. Mobile / Touch Support

**File: `src/composables/useTouchGestures.ts`**

```typescript
import { ref, onMounted, onUnmounted } from 'vue';

export function useTouchGestures(
  containerRef: Ref<HTMLElement | null>,
  onPinchZoom: (newScale: number) => void,
) {
  let initialDistance = 0;
  let initialScale = 1;

  function getDistance(touches: TouchList) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  function onTouchStart(e: TouchEvent) {
    if (e.touches.length === 2) {
      initialDistance = getDistance(e.touches);
      initialScale = /* current scale from store */ 1;
    }
  }

  function onTouchMove(e: TouchEvent) {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = getDistance(e.touches);
      const newScale = (dist / initialDistance) * initialScale;
      onPinchZoom(Math.max(0.25, Math.min(5.0, newScale)));
    }
  }

  onMounted(() => {
    const el = containerRef.value;
    if (!el) return;
    el.addEventListener('touchstart', onTouchStart, { passive: false });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
  });

  onUnmounted(() => {
    const el = containerRef.value;
    if (!el) return;
    el.removeEventListener('touchstart', onTouchStart);
    el.removeEventListener('touchmove', onTouchMove);
  });
}
```

---

### 6. Multi-Document Tabs

**File: `src/composables/useTabManager.ts`**

```typescript
import { ref } from 'vue';
import type { PdfDocument, PdfEditor } from '@pdf-core/sdk';

export interface PdfTab {
  id: string;
  fileName: string;
  bytes: Uint8Array;
  doc: PdfDocument;
  editor: PdfEditor;
  isDirty: boolean;
}

export function useTabManager() {
  const tabs = ref<PdfTab[]>([]);
  const activeTabId = ref<string | null>(null);

  function openTab(fileName: string, bytes: Uint8Array) {
    const { PdfDocument } = require('@pdf-core/sdk');
    const { PdfEditor } = require('@pdf-core/sdk');
    const id = crypto.randomUUID();
    tabs.value.push({
      id,
      fileName,
      bytes,
      doc: PdfDocument.open(bytes),
      editor: PdfEditor.open(bytes),
      isDirty: false,
    });
    activeTabId.value = id;
  }

  function closeTab(id: string) {
    const idx = tabs.value.findIndex(t => t.id === id);
    if (idx === -1) return;
    const tab = tabs.value[idx];
    tab.doc.free();
    tab.editor.free();
    tabs.value.splice(idx, 1);
    if (activeTabId.value === id) {
      activeTabId.value = tabs.value[Math.max(0, idx - 1)]?.id ?? null;
    }
  }

  const activeTab = computed(() => tabs.value.find(t => t.id === activeTabId.value) ?? null);

  return { tabs, activeTabId, activeTab, openTab, closeTab };
}
```

**File: `src/components/TabBar.vue`**

```vue
<template>
  <div class="tab-bar row no-wrap">
    <q-tabs v-model="manager.activeTabId.value" dense align="left">
      <q-tab
        v-for="tab in manager.tabs.value"
        :key="tab.id"
        :name="tab.id"
        :label="tab.fileName"
      >
        <q-btn flat dense round icon="close" size="xs"
          @click.stop="manager.closeTab(tab.id)" />
      </q-tab>
    </q-tabs>
    <q-btn flat dense icon="add" @click="emit('openNew')" title="Open new PDF" />
  </div>
</template>

<script setup lang="ts">
import { useTabManager } from '../composables/useTabManager';
const manager = useTabManager();
const emit = defineEmits<{ openNew: [] }>();
</script>
```

---

### 7. Bookmark (Outline) Editor

**Gap:** `OutlinePanel.vue` exists for reading; no add/rename/delete capability.

**File: `src/components/BookmarkEditor.vue`** — extend `OutlinePanel.vue` with edit actions.

- Add "New Bookmark" button that creates an entry pointing to the current visible page
- Right-click context menu: Rename, Delete, Move up/down
- Wire to `WasmEditor` bookmark API (to be implemented in `phase2-bookmarks-write.md`)

---

### 8. Loading Skeleton / Progress Indicator

**File: `src/components/PdfLoadingOverlay.vue`**

```vue
<template>
  <div v-if="loading" class="loading-overlay">
    <q-skeleton type="rect" class="page-skeleton" v-for="n in 3" :key="n" />
    <div class="loading-text">
      <q-circular-progress indeterminate size="32px" />
      <span class="q-ml-sm">Loading PDF…</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ loading: boolean }>();
</script>

<style scoped>
.loading-overlay {
  position: absolute;
  inset: 0;
  background: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
}
.page-skeleton { width: 80%; max-width: 600px; height: 200px; }
.loading-text { display: flex; align-items: center; }
</style>
```

---

### 9. Accessibility (WCAG 2.1 AA)

Audit all existing toolbar and panel components and add:

- `role="toolbar"` on main toolbar div
- `aria-label` on all icon-only buttons (e.g. `aria-label="Zoom in"`)
- `aria-current="page"` on active thumbnail
- `role="list"` + `role="listitem"` on search results
- `tabindex` ordering: toolbar → page view → sidebar
- Focus visible outline (`:focus-visible` CSS, not removed by global resets)
- Keyboard nav: `←`/`→` to change pages, `Ctrl+F` to open search, `Escape` to close panels

Update `src/layouts/MainLayout.vue` and `src/pages/IndexPage.vue` to wire the above.

---

## Verification

```bash
cd web-editor

# Type check
npx vue-tsc --noEmit

# Dev server — manually test each new component
npm run dev

# Check:
# 1. Ctrl+F opens search, type query, results appear, click jumps to page
# 2. Thumbnail sidebar toggles, clicking thumbnail scrolls to page
# 3. Ctrl+= zooms in, Ctrl+- zooms out, Ctrl+0 resets
# 4. On mobile (Chrome DevTools emulation), pinch-zoom changes scale
# 5. Loading overlay appears while PDF parses, disappears after
# 6. Tab bar: open two PDFs, switch between them, close one
# 7. Screen reader (NVDA/VoiceOver): toolbar buttons announce labels
```
