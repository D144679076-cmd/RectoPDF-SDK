---
title: FAQ
description: Short answers about Recto - what it is, whether files are uploaded, bundle size, browser support, licensing and price, the Rust crate and REST server, and Vietnamese and CJK text support.
---

# FAQ

## What is Recto?

Recto is a PDF SDK from LynxLabVN that runs in the browser. It has a drop-in `<pdf-editor>` web component, a TypeScript SDK (`@rectopdf/sdk`) and a Rust crate (`rectopdf`). The engine is written in Rust and compiled to WebAssembly, so parsing, rendering, text extraction, search and editing happen on the user's device. See the [product page](%%HUB_URL%%).

## Is my PDF uploaded to a server?

No. The engine runs in the user's browser and the PDF bytes stay there. Recto does not contact any Recto server: license keys are verified offline and the editor makes no analytics or telemetry calls. Two things can still cause network traffic, and both are under your control: your own code fetching the PDF from your server (the `src` attribute does a normal `fetch`), and PAdES timestamping or revocation checks, which contact the timestamp authority and certificate servers you configure.

## How big is it?

The engine is one `.wasm` file. Measured on 2026-11-28 with brotli at quality 11: the read-only viewer build is 3.2 MB, and the full SDK build is 4.2 MB. The `<pdf-editor>` JavaScript itself (without the `.wasm`) is 36 KB brotli. Most of the size is bundled fonts and character maps. The binary is loaded once and cached by the browser. Details and the method are on [WASM bundle size](./guide/wasm-bundle-size).

## Which browsers does it support?

It runs in current Chrome, Edge, Firefox and Safari. The editor's automated tests run in Chromium, Firefox and WebKit. We have not tested older browsers and make no claim about them. The page needs WebAssembly support; a strict Content-Security-Policy must allow `'wasm-unsafe-eval'`.

## Is it free? What does it cost?

The Free tier costs $0 and covers viewing, text extraction and search, but files you save are watermarked. Pro costs $150 per year, includes all editing features, removes the watermark and uses a domain-locked key. Enterprise adds PAdES signatures, PDF/A, PDF/UA, encryption and the REST API; contact us. Buy on the [pricing page](%%PRICING_URL%%) and read [Licensing](./guide/licensing) for what each tier unlocks.

## What license is the code under?

Elastic License 2.0, a source-available license. You may use Recto in your own commercial products, but you may not offer it to others as a hosted PDF service, circumvent the license-key mechanism, or remove its notices. The [Licensing](./guide/licensing#the-source-license-elastic-license-2-0) page explains it in plain words.

## Does it work with React, Vue and Next.js?

Yes. `@rectopdf/react` and `@rectopdf/vue` export a `PdfEditor` component that wraps `<pdf-editor>`, and the web component itself works in any framework. In Next.js, load it in a client component. See [React](./frameworks/react), [Vue](./frameworks/vue) and [Next.js](./frameworks/nextjs).

## What can the editor do today?

Today it opens, renders, searches and saves PDFs, handles password-protected files, and edits existing text in place with a format panel (font, size, colour, bold, italic, underline, strikethrough, alignment) and undo/redo. With a Pro key the thumbnail sidebar can rotate, delete, reorder and extract pages; with an Enterprise key the Sign tool signs the document (offline PAdES B-B). Also with a Pro key: Annotate (highlight, underline, strike-out, notes, ink, rectangles, ellipses), Forms (text, checkbox, radio and list fields) and Redact (true redaction after a confirmation step). Form JavaScript does not run in the editor yet. The [`<pdf-editor>` guide](./guide/pdf-editor#current-limitations) lists the limits.

## Can it open password-protected PDFs?

Yes, in the SDK and the editor, when the user knows the password. The editor shows a password dialog. The read-only `@rectopdf/viewer` package cannot open encrypted files.

## Can it sign PDFs?

Yes, with an Enterprise key. Signing works in Rust (`signatures` feature) and, since 2026-11-27, in the SDK's browser WebAssembly builds, which include `signatures` and `trust-roots` (the read-only viewer build does not). `<pdf-editor>` has a Sign tool for Enterprise keys: it takes a PKCS#8 DER private key and a DER certificate (PKCS#12 `.p12` files are not accepted yet) and makes an offline PAdES B-B signature; for timestamps (B-T and above) sign through the SDK with `signPdfWithTransport`. The PAdES levels B-B, B-T, B-LT and B-LTA are supported by the engine; see [PAdES signatures](./recipes/sign-pades).

## Can I use it on a server or in Rust?

Yes. The Rust crate `rectopdf` runs natively and compiles to WebAssembly. An Enterprise-only REST server, `pdf-server`, exposes render, extract, search, merge, split, redact, watermark, encrypt, optimise and PDF/A endpoints over HTTP. See the [Rust crate](./guide/rust).

## Does it support Vietnamese and CJK text?

Vietnamese is supported: the editor interface is available in Vietnamese (`lang="vi"`), and Vietnamese text can be searched (an exact-diacritic query such as `Việt` matches; `Viet` does not) and edited, as long as the PDF embeds a font containing the characters. Chinese, Japanese and Korean text renders when the PDF embeds its fonts. When a PDF refers to a CJK font without embedding it, Recto falls back to its bundled fonts (Liberation and DejaVu), which do not contain CJK glyphs, so that text may not display correctly. Right-to-left and complex scripts are shaped with HarfBuzz-compatible shaping.

## How does it compare with other PDF libraries?

We have not benchmarked Recto against other libraries and do not publish comparisons we cannot verify. The sizes we quote are measured and reproducible, and known gaps are documented on the [limitations](./guide/pdf-editor#current-limitations) section.

## Where do I get help?

Use the contact options on the [Recto page](%%HUB_URL%%). Include the package version, the browser and the error `code` or message.
