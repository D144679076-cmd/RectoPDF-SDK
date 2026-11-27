<!-- Snippets shown on the home page tabs. This file is not published (srcExclude) but `docs:check` type-checks every block. The tab label is the text after the fence language. -->

## html

```html
<script type="module">
  import '@rectopdf/editor';
</script>

<pdf-editor src="/file.pdf" lang="en" style="height: 100vh"></pdf-editor>
```

## react

```tsx
import { PdfEditor } from '@rectopdf/react';

export function Viewer({ url }: { url: string }) {
  return (
    <PdfEditor
      src={url}
      lang="en"
      onSave={(bytes) => console.log('send', bytes.length, 'bytes to your backend')}
      style={{ height: '100vh' }}
    />
  );
}
```

## vue

```vue
<script setup lang="ts">
import { PdfEditor } from '@rectopdf/vue';

function onSave(bytes: Uint8Array) {
  console.log('saved', bytes.length);
}
</script>

<template>
  <PdfEditor src="/file.pdf" lang="en" style="height: 100vh" @save="onSave" />
</template>
```

## rust

```rust
use rectopdf::text::search_document;
use rectopdf::PdfDocument;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let doc = PdfDocument::parse(std::fs::read("input.pdf")?)?;
    println!("{} pages", doc.page_count()?);
    for hit in search_document(&doc, "invoice", false)? {
        println!("page {} at {:?}: {}", hit.page_index, hit.bounds, hit.text);
    }
    Ok(())
}
```
