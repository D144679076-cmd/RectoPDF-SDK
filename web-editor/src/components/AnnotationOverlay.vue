<template>
  <svg
    ref="overlayRef"
    :width="props.canvasWidth  > 0 ? props.canvasWidth  : undefined"
    :height="props.canvasHeight > 0 ? props.canvasHeight : undefined"
    class="annotation-overlay"
    :class="overlayClass"
    @mousedown="onOverlayMouseDown"
    @mousemove="onMouseMove"
    @mouseup="onMouseUp"
    @click="onOverlayClick"
    @dblclick.stop
    @mousedown.stop
  >
    <!-- Search result highlights — all matches; focused one in a darker tone -->
    <rect
      v-for="(m, i) in searchHighlights.all"
      :key="'sh-' + i"
      :x="m.svgRect.x" :y="m.svgRect.y"
      :width="m.svgRect.w" :height="m.svgRect.h"
      :fill="m.active ? 'rgba(230,130,0,0.55)' : 'rgba(255,235,59,0.45)'"
      :stroke="m.active ? '#C25E00' : 'none'"
      stroke-width="1.5"
      :class="m.active ? 'search-match-pulse' : ''"
      pointer-events="none"
    />

    <!-- Existing PDF annotations rendered as SVG shapes -->
    <g v-for="(annot, ai) in svgAnnotations" :key="ai">
      <rect
        v-if="annot.subtype === 'Highlight'"
        v-for="(r, ri) in annot.rects"
        :key="ri"
        data-testid="annotation-highlight"
        :x="r.x" :y="r.y" :width="r.w" :height="r.h"
        :fill="annot.fill"
        stroke="none"
        pointer-events="none"
      />
      <line
        v-if="annot.subtype === 'Underline'"
        v-for="(r, ri) in annot.rects"
        :key="ri"
        :x1="r.x" :y1="r.y + r.h"
        :x2="r.x + r.w" :y2="r.y + r.h"
        :stroke="annot.stroke"
        stroke-width="1.5"
        pointer-events="none"
      />
      <line
        v-if="annot.subtype === 'StrikeOut'"
        v-for="(r, ri) in annot.rects"
        :key="ri"
        :x1="r.x" :y1="r.y + r.h * 0.5"
        :x2="r.x + r.w" :y2="r.y + r.h * 0.5"
        :stroke="annot.stroke"
        stroke-width="1.5"
        pointer-events="none"
      />
      <rect
        v-if="annot.subtype === 'Redact'"
        v-for="(r, ri) in annot.rects"
        :key="ri"
        :x="r.x" :y="r.y" :width="r.w" :height="r.h"
        :fill="annot.fill"
        stroke="none"
        pointer-events="none"
      />
      <rect
        v-if="annot.subtype === 'Link'"
        v-for="(r, ri) in annot.rects"
        :key="ri"
        :x="r.x" :y="r.y" :width="r.w" :height="r.h"
        fill="rgba(0,100,255,0.08)"
        stroke="rgba(0,100,255,0.6)"
        stroke-width="1"
        stroke-dasharray="4 3"
        pointer-events="none"
      />
      <rect
        v-if="annot.subtype === 'FreeText' || annot.subtype === 'Text'"
        v-for="(r, ri) in annot.rects"
        :key="ri"
        :x="r.x" :y="r.y" :width="r.w" :height="r.h"
        fill="rgba(255,255,180,0.4)"
        stroke="rgba(200,180,0,0.7)"
        stroke-width="1"
        pointer-events="none"
      />
    </g>

    <!-- Edit-text mode: clickable text block hit targets -->
    <template v-if="store.tool === 'edit-text' && textBlocks.length > 0">
      <rect
        v-for="(block, i) in textBlocks"
        :key="'blk-' + i"
        :x="block.svgX" :y="isEditingBlock(block) ? editBoxTop : block.svgY"
        :width="isEditingBlock(block) ? editBoxW : block.svgW"
        :height="isEditingBlock(block) ? editBoxH : block.svgH"
        fill="none"
        :stroke="selectedBlock === block ? '#0078d4' : '#999'"
        :stroke-width="selectedBlock === block ? 1.5 : 1"
        stroke-dasharray="4 3"
        pointer-events="all"
        style="cursor: text"
        @mousedown.stop="onBlockMouseDown(block, $event)"
        @click.stop="onBlockClick(block, $event)"
        @dblclick.stop="onBlockDblClick(block, $event)"
      />
    </template>

    <!-- Selection handles on selected block -->
    <template v-if="selectedBlock && store.tool === 'edit-text' && store.currentPage === props.pageIndex">
      <!-- Connecting line from top edge to rotation handle -->
      <line
        :x1="selectedBlock.svgX + selBoxW / 2"
        :y1="selectedBlock.svgY - 12"
        :x2="selectedBlock.svgX + selBoxW / 2"
        :y2="selectedBlock.svgY"
        stroke="#0078d4" stroke-width="1" pointer-events="none"
      />
      <!-- Rotation handle -->
      <circle
        :cx="selectedBlock.svgX + selBoxW / 2"
        :cy="selectedBlock.svgY - 16"
        r="5"
        fill="white" stroke="#0078d4" stroke-width="1.5"
        style="cursor: grab" pointer-events="all"
      />
      <!-- 8 resize handles -->
      <rect
        v-for="h in selectionHandles"
        :key="h.id"
        :x="h.x - 4" :y="h.y - 4"
        width="8" height="8"
        fill="white" stroke="#0078d4" stroke-width="1.5"
        :style="`cursor: ${h.cursor}`"
        pointer-events="all"
      />
    </template>

    <!-- Live drag preview: rect for area tools -->
    <rect
      v-if="drag.active && isRectTool()"
      :x="previewRect.x"
      :y="previewRect.y"
      :width="previewRect.w"
      :height="previewRect.h"
      fill="rgba(255, 215, 0, 0.25)"
      stroke="#FFB300"
      stroke-width="1.5"
      stroke-dasharray="4 3"
    />
    <!-- Live drag preview: line for line-shape tool -->
    <line
      v-if="drag.active && isLineTool()"
      :x1="drag.startX" :y1="drag.startY"
      :x2="drag.currentX" :y2="drag.currentY"
      stroke="#FFB300"
      stroke-width="2"
      stroke-dasharray="4 3"
    />
  </svg>

  <!-- Hidden input captures keyboard + IME while a block is selected or active -->
  <input
    v-if="(editingBlock || !!selectedBlock) && store.currentPage === props.pageIndex"
    ref="hiddenInputRef"
    type="text"
    autocomplete="off"
    autocorrect="off"
    spellcheck="false"
    style="position:absolute;opacity:0;pointer-events:none;width:1px;height:1px;top:0;left:0"
    @keydown="onEditorKeydown"
    @compositionend="onEditorCompositionEnd"
    @input="onEditorInput"
  />
</template>

<script setup lang="ts">
import { ref, computed, inject, nextTick, toRef, watch, onUnmounted } from 'vue'
import { usePdfStore } from 'src/stores/usePdfStore'
import { useAnnotations } from 'src/composables/useAnnotations'
import type { EditFrameData, EditBlockData } from 'src/types/pdf'

