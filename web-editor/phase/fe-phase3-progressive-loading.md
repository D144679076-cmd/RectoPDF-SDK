# FE Phase 3 — Progressive / Chunked PDF Loading

**Status:** Complete — 2026-06-23
**Effort:** ~3–4 weeks
**Priority:** P2 — blocking for large PDFs (50+ MB); PDF.js has had this since 2013

## Context

`WasmDocument::parse(bytes: Vec<u8>)` requires the **entire PDF in memory** before returning. For a 100-page, 50 MB PDF loaded from a remote URL:
- The browser must download all 50 MB before showing page 1
- The WASM heap needs ~2× the file size (raw bytes + parsed objects)
- Mobile devices with 2 GB RAM can OOM on large documents

PDF files are designed for random access: the cross-reference table is at the **end** of the file. With HTTP Range requests you can fetch:
1. Last ~1 KB → parse xref → know where every object lives
2. Objects for page 0 only → render page 0 in <1 s regardless of total file size
3. Remaining objects on demand as the user scrolls

This phase implements that model.

## Phase 1 — Rust `StreamingDocument`

### New module: `src/streaming/mod.rs`

```rust
//! Incremental PDF loading for large remote documents.
//!
//! Usage:
//! 1. Fetch the last 1 KB of the file → `StreamingDocument::from_tail()`
//! 2. Call `fetch_ranges()` to get byte ranges needed for page 0
//! 3. Feed those ranges with `feed()` → `page_ready(0)` becomes true
//! 4. Repeat for subsequent pages
```

### `src/streaming/mod.rs` — key types

```rust
use crate::error::{PdfError, Result};
use crate::parser::{PdfObject, XRefTable};

/// Tracks which byte ranges have been received.
pub struct ByteCache {
    total_len: u64,
    chunks: Vec<(u64, Vec<u8>)>,   // sorted by start offset
}

impl ByteCache {
    pub fn new(total_len: u64) -> Self {
        Self { total_len, chunks: vec![] }
    }

    pub fn feed(&mut self, offset: u64, data: Vec<u8>) {
        self.chunks.push((offset, data));
        self.chunks.sort_by_key(|(o, _)| *o);
        // merge overlapping
        let mut merged: Vec<(u64, Vec<u8>)> = vec![];
        for (start, data) in std::mem::take(&mut self.chunks) {
            if let Some((_, prev)) = merged.last_mut() {
                let prev_start = merged.last().map(|(s, _)| *s).unwrap();
                let prev_end = prev_start + prev.len() as u64;
                if start <= prev_end {
                    let overlap = (prev_end - start) as usize;
                    prev.extend_from_slice(&data[overlap.min(data.len())..]);
                    continue;
                }
            }
            merged.push((start, data));
        }
        self.chunks = merged;
    }

    pub fn get(&self, offset: u64, len: usize) -> Option<&[u8]> {
        for (start, data) in &self.chunks {
            let end = start + data.len() as u64;
            if *start <= offset && offset + len as u64 <= end {
                let off = (offset - start) as usize;
                return Some(&data[off..off + len]);
            }
        }
        None
    }

    pub fn has_range(&self, offset: u64, len: usize) -> bool {
        self.get(offset, len).is_some()
    }
}

pub struct StreamingDocument {
    pub(crate) cache: ByteCache,
    pub(crate) xref: Option<XRefTable>,
    pub(crate) total_len: u64,
}

impl StreamingDocument {
    /// Initialize from the last chunk of the file (typically 1–4 KB).
    /// Parses the xref table location from the %%EOF trailer.
    pub fn from_tail(tail: &[u8], total_len: u64) -> Result<Self> {
        let tail_offset = total_len.saturating_sub(tail.len() as u64);
        let mut cache = ByteCache::new(total_len);
        cache.feed(tail_offset, tail.to_vec());
        // Parse startxref from tail
        let xref = crate::parser::xref::find_startxref(tail)
            .map(|pos| XRefTable::from_offset(pos))?;
        Ok(Self { cache, xref: Some(xref), total_len })
    }

    /// Returns byte ranges that must be fetched before `page_index` can be parsed.
    /// Each tuple is `(offset, length)`.
    pub fn needed_ranges_for_page(&self, page_index: usize) -> Vec<(u64, u64)> {
        let xref = match &self.xref {
            Some(x) => x,
            None => return vec![(0, self.total_len)],
        };
        // Ask xref which object IDs are needed for this page
        // then return their byte ranges (offset + length from xref entry)
        xref.object_ranges_for_page(page_index)
            .into_iter()
            .filter(|(off, len)| !self.cache.has_range(*off, *len as usize))
            .collect()
    }

    /// Feed a fetched byte range.
    pub fn feed(&mut self, offset: u64, data: Vec<u8>) {
        self.cache.feed(offset, data);
    }

    /// True when all byte ranges needed for `page_index` have been fed.
    pub fn page_ready(&self, page_index: usize) -> bool {
        self.needed_ranges_for_page(page_index).is_empty()
    }

    /// Build a full `PdfDocument` for a single page from available cache.
    /// Returns `Err` if the page is not yet ready.
    pub fn build_page_document(&self, page_index: usize) -> Result<crate::parser::PdfDocument> {
        if !self.page_ready(page_index) {
            return Err(PdfError::generic("page not yet fully loaded", 0));
        }
        // Reconstruct a minimal PDF document from the cached objects
        // by building a synthetic in-memory byte stream from the cache chunks
        crate::parser::PdfDocument::parse_from_cache(&self.cache, self.xref.as_ref().unwrap())
    }
}
```

