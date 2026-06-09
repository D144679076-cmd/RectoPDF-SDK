# Vue 3

## Vite + Vue 3 setup

```sh
npm create vite@latest my-pdf-app -- --template vue-ts
cd my-pdf-app
npm install pdf-core @pdf-core/pdf-vue vite-plugin-wasm vite-plugin-top-level-await
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default defineConfig({
  plugins: [vue(), wasm(), topLevelAwait()],
});
```

## Drop-in `<PdfViewer>` component

```vue
<!-- App.vue -->
<script setup lang="ts">
import { ref } from 'vue'
import { PdfViewer, usePdfDocument } from '@pdf-core/pdf-vue'

const source = ref('/sample.pdf')
const { doc, loading, error } = usePdfDocument(source)
</script>

<template>
  <p v-if="loading">Loading…</p>
  <p v-else-if="error">Error: {{ error.message }}</p>
  <div v-else-if="doc" style="height: 100vh;">
    <PdfViewer :doc="doc" :show-thumbnails="true" :show-search="true" />
  </div>
</template>
```

## Low-level WASM with composables

```vue
<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { usePdfDocument } from '@pdf-core/pdf-vue'
import { WasmRenderer } from 'pdf-core'
import { getDpr } from '@pdf-core/pdf-ui-core'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const source = ref('/sample.pdf')
const { doc } = usePdfDocument(source)

watchEffect(async () => {
  // Capture reactive state synchronously before await
  const canvas = canvasRef.value
  const d = doc.value
  if (!canvas || !d) return

  const dpr = getDpr()
  const result = WasmRenderer.render_page(d, 0, 1.5 * dpr)
  canvas.width = result.width
  canvas.height = result.height
  canvas.style.width  = `${result.width  / dpr}px`
  canvas.style.height = `${result.height / dpr}px`
  canvas.getContext('2d')!.putImageData(
    new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
    0, 0,
  )
  result.free()
})
</script>

<template>
  <canvas ref="canvasRef" />
</template>
```

::: warning watchEffect and async
Vue stops tracking reactive dependencies at the first `await` boundary in a `watchEffect`. Read **all** reactive state synchronously before any `await`, as shown above.
:::

## File upload

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { PdfViewer, usePdfDocument } from '@pdf-core/pdf-vue'

const bytes = ref<Uint8Array | null>(null)
const { doc, loading } = usePdfDocument(bytes)

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) bytes.value = new Uint8Array(await file.arrayBuffer())
}
</script>

<template>
  <input type="file" accept=".pdf" @change="onFile" />
  <p v-if="loading">Parsing…</p>
  <PdfViewer v-else-if="doc" :doc="doc" />
</template>
```

## Individual components

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  PdfPage,
  PdfThumbnails,
  PdfSearchPanel,
  AnnotationLayer,
  Toolbar,
  usePdfDocument,
} from '@pdf-core/pdf-vue'

const source = ref('/sample.pdf')
const { doc } = usePdfDocument(source)
const scale = ref(1.0)
const page = ref(0)
</script>

<template>
  <div v-if="doc" style="display: flex; flex-direction: column; height: 100vh;">
    <Toolbar
      :scale="scale"
      @zoom-in="scale = Math.min(scale + 0.25, 5)"
      @zoom-out="scale = Math.max(scale - 0.25, 0.25)"
      @fit-page="scale = 1.0"
      @fit-width="scale = 1.0"
    />
    <div style="display: flex; flex: 1; overflow: hidden;">
      <aside style="width: 140px; overflow-y: auto; border-right: 1px solid #ddd;">
        <PdfThumbnails :doc="doc" :current-page="page" @page-select="page = $event" />
      </aside>
      <main style="flex: 1; overflow: auto; position: relative;">
        <PdfPage :doc="doc" :page-index="page" :scale="scale" />
        <AnnotationLayer
          :doc="doc"
          :page-index="page"
          :page-width-pt="doc.page_size(page)[0]"
          :page-height-pt="doc.page_size(page)[1]"
          :scale="scale"
        />
      </main>
    </div>
  </div>
</template>
```

## Nuxt 3

Nuxt renders on the server by default. Disable SSR for WASM components:

```vue
<!-- pages/viewer.vue -->
<script setup lang="ts">
// ClientOnly wrapper is sufficient — no extra config needed
</script>

<template>
  <ClientOnly>
    <LazyPdfViewerPage />
    <template #fallback><p>Loading viewer…</p></template>
  </ClientOnly>
</template>
```

Or disable SSR site-wide in `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  ssr: false,
});
```
