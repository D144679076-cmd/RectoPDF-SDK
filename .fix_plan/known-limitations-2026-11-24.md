# Known Limitations & Follow-ups — 2026-11-24

Tracked during Phase 1 (launch prep). Update status here as items close.

## PDF/A font embedding (WS1 — submodule `345b296`)

| # | Limitation | Impact | Follow-up |
|---|---|---|---|
| L1 | No font subsetting — whole TrueType face embedded (~100–200 KB per distinct face; shared across fonts using the same program) | Larger PDF/A output | Write glyf/loca subsetter (`writer::font_subset` also embeds whole faces) |
| L2 | ✅ 2026-11-28 (branch `wip/pdfa-hardening`, `fb9a5b0`) Validator `check_font_embedding` no longer exempts Standard-14 and inspects inherited resources, Form XObjects (cycle-guarded), annotation APs, Type3 resources, tiling patterns, ExtGState `/Font`, AcroForm `/DR`; Type0 judged by descendant descriptor | Behaviour change for existing callers (CHANGELOG Unreleased) | — |
| L3 | Symbol, ZapfDingbats and non-embedded Type0/CID fonts fail conversion unless the host registers a font program (`register_font`) | Conversion errors on such docs | Bundle open Symbol/Dingbats substitutes; CID embedding path |
| L4 | ✅ 2026-11-28 (`cec7990`) `resolve_strict` order: `register_font` → directory set via `set_font_directory` (native, per thread) → bundled faces | Hosts can point at a font directory | — |
| L5 | Without `/Encoding`, Standard-encoded high codes remapped via WinAnsi (PDF/A-1 forbids `/Differences` on nonsymbolic TrueType) | Rare glyph mismatches for codes 128–255 | Per-glyph cmap check / warn |
| L6 | ✅ 2026-11-28 (`05c22b2`) Converter walker also covers tiling patterns, ExtGState `/Font`, Type3 glyph resources | — | Type3 CharProcs XObjects not walked |
| L7 | ✅ 2026-11-28 (`84cce62`) `convert_to_pdfa_*` snapshots the writer pool and restores it on error (save output byte-identical) | — | — |
| L8 | Writer-only builds link the bundled font data (resolver moved from `render` to `fonts`) when referenced | Bundle size for writer-only WASM | **Measured (G5, 2026-11-26):** `wasm-no-js` (no render) = 3,767,956 B raw / 2,443,938 gzip / 2,193,222 brotli; the fonts are now 1.77 MB of brotli bundles (was 5.12 MB raw TTF; the wasm-no-js numbers above predate the single Liberation bundle, which saves a further ~0.12 MB), still linked. **Still open:** a `bundled-fonts` feature to drop them was not done (needs gating of PDF/A + text-commit paths and their tests); hosts can `register_font` but cannot yet remove the bundle |

## Pre-existing issues found in review (assigned to WS2)

| # | Issue | Status |
|---|---|---|
| P1 | `tests/tagged_ua.rs::tagged_minimal_marked_content_parses` fails at baseline `0901e73` (left 2, right 4) — not caused by WS1 | ✅ Fixed `85acd31` — test expectation was wrong (2 runs = 2 BMC + 2 BDC + 4 EMC) |
| P2 | `cargo clippy -- -D warnings` with no features fails (dead code in `fonts/predefined.rs`, `fonts/cmap.rs` when `cmaps` off) | ✅ Fixed `7034f87` (cfg-gated) |
| P3 | Plain `cargo test` (no features) doesn't compile — tests reference `writer` | ✅ Fixed `7034f87` (examples `required-features`) |
| P4 | 4 `fonts::predefined` tests fail with `--features writer` alone (need `cmaps`) | ✅ Fixed `7034f87` |
| P5 | Crate `include_bytes!` reaches outside crate root (`../commercial-fonts/...`) → cannot package for crates.io | ✅ Fixed `627b92c` — Liberation 2.1.5 (OFL) + DejaVu vendored in `assets/fonts/`; crate 4.5 MiB compressed |
| P6 | `ci.yml` has no Rust test/clippy job | ✅ Fixed `f369eee` (matrix no-features + full combo, `--all-features` clippy) |
| P7 | Uncommitted JBIG2 WIP in submodule (`src/parser/jbig2/*`, `tests/jbig2_mq.py`, +519/−150) — owner unknown, never staged. WS2 ran `cargo fmt` (not `--check`) once, so formatting of these files may have been touched | ✅ 2026-11-25 — pre-existing Phase G WIP (not from this push); saved to submodule branch `wip/jbig2-phase-g` (`ce6fafe`), removed from `main` working tree. Finish there (G9), merge only with maintainer approval |

## npm UI packages — gap vs. web-editor (found 2026-11-24)

