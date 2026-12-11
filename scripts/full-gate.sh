#!/bin/bash
# Full local verification gate (R14/R22): Rust, WASM builds, license artifact
# checks, sizes, npm packaging, unit tests and all Playwright suites.
#
# Usage: scripts/full-gate.sh            (from the repo root)
# Logs:  ${GATE_LOG_DIR:-/tmp/rectopdf-gate}/*.log ; summary lines go to stdout.
# Needs: wasi-sdk 34 in ~/.local/share (for the QuickJS build) and the
#        Playwright browsers. Set PW_LIBS if Chromium needs extra shared libs.
set -u
R=$(cd "$(dirname "$0")/.." && pwd)
C=$R/pdf-editor-rust-core
L=${GATE_LOG_DIR:-/tmp/rectopdf-gate}
mkdir -p "$L"
F=render,ua,forms,signatures,search,crypto,trust-roots
WASI_ROOT=${WASI_SDK:-$HOME/.local/share/wasi-sdk-34.0-x86_64-linux}
export LD_LIBRARY_PATH=${PW_LIBS:-$HOME/.local/share/recto-work/pw-libs/root/usr/lib/x86_64-linux-gnu}
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1

sum() { grep -E '^test result' "$1" | awk '{p+=$4; f+=$6} END {print "passed="p" failed="f}'; }
pw() { grep -E '^\s+[0-9]+ (passed|failed|flaky)' "$1" | tr -s ' ' | tr '\n' ' '; }
# Runs "$@" with the wasi env in a subshell so it never leaks into native cargo.
wasi() {
  (
    S=$WASI_ROOT/share/wasi-sysroot
    export WASI_SDK=$WASI_ROOT LIBCLANG_PATH=$WASI_ROOT/lib CC=$WASI_ROOT/bin/clang AR=$WASI_ROOT/bin/ar
    export CFLAGS="--sysroot=$S -D__wasi__ -DEMSCRIPTEN=1 -isystem $S/include/wasm32-wasip1 -DFE_DOWNWARD=0 -DFE_UPWARD=0 --target=wasm32-unknown-unknown"
    export BINDGEN_EXTRA_CLANG_ARGS="-I $R/e2e/toolchain/bindgen-include -xc -ffreestanding -m32 --target=i386-pc-linux-gnu -D__wasi__ -DEMSCRIPTEN=1 -DFE_DOWNWARD=0 -DFE_UPWARD=0"
    "$@"
  )
}

cd "$C" || exit 1
echo "commit parent=$(git -C "$R" rev-parse --short HEAD) engine=$(git rev-parse --short HEAD)"
echo "engine dirty files: $(git status --short | wc -l)"
# MuPDF snapshot references: without them tests/snapshot.rs compares nothing.
if command -v mutool >/dev/null 2>&1; then
  bash tests/gen_snapshot_refs.sh >"$L/snapshot-refs.log" 2>&1; echo "snapshot-refs=$? ($(ls tests/fixtures/ref 2>/dev/null | wc -l) files)"
else
  echo "!!! WARNING: mutool not installed - MuPDF snapshot check is NOT being enforced (apt install mupdf-tools) !!!"
fi
cargo fmt --check >"$L/fmt.log" 2>&1; echo "fmt=$?"
for c in "" "--features $F" "--features $F,js-actions" "--all-features"; do
  cargo clippy -q --all-targets $c -- -D warnings >"$L/clippy.log" 2>&1; echo "clippy[$c]=$?"
done
for a in "" "--features $F" "--features $F,js-actions"; do
  cargo test -q $a >"$L/test.log" 2>&1; echo "test[$a] exit=$? $(sum "$L/test.log")"
