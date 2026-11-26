import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type {
  Tool,
  PdfMetadata,
  TextStyle,
  TextSpanData,
  EditFrameData,
  EditBlockData,
  TextEditState,
  TextEditStyle,
} from 'src/types/pdf'
import { useHistory } from 'src/composables/useHistory'
import { preloadPageFonts, clearFontCache } from 'src/composables/useEmbeddedFonts'
import { renderQueue } from 'src/composables/useRenderQueue'

// WASM types — imported lazily to avoid loading before init()
type WasmEditor = import('src/pkg/rectopdf').WasmEditor
type WasmDocument = import('src/pkg/rectopdf').WasmDocument
type RenderResult = import('src/pkg/rectopdf').RenderResult

export const usePdfStore = defineStore('pdf', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const editor = shallowRef<WasmEditor | null>(null)
  const doc = shallowRef<WasmDocument | null>(null)

  const filename = ref<string>('Untitled.pdf')
  const currentPage = ref(0)
  const pageCount = ref(0)
  const tool = ref<Tool>('select')
  const scale = ref(1.0)
  const dirty = ref(false)
  const loading = ref(false)
  const annotColor = ref('#FFD700')
  const annotOpacity = ref(0.5)

  // Search match state — written by SearchBar, read by AnnotationOverlay.
  const searchMatches = ref<Array<{ page_index: number; bounds: [number, number, number, number] }>>([])
  const searchMatchIdx = ref(0)

  function setSearchResults(
    matches: Array<{ page_index: number; bounds: [number, number, number, number] }>,
    idx: number,
  ): void {
    searchMatches.value = matches
    searchMatchIdx.value = idx
  }

  // Canvas CSS-pixel dimensions — set by usePageRenderer after each render.
  // useAnnotations reads these instead of doing fragile DOM traversal.
  const canvasWidth  = ref(0)
  const canvasHeight = ref(0)

  function setCanvasSize(w: number, h: number): void {
    canvasWidth.value  = w
    canvasHeight.value = h
  }

  // Edit-mode frames — keyed by page index, loaded lazily per page.
  const editFrames = ref<Map<number, EditFrameData[]>>(new Map())

  // Per-page size cache (PDF points). Page dimensions are stable for a given
  // document, so memoize the WASM `page_size` call — used for skeleton sizing,
  // low-res-bitmap display sizing, and prefetch byte estimates. Cleared whenever
  // the document is replaced or its structure changes (see `refreshDoc`).
  const pageSizeCache = new Map<number, [number, number]>()
  /**
   * Page `i`'s size in PDF points `[width, height]`. Reads the current `doc`
   * (so callers in a computed track doc swaps), memoized; falls back to A4
   * (595×842) when the doc or page is unavailable.
   */
  function pageSize(i: number): [number, number] {
    const cached = pageSizeCache.get(i)
    if (cached) return cached
    let size: [number, number] = [595, 842]
    const d = doc.value
    if (d) {
      try {
        const s = d.page_size(i)
        if (s && s.length >= 2 && s[0] > 0 && s[1] > 0) size = [s[0], s[1]]
      } catch { /* keep A4 fallback */ }
    }
    pageSizeCache.set(i, size)
    return size
  }

  // Per-page render-complete signal: bumped after a page's canvas is painted.
  // The edit overlay uses it to hold the live preview until the freshly-edited
  // page raster lands (no stale flash between commit and re-render).
  const renderTick = ref(0)
  const lastRenderedPage = ref<number | null>(null)
  function notifyPageRendered(pageIndex: number): void {
    lastRenderedPage.value = pageIndex
    renderTick.value++
  }

  // Commit-paint signal: bumped by `commitRenderPage` after a freshly-committed
  // page bitmap is pushed into the render cache (from the editor's no-reparse
  // `render_page`). `useLazyRender` watches this — distinct from `renderTick` so
  // it can repaint the one committed page from cache without the main render
  // watch (which itself bumps `renderTick`) looping. Only `commitPaintPage` is
  // repainted on each bump.
  const commitPaintTick = ref(0)
  const commitPaintPage = ref<number | null>(null)

  // Pending image for the image placement tool
  const pendingImageData = ref<{
    data: Uint8Array
    pixelW: number
    pixelH: number
    isJpeg: boolean
  } | null>(null)

  function clearPendingImage(): void {
    pendingImageData.value = null
  }

  const textStyle = ref<TextStyle>({
    fontFamily: 'Helvetica',
    fontSize: 12,
    bold: false,
    italic: false,
    color: '#000000',
    align: 0,
  })

  const history = useHistory()

  // ── Scroll registration ────────────────────────────────────────────────────
  const _scrollFn = ref<((n: number, centerCssY?: number) => void) | null>(null)

  function registerScrollFn(fn: (n: number, centerCssY?: number) => void): void {
    _scrollFn.value = fn
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  async function refreshDoc(): Promise<void> {
    if (!editor.value) return
    const { WasmDocument } = await import('src/pkg/rectopdf')
    const bytes = editor.value.save()
    doc.value?.free()
    doc.value = WasmDocument.parse(bytes)
    pageCount.value = doc.value.page_count()
    // Structure may have changed (add/delete/rotate page) → drop cached sizes.
    pageSizeCache.clear()
    dirty.value = true
    if (currentPage.value >= pageCount.value) {
      currentPage.value = Math.max(0, pageCount.value - 1)
    }
  }

  // ── File actions ───────────────────────────────────────────────────────────

  async function openFile(bytes: Uint8Array, name: string): Promise<void> {
    loading.value = true
    try {
      const { WasmEditor, WasmDocument } = await import('src/pkg/rectopdf')
      editor.value?.free()
      doc.value?.free()
      editor.value = WasmEditor.open(bytes)
      renderQueue.setActiveEditor(editor.value)
      doc.value = WasmDocument.parse(bytes)
      pageCount.value = doc.value.page_count()
      currentPage.value = 0
      filename.value = name
      dirty.value = false
      canvasWidth.value = 0
      canvasHeight.value = 0
      editFrames.value = new Map()
      pageSizeCache.clear()
      clearFontCache()
      searchMatches.value = []
      searchMatchIdx.value = 0
      history.initHistory(bytes, name)
    } catch (e) {
      loading.value = false
      throw e
    }
  }

  async function openFileWithPassword(bytes: Uint8Array, name: string, password: string): Promise<void> {
    loading.value = true
    try {
      const { WasmEditor, WasmDocument } = await import('src/pkg/rectopdf')
      editor.value?.free()
      doc.value?.free()
      const passwordBytes = new TextEncoder().encode(password)
      editor.value = WasmEditor.open_with_password(bytes, password)
      renderQueue.setActiveEditor(editor.value)
      doc.value = WasmDocument.parse_with_password(bytes, passwordBytes)
      pageCount.value = doc.value.page_count()
      currentPage.value = 0
      filename.value = name
      dirty.value = false
      canvasWidth.value = 0
      canvasHeight.value = 0
      editFrames.value = new Map()
      pageSizeCache.clear()
      clearFontCache()
      searchMatches.value = []
      searchMatchIdx.value = 0
      history.initHistory(bytes, name)
    } catch (e) {
      loading.value = false
      throw e
    }
  }

  async function isEncrypted(bytes: Uint8Array): Promise<boolean> {
    const { is_pdf_encrypted } = await import('src/pkg/rectopdf')
    return (is_pdf_encrypted(bytes) as boolean)
  }

  async function newPdf(): Promise<void> {
    loading.value = true
    try {
      const { WasmPdfWriter, WasmEditor, WasmDocument } = await import('src/pkg/rectopdf')
      const writer = new WasmPdfWriter()
      writer.add_page(595, 842)
      const bytes = writer.build()
      writer.free()
      editor.value?.free()
      doc.value?.free()
      editor.value = WasmEditor.open(bytes)
      renderQueue.setActiveEditor(editor.value)
      doc.value = WasmDocument.parse(bytes)
      pageCount.value = doc.value.page_count()
      currentPage.value = 0
      filename.value = 'New Document.pdf'
      dirty.value = false
      canvasWidth.value = 0
      canvasHeight.value = 0
      editFrames.value = new Map()
      pageSizeCache.clear()
      clearFontCache()
      searchMatches.value = []
      searchMatchIdx.value = 0
      history.initHistory(bytes, 'New Document')
    } catch (e) {
      loading.value = false
      throw e
    }
  }

  function clearDocument(): void {
    editor.value?.free()
    doc.value?.free()
    editor.value = null
    doc.value = null
    pageCount.value = 0
    currentPage.value = 0
    filename.value = 'Untitled.pdf'
    dirty.value = false
    loading.value = false
    editFrames.value = new Map()
    pageSizeCache.clear()
    searchMatches.value = []
    searchMatchIdx.value = 0
    renderQueue.setActiveEditor(null)
  }

  function savePdf(): Uint8Array {
    if (!editor.value) throw new Error('No document open')
    // DIAGNOSTIC: savePdf currently does NOT flush the text-edit model first.
    // If the user edited and clicked Save without switching tool/page (which is
    // what triggers textEditExit), the in-memory edit is not yet in the writer
    // pool → save() won't include it. The Rust [save] warn line confirms this.
    console.warn('[save] savePdf() called (download) — tool:', tool.value,
      '— NOTE: no textEditExit() before this save')
    const bytes = editor.value.save()
    dirty.value = false
    return bytes
  }

  // ── Undo / Redo ────────────────────────────────────────────────────────────

  // Incremented every time a snapshot is restored (undo/redo/jumpToHistory).
  // Overlays watch this to refresh their block list after history navigation.
  const historyEpoch = ref(0)

  async function _restoreSnapshot(snap: Uint8Array): Promise<void> {
    const { WasmEditor } = await import('src/pkg/rectopdf')
    editor.value!.free()
    doc.value?.free()
    const newEditor = WasmEditor.open(snap)
    renderQueue.setActiveEditor(newEditor)
    // borrow_doc() clones the already-parsed PdfDocument (skips XRef re-parse).
    // store.doc is metadata-only; all page rendering goes through the active editor.
    doc.value = newEditor.borrow_doc()
    editor.value = newEditor
    pageCount.value = doc.value.page_count()
    dirty.value = true
    if (currentPage.value >= pageCount.value)
      currentPage.value = Math.max(0, pageCount.value - 1)
    historyEpoch.value++
  }

  async function undo(): Promise<void> {
    if (!editor.value || !history.canUndo.value) return
    const result = history.popUndo(editor.value.save())
    if (!result) return
    if (result.pageIndex !== undefined) renderQueue.markPageScope(result.pageIndex)
    await _restoreSnapshot(result.bytes)
  }

  async function redo(): Promise<void> {
    if (!editor.value || !history.canRedo.value) return
    const result = history.popRedo()
    if (!result) return
    if (result.pageIndex !== undefined) renderQueue.markPageScope(result.pageIndex)
    await _restoreSnapshot(result.bytes)
  }

  /** Jump directly to any entry in the history map by flat index. */
  async function jumpToHistory(targetIndex: number): Promise<void> {
    if (!editor.value) return
    const snap = history.jumpToIndex(targetIndex, editor.value.save())
    if (snap) await _restoreSnapshot(snap)
  }

  // ── Print ──────────────────────────────────────────────────────────────────

  function printPdf(): void {
    if (!editor.value) return
    const blob = new Blob([new Uint8Array(editor.value.save())], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const win = window.open(url)
    if (!win) {
      URL.revokeObjectURL(url)
      return
    }
    win.addEventListener('load', () => {
      win.print()
      URL.revokeObjectURL(url)
    }, { once: true })
  }

  // ── Page actions ───────────────────────────────────────────────────────────

  async function addBlankPage(): Promise<void> {
    if (!editor.value || !doc.value) return
    history.pushSnapshot(editor.value.save(), 'Add Blank Page')
    // Match the size of the current page; fall back to A4 if page_size fails.
    let w = 595, h = 842
    try {
      const size = doc.value.page_size(currentPage.value)
      w = size[0] ?? 595
      h = size[1] ?? 842
    } catch { /* use A4 defaults */ }
    editor.value.add_blank_page(currentPage.value + 1, w, h)
    await refreshDoc()
    currentPage.value = currentPage.value + 1
  }

  async function deletePage(): Promise<void> {
    if (!editor.value || pageCount.value <= 1) return
    history.pushSnapshot(editor.value.save(), 'Delete Page')
    editor.value.delete_page(currentPage.value)
    await refreshDoc()
  }

  // ── Annotation actions ─────────────────────────────────────────────────────

  async function addHighlight(quadPoints: Float64Array): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Highlight', currentPage.value)
    const [r, g, b] = blendWithWhite(annotColor.value, annotOpacity.value)
    editor.value.add_highlight(currentPage.value, quadPoints, r, g, b)
    await refreshDoc()
  }

  async function addUnderline(quadPoints: Float64Array): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Underline', currentPage.value)
    const [r, g, b] = hexToRgb(annotColor.value)
    editor.value.add_underline(currentPage.value, quadPoints, r, g, b)
    await refreshDoc()
  }

  async function addStrikeout(quadPoints: Float64Array): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Strikeout', currentPage.value)
    const [r, g, b] = blendWithWhite(annotColor.value, annotOpacity.value)
    editor.value.add_strikeout(currentPage.value, quadPoints, r, g, b)
    await refreshDoc()
  }

  async function addNote(x: number, y: number, text: string): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Note', currentPage.value)
    editor.value.add_text_annotation(currentPage.value, x, y, 120, 40, text)
    await refreshDoc()
  }

  async function addLink(x: number, y: number, w: number, h: number, url: string): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Link', currentPage.value)
    editor.value.add_link(currentPage.value, x, y, w, h, url)
    await refreshDoc()
  }

  // ── Text box action ────────────────────────────────────────────────────────

  async function addTextBox(x: number, y: number, w: number, h: number, text: string): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Text Box', currentPage.value)
    const s = textStyle.value
    const fontName = composePdfFontName(s.fontFamily, s.bold, s.italic)
    const [r, g, b] = hexToRgb(s.color)
    editor.value.add_text_box(
      currentPage.value, x, y, w, h,
      text, fontName, s.fontSize, r, g, b, s.align,
    )
    await refreshDoc()
  }

  // ── Redaction actions ──────────────────────────────────────────────────────

  async function addRedact(x: number, y: number, w: number, h: number): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Redaction', currentPage.value)
    const [r, g, b] = hexToRgb(annotColor.value)
    editor.value.add_redact(currentPage.value, x, y, w, h, r, g, b)
    await refreshDoc()
  }

  async function applyRedactions(): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Apply Redactions')
    editor.value.apply_redactions()
    await refreshDoc()
  }

  // ── Ink / freehand actions ─────────────────────────────────────────────────

  async function addInk(points: Float64Array): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Draw', currentPage.value)
    const [r, g, b] = hexToRgb(annotColor.value)
    editor.value.add_ink(currentPage.value, points, r, g, b, 2.0)
    await refreshDoc()
  }

  async function addFreehandHighlight(points: Float64Array): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Freehand Highlight', currentPage.value)
    const [r, g, b] = blendWithWhite('#FFFF00', 0.45)
    editor.value.add_ink(currentPage.value, points, r, g, b, 8.0)
    await refreshDoc()
  }

  // ── Shape actions ──────────────────────────────────────────────────────────

  async function addRect(x: number, y: number, w: number, h: number): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Rectangle', currentPage.value)
    const [r, g, b] = hexToRgb(annotColor.value)
    editor.value.draw_stroked_rect(currentPage.value, x, y, w, h, r, g, b, 2.0)
    await refreshDoc()
  }

  async function addEllipse(cx: number, cy: number, rx: number, ry: number): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Ellipse', currentPage.value)
    const [r, g, b] = hexToRgb(annotColor.value)
    editor.value.draw_ellipse(currentPage.value, cx, cy, rx, ry, -1, -1, -1, r, g, b, 2.0)
    await refreshDoc()
  }

  async function addLine(x1: number, y1: number, x2: number, y2: number): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Line', currentPage.value)
    const [r, g, b] = hexToRgb(annotColor.value)
    editor.value.draw_line(currentPage.value, x1, y1, x2, y2, r, g, b, 2.0)
    await refreshDoc()
  }

  // ── Image action ───────────────────────────────────────────────────────────

  async function addImage(
    x: number, y: number, dispW: number, dispH: number,
    fileData: Uint8Array, pixelW: number, pixelH: number, isJpeg: boolean,
  ): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Image', currentPage.value)
    if (isJpeg) {
      editor.value.place_jpeg(currentPage.value, x, y, dispW, dispH, fileData, pixelW, pixelH)
    } else {
      editor.value.place_rgb_image(currentPage.value, x, y, dispW, dispH, fileData, pixelW, pixelH)
    }
    await refreshDoc()
  }

  // ── Squiggly annotation ────────────────────────────────────────────────────

  async function addSquiggly(quadPoints: Float64Array): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Add Squiggly', currentPage.value)
    const [r, g, b] = hexToRgb(annotColor.value)
    // Squiggly maps to underline in WASM (closest supported annotation type)
    editor.value.add_underline(currentPage.value, quadPoints, r, g, b)
    await refreshDoc()
  }

  // ── Page rotation ──────────────────────────────────────────────────────────

  async function rotatePage(degrees: 90 | 180 | 270): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Rotate Page')
    editor.value.rotate_page(currentPage.value, degrees)
    await refreshDoc()
  }

  // ── Page reorder ───────────────────────────────────────────────────────────

  async function movePageTo(fromIndex: number, toIndex: number): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Move Page')
    editor.value.move_page(fromIndex, toIndex)
    await refreshDoc()
    currentPage.value = toIndex
  }

  // ── Text span extraction ───────────────────────────────────────────────────

  async function extractTextSpans(pageIndex: number): Promise<TextSpanData[]> {
    if (!doc.value) return []
    try {
      const json = doc.value.extract_text_spans(pageIndex)
      return JSON.parse(json) as TextSpanData[]
    } catch {
      return []
    }
  }

  // ── Edit session ───────────────────────────────────────────────────────────

  async function enterEditMode(pageIndex: number): Promise<void> {
    if (!editor.value || editFrames.value.has(pageIndex)) return
    try {
      const json = editor.value.enter_edit_mode(pageIndex)
      const frames = JSON.parse(json) as EditFrameData[]
      await preloadPageFonts(pageIndex, frames)
      editFrames.value = new Map(editFrames.value).set(pageIndex, frames)
    } catch {
      // silently ignore — page may have no editable content
    }
  }

  function commitTextEdit(frameId: number, newText: string): boolean {
    if (!editor.value) return false
    return editor.value.commit_text_edit(currentPage.value, frameId, newText)
  }

  async function exitEditMode(pageIndex?: number): Promise<void> {
    if (!editor.value) return
    const pages = pageIndex !== undefined ? [pageIndex] : [...editFrames.value.keys()]
    // Track whether any page actually wrote a (legacy) edit session back. The
    // common Word-style flow never does — its edits are already committed and
    // single-page-refreshed — so we can skip the expensive full refreshDoc.
    let wroteBack = false
    for (const p of pages) {
      try { if (editor.value.exit_edit_mode(p)) wroteBack = true } catch { /* ignore */ }
    }
    const next = new Map(editFrames.value)
    if (pageIndex !== undefined) next.delete(pageIndex)
    else next.clear()
    editFrames.value = next
    if (wroteBack) await refreshDoc()
  }

  // ── Cross-page edit coordination ────────────────────────────────────────────
  // At most one text block may be open across ALL page overlays. Each overlay
  // registers its own commit function when it opens a block; opening or clicking
  // another block — even on a different page — first commits the previously
  // active one so the old editor box always exits.
  const activeEditCommit = shallowRef<null | (() => Promise<void>)>(null)
  function registerActiveEdit(commit: () => Promise<void>): void {
    activeEditCommit.value = commit
  }
  function clearActiveEdit(commit: () => Promise<void>): void {
    if (activeEditCommit.value === commit) activeEditCommit.value = null
  }
  /** Commit the currently-open block if it belongs to a *different* overlay. */
  async function commitOtherActiveEdit(commit: () => Promise<void>): Promise<void> {
    const active = activeEditCommit.value
    if (active && active !== commit) await active()
  }
  /**
   * Commit whatever block is open, on any page. Called synchronously right before
   * `currentPage` changes so the open block's `text_edit_commit` (which is a sync
   * WASM call) runs while the editor's model is still that page's — before another
   * page's overlay rebuilds the shared model.
   */
  async function commitActiveEdit(): Promise<void> {
    const active = activeEditCommit.value
    if (!active) return
    // Clear synchronously so a burst of page-change events can't double-commit.
    activeEditCommit.value = null
    await active()
  }

  // ── Word-style text editing (Rust engine: caret / selection / keys) ────────
  // The interactive caret/selection state lives in Rust (single source of truth
  // so the on-screen bitmap matches the eventual PDF output). These are thin
  // wrappers over the WASM `text_edit_*` API. Commit still reuses the existing
  // commitTextEdit path (Phase 2 upgrades to surgical writes).

  async function enterTextEdit(pageIndex: number): Promise<EditBlockData[]> {
    if (!editor.value) return []
    try {
      const json = editor.value.text_edit_enter(pageIndex)
      return JSON.parse(json) as EditBlockData[]
    } catch (e) {
      console.error('[text_edit_enter] failed:', e)
      return []
    }
  }

  function openTextBlock(blockId: number): boolean {
    return editor.value?.text_edit_open(blockId) ?? false
  }

  function textEditInsert(s: string): void { editor.value?.text_edit_insert(s) }
  function textEditBackspace(): void { editor.value?.text_edit_backspace() }
  function textEditDeleteForward(): void { editor.value?.text_edit_delete_forward() }
  function textEditDeleteAll(): void { editor.value?.text_edit_delete_all() }
  function textEditMove(left: boolean, extend: boolean): void {
    editor.value?.text_edit_move(left, extend)
  }
  function textEditHome(extend: boolean): void { editor.value?.text_edit_home(extend) }
  function textEditEnd(extend: boolean): void { editor.value?.text_edit_end(extend) }
  function textEditClick(xPts: number, extend: boolean): void {
    editor.value?.text_edit_click(xPts, extend)
  }
  function textEditSelectAll(): void { editor.value?.text_edit_select_all() }
  function textEditSelectWord(xPts: number): void { editor.value?.text_edit_select_word(xPts) }
  function textEditCancel(): void { editor.value?.text_edit_cancel() }

  /** Flush all in-memory text edits to the writer pool and exit edit mode.
   *  Call on tool switch away from 'edit-text', page navigation, and before save. */
  function textEditExit(): void { editor.value?.text_edit_exit() }

  // ── Rich-text formatting (apply to the open block's current selection) ──────
  // `textEditActiveStyle` mirrors the open selection's resolved style for the
  // formatting panel (null when no block is open). `textEditFormatTick` bumps on
  // every format action so the edit overlay re-syncs + re-rasters the preview.
  const textEditActiveStyle = ref<TextEditStyle | null>(null)
  const textEditFormatTick = ref(0)
  /** The open block's original PDF font name (from `text_edit_state().block_font_name`).
   *  Shown in the font-family picker when no family override is active. */
  const textEditBlockFontName = ref<string>('')
  /** Font families the WASM renderer can actually draw (from `available_fonts()`),
   *  used to populate the font-family dropdown. Loaded lazily on first request. */
  const availableFonts = ref<string[]>([])

  async function loadAvailableFonts(): Promise<void> {
    if (availableFonts.value.length > 0) return
    try {
      const { available_fonts } = await import('src/pkg/rectopdf')
      availableFonts.value = JSON.parse(available_fonts()) as string[]
    } catch (e) {
      void e
      availableFonts.value = ['Helvetica', 'Times-Roman', 'Courier']
    }
  }

  function textEditApplyColor(r: number, g: number, b: number): void {
    editor.value?.text_edit_apply_color(r, g, b); textEditFormatTick.value++
  }
  function textEditSetFont(family: string): void {
    editor.value?.text_edit_set_font(family); textEditFormatTick.value++
  }
  function textEditSetSize(size: number): void {
    editor.value?.text_edit_set_size(size); textEditFormatTick.value++
  }
  function textEditToggleBold(): void { editor.value?.text_edit_toggle_bold(); textEditFormatTick.value++ }
  function textEditToggleItalic(): void { editor.value?.text_edit_toggle_italic(); textEditFormatTick.value++ }
  function textEditToggleUnderline(): void { editor.value?.text_edit_toggle_underline(); textEditFormatTick.value++ }
  function textEditToggleStrike(): void { editor.value?.text_edit_toggle_strike(); textEditFormatTick.value++ }
  function textEditSetAlign(align: 'left' | 'center' | 'right'): void {
    editor.value?.text_edit_set_align(align); textEditFormatTick.value++
  }

  /**
   * Render one editable block through the real PDF renderer (pixel-identical to
   * normal mode). `scale` is device px per PDF point. Returns the WASM
   * `EditBlockRender` (call `.rgba_bytes()` then `.free()`), or null.
   */
  function renderEditBlock(blockId: number, scale: number): {
    x: number; y: number; width: number; height: number
    rgba_bytes: () => Uint8Array; free: () => void
  } | null {
    if (!editor.value) return null
    try {
      return (editor.value as unknown as {
        text_edit_render_block: (id: number, s: number) => {
          x: number; y: number; width: number; height: number
          rgba_bytes: () => Uint8Array; free: () => void
        }
      }).text_edit_render_block(blockId, scale)
    } catch (e) {
      void e
      return null
    }
  }

  function textEditGetState(): TextEditState | null {
    if (!editor.value) return null
    try {
      const j = editor.value.text_edit_state()
      return j === 'null' ? null : (JSON.parse(j) as TextEditState)
    } catch {
      return null
    }
  }

  // ── Commit render (no whole-doc reparse) ────────────────────────────────────

  /**
   * Render a whole page directly from the editor (pristine doc + writer-pool
   * overrides — see `WasmEditor::render_page`), with no `WasmDocument.parse`.
   * `scale` is device px per PDF point. Returns an `ImageBitmap`, or null.
   */
  async function editorRenderPage(pageIndex: number, scale: number): Promise<ImageBitmap | null> {
    if (!editor.value) return null
    let result: RenderResult | null = null
    try {
      result = editor.value.render_page(pageIndex, scale)
      const imageData = new ImageData(
        new Uint8ClampedArray(result.rgba_bytes()),
        result.width,
        result.height,
      )
      result.free()
      result = null
      return await createImageBitmap(imageData)
    } catch (e) {
      void e
      result?.free()
      return null
    }
  }

  /**
   * Paint a just-committed page from the editor with no whole-doc reparse.
   *
   * Fast path (when `blockId` is supplied): renders only the committed block's
   * tile via `render_committed_block_tile` — O(block area) — then composites it
   * onto the existing full-page cached bitmap using an OffscreenCanvas.
   * Falls back to a full `editorRenderPage` if no cached bitmap exists yet.
   *
   * After the instant tile composite, a second authoritative full-page render is
   * queued from the active editor (which applies all writer-pool CoW overrides) to
   * guarantee on-screen pixels reflect the committed document regardless of whether
   * the tile path succeeded or the cached bitmap was at a different scale key.
   */
  async function commitRenderPage(
    pageIndex: number,
    blockId?: number,
    svgBounds?: { x: number; y: number; w: number; h: number },
  ): Promise<void> {
    if (!editor.value) return
    const dpr = window.devicePixelRatio || 1
    const cssScale = scale.value

    let bmp: ImageBitmap | null = null

    // Fast path: tile-composite for single-block text commits.
    if (blockId !== undefined) {
      try {
        const tile = (editor.value as unknown as {
          render_committed_block_tile: (id: number, s: number) => {
            x: number; y: number; width: number; height: number
            rgba_bytes(): Uint8Array; free(): void
          }
        }).render_committed_block_tile(blockId, cssScale * dpr)
        const bytes = tile.rgba_bytes()
        const tw = tile.width, th = tile.height, tx = tile.x, ty = tile.y
        tile.free()
        const oldBmp = renderQueue.getCached(pageIndex, cssScale, 'full')
        if (tw > 0 && th > 0) {
          if (oldBmp) {
            const canvas = new OffscreenCanvas(oldBmp.width, oldBmp.height)
            const ctx = canvas.getContext('2d')!
            ctx.drawImage(oldBmp, 0, 0)
            const tileBmp = await createImageBitmap(
              new ImageData(new Uint8ClampedArray(bytes), tw, th),
            )
            ctx.drawImage(tileBmp, tx, ty)
            tileBmp.close()
            bmp = await createImageBitmap(canvas)
          }
        } else if (svgBounds && oldBmp) {
          // Text was deleted entirely (0×0 tile). White-cover composite over the
          // original block area: same visual as the canvas preview, no WASM render.
          const canvas = new OffscreenCanvas(oldBmp.width, oldBmp.height)
          const ctx = canvas.getContext('2d')!
          ctx.drawImage(oldBmp, 0, 0)
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(
            (svgBounds.x - 2) * dpr,
            (svgBounds.y - 2) * dpr,
            (svgBounds.w + 4) * dpr,
            (svgBounds.h + 4) * dpr,
          )
          bmp = await createImageBitmap(canvas)
        }
      } catch {
        // fall through to full render
      }
    }

    // Full-page fallback (no cached bitmap, or non-block commit).
    if (!bmp) bmp = await editorRenderPage(pageIndex, cssScale * dpr)

    if (bmp) {
      renderQueue.putPage(pageIndex, cssScale, bmp)
      commitPaintPage.value = pageIndex
      commitPaintTick.value++
    }

    // Authoritative follow-up: render the full page from the active editor so the
    // on-screen canvas always shows committed content, independent of whether the
    // tile composite produced a usable bitmap or the scale key matched the cache.
    // editorRenderPage reads writer-pool CoW overrides, so the committed text is
    // always present in this render.
    renderQueue.invalidatePageDirect(pageIndex)
    const fresh = await editorRenderPage(pageIndex, cssScale * dpr)
    if (fresh) {
      renderQueue.putPage(pageIndex, cssScale, fresh)
      commitPaintPage.value = pageIndex
      commitPaintTick.value++
    }
  }

  /**
   * Commit the open block's edited text into the page content stream (surgical
   * op-range replace, embedded font). Snapshots for undo first. Returns
   * `{committed, missing}`: `committed:false` with the unencodable characters
   * when a typed glyph isn't in the font (caller falls back). On success the
   * document is refreshed so the page re-renders with the saved edit.
   */
  async function textEditCommit(
    blockId: number,
    pageIndex: number,
    svgBounds?: { x: number; y: number; w: number; h: number },
  ): Promise<{ committed: boolean; missing: string }> {
    if (!editor.value) return { committed: false, missing: '' }
    history.pushSnapshot(editor.value.save(), 'Edit Text', pageIndex)
    let res = { committed: false, missing: '' }
    try {
      const j = (editor.value as unknown as {
        text_edit_commit: (id: number) => string
      }).text_edit_commit(blockId)
      res = JSON.parse(j) as { committed: boolean; missing: string }
    } catch {
      // commit failed — return default res
    }
    if (res.committed) await commitRenderPage(pageIndex, blockId, svgBounds)
    return res
  }

  // ── Replace text (cover-and-redraw) ────────────────────────────────────────

  async function replaceText(
    x: number, y: number, w: number, h: number,
    newText: string, fontName: string, fontSize: number,
    oldText: string,
    pageIndex: number = currentPage.value,
  ): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Replace Text', pageIndex)
    const replaced = editor.value.replace_text_in_stream(
      pageIndex, x, y, w, fontSize, oldText, newText,
    )
    if (!replaced) {
      // Fallback: cover-and-redraw for scanned/image PDFs where no content stream match found.
      const rectY = y - fontSize * 0.3
      const rectH = fontSize * 1.2
      editor.value.draw_filled_rect(pageIndex, x - 1, rectY, w + 2, rectH, 1, 1, 1)
      const stdFonts = ['Helvetica', 'Times-Roman', 'Courier', 'Symbol', 'ZapfDingbats',
        'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique',
        'Times-Bold', 'Times-Italic', 'Times-BoldItalic',
        'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique']
      const resolvedFont = stdFonts.includes(fontName) ? fontName : 'Helvetica'
      editor.value.draw_text(pageIndex, x, y, newText, resolvedFont, fontSize, 0, 0, 0)
    }
    // Cover-and-redraw touches only this page → paint it straight from the
    // editor (no whole-doc reparse), reconciling the doc in the background.
    await commitRenderPage(pageIndex)
  }

  // ── Metadata ───────────────────────────────────────────────────────────────

  async function setMetadata(meta: PdfMetadata): Promise<void> {
    if (!editor.value) return
    history.pushSnapshot(editor.value.save(), 'Edit Metadata')
    editor.value.set_metadata(meta.title, meta.author, meta.subject, meta.keywords)
    await refreshDoc()
  }

  // ── Navigation / display ───────────────────────────────────────────────────

  function setPage(n: number): void {
    const clamped = Math.max(0, Math.min(pageCount.value - 1, n))
    if (clamped !== currentPage.value) {
      void commitActiveEdit()
      // Flush deferred text-stream edits to the writer pool before leaving the page.
      if (tool.value === 'edit-text') textEditExit()
    }
    currentPage.value = clamped
    _scrollFn.value?.(clamped)
    // No enterEditMode here: the Word-style overlay builds its own block model
    // lazily (text_edit_enter); the legacy frame-edit session is redundant.
  }

  /// Navigate to `pageIndex` and scroll so `centerCssY` (CSS px from the page's
  /// top edge) sits in the vertical middle of the viewport. Used by search to
  /// centre the focused match rather than just bringing the page into view.
  function scrollToMatch(pageIndex: number, centerCssY: number): void {
    const clamped = Math.max(0, Math.min(pageCount.value - 1, pageIndex))
    if (clamped !== currentPage.value) {
      void commitActiveEdit()
      if (tool.value === 'edit-text') textEditExit()
    }
    currentPage.value = clamped
    _scrollFn.value?.(clamped, centerCssY)
  }

  function onPageScrolledIntoView(pageIndex: number): void {
    if (currentPage.value === pageIndex) return
    // Edit is current-page scoped: commit the open block and flush before leaving.
    void commitActiveEdit()
    if (tool.value === 'edit-text') textEditExit()
    currentPage.value = pageIndex
  }

  function setLoaded(): void {
    loading.value = false
  }

  function setTool(t: Tool): void {
    const prev = tool.value
    // Leaving edit-text while a block is open → commit it first (sync part runs
    // before the tool flips, while the editor model is still valid).
    if (prev === 'edit-text' && t !== 'edit-text') void commitActiveEdit()
    tool.value = t
    // Leaving edit-text: flush deferred stream edits to the writer pool, then
    // tear down legacy frame sessions (no-op when none).
    if (t !== 'edit-text' && prev === 'edit-text') {
      textEditExit()
      void exitEditMode()
    }
  }

  function zoomIn(): void {
    scale.value = Math.min(3.0, parseFloat((scale.value + 0.25).toFixed(2)))
  }

  function zoomOut(): void {
    scale.value = Math.max(0.25, parseFloat((scale.value - 0.25).toFixed(2)))
  }

  function setScale(s: number): void {
    scale.value = Math.min(3.0, Math.max(0.25, s))
  }

  // ── Expose ─────────────────────────────────────────────────────────────────
  return {
    editor, doc,
    filename, currentPage, pageCount, tool, scale, dirty, loading,
    annotColor, annotOpacity, textStyle,
    searchMatches, searchMatchIdx, setSearchResults,
    canvasWidth, canvasHeight, setCanvasSize,
    editFrames,
    pageSize,
    renderTick, lastRenderedPage, notifyPageRendered,
    commitPaintTick, commitPaintPage, editorRenderPage, commitRenderPage,
    registerActiveEdit, clearActiveEdit, commitOtherActiveEdit,
    pendingImageData, clearPendingImage,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    historyEntries: history.historyEntries,
    historyIndex: history.historyIndex,
    historyEpoch,
    jumpToHistory,
    registerScrollFn, setLoaded,
    openFile, openFileWithPassword, isEncrypted, newPdf, savePdf, clearDocument,
    undo, redo, printPdf,
    addBlankPage, deletePage,
    addHighlight, addUnderline, addStrikeout, addSquiggly, addNote, addLink,
    addTextBox,
    addRedact, applyRedactions,
    addInk, addFreehandHighlight,
    addRect, addEllipse, addLine,
    addImage,
    rotatePage, movePageTo,
    enterEditMode, commitTextEdit, exitEditMode,
    enterTextEdit, openTextBlock,
    textEditInsert, textEditBackspace, textEditDeleteForward, textEditDeleteAll,
    textEditMove, textEditHome, textEditEnd, textEditClick,
    textEditSelectAll, textEditSelectWord, textEditCancel, textEditExit, textEditGetState, renderEditBlock, textEditCommit,
    textEditActiveStyle, textEditFormatTick, textEditBlockFontName,
    availableFonts, loadAvailableFonts,
    textEditApplyColor, textEditSetFont, textEditSetSize,
    textEditToggleBold, textEditToggleItalic, textEditToggleUnderline, textEditToggleStrike,
    textEditSetAlign,
    extractTextSpans, replaceText,
    setMetadata,
    setPage, onPageScrolledIntoView, setTool,
    scrollToMatch,
    zoomIn, zoomOut, setScale,
    refreshDoc,
  }
})

// ── Utilities ─────────────────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return [1, 1, 0]
  return [
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255,
  ]
}

// Simulate translucency by blending the annotation color over white.
// The WASM layer has no alpha channel, so we pre-multiply against a white page background.
function blendWithWhite(hex: string, opacity: number): [number, number, number] {
  const [r, g, b] = hexToRgb(hex)
  return [
    r * opacity + (1 - opacity),
    g * opacity + (1 - opacity),
    b * opacity + (1 - opacity),
  ]
}

function composePdfFontName(family: string, bold: boolean, italic: boolean): string {
  const map: Record<string, string[][]> = {
    'Helvetica':   [['Helvetica', 'Helvetica-Oblique'],    ['Helvetica-Bold', 'Helvetica-BoldOblique']],
    'Times-Roman': [['Times-Roman', 'Times-Italic'],       ['Times-Bold', 'Times-BoldItalic']],
    'Courier':     [['Courier', 'Courier-Oblique'],         ['Courier-Bold', 'Courier-BoldOblique']],
  }
  return map[family]?.[bold ? 1 : 0]?.[italic ? 1 : 0] ?? family
}
