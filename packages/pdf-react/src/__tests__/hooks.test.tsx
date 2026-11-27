import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { makeBitmap, makeDoc } from './helpers';

const wasm = vi.hoisted(() => ({
  init: vi.fn(async () => undefined),
  parse: vi.fn(),
  parsePw: vi.fn(),
  render: vi.fn(),
}));

vi.mock('@rectopdf/sdk/wasm', () => ({
  WasmDocument: { parse: wasm.parse, parse_with_password: wasm.parsePw },
  WasmRenderer: { render_page: wasm.render },
}));
vi.mock('@rectopdf/ui-core', async () => {
  const actual = await vi.importActual<typeof import('@rectopdf/ui-core')>('@rectopdf/ui-core');
  return { ...actual, initWasm: wasm.init };
});

import { usePdfDocument } from '../hooks/usePdfDocument';
import { usePdfRenderer } from '../hooks/usePdfRenderer';
import { useSearch } from '../hooks/useSearch';

beforeEach(() => {
  vi.clearAllMocks();
  wasm.init.mockResolvedValue(undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

// Sources must be referentially stable across renders, like a real caller's state.
const ZERO = new Uint8Array([0]);

describe('usePdfDocument', () => {
  it('stays idle without a source', () => {
    const { result } = renderHook(() => usePdfDocument(null));
    expect(result.current).toEqual({ doc: null, loading: false, error: null });
    expect(wasm.parse).not.toHaveBeenCalled();
  });

  it('opens bytes: initialises WASM, parses, exposes the document', async () => {
    const doc = makeDoc();
    wasm.parse.mockReturnValue(doc);
    const bytes = new Uint8Array([1, 2]);
    const { result } = renderHook(() => usePdfDocument(bytes));
    await waitFor(() => expect(result.current.doc).toBe(doc));
    expect(wasm.init).toHaveBeenCalled();
    expect(wasm.parse).toHaveBeenCalledWith(bytes);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('opens a URL through fetch', async () => {
    const doc = makeDoc();
    wasm.parse.mockReturnValue(doc);
    const fetchMock = vi.fn(async () => ({ arrayBuffer: async () => new Uint8Array([7, 8]).buffer }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePdfDocument('/doc.pdf'));
    await waitFor(() => expect(result.current.doc).toBe(doc));
    expect(fetchMock).toHaveBeenCalledWith('/doc.pdf');
    expect(Array.from(wasm.parse.mock.calls[0][0] as Uint8Array)).toEqual([7, 8]);
  });

  it('uses parse_with_password (UTF-8 encoded) when a password is given', async () => {
    const doc = makeDoc();
    wasm.parsePw.mockReturnValue(doc);
    const bytes = new Uint8Array([1]);
    const { result } = renderHook(() => usePdfDocument(bytes, 'mật'));
    await waitFor(() => expect(result.current.doc).toBe(doc));
    expect(wasm.parse).not.toHaveBeenCalled();
    expect(wasm.parsePw).toHaveBeenCalledWith(bytes, new TextEncoder().encode('mật'));
  });

  it('reports parse failures as an Error and leaves doc null', async () => {
    wasm.parse.mockImplementation(() => {
      throw new Error('bad xref at offset 12');
    });
    const { result } = renderHook(() => usePdfDocument(ZERO));
    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));
    expect(result.current.error?.message).toBe('bad xref at offset 12');
    expect(result.current.doc).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('wraps non-Error rejections', async () => {
    wasm.parse.mockImplementation(() => {
      throw 'encrypted'; // wasm-bindgen often throws plain strings
    });
    const { result } = renderHook(() => usePdfDocument(ZERO));
    await waitFor(() => expect(result.current.error?.message).toBe('encrypted'));
  });

  it('reports a failing WASM init', async () => {
    wasm.init.mockRejectedValueOnce(new Error('wasm failed'));
    const { result } = renderHook(() => usePdfDocument(ZERO));
    await waitFor(() => expect(result.current.error?.message).toBe('wasm failed'));
  });

  it('frees the previous document when the source changes and on unmount', async () => {
    const a = makeDoc();
    const b = makeDoc();
    wasm.parse.mockReturnValueOnce(a).mockReturnValueOnce(b);
    const first = new Uint8Array([1]);
    const second = new Uint8Array([2]);
    const { result, rerender, unmount } = renderHook(({ src }) => usePdfDocument(src), {
      initialProps: { src: first },
    });
    await waitFor(() => expect(result.current.doc).toBe(a));
    rerender({ src: second });
    await waitFor(() => expect(result.current.doc).toBe(b));
    expect(a.free).toHaveBeenCalledTimes(1);
    expect(b.free).not.toHaveBeenCalled();
    unmount();
    expect(b.free).toHaveBeenCalledTimes(1);
  });

  it('ignores a stale load that resolves after the source changed', async () => {
    const stale = makeDoc();
    const fresh = makeDoc();
    const first = new Uint8Array([1]);
    const second = new Uint8Array([2]);
    let release: () => void = () => undefined;
    wasm.init.mockImplementationOnce(() => new Promise<undefined>((r) => (release = () => r(undefined))));
    wasm.parse.mockImplementation((b: Uint8Array) => (b === first ? stale : fresh));
    const { result, rerender } = renderHook(({ src }) => usePdfDocument(src), {
      initialProps: { src: first as Uint8Array | null },
    });
    rerender({ src: second });
    await waitFor(() => expect(result.current.doc).toBe(fresh));
    await act(async () => release());
    expect(result.current.doc).toBe(fresh);
  });

  it('clears the document when the source becomes null', async () => {
    wasm.parse.mockReturnValue(makeDoc());
    const bytes = new Uint8Array([1]);
    const { result, rerender } = renderHook(({ src }) => usePdfDocument(src), {
      initialProps: { src: bytes as Uint8Array | null },
    });
    await waitFor(() => expect(result.current.doc).not.toBeNull());
    rerender({ src: null });
    await waitFor(() => expect(result.current.doc).toBeNull());
  });
});

describe('usePdfRenderer', () => {
  function setup(opts: { withCanvas?: boolean; doc?: ReturnType<typeof makeDoc> | null; scale?: number; onRendered?: (w: number, h: number) => void }) {
    const canvas = document.createElement('canvas');
    const doc = opts.doc === undefined ? makeDoc() : opts.doc;
    return {
      canvas,
      doc,
      ...renderHook(
        ({ scale }) => {
          const ref = useRef<HTMLCanvasElement | null>(opts.withCanvas === false ? null : canvas);
          return usePdfRenderer(ref, doc as never, 3, scale, opts.onRendered);
        },
        { initialProps: { scale: opts.scale ?? 1.5 } },
      ),
    };
  }

  it('renders the page at scale x dpr, sizes the canvas and frees the bitmap', async () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
    const bitmap = makeBitmap(300, 400);
    wasm.render.mockReturnValue(bitmap);
    const onRendered = vi.fn();
    const { canvas, doc } = setup({ onRendered });
    await waitFor(() => expect(onRendered).toHaveBeenCalledWith(150, 200));
    expect(wasm.render).toHaveBeenCalledWith(doc, 3, 3);
    expect(canvas.width).toBe(300);
    expect(canvas.height).toBe(400);
    expect(canvas.style.width).toBe('150px');
    expect(canvas.style.height).toBe('200px');
    expect(bitmap.free).toHaveBeenCalled();
    Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true });
  });

  it('re-renders when the scale changes', async () => {
    wasm.render.mockImplementation(() => makeBitmap());
    const { rerender } = setup({ scale: 1 });
    await waitFor(() => expect(wasm.render).toHaveBeenCalledTimes(1));
    rerender({ scale: 2 });
    await waitFor(() => expect(wasm.render).toHaveBeenCalledTimes(2));
    expect(wasm.render.mock.calls[1][2]).toBe(2);
  });

  it('does nothing without a canvas or a document', async () => {
    setup({ withCanvas: false });
    setup({ doc: null });
    await new Promise((r) => setTimeout(r, 20));
    expect(wasm.render).not.toHaveBeenCalled();
  });

  it('still frees the bitmap when the 2D context is unavailable', async () => {
    const bitmap = makeBitmap();
    wasm.render.mockReturnValue(bitmap);
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const onRendered = vi.fn();
    setup({ onRendered });
    await waitFor(() => expect(onRendered).toHaveBeenCalled());
    expect(bitmap.free).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('useSearch', () => {
  const hits = [{ page_index: 1, text: 'Việt', bounds: [0, 0, 1, 1] }];

  it('searches the document and exposes results', () => {
    const doc = makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) });
    const { result } = renderHook(() => useSearch(doc as never));
    act(() => result.current.search('Việt', true));
    expect(doc.search_text).toHaveBeenCalledWith('Việt', true);
    expect(result.current.query).toBe('Việt');
    expect(result.current.results).toEqual(hits);
  });

  it('defaults to case-insensitive search', () => {
    const doc = makeDoc();
    const { result } = renderHook(() => useSearch(doc as never));
    act(() => result.current.search('x'));
    expect(doc.search_text).toHaveBeenCalledWith('x', false);
  });

  it('empty or blank query and missing doc give no results', () => {
    const doc = makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) });
    const { result, rerender } = renderHook(({ d }) => useSearch(d as never), { initialProps: { d: doc as unknown } });
    act(() => result.current.search('a'));
    expect(result.current.results).toHaveLength(1);
    act(() => result.current.search('   '));
    expect(result.current.results).toEqual([]);
    rerender({ d: null });
    act(() => result.current.search('a'));
    expect(result.current.results).toEqual([]);
    expect(result.current.query).toBe('a');
  });

  it('clear resets query and results', () => {
    const doc = makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) });
    const { result } = renderHook(() => useSearch(doc as never));
    act(() => result.current.search('a'));
    act(() => result.current.clear());
    expect(result.current.query).toBe('');
    expect(result.current.results).toEqual([]);
  });
});
