# `<pdf-editor>` E1 — exploratory QA checklist

Audience: an agent (or person) driving a real Chrome by hand. This complements the
automated suites — it targets what they cannot judge: **feel, visual polish, jank**.
Everything runs on localhost; do not sign in anywhere or upload files.

## Setup

1. From the repo root: `cd packages/editor && npm run dev` (serves on `http://127.0.0.1:5199`).
   It needs the WASM bindings in `pdf-editor-rust-core/pkg` (`make wasm-sdk-no-js` in `pdf-editor-rust-core`).
2. Open `http://127.0.0.1:5199/harness.html`.
3. Take a screenshot after **every numbered step** and name it `<step>-<short-name>.png`.
4. Record every problem in `packages/editor/e2e/qa-report-<YYYY-MM-DD>.md` as: step number, what you did,
   what you expected, what happened, severity (blocker / major / minor / cosmetic), screenshot name.

Fixture PDFs are served at `/fixtures/<name>` from `pdf-editor-rust-core/tests/fixtures`.
Open one by adding `?src=/fixtures/<name>` to the harness URL, or with the **Open** button
(the native file dialog can only be used by a person; agents should use `?src=`).

Useful URL parameters: `src`, `lang=vi`, `theme=dark`, `zoom=fit-width`, `tools=view`, `free=1` (no licence key: Free tier; search still works).

## A. First impression (empty state)

1. Load the harness with no parameters. Is the layout the same as the design: top bar, 168 px page sidebar,
   centre stage with the "Open a PDF" card, 296 px Document panel, footer? Anything cut off, overlapping or misaligned?
2. Is the accent colour (royal blue) used consistently (logo tile, Open card button, Save button, selected tool)?
3. Is *Save PDF* clearly disabled? Undo/Redo clearly disabled? The pointer should not change over disabled buttons.
4. Hover each toolbar button: is there a hover state and a tooltip (title)?
5. Resize the window to ~850 px wide: the page sidebar and the right panel must disappear, the toolbar must wrap
   cleanly (no horizontal page scroll). Resize back: both columns return.

## B. Opening files

6. `?src=/fixtures/multipage.pdf` — 3 pages, footer reads "Page 1 / 3", header shows `multipage.pdf` and "Ready".
7. Click **Open** (person only) and choose `Unit_1.pdf` (23 pages). Is there a visible "Opening…" state, or does
   the old document just replace the new one without flicker? Any blank page flashes while scrolling?
8. Drag a PDF from the desktop over the editor (person only): a dashed blue veil + "Drop the PDF to open it" must
   appear, and disappear again when you leave or drop.
9. `?src=/fixtures/encrypted_aes256.pdf` — password dialog appears, field is focused, background is dimmed.
   - Type a wrong password + Enter: red inline message, dialog stays, field text selected.
   - Press Esc: dialog closes and the empty state returns.
   - Re-open, type `test` + Enter: document opens; Document panel says "Password protected".
   - Tab inside the dialog: focus must stay trapped inside (field → Cancel → Open).
10. `?src=/fixtures/no_xref.pdf` — a red error card ("Could not open this PDF") with an Open button; nothing crashes;
    the toolbar remains usable.
11. `?src=/fixtures/does-not-exist.pdf` — error card about the download failing.
12. `?src=/fixtures/corrupt_offsets.pdf` and `corrupt_startxref.pdf` — they should open (recovered) with 1 page.

## C. Reading and scrolling (use `Unit_1.pdf`, 23 pages, and `Group-3.pdf`, 18 pages)

13. Scroll slowly with the mouse wheel: pages appear without long blank gaps. Note the *worst* blank-page flash.
14. Fling the scrollbar to the bottom and back: the UI must stay responsive; pages repaint within ~1 s.
15. Is the footer indicator always correct? It should switch to page N when roughly the top third of page N is visible,
    and show "Page 23 / 23" at the very bottom.
16. Keyboard: click the page area, then `PageDown`, `PageUp`, `Home`, `End`, arrow keys — all scroll the document.
17. Is text sharp? Zoom the browser to 200 % and (if you have one) check on a HiDPI display: no blurry canvases.

## D. Zoom

