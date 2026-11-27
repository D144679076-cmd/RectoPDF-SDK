/// <reference lib="webworker" />
/**
 * Render worker entry. Owns its own instance of the wasm engine and a read-only
 * mirror of the open document; see `protocol.ts`. Loaded by `PdfRenderWorker` via
 * `new Worker(new URL('./render-worker.ts', import.meta.url), { type: 'module' })`.
 */
import * as wasm from '@rectopdf/sdk/wasm';
import { RenderHandler, type RenderWasm } from './handler';
import type { WorkerRequest, WorkerResponse } from './protocol';

const scope = self as unknown as DedicatedWorkerGlobalScope;
const core = wasm as unknown as RenderWasm & { default?: (opts?: { module_or_path: string }) => Promise<unknown> };

const handler = new RenderHandler(core, (msg: WorkerResponse, transfer?: Transferable[]) =>
  scope.postMessage(msg, transfer ?? []),
);

let ready: Promise<void> | null = null;
let chain: Promise<void> = Promise.resolve();

scope.onmessage = (ev: MessageEvent<WorkerRequest>) => {
  const req = ev.data;
  // Messages are handled strictly in order; `open` first awaits wasm initialisation.
  chain = chain.then(async () => {
    if (req.type === 'open' && !ready) {
      ready = Promise.resolve(core.default?.(req.wasmUrl ? { module_or_path: req.wasmUrl } : undefined)).then(() => undefined);
    }
    try {
      await ready;
    } catch (e) {
      ready = null;
      scope.postMessage({ type: 'error', id: req.id, message: e instanceof Error ? e.message : String(e) } satisfies WorkerResponse);
      return;
    }
    handler.handle(req);
  });
};
