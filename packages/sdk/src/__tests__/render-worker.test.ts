import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import * as wasm from '@rectopdf/sdk/wasm';
import { initPdfSdkSync } from '../_wasm';
import { RenderHandler, type RenderWasm } from '../worker/handler';
import { PdfRenderWorker, RenderCancelledError, type WorkerLike } from '../worker/client';
import type { WorkerRequest, WorkerResponse } from '../worker/protocol';

const FIXTURES = resolve(__dirname, '../../../../pdf-editor-rust-core/tests/fixtures');
const WASM = resolve(__dirname, '../../pkg/rectopdf_bg.wasm');
const tick = () => new Promise((r) => setTimeout(r, 5));

/** A fake engine: documents are tagged by their first byte, renders return a 2x1 image of that tag. */
function fakeWasm(log: string[] = []): RenderWasm {
  return {
    WasmDocument: {
      parse(bytes: Uint8Array) {
        if (bytes[0] === 0xff) throw new Error('bad pdf');
        const tag = bytes[0]!;
        return { tag, page_count: () => 3, free: () => void log.push(`free:${tag}`) } as never;
      },
    },
    WasmRenderer: {
      render_page(doc: never, page: number, scale: number) {
        const tag = (doc as { tag: number }).tag;
        log.push(`render:${tag}:${page}:${scale}`);
        return { width: 2, height: 1, rgba_bytes: () => new Uint8Array([tag, page, 0, 255, tag, page, 0, 255]), free: () => void 0 };
      },
    },
  };
}

describe('RenderHandler', () => {
  function setup() {
    const log: string[] = [];
    const out: WorkerResponse[] = [];
    const h = new RenderHandler(fakeWasm(log), (m) => void out.push(m));
    return { h, out, log };
  }

  it('opens a document and renders pages in order', async () => {
    const { h, out } = setup();
    h.handle({ type: 'open', id: 1, bytes: new Uint8Array([7]) });
    h.handle({ type: 'render', id: 2, page: 0, scale: 1 });
    h.handle({ type: 'render', id: 3, page: 1, scale: 2 });
    await tick();
    expect(out[0]).toEqual({ type: 'ok', id: 1, pageCount: 3 });
    const r = out.filter((m) => m.type === 'rendered') as Extract<WorkerResponse, { type: 'rendered' }>[];
    expect(r.map((m) => m.id)).toEqual([2, 3]);
    expect(new Uint8Array(r[1]!.buffer)[1]).toBe(1);
  });

  it('update replaces the mirror: renders after it see the new document, the old one is freed', async () => {
    const { h, out, log } = setup();
    h.handle({ type: 'open', id: 1, bytes: new Uint8Array([1]) });
    h.handle({ type: 'render', id: 2, page: 0, scale: 1 });
    await tick();
    h.handle({ type: 'update', id: 3, bytes: new Uint8Array([2]) });
    h.handle({ type: 'render', id: 4, page: 0, scale: 1 });
    await tick();
    expect(log).toContain('render:1:0:1');
    expect(log).toContain('render:2:0:1');
    expect(log).toContain('free:1');
    const last = out.find((m) => m.id === 4) as Extract<WorkerResponse, { type: 'rendered' }>;
    expect(new Uint8Array(last.buffer)[0]).toBe(2);
  });

  it('a failed update keeps the previous document', async () => {
    const { h, out } = setup();
    h.handle({ type: 'open', id: 1, bytes: new Uint8Array([1]) });
    h.handle({ type: 'update', id: 2, bytes: new Uint8Array([0xff]) });
    h.handle({ type: 'render', id: 3, page: 0, scale: 1 });
    await tick();
    expect(out.find((m) => m.id === 2)).toMatchObject({ type: 'error', message: 'bad pdf' });
    expect(out.find((m) => m.id === 3)?.type).toBe('rendered');
  });

  it('cancel removes a queued render but cannot stop a started one', async () => {
    const { h, out } = setup();
    h.handle({ type: 'open', id: 1, bytes: new Uint8Array([1]) });
    h.handle({ type: 'render', id: 2, page: 0, scale: 1 });
    h.handle({ type: 'render', id: 3, page: 1, scale: 1 });
    h.handle({ type: 'cancel', id: 4, target: 3 });
    await tick();
    expect(out.find((m) => m.id === 3)?.type).toBe('cancelled');
    expect(out.find((m) => m.id === 2)?.type).toBe('rendered');
  });

  it('reports render without a document and after close', async () => {
    const { h, out } = setup();
    h.handle({ type: 'render', id: 1, page: 0, scale: 1 });
    await tick();
    expect(out[0]).toMatchObject({ type: 'error', id: 1 });
    h.handle({ type: 'open', id: 2, bytes: new Uint8Array([1]) });
    h.handle({ type: 'close', id: 3 });
    h.handle({ type: 'render', id: 4, page: 0, scale: 1 });
    await tick();
    expect(out.find((m) => m.id === 4)?.type).toBe('error');
  });
});