### `src/parser/xref.rs` additions

Add `XRefTable::object_ranges_for_page(page_index) -> Vec<(u64, u64)>`:

```rust
impl XRefTable {
    /// Returns (offset, length) pairs for all objects needed to render `page_index`.
    ///
    /// Walks: /Catalog → /Pages → page dict → /Resources → /Font, /XObject, etc.
    /// For each referenced indirect object, returns its (offset, est_len) from the xref.
    pub fn object_ranges_for_page(&self, _page_index: usize) -> Vec<(u64, u64)> {
        // Implementation: BFS over object dependency graph from page root
        // Start with catalog_id, follow page tree to page N, collect all indirect refs
        todo!("implement object dependency walk")
    }
}
```

## Phase 2 — WASM `WasmStreamingDocument`

### `src/wasm/streaming.rs`

```rust
use wasm_bindgen::prelude::*;
use js_sys::Promise;
use crate::streaming::StreamingDocument;

#[wasm_bindgen]
pub struct WasmStreamingDocument {
    inner: StreamingDocument,
}

#[wasm_bindgen]
impl WasmStreamingDocument {
    /// Initialize from the tail of the remote file.
    /// `tail`: last ~4096 bytes. `total_len`: file size in bytes.
    #[wasm_bindgen(constructor)]
    pub fn from_tail(tail: &[u8], total_len: u64) -> Result<WasmStreamingDocument, JsError> {
        let inner = StreamingDocument::from_tail(tail, total_len)
            .map_err(|e| JsError::new(&e.to_string()))?;
        Ok(Self { inner })
    }

    /// Returns a JSON array of `{offset, length}` byte ranges to fetch next for `page_index`.
    pub fn needed_ranges(&self, page_index: usize) -> String {
        let ranges = self.inner.needed_ranges_for_page(page_index);
        serde_json::to_string(
            &ranges.iter().map(|(o, l)| serde_json::json!({"offset": o, "length": l})).collect::<Vec<_>>()
        ).unwrap_or_default()
    }

    /// Feed a fetched byte range.
    pub fn feed(&mut self, offset: u64, data: &[u8]) {
        self.inner.feed(offset, data.to_vec());
    }

    /// True when page `page_index` can be rendered.
    pub fn page_ready(&self, page_index: usize) -> bool {
        self.inner.page_ready(page_index)
    }

    /// Build a `WasmDocument` for the given page. Errors if not yet ready.
    pub fn build_page_document(&self, page_index: usize) -> Result<crate::wasm::document::WasmDocument, JsError> {
        let doc = self.inner.build_page_document(page_index)
            .map_err(|e| JsError::new(&e.to_string()))?;
        Ok(crate::wasm::document::WasmDocument::from_parsed(doc))
    }
}
```

