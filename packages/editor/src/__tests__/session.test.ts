import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PDF, enc, resetSdk, sdk } from './fake-sdk';

vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule);
import {
  DocSession, PasswordIncorrectError, PasswordRequiredError, ensureSdk,
  openSession, readPdfVersion, resetSdkForTests, tryActivateLicense,
} from '../session';

beforeEach(() => {
  resetSdk();
  resetSdkForTests();
});

describe('session', () => {
  it('reads the PDF header version', () => {
    expect(readPdfVersion(enc('%PDF-1.4\n...'))).toBe('1.4');
    expect(readPdfVersion(enc('junk'))).toBe('?');
  });

  it('initialises the SDK once and retries after a failure', async () => {
    await ensureSdk('/x.wasm');
    await ensureSdk();
    expect(sdk.state.initCalls).toBe(1);
    resetSdkForTests();
    sdk.initPdfSdk.mockRejectedValueOnce(new Error('net'));
    await expect(ensureSdk()).rejects.toThrow('net');
    await expect(ensureSdk()).resolves.toBeUndefined();
  });

  it('activates a license and reports failures as text', () => {
    expect(tryActivateLicense('KEY')).toBeNull();
    expect(sdk.state.activated).toEqual(['KEY']);
    sdk.state.licenseError = 'expired';
    expect(tryActivateLicense('KEY2')).toEqual({ message: 'expired', kind: 'unknown' });
    sdk.state.licenseError = Object.assign(new Error('x'), { kind: 'wrong_domain' }) as never;
    expect(tryActivateLicense('KEY3')?.kind).toBe('wrong_domain');
  });

  it('opens a plain document and exposes pages, text search and rendering', () => {
    const s = openSession(PDF);
    expect(s).toBeInstanceOf(DocSession);
    expect(s.pageCount).toBe(3);
    expect(s.sizes[1]).toEqual({ widthPt: 601, heightPt: 800 });
    expect(s.pdfVersion).toBe('1.7');
    expect(s.encrypted).toBe(false);
    expect(s.render(0, 2).width).toBe(20);
    expect(s.search('x')).toHaveLength(3);
    expect(s.save()).toBe(sdk.state.saved);
  });

  it('throws a parse error for damaged input', () => {
    expect(() => openSession(enc('BADBADBAD'))).toThrow('parse failed');
  });

  it('asks for a password on encrypted input and rejects wrong ones', () => {
    const bytes = enc('ENCRYPTED');
    expect(() => openSession(bytes)).toThrow(PasswordRequiredError);
    expect(() => openSession(bytes, 'nope')).toThrow(PasswordIncorrectError);
    expect(() => openSession(bytes, '')).toThrow(PasswordIncorrectError);
    const s = openSession(bytes, 'secret');
    expect(s.encrypted).toBe(true);
  });

  it('verifySignatures returns null when the build lacks support', () => {
    const s = openSession(PDF);
    sdk.state.signatures = [{ valid: true }];
    expect(s.verifySignatures()).toEqual([{ valid: true }]);
    sdk.state.signatures = 'throw';
    expect(s.verifySignatures()).toBeNull();
  });

  it('delegates undo/redo and refresh, and frees idempotently', () => {
    const s = openSession(PDF);
    sdk.state.undoStack = 1;
    expect(s.canUndo()).toBe(true);
    expect(s.undo()).toBe(true);
    expect(s.canRedo()).toBe(true);
    expect(s.redo()).toBe(true);
    s.refresh();
    s.free();
    expect(s.editor.free).toHaveBeenCalled();
    s.editor.free = () => {
      throw new Error('double free');
    };
    expect(() => s.free()).not.toThrow();
  });

  it('frees the engine object when the session cannot be built after a successful open', () => {
    sdk.state.pages = 2;
    const spy = vi.spyOn(Array, 'from').mockImplementationOnce(() => {
      throw new Error('page tree broken');
    });
    expect(() => openSession(PDF)).toThrow('page tree broken');
    spy.mockRestore();
    const last = sdk.state.editors[sdk.state.editors.length - 1]!;
    expect(last.free).toHaveBeenCalled();
  });

  it('opening, failing and replacing sessions repeatedly never leaves an engine object live', () => {
    const live = (): number => sdk.state.editors.filter((e) => !(e.free as ReturnType<typeof vi.fn>).mock.calls.length).length;
    let current: DocSession | null = null;
    for (let i = 0; i < 20; i++) {
      expect(() => openSession(enc('ENCRYPTED'))).toThrow(PasswordRequiredError);
      expect(() => openSession(enc('ENCRYPTED'), 'bad')).toThrow(PasswordIncorrectError);
      expect(() => openSession(enc('BADBADBAD'))).toThrow('parse failed');
      const next = openSession(PDF);
      current?.free();
      current = next;
    }
    expect(live()).toBe(1);
    current?.free();
    expect(live()).toBe(0);
  });

  describe('render worker', () => {
    interface FakeWorker {
      broken: Error | null;
      open: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      render: ReturnType<typeof vi.fn>;
      dispose: ReturnType<typeof vi.fn>;
    }
    const fakeWorker = (): FakeWorker => ({
      broken: null,
      open: vi.fn(() => Promise.resolve(3)),
      update: vi.fn(() => Promise.resolve()),
      render: vi.fn((page: number, scale: number) => ({
        promise: Promise.resolve({ width: 1, height: 1, data: new Uint8ClampedArray([page, scale, 0, 255]) }),
        cancel: vi.fn(),
      })),
      dispose: vi.fn(),
    });
    const withWorker = (s: DocSession, w: FakeWorker) => s.enableWorker(() => w as never);

    it('renders on the main thread when no worker can start', async () => {
      const s = openSession(PDF);
      s.enableWorker(() => null);
      expect(s.workerActive).toBe(false);
      const px = await s.renderAsync(0, 2);
      expect(px.width).toBe(20);
      expect(sdk.state.editors[0]!.renderPage).toHaveBeenCalledTimes(1);
    });

    it('mirrors the document into the worker and renders there, not on the main thread', async () => {
      const s = openSession(PDF);
      const w = fakeWorker();
      withWorker(s, w);
      expect(w.open).toHaveBeenCalledWith(PDF);
      const px = await s.renderAsync(2, 1);
      expect([...px.data]).toEqual([2, 1, 0, 255]);
      expect(sdk.state.editors[0]!.renderPage).not.toHaveBeenCalled();
    });

    it('sends a fresh committed snapshot to the worker after every refresh (edit/undo/redo)', () => {
      const s = openSession(PDF);
      const w = fakeWorker();
      withWorker(s, w);
      s.refresh();
      s.refresh();
      expect(w.update).toHaveBeenCalledTimes(2);
      expect(w.update).toHaveBeenCalledWith(new Uint8Array([9, 9]));
    });

    it('falls back to the main thread and drops the worker when it breaks', async () => {
      const s = openSession(PDF);
      const w = fakeWorker();
      withWorker(s, w);
      w.render.mockImplementation(() => {
        w.broken = new Error('crashed');
        return { promise: Promise.reject(new Error('crashed')), cancel: vi.fn() };
      });
      const px = await s.renderAsync(0, 1);
      expect(px.width).toBe(10);
      expect(s.workerActive).toBe(false);
      expect(w.dispose).toHaveBeenCalled();
    });

    it('a per-page render error is surfaced, not silently retried', async () => {
      const s = openSession(PDF);
      const w = fakeWorker();
      withWorker(s, w);
      w.render.mockReturnValue({ promise: Promise.reject(new Error('bad page')), cancel: vi.fn() });
      await expect(s.renderAsync(0, 1)).rejects.toThrow('bad page');
      expect(s.workerActive).toBe(true);
    });

    it('stops using the worker when the engine cannot snapshot (stale mirror would be wrong)', async () => {
      const s = openSession(PDF);
      const w = fakeWorker();
      withWorker(s, w);
      sdk.state.editors[0]!.committedSnapshot.mockReturnValue(null);
      s.refresh();
      expect(s.workerActive).toBe(false);
      expect(w.dispose).toHaveBeenCalled();
      const px = await s.renderAsync(0, 1);
      expect(px.width).toBe(10);
    });

    it('never uses a worker for encrypted documents, and free() disposes it', () => {
      const encDoc = openSession(enc('ENC-pdf'), 'secret');
      const w1 = fakeWorker();
      withWorker(encDoc, w1);
      expect(w1.open).not.toHaveBeenCalled();
      const s = openSession(PDF);
      const w = fakeWorker();
      withWorker(s, w);
      s.free();
      expect(w.dispose).toHaveBeenCalled();
    });
  });
});
