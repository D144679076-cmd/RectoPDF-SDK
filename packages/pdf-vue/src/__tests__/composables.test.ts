import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { nextTick, ref, shallowRef, type Ref } from 'vue';
import { makeBitmap, makeDoc } from './helpers';
import { WasmDocument, WasmRenderer } from '@rectopdf/sdk/wasm';

// `@rectopdf/sdk/wasm` is aliased to ./wasm-stub.ts (see vitest.config.ts).
const parse = vi.mocked(WasmDocument.parse);
const parsePw = vi.mocked(WasmDocument.parse_with_password);
const render = vi.mocked(WasmRenderer.render_page);

const init = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('@rectopdf/ui-core', async () => {
  const actual = await vi.importActual<typeof import('@rectopdf/ui-core')>('@rectopdf/ui-core');
  return { ...actual, initWasm: init };
});

import { usePdfDocument } from '../composables/usePdfDocument';
import { usePdfRenderer } from '../composables/usePdfRenderer';
import { useSearch } from '../composables/useSearch';

/** Run a composable inside a real component so lifecycle hooks work. */
function withSetup<T>(fn: () => T) {
  let result!: T;
  const wrapper = mount({
    setup() {
      result = fn();
      return () => null;
    },
  });
  return { result, wrapper };
}

beforeEach(() => {
  vi.clearAllMocks();
  init.mockResolvedValue(undefined);
});
afterEach(() => {
  Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true });
  vi.unstubAllGlobals();
});

