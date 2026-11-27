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
- `CONTACT_EMAIL = 'contact@lynx-lab.org'` is a placeholder (Buy Pro / Contact sales are mailto links). No web3forms key exists in BrandingPage (it reads `VITE_WEB3FORMS_KEY`), so no form was built.
- `PAYMENT_URL = ''` (Buy Pro uses it when set).
- `FREE_APP_LICENSE_KEY = ''` (/app stays view-only with the "not configured" notice until set; mint a Pro key locked to recto.lynx-lab.org with `keygen`).
- `QUOTA_URL = '/quota'` (same-origin; the Worker must be routed on recto.lynx-lab.org/quota/*).
- `REPO_URL = null`.

## Before launch
- Rebuild `docs/public/editor/*` (pdf-editor.js, rectopdf.js, rectopdf_bg.wasm) from a clean worktree of current HEAD with `build:webapp`; the committed files are the BrandingPage copy built at `a106210` (before search `ignoreDiacritics`, before W6's format panel). Update `docs/public/demo/README.md` with the new commits.
- `docs/public/demo/rectopdf_viewer*` came from the working-tree `packages/viewer/pkg` (0.3.0); refresh when the viewer is rebuilt.
- docs `docs/docs/faq.md` says browser signing needs a custom build; docs/guide/wasm-bundle-size.md says the SDK builds include signing since 2026-11-27. The home page follows the engine (signing = Enterprise). Reconcile the FAQ text.
- Home facts: "Rust tests 1,360+": measured 1,363 passed, 1 failed (mupdf snapshot reference tool missing) with the full feature set on a clean checkout of engine 4691ce9; default features run only 628; the spec said 1,400+, which was not reproducible, sizes 3.2 MB / 4.2 MB brotli (4,156,628 B for the full SDK after the Unicode-search change, not 4.1).
- Limits box (`theme/lib/i18n.ts` `limits.items`, en + vi): update when W6 lands sign button, page tools or annotation/redaction UI.

## Known gaps
- Vietnamese: home, pricing, FAQ, compare, app, docs index and the 4 existing vi docs pages. Other docs pages fall back to English (sidebar "English only").
- Docs sidebar is grouped Start / Frameworks / Guides / Recipes (spec had Start / Guides / Recipes).
- Search in the engine takes about 2 s on the 17-page sample (runs in the worker; Cancel restarts it).
- WebKit: service-worker offline test skipped (Playwright WebKit).
- The editor tab/app use `<pdf-editor>`'s own (blue) styling; loaders inside the component are W6's.