const props = defineProps<{
  pageIndex: number
  canvasWidth: number
  canvasHeight: number
}>()

const store = usePdfStore()
const overlayRef = ref<SVGSVGElement | null>(null)

const canvasHRef = toRef(props, 'canvasHeight')
const { drag, onMouseDown, onMouseMove, onMouseUp, isRectTool, isLineTool } = useAnnotations(overlayRef, canvasHRef)

// ── Overlay class ─────────────────────────────────────────────────────────────

const overlayClass = computed(() => {
  if (store.tool === 'select') return 'tool-select'
  if (store.tool === 'pan') return 'tool-pan'
  if (store.tool === 'text') return 'tool-text'
  if (store.tool === 'edit-text') return 'tool-edit-text'
  if (store.tool === 'image') return 'tool-image'
  return 'tool-active'
})

// ── Mouse down: claim this page as current before annotation ──────────────────

function onOverlayMouseDown(e: MouseEvent) {
  // While the text editor is open, prevent mousedown on the SVG from blurring
  // the contenteditable div (which would commit and close the editor).
  if (editingBlock.value) {
    e.preventDefault()
    return
  }
  if (store.tool !== 'select' && store.tool !== 'pan') {
    store.currentPage = props.pageIndex
  }
  onMouseDown(e)
}

// ── Drag preview ──────────────────────────────────────────────────────────────

const previewRect = computed(() => {
  const { startX, startY, currentX, currentY } = drag.value
  return {
    x: Math.min(startX, currentX),
    y: Math.min(startY, currentY),
    w: Math.abs(currentX - startX),
    h: Math.abs(currentY - startY),
  }
})

// ── Frame group (display payload for one Rust block) ───────────────────────────
//
// Built directly from a Rust `EditBlockData` (see `textBlocks`); the `frames`
// array is just the member `EditFrameData`s carried along for the Canvas2D
// fallback's colour. Grouping itself now happens in Rust, so the old JS
// `groupFrames`/`buildGroup` heuristics were removed.

interface FrameGroup {
  frames: EditFrameData[]
  text: string
  x: number; y: number
  font_size: number; font_name: string
  color: [number, number, number]; alpha: number
  width: number
}

// ── Text block types ──────────────────────────────────────────────────────────

interface TextBlock {
  /** Rust engine block id — the single source of truth for open/render/commit. */
  rustId: number
  /** Type0/CID font: preview typed text via Canvas2D (no pixel-exact WASM yet). */
  composite: boolean
  group: FrameGroup
  svgX: number; svgY: number; svgW: number; svgH: number
}

// ── Text blocks from the Rust engine (single grouping source) ──────────────────
//
// Both the clickable hit-rects and the live editor are derived from the SAME
// Rust blocks (`text_edit_enter`), so the on-screen block, the engine session and
// the renderer all agree on which frames belong together. Previously the overlay
// re-grouped frames itself and then tried to match its groups back to the Rust
// blocks by frame id — when the two groupings disagreed it matched the wrong
// block and rendered the wrong text.

// Rust blocks for this page, loaded while the edit-text tool is active.
const rustBlocks = ref<EditBlockData[]>([])

async function loadRustBlocks(): Promise<void> {
  // Editing is scoped to the CURRENT page only (ONLYOFFICE-style): just that page
  // builds its block model. Off-current pages show their rendered content but no
  // editable boxes — so enabling edit mode / scrolling no longer rebuilds the
  // model for every rendered page (and the single shared WASM model never thrashes).
  const isCurrent = props.pageIndex === store.currentPage
  if (store.tool === 'edit-text' && props.canvasHeight > 0 && isCurrent) {
    if (rustBlocks.value.length === 0) {
      rustBlocks.value = await store.enterTextEdit(props.pageIndex)
    }
  } else {
    rustBlocks.value = []
  }
}

/**
 * Re-enter the Rust edit model for THIS page, ensuring `text_edit_blocks`
 * in the WASM editor is up to date for this page. Other pages' overlays may
 * have overwritten the shared WASM state via their own `text_edit_enter` calls;
 * call this right before opening a block so we always act on the right model.
 */
async function reenterForPage(): Promise<void> {
  const blocks = await store.enterTextEdit(props.pageIndex)
  console.warn('[edit-text] reenterForPage page:', props.pageIndex,
    '→ blocks:', blocks.map(b => `${b.id}:${JSON.stringify(b.text)}`).join(', '))
  rustBlocks.value = blocks
}

watch(
  [() => store.tool, () => props.canvasHeight, () => store.currentPage],
  () => { void loadRustBlocks() },
  { immediate: true },
)

// After undo/redo/jumpToHistory the editor is swapped from a snapshot. The
// overlay's rustBlocks must be reloaded so deleted/restored blocks reflect the
// new document state. Also cancel any open edit session — the old Rust session
// is invalid after the editor swap.
watch(
  () => store.historyEpoch,
  () => {
    if (editingBlock.value) cancelBlockEdit()
    rustBlocks.value = []
    void loadRustBlocks()
  },
)

const textBlocks = computed<TextBlock[]>(() => {
  const canvasH = props.canvasHeight
  const scale   = store.scale
  if (canvasH === 0) return []

  // Per-frame data (color/font) keyed by frame id == array index, for the
  // Canvas2D fallback only; the real-renderer path doesn't need it.
  const pageFrames = store.editFrames.get(props.pageIndex) ?? []

  return rustBlocks.value
    .filter(rb => rb.text.trim().length > 0)
    .map(rb => {
      const members = rb.frame_ids
        .map(id => pageFrames[id])
        .filter((f): f is EditFrameData => !!f)
      const first = members[0]
      const ascent  = (first?.ascent  ?? 0) > 0 ? first!.ascent  : rb.font_size * 0.8
      const descent = (first?.descent ?? 0) > 0 ? first!.descent : rb.font_size * 0.2
      const group: FrameGroup = {
        frames:    members,
        text:      rb.text,
        x:         rb.x,
        y:         rb.y,
        font_size: rb.font_size,
        font_name: rb.font_name,
        color:     (first?.color as [number, number, number]) ?? [0, 0, 0],
        alpha:     first?.alpha ?? 1,
        width:     rb.width,
      }
      const r = pdfRectToSvg(rb.x, rb.y - descent, rb.x + rb.width, rb.y + ascent, canvasH, scale)
      const rawH = Math.max(r.h, 8)
      const maxH = Math.ceil(rb.font_size * scale)
      // Guard every dimension: a non-finite value yields `width="NaN"` on the
      // <rect>, which Vue/SVG rejects and floods the console.
      const safe = (v: number, fallback: number) => (Number.isFinite(v) ? v : fallback)
      return {
        rustId: rb.id,
        composite: rb.composite ?? false,
        group,
        svgX: safe(r.x, 0), svgY: safe(r.y, 0),
        svgW: Math.max(safe(r.w, 4), 4),
        svgH: Math.max(Math.min(safe(rawH, 8), safe(maxH, 8)), 1),
      }
    })
})

