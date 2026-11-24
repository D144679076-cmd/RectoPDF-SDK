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

## Workflow Rules (repo-wide, apply to humans and agents)

| # | Rule | Detail |
|---|------|--------|
| R13 | Outward actions need approval | Never `git push`, create tags, `cargo publish`, `npm publish`, post publicly (HN, Reddit, social), or change repo/org settings without the maintainer's explicit go-ahead. Dry-runs (`cargo publish --dry-run`, `npm pack --dry-run`) are fine. Tokens, passwords and payment details are entered by the maintainer only. |
| R14 | Roles | Implementation agents write code; a reviewing session re-reads diffs and re-runs the gates before a task counts as done. Never accept "tests pass" from a report without re-running. |
| R15 | Small bounded tasks | One agent = one well-scoped task (about a day of work or less). Split big steps into consecutive tasks. Run agents sequentially when they touch shared areas (CI, engine, submodule, lockfiles). |
| R16 | Commit per green part | Commit locally after each finished, green part so interrupted work is never lost. Stage specific files only (never `git add .`). Message style `type(scope): description`. For the submodule: commit inside `pdf-editor-rust-core` first, then commit the pointer bump in the parent. |
| R17 | Handoff files | When a task stops before the whole step is done, write `HANDOFF-<scope>.md` next to the work: what is done (+ commit hashes), exact test commands incl. environment workarounds, files to read or port from, fixtures, known issues. The next task starts from that file, not from chat history. |
| R18 | Don't touch others' WIP | Leave uncommitted changes you didn't make alone (e.g. `pdf-editor-rust-core/src/parser/jbig2/*`, `tests/jbig2_mq.py`). Never run `cargo fmt` without `--check`; never use bare `git stash`/`git checkout .`. |
| R19 | UI tests drive the real UI | Playwright tests act only as a user would (click, type, drag, file picker, drop) and verify through the UI (e.g. re-open the saved file in the editor, then check search/page count/screenshot). Calling component methods or `page.evaluate` to perform actions is forbidden in `e2e/**` and enforced by lint. Unit tests are required in addition. Each UI step also gets an exploratory pass in a real browser following the package's `manual-checklist.md`; every real bug found becomes an automated test before it is fixed. |
| R20 | Honest claims | Never publish unmeasured benchmarks or unverified claims about competitors. Mark anything unverified and keep known gaps in `.fix_plan/known-limitations-*.md`. Marketing copy may only use facts present in the verified competitive report. |
| R21 | Fixtures and licenses | Test fixtures are real files where possible, with source and license recorded in an `ATTRIBUTION.md` beside them. Vendored fonts/assets must have a redistributable license (OFL, public domain, CC BY-SA with attribution, …) and ship their license text. Large fixtures must be excluded from the published crate/package (`include`/`files` whitelist). |
| R22 | Release hygiene | Crate and npm packages version independently (`crate-v*` vs `npm-v*` tags). Every release bumps versions, updates `CHANGELOG.md`, passes the full verification gate (no-feature and full-feature combos), and `cargo publish --dry-run` + `npm pack --dry-run` for every package. |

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
