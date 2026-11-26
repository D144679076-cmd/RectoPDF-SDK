#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# UI E2E pipeline (Playwright drives Chrome via CDP)
#
#   1. Ensure toolchain (wasm-pack, wasi-sdk — needed by rquickjs-sys)
#   2. Rebuild WASM pkg into web-editor/src/pkg when stale
#   3. Ensure node deps (web-editor, e2e)
#   4. Run Playwright (default: chromium; override with E2E_BROWSER=firefox)
#   5. Generate Markdown report → .doc/e2e-report-<date>.md
#
# Usage:  ./run.sh [playwright args...]
#         ./run.sh tests/search.spec.ts        # single spec
#         ./run.sh --headed                    # visible browser
#         E2E_SKIP_WASM=1 ./run.sh             # skip WASM rebuild check
# Exit:   Playwright's exit code (report is still written on failure)
# ─────────────────────────────────────────────────────────────────────────────
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
E2E="$ROOT/e2e"
BROWSER="${E2E_BROWSER:-chromium}"

log() { echo -e "\033[1;34m[e2e]\033[0m $*"; }
die() { echo -e "\033[1;31m[e2e]\033[0m $*" >&2; exit 1; }

# ── toolchain ────────────────────────────────────────────────────────────────
command -v cargo >/dev/null 2>&1 || die "cargo not found in PATH"
if ! command -v wasm-pack >/dev/null 2>&1; then
  if [ -x "$HOME/.cargo/bin/wasm-pack" ]; then
    export PATH="$HOME/.cargo/bin:$PATH"
  else
    die "wasm-pack missing — install: cargo install wasm-pack --locked"
  fi
fi

# wasi-sdk: provides the C sysroot + libclang used when compiling QuickJS
# (rquickjs-sys) for wasm32-unknown-unknown.
WASI_SDK="${WASI_SDK:-$HOME/.local/share/wasi-sdk-34.0-x86_64-linux}"
if [ ! -x "$WASI_SDK/bin/clang" ]; then
  log "wasi-sdk not found at $WASI_SDK — downloading prebuilt 34.0 (x86_64-linux)"
  mkdir -p "$(dirname "$WASI_SDK")"
  cd "$(dirname "$WASI_SDK")" || die "cd failed"
  curl -fsSL -o wasi-sdk.tar.gz \
    "https://github.com/WebAssembly/wasi-sdk/releases/download/wasi-sdk-34/wasi-sdk-34.0-x86_64-linux.tar.gz" \
    && tar xzf wasi-sdk.tar.gz && rm wasi-sdk.tar.gz \
    || die "wasi-sdk download failed"
fi

SYSROOT="$WASI_SDK/share/wasi-sysroot"

# Bindgen stub include dir (ships with this repo).
BINDGEN_STUB_INC="$E2E/toolchain/bindgen-include"

# ── C compilation (cc crate → QuickJS sources) ──────────────────────────────
# Mimics rquickjs-sys's own wasi branch: wasi sysroot headers + EMSCRIPTEN
# ifdefs + the FE_* constants missing from the wasi fenv.h, all against the
# real wasm32 target.
CC_ARGS="--sysroot=$SYSROOT -D__wasi__ -DEMSCRIPTEN=1 -isystem $SYSROOT/include/wasm32-wasip1 -DFE_DOWNWARD=0 -DFE_UPWARD=0 --target=wasm32-unknown-unknown"

# ── bindgen (header parsing → Rust bindings) ────────────────────────────────
# bindgen drops every function declaration when clang runs with
# --target=wasm32-unknown-unknown. Workaround: override the target with
# i386 (identical ILP32 layout) as the LAST arg — it wins over the
# --target wasm32 that rquickjs-sys's build.rs always injects — and parse
# in freestanding mode with the stub stdio.h so no host libc headers are
# needed. See e2e/toolchain/bindgen-include/stdio.h for details.
BINDGEN_ARGS="-I $BINDGEN_STUB_INC -xc -ffreestanding -m32 --target=i386-pc-linux-gnu -D__wasi__ -DEMSCRIPTEN=1 -DFE_DOWNWARD=0 -DFE_UPWARD=0"

export LIBCLANG_PATH="$WASI_SDK/lib"          # bindgen uses wasi's libclang (has builtin headers)
export BINDGEN_EXTRA_CLANG_ARGS="$BINDGEN_ARGS"
export CC="$WASI_SDK/bin/clang"
export CFLAGS="$CC_ARGS"
export AR="$WASI_SDK/bin/ar"

# Browser system libraries (nspr/nss/alsa) — extracted locally when no sudo.
# See e2e/toolchain/README.md.
LOCAL_LIBS="$HOME/.local/playwright-libs/usr/lib/x86_64-linux-gnu"
if [ -d "$LOCAL_LIBS" ]; then
  export LD_LIBRARY_PATH="$LOCAL_LIBS${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

# ── WASM pkg (stale check) ───────────────────────────────────────────────────
PKG="$ROOT/web-editor/src/pkg/rectopdf_bg.wasm"
CORE="$ROOT/pdf-editor-rust-core"
if [ -n "${E2E_SKIP_WASM:-}" ]; then
  log "Skipping WASM rebuild check (E2E_SKIP_WASM=1)"
elif [ ! -f "$PKG" ]; then
  log "WASM pkg missing — building (make wasm-render-no-js LICENSE_TEST=1, first run takes a few minutes)"
  (cd "$CORE" && make wasm-render-no-js LICENSE_TEST=1) || die "WASM build failed"
else
  if [ -n "$(find "$CORE/src" "$CORE/Cargo.toml" -newer "$PKG" -print -quit 2>/dev/null)" ]; then
    log "Rust sources newer than WASM pkg — rebuilding"
    (cd "$CORE" && make wasm-render-no-js LICENSE_TEST=1) || die "WASM build failed"
  else
    log "WASM pkg up to date"
  fi
fi

# ── node deps ────────────────────────────────────────────────────────────────
if [ ! -d "$ROOT/web-editor/node_modules" ]; then
  log "Installing web-editor dependencies"
  (cd "$ROOT/web-editor" && npm install --no-audit --no-fund) || die "web-editor npm install failed"
fi
if [ ! -d "$E2E/node_modules" ]; then
  log "Installing e2e dependencies"
  (cd "$E2E" && npm install --no-audit --no-fund) || die "e2e npm install failed"
fi

# ── visual baselines: first run creates them instead of failing ─────────────
PW_ARGS=("$@")
if [ -z "$(find "$E2E/snapshots" -name '*.png' -print -quit 2>/dev/null)" ]; then
  log "No visual baselines yet — creating them in this run (--update-snapshots)"
  PW_ARGS+=(--update-snapshots)
fi

# ── run ──────────────────────────────────────────────────────────────────────
cd "$E2E" || die "cd $E2E failed"
log "Playwright ($BROWSER): npx playwright test --project=$BROWSER ${PW_ARGS[*]:-}"
RC=0
npx playwright test --project="$BROWSER" "${PW_ARGS[@]:-}" || RC=$?

# ── report ───────────────────────────────────────────────────────────────────
log "Generating Markdown report"
node scripts/make-report.mjs || log "Report generation failed (results JSON missing?)"

if [ "$RC" -eq 0 ]; then
  log "ALL PASSED — report: .doc/e2e-report-$(date +%F).md"
else
  log "FAILED (exit $RC) — see .doc/e2e-report-$(date +%F).md and e2e/playwright-report/index.html"
fi
exit "$RC"
