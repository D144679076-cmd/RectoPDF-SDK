# Phase 1 UI — Testing Instructions

## Context
The web editor (`web-editor/`) uses Vue 3 + Quasar + Pinia with WASM bindings to the Rust `pdf-core`. **No automated test framework is configured yet** (Playwright/Vitest are scheduled for Phase 2). All Phase 1 UI testing is manual.

Phase 1 backend features and their UI surface:
1. AES-256 Decryption → password dialog on open
2. Full-Text Search → `SearchBar.vue` (partial — no results panel yet)
3. Form Filling → `FormFields.vue` (component does not exist yet)
4. Annotation Flatten → `AnnotationOverlay.vue` toolbar button
5. Page Split/Extract → menu action in page panel
6. Licensing → tier gating visible when Pro features are used

---

## Setup Before Testing

```bash
cd web-editor
npm install      # or pnpm install
npm run dev      # starts Quasar dev server, usually http://localhost:9000
```

Open the browser dev console (F12) alongside each test — watch for JS errors.

---

## Feature 1: AES-256 Encrypted PDF

**What to test:** Opening an encrypted PDF prompts for a password; correct password opens the file; wrong password shows an error.

**Steps:**
1. Click "Open File" and select `pdf-editor-rust-core/tests/fixtures/encrypted_aes256.pdf`
2. A password prompt should appear (modal or inline input)
3. Enter the wrong password → expect an error toast/message, file does not open
4. Re-open the same file, enter the correct password (`test`) → file opens, page renders
5. Verify `store.pageCount` > 0 in Vue devtools → `usePdfStore` → state

**Pass criteria:** Password prompt appears, wrong password shows error, correct password loads the document cleanly.

**Current gap:** Check that the password dialog calls `store.openFileWithPassword()`. If the app calls `store.openFile()` directly without prompting, the encrypted file will fail silently — that's a bug.

---

## Feature 2: Full-Text Search

**Component:** `src/components/SearchBar.vue`

**What to test:** Debounced search, match navigation, close behavior.

**Steps:**
1. Open `multipage.pdf` (or any PDF with known text)
2. Open the search bar (keyboard shortcut or toolbar button — find the trigger in the app)
3. Type 1 character → search should NOT fire (minimum 2 chars)
4. Type 2+ characters matching text in the PDF → `store.currentPage` should jump to the match page
5. If multiple matches: press "Next" (→) button repeatedly → pages/scroll position changes; `matchLabel` shows "2 of N"
6. Press "Prev" (←) → cycles backward
7. Type a string not in the document → label shows "No results"
8. Press Escape or the X button → `close` emit fires, search bar hides
9. Search with `case_sensitive: true` flag if the UI exposes it — uppercase vs lowercase variants

**Pass criteria:** Navigation moves pages, label updates, empty query or < 2 chars does not trigger a search call.

**Current gap (known):** `SearchBar.vue` calls `store.doc.extract_text()` per page; there is no results highlight overlay yet. Verify the page navigation still works even without highlights.

---

## Feature 3: Form Filling

**Component:** `FormFields.vue` — **does not exist yet**

**Cannot be UI-tested until `FormFields.vue` is built.** Once built, test:

1. Open `tests/fixtures/form.pdf`
2. A form fields panel should appear listing all field names and types
3. Type into a text field → value updates in the PDF view
4. Toggle a checkbox → checkmark appears/disappears
5. Select a combo/list item → value updates
6. Click Save → download the PDF → open it in Acrobat/browser → verify filled values persisted

**Interim workaround:** Test the store action directly in the browser console:
```js
const store = window.__pinia.stores['pdf']()
// After opening form.pdf:
const fields = JSON.parse(store.editor.get_form_fields())
console.log(fields) // should list FormField objects
```

---

## Feature 4: Annotation Flatten

**Component:** `src/components/AnnotationOverlay.vue`

**What to test:** Adding annotations, then flattening them burns them into the page content.