18. Footer **+**: 100 → 125 → 150 → 200 …; **−** goes back down. Check the percentage label updates every time.
19. After each zoom step the page you were reading must stay in view (no jump to another page).
20. **Fit width**: the page fills the width minus a small margin; it stays fitted if you resize the window.
21. Zoom to 400 %: horizontal scrolling inside the page area works, the page can be scrolled to its left edge.
22. Zoom out to 25 %: many pages visible, all painted, nothing overlaps.
23. While zoomed in, is the new resolution crisp after ~1 s (no permanently blurry page)?

## E. Thumbnails

24. Thumbnails appear lazily while scrolling the sidebar of `Unit_1.pdf`; none stay blank.
25. Click thumbnail 10: the page area jumps there and thumbnail 10 gets the blue outline.
26. Scroll the page area: the outlined thumbnail follows and stays visible in the sidebar.
27. Tab to a thumbnail and press Enter/Space: same as click.

## F. Search (works on both the licensed and the Free harness)

28. Type `economics` in `Unit_1.pdf` and press Enter: counter shows "1 / N", page jumps, hit highlighted in orange.
29. Enter again steps forward, Shift+Enter backwards, wrapping at the ends.
30. Is the highlight rectangle positioned over the right word? (Known engine caveat: bounds on `Unit_1.pdf` are tall
    for some hits — note which, do not file twice.) Use `multipage.pdf` + `Page 2`, where it must be exact.
31. Edit the query: highlights and counter clear immediately. Clear the box: counter empty.
32. Search for nonsense: "No results". Press Ctrl+F while the page has focus: the search box is focused.
33. With `?free=1&src=/fixtures/multipage.pdf`: search for `Page 2` works exactly as with a licence ("1 / 1", page jumps).

## G. Saving

34. Open `multipage.pdf`, click **Save PDF**: the browser downloads `multipage.pdf`; status line says "Saved at HH:MM".
35. Press Ctrl+S with the page area focused (and once with nothing focused): same download, **no** "Save page as" dialog.
36. Open the downloaded file again: same page count, search for `Page 3` finds it.
37. Open `encrypted_aes256.pdf` (password `test`) and save; the downloaded file should still open. Note what happens
    when you open it again (it will ask for a password if the engine keeps encryption).
38. Footer: no "Unsaved changes" dot is shown in E1 (nothing edits yet).

## H. Look, feel and language

39. `?lang=vi`: every visible label is Vietnamese, no clipped text, no English leftovers (except the filename).
40. `?theme=dark`: contrast is good everywhere (header, sidebar, panel, footer, dialogs). Page canvases stay white.
41. Tab through the whole UI with the keyboard: a visible focus ring on every control, a logical order
    (tools → search → Open → Save → thumbnails → page area → zoom). No keyboard trap.
42. Zoom the *browser* to 150 %: toolbar wraps, nothing overflows.
43. Does anything animate in a distracting way? Does the UI feel sluggish while scrolling a 23-page file?

## I. Documents worth trying (look for rendering/layout problems, not only crashes)

| File | Why |
|---|---|
| `text_rtl.pdf` | right-to-left text; search for Hebrew letters |
| `text_rotated.pdf`, `text_columns.pdf` | rotation / multi-column text extraction for search |
| `type3.pdf`, `mesh_patches.pdf` | exotic fonts / shading — must not crash |
| `form.pdf` | form widgets (display only in E1) |
| `ocg-layers.pdf`, `ocg-layers-locked.pdf`, `ocg-ocmd.pdf` | optional content |
| `pdf2-signed-ltv.pdf` | Document panel signature box (shows "unavailable" on the no-JS build — expected) |
| `restricted.pdf`, `pdf2-r6-utf8-password.pdf` | encrypted variants: password prompt |
| `tagged_*.pdf`, `pdf2-*.pdf` | assorted structure |
| Any Vietnamese, CJK (Chinese/Japanese/Korean) and Arabic/Hebrew PDFs you have locally | no such files are checked in — copy yours next to the fixtures or use the Open button; check glyphs render, search finds diacritics (`ệ`, `ư`), highlight alignment |

## J. E2-C1: Edit text tool (basic flow)

