# JS string escaping (JS5) — Implementation Report

**Date:** 2026-11-26
**Scope:** `pdf-editor-rust-core/src/str_literal.rs`, `src/js/pdf_api.rs`, `src/wasm/mod.rs`

## What Was Implemented
- `str_literal::quote`: one escaper for JSON/JS string literals (`\`, `"`, all chars < U+0020, U+2028/2029).
- `js_str` (event bootstrap) and wasm `json_str` now delegate to it.

## Design Decisions
- JSON string syntax is a subset of JS, so one helper serves both. Module is `pub(crate)`, compiled only with `js-actions`/`wasm-core`/`wasm-viewer`.
- `js_str` was the only place in `src/js/` interpolating strings into JS source.

## Test Coverage
- `tests/js_string_escape.rs`: round-trip of value/name/change with control chars, U+2028/2029, NUL, trailing backslash (happy); injection payloads cause no alert, no field write, bootstrap still runs (error-path).

## Known Limitations / Follow-up
- Lone surrogates cannot occur in Rust `&str`; not testable.
