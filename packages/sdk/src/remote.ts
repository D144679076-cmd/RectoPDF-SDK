import { getWasm } from './_wasm';
import { PdfDocument } from './document';
import { PdfParseError } from './errors';

const TAIL_BYTES = 4096;
const THRESHOLD_BYTES = 5 * 1024 * 1024; // 5 MB — use progressive load above this

export interface RemoteOpenOptions {
  /** Called with `(bytesLoaded, totalBytes)` as ranges are fetched. */
  onProgress?: (loaded: number, total: number) => void;
}

/**
 * Open a remote PDF via HTTP Range requests.
 *
 * For files larger than 5 MB, uses progressive loading so page 0 can be
 * rendered before the full file has downloaded.  Smaller files fall back to a
 * single fetch.
 *
 * The server must support `Accept-Ranges: bytes` for progressive loading to
 * activate.  If the server does not advertise range support, the full file is
 * fetched instead.
 *
 * @param url  Absolute or relative URL of the PDF.
 * @param opts Optional progress callback and abort signal.
 */
export async function openRemote(
  url: string,
  opts: RemoteOpenOptions = {},
): Promise<PdfDocument> {
  // HEAD request to learn file size and range support.
  const headResp = await fetch(url, { method: 'HEAD' });
  if (!headResp.ok) {
    throw new PdfParseError(`HEAD ${url} failed: ${headResp.status} ${headResp.statusText}`);
  }
  const totalLen = parseInt(headResp.headers.get('Content-Length') ?? '0', 10);
  const acceptsRanges = headResp.headers.get('Accept-Ranges') === 'bytes';

  if (!acceptsRanges || totalLen < THRESHOLD_BYTES) {
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new PdfParseError(`GET ${url} failed: ${resp.status} ${resp.statusText}`);
    }
    const bytes = new Uint8Array(await resp.arrayBuffer());
    opts.onProgress?.(bytes.length, bytes.length);
    return PdfDocument.open(bytes);
  }

  // Progressive load: fetch tail → parse xref → fetch page-0 objects.
  const { WasmStreamingDocument } = getWasm() as typeof import('@pdf-core/sdk/wasm') & {
    WasmStreamingDocument: {
      new (tail: Uint8Array, totalLen: bigint): {
        needed_ranges(pageIndex: number): string;
        feed(offset: bigint, data: Uint8Array): void;
        page_ready(pageIndex: number): boolean;
        build_page_document(pageIndex: number): import('@pdf-core/sdk/wasm').WasmDocument;
        free(): void;
      };
    };
  };

  const tailStart = Math.max(0, totalLen - TAIL_BYTES);
  const tailResp = await fetch(url, {
    headers: { Range: `bytes=${tailStart}-${totalLen - 1}` },
  });
  if (!tailResp.ok && tailResp.status !== 206) {
    throw new PdfParseError(`Range fetch failed: ${tailResp.status} ${tailResp.statusText}`);
  }
  const tailBytes = new Uint8Array(await tailResp.arrayBuffer());

  let streaming;
  try {
    streaming = new WasmStreamingDocument(tailBytes, BigInt(totalLen));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new PdfParseError(`Failed to parse PDF trailer: ${msg}`, e);
  }

  try {
    await fetchNeededRanges(url, streaming, 0, totalLen, opts);
    const wasmDoc = streaming.build_page_document(0);
    return new PdfDocument(wasmDoc);
  } finally {
    streaming.free();
  }
}

async function fetchNeededRanges(
  url: string,
  streaming: {
    needed_ranges(i: number): string;
    feed(o: bigint, d: Uint8Array): void;
    page_ready(i: number): boolean;
  },
  pageIndex: number,
  totalLen: number,
  opts: RemoteOpenOptions,
  maxIterations = 16,
): Promise<void> {
  for (let i = 0; i < maxIterations && !streaming.page_ready(pageIndex); i++) {
    const rangesJson = streaming.needed_ranges(pageIndex);
    const ranges: { offset: number; length: number }[] = JSON.parse(rangesJson);
    if (ranges.length === 0) break;

    await Promise.all(
      ranges.map(async ({ offset, length }) => {
        const end = Math.min(offset + length - 1, totalLen - 1);
        const resp = await fetch(url, { headers: { Range: `bytes=${offset}-${end}` } });
        if (!resp.ok && resp.status !== 206) {
          throw new PdfParseError(`Range fetch ${offset}-${end} failed: ${resp.status}`);
        }
        const data = new Uint8Array(await resp.arrayBuffer());
        streaming.feed(BigInt(offset), data);
        opts.onProgress?.(offset + data.length, totalLen);
      }),
    );
  }
}
