import { vi } from 'vitest';

/** Shared knobs/spies for the mocked `@rectopdf/sdk` module. */
export const sdk = (() => {
  const state = {
    pages: 3,
    tier: 'Pro' as string,
    geometry: false,
    rotations: [0, 0, 0, 0, 0, 0] as number[],
    pageOps: [] as string[],
    signCalls: [] as Array<{ key: number[]; cert: number[]; opts: unknown }>,
    initCalls: 0,
    licenseError: null as string | Error | null,
    activated: [] as string[],
    signatures: [] as unknown[] | 'throw',
    saved: new Uint8Array([37, 80, 68, 70]),
    undoStack: 0,
    redoStack: 0,
    editors: [] as unknown[],
    blocks: [{ id: 1, text: 'Hello', x: 10, y: 700, width: 50, fontSize: 12, fontName: 'F', displayFont: 'Arial', fontKey: 'F1', frameIds: [0] }],
    editText: '',
    textCalls: [] as string[],
    searchError: null as string | null,
    style: { color: null, font: '', size: 12, bold: false, italic: false, underline: false, strike: false, align: 'left' } as Record<string, unknown>,
    formatCalls: [] as string[],
    searchArgs: [] as Array<[string, unknown]>,
    annots: [] as Array<Record<string, unknown>>,
    nextAnnot: 100,
    formFields: [] as Array<Record<string, unknown>>,
    formCalls: [] as Array<[number, string]>,
    redactCalls: [] as unknown[][],
    markupError: null as string | null,
    encrypted: false,
    spans: [{ text: 'Hello', x: 10, y: 700, width: 50, height: 12, fontSize: 12, fontName: 'F' }, { text: 'World', x: 70, y: 700, width: 50, height: 12, fontSize: 12, fontName: 'F' }] as unknown[],
  };
  const text = (b: Uint8Array): string => new TextDecoder().decode(b.subarray(0, 8));
  class FakeDoc {
    pageSize = vi.fn((i: number) => ({ widthPt: 600 + i, heightPt: 800 }));
    pageGeometry = !state.geometry ? undefined : vi.fn((i: number) => ({ box: [0, 0, 600, 800] as [number, number, number, number], rotate: (state.rotations[i] ?? 0) as 0 | 90 | 180 | 270 }));
    search = vi.fn((q: string, opts?: unknown) =>
      (state.searchArgs.push([q, opts]), state.searchError
        ? (() => {
            throw new Error(state.searchError!);
          })()
        : q === 'none' ? [] : [0, 1, 2].slice(0, state.pages).map((p) => ({ pageIndex: p, text: q, bounds: [10, 700, 60, 712] as [number, number, number, number] })),
    ));
    extractTextSpans = vi.fn(() => state.spans);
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
    rotatePage = vi.fn((i: number, deg: number) => {
      state.pageOps.push(`rotate(${i},${deg})`);
      state.rotations[i] = deg;
      state.undoStack++;
    });
    deletePage = vi.fn((i: number) => {
      state.pageOps.push(`delete(${i})`);
      state.pages--;
      state.undoStack++;
    });
    movePage = vi.fn((a: number, b: number) => {
      state.pageOps.push(`move(${a},${b})`);
      state.undoStack++;
    });
    extractPages = vi.fn((a: number, b: number) => {
      state.pageOps.push(`extract(${a},${b})`);
      return new Uint8Array([1, 2, 3]);
    });
    signPdf = vi.fn((key: Uint8Array, cert: Uint8Array, opts: unknown) => {
      state.signCalls.push({ key: [...key], cert: [...cert], opts });
      return new Uint8Array([37, 80, 68, 70, 45, 83]);
    });
    committedDocument = vi.fn(() => new FakeDoc());
    renderPage = vi.fn((_i: number, scale: number) => {
      const w = Math.max(1, Math.round(10 * scale));
      return { imageData: { width: w, height: w, data: new Uint8ClampedArray(w * w * 4) } };
    });
    committedSnapshot = vi.fn((): Uint8Array | null => new Uint8Array([9, 9]));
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
    textEditEnter = vi.fn((p: number) => {
      state.textCalls.push(`enter(${p})`);
      return state.blocks;
    });
    textEditExit = vi.fn(() => void state.textCalls.push('exit'));
    textEditOpen = vi.fn((id: number) => {
      state.textCalls.push(`open(${id})`);
      state.editText = state.blocks.find((b) => b.id === id)?.text ?? '';
      return true;
    });
    textEditCancel = vi.fn(() => void state.textCalls.push('cancel'));
    textEditCommit = vi.fn((id: number) => {
      state.textCalls.push(`commit(${id})`);
      state.undoStack++; // like the engine: a committed text edit is undoable
      return { committed: true, missing: '' };
    });
    textEditState = vi.fn(() => ({
      blockId: 1, blockFontName: 'F', text: state.editText, caret: 0, caretX: 0, selStart: null, selEnd: null,
      selStartX: null, selEndX: null, x: 10, y: 700, fontSize: 12, width: 50, ascent: 10, descent: 3,
      style: state.style,
    }));
    textEditInsert = vi.fn((t: string) => void (state.editText += t));
    textEditBackspace = vi.fn();
    textEditDeleteForward = vi.fn();
    textEditDeleteAll = vi.fn();
    textEditMove = vi.fn();
    textEditHome = vi.fn();
    textEditEnd = vi.fn();
    textEditClick = vi.fn();
    textEditSelectAll = vi.fn();
    textEditSelectWord = vi.fn();
    textEditToggleBold = vi.fn(() => void state.formatCalls.push('bold'));
    textEditToggleItalic = vi.fn(() => void state.formatCalls.push('italic'));
    textEditToggleUnderline = vi.fn(() => void state.formatCalls.push('underline'));
    textEditToggleStrike = vi.fn(() => void state.formatCalls.push('strike'));
    textEditSetFont = vi.fn((f: string) => void state.formatCalls.push(`font(${f})`));
    textEditSetSize = vi.fn((s: number) => void state.formatCalls.push(`size(${s})`));
    textEditApplyColor = vi.fn((r: number, g: number, b: number) => void state.formatCalls.push(`color(${r},${g},${b})`));
    textEditSetAlign = vi.fn((a: string) => void state.formatCalls.push(`align(${a})`));
    textEditRenderBlock = vi.fn(() => ({ imageData: { width: 4, height: 4, data: new Uint8ClampedArray(64) }, widthPx: 4, heightPx: 4, x: 0, y: 0 }));
    addMarkup = vi.fn((page: number, kind: string, coords: number[], opts: { color?: number[]; opacity?: number; width?: number; contents?: string } = {}) => {
      if (state.markupError) throw new Error(state.markupError);
      const id = state.nextAnnot++;
      const sub = ({ highlight: 'Highlight', underline: 'Underline', strikeout: 'StrikeOut', square: 'Square', circle: 'Circle', ink: 'Ink', note: 'Text' } as Record<string, string>)[kind]!;
      const rect = kind === 'note' ? [coords[0]!, coords[1]! - 20, coords[0]! + 20, coords[1]!] : kind === 'square' || kind === 'circle' ? coords : [Math.min(...coords.filter((_, i) => i % 2 === 0)), Math.min(...coords.filter((_, i) => i % 2 === 1)), Math.max(...coords.filter((_, i) => i % 2 === 0)), Math.max(...coords.filter((_, i) => i % 2 === 1))];
      state.annots.push({ id, page, subtype: sub, rect, color: opts.color ?? [1, 1, 0], opacity: opts.opacity ?? 1, contents: opts.contents ?? '', width: opts.width ?? 2 });
      state.undoStack++;
      return id;
    });
    listMarkup = vi.fn((page: number) => state.annots.filter((a) => a['page'] === page));
    updateMarkup = vi.fn((id: number, patch: Record<string, unknown>) => {
      const a = state.annots.find((x) => x['id'] === id)!;
      if (patch['color']) a['color'] = patch['color'];
      if (patch['opacity'] !== undefined) a['opacity'] = patch['opacity'];
      if (patch['contents'] !== undefined) a['contents'] = patch['contents'];
      const t = patch['translate'] as number[] | undefined;
      if (t) a['rect'] = (a['rect'] as number[]).map((v, i) => v + (i % 2 ? t[1]! : t[0]!));
      if (patch['rect']) a['rect'] = patch['rect'];
      state.undoStack++;
    });
    deleteMarkup = vi.fn((_page: number, id: number) => {
      state.annots = state.annots.filter((a) => a['id'] !== id);
      state.undoStack++;
    });
    listFormFields = vi.fn(() => state.formFields);
    setFormValue = vi.fn((id: number, v: string) => {
      if (state.markupError) throw new Error(state.markupError);
      state.formCalls.push([id, v]);
      state.undoStack++;
    });
    addRedact = vi.fn((...a: unknown[]) => void state.redactCalls.push(a));
    applyRedactions = vi.fn();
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
      if (state.licenseError) throw state.licenseError instanceof Error ? state.licenseError : new Error(state.licenseError);
      state.activated.push(k);
    }),
    isPdfEncrypted: vi.fn((b: Uint8Array) => text(b).startsWith('ENC')),
  };
})();

