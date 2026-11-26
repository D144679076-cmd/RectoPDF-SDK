import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';

const api = vi.hoisted(() => ({
  load: vi.fn(async () => undefined),
  save: vi.fn(async () => new Uint8Array([1, 2, 3])),
  setTool: vi.fn(),
  undo: vi.fn(),
  redo: vi.fn(),
}));

vi.mock('@rectopdf/editor', () => {
  class StubEditor extends HTMLElement {
    strings: unknown = undefined;
    load = api.load;
    save = api.save;
    setTool = api.setTool;
    undo = api.undo;
    redo = api.redo;
  }
  if (!customElements.get('pdf-editor')) customElements.define('pdf-editor', StubEditor);
  return { PdfEditorElement: StubEditor };
});

import PdfEditor from '../PdfEditor.vue';
import { PdfEditor as ExportedEditor } from '../index';

afterEach(() => {
  vi.clearAllMocks();
});

const node = (w: ReturnType<typeof mount>) => w.element as HTMLElement & { strings: unknown };
const fire = (el: Element, name: string, detail: unknown) => el.dispatchEvent(new CustomEvent(name, { detail }));

describe('<PdfEditor> (Vue)', () => {
  it('is exported from the package index', () => {
    expect(ExportedEditor).toBe(PdfEditor);
  });

  it('renders a <pdf-editor> element', () => {
    const w = mount(PdfEditor);
    expect(w.element.tagName.toLowerCase()).toBe('pdf-editor');
    w.unmount();
  });

  it('maps props to attributes and updates/removes them reactively', async () => {
    const w = mount(PdfEditor, {
      props: { src: '/a.pdf', tools: 'view', lang: 'vi', theme: 'dark', zoom: 'fit-width', licenseKey: 'KEY', wasmUrl: '/x.wasm' },
    });
    const el = node(w);
    expect(el.getAttribute('src')).toBe('/a.pdf');
    expect(el.getAttribute('tools')).toBe('view');
    expect(el.getAttribute('lang')).toBe('vi');
    expect(el.getAttribute('theme')).toBe('dark');
    expect(el.getAttribute('zoom')).toBe('fit-width');
    expect(el.getAttribute('license-key')).toBe('KEY');
    expect(el.getAttribute('wasm-url')).toBe('/x.wasm');
    await w.setProps({ src: '/b.pdf', zoom: 1.5, tools: undefined });
    await nextTick();
    expect(el.getAttribute('src')).toBe('/b.pdf');
    expect(el.getAttribute('zoom')).toBe('1.5');
    expect(el.hasAttribute('tools')).toBe(false);
    w.unmount();
  });

  it('passes strings through the property, initially and on change', async () => {
    const strings = { save: 'Lưu' };
    const w = mount(PdfEditor, { props: { strings } });
    expect(node(w).strings).toStrictEqual(strings);
    const next = { save: 'Ghi' };
    await w.setProps({ strings: next });
    expect(node(w).strings).toStrictEqual(next);
    w.unmount();
  });

  it('maps element events to Vue events', () => {
    const w = mount(PdfEditor);
    const el = w.element;
    fire(el, 'ready', { pageCount: 3 });
    fire(el, 'change', { dirty: true });
    fire(el, 'save', { bytes: new Uint8Array([9]) });
    fire(el, 'error', { code: 'parse' });
    fire(el, 'pagechange', { page: 2, pageCount: 3 });
    expect(w.emitted('ready')![0]).toEqual([{ pageCount: 3 }]);
    expect(w.emitted('change')![0]).toEqual([{ dirty: true }]);
    expect(w.emitted('save')![0]).toEqual([new Uint8Array([9])]);
    expect(w.emitted('error')![0]).toEqual([{ code: 'parse' }]);
    expect(w.emitted('pagechange')![0]).toEqual([{ page: 2, pageCount: 3 }]);
    w.unmount();
  });

  it('stops forwarding events after unmount', () => {
    const onReady = vi.fn();
    const w = mount(PdfEditor, { props: { onReady } });
    const el = w.element;
    fire(el, 'ready', { pageCount: 1 });
    w.unmount();
    fire(el, 'ready', { pageCount: 2 });
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('exposes load/save/setTool/undo/redo/element through the component ref', async () => {
    const w = mount(PdfEditor);
    const vm = w.vm as unknown as {
      load(b: Uint8Array, p?: string): Promise<void>;
      save(): Promise<Uint8Array>;
      setTool(t: string): void;
      undo(): void;
      redo(): void;
      element: HTMLElement;
    };
    const bytes = new Uint8Array([1]);
    await vm.load(bytes, 'pw');
    expect(api.load).toHaveBeenCalledWith(bytes, 'pw');
    expect(await vm.save()).toEqual(new Uint8Array([1, 2, 3]));
    vm.setTool('select');
    vm.undo();
    vm.redo();
    expect(api.setTool).toHaveBeenCalledWith('select');
    expect(api.undo).toHaveBeenCalled();
    expect(api.redo).toHaveBeenCalled();
    expect(vm.element).toBe(w.element);
    w.unmount();
  });
});