| # | Finding | Impact |
|---|---|---|
| U1 | `@rectopdf/react` (~710 LOC) and `@rectopdf/vue` (~600 LOC) now include `PdfEditor`, a thin wrapper around `<pdf-editor>` (commit `7482930`), so text editing + save work; formatting/undo arrive with the next wrapper release; still no signing, redaction or panels | Partial editor in framework packages | Grows with editor steps E2-C2..E4 |
| U2 | Editor progress: E1 done; E2-C1 done (in-place text edit, IME, Text panel: `02d7619`, `e8b577c`); E2-C2 done 2026-11-27 (format panel, undo/redo, IME preview, Match accents); E4 done (page tools, Sign UI); **E3 done 2026-11-28** (Annotate, Forms, Redact tools as lazy chunks, engine annotation rendering, `element.ts` split; see `.doc/editor-e3-2026-11-28.md`); E5 partial (React/Vue wrappers) | Flagship editing is installable; remaining gaps are U5-U8 | Continue with E5 and the U5-U8 items |
| U5 | E3 annotations: only rectangle/ellipse resize (ink, notes, text markup only move); freehand drawing has no keyboard alternative; no stamp / free-text / link / attachment tools in the UI; word selection uses engine word spans (no DOM text layer) | Annotation tool is basic | Add resize for ink/notes, free-text tool, a selectable text layer |
| U6 | E3 forms: the UI does not run form JavaScript (the SDK has no `enable_javascript`/`run_field_action` wrappers yet, W7d added the engine side); non-Latin values are stored as UTF-8 `/V` with a Helvetica appearance; XFA-only forms unsupported; radio groups depend on `/Kids` being listed by the reader | Forms fill works for AcroForm basics | SDK wrappers for field actions, UTF-16 `/V` + font in appearances |
| U7 | E3 redaction: the engine removes whole text runs that touch a mark (over-redaction by design); password-protected files are refused in the UI; metadata/bookmarks/attachments are untouched; after Apply Undo cannot restore (history restarts) | Safe but coarse | Per-glyph redaction in the engine, redact metadata |
| U8 | `dist-webapp` now needs the whole `assets/` folder (tool chunks load lazily); the site copy step must copy `assets/*.js` (`docs-internal/van-hanh.md` updated) | Site deploy | Copy all chunks when refreshing `docs/public/editor/` |
| U3 | ✅ Fixed `d1af19d` — peer is now `@rectopdf/sdk ^0.2.0`, imports `@rectopdf/sdk/wasm`. Was: `peerDependencies: { "pdf-core": "*" }` in sdk / pdf-ui-core / pdf-react / pdf-vue points to an npm name that is never published (the wasm-pack `pkg/`); pdf-react/pdf-vue depend on `workspace:*` | `npm install` of the UI packages would fail as-is |
| U4 | `@rectopdf/viewer` has no TS source — just wasm-pack output from `make wasm-viewer` | OK as engine-only package |

## Open after WS2 (publish blockers & small items)

