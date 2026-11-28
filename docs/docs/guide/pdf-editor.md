---
title: The <pdf-editor> web component
description: Complete reference for the Recto <pdf-editor> custom element - attributes, properties, methods, events and their detail objects, tools, keyboard shortcuts, theming, language, accessibility, error states, and an honest list of current limitations.
---

# The `<pdf-editor>` web component

`<pdf-editor>` is a framework-free custom element that opens, displays, searches, edits and saves PDF files in the browser. It uses Shadow DOM, works in plain HTML, React, Vue, Angular and Svelte, and is themeable with CSS variables. The PDF never leaves the user's device.

```html
<script type="module">
  import '@rectopdf/editor';
</script>

<pdf-editor src="/file.pdf" tools="view,text" lang="en" theme="light" zoom="fit-width" style="height: 100vh"></pdf-editor>
```

Importing `@rectopdf/editor` defines the `<pdf-editor>` tag. If you need another tag name, import `defineEditor` and call `defineEditor('my-pdf')`.

The element is `display: block`, `height: 100%` and at least 400 px tall. Give its parent a height or set `style="height: ..."` yourself.

## Attributes

All attributes are optional. They are read when the element connects and most of them are observed afterwards.

| Attribute | Values | Default | Behaviour |
|---|---|---|---|
| `src` | URL | none | PDF to open. Setting or changing it loads the new file. |
| `tools` | Comma-separated tool groups or tool ids | all registered tools | `view` shows only the Select tool; `view,text` adds Edit text. See [Tools](#tools). Changing it rebuilds the toolbar. |
| `lang` | `en`, `vi` | `en` | UI language; a region suffix such as `vi-VN` is accepted. Unknown values fall back to English. See [Language](#language). |
| `theme` | `light`, `dark` | `light` | Colour theme. Any value other than `dark` renders light. |
| `zoom` | a number (`1` = 100 %), `fit-width` or `fit` | `1` | Initial zoom. The number is clamped to 0.1 to 6. With `fit-width` the page width follows the element width. |
| `license-key` | key string | none | Recto license key. Read when a document is opened. See [Licensing](./licensing). |
| `wasm-url` | URL | the file next to the SDK | Location of the engine `.wasm` file when you self-host it. Read once, when the engine first loads. |

::: tip Only the first license key counts
A page can activate one license key. The key is activated the first time a document opens. Changing `license-key` later and opening another file raises `already_activated`. Reload the page to switch keys.
:::

## Properties and methods

```ts
import '@rectopdf/editor';

const el = document.querySelector('pdf-editor')!;

await el.load('/file.pdf');            // URL, ArrayBuffer or Uint8Array
await el.load(new Uint8Array(0), 'password'); // bytes you already have, plus an optional password
const saved = await el.save();         // Uint8Array; emits `save`
el.setTool('text');
el.undo();
el.redo();
el.goToPage(3);                        // 1-based
el.setZoom(1.5);                       // 1 = 100 %
el.zoomIn();
el.zoomOut();
el.fitWidth();
console.log(el.state.pageCount, el.state.dirty);
el.strings = { save: 'Download' };     // override UI text
const sdkEditor = el.editor;           // the @rectopdf/sdk PdfEditor, or null before a file is open
```

| Member | Description |
|---|---|
| `load(source, password?, fileName?)` | Opens a PDF from a URL string, `ArrayBuffer` or `Uint8Array`. For an encrypted file without a password, the user gets a password dialog. Resolves when the document is displayed; rejects and emits `error` on failure. `fileName` is used for the download name. |
| `save()` | Flushes any open text edit, serialises the document, emits `save`, clears the unsaved flag and resolves with the bytes. Rejects (and emits `error` with `code: "save"`) if there is no document or serialisation fails. |
| `setTool(id)` | Selects a tool. Unknown or disabled ids are ignored. |
| `undo()` / `redo()` | Steps through committed edits. |
| `goToPage(page)` | Scrolls to a page. Pages are numbered from 1 and clamped to the document. |
| `setZoom(scale)`, `zoomIn()`, `zoomOut()`, `fitWidth()` | Zoom controls. `setZoom` clamps to 0.1 to 6; the zoom buttons step through 25, 50, 75, 100, 125, 150, 200, 300 and 400 %. |
| `markDirty()` | Marks the document as having unsaved changes. |
| `state` | A read-only snapshot: `loading`, `hasDoc`, `fileName`, `pageCount`, `currentPage` (0-based), `zoom`, `fitWidth`, `tool`, `dirty`, `canUndo`, `canRedo`, `savedAt`, `query`, `matchIndex`, `matchCount`, `searchFailed`, `matchAccents`. |
| `strings` | Get or set a partial map of UI strings. Missing keys fall back to the selected language, then to English. |
| `editor` | The underlying [`PdfEditor`](../api/editor) from `@rectopdf/sdk`, or `null` when no document is open. Use it for operations the UI does not expose yet. The element owns it: do not call `free()` on it, because the element frees it when the document is replaced or the element is removed. |

## Events

Every event is a `CustomEvent` that bubbles and is composed, so you can listen on the element or on any ancestor, across the Shadow DOM boundary.

| Event | `detail` | Fired when |
|---|---|---|
| `ready` | `{ pageCount: number }` | A document is open and displayed. |
| `change` | `{ dirty: boolean, canUndo: boolean, canRedo: boolean }` | The unsaved flag or the undo/redo availability changes. |
| `save` | `{ bytes: Uint8Array }` | After `save()`, the Save PDF button or Ctrl/Cmd+S. |
| `error` | `{ error: unknown, code: string, message: string, licenseKind?: string }` | Something failed. See the table below. |
| `pagechange` | `{ page: number, pageCount: number }` | The page nearest the top of the viewport changes. `page` is 1-based. |
| `edit-blocked` | `{ reason: 'denied' \| 'error', docHash: string, fileName?: string, error?: unknown }` | The `beforeEdit` hook refused (or failed) and the edit was blocked. See below. |
| `signed` | `{ bytes: Uint8Array }` | The Sign tool signed the document. The signed file has replaced the open document; use **Save PDF** to download it. |

### Error codes

The `error` event never throws on its own; it reports problems so you can show your own UI. The element also shows its own message for fatal problems.

| `code` | Meaning | Also shown in the UI |
|---|---|---|
| `fetch` | The file could not be downloaded (network error or HTTP status other than 2xx). | "The file could not be downloaded." |
| `parse` | The engine could not be loaded, or the file is damaged or not a PDF. | "The file is damaged or is not a valid PDF." |
| `password` | The password dialog was submitted with a wrong password. | Inline "Incorrect password" message |
| `save` | Serialising the document failed, or `save()` was called with no document. | None |
| `license` | The license key was rejected. `detail.licenseKind` holds the reason (`expired`, `wrong_domain`, `domain_unavailable`, `v1_format`, `bad_signature`, `no_release_key`, `malformed`, `already_activated`, `unknown`). | License banner (see below) |
| `render` | A page could not be drawn, or the text tool hit an engine error. | None |
| `search` | The search could not run. | "Search unavailable" in the toolbar |
| `pages` | A page operation (rotate, delete, move, extract) failed. | "The page operation failed." under the page tools |
| `sign` | Signing failed (unreadable key or certificate, no signature support, licence). | The reason, in the Sign panel |

```ts
import '@rectopdf/editor';

const el = document.querySelector('pdf-editor')!;

el.addEventListener('error', (e: Event) => {
  const d = (e as CustomEvent<{ code: string; message: string; licenseKind?: string }>).detail;
  if (d.code === 'license') console.warn('License problem:', d.licenseKind);
  else console.error(d.code, d.message);
});
```

### Banner and error states

- **Empty:** before a file is open, a drop-zone card invites the user to drag a PDF in or click **Open**.
- **Loading:** an "Opening PDF..." status.
- **Error:** a card with "Could not open this PDF" and the reason, plus an **Open** button.
- **Password:** a modal dialog asks for the password and keeps asking until it is right or the user cancels.
- **License banner:** when `license-key` is rejected, a red alert banner reads "License problem:" followed by a plain explanation for that reason. The editor keeps working on the Free tier (saved files carry the watermark).

## Gating edits from the host (`beforeEdit`)

`beforeEdit` is a property (not an attribute) that lets the host decide whether the user may edit the open document, for example to enforce a quota on the server. The package contains no quota logic: it only calls your hook.

```ts
const el = document.querySelector('pdf-editor')!;
const showMyBanner = (reason: string) => console.warn('edit blocked', reason);
el.beforeEdit = async ({ docHash, fileName }) => {
  // docHash: lowercase hex SHA-256 of the file bytes (crypto.subtle); fileName may be undefined
  const res = await fetch('/quota/claim', { method: 'POST', body: JSON.stringify({ docHash }) });
  return (await res.json()).allowed === true;
};
el.addEventListener('edit-blocked', (e) => {
  const { reason, docHash, fileName, error } = (e as CustomEvent).detail; // reason: 'denied' | 'error'
  showMyBanner(reason);
});
```

- The hook is awaited the first time the user tries to edit a document (opening a text block), before anything is changed. Viewing, searching and zooming never call it.
- `true` is cached for that opened document, so the hook is not called again until another document is opened. Opening the same file again calls it again with the same `docHash`; de-duplicating is the host's job.
- `false` keeps the document read-only and emits `edit-blocked` with `reason: "denied"` (each further attempt emits it again, without calling the hook). A thrown error or rejected promise does the same with `reason: "error"` (fail closed), and the next attempt retries the hook.
- The editor draws no banner for this. Show your own message next to the element when `edit-blocked` fires (the license banner is the only built-in one). If `crypto.subtle` is unavailable (non-secure context) the edit is blocked with `reason: "error"`.

## Tools

The toolbar is built from a registry. `tools` selects groups or individual tool ids.

| Tool id | Group | What it does |
|---|---|---|
| `select` | `view` | Default pointer. Scroll, search, zoom and navigate thumbnails. |
| `text` | `text` | **Edit text.** Click a line of text on the page, type, then press Enter or **Done** to apply (Esc or **Cancel** to discard). |
| `annotate` | `annotate` | **Annotate** (`A`). Highlight, underline, strike out, notes, freehand drawing, rectangles and ellipses (Pro). See [Annotations](#annotations). |
| `forms` | `forms` | **Forms.** Fill in AcroForm fields on the page (Pro). See [Forms](#forms). |
| `redact` | `redact` | **Redact.** Mark areas and permanently remove their content (Pro). See [Redaction](#redaction). |
| `sign` | `sign` | **Sign.** Digitally sign the document with your own key and certificate (Enterprise). See [Signing](#signing). |

`tools="view"` gives a read-only viewer: the page view, thumbnails, search, zoom and save, without the Edit text tool. Omit the attribute to show every registered tool.

The toolbar also has **Open**, **Undo**, **Redo**, a search box and **Save PDF**. A side panel lists the document properties (page count, PDF version, whether it is password protected, and a digital signature summary when the engine build supports it).

`registerTool(def)` adds a toolbar button for a tool you implement yourself; it only adds the button and its group, not behaviour.

### Text format panel

With the **Edit text** tool and a line open, the right panel shows the format controls (all of them are applied by the engine; nothing is faked in the browser):

| Control | Notes |
|---|---|
| Font | The families the engine can render (`availableFonts()`: Helvetica, Arial, Times New Roman, Times-Roman, Courier New, Courier, DejaVu Sans), or **Original font** |
| Size | Points, 1 to 400. Enter or leaving the field applies it |
| Colour | Colour picker |
| Bold, Italic, Underline, Strikethrough | Toggle buttons (`aria-pressed`); apply to the selection, or to the typing style when nothing is selected |
| Align left / centre / right | Per line |

A formatting change alone (no text change) counts as an edit and is saved. Every applied line, with or without formatting, is one undo step.

### Undo and redo

Undo and Redo (toolbar or keyboard) step through the committed edits recorded by the engine. If a text line is open, it is applied first (so your typing is never lost and becomes the newest step), then the step is undone. There is no per-keystroke undo inside an open line yet: press Esc to discard it instead.

### Page tools

Above the thumbnails there is a small toolbar (Pro and Enterprise licences; the engine reports the tier, the editor does not guess it). On the Free tier it is replaced by a one-line notice that page tools need a Pro license.

| Button | What it does |
|---|---|
| Rotate left / right | Turns every selected page by 90 degrees. |
| Move page up / down | Moves the selected page one place (one page selected). |
| Delete pages | Deletes the selected pages after a confirmation dialog. At least one page always stays. |
| Extract pages to a new PDF | Downloads the selected pages as `<name>-pages.pdf`. Works on the current, unsaved state. |

Select pages by clicking a thumbnail; Ctrl/Cmd+click toggles a page and Shift+click selects a range. Reorder by dragging a thumbnail (a blue line shows the drop position), with the move buttons, or with Alt+Up / Alt+Down on a focused thumbnail. Every operation is one undo step (Undo and Redo work across rotate, delete and move), marks the document as unsaved, and refreshes thumbnails, the page count and the render worker's copy. Results are announced in a live region.

Inserting pages from another PDF is not available yet: the engine can merge whole files into a new document but cannot insert pages into an open one with undo.

### Annotations

The **Annotate** tool needs a Pro licence (Free sees an upsell). Pick a sub-tool in the panel (each button exposes `aria-pressed`):

- **Highlight, Underline, Strike out:** click a word or drag across text on the page. Without a pointer, search for the text (Ctrl+F, Enter) and press **Mark current search match**. The marked text is stored as the annotation's comment.
- **Note:** click where the note goes (or press **Add at centre of page**), type the text in the panel and press **Add note** (Ctrl+Enter). Notes keep their text, Vietnamese included, through save and reopen.
- **Draw** (freehand), **Rectangle** and **Ellipse:** press and drag on the page. Rectangles and ellipses can also be placed at the centre of the page with a button.

Colour (six swatches or any colour) and opacity apply to new annotations; with an annotation selected they change it. With **Select**, click an annotation (or its entry in the **Comments** list) to select it, drag to move it, drag a handle to resize a rectangle or ellipse, use the arrow keys (Shift for 10 pt) to move it, edit its comment, and press Delete or **Delete annotation** to remove it. **Comments** lists every annotation of the document by page. All of this is undoable.

Annotations carry an appearance stream, so they are drawn by the editor's page renderer, show in thumbnails and in other PDF readers. Highlights use a multiply blend, so the text under them stays readable. Only rectangles and ellipses can be resized; ink, notes and text markup can only be moved.

### Forms

The **Forms** tool needs a Pro licence. It draws real HTML inputs over the page for every AcroForm field: text (single and multi-line), check boxes, radio groups and drop-down / list boxes; signature fields appear as a dashed placeholder that opens the Sign tool. Press Tab to move through the fields (page by page, top to bottom, left to right). The panel lists the fields in that order and can highlight them. Values are written to the PDF when you leave a field, are saved with **Save PDF**, and are undoable. Read-only fields are disabled.

The editor does not run the form's JavaScript yet (formatting, validation and calculation scripts are ignored), and non-Latin text values are shown in the input but the appearance drawn by the engine for other readers uses a Helvetica font. Pre-filled values of XFA-only forms are not supported.

### Redaction

The **Redact** tool needs a Pro licence and works in two steps. First **mark** what to remove: in **Select text** mode click a word or drag across text (or use **Mark current search match**); in **Draw area** mode drag a rectangle (or press **Mark an area at centre of page**). Marks are shown as red boxes and listed in the panel; you can remove marks, and undo/redo them (Ctrl+Z / the panel buttons) because nothing has touched the PDF yet.

Then press **Apply redactions…**. A confirmation dialog explains that the text, images and drawings under every mark are **permanently deleted** and replaced by black boxes, and asks you to tick "I understand this is permanent" before the button works (focus starts on Cancel; Esc cancels). The engine rewrites the affected pages (the content is removed from the file, not just covered), annotations under a mark are deleted too, and the document reloads. **After applying, Undo cannot restore the removed content** and the undo history starts over. Search no longer finds the redacted text.

Limits: if a line of text is only partly covered, the whole text run it belongs to is removed (over-redaction rather than leaving text behind); document properties, bookmarks and attachments are not changed; password-protected files cannot be redacted in the editor (save an unprotected copy first).

### Signing

The **Sign** tool needs an Enterprise licence (checked against what the engine reports; Pro or Free tiers see an upsell instead of the form). Choose a PKCS#8 DER private key and a DER X.509 certificate with the file pickers, optionally enter a reason and location, and either draw a rectangle on a page (visible signature) or pick **Invisible**. **Sign document** signs the current state, including unsaved edits, replaces the open document with the signed file (undo history starts over), and the Document panel then shows the verification result ("1 valid signature"). Press **Save PDF** to download it; the `signed` event also carries the bytes.

Your key and certificate never leave the device: they are read from the files only when you press Sign, passed to the engine in the browser, zeroed in memory afterwards and removed from the file pickers (also when signing fails). Nothing is logged or uploaded. A visible signature carries an appearance box ("Digitally signed", reason, location) in the file, which the editor's page view draws. PKCS#12 (`.p12`) files are not supported yet; convert them to a PKCS#8 DER key and a DER certificate (for example with `openssl`). Only RSA keys, offline PAdES B-B signing: timestamps (B-T and above) need the SDK's `signPdfWithTransport`.

### Search

Type in the toolbar search box and press Enter for the next match or Shift+Enter for the previous one. Search is plain text, case-insensitive, over all pages, available on every tier. It does not support regular expressions in the editor UI. The **Match accents** checkbox next to the search box is on by default (accents must match exactly: `Viet` does not find `Việt`); turn it off to ignore diacritics (`Viet` also finds `Việt`). Changing it clears the current result; press Enter to search again. It passes `ignoreDiacritics` to `doc.search()` and is reflected in `state.matchAccents`.

## Keyboard

| Keys | Action |
|---|---|
| Ctrl/Cmd+S | Save (downloads the file and emits `save`) |
| Ctrl/Cmd+F | Focus the search box |
| Enter / Shift+Enter in the search box | Next / previous match |
| Ctrl/Cmd+Z | Undo (ignored while typing in the search box; inside an open text line it applies the line first, see below) |
| Ctrl+Y or Ctrl/Cmd+Shift+Z | Redo (same rule) |

While the **Edit text** tool has a line open:

| Keys | Action |
|---|---|
| Enter | Apply the edit |
| Esc | Discard the edit |
| Left, Right, Home, End | Move the caret; add Shift to select |
| Ctrl/Cmd+A | Select all text in the line |
| Ctrl/Cmd+B, Ctrl/Cmd+I, Ctrl/Cmd+U | Bold, italic, underline on the selection (or the next typed text) |
| Ctrl/Cmd+Z, Ctrl+Y, Ctrl/Cmd+Shift+Z | Apply the open line, then undo / redo the document |
| Ctrl/Cmd+C, Ctrl/Cmd+X | Copy, cut |
| Backspace, Delete | Delete backward, delete forward |
| Ctrl/Cmd+Shift+Delete | Delete the whole line |
| Mouse | Click to place the caret, drag to select, double-click to select a word |

IME composition (for example Vietnamese Telex or VNI input) is supported and previewed: while you compose, the composing text is shown in the live preview and replaced on every update; the final text is inserted once when the composition ends. Glyphs that the line's font does not contain cannot be drawn in the live preview (the previous text stays visible until you apply the edit); they are embedded from a bundled font when you apply the edit.

::: info The toolbar tooltip says "Select (V)"
There is no V shortcut yet. Click the tool or call `setTool('select')`.
:::

## Theming

Set `theme="dark"` for the built-in dark palette, and override any of six CSS custom properties on the element or an ancestor:

| Variable | Controls | Light default |
|---|---|---|
| `--pdfe-accent` | Buttons, focus outlines, active tool, edit outline | `#2F4FD6` |
| `--pdfe-bg` | Area behind the pages | `#EEF0F3` |
| `--pdfe-surface` | Toolbar and panel background | `#FFFFFF` |
| `--pdfe-text` | Text colour | `#111827` |
| `--pdfe-radius` | Corner radius | `8px` |
| `--pdfe-font` | Font stack | Inter, then the system UI font |

```css
pdf-editor {
  --pdfe-accent: #0a7d5a;
  --pdfe-radius: 4px;
  --pdfe-font: 'IBM Plex Sans', system-ui, sans-serif;
}
```

The element does not follow `prefers-color-scheme` by itself. Set the `theme` attribute from your own logic if you want that. Because the content is inside a Shadow DOM, ordinary page CSS selectors do not reach it; the six variables above are the supported styling surface.

## Language

`lang="en"` (default) and `lang="vi"` ship with the package. Override or add individual strings through the `strings` property; any key you leave out falls back to the language, then to English.

```ts
import '@rectopdf/editor';

const el = document.querySelector('pdf-editor')!;
el.setAttribute('lang', 'vi');
el.strings = { save: 'Tải PDF xuống', searchPlaceholder: 'Tìm trong tài liệu' };
```

Changing `lang` or `strings` rebuilds the interface.

## Accessibility

What is implemented today, so you can judge it against your own requirements:

- The toolbar is a labelled group; tool buttons are real `<button>` elements with `aria-label`, and the active tool exposes `aria-pressed`.
- The scrolling document area is a keyboard-focusable region labelled "Document". Each page is a canvas with `role="img"` and the label "Page N". Thumbnails are buttons; the current one has `aria-current="page"`.
- Search results, zoom level and the save status are announced through `role="status"` live regions.
- The page tools are a labelled `role="toolbar"`; thumbnails expose `aria-pressed` for selection, can be reordered from the keyboard, and results are announced through a polite live region. The delete confirmation is a modal `role="alertdialog"` that starts on Cancel, traps Tab, closes on Esc and returns focus to the button that opened it.
- The password dialog is a modal `role="dialog"` with a labelled field and an inline `role="alert"` error. Errors and the license banner use `role="alert"`.
- The blinking text caret stops when the user prefers reduced motion.
- The Annotate, Redact and Forms panels use labelled groups with `aria-pressed` buttons, a polite live region for status, and keyboard alternatives to pointer drawing (add a note or shape at the centre of the page, mark the current search match). The redaction confirmation is a modal `role="alertdialog"` with a trapped Tab order that starts on Cancel. Form fields are real inputs with labels, and annotation boxes on the page are focusable and move with the arrow keys.
- The package's own end-to-end tests run an automated accessibility scan (axe-core) in Chromium, Firefox and WebKit for the idle, text-editing, annotation, redaction and form states.

Known gap: the page view is drawn on canvas without a selectable text layer, so a screen reader reads "Page N" and not the page text. If your users depend on reading the PDF with assistive technology, provide the extracted text or a tagged-PDF workflow alongside the editor.

## Current limitations

`<pdf-editor>` is an early product. This is what it does not do yet, so you can decide before you build on it.

- **Editing is limited to text.** The only editing tool is in-place text editing of an existing line, with the format panel described above. Bold and italic of the original font are drawn synthetically (an outline stroke and a slant), so bold looks heavy at small sizes, and after saving and re-opening the file the Bold button does not show the state again (the look is kept). There is no undo inside an open line (Esc discards it). The live preview cannot draw glyphs the line's font lacks (for example Vietnamese letters in a WinAnsi Helvetica line): the committed result does contain them.
- **Annotation tools are basic.** Highlight, underline, strike out, notes, ink, rectangles and ellipses are in the UI; stamps, free-text boxes, links and file attachments are not (they exist in the [SDK](../api/editor), reachable through `el.editor`). Annotations cannot be created by keyboard alone except notes, shapes and search-match markup; freehand drawing needs a pointer.
- **Forms and redaction are early.** Form fields are filled without running the form's JavaScript, and redaction removes whole text runs. Merging, splitting, adding blank pages and inserting pages from another PDF are available in code only (or, for merging, in Rust). Rotate, delete, reorder and extract are in the thumbnail sidebar (Pro) and the Sign tool is available on Enterprise (see above). Signing takes a PKCS#8 DER key and a DER certificate only (no PKCS#12) and produces offline PAdES B-B signatures. The Document panel says "Signature check unavailable" only when the loaded engine build lacks signature support, such as the viewer build.
- **Text editing edge cases.** Only characters that exist in the line's font can be typed; others are reported ("These characters are not in the font") and not inserted. A line whose font is not embedded in the PDF is edited with a bundled substitute font, and non-embedded CJK fonts fall back to a substitute that may not contain every glyph. One edit session works on one line at a time; there are no multi-line or paragraph operations.
- **PDF JavaScript is not wired into the UI.** The engine has a JavaScript runtime for form actions, but the editor UI does not run form scripts, so formatting, validation and calculation do not happen while you fill a form.
- **No selectable text layer** in the page view (see Accessibility).
- **Search** is plain text only (see [Search](#search)).
- **Unsaved-change safety** is up to you: the component does not warn before the page unloads. Listen to `change` and use `beforeunload` if you need it.
- **Free tier** saves carry a trial watermark. See [Licensing](./licensing).

If one of these blocks you, the [FAQ](../faq) and the changelog list what is planned and what has shipped.