// ── Block selection + editing ─────────────────────────────────────────────────

const editorCanvasRef = inject<ReturnType<typeof ref<HTMLCanvasElement | null>>>('editorCanvas')

// Selection is keyed by the STABLE Rust block id, not by object identity:
// `textBlocks` rebuilds fresh objects whenever `rustBlocks` is reassigned (e.g.
// `reenterForPage` on open), so a stored object ref would go stale and break
// every `selectedBlock === block` check (→ isEditingBlock false, dead drag).
// Deriving the block from the live `textBlocks` array keeps reference equality
// with the v-for items intact.
const selectedRustId = ref<number | null>(null)
const selectedBlock = computed<TextBlock | null>(() =>
  selectedRustId.value === null
    ? null
    : (textBlocks.value.find(b => b.rustId === selectedRustId.value) ?? null),
)
const editingBlock   = ref(false)
// `editorText` mirrors the Rust edit engine's buffer. The engine is the source
// of truth for text + caret + selection; this mirror feeds the existing render
// path (drawEditBlock) and the commit call.
const editorText     = ref('')
const hiddenInputRef = ref<HTMLInputElement | null>(null)
// Caret x-offset from the block origin, in PDF points (from the engine).
const caretXPts      = ref(0)
// Active selection x-bounds from the block origin, PDF points, or null.
const selXPts        = ref<[number, number] | null>(null)
// Live advance width of the edited text (PDF points, scale_x applied), from the
// engine. Drives the block box/handles so they track the text as it's typed.
const liveWidthPts   = ref(0)
// Live ascent/descent above/below the baseline (PDF points), from the engine,
// sized from the largest run font. Drive the box/cover/caret HEIGHT so larger
// fonts and underlines are fully shown and don't overlap surrounding content.
const liveAscentPts  = ref(0)
const liveDescentPts = ref(0)
// Whether the Rust engine is available and loaded for this page.
const engineReady    = ref(false)
// Id of the Rust block currently open (for the real-renderer preview), or null.
const activeRustBlockId = ref<number | null>(null)

/** True when `block` is the one currently open for caret editing. */
function isEditingBlock(block: TextBlock): boolean {
  return editingBlock.value && selectedBlock.value === block
}
/** Live editor-box width in SVG px (engine text width × scale), min 4px. */
const editBoxW = computed(() => Math.max(liveWidthPts.value * store.scale, 4))
/** Width of the selected block in SVG px: live while editing, else its static box. */
const selBoxW = computed(() =>
  editingBlock.value ? editBoxW.value : (selectedBlock.value?.svgW ?? 0),
)
/** Live editor-box height in SVG px (engine ascent+descent × scale). Falls back to
 *  the block's static height before the first sync. */
const editBoxH = computed(() => {
  const b = selectedBlock.value
  if (!b) return 0
  const h = (liveAscentPts.value + liveDescentPts.value) * store.scale
  return editingBlock.value && h > 0 ? h : b.svgH
})
/** Live editor-box TOP in SVG px: baseline (from PDF y) minus the live ascent, so
 *  the box grows upward for larger fonts. Falls back to the block's static top. */
const editBoxTop = computed(() => {
  const b = selectedBlock.value
  if (!b) return 0
  if (!editingBlock.value || liveAscentPts.value <= 0) return b.svgY
  const baselineSvg = props.canvasHeight - b.group.y * store.scale
  return baselineSvg - liveAscentPts.value * store.scale
})

// ── Glyph-layer cache ──────────────────────────────────────────────────────
// The WASM page-render is expensive, so we rasterise the edited text only when
// it actually changes and cache the resulting bitmap. Caret blink and selection
// then recompose synchronously from this cache (no WASM call), which removes the
// per-blink/per-keystroke lag and stops the caret from vanishing during the old
// async redraw race.
let glyphBitmap: ImageBitmap | null = null
let glyphBlitX = 0          // device-px left where the bitmap is blitted
let glyphBlitY = 0          // device-px top
let glyphCoverW = 0         // device-px width of the last rendered glyph bitmap
let glyphClearW = 0         // device-px widest cover drawn since open (for erase)
let glyphClearMinY = Infinity   // device-px min canvas-y of any bitmap ever blitted
let glyphClearMaxY = -Infinity  // device-px max canvas-y (bottom) of any bitmap ever blitted
let glyphKey = ''           // cache key: blockId|text|scale|dpr|formatTick — re-render on change
let glyphRenderSeq = 0      // guards against a stale async render overwriting newer

// Coalesced, single-flight glyph render. Keystrokes update the caret instantly
// (composeBlock) and request a glyph re-raster; at most one WASM render runs at a
// time, and we re-render once more on completion if the text changed meanwhile —
// so fast typing/key-repeat can't stack blocking renders, and the glyphs always
// converge to the latest text.
let glyphRaf: number | null = null
let glyphRenderActive = false
let glyphRenderDirty = false

function scheduleGlyphRender(): void {
  glyphRenderDirty = true
  if (glyphRaf !== null || glyphRenderActive) return
  glyphRaf = requestAnimationFrame(() => {
    glyphRaf = null
    void runGlyphRender()
  })
}

async function runGlyphRender(): Promise<void> {
  const block = selectedBlock.value
  if (!block) return
  glyphRenderActive = true
  glyphRenderDirty = false
  try {
    await ensureGlyphLayer(block)
  } finally {
    glyphRenderActive = false
    if (glyphRenderDirty) scheduleGlyphRender()
  }
}

function cancelScheduledGlyphRender(): void {
  if (glyphRaf !== null) { cancelAnimationFrame(glyphRaf); glyphRaf = null }
  glyphRenderDirty = false
}

/** Open the Rust engine for `block` by its Rust id — no matching needed. */
function openEngineForBlock(block: TextBlock): boolean {
  const ok = store.openTextBlock(block.rustId)
  console.warn('[edit-text] openEngineForBlock rustId:', block.rustId, '→ ok:', ok)
  activeRustBlockId.value = ok ? block.rustId : null
  return ok
}

/** Pull the latest caret/selection/text from the Rust engine into local refs. */
function syncEngineState(): void {
  const st = store.textEditGetState()
  if (!st) {
    store.textEditActiveStyle = null
    store.textEditBlockFontName = ''
    liveAscentPts.value = 0
    liveDescentPts.value = 0
    return
  }
  editorText.value = st.text
  caretXPts.value  = st.caret_x
  liveWidthPts.value = st.width
  liveAscentPts.value  = st.ascent ?? 0
  liveDescentPts.value = st.descent ?? 0
  selXPts.value =
    st.sel_start_x !== null && st.sel_end_x !== null
      ? [st.sel_start_x, st.sel_end_x]
      : null
  // Publish the selection's resolved style so the formatting panel reflects it.
  store.textEditActiveStyle = st.style ?? null
  // Publish the block's own font name so the picker shows it when no override.
  store.textEditBlockFontName = st.block_font_name ?? ''
}

/** After any engine mutation: re-sync, keep the caret visible, recompose now
 *  (instant, from cache) and refresh the glyph layer if the text changed. */