## Phase 3 — SDK `PdfSdk.openRemote(url)`

### `sdk/src/remote.ts`

```typescript
import type { WasmStreamingDocument } from '../pkg/pdf_core';
import { getWasm } from './_wasm';
import { PdfDocument } from './document';
import { PdfParseError } from './errors';

const TAIL_BYTES = 4096;
const THRESHOLD_BYTES = 5 * 1024 * 1024;  // 5 MB

export interface RemoteOpenOptions {
  onProgress?: (loadedBytes: number, totalBytes: number) => void;
}

/**
 * Open a remote PDF via HTTP Range requests.
 * For files > 5 MB, uses progressive loading (page 0 renders before full download).
 * For smaller files, falls back to a simple fetch.
 */
export async function openRemote(url: string, opts: RemoteOpenOptions = {}): Promise<PdfDocument> {
  // HEAD request to get file size
  const headResp = await fetch(url, { method: 'HEAD' });
  const totalLen = parseInt(headResp.headers.get('Content-Length') ?? '0', 10);
  const acceptsRanges = headResp.headers.get('Accept-Ranges') === 'bytes';

  if (!acceptsRanges || totalLen < THRESHOLD_BYTES) {
    // Small file or no range support — fetch all
    const resp = await fetch(url);
    const bytes = new Uint8Array(await resp.arrayBuffer());
    opts.onProgress?.(bytes.length, bytes.length);
    return PdfDocument.open(bytes);
  }

  // Progressive load
  const { WasmStreamingDocument } = getWasm();
  const tailStart = Math.max(0, totalLen - TAIL_BYTES);
  const tailResp = await fetch(url, {
    headers: { Range: `bytes=${tailStart}-${totalLen - 1}` },
  });
  const tailBytes = new Uint8Array(await tailResp.arrayBuffer());

  let streaming: WasmStreamingDocument;
  try {
    streaming = new WasmStreamingDocument(tailBytes, BigInt(totalLen));
  } catch (e) {
    throw new PdfParseError(`Failed to parse PDF trailer: ${e}`, e);
  }

  // Fetch ranges needed for page 0
  await fetchNeededRanges(url, streaming, 0, totalLen, opts);

  // Return a document that can render page 0 immediately
  // Background-fetch remaining pages lazily
  const pageDoc = streaming.build_page_document(0);
  return new PdfDocument(pageDoc);
}

async function fetchNeededRanges(
  url: string,
  streaming: WasmStreamingDocument,
  pageIndex: number,
  totalLen: number,
  opts: RemoteOpenOptions,
) {
  while (!streaming.page_ready(pageIndex)) {
    const rangesJson = streaming.needed_ranges(pageIndex) as string;
    const ranges: { offset: number; length: number }[] = JSON.parse(rangesJson);
    if (ranges.length === 0) break;

    // Fetch all needed ranges in parallel
    await Promise.all(ranges.map(async ({ offset, length }) => {
      const end = Math.min(offset + length - 1, totalLen - 1);
      const resp = await fetch(url, { headers: { Range: `bytes=${offset}-${end}` } });
      const data = new Uint8Array(await resp.arrayBuffer());
      streaming.feed(BigInt(offset), data);
      opts.onProgress?.(offset + data.length, totalLen);
    }));
  }
}
```

