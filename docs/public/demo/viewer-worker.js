/* Web Worker host for @rectopdf/viewer (rectopdf_viewer.js). Keeps all WASM work (download, compile, parse, render,
 * search, text extraction) off the main thread so the page stays responsive. Plain ES module, no build step.
 * Protocol: main -> worker {id, type, ...}; worker -> main {id, ok, ...} or {type:'progress', loaded, total, phase}. */
let mod = null;
let doc = null;
const RAW = 4879171;

async function streamed(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const len = Number(res.headers.get('content-length')) || 0;
  const total = !res.headers.get('content-encoding') && len > 0 ? len : RAW;
  if (!res.body) return res;
  const reader = res.body.getReader();
  let loaded = 0;
  onProgress(0, total, false);
  const body = new ReadableStream({
    async pull(ctrl) {
      const { done, value } = await reader.read();
      if (done) { onProgress(loaded, Math.max(total, loaded), true); ctrl.close(); return; }
      loaded += value.length;
      onProgress(loaded, Math.max(total, loaded), false);
      ctrl.enqueue(value);
    },
    cancel: (r) => reader.cancel(r),
  });
  return new Response(body, { headers: { 'Content-Type': 'application/wasm' } });
}

const handlers = {
  async init() {
    mod = await import('./rectopdf_viewer.js');
    const res = await streamed('./rectopdf_viewer_bg.wasm', (loaded, total, done) => postMessage({ type: 'progress', loaded, total, phase: done ? 'compile' : 'download' }));
    await mod.default({ module_or_path: res });
    return {};
  },
  open({ bytes }) {
    if (mod.is_pdf_encrypted && mod.is_pdf_encrypted(bytes)) return { encrypted: true };
    const next = mod.WasmDocument.parse(bytes);
    if (doc) doc.free();
    doc = next;
    const n = doc.page_count();
    const sizes = [];
    for (let i = 0; i < n; i++) { const s = doc.page_size(i); sizes.push([s[0], s[1]]); }
    return { pages: n, sizes };
  },
  render({ page, scale }) {
    const t0 = performance.now();
    const r = mod.WasmRenderer.render_page(doc, page, scale);
    const px = r.rgba_bytes();
    const out = { w: r.width, h: r.height, buf: px.buffer, ms: performance.now() - t0 };
    r.free();
    return out;
  },
  text({ page }) { return { text: doc.extract_text(page) }; },
  search({ query }) { const t0 = performance.now(); const json = doc.search_text(query, false); return { json, ms: performance.now() - t0 }; },
};

// Two queues: user-visible work first, background (prefetch) work only when nothing else waits.
const high = [];
const low = [];
let busy = false;
async function pump() {
  if (busy) return;
  busy = true;
  for (;;) {
    const msg = high.shift() || low.shift();
    if (!msg) break;
    try {
      const r = await handlers[msg.type](msg);
      const transfer = r && r.buf ? [r.buf] : [];
      postMessage({ id: msg.id, ok: true, ...r }, transfer);
    } catch (e) {
      postMessage({ id: msg.id, ok: false, error: String((e && e.message) || e) });
    }
  }
  busy = false;
}
self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'dropRenders') {
    // The user moved on: forget queued page renders (the running one cannot be interrupted).
    for (const q of [high, low]) {
      for (let i = q.length - 1; i >= 0; i--) {
        if (q[i].type === 'render') { postMessage({ id: q[i].id, ok: false, error: 'dropped' }); q.splice(i, 1); }
      }
    }
    return;
  }
  (m.low ? low : high).push(m);
  void pump();
};