function afterEngineEdit(block: TextBlock): void {
  syncEngineState()
  cursorVisible = true        // show caret immediately after an action
  composeBlock(block)         // instant feedback (caret + selection) from cache
  scheduleGlyphRender()       // coalesced, single-flight WASM re-raster
}

const selectionHandles = computed(() => {
  const b = selectedBlock.value
  if (!b) return []
  const { svgX: x, svgY: y, svgH: h } = b
  const w = selBoxW.value
  return [
    { id: 'tl', x: x,     y: y,     cursor: 'nwse-resize' },
    { id: 'tc', x: x+w/2, y: y,     cursor: 'ns-resize'   },
    { id: 'tr', x: x+w,   y: y,     cursor: 'nesw-resize' },
    { id: 'ml', x: x,     y: y+h/2, cursor: 'ew-resize'   },
    { id: 'mr', x: x+w,   y: y+h/2, cursor: 'ew-resize'   },
    { id: 'bl', x: x,     y: y+h,   cursor: 'nesw-resize' },
    { id: 'bc', x: x+w/2, y: y+h,   cursor: 'ns-resize'   },
    { id: 'br', x: x+w,   y: y+h,   cursor: 'nwse-resize' },
  ]
})
let cursorVisible    = true
let cursorTimer: ReturnType<typeof setInterval> | null = null
// Baseline textEditFormatTick captured when a block is opened — a delta means
// the user applied a formatting op (bold/italic/color/…) during this session.
let formatTickAtOpen = 0

function getEditorCtx(): CanvasRenderingContext2D | null {
  const c = editorCanvasRef?.value
  return c ? c.getContext('2d') : null
}


/**
 * Re-render the edited text to a cached bitmap via WASM, but only when the text
 * (or scale/dpr/block) actually changed. Cheap no-op otherwise. After it
 * resolves it triggers one synchronous recompose so the new glyphs appear.
 *
 * The bitmap comes from the real PDF renderer (pixel-identical to the saved PDF),
 * or a Canvas2D fallback in `composeBlock` when WASM has no bitmap. The editor
 * canvas backing store is dpr-scaled, so all coordinates here are device px.
 */
async function ensureGlyphLayer(block: TextBlock): Promise<void> {
  if (!engineReady.value || activeRustBlockId.value === null) {
    glyphBitmap?.close?.()
    glyphBitmap = null
    glyphKey = ''
    return
  }
  // Both simple AND composite/CID blocks render through WASM: the Rust side
  // re-encodes the typed text into the embedded font's own codes (reverse
  // Encoding for simple, inverted ToUnicode for CID), so the preview uses the
  // correct embedded face. When a typed glyph isn't in the font, Rust keeps the
  // original render; the Canvas2D path in composeBlock remains only a last-resort
  // fallback (e.g. XObject-sourced blocks with no bitmap).
  const dpr = window.devicePixelRatio || 1
  // Include the format version: a colour/size/font/align change mutates the run
  // styles but NOT `editorText`, so without it the cache would hit and the
  // re-raster (which renders the new styles) would be skipped.
  const key = `${activeRustBlockId.value}|${editorText.value}|${store.scale}|${dpr}|${store.textEditFormatTick}`
  if (key === glyphKey && glyphBitmap) return // cache hit — nothing to do

  const seq = ++glyphRenderSeq
  const res = store.renderEditBlock(activeRustBlockId.value, store.scale * dpr)
  if (!res) { glyphBitmap = null; return }
  try {
    const bytes = res.rgba_bytes()
    const rw = res.width, rh = res.height
    const rx = res.x, ry = res.y
    res.free()
    if (rw <= 0 || rh <= 0) { glyphBitmap = null; return }
    const bmp = await createImageBitmap(new ImageData(new Uint8ClampedArray(bytes), rw, rh))
    if (seq !== glyphRenderSeq) { bmp.close?.(); return } // superseded
    glyphBitmap?.close?.()
    glyphBitmap = bmp
    glyphBlitX = rx
    glyphBlitY = ry
    // Width of the actual rendered glyphs — no static-svgW floor, so the cover
    // shrinks when text is deleted (it used to be pinned to the original width).
    glyphCoverW = rw
    glyphClearMinY = Math.min(glyphClearMinY, ry)
    glyphClearMaxY = Math.max(glyphClearMaxY, ry + rh)
    glyphKey = key
    composeBlock(block) // paint the freshly cached glyphs
  } catch (e) {
    console.error('[edit-text] renderEditBlock failed:', e)
    glyphBitmap = null
  }
}

/**
 * Synchronous frame composer: white-cover, selection, cached glyph bitmap, caret.
 * No WASM, no async — safe to call every blink tick and on every keystroke.
 */
function composeBlock(block: TextBlock): void {
  const ctx = getEditorCtx()
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1
  const bx = block.svgX * dpr
  // Live vertical extent (device px): grows with the largest run font + underline
  // so the cover/box fit taller text. Falls back to the block's static box.
  const liveTopSvg = isEditingBlock(block) ? editBoxTop.value : block.svgY
  const liveHSvg   = Math.max(isEditingBlock(block) ? editBoxH.value : block.svgH, block.svgH)
  const by = liveTopSvg * dpr
  const coverH = liveHSvg * dpr

  // Editor preview is the WASM bitmap only (pixel-identical to the saved PDF,
  // correct embedded font for both simple and CID via Rust re-encoding). No
  // Canvas2D text path — it produced a wrong-font ghost overlapping the bitmap.
  //
  // The white cover MUST hide the original on-page text: the preview bitmap is
  // transparent between glyphs, so if the cover is narrower than the original
  // block the old glyphs bleed through ("shit behind"). So the cover is at least
  // the original block width, and also extends to fit any longer edited text
  // (live width) and the rendered bitmap. The *dashed box* (editBoxW) is what
  // hugs the new text; the cover only needs to be white and wide enough to hide.
  const livePx = liveWidthPts.value * store.scale * dpr
  const coverW = Math.max((block.svgW + 8) * dpr, livePx, glyphCoverW) + 6 * dpr
  glyphClearW = Math.max(glyphClearW, coverW)
  const clearTop    = Math.min(by - 4 * dpr, isFinite(glyphClearMinY) ? glyphClearMinY - 4 : by - 4 * dpr)
  const clearBottom = Math.max(by + coverH + 4 * dpr, isFinite(glyphClearMaxY) ? glyphClearMaxY + 4 : by + coverH + 4 * dpr)
  ctx.clearRect(bx - 4 * dpr, clearTop, glyphClearW + 12 * dpr, clearBottom - clearTop)
  // Fill white over the FULL cleared vertical range so a larger font or an
  // underline below the baseline can't let the original page text show through.
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(bx - dpr, clearTop, coverW, clearBottom - clearTop)

  if (glyphBitmap) {
    ctx.drawImage(glyphBitmap, glyphBlitX, glyphBlitY)
  }
  // When there's no bitmap yet (first frame, or a glyph not in the font) the
  // block stays white-covered until ensureGlyphLayer's WASM render resolves.

  // Selection is painted ON TOP of the glyph bitmap: the WASM render tile is an
  // OPAQUE white pixmap (PixmapBuffer fills Color::WHITE), so drawing the band
  // before the tile would be completely covered. A translucent fill over the
  // text keeps the glyphs readable while showing the highlight.
  drawSelection(block)

  if (cursorVisible) drawCaret(block)
}

