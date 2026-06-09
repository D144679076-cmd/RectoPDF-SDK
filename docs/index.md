---
layout: home

hero:
  name: pdf-core
  text: Rust/WASM PDF SDK
  tagline: Open, render, annotate, edit, and redact PDFs in the browser. Built with Rust, compiled to WebAssembly — fast by default.
  image:
    src: /logo.svg
    alt: pdf-core logo
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: API Reference
      link: /api/document
    - theme: alt
      text: View on GitHub
      link: https://github.com/YOUR_ORG/pdf-core

features:
  - icon: ⚡
    title: Fast
    details: Rendered in Rust via WebAssembly. No canvas hacks or DOM-per-character workarounds. Sub-100ms page renders at 1×.
  - icon: 🧩
    title: Framework Components
    details: Drop-in &lt;PdfViewer&gt; for React 18 and Vue 3. Install @pdf-core/pdf-react or @pdf-core/pdf-vue and you're done.
  - icon: ✏️
    title: Full Editor
    details: Highlight, annotate, add text boxes, draw shapes, place images, fill forms, redact content, and reorder pages — all in the browser.
  - icon: 🔒
    title: Encrypted PDFs
    details: Open password-protected PDFs. Detect encryption before parsing with is_pdf_encrypted().
  - icon: 📦
    title: Small bundle
    details: ~900 KB brotli-compressed for the full editor. ~450 KB for the viewer-only build.
  - icon: 🏷️
    title: TypeScript-first
    details: Comprehensive .d.ts types shipped with the package. No DefinitelyTyped needed.
---
