# HANDOFF: Recto product site (docs/ VitePress)

Status 2026-11-28: all parts built and tested locally; nothing pushed or deployed (reviewer deploys to the Cloudflare Pages project `recto`).

## Commits (RustPDF-SDK, main)
- `68adc27` restructure + theme + home + demo + pricing/faq/compare/app + vi + SEO + SW
- `b5d0dfa` e2e tests (demo viewer/editor, loaders, offline)
- `fbd7c04` viewer in a Web Worker, loaders, perf report (`.doc/product-site-demo-perf-2026-11-28.md`)
- later commits: see `git log -- docs scripts/docs-*`

## Build and test
```bash
cd docs && npm run build            # -> docs/.vitepress/dist (+ llms, .md copies, sw.js)
PREVIEW_NOINDEX=1 npm run build:pages   # preview deploys: writes _headers + Disallow robots; without the env var writes neither
npm run docs:check                  # snippets type-check + rust blocks (green)
export LD_LIBRARY_PATH=$HOME/.cache/pdfe-pw-libs/root/usr/lib/x86_64-linux-gnu PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
node ../scripts/docs-serve.mjs 4173 &   # Pages-like static server (clean URLs, application/wasm, /quota stub with QUOTA_STUB=1)
npx playwright test                 # chromium + firefox + webkit; add --grep-invert "timings|scrolling" to skip perf
node ../scripts/docs-screenshots.mjs    # docs/.screenshots/*
node ../scripts/docs-lighthouse.mjs     # needs the server above
```

## Placeholders to fill (docs/.vitepress/recto.ts)
- `CONTACT_EMAIL = ''` (optional): the invented address was removed. While empty, Buy Pro, Contact sales and the footer/pricing Contact links go to `https://lynx-lab.org/#contact` in a new tab with the note "(LynxLabVN contact form)". When the maintainer supplies a real address, set it and those links become mailto.
- `PAYMENT_URL = ''` (Buy Pro uses it when set).
- `FREE_APP_LICENSE_KEY = ''` (/app stays view-only with the "not configured" notice until set; mint a Pro key locked to recto.lynx-lab.org with `keygen`).
- `QUOTA_URL = '/quota'` (same-origin; the Worker must be routed on recto.lynx-lab.org/quota/*).
- `REPO_URL = null`.

## Done 2026-11-28 (deploy prep)
- Editor + viewer assets rebuilt from a clean worktree of `d13e66f` (engine `a691f0a`), release wasm, `check-license-artifact.mjs --release` passes; render-worker chunk at `public/editor/assets/`. See `docs/public/demo/README.md`.
- Stale text fixed (signing in browser builds, limits box, FAQ sizes/editor JS 29 KB, Rust tests 1,370+: 1,374 passed, 1 failed needs external MuPDF refs).
- Full e2e green on chromium, webkit (workers=2) and firefox (workers=1). Preview output: `PREVIEW_NOINDEX=1 npm --prefix docs run build:pages` -> `docs/.vitepress/dist`.
- Still open: `docs/public/demo/viewer-worker.js` unchanged; editor tab on /app uses the component's own blue styling.

## Known gaps
- Vietnamese: home, pricing, FAQ, compare, app, docs index and the 4 existing vi docs pages. Other docs pages fall back to English (sidebar "English only").
- Docs sidebar is grouped Start / Frameworks / Guides / Recipes (spec had Start / Guides / Recipes).
- Search in the engine takes about 2 s on the 17-page sample (runs in the worker; Cancel restarts it).
- WebKit: service-worker offline test skipped (Playwright WebKit).
- The editor tab/app use `<pdf-editor>`'s own (blue) styling; loaders inside the component are W6's.