| # | Issue | Severity | Fix |
|---|---|---|---|
| R1 | `publish.yml` npm job runs `make wasm-sdk` → `wasm-render` needs QuickJS C + wasi sysroot that the job doesn't install → **first real npm publish will fail** | ~~Blocker for Phase 2~~ **RESOLVED** (`35a9f19`; JS actions link without wasi imports since G4b, engine `f72ccdc`) | Add wasi-sdk setup steps (as e2e job does) or build `wasm-sdk-no-js` (drops JS actions) — done: `publish.yml` uses `.github/actions/setup-wasi` |
| R2 | **All 4** submodules (`pdf-editor-rust-core`, `pdf-app-core`, `pdf-desktop`, `pdf-mobile`) use SSH URLs; a GitHub deploy key binds to one repo, so CI cloning all four needs 4 keys or one token. Not yet checked which submodules CI actually needs | Blocker for CI | Phase 2: limit CI checkout to `pdf-editor-rust-core`, or HTTPS + fine-grained token |
| R3 | ~~sdk/viewer `npm pack` sizes measured with a copied `pkg/`~~ | **Resolved (G5, 2026-11-26)** | Measured from real `make wasm-viewer` / `make wasm-sdk` / `make wasm-sdk-no-js` output: viewer 4,879,171 B raw / 3,205,027 brotli; sdk 7,091,621 / 3,804,001; sdk-no-js 6,302,922 / 3,564,487 (single Liberation bundle). Budgets enforced by `make check-size` (+5%). See `pdf-editor-rust-core/.doc/wasm-bundle-size-2026-11-26.md` |
| R4 | One tag `vX.Y.Z` drives both publish jobs but crate = 0.3.0, npm = 0.2.0 | Medium | **RESOLVED (F3)** — separate `crate-v*` / `npm-v*` tags, version checks in `publish.yml`, `scripts/check-versions.mjs` in CI, `docs/guide/releasing.md` |
| R5 | `pdf-react` tests don't run (`vi` not imported, no `globals`); `pdf-vue` has no tests | Medium | **RESOLVED (W4b, 2026-11-27)** — react 44 tests (93% lines), vue 43 (98%), ui-core 13 (100%, previously untested); jsdom, `@rectopdf/sdk/wasm` aliased to a stub; coverage gate 80% lines / 70% branches (`npm run test:cov`). Gaps: `FormLayer` is a stub with no per-page field source (tests pin "renders nothing"), Vue `PdfViewer` never disconnects its IntersectionObserver, `usePdfRenderer` has no cancellation (both frameworks). Viewer has no TS source (e2e only). Report `.doc/npm-packages-quality-2026-11-27.md` |
| R6 | MSRV `rust-version = "1.87"` not verified with a 1.87 toolchain | Low | **RESOLVED (W4a, 2026-11-27)** — verified with real 1.87/1.88 toolchains: `signatures` needs 1.88 (`rsa 0.10` -> `sha2 0.11.2`), so `rust-version` is now 1.88; `render` also failed on <1.89 (const ref to a `OnceLock` static), fixed by making the font faces `static`. MSRV CI job `rust-msrv` added |
| R7 | `Cargo.lock` has yanked transitive `spin 0.9.8` | Low | **RESOLVED (F4)** — `spin` now 0.9.9 (not yanked); `audit` job added to CI (`.cargo/audit.toml` in the submodule holds the documented ignores: RUSTSEC-2026-0592 url, dev-only). **rsa Marvin RUSTSEC-2023-0071 RESOLVED (2026-11-26)** — `rsa` upgraded 0.9 -> 0.10 (submodule commits 1b133d1, 586448f, d8f1e2a; ignore removed, `cargo audit` clean of vulnerabilities) |
| R8 | `src/wasm/text_edit.rs` test reads `Group-3.pdf`, excluded from the package | Low | **PARTLY RESOLVED (W4a)** — tests reading `Group-3.pdf`, `Unit_1.pdf`, `vi/tieng-viet.pdf` skip when absent; `rsa_kat` vectors now packaged. **Still open:** lib unit tests cannot compile from the unpacked package because `src/license/test_key.rs` (TEST Ed25519 seed) is deliberately excluded while `license/tests.rs` and others import it; fixing needs a maintainer decision (ship the test key, or gate those tests with a build.rs cfg) |
| R7b | `PdfError::WriteError`, `InvalidStructure`, `LicenseRequired` carried no byte offset (R7 of CLAUDE.md) | Low | **RESOLVED (W4a)** — `offset: usize` added (0 when no position applies), `Display` unchanged, CHANGELOG entry |
| R9 | `pdf-ui-core` emits extensionless relative ESM imports (bundlers OK, bare Node ESM not) | Low | **RESOLVED (W4b, 2026-11-27)** — ui-core and react compile with `NodeNext` + explicit `.js`; `node scripts/check-esm.mjs` (`npm run smoke:esm` in `packages/`) imports all six built packages in bare Node (sdk/ui-core/viewer plain; editor/react/vue need a stub for `HTMLElement` + `customElements`, because the editor defines its element at import). sdk/editor/vue are vite bundles with no relative imports in dist. **CI still has to call the script after the builds.** |

## Editor E1 (`@rectopdf/editor`, commits `7886143`..`35a9f19`)

R1 (wasi sysroot in npm publish) ✅ fixed `35a9f19`.

