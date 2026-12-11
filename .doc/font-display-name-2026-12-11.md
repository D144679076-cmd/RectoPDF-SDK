# Font display names — Implementation Report

**Date:** 2026-12-11
**Scope:** engine `fonts::display_name` / `fonts::sfnt_name` / CFF names, WASM text spans, `@rectopdf/sdk` `TextSpan`/`EditBlock`, `<pdf-editor>` font picker

## What Was Implemented

Goal: show the font family a person recognises (`Arial`, `Times New Roman`) instead of the PDF `/BaseFont` PostScript name (`ABCDEF+ArialMT`, `TimesNewRomanPSMT`) or Word's generic `CIDFont+F1`, in the editor and in text extraction. `/BaseFont` is never rewritten; rendering, editing and embedding still use it.

Engine (`pdf-editor-rust-core`):
- `src/fonts/display_name.rs`: `FontDisplayInfo { base_font, display_name }`, `font_display_info(doc, font_dict)`, `font_display_info_for_resource(doc, resources, key)`. Type0 fonts are resolved through the descendant CIDFont (descriptor, embedded program, non-generic `/BaseFont`). Reads `FontFile2` (sfnt), `FontFile3` (`Type1C`/`CIDFontType0C` bare CFF, `OpenType` sfnt with a `CFF ` table) and `FontFile` (Type 1 `/FontName`). Decodes `/FontFamily` PDF text strings (UTF-16BE BOM, UTF-8 BOM, PDFDocEncoding/Latin-1).
- `src/fonts/family_name.rs` (private, re-exported from `display_name`): `friendly_family` alias table (about 55 families: Microsoft core and ClearType fonts, Adobe, Liberation/DejaVu/Noto, common CJK), `base_font_family` (subset tag + known style suffix), `strip_style_words`, `display_from_font_name`.
- `src/fonts/sfnt_name.rs`: bounds-checked OpenType `name` table reader (`sfnt_table`, `parse_name_table`, `display_name`); IDs 16 → 1 → 4 → 6, English first, Windows/Unicode UTF-16BE before Mac Roman.
- `src/fonts/cff_names.rs` (re-exported from `cff`): `CffNames`, `parse_cff_names`; `cff.rs` now parses the Name/Top DICT/String INDEX prelude once (`parse_cff_prelude`) for both glyph widths and names; `CffFont::family_name`.
- `content/interpreter.rs`: `FontStyleInfo::display_font`, filled by `resolve_font_style`.
- `editor/text_model.rs`: `EditBlock::display_font` now comes from `FontStyleInfo::display_font` (was `/BaseFont` minus the subset tag).
- `wasm/document.rs`: `extract_text_spans` JSON adds `font_key`, `base_font`, `display_font` (cached per resource key per call); `font_name` stays the resource key for existing callers (web-editor).

SDK / editor (`packages/*`, `web-editor`):
- `@rectopdf/sdk` `PdfDocument.extractTextSpans` maps the engine JSON to camelCase. This also fixes a bug: it used to cast the raw JSON, so `fontSize` and `fontName` were `undefined`. `TextSpan` gains `fontKey`, `baseFont`, `displayFont`; `fontName` is the display family.
- `PdfEditor.textEditEnter` keeps `display_font` as `EditBlock.displayFont` (it was dropped before).
- `<pdf-editor>`: `TextStatus.fontName`; the format bar's first option reads "Arial (original)" / "Arial (gốc)" (new i18n key `fmtFontOriginalNamed`) while a block is open, and "Original font" / "Phông gốc" when idle or for an unnamed font.
- `web-editor/src/types/pdf.ts`: optional `font_key`, `base_font`, `display_font` on `TextSpanData`, `display_font` on `EditBlockData`.
- Docs: `docs/docs/api/types.md`, `docs/docs/api/document.md`, `docs/docs/changelog.md` (Unreleased); engine `CHANGELOG.md` (Unreleased).

## Design Decisions