function drawCaret(block: TextBlock): void {
  const ctx = getEditorCtx()
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1
  // caretXPts is page-space points from the block origin (Rust applied scale_x).
  const cx = engineReady.value
    ? (block.svgX + caretXPts.value * store.scale) * dpr
    : (block.svgX + block.svgW) * dpr
  // Caret spans the live line height so it grows with a larger font.
  const top = (isEditingBlock(block) ? editBoxTop.value : block.svgY) * dpr + 1
  const h   = Math.max(isEditingBlock(block) ? editBoxH.value : block.svgH, block.svgH) * dpr - 2
  ctx.fillStyle = '#000'
  ctx.fillRect(cx, top, Math.max(1, dpr), Math.max(2, h))
}

/** Paint the translucent selection highlight, in device px. `sel` x-bounds are
 *  page-space points from the block origin (Rust already applied scale_x). */
function drawSelection(block: TextBlock) {
  const sel = selXPts.value
  if (!sel) return
  const ctx = getEditorCtx()
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1
  const x0 = (block.svgX + sel[0] * store.scale) * dpr
  const x1 = (block.svgX + sel[1] * store.scale) * dpr
  // Highlight band spans the live line height (grows with a larger font).
  const top = (isEditingBlock(block) ? editBoxTop.value : block.svgY) * dpr
  const h   = Math.max(isEditingBlock(block) ? editBoxH.value : block.svgH, block.svgH) * dpr
  ctx.fillStyle = 'rgba(0,120,255,0.30)'
  ctx.fillRect(x0, top, Math.max(1, x1 - x0), h)
}

function startCursorBlink(block: TextBlock) {
  stopCursorBlink()
  cursorVisible = true
  cursorTimer = setInterval(() => {
    if (!editingBlock.value) return
    // Cheap, synchronous: just toggle the caret and recompose from the cache.
    cursorVisible = !cursorVisible
    composeBlock(block)
  }, 530)
}

function stopCursorBlink() {
  if (cursorTimer !== null) { clearInterval(cursorTimer); cursorTimer = null }
}

async function openEditor(block: TextBlock, opts?: { skipGlyph?: boolean }) {
  editingBlock.value = true
  formatTickAtOpen = store.textEditFormatTick  // baseline: detect formatting changes
  // Become the single active editor across all pages; opening/clicking another
  // block elsewhere will commit us first.
  store.registerActiveEdit(commitBlockEdit)
  // A new block owns the editor canvas now — drop any deferred preview clear
  // left over from the previous block's commit.
  dropPendingPreviewClear()
  // Reset glyph cache and paint a white cover immediately — before any WASM
  // call — so text disappears the instant the block is opened (e.g. on delete).
  glyphBitmap?.close?.()
  glyphBitmap = null
  glyphKey = ''
  glyphCoverW = 0
  glyphClearW = 0
  glyphClearMinY = Infinity
  glyphClearMaxY = -Infinity
  cursorVisible = false   // caret position unknown until syncEngineState
  composeBlock(block)     // instant white cover
  // Always re-enter for this page so WASM text_edit_blocks matches this page,
  // not whatever another page's overlay last set.
  await reenterForPage()
  engineReady.value = openEngineForBlock(block)
  if (engineReady.value) {
    syncEngineState()           // seeds editorText, caretXPts, selXPts
  } else {
    // No engine match (e.g. CID page Phase 1): fall back to whole-string edit.
    editorText.value = block.group.text
    caretXPts.value  = block.svgW / store.scale
    liveWidthPts.value = block.svgW / store.scale
    selXPts.value    = null
  }
  cursorVisible = true
  if (!opts?.skipGlyph) {
    await ensureGlyphLayer(block)
    await nextTick()
    hiddenInputRef.value?.focus()
    startCursorBlink(block)
  }
}

async function onBlockClick(block: TextBlock, e?: MouseEvent) {
  // Exit any block being edited on another page first.
  await store.commitOtherActiveEdit(commitBlockEdit)
  // Clicking inside the block you're already editing → reposition the caret.
  if (editingBlock.value && selectedBlock.value === block) {
    // A just-finished drag-select already set the selection; don't collapse it.
    if (suppressNextClick) { suppressNextClick = false; return }
    if (e) placeCaretFromEvent(block, e)
    return
  }
  // Editing a *different* block → exit (commit + close) the old one, then open
  // the clicked one for editing. Opening replaces the old block's preview, so it
  // never lingers on screen.
  if (editingBlock.value && selectedBlock.value !== block) {
    await commitBlockEdit()
    selectedRustId.value = block.rustId
    await openEditor(block)
    return
  }
  if (selectedBlock.value === block && !editingBlock.value) {
    await openEditor(block)
  } else if (!editingBlock.value) {
    selectedRustId.value = block.rustId
    // Focus the hidden input so keyboard (Backspace/Delete) can act on the selection.
    await nextTick()
    hiddenInputRef.value?.focus()
  }
}

async function onBlockDblClick(block: TextBlock, e?: MouseEvent) {
  // Exit any block being edited on another page first.
  await store.commitOtherActiveEdit(commitBlockEdit)
  if (editingBlock.value && selectedBlock.value !== block) {
    await commitBlockEdit()
  }
  // Ensure this block is open for editing (re-open unless it's already fully
  // ready — the racing click handler may have started it but not finished).
  if (!(editingBlock.value && selectedBlock.value === block && engineReady.value)) {
    selectedRustId.value = block.rustId
    await openEditor(block)
  }
  // Double-click selects the word under the cursor.
  if (engineReady.value && e) {
    const xPts = blockLocalXPts(block, e.clientX)
    if (xPts !== null) {
      store.textEditSelectWord(xPts)
      updateSelectionOnly(block)
    }
  }
}

async function deleteSelectedBlock(block: TextBlock) {
  console.warn('[edit-text] deleteSelectedBlock rustId:', block.rustId, 'text:', JSON.stringify(block.group.text))
  await openEditor(block, { skipGlyph: true })
  console.warn('[edit-text] after openEditor — engineReady:', engineReady.value, 'editingBlock:', editingBlock.value)
  if (!engineReady.value) {
    console.warn('[edit-text] deleteSelectedBlock: engineReady=false → cancel (block not found in WASM model?)')
    cancelBlockEdit()
    return
  }
  store.textEditDeleteAll()
  editorText.value = ''   // sync Vue ref so no-op guard in commitBlockEdit doesn't fire
  console.warn('[edit-text] deleteSelectedBlock: calling commitBlockEdit with editorText=""')
  await commitBlockEdit()
}

