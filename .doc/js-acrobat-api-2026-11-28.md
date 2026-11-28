# Acrobat-style form JavaScript API (T1 + T2) — Implementation Report

**Date:** 2026-11-28
**Scope:** engine `src/js/**` (feature `js-actions`), `src/wasm/js_forms.rs`, `forms::set_text_field_display`

## What Was Implemented
- `src/js/context.rs`: `JsContext`/`JsField`/`build_context(doc)`: terminal AcroForm fields (full/partial name, type, `/V`, readonly/required, numeric flag), document scripts from `/Root /Names /JavaScript` (name tree with `/Kids`), `/AcroForm /CO` calculation order (tree order of fields with `/AA /C` when `/CO` is absent). Independent of the `forms` feature.
- `src/js/core.js`: `app`, `color`, `doc.getField` (real values, `value` setter, `valueAsString`, `type`, `readonly`, `required`, `setValue`, `null` for unknown), global `getField`, `event` (`target`, `name`, `change`, `willCommit`, `selStart`, `selEnd`, `rc`, ...).
- `src/js/util.js`: `util.printf` (`%d %f %s %x %X`, `,0`-`,4` separator styles, `+ space 0 # -`, width, precision), `printd` (all tokens, `\` escapes, legacy index 0-2), `scand`, `printx`.
- `src/js/aform_num.js`, `aform_date.js`: `AFNumber_*`, `AFPercent_*`, `AFDate_*` (+Ex), `AFTime_*` (+Ex), `AFSpecial_*` (+Ex), `AFSimple_Calculate` (SUM/AVG/PRD/MIN/MAX, array or comma string, prefix of a field tree), `AFRange_Validate`, `AFMakeNumber`, `AFParseDateEx`, `AFMergeChange`, `AFExactMatch`.
- `src/js/commit.rs`: `commit_field_value` = Keystroke(willCommit) -> Validate -> store -> Calculate in `/CO` order -> Format of every changed field; returns raw values and display strings (`CommitResult::to_json`).
- Engine: sloppy-mode evaluation (Acrobat scripts need it; rquickjs defaults to strict), 64 MB heap limit, interrupt budget (runaway loops stop, engine stays usable), error text via `describe()`, committed-value overrides (the editor keeps edits as pending objects so the parsed document is stale).
- `JsEvent::FieldKeystroke` gained `will_commit/sel_start/sel_end` (breaking; helpers `JsEvent::keystroke`, `keystroke_commit`); `JsActionResult.value` is `Some` when changed, including `""`.
- WASM: `WasmEditor::commit_field_value(name, value)` (new, `src/wasm/js_forms.rs`), `run_field_action` now also takes `"keystroke_commit"` and returns `modified`. `forms::set_text_field_display` draws a display string while `/V` keeps the raw value.
- Fixture generator extended: `tests/fixtures/js_forms.pdf` (qty, price, total=PRD, grand via a `/Names /JavaScript` function, date, percent, phone, range-validated score, `/CO`).

## Design Decisions
- JS library in plain JS (identical on native and wasm, no Rust bindings). Own implementation from the Acrobat API reference; pdf.js was not used or ported.
- Format never changes `/V`; the display string only goes into the appearance stream.
- `field.value` returns a number only when the field's `/AA /F` or `/K` script uses `AFNumber_`/`AFPercent_` (Acrobat-like), else a string.
- Document scripts run before every action; their alerts and field writes are dropped except for `DocOpen`.
- Non-numeric input to `AFNumber_Format` blanks the display. Typing rejections are silent; commit rejections raise an alert. Alert texts are our own wording.
- Dates use local-time getters; tests avoid DST boundaries (wasm libc shim has no DST).

## Test Coverage
- `tests/js_aform.rs` (33): every AF function and util helper, happy and error paths, including `$1,234.50`, `($3.00)`, `29/02/2024` from ISO, `31/02/2024` rejected, SUM 3.5, `January 5, 2024`, `1,234,567.89`.
- `tests/js_engine_api.rs` (13): getField values/null, numeric fields, `f.value =` capture, clearing, event properties, multiline/injection round trip, sloppy mode, script errors non-fatal, infinite loop and memory bomb contained, document scripts, override.
- `tests/js_forms_commit.rs` (8): fixture context, price formatting, qty/price -> total -> grand cascade in `/CO` order, keystroke/validate rejection, date/percent/phone, JSON shape.
- `tests/wasm_js_forms.rs` (3): `WasmEditor` commit, save, reopen: `/V` raw, appearance text formatted.
- `tests/js_string_escape.rs` adapted to the new event shape (and to `getField` returning `null` for unknown fields).

## Known Limitations / Follow-up
- T3 (SDK/editor/FormLayer wiring) not done: see the entry points in HANDOFF-W7d.md. T4 real government forms and Playwright e2e not done.
- Not implemented: `AFNumber` currency style index (`currStyle` ignored), red negative colour is only set as `event.target.textColor`, `AFDate_KeystrokeEx` does not do per-character checks, only commit-time. `event.changeEx`, `commitKey` are placeholders. Calculate runs one pass over `/CO` (no re-trigger loops).
- Only text fields get a display appearance; other types use the raw value.
- `app.response`, `this.print`, `submitForm`, timers, page actions, XFA remain out of scope.