| # | Issue | Severity | Fix |
|---|---|---|---|
| E1-1 | Engine search returns tall/wrong rects on some files (`Unit_1.pdf`) → misplaced highlights; `multipage.pdf` exact | Medium (engine) | **Resolved (G2, 2026-11-25):** highlight uses page-space font size (Tf x Tm x CTM), ascent/descent around the baseline, per-char advances. Standard-14 widths still approximate until G3. |
| E1-2 | Search was Pro-only in the engine | Resolved | ✅ Search is Free tier (engine `551d032`); editor keeps graceful error path |
| E1-3 | Test WASM build has no signature support → signature panel only unit-tested with mocked SDK | Resolved | **RESOLVED (W2, 2026-11-27):** `signatures` + `trust-roots` are in `wasm-core`, so `wasm-sdk`, `wasm-sdk-no-js` (and `wasm`/`wasm-render`) sign and verify in the browser. Viewer unchanged. Real-browser e2e: `packages/editor/e2e/tests/signing.spec.ts`, `packages/sdk/e2e/tests/signing.spec.ts`. Still open: no sign UI in `<pdf-editor>` (panel is verify-only); no Mozilla-root override API in WASM; B-T/LT/LTA against a real TSA not tested (mock transport only). |
| E1-4 | Coordinate mapping not tested for rotated pages (90/180/270) or non-zero MediaBox origin | ~~Medium~~ **RESOLVED** (Part B, engine `0b88af3`: rotation / MediaBox-origin tests) | Done: see engine commit `0b88af3` and `tests/render_rotation.rs` |
| E1-5 | Visual baselines generated on WSL without Inter font → first CI run may need `npm run e2e:update` | Low | Regenerate on CI |
| E1-6 | `npm install` of the `packages/` workspace never validated locally (sandbox denied) — first CI run is the first real test | Medium | **VALIDATED (W4b, 2026-11-27)** in a clean `git worktree` with the CI commands: `npm ci --workspaces=false` (sdk) then `npm install --ignore-scripts --no-audit --no-fund` (packages) work (500 added, ~30 s), then builds, editor `test:cov`/`size`/`lint:e2e`, react/vue/ui-core tests and `smoke:esm` all pass. Found and fixed: sdk vitest alias + fixtures pointed at gitignored `web-editor/src/pkg` (the `sdk-integration` job could not pass). **Still open:** (1) `packages/sdk/node_modules` has 4,872 files tracked in git, a root install rewrites/deletes them (the earlier "deleted tracked files"); fix is `git rm -r --cached packages/sdk/node_modules` (not done, needs maintainer go-ahead); (2) no root lockfile (`/package-lock.json` is gitignored) so installs are not reproducible; (3) `sdk-integration` CI job has no WASM build step, so `document`/`node-integration` suites need `packages/sdk/pkg` (see W4b report). |
| E1-7 | Existing `e2e` CI job uses relative `-I e2e/toolchain/bindgen-include` from submodule dir → likely broken | Medium | **RESOLVED (G4b)** — both jobs use composite action `.github/actions/setup-wasi` with `$GITHUB_WORKSPACE/e2e/toolchain/bindgen-include` |
| E1-8 | No Vietnamese/CJK PDF fixtures in repo (only `text_rtl.pdf`) | ~~Medium~~ **RESOLVED** (engine `0b88af3`: Vietnamese fixtures + tests) | Done: see engine commit `0b88af3` |
| E1-9 | Render queue dropped the low-res placeholder tier; cache holds `ImageData` | Low | Re-add if scrolling feels blank |
| E1-10 | Agent environment: Playwright install removed old `~/.cache/ms-playwright/chromium-1234`, `ffmpeg-1011`; libs placed in `~/.cache/pdfe-pw-libs` | Info | — |

## Editor E2 part C1 (text tool, basic flow)

