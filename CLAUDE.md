# Recto — Claude Instructions

## Project

Rust rebuild of ONLYOFFICE PdfFile C++ module. Targets native + WASM (`wasm32-unknown-unknown`).
Crate: `rectopdf` (cdylib + rlib). Deps: nom, thiserror, flate2, weezl, log.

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
| R23 | Every reported bug gets a regression test | Any bug reported (by the maintainer, a reviewer, QA, a user, or found by an agent) must get an automated test that reproduces it before it is fixed: write the test first, see it fail, then fix and see it pass. Test at the layer where the bug lives (engine → Rust test with crafted bytes or a fixture; UI → Playwright per R19, plus a unit test). Fix and test land in the same commit; the test name or a comment points to the bug (issue #, report file, or a short description). An agent may never skip, close, or mark a reported bug "won't fix" without the maintainer's OK. If the fix does not fit in the current task, commit the failing test as `#[ignore]` / `test.fixme` with the reason and list it in the `HANDOFF-*.md` (R17) and `.fix_plan/known-limitations-*.md`. Existing regression tests may never be deleted, skipped, or weakened to make the suite pass. |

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
cargo clippy --all-targets -- -D warnings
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

<!-- rtk-instructions v2 -->
# RTK (Rust Token Killer) - Token-Optimized Commands

## Golden Rule

**Always prefix commands with `rtk`**. If RTK has a dedicated filter, it uses it. If not, it passes through unchanged. This means RTK is always safe to use.

**Important**: Even in command chains with `&&`, use `rtk`:
```bash
# ❌ Wrong
git add . && git commit -m "msg" && git push

# ✅ Correct
rtk git add . && rtk git commit -m "msg" && rtk git push
```

## RTK Commands by Workflow

### Build & Compile (80-90% savings)
```bash
rtk cargo build         # Cargo build output
rtk cargo check         # Cargo check output
rtk cargo clippy        # Clippy warnings grouped by file (80%)
rtk tsc                 # TypeScript errors grouped by file/code (83%)
rtk lint                # ESLint/Biome violations grouped (84%)
rtk prettier --check    # Files needing format only (70%)
rtk next build          # Next.js build with route metrics (87%)
```

### Test (60-99% savings)
```bash
rtk cargo test          # Cargo test failures only (90%)
rtk go test             # Go test failures only (90%)
rtk jest                # Jest failures only (99.5%)
rtk vitest              # Vitest failures only (99.5%)
rtk playwright test     # Playwright failures only (94%)
rtk pytest              # Python test failures only (90%)
rtk rake test           # Ruby test failures only (90%)
rtk rspec               # RSpec test failures only (60%)
rtk test <cmd>          # Generic test wrapper - failures only
```

### Git (59-80% savings)
```bash
rtk git status          # Compact status
rtk git log             # Compact log (works with all git flags)
rtk git diff            # Compact diff (80%)
rtk git show            # Compact show (80%)
rtk git add             # Ultra-compact confirmations (59%)
rtk git commit          # Ultra-compact confirmations (59%)
rtk git push            # Ultra-compact confirmations
rtk git pull            # Ultra-compact confirmations
rtk git branch          # Compact branch list
rtk git fetch           # Compact fetch
rtk git stash           # Compact stash
rtk git worktree        # Compact worktree
```

Note: Git passthrough works for ALL subcommands, even those not explicitly listed.

### GitHub (26-87% savings)
```bash
rtk gh pr view <num>    # Compact PR view (87%)
rtk gh pr checks        # Compact PR checks (79%)
rtk gh run list         # Compact workflow runs (82%)
rtk gh issue list       # Compact issue list (80%)
rtk gh api              # Compact API responses (26%)
```

### JavaScript/TypeScript Tooling (70-90% savings)
```bash
rtk pnpm list           # Compact dependency tree (70%)
rtk pnpm outdated       # Compact outdated packages (80%)
rtk pnpm install        # Compact install output (90%)
rtk npm run <script>    # Compact npm script output
rtk npx <cmd>           # Compact npx command output
rtk prisma              # Prisma without ASCII art (88%)
```

### Files & Search (60-75% savings)
```bash
rtk ls <path>           # Tree format, compact (65%)
rtk read <file>         # Code reading with filtering (60%)
rtk grep <pattern>      # Search grouped by file (75%). Format flags (-c, -l, -L, -o, -Z) run raw.
rtk find <pattern>      # Find grouped by directory (70%)
```

### Analysis & Debug (70-90% savings)
```bash
rtk err <cmd>           # Filter errors only from any command
rtk log <file>          # Deduplicated logs with counts
rtk json <file>         # JSON structure without values
rtk deps                # Dependency overview
rtk env                 # Environment variables compact
rtk summary <cmd>       # Smart summary of command output
rtk diff                # Ultra-compact diffs
```

### Infrastructure (85% savings)
```bash
rtk docker ps           # Compact container list
rtk docker images       # Compact image list
rtk docker logs <c>     # Deduplicated logs
rtk kubectl get         # Compact resource list
rtk kubectl logs        # Deduplicated pod logs
```

### Network (65-70% savings)
```bash
rtk curl <url>          # Compact HTTP responses (70%)
rtk wget <url>          # Compact download output (65%)
```

### Meta Commands
```bash
rtk gain                # View token savings statistics
rtk gain --history      # View command history with savings
rtk discover            # Analyze Claude Code sessions for missed RTK usage
rtk proxy <cmd>         # Run command without filtering (for debugging)
rtk init                # Add RTK instructions to CLAUDE.md
rtk init --global       # Add RTK to ~/.claude/CLAUDE.md
```

## Token Savings Overview

| Category | Commands | Typical Savings |
|----------|----------|-----------------|
| Tests | vitest, playwright, cargo test | 90-99% |
| Build | next, tsc, lint, prettier | 70-87% |
| Git | status, log, diff, add, commit | 59-80% |
| GitHub | gh pr, gh run, gh issue | 26-87% |
| Package Managers | pnpm, npm, npx | 70-90% |
| Files | ls, read, grep, find | 60-75% |
| Infrastructure | docker, kubectl | 85% |
| Network | curl, wget | 65-70% |

Overall average: **60-90% token reduction** on common development operations.
<!-- /rtk-instructions -->