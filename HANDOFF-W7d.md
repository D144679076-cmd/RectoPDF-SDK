# HANDOFF W7d — Acrobat JS API

Done (engine commit af4f85e in pdf-editor-rust-core): T1, T2, T4 fixture + engine tests. See `.doc/js-acrobat-api-2026-11-28.md`.
Not done: T3 wiring (SDK `enableJavaScript/commitFieldValue/runFieldAction`, `FormLayer` option), T4 real government forms, Playwright e2e, `make wasm-sdk LICENSE_TEST=1` check, `docs/guide/wasm-bundle-size.md` re-measure.

## Entry points for UI wiring (wasm)
- `editor.enable_javascript()` once (runs OpenAction scripts).
- `editor.commit_field_value(name, value) -> JSON {"rc":bool,"alerts":[..],"changes":[{"name","value","display"}]}`: on blur/Enter. Applies `/V` + formatted appearance itself; the UI shows `alerts`, re-renders the `changes` fields (display string = what to show in the input when not focused; raw value = what to show when focused). `rc:false` = nothing changed, revert the input.
- `editor.run_field_action(name, "keystroke"|"keystroke_commit"|"validate"|"format"|"calculate"|"mouseup", value, change) -> {"rc","value","alerts","modified":[{"name","value"}]}`.
- Rust: `rectopdf::js::{commit_field_value, build_context, JsContext, dispatch_with_context}`.

## Test commands
`cd pdf-editor-rust-core; export CARGO_TARGET_DIR=$HOME/.cache/w7d-target; cargo test --features js-actions --test js_aform --test js_engine_api --test js_forms_commit; cargo test --features wasm --test wasm_js_forms`
Regenerate fixtures: `python3 scripts/gen_js_actions_fixture.py`.
