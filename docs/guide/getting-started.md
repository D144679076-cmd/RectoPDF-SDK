---
title: Getting started in 5 minutes
description: Install @rectopdf/editor, add the <pdf-editor> element to a page, open a PDF, save it, and add a license key. Works in plain HTML and in any bundler.
---

# Getting started in 5 minutes

You can have a working PDF editor in a web page with one npm install and one HTML tag. Recto runs entirely in the browser: the PDF is read, rendered, edited and saved on the user's device and is never uploaded to a server.

## 1. Install

`@rectopdf/editor` is the `<pdf-editor>` web component. It needs `@rectopdf/sdk` (the engine and its WebAssembly file) as a peer dependency, so install both:

::: code-group

```sh [npm]
npm install @rectopdf/editor @rectopdf/sdk
```

```sh [pnpm]
pnpm add @rectopdf/editor @rectopdf/sdk
```

```sh [yarn]
yarn add @rectopdf/editor @rectopdf/sdk
```

:::

## 2. Add the element

Import the package once (it registers the `<pdf-editor>` custom element), then use the tag. Give it a height; it fills its parent's width.

```html
<script type="module">
  import '@rectopdf/editor';
</script>

<pdf-editor src="/sample.pdf" style="height: 100vh"></pdf-editor>
```

With a bundler such as Vite, put the `import '@rectopdf/editor';` line in your entry file. No bundler plugin is needed: the engine's `.wasm` file is referenced with `new URL('rectopdf_bg.wasm', import.meta.url)`, which Vite, webpack 5 and Next.js handle as an asset. See [Installation and bundlers](./installation) for the details and for self-hosting the `.wasm` file.

## 3. Open a PDF

There are four ways to open a file. All of them show the same page view with thumbnails, search and zoom.

```ts
import '@rectopdf/editor';

const editor = document.querySelector('pdf-editor')!;

// a. from a URL (same as the `src` attribute)
await editor.load('/sample.pdf');

// b. from bytes you already have
const bytes = new Uint8Array(await (await fetch('/other.pdf')).arrayBuffer());
await editor.load(bytes, undefined, 'other.pdf');

// c. an encrypted file: pass the password, or omit it and the user sees a password dialog
await editor.load('/secret.pdf', 'correct horse');
```

d. The user can also click **Open** in the toolbar or drag a PDF onto the editor.

## 4. Save

The **Save PDF** button and the Ctrl+S / Cmd+S shortcut download the edited file. In code, call `save()` or listen for the `save` event:

```ts
import '@rectopdf/editor';

const editor = document.querySelector('pdf-editor')!;

editor.addEventListener('save', (e) => {
  const { bytes } = (e as CustomEvent<{ bytes: Uint8Array }>).detail;
  console.log(`saved ${bytes.length} bytes`);
});

const bytes = await editor.save(); // also emits `save`
```

`save()` returns the PDF as a `Uint8Array`. It does not upload anything: what you do with the bytes (download, `fetch` to your own backend) is up to your code.

::: warning The Free tier watermarks saved files
Without a license key, every saved file gets a diagonal trial watermark on each page. Viewing, searching and text extraction are not affected. Add a key (next step) to remove it.
:::

## 5. Add a license key

Buy a Pro key from [the Recto pricing page](%%PRICING_URL%%). Pro is $150 per year and removes the watermark. Then pass the key as an attribute:

```html
<pdf-editor src="/sample.pdf" license-key="PDL..." style="height: 100vh"></pdf-editor>
```

Keys are checked offline in the browser (no license server, no network call). A key can be locked to your domain; see [Licensing](./licensing) for domain locks, localhost development keys, expiry and the error codes. If the key is rejected the editor shows a banner and fires an `error` event with `code: "license"`.

## 6. React to events

```ts
import '@rectopdf/editor';

const editor = document.querySelector('pdf-editor')!;

editor.addEventListener('ready', (e) => {
  const { pageCount } = (e as CustomEvent<{ pageCount: number }>).detail;
  console.log(`opened, ${pageCount} pages`);
});

editor.addEventListener('error', (e: Event) => {
  const { code, message } = (e as CustomEvent<{ code: string; message: string }>).detail;
  console.warn(code, message);
});
```

The full list of events, attributes and methods is in the [`<pdf-editor>` guide](./pdf-editor).

## What this editor does and does not do yet

Today `<pdf-editor>` is a viewer with search, zoom, thumbnails, in-place text editing and saving. Text formatting, annotation tools, signing and page operations are not in the UI yet. Read [Current limitations](./pdf-editor#current-limitations) before you plan around a feature. The low-level [SDK](../api/editor) has many more operations (annotations, forms, redaction, page management) that you can call from your own code.

## Next steps

- [`<pdf-editor>` guide](./pdf-editor): attributes, events, theming, keyboard, accessibility.
- [React](../frameworks/react), [Vue](../frameworks/vue), [Next.js](../frameworks/nextjs): use the editor in your framework.
- [Low-level SDK](../api/document): open, render, search and edit PDFs from your own code.
- [Licensing](./licensing) and the [FAQ](../faq).
