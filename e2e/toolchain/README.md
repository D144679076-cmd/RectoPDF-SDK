# e2e toolchain — local, no-sudo support files

## `bindgen-include/stdio.h`

Freestanding stdio stub used when bindgen generates the rquickjs-sys
bindings for wasm32 (see `run.sh` → `BINDGEN_ARGS` and the header comment
for the full rationale: bindgen drops all function declarations under
`--target=wasm32-unknown-unknown`, so we parse with `--target=i386-pc-linux-gnu`
+ `-ffreestanding` + this stub).

## Browser system libraries (not checked in)

Playwright's chromium needs `libnspr4`, `libnss3`, `libasound2`. On machines
without passwordless sudo, they can be installed locally:

```bash
mkdir -p ~/.local/playwright-libs && cd "$(mktemp -d)"
apt-get download libnspr4 libnss3 libasound2t64
for deb in *.deb; do dpkg -x "$deb" ~/.local/playwright-libs/; done
```

`run.sh` picks the directory up automatically via `LD_LIBRARY_PATH`.
On CI / sudo machines, `npx playwright install --with-deps chromium` is enough.