Use `multipage.pdf` (Helvetica, unembedded: preview glyph spacing is wide, that is the engine, not a bug), `rotated-pages.pdf`
and the Vietnamese files. Pro key is injected by the harness; with `?free=1` saved files carry the Free-tier watermark.

44. Toolbar: "Edit text" appears after Select; click it: right panel changes to "Text format" with Cancel and Done (both disabled),
    and a hint line. Select again: the Document panel returns.
45. Hover text with the tool on: a dashed blue outline follows the line under the pointer, the cursor is a text cursor; nothing
    outlined over blank paper.
46. Click a line: blue outline, blinking caret at the clicked position, Done/Cancel enabled. Double-click a word: the word is selected.
47. Type, Backspace, Delete, Left/Right (+Shift to select), Home/End (+Shift), Ctrl/Cmd+A, Ctrl/Cmd+C/X, paste (Ctrl+V): the preview
    updates after every key; selection is a translucent blue band over the text.
48. Drag inside the open line: selection follows the pointer. Click elsewhere in the same line: caret moves.
49. Enter or Done: preview closes, page re-renders with the new text, footer shows "Unsaved changes". Esc or Cancel: text is unchanged,
    nothing becomes "unsaved".
50. Click on another line while one is open: the first is committed, the second opens. Click on blank paper: commit.
51. Type a character the font lacks (e.g. a CJK character in Helvetica): a red message names the characters and the line stays open;
    Esc discards it.
52. Edit on page 2 and 3, then Save, re-open the download: all edits present, old words not found by search (single words).
53. Change zoom while a line is open: the preview re-lays out and stays on the text. Scroll away and back: still correct.
54. Rotated pages (`rotated-pages.pdf`, pages 2-4) and the MediaBox-origin page: preview text is oriented like the page, the outline sits on
    the line, caret is at the end of the text. After Done the new text is where the old was.
55. Vietnamese IME (Windows Unikey / macOS Telex / Linux ibus-bamboo): type `tieengs` -> `tiếng`: the composing text shows in the preview while you
    type (letters the font contains; others appear on Done) and is replaced on every key, the finished syllable is inserted once (never doubled) in
    Chrome, Firefox and Safari. Pressing Esc/Enter during composition belongs to the IME. Repeat with VNI (`tie6ng61`) and a CJK IME.
56. Keyboard: Ctrl+S saves and flushes the open line.
57. Vietnamese fixtures (`tests/fixtures/vi/`): known to mis-place blocks (E2-1), only check that nothing crashes.

58. Format panel: all controls are disabled and the hint says to click a line until a line is open; opening one enables them and shows its
    font, size, colour and B/I/U/S/alignment state (pressed buttons are filled with the accent colour).
59. Select a word, press Bold: the preview thickens at once; select all, change Font to Times-Roman and Courier: the face changes; set Size 36 and
    press Enter (the line does not commit), pick a red colour: the preview turns red and large. Done, Save, re-open: same look.
60. Italic, Underline, Strikethrough on part of a line (shift+arrows): only that part is decorated; moving the caret changes the pressed buttons.
    Ctrl/Cmd+B, I, U do the same from the keyboard. Align centre/right: a wider line moves accordingly.
61. Undo / Redo: after an edit the Undo button enables; Undo restores the old text and enables Redo; Redo re-applies; a new edit disables Redo.
    Ctrl/Cmd+Z, Ctrl+Y and Ctrl/Cmd+Shift+Z do the same, also while a line is open (it is applied first). A formatting-only edit is its own step.
    Check button state after every action; Undo is disabled in a fresh document and after undoing everything.
62. Search: "Match accents" is checked by default. On the Vietnamese fixture, `Viet` finds fewer hits than with it unchecked. Toggling clears the
    count; Enter searches again. Check the English and Vietnamese labels ("Khớp dấu"), keyboard focus order (search, checkbox, Open) and the tooltip.
63. Tab through the panel in the order font, size, colour, B, I, U, S, left, centre, right, Cancel, Done; each focus ring is visible. Screen reader
    announces "Bold, toggle button, pressed". Try the Vietnamese UI (`lang="vi"`) too.

## Report

At the end add a summary table (step | severity | one line) to the QA report and list anything that felt "off"
even if you are unsure — a human triages it. Each confirmed bug becomes a Playwright test before it is fixed.