function onEditorKeydown(e: KeyboardEvent) {
  const block = selectedBlock.value
  if (!block) return

  // Commit / cancel are engine-independent.
  if (e.key === 'Enter')  { e.preventDefault(); void commitBlockEdit(); return }
  if (e.key === 'Escape') { e.preventDefault(); cancelBlockEdit(); return }

  // Selected but not in edit mode: Backspace/Delete removes the block's text.
  if (!editingBlock.value) {
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault()
      void deleteSelectedBlock(block)
    }
    return
  }

  if (e.ctrlKey || e.metaKey) {
    switch (e.key.toLowerCase()) {
      // Select all (selection-only — text unchanged, no glyph re-raster)
      case 'a':
        e.preventDefault()
        if (engineReady.value) { store.textEditSelectAll(); updateSelectionOnly(block) }
        return

      // Copy selected text to system clipboard
      case 'c': {
        e.preventDefault()
        const state = store.textEditGetState()
        if (state && state.sel_start !== null && state.sel_end !== null) {
          const lo = Math.min(state.sel_start, state.sel_end)
          const hi = Math.max(state.sel_start, state.sel_end)
          navigator.clipboard.writeText(state.text.slice(lo, hi)).catch(() => {/* ignore */})
        }
        return
      }

      // Cut selected text
      case 'x': {
        e.preventDefault()
        const state = store.textEditGetState()
        if (state && state.sel_start !== null && state.sel_end !== null) {
          const lo = Math.min(state.sel_start, state.sel_end)
          const hi = Math.max(state.sel_start, state.sel_end)
          navigator.clipboard.writeText(state.text.slice(lo, hi)).catch(() => {/* ignore */})
          if (engineReady.value) { store.textEditBackspace(); afterEngineEdit(block) }
        }
        return
      }

      // Paste text from system clipboard
      case 'v':
        e.preventDefault()
        navigator.clipboard.readText().then(text => {
          if (!text) return
          const b = selectedBlock.value
          if (!b) return
          if (engineReady.value) store.textEditInsert(text)
          else editorText.value += text
          afterEngineEdit(b)
        }).catch(() => {/* clipboard permission denied */})
        return
    }
  }

  // Delete entire block text atomically (Ctrl+Shift+Delete).
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Delete') {
    e.preventDefault()
    if (engineReady.value) { store.textEditDeleteAll(); afterEngineEdit(block) }
    return
  }

  // Caret movement + deletion route through the Rust engine. Caret/selection
  // moves don't change text → light recompose; deletions re-raster the glyphs.
  switch (e.key) {
    case 'Backspace':
      e.preventDefault()
      if (engineReady.value) store.textEditBackspace()
      else editorText.value = editorText.value.slice(0, -1)
      afterEngineEdit(block); return
    case 'Delete':
      e.preventDefault()
      if (engineReady.value) { store.textEditDeleteForward(); afterEngineEdit(block) }
      return
    case 'ArrowLeft':
      e.preventDefault()
      if (engineReady.value) { store.textEditMove(true, e.shiftKey); updateSelectionOnly(block) }
      return
    case 'ArrowRight':
      e.preventDefault()
      if (engineReady.value) { store.textEditMove(false, e.shiftKey); updateSelectionOnly(block) }
      return
    case 'Home':
      e.preventDefault()
      if (engineReady.value) { store.textEditHome(e.shiftKey); updateSelectionOnly(block) }
      return
    case 'End':
      e.preventDefault()
      if (engineReady.value) { store.textEditEnd(e.shiftKey); updateSelectionOnly(block) }
      return
  }
}

function onEditorCompositionEnd(e: CompositionEvent) {
  const block = selectedBlock.value
  if (!block) return
  const input = hiddenInputRef.value
  const data = e.data ?? ''
  if (input) input.value = ''
  if (!data) return
  if (engineReady.value) store.textEditInsert(data)
  else editorText.value += data
  afterEngineEdit(block)
}

function onEditorInput(e: Event) {
  const block = selectedBlock.value
  if (!block) return
  const input = e.target as HTMLInputElement
  // compositionend handles IME; this handles direct printable chars
  if ((e as InputEvent).isComposing) return
  const ch = input.value
  if (!ch) return
  input.value = ''
  if (engineReady.value) store.textEditInsert(ch)
  else editorText.value += ch
  afterEngineEdit(block)
}

/** Local x (PDF points, from the block origin) for a viewport clientX. */
function blockLocalXPts(block: TextBlock, clientX: number): number | null {
  const svg = overlayRef.value
  if (!svg) return null
  const rect = svg.getBoundingClientRect()
  return ((clientX - rect.left) - block.svgX) / store.scale
}

/** Place the caret inside the open block at the clicked x position. */
function placeCaretFromEvent(block: TextBlock, e: MouseEvent) {
  if (!engineReady.value) return
  const xPts = blockLocalXPts(block, e.clientX)
  if (xPts === null) return
  store.textEditClick(xPts, e.shiftKey)
  updateSelectionOnly(block) // caret/selection move — text unchanged, no re-raster
}

/** Lightweight update for selection/caret-only changes (text unchanged):
 *  re-sync engine state and recompose from the CACHED glyph bitmap. Deliberately
 *  skips `scheduleGlyphRender` (the WASM re-raster) so dragging stays smooth —
 *  the highlight is a cheap canvas `fillRect` in `composeBlock`/`drawSelection`. */
function updateSelectionOnly(block: TextBlock): void {
  syncEngineState()
  cursorVisible = true
  composeBlock(block)
}

// ── Drag-to-select inside the open block ──────────────────────────────────────
// mousedown anchors the caret; mousemove (while held) extends the selection;
// mouseup ends the drag. Window listeners cover drags that leave the block rect.
let dragSelecting = false
let dragMoved = false
let suppressNextClick = false
// Moves are coalesced into one engine update per animation frame: rapid
// mousemoves only stash the latest x; the rAF applies it. Keeps drag at ~60fps.
let dragRafId: number | null = null
let dragLatestClientX = 0

function onBlockMouseDown(block: TextBlock, e: MouseEvent) {
  // Clear any stale suppression from a previous drag that ended off the block
  // (so this gesture's click reaches placeCaretFromEvent normally).
  suppressNextClick = false
  // Only drag-select inside the block already open for editing.
  if (!editingBlock.value || selectedBlock.value !== block || !engineReady.value) return
  e.preventDefault() // keep the hidden input focused; suppress native marquee
  const xPts = blockLocalXPts(block, e.clientX)
  if (xPts === null) return
  store.textEditClick(xPts, e.shiftKey) // anchor caret (extend on shift)
  updateSelectionOnly(block)            // text unchanged — no glyph re-raster
  dragSelecting = true
  dragMoved = false
  window.addEventListener('mousemove', onDragSelectMove)
  window.addEventListener('mouseup', onDragSelectUp)
}

function onDragSelectMove(e: MouseEvent) {
  if (!dragSelecting) return
  dragMoved = true
  dragLatestClientX = e.clientX
  if (dragRafId === null) dragRafId = requestAnimationFrame(processDragFrame)
}

function processDragFrame() {
  dragRafId = null
  const block = selectedBlock.value
  if (!dragSelecting || !block || !engineReady.value) return
  const xPts = blockLocalXPts(block, dragLatestClientX)
  if (xPts === null) return
  store.textEditClick(xPts, true)  // extend selection to the pointer
  updateSelectionOnly(block)       // selection-only — recompose, no re-raster
}

