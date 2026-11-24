import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import React, { createRef } from 'react';

// Stand-in for the real element: records calls, lets the test fire its events.
const api = vi.hoisted(() => ({
  load: vi.fn(async () => undefined),
  save: vi.fn(async () => new Uint8Array([1, 2, 3])),
  setTool: vi.fn(),
  undo: vi.fn(),
  redo: vi.fn(),
}));

vi.mock('@pdf-core/editor', () => {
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

import { PdfEditor } from '../PdfEditor';
import type { PdfEditorHandle } from '../PdfEditor';

beforeAll(() => vi.clearAllMocks());
afterEach(cleanup);

const el = (c: HTMLElement) => c.querySelector('pdf-editor') as HTMLElement & { strings: unknown };
const fire = (node: Element, name: string, detail: unknown) => node.dispatchEvent(new CustomEvent(name, { detail }));

describe('<PdfEditor> (React)', () => {
  it('renders a <pdf-editor> element with class and style', () => {
    const { container } = render(<PdfEditor className="ed" style={{ height: 300 }} />);
    const node = el(container);
    expect(node).toBeTruthy();
    expect(node.getAttribute('class')).toBe('ed');
    expect(node.style.height).toBe('300px');
  });

  it('maps props to attributes and removes them when cleared', () => {
    const { container, rerender } = render(
      <PdfEditor src="/a.pdf" tools="view" lang="vi" theme="dark" zoom="fit-width" licenseKey="KEY" wasmUrl="/x.wasm" />,
    );
    const node = el(container);
    expect(node.getAttribute('src')).toBe('/a.pdf');
    expect(node.getAttribute('tools')).toBe('view');
    expect(node.getAttribute('lang')).toBe('vi');
    expect(node.getAttribute('theme')).toBe('dark');
    expect(node.getAttribute('zoom')).toBe('fit-width');
    expect(node.getAttribute('license-key')).toBe('KEY');
    expect(node.getAttribute('wasm-url')).toBe('/x.wasm');
    rerender(<PdfEditor src="/b.pdf" zoom={1.5} />);
    expect(node.getAttribute('src')).toBe('/b.pdf');
    expect(node.getAttribute('zoom')).toBe('1.5');
    expect(node.hasAttribute('tools')).toBe(false);
    expect(node.hasAttribute('license-key')).toBe(false);
  });

  it('passes strings through the property', () => {
    const strings = { save: 'Lưu' };
    const { container, rerender } = render(<PdfEditor strings={strings} />);
    expect(el(container).strings).toBe(strings);
    const next = { save: 'Ghi' };
    rerender(<PdfEditor strings={next} />);
    expect(el(container).strings).toBe(next);
  });

  it('maps element events to callbacks and always calls the latest callback', () => {
    const calls: string[] = [];
    const first = vi.fn(() => calls.push('first'));
    const second = vi.fn(() => calls.push('second'));
    const onReady = vi.fn();
    const onSave = vi.fn();
    const onError = vi.fn();
    const onChange = vi.fn();
    const onPageChange = vi.fn();
    const { container, rerender } = render(
      <PdfEditor onReady={onReady} onSave={onSave} onError={onError} onChange={onChange} onPageChange={onPageChange} />,
    );
    const node = el(container);
    fire(node, 'ready', { pageCount: 3 });
    fire(node, 'save', { bytes: new Uint8Array([9]) });
    fire(node, 'error', { code: 'parse', message: 'x' });
    fire(node, 'change', { dirty: true, canUndo: false, canRedo: false });
    fire(node, 'pagechange', { page: 2, pageCount: 3 });
    expect(onReady).toHaveBeenCalledWith({ pageCount: 3 });
    expect(onSave).toHaveBeenCalledWith(new Uint8Array([9]));
    expect(onError).toHaveBeenCalledWith({ code: 'parse', message: 'x' });
    expect(onChange).toHaveBeenCalledWith({ dirty: true, canUndo: false, canRedo: false });
    expect(onPageChange).toHaveBeenCalledWith({ page: 2, pageCount: 3 });

    rerender(<PdfEditor onReady={first} />);
    rerender(<PdfEditor onReady={second} />);
    fire(node, 'ready', { pageCount: 1 });
    expect(calls).toEqual(['second']);
    expect(first).not.toHaveBeenCalled();
    // events without a handler are ignored
    fire(node, 'save', { bytes: new Uint8Array() });
  });

  it('removes listeners on unmount', () => {
    const onReady = vi.fn();
    const { container, unmount } = render(<PdfEditor onReady={onReady} />);
    const node = el(container);
    unmount();
    fire(node, 'ready', { pageCount: 1 });
    expect(onReady).not.toHaveBeenCalled();
  });

  it('exposes load/save/setTool/undo/redo/element through ref', async () => {
    const ref = createRef<PdfEditorHandle>();
    const { container } = render(<PdfEditor ref={ref} />);
    const bytes = new Uint8Array([1]);
    await ref.current!.load(bytes, 'pw');
    expect(api.load).toHaveBeenCalledWith(bytes, 'pw');
    expect(await ref.current!.save()).toEqual(new Uint8Array([1, 2, 3]));
    ref.current!.setTool('select');
    ref.current!.undo();
    ref.current!.redo();
    expect(api.setTool).toHaveBeenCalledWith('select');
    expect(api.undo).toHaveBeenCalled();
    expect(api.redo).toHaveBeenCalled();
    expect(ref.current!.element).toBe(el(container));
  });
});