/** Factory result for `vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule)`. */
export const sdkModule = {
  PdfEditor: sdk.FakeEditor,
  initPdfSdk: sdk.initPdfSdk,
  activateLicense: sdk.activateLicense,
  isPdfEncrypted: sdk.isPdfEncrypted,
  currentLicenseTier: vi.fn(() => sdk.state.tier),
  availableFonts: vi.fn(() => ['Helvetica', 'Times-Roman', 'Courier']),
  // No render worker in the fake SDK: the session renders on the main thread.
  PdfRenderWorker: { spawn: vi.fn(() => null) },
};

export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const PDF = enc('%PDF-1.7\nfake');

export function resetSdk(): void {
  sdk.state.pages = 3;
  sdk.state.tier = 'Pro';
  sdk.state.geometry = false;
  sdk.state.rotations = [0, 0, 0, 0, 0, 0];
  sdk.state.pageOps = [];
  sdk.state.signCalls = [];
  sdk.state.initCalls = 0;
  sdk.state.licenseError = null;
  sdk.state.activated = [];
  sdk.state.signatures = [];
  sdk.state.undoStack = 0;
  sdk.state.redoStack = 0;
  sdk.state.editors = [];
  sdk.state.editText = '';
  sdk.state.textCalls = [];
  sdk.state.formatCalls = [];
  sdk.state.searchArgs = [];
  sdk.state.style = { color: null, font: '', size: 12, bold: false, italic: false, underline: false, strike: false, align: 'left' };
  sdk.state.searchError = null;
  sdk.state.annots = [];
  sdk.state.nextAnnot = 100;
  sdk.state.formFields = [];
  sdk.state.formCalls = [];
  sdk.state.redactCalls = [];
  sdk.state.markupError = null;
  sdk.state.encrypted = false;
  sdk.FakeEditor.open.mockClear();
  sdk.FakeEditor.openWithPassword.mockClear();
}