function onDragSelectUp() {
  if (!dragSelecting) return
  dragSelecting = false
  if (dragRafId !== null) { cancelAnimationFrame(dragRafId); dragRafId = null }
  // A drag that moved must not be followed by the click handler collapsing the
  // freshly-made selection back to a caret.
  if (dragMoved) suppressNextClick = true
  window.removeEventListener('mousemove', onDragSelectMove)
  window.removeEventListener('mouseup', onDragSelectUp)
}

async function commitBlockEdit() {
  console.log('[edit-text] commitBlockEdit called — selected:', !!selectedBlock.value,
    'editing:', editingBlock.value, 'engineReady:', engineReady.value)
  if (!selectedBlock.value || !editingBlock.value) {
    console.log('[edit-text] commitBlockEdit early-return: no selected/editing block')
    return
  }
  const block   = selectedBlock.value
  const group   = block.group
  const rustId  = block.rustId
  const newText = editorText.value

  console.log('[edit-text] commit candidate — rustId:', rustId,
    'newText:', JSON.stringify(newText), 'origText:', JSON.stringify(group.text))

  // No-op: nothing changed → just tear down the session/UI, never touch the doc.
  const formattingChanged = store.textEditFormatTick !== formatTickAtOpen
  if (newText === group.text && !formattingChanged) {
    console.log('[edit-text] no-op (text + formatting unchanged) → cancel, no commit')
    cancelBlockEdit()
    return
  }

  // Surgical write-back through the engine: re-encode into the block's font and
  // replace only its show op. `committed:false` means a typed glyph isn't in the
  // embedded font yet (sibling-font / subset embedding are the next tiers).
  // This MUST run while the Rust `active_text_edit` session is still alive —
  // hence we commit *before* cancelBlockEdit() (which nulls that session).
  let committed = false
  let missing = ''
  try {
    console.log('[edit-text] calling store.textEditCommit — rustId:', rustId)
    // Pass THIS overlay's page (the edited page) — when committing on scroll-away
    // `store.currentPage` may already point at the page being scrolled to.
    // Also pass the block's CSS-pixel bounds so commitRenderPage can do a fast
    // white-cover composite when the text is deleted (tile would be 0×0).
    const svgBounds = { x: block.svgX, y: block.svgY, w: block.svgW, h: block.svgH }
    const res = await store.textEditCommit(rustId, props.pageIndex, svgBounds)
    committed = res.committed
    missing = res.missing
    console.log('[edit-text] textEditCommit result — committed:', committed,
      'missing:', JSON.stringify(missing))
  } catch (err) {
    console.error('[edit-text] textEditCommit failed:', err)
  }
  // Session is consumed; safe to tear down. textEditCommit already awaited the
  // single-page refresh on success, so there is no race with the rebuilt model.
  if (committed) {
    // Engine-measured width of the committed text (page-space pts, scale_x applied) —
    // capture before cancelBlockEdit resets it.
    const newWidthPts = liveWidthPts.value
    // Repaint the edited glyphs without caret/selection and keep them on screen;
    // the deferred clear removes them once the fresh page raster lands → no flash.
    cursorVisible = false
    selXPts.value = null
    composeBlock(block)
    cancelBlockEdit(/* keepCanvas */ true)
    holdPreviewUntilRendered()
    // Update just this block's text + width in `rustBlocks` so its clickable hit-box
    // matches the committed text immediately (e.g. a now-shorter title). Done
    // in-place rather than a full WASM re-enter, which can return a stale/incomplete
    // model mid-refresh; the next openEditor re-enter rebuilds the model cleanly.
    const i = rustBlocks.value.findIndex(b => b.id === rustId)
    if (i >= 0) {
      const updated = rustBlocks.value.slice()
      if (newText.trim() === '') {
        updated.splice(i, 1)  // text deleted entirely — remove so no stale dashed border
      } else if (newWidthPts > 0) {
        updated[i] = { ...updated[i], text: newText, width: newWidthPts }
      }
      rustBlocks.value = updated
    }
    return
  }
  cancelBlockEdit()

  if (missing) {
    $q.notify({
      type: 'warning',
      message: `Can't save these characters in this font yet: ${missing}`,
      timeout: 4000,
    })
    // Fallback (a glyph genuinely can't be embedded even by Tier 3): cover-and-redraw
    // in a standard font. Gated on a real `missing` set so the no-op / success paths
    // never trigger the destructive redraw.
    if (newText.trim()) {
      try {
        await store.replaceText(
          group.x, group.y, group.width, group.font_size,
          newText.trim(), group.font_name, group.font_size, group.text,
          props.pageIndex,
        )
      } catch (err) {
        console.error('[edit-text] commitBlockEdit fallback failed:', err)
      }
    }
  } else {
    // committed:false with no missing chars = session/encoding failure
    $q.notify({ type: 'warning', message: 'Edit could not be saved — please try again' })
  }
}

/** Erase the editor (preview) canvas. */
function clearEditorCanvas(): void {
  const ctx = getEditorCtx()
  if (!ctx) return
  const c = editorCanvasRef?.value
  if (c) ctx.clearRect(0, 0, c.width, c.height)
}

// Holds the committed-text preview on screen until the freshly-edited page
// raster lands, so there's no flash of pre-edit content between the two.
let pendingPreviewClear = false
let previewClearFallback: ReturnType<typeof setTimeout> | null = null

/** Keep the painted preview until this page re-renders (the `renderTick` watch
 *  clears it the moment the committed raster lands). The timeout is only a
 *  last-resort safety for the rare case the render signal never fires (e.g. the
 *  page scrolled off-screen) — it must be long enough NOT to pre-empt a slow
 *  re-render, otherwise the old raster (original text) flashes through. */
function holdPreviewUntilRendered(): void {
  pendingPreviewClear = true
  if (previewClearFallback) clearTimeout(previewClearFallback)
  previewClearFallback = setTimeout(() => {
    clearEditorCanvas()
    pendingPreviewClear = false
    previewClearFallback = null
  }, 8000)
}

/** Cancel a deferred preview clear (e.g. a new block takes over the canvas). */
function dropPendingPreviewClear(): void {
  pendingPreviewClear = false
  if (previewClearFallback) { clearTimeout(previewClearFallback); previewClearFallback = null }
}

// Clear the held preview once our page's fresh raster has been painted.
watch(() => store.renderTick, () => {
  if (pendingPreviewClear && store.lastRenderedPage === props.pageIndex) {
    clearEditorCanvas()
    dropPendingPreviewClear()
  }
})

// Also clear on the commit-paint signal so the overlay doesn't linger until
// the 8 s fallback when a commitPaintTick fires before renderTick (e.g. when
// the tile composite succeeds but the main render watch hasn't fired yet).
watch(() => store.commitPaintTick, () => {
  if (pendingPreviewClear && store.commitPaintPage === props.pageIndex) {
    clearEditorCanvas()
    dropPendingPreviewClear()
  }
})

