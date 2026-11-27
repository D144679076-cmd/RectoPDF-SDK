/**
 * Message protocol between the main thread (`PdfRenderWorker`) and the render
 * worker. Every request carries a numeric `id`; every response echoes it.
 *
 * The worker owns a *read-only mirror* of the document: the host sends the PDF
 * bytes once (`open`) and a fresh snapshot after each committed edit (`update`).
 * Messages are processed in order, so a `render` posted after an `update` always
 * sees the updated document.
 */

/** Requests sent to the worker. */
export type WorkerRequest =
  | { type: 'open'; id: number; bytes: Uint8Array; wasmUrl?: string }
  | { type: 'update'; id: number; bytes: Uint8Array }
  | { type: 'render'; id: number; page: number; scale: number }
  | { type: 'cancel'; id: number; target: number }
  | { type: 'close'; id: number };

/** Responses posted by the worker. */
export type WorkerResponse =
  | { type: 'ok'; id: number; pageCount?: number }
  | { type: 'rendered'; id: number; width: number; height: number; buffer: ArrayBuffer }
  | { type: 'cancelled'; id: number }
  | { type: 'error'; id: number; message: string };

/** Decoded render result handed to callers. */
export interface WorkerPixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