| # | Issue | Severity | Fix |
|---|---|---|---|
| E2-1 | **Resolved 2026-11-25** (engine `beaaaeb`): `edit_session.rs`/`redact.rs` concatenated `cm` in the wrong order (CTM' = cm x CTM); Chromium's nested `cm` preamble put blocks off-page. Fixed, plus `font_size_page` for preview tile heights; tests `tests/text_edit_coords.rs`, Playwright Vietnamese edit/save/reopen. | ~~High~~ | Done |
| E2-2 | **Resolved 2026-11-25** (engine `084e412`, G3): Standard-14 fonts without `/Widths` now use the AFM tables in the interpreter, renderer and edit engine (one source: `FontWidths::base_widths`); tile/cover spans the real line. Remaining: non-Standard-14 fonts without `/Widths` still 1 em (interpreter) vs 0.5 em (editor) — see G3-1. | ~~Medium~~ | Done |
| E2-3 | Search for a query with Vietnamese diacritics (`Việt`) on `tieng-viet.pdf` reports "Search unavailable" (error from the engine), ASCII `Viet` works (76 hits). Observed once while writing C1 tests, not investigated. | Medium | **Resolved (G2, 2026-11-25):** root cause was `json_str` not escaping U+0000 (two hits on page 6 of `tieng-viet.pdf`); fixed + SDK now throws `PdfSearchError`. `Việt` = 285 hits. |
| E2-4 | IME composition is inserted when it ends (nothing is previewed while composing). | Low | **Resolved (C2, 2026-11-27):** the composing text is inserted into the engine model as a preview and replaced on every `compositionupdate`; `compositionend` leaves the final text. Chromium e2e drives a real composition via DevTools `Input.imeSetComposition`; Firefox/WebKit are covered by unit tests. See E2-5 for glyphs the font lacks. |
| E2-5 | Live preview (typing and IME) cannot draw glyphs that the block's font does not contain (e.g. `ế` in WinAnsi Helvetica): `text_edit_render_block` keeps the original render when the text is not encodable. The commit is right (Tier-3 embeds a bundled font, Playwright `vietnamese.spec.ts` searches the saved text). Fix needs a substitute-font preview plan for unencodable runs in the engine. **Test gap:** unit covers the commit refusal; no UI test asserts the preview keeps the original glyphs. | Medium | Open, engine work |
| E2-6 | Bold/italic on the original font are synthetic (stroke render mode / slant), heavy at 12 pt; after save + re-open the Bold button is not pressed again for the block (same-session re-open works). Colour/size/underline round-trip visually. **Test gap:** `format.spec.ts` checks ink and the saved screenshot, not the reopened block's Bold `aria-pressed` state. | Low | Open |
| E2-8 | Loaders: no WASM download progress, no searching progress/cancel or chunked search (SDK/engine API missing), engine calls still block the main thread (no worker); two-pass dpr render gives no measured gain for that reason. See `.doc/editor-c2-2026-11-27.md`. **Test gap:** `render-worker.spec.ts` covers the render worker; there is no search progress/cancel UI to test yet. | Medium | Open |
| E2-7 | No undo inside an open line (the engine has one history step per commit). Ctrl+Z / Undo commits the open line, then undoes it. `format.spec.ts` covers the current commit-then-undo behaviour; in-line undo has no test because the feature does not exist. | Low | Open, needs engine in-block history |
| E2-9 | **Fixed 2026-12-10:** edit box/caret used the raw `Tf` size and fixed 0.85/0.3 metrics. When `Tm`/CTM scaled the text, the box was up to 3× too tall (spanning the line above) or too short. The editor now uses `fontSizePage` for hover/fallback and the engine's page-space `ascent`/`descent` for the open block; tile placement uses the engine's descent. | **Fixed** | Unit: `text-geo.test.ts` (scaled block, metrics, tile), `text-tool.test.ts` (box + hover). UI: `e2e/tests/text-geometry.spec.ts` (Tf 20 × Tm 0.5 and Tf 10 × Tm 2, plus `vi/tieng-viet.pdf`). |

## After G1 (cm-order fix, submodule `beaaaeb`)

| # | Issue | Severity | Fix |
|---|---|---|---|
| G1-1 | **Resolved 2026-11-25** (engine `7a9614d`, G3b): redaction `text_bbox` uses the page-space font size (Tf x tm*ctm) and a flipped-y-aware box. Font-specific ascent/descent is not resolved there (see G3-2). | ~~Low~~ | Done |
| G1-2 | `cargo clippy --tests -D warnings` failed (>=17 errors no features, >=39 `--all-features`) | Low | **RESOLVED (W4a)** — `cargo clippy --all-targets -D warnings` clean for: no features; `render,ua,forms,signatures,search,crypto,trust-roots`; that + `js-actions`; `--all-features`. `--all-targets` added to the documented gate and the CI clippy steps |
| G1-3 | Local Playwright chromium needs `LD_LIBRARY_PATH=~/.cache/pdfe-pw-libs/root/usr/lib/x86_64-linux-gnu` (not the cache root) | Info | — |

### G2 follow-ups (search, 2026-11-25)
| # | Limitation | Severity | Plan |
|---|------------|----------|------|
| G2-1 | Search does not normalise Unicode: a query in NFC will not match NFD text (and vice versa) | Low-Medium | ✅ Resolved 2026-11-27 (W5b): search folds both sides to NFC through a cluster offset map (`text/fold.rs`), behind the `search` feature (`unicode-normalization`). See `pdf-editor-rust-core/.doc/search-normalization-2026-11-27.md` |
| G2-2 | No diacritic-insensitive search (`Viet` does not match `Việt`) | Low-Medium | ✅ Resolved 2026-11-27 (W5b): opt-in `ignore_diacritics` (engine `SearchOptions`, WASM `search_text_opts`, SDK `search(q, { ignoreDiacritics })`); default stays exact. Editor toggle still to be added in `packages/editor` |
| G2-3 | Words merged from genuinely overlapping spans (rare interleaved columns) can still give wide sub-word rectangles | Low | Revisit with G3 |

### G3 follow-ups (shared glyph advances, 2026-11-25)
| # | Limitation | Severity | Plan |
|---|------------|----------|------|
| G3-1 | Non-embedded fonts that are not Standard-14 (or an alias) and have no `/Widths` keep 1 em per glyph in the interpreter/renderer and 0.5 em in the editor; substitute-font hmtx is not consulted at parse time | Low-Medium | Resolve the substitute font in `font_resolver` and take `TrueTypeFont::char_width` |
| G3-2 | Redaction boxes use default ascent/descent (0.2 em below, 1 em above), not the font's own, because the rewriter has no font resources | Low | Thread page resources into `rewrite_content_stream` |
| G3-3 | Edit tile extent is floored at 0.8/0.25 em for all fonts (accent/underline safety), not exactly the font's ascent/descent | Info | Revisit if a font with taller glyphs is clipped |


## Found while reviewing G3 / G4 diagnosis (2026-11-25)

| # | Issue | Severity | Fix |
|---|---|---|---|
| T1 | R4 violations: **19 files** exceed 800 lines, largest `src/render/page_renderer.rs` 3309, `src/content/interpreter.rs` 2823, `src/wasm/text_edit.rs` 2615, `src/wasm/editor.rs` 2305, `src/parser/objects.rs` 2176 (pre-existing) | Low (maintainability) | Split by concern after launch |
| T3 | Firefox "Page crashed" in axe (`a11y.spec.ts` password-dialog test). **Root cause investigated 2026-11-27: NOT memory/leak, external Firefox content-process SIGSEGV** (details below) | Low (test flake only) | Test kept; `retries: 2` on that test only; watch on CI |
| T2 | Playwright "Vietnamese (Chromium) fixture: edit…save…reopen" runs ~33 s alone, can hit the 60 s timeout under parallel load | Low (flaky) | **RESOLVED (W4b, 2026-11-27)** — measured ~21 s alone, all of it engine work (open 3 s, 4 searches ~2 s each, commit 4.4 s, save+reopen 3.5 s); waits are already event-driven, so no assertion was cut and the test now uses `test.slow()` (180 s). Separate flake seen once under 3 workers: `viewport.spec.ts` "lazy-renders" (`wheel(1500)` did not move the page indicator); passed on rerun. |
| B1 | `make wasm-viewer` output has **no exports** (~46 KB): `mod wasm` is gated on `wasm-core`, which `wasm-viewer` does not enable → wasm-bindgen "failed to find intrinsics"; `@rectopdf/viewer` has never been usable | ~~Blocker (G4)~~ **Resolved (G4a, 2026-11-26)** | `mod wasm` gated on `any(wasm-core, wasm-viewer)`; viewer exports parse/render/text/search/outline/metadata; Rust test `tests/wasm_viewer_api.rs` + Playwright `packages/viewer/e2e` (chromium/firefox/webkit). Report `.doc/wasm-viewer-build-2026-11-26.md` |
| B2 | `make wasm-sdk` (JS actions) fails to link: QuickJS C needs ~50 libc symbols (malloc/free/realloc, string, snprintf/vsnprintf/strtod, math, gettimeofday/localtime_r, abort/__assert_fail) that wasm32-unknown-unknown lacks; wasi env vars only provide headers | **RESOLVED (G4b `f72ccdc`, 2026-11-26)** | wasi-libc `libc.a` linked lazily from `build.rs` (printf family/strtod/libm/string) + Rust `src/js/libc_shim` (heap, abort, time, no-op stdio, lock stubs). Browser test `packages/sdk/e2e` passes on chromium/firefox/webkit; wasm has no WASI imports |


### T3 investigation (2026-11-27)

Evidence (Firefox 1572 build from Playwright, WSL2, 7 GB; 25-60 repeats per variant, `--workers=1`):
- Crash is `process <content pid> exited on signal 11` (content process SIGSEGV), not an OOM kill. Content-process RSS stays below 200 MB; WASM linear memory stays at 67 pages (4 MB) across repeated encrypted/garbage opens (no leak on failed opens; failed opens return an error and create no `WasmDocument`/`WasmEditor`).
- Same rate with the engine before `cd57b20` (single brotli font bundle): 6/40 old vs 5/40 new.
- Only reproduces inside `AxeBuilder.analyze()` while the password dialog is open (about 10-25 % per run, load dependent). Not seen (0 of 200+ runs) for: garbage file + axe, valid file + axe, empty editor + axe, encrypted + correct password + axe, encrypted + Escape + axe, encrypted + 4-10 s wait without axe, encrypted + trivial `evaluate`/GC churn/large `new Function`, the same dialog markup injected without the engine, or a bare password-input page. Skipping the AES-256 R6 attempt (no `PdfEditor.open` for encrypted input) still crashed 4/60, so key derivation is not the trigger.
- Disabling Firefox's wasm optimizing JIT lowered the rate (1/40 vs 9/60) but did not remove it; disabling password-manager prefs: 3/50 vs 11/75. Neither is conclusive. No crash reporter ships with the Playwright Firefox build and no debugger is available here, so no stack was captured.
- Fixed while investigating (defensive, not the crash cause): `openSession` now frees the engine object when `DocSession` construction fails after a successful open; unit tests added. A real-UI regression test (`e2e/tests/reopen.spec.ts`) repeatedly opens encrypted, wrong-password, damaged and valid files.


## License keys (G7, 2026-11-26)

| # | Issue | Severity | Status / Fix |
|---|---|---|---|
| LIC-1 | Symmetric HMAC secret (`PDF_CORE_LICENSE_SECRET`) compiled into every binary/WASM: anyone could extract it and mint permanent Enterprise keys | Critical (release blocker) | Fixed in G7: Ed25519, only the public key ships; v1 keys rejected |
| LIC-2 | ~~Release key pair not generated (all-zero placeholder)~~ | — | ✅ 2026-11-26: maintainer generated the pair; public key `ef632505…7fec6` committed (submodule `65f4559`); verified end-to-end (real Pro key accepted in a release build, tampered key rejected); `cargo publish --dry-run` passes |
| LIC-3 | Domain lock is a client-side check on `location.hostname`; it can be patched out and no key can be revoked once issued (offline verification) | Info (by design, not DRM) | Documented in `docs/guide/licensing.md`; use short expiries for revocation-by-expiry |
| LIC-4 | (was: test key embedded by default in source builds) | Critical | Fixed: the TEST public key exists only under `cfg(test)` / feature `license-test-key`; default builds use the committed release key (placeholder => fail closed); publish guards reject the placeholder and the test feature |


## PDF JavaScript API (found 2026-11-26 — deferred past launch, plan: `js-acrobat-api-post-launch-2026-11-26.md`)

| # | Limitation | Impact |
|---|---|---|
| JS1 | **Resolved 2026-11-28 (W7d, engine af4f85e): AForm library in `src/js/aform_*.js`** — was: No Acrobat AForm functions (`AFNumber_*`, `AFPercent_*`, `AFDate_*`, `AFTime_*`, `AFSpecial_*`, `AFSimple_Calculate`, `AFRange_Validate`) in `src/js/pdf_api.rs` bootstrap | Number/date/percent fields in real forms are not formatted; their scripts throw `ReferenceError` (logged, ignored) |
| JS2 | **Resolved 2026-11-28 (W7d, engine af4f85e): `util.printf/printd/printx/scand`** — was: `util.printd`/`util.printx` return `""`; `util.printf`/`util.scand` missing | Scripts using them blank the displayed value |
| JS3 | **Resolved 2026-11-28 (W7d, engine af4f85e): real values, `f.value =` captured** — was: `doc.getField(name).value` always `""`; `f.value = x` not captured (only `setValue`) | Calculate scripts produce wrong results |
| JS4 | **Resolved 2026-11-28 (W7d, engine af4f85e): `event.target/willCommit/selStart/selEnd`, clearing; `changeEx`/`commitKey` are placeholders** — was: No `event.target`, `willCommit`, `selStart/selEnd`, `changeEx`; `event.value = ""` cannot clear a field | Keystroke scripts misbehave |
| JS5 | ~~`js_str` escapes only `\` and `"`~~ **Resolved 2026-11-26**: `js_str` and wasm `json_str` now share `str_literal::quote` (escapes `\`, `"`, all chars < U+0020, U+2028/2029); tests in `tests/js_string_escape.rs` (round-trip + injection) | Was: multiline field actions failed with `SyntaxError` |
| JS6 | **Resolved 2026-11-28 (W7d, engine af4f85e): `/Names /JavaScript` loaded** — was: Document-level `/Names /JavaScript` scripts not loaded | Helper functions defined by the form are missing |
| JS7 | **Resolved in the engine 2026-11-28 (W7d, engine af4f85e): `/CO` cascade + `commit_field_value` + `set_text_field_display`; editor wiring pending (T3)** — was: No `/AcroForm /CO` calculation cascade; format result does not update the appearance stream | Even correct JS does not change what is rendered |
| JS8 | **Open: engine entry points `WasmEditor::commit_field_value`/`run_field_action` exist, SDK/FormLayer wiring is T3** — was: `@rectopdf/sdk` TS API and `pdf-ui-core` `FormLayer` don't expose/call `enable_javascript`/`run_field_action` | JS only reachable via raw wasm bindings. **Test gap:** Forms unit/e2e tests cover values only; no editor test calls a field action. |


## Free web app + daily quota (G8, 2026-11-27)

Status: **code and local tests done; NOT deployed (Phase 2).** Commits: `603a051` (`beforeEdit` hook + `edit-blocked`), `e24aa1a` (`apps/quota-worker`), `a106210` (`build:webapp`); page in BrandingPage branch `feat/recto-landing` (`/recto/app`, `docs/recto-free-app.md`).

| # | Item | Status |
|---|---|---|
| G8-1 | The quota check runs in the page (`beforeEdit`), so a user who edits the page JS can skip it; the real protections are the domain-locked key and the server-side per-visitor count. Do not market it as tamper-proof. | Accepted limitation |
| G8-2 | KV is eventually consistent: daily count and per-minute rate limit are approximate under concurrent requests. A Durable Object would make them exact. | Accepted |
| G8-3 | The hook gates opening a text block (before any mutation). **Still open after E3:** Annotate/Forms/Redact check the license tier only (`annot/controller.ts`, `forms/controller.ts`, `redact/controller.ts`) and do not call `beforeEdit`, so the Free app's Pro key lets them edit without a quota claim. `before-edit.spec.ts` covers the text tool only. | Open; route the other edit tools through the same gate |
| G8-4 | Visitors behind a shared IP (office/CGNAT) share one quota. | Accepted |
| G8-5 | Page e2e needs a git-ignored `LICENSE_TEST` wasm (`e2e/.cache/`) and a sibling product checkout; skipped otherwise. | Documented |

Phase 2 (maintainer, in order):
1. `cd apps/quota-worker && npx wrangler login` (yourself), `npx wrangler kv namespace create QUOTA_KV`, put the id in `wrangler.toml`.
2. Set `ALLOWED_ORIGINS` (site origin) in `wrangler.toml`; `openssl rand -hex 32 | npx wrangler secret put QUOTA_SALT`; add a route on the site's domain; `npx wrangler deploy`; check `/quota/health`.
3. Mint a Pro key domain-locked to the site's domain with `keygen` (`docs/guide/licensing.md`); set `FREE_APP_LICENSE_KEY` and `QUOTA_URL` in BrandingPage `src/data/recto.ts`.
4. Rebuild and deploy the site. Mention the hashed-IP/hash-of-file processing in the privacy policy.

## OCG render fix and real MuPDF snapshot gate (2026-11-28)

| # | Item | Status |
|---|---|---|
| OC-1 | `BDC /OC` treated the `/Resources /Properties` entry as a wrapper dict with an `/OC` key; per ISO 32000-1 the entry IS the OCG or OCMD, so real PDFs showed hidden layers. The fixtures had the same mistake, hiding it. Engine and fixtures fixed; snapshot now matches MuPDF. Report: `pdf-editor-rust-core/.doc/ocg-render-fix-2026-11-28.md`. | **Resolved** |
| OC-2 | OCMD used an invented `/Operation` key instead of `/P` (`AllOn`/`AnyOn`/`AnyOff`/`AllOff`). `/P` implemented; `/Operation` kept as a fallback when `/P` is absent. | **Resolved** |
| OC-3 | The MuPDF snapshot test silently skipped pages without references, so the gate compared nothing. The test now fails when `mutool` exists but references are missing; the gate generates them and prints `SNAPSHOT-SUMMARY`; CI full leg installs `mupdf-tools` and generates them. | **Resolved** |
| OC-4 | Not implemented: OCMD `/VE` visibility expressions, `/AS` auto-state and `/Usage` (View/Print/Export) evaluation, non-default `/Configs`. Only the default config `/D` is evaluated. | Open (low) |
| OC-5 | Engine page render draws no annotations, so annotation `/OC` is not applied by the engine; hosts drawing annotations must call `annotation_visible`. | Documented |
| OC-6 | CI uses Ubuntu apt `mupdf-tools`, which may be older than the local 1.27 and shift anti-aliasing slightly; thresholds (mean 16) have headroom, but verify on first CI run. | Watch |

## Text edit: Word-style mixed-font and justified lines (2026-12-11)

Report: `pdf-editor-rust-core/.doc/text-edit-word-mixed-font-2026-12-11.md`.

| # | Item | Status |
|---|---|---|
| WM-1 | Word Vietnamese lines (simple TrueType + Type0 runs of one face) opened as one-run edit boxes. Fixed: grouping by visual face, re-keying typed text, zero `/Widths` codes are not typeable. Tests: `tests/word_mixed_font.rs`, `tests/word_mixed_font_unembedded.rs`, editor e2e "Word-style Vietnamese lines". | **Resolved** |
| WM-2 | Justified lines split where Word tightens spaces with `TJ` numbers (57.pdf: only "đến Đại học Bách khoa" was outlined). Fixed: frame width includes `TJ` numbers (`EditableFrame::tj_kern`). Tests: `tests/justified_line_kerning.rs`. | **Resolved** |
| WM-3 | Page render of 57.pdf (non-embedded Times New Roman, Type0 `/W`): the narrow space before a run that starts with an absolute `Tm` looks closed ("giới thiệuđến"), while MuPDF shows about 3.3 pt (glyph `u` ends at 407.36, `đ` starts at 410.71). Found by the agent while checking WM-2; cause not yet located (renderer glyph advance vs `/W`?). Needs a regression test before the fix (R23). | Open |
| WM-4 | Appending at the end of a block followed on the same baseline by a separate whitespace run (57.pdf trailing regular space) overlaps that run; the editor's search then sees a double space. | Open (low) |
| WM-5 | `Tc`/`Tw`/`Tz` are not part of frame widths; a producer that justifies with `Tw` can still split a line. | Open (low) |
| WM-6 | GitHub CI does not run `--features wasm-core` tests (the `edit::*` text-edit tests); `scripts/full-gate.sh` now does. | Open: add a CI step |