done
# WasmEditor text-edit tests (open → edit → commit → save) only build with wasm-core.
cargo test -q --features wasm-core,render >"$L/test-wasm-core.log" 2>&1; echo "test[wasm-core,render] exit=$? $(sum "$L/test-wasm-core.log")"
cargo test -q --features "$F" --test snapshot snapshots_match_mupdf_reference -- --nocapture >"$L/snapshot.log" 2>&1
echo "snapshot exit=$? $(grep -h SNAPSHOT-SUMMARY "$L/snapshot.log" || echo 'SNAPSHOT-SUMMARY missing')"
cargo build -q --target wasm32-unknown-unknown >"$L/wasm32.log" 2>&1; echo "wasm32=$?"
cargo audit >"$L/audit.log" 2>&1; echo "audit=$?"
cargo publish --dry-run --allow-dirty >"$L/publish.log" 2>&1; echo "cargo_publish_dry=$?"

# Release-style builds (no LICENSE_TEST): artifact + size checks
make wasm-viewer >"$L/b-viewer.log" 2>&1; echo "make wasm-viewer=$?"
wasi make wasm-sdk >"$L/b-sdk.log" 2>&1; echo "make wasm-sdk=$?"
make wasm-sdk-no-js >"$L/b-nojs.log" 2>&1; echo "make wasm-sdk-no-js=$?"
node scripts/check-license-artifact.mjs ../packages/sdk/pkg/rectopdf_bg.wasm pkg/rectopdf_bg.wasm --release 2>&1 | tail -2
make check-size 2>&1 | tail -6

cd "$R/packages" || exit 1
npm run -s smoke:esm >"$L/esm.log" 2>&1; echo "smoke_esm=$?"
for p in sdk viewer pdf-ui-core editor pdf-react pdf-vue; do
  (cd "$p" && npm pack --dry-run >"$L/pack-$p.log" 2>&1; echo "npm pack $p=$? $(grep -E 'package size|total files' "$L/pack-$p.log" | tr -s ' ' | sed 's/npm notice//g' | tr '\n' ' ')")
done
node "$R/scripts/check-versions.mjs"

# Test-key builds for the e2e suites
cd "$C" || exit 1
make wasm-sdk-no-js LICENSE_TEST=1 >"$L/b-test-nojs.log" 2>&1; echo "make wasm-sdk-no-js LICENSE_TEST=1=$?"
wasi make wasm-sdk LICENSE_TEST=1 >"$L/b-test-sdk.log" 2>&1; echo "make wasm-sdk LICENSE_TEST=1=$?"

cd "$R/packages/sdk" && npx vitest run 2>&1 | grep -E 'Tests '
node_modules/.bin/tsc --noEmit -p . 2>/dev/null && echo sdk_tsc_ok
for p in pdf-ui-core pdf-react pdf-vue; do (cd "$R/packages/$p" && echo "$p $(npx vitest run 2>&1 | grep -E 'Tests ')"); done
cd "$R/packages/editor" || exit 1
npx vitest run --coverage 2>&1 | grep -E 'Tests |All files'
node_modules/.bin/tsc --noEmit -p . && echo editor_tsc_ok
npm run -s lint:e2e && echo lint_ok
npx playwright test --project=chromium --project=webkit --workers=3 --reporter=line >"$L/pw-editor-cw.log" 2>&1
echo "editor chromium+webkit=$? $(pw "$L/pw-editor-cw.log")"
npx playwright test --project=firefox --workers=1 --reporter=line >"$L/pw-editor-ff.log" 2>&1
echo "editor firefox=$? $(pw "$L/pw-editor-ff.log")"
cd "$R/packages/viewer" && npx playwright test --reporter=line >"$L/pw-viewer.log" 2>&1
echo "viewer=$? $(pw "$L/pw-viewer.log")"
cd "$R/packages/sdk" && npx --prefix e2e playwright test -c e2e/playwright.config.ts --reporter=line >"$L/pw-sdk.log" 2>&1
echo "sdk-e2e=$? $(pw "$L/pw-sdk.log")"
grep -hE '^\s+[0-9]+\) ' "$L"/pw-*.log | head
echo GATE_DONE
