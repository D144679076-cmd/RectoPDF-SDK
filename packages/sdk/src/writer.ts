import type { WasmPdfWriter } from '@pdf-core/sdk/wasm';
import { getWasm } from './_wasm';
import { PdfEditError, wrapWasmError } from './errors';

/** Builder for creating new PDF documents from scratch. */
export class PdfWriter {
  constructor(private readonly _wasm: WasmPdfWriter) {}

  /** Create a new empty PDF document. */
  static create(): PdfWriter {
    const { WasmPdfWriter } = getWasm();
    try {
      return new PdfWriter(new WasmPdfWriter());
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  /** Append a blank page of the given size (in PDF points, 1 pt = 1/72 inch). A4 default: 595×842. */
  addPage(widthPt = 595, heightPt = 842): void {
    this._wasm.add_page(widthPt, heightPt);
  }

  /** Serialise the document to PDF bytes. */
  build(): Uint8Array {
    try {
      return this._wasm.build();
    } catch (e) {
      wrapWasmError(e, PdfEditError);
    }
  }

  free(): void { this._wasm.free(); }
  [Symbol.dispose](): void { this.free(); }
}
