# Open & Render

Load a PDF and paint the first page onto a canvas.

## From a URL

```typescript
import init, { WasmDocument, WasmRenderer } from 'pdf-core';

await init();

const response = await fetch('/sample.pdf');
const bytes = new Uint8Array(await response.arrayBuffer());
const doc = WasmDocument.parse(bytes);

console.log(`${doc.page_count()} pages`);

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const dpr = window.devicePixelRatio || 1;
const scale = 1.5;

const result = WasmRenderer.render_page(doc, 0, scale * dpr);
canvas.width  = result.width;
canvas.height = result.height;
canvas.style.width  = `${result.width  / dpr}px`;
canvas.style.height = `${result.height / dpr}px`;

canvas.getContext('2d')!.putImageData(
  new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
  0, 0,
);
result.free();
doc.free();
```

## From a file input

```typescript
document.getElementById('file-input')!.addEventListener('change', async (e) => {
  const file = (e.target as HTMLInputElement).files![0];
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = WasmDocument.parse(bytes);
  renderPage(doc, 0, canvas, 1.5);
  doc.free();
});
```

## Fit to container width

```typescript
function fitWidth(doc: WasmDocument, pageIndex: number, container: HTMLElement): number {
  const [pageWidthPt] = doc.page_size(pageIndex);
  const containerWidth = container.clientWidth;
  return containerWidth / pageWidthPt;  // scale factor
}

const scale = fitWidth(doc, 0, document.getElementById('viewer')!);
```

## From an encrypted PDF

```typescript
import { is_pdf_encrypted, WasmDocument } from 'pdf-core';

async function openPdf(url: string, password?: string): Promise<WasmDocument> {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  if (is_pdf_encrypted(bytes)) {
    if (!password) throw new Error('This PDF requires a password.');
    return WasmDocument.parse_with_password(bytes, new TextEncoder().encode(password));
  }
  return WasmDocument.parse(bytes);
}
```

## Render all pages to blobs (e.g. for preview images)

```typescript
async function renderAllPagesToBlobs(doc: WasmDocument, scale = 0.3): Promise<Blob[]> {
  const dpr = window.devicePixelRatio || 1;
  const blobs: Blob[] = [];

  for (let i = 0; i < doc.page_count(); i++) {
    const canvas = document.createElement('canvas');
    const result = WasmRenderer.render_page(doc, i, scale * dpr);
    canvas.width  = result.width;
    canvas.height = result.height;
    canvas.getContext('2d')!.putImageData(
      new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
      0, 0,
    );
    result.free();
    const blob = await new Promise<Blob>(resolve => canvas.toBlob(b => resolve(b!)));
    blobs.push(blob);
  }
  return blobs;
}
```