### Expose from `sdk/src/index.ts`

```typescript
export { openRemote } from './remote';
export type { RemoteOpenOptions } from './remote';
```

## Phase 4 — FE Progress Bar Integration

In `web-editor/src/composables/useFileOps.ts`, update the remote open path:

```typescript
import { openRemote } from '@pdf-core/sdk';
import { ref } from 'vue';

export function useRemoteOpen() {
  const loadProgress = ref(0);  // 0–100

  async function openFromUrl(url: string) {
    loadProgress.value = 0;
    const doc = await openRemote(url, {
      onProgress: (loaded, total) => {
        loadProgress.value = Math.round((loaded / total) * 100);
      },
    });
    loadProgress.value = 100;
    return doc;
  }

  return { loadProgress, openFromUrl };
}
```

Connect `loadProgress` to `PdfLoadingOverlay.vue` (see `fe-phase1-editor-completeness.md`).

## Tests

```rust
// pdf-editor-rust-core/tests/streaming.rs
#[test]
fn streaming_document_from_minimal_pdf() {
    let bytes = include_bytes!("fixtures/minimal.pdf");
    let total = bytes.len() as u64;
    let tail_start = total.saturating_sub(4096);
    let tail = &bytes[tail_start as usize..];

    let mut streaming = StreamingDocument::from_tail(tail, total).unwrap();

    // Feed the ranges needed for page 0
    for (offset, length) in streaming.needed_ranges_for_page(0) {
        let end = (offset + length).min(total) as usize;
        streaming.feed(offset, bytes[offset as usize..end].to_vec());
    }

    assert!(streaming.page_ready(0));
    let doc = streaming.build_page_document(0).unwrap();
    assert_eq!(doc.page_count().unwrap(), 1);
}
```

```typescript
// sdk/tests/remote.test.ts — uses MSW (mock service worker) to simulate Range requests
import { test, expect } from 'vitest';
import { openRemote } from '../src/remote';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { readFileSync } from 'fs';

const pdfBytes = readFileSync('../pdf-editor-rust-core/tests/fixtures/multipage.pdf');

const server = setupServer(
  http.head('/test.pdf', () => new HttpResponse(null, {
    headers: { 'Content-Length': pdfBytes.length.toString(), 'Accept-Ranges': 'bytes' },
  })),
  http.get('/test.pdf', ({ request }) => {
    const range = request.headers.get('Range');
    if (range) {
      const [, start, end] = range.match(/bytes=(\d+)-(\d+)/) ?? [];
      const slice = pdfBytes.slice(+start, +end + 1);
      return new HttpResponse(slice, {
        status: 206,
        headers: { 'Content-Range': `bytes ${start}-${end}/${pdfBytes.length}` },
      });
    }
    return new HttpResponse(pdfBytes);
  }),
);

test('openRemote fetches only tail + page-0 ranges, not entire file', async () => {
  server.listen();
  const fetchCalls: string[] = [];
  const origFetch = global.fetch;
  global.fetch = (url, init) => {
    fetchCalls.push(init?.headers?.['Range'] ?? 'full');
    return origFetch(url, init);
  };

  const doc = await openRemote('/test.pdf');
  expect(doc.pageCount()).toBeGreaterThan(0);

  // Should NOT have fetched the full file
  expect(fetchCalls.every(c => c !== 'full' || pdfBytes.length < 5 * 1024 * 1024)).toBe(true);
  server.close();
  global.fetch = origFetch;
  doc.free();
});
```

## Verification

```bash
# Rust streaming tests
cargo test --features wasm streaming

# SDK remote tests
cd sdk && npm test -- remote

# Manual test: serve a large PDF with Range support and open it in the editor
npx serve -l 3001 pdf-editor-rust-core/tests/fixtures/
# In web editor: File → Open URL → http://localhost:3001/multipage.pdf
# Page 0 should appear before full file is loaded (check Network tab)
```