- **Embedded program first.** Real-world PDFs often carry useless `/BaseFont` values: every font in a Word export is `CIDFont+F1`…`F5` (`Unit_1.pdf`, `Group-3.pdf`). Only the embedded font's `name` table knows `Calibri`, `Arial`, `Verdana`, `Segoe UI`, `Aptos`. `/FontFamily` is second (optional and often absent), the alias table third.
- **Alias table, not blind stripping.** `MT`/`PS` are removed only to build the lookup key; unknown names keep their family part (`Foo-Bar` stays `Foo-Bar`, only known style suffixes such as `-Bold`, `,Italic`, `-Roman` are cut), so no name is invented.
- **Picker label "Arial (original)".** The picker also lists the bundled substitute families (`Arial`, `Times New Roman`, …). Labelling the original entry with the bare family would show two identical "Arial" rows that do different things (keep the embedded font vs. switch to Liberation Sans).
- **Unnamed Type3 fonts report an empty name** instead of the renderer's `Helvetica` fallback; the picker then shows "Original font", the span JSON falls back to the resource key.
- **No caching across calls.** Resolving every font of a page takes 3–7 ms native release (`truyen-kieu.pdf`: 19 fonts incl. several Noto CJK in 3.5 ms; `Unit_1.pdf`: 7.3 ms), so `extract_text_spans` caches only within one call.
- **R4 splits.** `cff_names.rs` and `family_name.rs` keep `cff.rs` (648 lines; it was 620 before) and `display_name.rs` (400) under the limits, with the public paths `cff::parse_cff_names` and `display_name::friendly_family` unchanged through re-exports.
- **The unused `WasmDocument::resolve_font_display_name`** from the earlier WIP was removed: nothing called it and the span/block JSON already carries the name.

## Test Coverage

Engine unit tests:
- `fonts::display_name`: descriptor family beats alias; alias fallback; unknown name kept; Type0 generic wrapper uses descendant; Type0 descendant descriptor; UTF-16BE `/FontFamily`; empty dict → Helvetica; Type3 with/without `/Name`; Type 1 `/FontName` happy + truncated/garbage (error path).
- `fonts::family_name`: alias table (`ArialMT`, `TimesNewRomanPS-BoldMT`, `CourierNewPSMT`, `ABCDEF+Calibri-Bold`, `Times-Roman`, `Arial,Bold`, unknown → `None`), style-suffix stripping, space-separated style words, alias-then-family order.
- `fonts::sfnt_name`: Windows family, typographic family preferred, English beats other languages, Mac Roman record, missing table, truncated table (error path), unsupported name IDs.
- `fonts::cff_names`: custom `FamilyName`, `FullName` + CID `FontName` (12 38), standard SID ignored, too-short data (error path), `parse_cff` still fails on a missing CharStrings offset after the refactor.
- `content::interpreter`: `resolve_font_style` display font (`ABCDEF+Calibri` → `Calibri`, Helvetica-BoldOblique → `Helvetica`).

Engine integration tests on real files (`tests/font_display_name.rs`):
- `generic_cid_wrapper_names_resolve_to_embedded_families` (Unit_1.pdf: Calibri, Arial, Verdana, Segoe UI; raw `/BaseFont` kept).
- `word_times_new_roman_is_named_in_full`, `subset_tag_and_style_suffix_are_dropped` (tieng-viet.pdf Liberation/DejaVu), `unknown_names_are_kept_verbatim` (text_rtl.pdf), `unknown_resource_key_is_none` (error path).
- `edit_blocks_carry_the_display_family` (feature `writer`), `wasm_text_spans_report_key_raw_and_display_names` (feature `wasm-core`).

Manual check on the maintainer's own Word file (`57.pdf`, not committed): `TimesNewRomanPSMT`, `TimesNewRomanPS-BoldMT`, `TimesNewRomanPS-BoldItalicMT` → `Times New Roman`; `BCDEEE+Calibri` → `Calibri`.

SDK (vitest, real WASM): `extractTextSpans maps spans to camelCase with key, raw and display font names` (Unit_1.pdf); `textEditEnter exposes the display font, falling back to the raw name`.

Editor: unit tests `names the block's own font in the picker as "<family> (original)", reset on close`, `keeps the generic "Original font" label when the block font has no name`; Playwright `e2e/tests/font-name.spec.ts` (open Unit_1.pdf through the file picker, double-click "Instructor", picker reads "Arial (original)" and never `CIDFont`, Cancel resets to "Original font") on Chromium, WebKit and Firefox.

## Known Limitations / Follow-up

- CFF names that use a **standard** SID (0–390) are not decoded (the standard strings table is not bundled); the Name INDEX entry or `/BaseFont` is used instead.
- Non-English-only `name` tables return the first non-English record (for example a Japanese family name), which is correct but may not match an English UI.
- The alias table covers common families only; other PostScript names show their family part unchanged (e.g. `MyriadPro-Semibold` → `Myriad Pro` via the alias, but `FooSansPro-Bold` → `FooSansPro`).
- `font_name` in the raw WASM span JSON is still the resource key (kept for the web-editor); SDK users get `fontKey`/`fontName` with clear meanings.
- This work shares engine files with the uncommitted cross-font text-edit WIP (`text_model.rs`); it was committed on its own and verified in a clean worktree, see the commit messages.