// A formatting action from the panel mutated the engine — re-sync the active
// style and re-raster this block's preview so bold/italic/underline/colour/size
// show live. Unlike typing, render EAGERLY (not rAF-coalesced) so a B/I/U click
// applies on the same interaction instead of a frame later.
watch(() => store.textEditFormatTick, () => {
  const block = selectedBlock.value
  if (!editingBlock.value || !block) return
  syncEngineState()
  cursorVisible = true
  composeBlock(block)        // instant caret/selection from cache
  void runGlyphRender()      // eager WASM re-raster (single-flight guarded)
})

onUnmounted(() => {
  if (previewClearFallback) clearTimeout(previewClearFallback)
  cancelScheduledGlyphRender()
  store.clearActiveEdit(commitBlockEdit)
  // Flush any deferred text-stream edits to the writer pool before teardown.
  store.textEditExit()
  window.removeEventListener('mousemove', onDragSelectMove)
  window.removeEventListener('mouseup', onDragSelectUp)
  if (dragRafId !== null) { cancelAnimationFrame(dragRafId); dragRafId = null }
})

function cancelBlockEdit(keepCanvas = false) {
  stopCursorBlink()
  cancelScheduledGlyphRender()  // a late render must not blank a held preview
  store.clearActiveEdit(commitBlockEdit)  // no longer the active editor
  if (engineReady.value) store.textEditCancel()
  if (!keepCanvas) clearEditorCanvas()
  editingBlock.value  = false
  selectedRustId.value = null
  editorText.value    = ''
  caretXPts.value     = 0
  selXPts.value       = null
  liveWidthPts.value  = 0
  engineReady.value   = false
  activeRustBlockId.value = null
  store.textEditActiveStyle = null
  formatTickAtOpen = store.textEditFormatTick  // reset so next block starts clean
}

// Clicking the SVG background (not a block)
async function onOverlayClick(e: MouseEvent) {
  if (store.tool === 'edit-text') {
    if (editingBlock.value) {
      await commitBlockEdit()
    } else {
      cancelBlockEdit()
    }
    return
  }
  if (store.tool === 'note') {
    const h = props.canvasHeight
    if (h === 0) return
    const svg = overlayRef.value
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    void handleNoteClick(x, y, h)
  }
  if (store.tool === 'image' && store.pendingImageData) {
    const h = props.canvasHeight
    if (h === 0) return
    const svg = overlayRef.value
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    void handleImagePlace(x, y, h)
  }
}

import { useQuasar } from 'quasar'
const $q = useQuasar()
async function handleNoteClick(x: number, y: number, canvasH: number) {
  const { screenToPdf } = await import('src/utils/coords')
  const pdf = screenToPdf(x, y, canvasH, store.scale)
  $q.dialog({
    title: 'Add Note',
    prompt: { model: '', type: 'textarea', label: 'Note text' },
    cancel: true,
  }).onOk(async (text: string) => {
    if (!text.trim()) return
    try { await store.addNote(pdf.x, pdf.y, text) }
    catch (err) { $q.notify({ type: 'negative', message: String(err) }) }
  })
}

async function handleImagePlace(x: number, y: number, canvasH: number) {
  const pending = store.pendingImageData
  if (!pending) return
  const { screenToPdf } = await import('src/utils/coords')
  const pdf = screenToPdf(x, y, canvasH, store.scale)
  // Display at natural aspect ratio with a reasonable width
  const scale = store.scale
  const dispW = Math.round(pending.pixelW / scale)
  const dispH = Math.round(pending.pixelH / scale)
  try {
    await store.addImage(pdf.x, pdf.y - dispH, dispW, dispH, pending.data, pending.pixelW, pending.pixelH, pending.isJpeg)
    store.clearPendingImage()
    store.setTool('select')
  } catch (err) {
    $q.notify({ type: 'negative', message: String(err) })
  }
}

// ── Annotation rendering ──────────────────────────────────────────────────────

interface SvgRect { x: number; y: number; w: number; h: number }
interface SvgAnnotation {
  subtype: string
  rects: SvgRect[]
  fill: string
  stroke: string
}

const svgAnnotations = computed<SvgAnnotation[]>(() => {
  const doc     = store.doc
  const canvasH = props.canvasHeight
  const scale   = store.scale
  if (!doc || canvasH === 0) return []
  let raw: ReturnType<typeof parseAnnotJson>
  try { raw = parseAnnotJson(doc.list_annotations(props.pageIndex)) }
  catch { return [] }
  return raw.map((a) => {
    const [cr, cg, cb] = a.color
    const r8 = Math.round(cr * 255)
    const g8 = Math.round(cg * 255)
    const b8 = Math.round(cb * 255)
    let rects: SvgRect[]
    if (a.quad_points && a.quad_points.length >= 8) {
      rects = []
      for (let i = 0; i + 7 < a.quad_points.length; i += 8) {
        const qp   = a.quad_points.slice(i, i + 8)
        const xMin = Math.min(qp[0]!, qp[4]!)
        const xMax = Math.max(qp[2]!, qp[6]!)
        const yMin = Math.min(qp[5]!, qp[7]!)
        const yMax = Math.max(qp[1]!, qp[3]!)
        rects.push(pdfRectToSvg(xMin, yMin, xMax, yMax, canvasH, scale))
      }
    } else {
      const [rx1, ry1, rx2, ry2] = a.rect
      rects = [pdfRectToSvg(rx1!, ry1!, rx2!, ry2!, canvasH, scale)]
    }
    const fillOpacity = a.subtype === 'Redact' ? 1.0 : 0.35
    return {
      subtype: a.subtype,
      rects,
      fill:   `rgba(${r8},${g8},${b8},${fillOpacity})`,
      stroke: `rgb(${r8},${g8},${b8})`,
    }
  })
})

function pdfRectToSvg(x1: number, y1: number, x2: number, y2: number, canvasH: number, scale: number): SvgRect {
  return {
    x: x1 * scale,
    y: canvasH - y2 * scale,
    w: Math.max(0, (x2 - x1) * scale),
    h: Math.max(0, (y2 - y1) * scale),
  }
}

interface RawAnnotation { subtype: string; rect: number[]; color: number[]; quad_points?: number[] }
function parseAnnotJson(json: string): RawAnnotation[] {
  const parsed = JSON.parse(json) as RawAnnotation[]
  return Array.isArray(parsed) ? parsed : []
}

const searchHighlights = computed<{ all: Array<{ svgRect: SvgRect; active: boolean }> }>(() => {
  const canvasH = props.canvasHeight
  const sc = store.scale
  if (canvasH === 0) return { all: [] }
  const all = store.searchMatches
    .map((m, i) => ({
      svgRect: pdfRectToSvg(m.bounds[0], m.bounds[1], m.bounds[2], m.bounds[3], canvasH, sc),
      active: i === store.searchMatchIdx,
      page: m.page_index,
    }))
    .filter((m) => m.page === props.pageIndex)
    .map(({ svgRect, active }) => ({ svgRect, active }))
  return { all }
})
</script>

<style scoped>
@keyframes search-pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.4; }
}
.search-match-pulse {
  animation: search-pulse 1.2s ease-in-out infinite;
}
</style>
