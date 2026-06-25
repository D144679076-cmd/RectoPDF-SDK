# pdf-core — Agent Instructions

## Project

Rust rebuild of ONLYOFFICE PdfFile C++ module. Targets native + WASM (`wasm32-unknown-unknown`).
Crate: `pdf-core` (cdylib + rlib). Deps: nom, thiserror, flate2, weezl, log.

## Knowledge Graph Cache

When answering questions about this codebase: **check `graphify-out/` first** before reading source files. If `graphify-out/` exists, treat it as the authoritative knowledge graph cache. Fall back to source files only if the needed information is absent from the cache.

## Rules

| # | Rule | Detail |
|---|------|--------|
| R1 | No Panic | All public fns return `Result<T, PdfError>`. No `unwrap()`/`expect()` outside `#[cfg(test)]`. |
| R2 | WASM-Safe | Every dep must be WASM-compatible. Run `cargo build --target wasm32-unknown-unknown` after `Cargo.toml` changes. Native-only code behind `#[cfg(not(target_arch = "wasm32"))]`. |
| R3 | Feature Flags | `render`, `writer`, `crypto`, `wasm` are optional features. Default minimal. |
| R4 | One Module = One Concern | No file >800 lines. Split at 600. `mod.rs` only declares + re-exports. |
| R5 | Test-Driven Parsers | Every `fn parse_*` needs happy-path + error-path tests with crafted bytes. |
| R6 | Integration Tests | `tests/fixtures/` with minimal.pdf, multipage.pdf, encrypted.pdf. |
| R7 | Byte-Offset Errors | Every `PdfError` variant carries `offset: usize`. |
| R8 | No unsafe Without Comment | All `unsafe` blocks need a `// SAFETY:` comment. |
| R9 | Logging Not Printing | Use `log::warn!`/`log::debug!`. Never `println!` in library code. |
| R10 | Semantic Versioning | Breaking changes bump minor (pre-1.0) with `CHANGELOG.md` entry. |
| R11 | Doc Comments | Every public function gets a `///` doc comment: what it does, parameters, return value. |
| R12 | Implementation Reports | After any module, feature, parser, or non-trivial fix — write `.doc/<scope>-<YYYY-MM-DD>.md` (see format below). |

**Before implementing:** ask if a task is ambiguous or goes beyond spec. When facing a design trade-off, present options and wait for confirmation.

## Implementation Report Format

File: `.doc/<scope>-<YYYY-MM-DD>.md` (e.g. `parser-xref-2026-05-23.md`)

```markdown
# <Scope> — Implementation Report

**Date:** YYYY-MM-DD
**Scope:** <module or feature name>

## What Was Implemented
- List of functions, types, and modules added or changed

## Design Decisions
- Each non-obvious decision with its rationale

## Test Coverage
- Test names and what they cover (happy-path / error-path)

## Known Limitations / Follow-up
- Deferred work, unhandled edge cases, or open questions
```

## Verification (run before reporting task complete)

```bash
cargo fmt --check
cargo clippy -- -D warnings
cargo test
cargo build --target wasm32-unknown-unknown
```

## Commit Style

Format: `type(scope): description` — e.g. `feat(parser): add object stream decoding`

Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`. Stage specific files, not `git add .`.

## Code Patterns

- **Errors:** `PdfError` variants with byte offset
- **Parsing:** nom combinators; return `IResult` internally, wrap in `Result<T, PdfError>` at public boundary
- **Naming:** `snake_case` fns, `PascalCase` types, `SCREAMING_SNAKE` constants
- **Modules:** one concern per file, re-export public API from `mod.rs`

## RTK (Rust Token Killer) - Token-Optimized Commands

### Golden Rule

**Always prefix commands with `rtk`**. If RTK has a dedicated filter, it uses it. If not, it passes through unchanged. This means RTK is always safe to use.

### Build & Compile
```bash
rtk cargo build
rtk cargo check
rtk cargo clippy
```

### Test
```bash
rtk cargo test
```

### Git
```bash
rtk git status
rtk git log
rtk git diff
rtk git add
rtk git commit
rtk git push
rtk git pull
```
