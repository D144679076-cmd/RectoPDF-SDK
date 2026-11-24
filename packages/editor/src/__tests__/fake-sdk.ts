import { vi } from 'vitest';

/** Shared knobs/spies for the mocked `@pdf-core/sdk` module. */
export const sdk = (() => {
  const state = {
    pages: 3,
    initCalls: 0,
    licenseError: null as string | null,
    activated: [] as string[],
    signatures: [] as unknown[] | 'throw',
    saved: new Uint8Array([37, 80, 68, 70]),
    undoStack: 0,
    redoStack: 0,
    editors: [] as unknown[],
    searchError: null as string | null,
  };
  const text = (b: Uint8Array): string => new TextDecoder().decode(b.subarray(0, 8));
  class FakeDoc {
    pageSize = vi.fn((i: number) => ({ widthPt: 600 + i, heightPt: 800 }));
    search = vi.fn((q: string) =>
      state.searchError
        ? (() => {
            throw new Error(state.searchError!);
          })()
        : q === 'none' ? [] : [0, 1, 2].slice(0, state.pages).map((p) => ({ pageIndex: p, text: q, bounds: [10, 700, 60, 712] as [number, number, number, number] })),
    );
    free = vi.fn();
  }
  class FakeEditor {
    freed = false;
    constructor(readonly bytes: Uint8Array) {
      state.editors.push(this);
    }
    static open = vi.fn((b: Uint8Array) => {
      if (text(b).startsWith('BAD') || b.length === 0 || text(b).startsWith('ENC')) throw new Error('parse failed');
      return new FakeEditor(b);
    });
    static openWithPassword = vi.fn((b: Uint8Array, pw: string) => {
      if (pw !== 'secret') throw new Error('bad password');
      return new FakeEditor(b);
    });
    pageCount = () => state.pages;
    committedDocument = vi.fn(() => new FakeDoc());
    renderPage = vi.fn((_i: number, scale: number) => {
      const w = Math.max(1, Math.round(10 * scale));
      return { imageData: { width: w, height: w, data: new Uint8ClampedArray(w * w * 4) } };
    });
    save = vi.fn(() => state.saved);
    canUndo = () => state.undoStack > 0;
    canRedo = () => state.redoStack > 0;
    undo = vi.fn(() => {
      if (!state.undoStack) return false;
      state.undoStack--;
      state.redoStack++;
      return true;
    });
    redo = vi.fn(() => {
      if (!state.redoStack) return false;
      state.redoStack--;
      state.undoStack++;
      return true;
    });
    verifySignatures = vi.fn(() => {
      if (state.signatures === 'throw') throw new Error('no signatures support');
      return state.signatures;
    });
    free = vi.fn(() => {
      this.freed = true;
    });
  }
  return {
    state,
    FakeEditor,
    initPdfSdk: vi.fn(async () => {
      state.initCalls++;
    }),
    activateLicense: vi.fn((k: string) => {
      if (state.licenseError) throw new Error(state.licenseError);
      state.activated.push(k);
    }),
    isPdfEncrypted: vi.fn((b: Uint8Array) => text(b).startsWith('ENC')),
  };
})();

/** Factory result for `vi.mock('@pdf-core/sdk', async () => (await import('./fake-sdk')).sdkModule)`. */
export const sdkModule = {
  PdfEditor: sdk.FakeEditor,
  initPdfSdk: sdk.initPdfSdk,
  activateLicense: sdk.activateLicense,
  isPdfEncrypted: sdk.isPdfEncrypted,
};

export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const PDF = enc('%PDF-1.7\nfake');

export function resetSdk(): void {
  sdk.state.pages = 3;
  sdk.state.initCalls = 0;
  sdk.state.licenseError = null;
  sdk.state.activated = [];
  sdk.state.signatures = [];
  sdk.state.undoStack = 0;
  sdk.state.redoStack = 0;
  sdk.state.editors = [];
  sdk.state.searchError = null;
  sdk.FakeEditor.open.mockClear();
  sdk.FakeEditor.openWithPassword.mockClear();
}