**Steps:**
1. Open `multipage.pdf`
2. Select the Highlight tool → drag over some text on page 1 → highlight appears in the overlay
3. Switch to Select tool → right-click the highlight → "Flatten" option (or use toolbar button "Flatten annotations on this page")
4. After flatten, the annotation should no longer appear as an SVG overlay — it should be baked into the rendered canvas
5. Save the file → open in another PDF viewer → highlights visible but not selectable as interactive annotations
6. Test "Flatten all" on a multipage document with annotations on multiple pages

**Pass criteria:** After flatten, the SVG annotation disappears from the overlay; the rendered page canvas shows the annotation content.

**Store call to verify:**
```js
store.editor.flatten_annotations_on_page(0) // page 0
```

---

## Feature 5: Page Split / Extract

**What to test:** Extracting a page range produces a valid, smaller PDF.

**Steps:**
1. Open `multipage.pdf` (3 pages)
2. Find the "Extract Pages" or "Split" menu (likely in a Page or Document menu)
3. Enter range: pages 1 to 2 (0-indexed: `start=0, end=2`) → click Extract
4. Browser should download a new PDF file
5. Open the downloaded file → verify it has exactly 2 pages with the correct content
6. Test single-page extract: range `1..2` → 1-page output
7. Test invalid range: start > end → expect an error, no download

**Store call to verify:**
```js
const bytes = store.editor.extract_pages(0, 2) // returns Uint8Array
const blob = new Blob([bytes], { type: 'application/pdf' })
window.open(URL.createObjectURL(blob)) // preview extracted PDF
```

---

## Feature 6: Licensing / Tier Gating

**What to test:** Free-tier users see a watermark; Pro features are gated.

**Steps:**
1. Open the app without activating a license (Free tier)
2. Attempt to use a Pro-gated feature (form filling, full-text search, or annotation flatten — whichever the app gates)
3. Expect: an upgrade prompt / disabled button / error message — NOT a crash
4. Activate a Pro license key (generated via `encode_license_key(Tier::Pro, ...)` in Rust tests)
5. The previously disabled feature should now be enabled
6. Open a PDF in Free tier → save → open the saved file in another viewer → expect a "trial watermark" visible on pages

**Store/WASM call to verify watermark:**
```js
store.editor.apply_trial_watermark() // if exposed as WASM binding
```

---

## Regression Checks After Each Feature Test

After testing each feature, verify these don't break:
- Page navigation (Previous/Next page buttons)
- Zoom In/Out (Ctrl+= and Ctrl+-)
- Undo/Redo (Ctrl+Z / Ctrl+Shift+Z) — especially after annotations and text edits
- Save → re-open the saved file (self-round-trip test)
- No console errors in browser devtools

---

## Quick Test Checklist

| Feature | UI Exists? | Testable Now? | Key Step |
|---|---|---|---|
| AES-256 decrypt | Partial (needs password prompt check) | Yes | Open `encrypted_aes256.pdf`, enter `test` |
| Full-text search | Yes (`SearchBar.vue`) | Yes | Open multipage.pdf, search known word |
| Form fill | No (`FormFields.vue` missing) | Console only | `JSON.parse(store.editor.get_form_fields())` |
| Annotation flatten | Yes (`AnnotationOverlay.vue`) | Yes | Add highlight → flatten → re-render |
| Page extract | Needs menu check | Partial | `store.editor.extract_pages(0, 2)` in console |
| Licensing | Depends on UI gates | Partial | Check if Pro features are disabled in Free mode |

---

## Notes on Missing Test Automation

Automated UI tests (Playwright e2e) are planned for Phase 2 (`phase/fe-phase2-e2e-testing.md`). To set up Vitest for unit tests now:

```bash
cd web-editor
pnpm add -D vitest @vue/test-utils jsdom @vitest/ui
# Add to package.json scripts: "test": "vitest"
```

Unit test target for SearchBar.vue: mock `usePdfStore`, assert `debouncedSearch` does not fire with < 2 chars.
