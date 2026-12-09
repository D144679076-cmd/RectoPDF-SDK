# Release dependency update — Implementation Report

**Date:** 2026-12-09
**Scope:** npm release dependency security

## What Was Implemented
- Updated `pdf-editor-rust-core/Cargo.lock` to `serde_json` 1.0.157.
- Documented the security dependency update in the 0.2.0 npm changelog.

## Design Decisions
- Pinned the patched lockfile version rather than broadly updating dependencies, keeping the release change minimal.

## Test Coverage
- `cargo audit`: no vulnerabilities; existing unmaintained/yanked dependency warnings remain.
- Rust fmt, clippy (minimal and full feature sets), tests (minimal and full feature sets), and wasm32 build all passed.

## Known Limitations / Follow-up
- One earlier full-feature test run had a transient PAdES LTA assertion failure. The exact test and subsequent full-suite runs passed.