describe('usePdfDocument', () => {
  it('stays idle without a source', async () => {
    const { result } = withSetup(() => usePdfDocument(ref(null)));
    await flushPromises();
    expect(result.doc.value).toBeNull();
    expect(result.loading.value).toBe(false);
    expect(parse).not.toHaveBeenCalled();
  });

  it('opens bytes: initialises WASM, parses, exposes the document', async () => {
    const doc = makeDoc();
    parse.mockReturnValue(doc as never);
    const bytes = new Uint8Array([1, 2]);
    const { result } = withSetup(() => usePdfDocument(ref<Uint8Array | string | null>(bytes)));
    await flushPromises();
    expect(init).toHaveBeenCalled();
    expect(parse).toHaveBeenCalledWith(bytes);
    expect(result.doc.value).toStrictEqual(doc);
    expect(result.loading.value).toBe(false);
    expect(result.error.value).toBeNull();
  });

  it('opens a URL through fetch', async () => {
    parse.mockReturnValue(makeDoc() as never);
    const fetchMock = vi.fn(async () => ({ arrayBuffer: async () => new Uint8Array([7, 8]).buffer }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = withSetup(() => usePdfDocument(ref<Uint8Array | string | null>('/doc.pdf')));
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledWith('/doc.pdf');
    expect(Array.from(parse.mock.calls[0][0] as Uint8Array)).toEqual([7, 8]);
    expect(result.doc.value).not.toBeNull();
  });

  it('uses parse_with_password (UTF-8 encoded) when a password is given', async () => {
    parsePw.mockReturnValue(makeDoc() as never);
    const bytes = new Uint8Array([1]);
    withSetup(() => usePdfDocument(ref<Uint8Array | string | null>(bytes), ref<string | undefined>('mật')));
    await flushPromises();
    expect(parse).not.toHaveBeenCalled();
    expect(parsePw).toHaveBeenCalledWith(bytes, new TextEncoder().encode('mật'));
  });

  it('reports parse failures as an Error and leaves doc null', async () => {
    parse.mockImplementation(() => {
      throw new Error('bad xref at offset 12');
    });
    const { result } = withSetup(() => usePdfDocument(ref<Uint8Array | string | null>(new Uint8Array([0]))));
    await flushPromises();
    expect(result.error.value).toBeInstanceOf(Error);
    expect(result.error.value?.message).toBe('bad xref at offset 12');
    expect(result.doc.value).toBeNull();
    expect(result.loading.value).toBe(false);
  });

  it('wraps non-Error rejections and failing WASM init', async () => {
    parse.mockImplementation(() => {
      throw 'encrypted'; // wasm-bindgen often throws plain strings
    });
    const a = withSetup(() => usePdfDocument(ref<Uint8Array | string | null>(new Uint8Array([0]))));
    await flushPromises();
    expect(a.result.error.value?.message).toBe('encrypted');

    init.mockRejectedValueOnce(new Error('wasm failed'));
    const b = withSetup(() => usePdfDocument(ref<Uint8Array | string | null>(new Uint8Array([0]))));
    await flushPromises();
    expect(b.result.error.value?.message).toBe('wasm failed');
  });

  it('frees the previous document when the source changes and the current one on unmount', async () => {
    const a = makeDoc();
    const b = makeDoc();
    parse.mockReturnValueOnce(a as never).mockReturnValueOnce(b as never);
    const source: Ref<Uint8Array | string | null> = ref(new Uint8Array([1]));
    const { result, wrapper } = withSetup(() => usePdfDocument(source));
    await flushPromises();
    source.value = new Uint8Array([2]);
    await flushPromises();
    expect(a.free).toHaveBeenCalledTimes(1);
    expect(b.free).not.toHaveBeenCalled();
    expect(result.doc.value).not.toBeNull();
    wrapper.unmount();
    expect(b.free).toHaveBeenCalledTimes(1);
  });

  it('ignores a stale load that resolves after the source changed', async () => {
    const stale = makeDoc();
    const fresh = makeDoc();
    const first = new Uint8Array([1]);
    const second = new Uint8Array([2]);
    let release: () => void = () => undefined;
    init.mockImplementationOnce(() => new Promise<undefined>((r) => (release = () => r(undefined))));
    parse.mockImplementation(((b: Uint8Array) => (b === first ? stale : fresh)) as never);
    const source: Ref<Uint8Array | string | null> = ref(first);
    const { result } = withSetup(() => usePdfDocument(source));
    await nextTick();
    source.value = second;
    await flushPromises();
    release();
    await flushPromises();
    expect(result.doc.value).toStrictEqual(fresh);
  });

  it('clears and frees the document when the source becomes null', async () => {
    const doc = makeDoc();
    parse.mockReturnValue(doc as never);
    const source: Ref<Uint8Array | string | null> = ref(new Uint8Array([1]));
    const { result } = withSetup(() => usePdfDocument(source));
    await flushPromises();
    source.value = null;
    await flushPromises();
    expect(result.doc.value).toBeNull();
    expect(doc.free).toHaveBeenCalled();
  });
});

describe('usePdfRenderer', () => {
  function setup(opts: { canvas?: boolean; doc?: boolean; onRendered?: (w: number, h: number) => void } = {}) {
    const canvas = document.createElement('canvas');
    const doc = makeDoc();
    const refs = {
      canvas: ref<HTMLCanvasElement | null>(opts.canvas === false ? null : canvas),
      doc: shallowRef<unknown>(opts.doc === false ? null : doc),
      pageIndex: ref(3),
      scale: ref(1.5),
    };
    withSetup(() => usePdfRenderer(refs.canvas, refs.doc as never, refs.pageIndex, refs.scale, opts.onRendered));
    return { ...refs, canvas, doc };
  }

  it('renders the page at scale x dpr, sizes the canvas and frees the bitmap', async () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
    const bitmap = makeBitmap(300, 400);
    render.mockReturnValue(bitmap as never);
    const onRendered = vi.fn();
    const { canvas, doc } = setup({ onRendered });
    await flushPromises();
    expect(render).toHaveBeenCalledWith(doc, 3, 3);
    expect(canvas.width).toBe(300);
    expect(canvas.height).toBe(400);
    expect(canvas.style.width).toBe('150px');
    expect(canvas.style.height).toBe('200px');
    expect(bitmap.free).toHaveBeenCalled();
    expect(onRendered).toHaveBeenCalledWith(150, 200);
  });

  it('re-renders when scale or page index change', async () => {
    render.mockImplementation((() => makeBitmap()) as never);
    const { scale, pageIndex } = setup();
    await flushPromises();
    expect(render).toHaveBeenCalledTimes(1);
    scale.value = 2;
    await flushPromises();
    expect(render).toHaveBeenCalledTimes(2);
    expect(render.mock.calls[1][2]).toBe(2);
    pageIndex.value = 4;
    await flushPromises();
    expect(render).toHaveBeenCalledTimes(3);
    expect(render.mock.calls[2][1]).toBe(4);
  });

  it('does nothing without a canvas or a document', async () => {
    setup({ canvas: false });
    setup({ doc: false });
    await flushPromises();
    expect(render).not.toHaveBeenCalled();
  });

  it('still frees the bitmap when the 2D context is unavailable', async () => {
    const bitmap = makeBitmap();
    render.mockReturnValue(bitmap as never);
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const onRendered = vi.fn();
    setup({ onRendered });
    await flushPromises();
    expect(bitmap.free).toHaveBeenCalled();
    expect(onRendered).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('useSearch', () => {
  const hits = [{ page_index: 1, text: 'Việt', bounds: [0, 0, 1, 1] }];

  it('searches the document and exposes results', () => {
    const doc = makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) });
    const s = useSearch(ref(doc) as never);
    s.search('Việt', true);
    expect(doc.search_text).toHaveBeenCalledWith('Việt', true);
    expect(s.query.value).toBe('Việt');
    expect(s.results.value).toEqual(hits);
  });

  it('defaults to case-insensitive search', () => {
    const doc = makeDoc();
    useSearch(ref(doc) as never).search('x');
    expect(doc.search_text).toHaveBeenCalledWith('x', false);
  });

  it('blank query or missing doc gives no results', () => {
    const doc = ref<unknown>(makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) }));
    const s = useSearch(doc as never);
    s.search('a');
    expect(s.results.value).toHaveLength(1);
    s.search('   ');
    expect(s.results.value).toEqual([]);
    doc.value = null;
    s.search('a');
    expect(s.results.value).toEqual([]);
    expect(s.query.value).toBe('a');
  });

  it('clear resets query and results', () => {
    const doc = makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) });
    const s = useSearch(ref(doc) as never);
    s.search('a');
    s.clear();
    expect(s.query.value).toBe('');
    expect(s.results.value).toEqual([]);
  });
});
