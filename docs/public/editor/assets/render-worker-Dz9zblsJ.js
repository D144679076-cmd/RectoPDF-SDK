var u = Object.defineProperty;
var l = (t, e, s) => e in t ? u(t, e, { enumerable: !0, configurable: !0, writable: !0, value: s }) : t[e] = s;
var o = (t, e, s) => l(t, typeof e != "symbol" ? e + "" : e, s);
import * as g from "../rectopdf.js";
const m = () => new Promise((t) => setTimeout(t, 0));
class f {
  constructor(e, s) {
    o(this, "doc", null);
    o(this, "queue", []);
    o(this, "pumping", !1);
    this.wasm = e, this.post = s;
  }
  /** Handle one request. Never throws: failures are reported as `error` responses. */
  handle(e) {
    try {
      switch (e.type) {
        case "open":
        case "update":
          this.replaceDoc(e.bytes), this.post({ type: "ok", id: e.id, pageCount: this.doc?.page_count() });
          break;
        case "render":
          this.queue.push({ id: e.id, page: e.page, scale: e.scale }), this.pump();
          break;
        case "cancel": {
          const s = this.queue.findIndex((i) => i.id === e.target);
          if (s >= 0) {
            const [i] = this.queue.splice(s, 1);
            this.post({ type: "cancelled", id: i.id });
          }
          this.post({ type: "ok", id: e.id });
          break;
        }
        case "close":
          this.dispose(), this.post({ type: "ok", id: e.id });
          break;
      }
    } catch (s) {
      this.post({ type: "error", id: e.id, message: s instanceof Error ? s.message : String(s) });
    }
  }
  /** Number of renders waiting (not counting one in progress). */
  get pending() {
    return this.queue.length;
  }
  replaceDoc(e) {
    const s = this.wasm.WasmDocument.parse(e);
    this.doc?.free(), this.doc = s;
  }
  dispose() {
    this.queue = [], this.doc?.free(), this.doc = null;
  }
  async pump() {
    if (!this.pumping) {
      this.pumping = !0;
      try {
        for (; ; ) {
          await m();
          const e = this.queue.shift();
          if (!e) break;
          this.run(e);
        }
      } finally {
        this.pumping = !1;
      }
    }
  }
  run(e) {
    if (!this.doc) {
      this.post({ type: "error", id: e.id, message: "render worker has no open document" });
      return;
    }
    let s = null;
    try {
      s = this.wasm.WasmRenderer.render_page(this.doc, e.page, e.scale);
      const { width: i, height: h } = s, r = s.rgba_bytes(), c = r.buffer.byteLength === r.byteLength ? r.buffer : r.slice().buffer;
      this.post({ type: "rendered", id: e.id, width: i, height: h, buffer: c }, [c]);
    } catch (i) {
      this.post({ type: "error", id: e.id, message: i instanceof Error ? i.message : String(i) });
    } finally {
      s?.free();
    }
  }
}
const a = self, p = g, y = new f(
  p,
  (t, e) => a.postMessage(t, e ?? [])
);
let n = null, d = Promise.resolve();
a.onmessage = (t) => {
  const e = t.data;
  d = d.then(async () => {
    e.type === "open" && !n && (n = Promise.resolve(p.default?.(e.wasmUrl ? { module_or_path: e.wasmUrl } : void 0)).then(() => {
    }));
    try {
      await n;
    } catch (s) {
      n = null, a.postMessage({ type: "error", id: e.id, message: s instanceof Error ? s.message : String(s) });
      return;
    }
    y.handle(e);
  });
};