describe('RenderHandler with the real engine', () => {
  beforeAll(() => initPdfSdkSync(readFileSync(WASM)));

  it('renders the same pixels as a direct render call', async () => {
    const bytes = new Uint8Array(readFileSync(resolve(FIXTURES, 'minimal.pdf')));
    const out: WorkerResponse[] = [];
    const h = new RenderHandler(wasm as unknown as RenderWasm, (m) => void out.push(m));
    h.handle({ type: 'open', id: 1, bytes });
    h.handle({ type: 'render', id: 2, page: 0, scale: 1 });
    await tick();
    const got = out.find((m) => m.id === 2) as Extract<WorkerResponse, { type: 'rendered' }>;
    const doc = wasm.WasmDocument.parse(bytes);
    const direct = wasm.WasmRenderer.render_page(doc, 0, 1);
    expect(got.width).toBe(direct.width);
    expect(got.height).toBe(direct.height);
    expect(new Uint8Array(got.buffer)).toEqual(direct.rgba_bytes());
  });
});

/** A mock worker that answers via an in-process RenderHandler (same protocol, no threads). */
function mockWorker(autoReply = true): { w: WorkerLike; sent: WorkerRequest[]; reply: (m: WorkerResponse) => void; terminated: () => boolean } {
  const sent: WorkerRequest[] = [];
  let terminated = false;
  const h = new RenderHandler(fakeWasm(), (m) => queueMicrotask(() => w.onmessage?.({ data: m })));
  const w: WorkerLike = {
    onmessage: null,
    onerror: null,
    postMessage(msg) {
      sent.push(msg);
      if (!autoReply) return;
      h.handle(msg);
    },
    terminate() {
      terminated = true;
    },
  };
  return { w, sent, reply: (m) => w.onmessage?.({ data: m }), terminated: () => terminated };
}

describe('PdfRenderWorker client', () => {
  it('spawn returns null when Workers are unavailable (Node)', () => {
    expect(PdfRenderWorker.spawn()).toBeNull();
  });

  it('spawn returns null when the factory throws', () => {
    expect(PdfRenderWorker.spawn({ workerFactory: () => { throw new Error('CSP'); } })).toBeNull();
  });

  it('open sends the wasm url (absolute) and resolves with the page count', async () => {
    const m = mockWorker(false);
    const c = PdfRenderWorker.spawn({ workerFactory: () => m.w, wasmUrl: 'http://x.test/a.wasm' })!;
    const p = c.open(new Uint8Array([1]));
    expect(m.sent[0]).toMatchObject({ type: 'open', wasmUrl: 'http://x.test/a.wasm' });
    m.reply({ type: 'ok', id: m.sent[0]!.id, pageCount: 9 });
    expect(await p).toBe(9);
  });

  it('render resolves to pixels; update is sequenced before later renders', async () => {
    const m = mockWorker(false);
    const c = PdfRenderWorker.spawn({ workerFactory: () => m.w })!;
    void c.open(new Uint8Array([1]));
    void c.update(new Uint8Array([2]));
    const r = c.render(4, 1.5);
    expect(m.sent.map((s) => s.type)).toEqual(['open', 'update', 'render']);
    const id = m.sent[2]!.id;
    m.reply({ type: 'rendered', id, width: 1, height: 1, buffer: new Uint8Array([1, 2, 3, 4]).buffer });
    const px = await r.promise;
    expect(px.width).toBe(1);
    expect([...px.data]).toEqual([1, 2, 3, 4]);
  });

  it('cancel posts a cancel and a cancelled response rejects the render', async () => {
    const m = mockWorker(false);
    const c = PdfRenderWorker.spawn({ workerFactory: () => m.w })!;
    const r = c.render(0, 1);
    r.cancel();
    expect(m.sent[1]).toMatchObject({ type: 'cancel', target: m.sent[0]!.id });
    m.reply({ type: 'cancelled', id: m.sent[0]!.id });
    await expect(r.promise).rejects.toBeInstanceOf(RenderCancelledError);
  });

  it('a worker error rejects pending requests, marks it broken and terminates it', async () => {
    const m = mockWorker(false);
    const c = PdfRenderWorker.spawn({ workerFactory: () => m.w })!;
    const r = c.render(0, 1);
    m.w.onerror?.({ message: 'boom' });
    await expect(r.promise).rejects.toThrow(/boom/);
    expect(c.broken).not.toBeNull();
    expect(m.terminated()).toBe(true);
    await expect(c.render(0, 1).promise).rejects.toThrow();
  });

  it('an engine error response rejects only that request', async () => {
    const m = mockWorker(false);
    const c = PdfRenderWorker.spawn({ workerFactory: () => m.w })!;
    const r = c.render(0, 1);
    m.reply({ type: 'error', id: m.sent[0]!.id, message: 'bad page' });
    await expect(r.promise).rejects.toThrow('bad page');
    expect(c.broken).toBeNull();
  });

  it('dispose terminates once and rejects later calls', async () => {
    const m = mockWorker();
    const c = PdfRenderWorker.spawn({ workerFactory: () => m.w })!;
    c.dispose();
    c.dispose();
    expect(m.terminated()).toBe(true);
    await expect(c.open(new Uint8Array([1]))).rejects.toThrow();
  });

  it('end to end through a handler-backed mock', async () => {
    const m = mockWorker();
    const c = PdfRenderWorker.spawn({ workerFactory: () => m.w })!;
    expect(await c.open(new Uint8Array([5]))).toBe(3);
    const px = await c.render(2, 1).promise;
    expect(px.data[0]).toBe(5);
    expect(px.data[1]).toBe(2);
    vi.restoreAllMocks();
  });
});
