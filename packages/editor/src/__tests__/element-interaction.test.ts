import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PDF, enc, resetSdk, sdk } from './fake-sdk';
import { defineEditor } from '../element';
import { resetSdkForTests } from '../session';
import { events, mount, q, resetDom, tick } from './element-helpers';

vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule);

defineEditor();

beforeEach(() => {
  resetSdk();
  resetSdkForTests();
  resetDom();
});
afterEach(() => vi.restoreAllMocks());

describe('save()', () => {
  it('returns bytes, emits `save`, clears dirty and records the time', async () => {
    const el = mount();
    await el.load(PDF, undefined, 'x.pdf');
    el.markDirty();
    expect(el.state.dirty).toBe(true);
    const seen = events(el, ['save']);
    const bytes = await el.save();
    expect(bytes).toBe(sdk.state.saved);
    expect(seen[0]![1].detail.bytes).toBe(bytes);
    expect(el.state.dirty).toBe(false);
    expect(el.state.savedAt).not.toBeNull();
  });

  it('rejects without a document and reports engine failures', async () => {
    const el = mount();
    await expect(el.save()).rejects.toThrow('No document is open');
    await el.load(PDF);
    (el.editor!.save as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
      throw new Error('disk full');
    });
    const seen = events(el, ['error']);
    await expect(el.save()).rejects.toThrow('disk full');
    expect(seen[0]![1].detail.code).toBe('save');
  });

  it('Save button downloads via a blob anchor and emits save', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:pdf');
    const el = mount();
    await el.load(PDF, undefined, 'report');
    const seen = events(el, ['save']);
    q<HTMLButtonElement>(el, '[data-action="save"]').click();
    await tick();
    expect(seen).toHaveLength(1);
    expect(create).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
  });

  it('Ctrl+S and Cmd+S trigger save + download and prevent the browser dialog', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const el = mount();
    await el.load(PDF, undefined, 'k.pdf');
    const seen = events(el, ['save']);
    const ev = new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, composed: true, cancelable: true });
    q(el, '.pdfe-scroll').dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    q(el, '.pdfe-scroll').dispatchEvent(new KeyboardEvent('keydown', { key: 'S', metaKey: true, bubbles: true, composed: true, cancelable: true }));
    await tick();
    expect(seen).toHaveLength(2);
  });

  it('Ctrl+S with nothing focused is handled by the last-used editor only', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const a = mount();
    const b = mount();
    await a.load(PDF);
    await b.load(PDF);
    const sa = events(a, ['save']);
    const sb = events(b, ['save']);
    q(b, '.pdfe-root').dispatchEvent(new Event('pointerdown'));
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, cancelable: true }));
    await tick();
    expect([sa.length, sb.length]).toEqual([0, 1]);
    // A focused element elsewhere on the page disables the document-level fallback.
    const btn = document.createElement('button');
    document.body.append(btn);
    btn.focus();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, cancelable: true }));
    await tick();
    expect(sb).toHaveLength(1);
  });

  it('ignores shortcuts that are not Ctrl/Cmd combos', async () => {
    const el = mount();
    await el.load(PDF);
    const seen = events(el, ['save']);
    q(el, '.pdfe-scroll').dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true, composed: true }));
    q(el, '.pdfe-scroll').dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, altKey: true, bubbles: true, composed: true }));
    await tick();
    expect(seen).toHaveLength(0);
  });
});

describe('dirty / change / undo', () => {
  it('shows the unsaved dot and emits change', async () => {
    const el = mount();
    await el.load(PDF);
    const seen = events(el, ['change']);
    expect(q(el, '[data-testid="dirty-indicator"]').hidden).toBe(true);
    el.markDirty();
    expect(q(el, '[data-testid="dirty-indicator"]').hidden).toBe(false);
    expect(seen.at(-1)![1].detail).toMatchObject({ dirty: true });
    expect(q(el, '.pdfe-status').textContent).toBe('Unsaved changes');
  });

  it('undo/redo buttons are disabled until the engine can undo', async () => {
    const el = mount();
    await el.load(PDF);
    const undo = q<HTMLButtonElement>(el, '[aria-label="Undo"]');
    expect(undo.disabled).toBe(true);
    sdk.state.undoStack = 1;
    el.markDirty();
    expect(undo.disabled).toBe(false);
    undo.click();
    expect(sdk.state.undoStack).toBe(0);
    expect(q<HTMLButtonElement>(el, '[aria-label="Redo"]').disabled).toBe(false);
    el.redo();
    expect(sdk.state.undoStack).toBe(1);
    el.undo();
    el.undo(); // nothing left → no-op
    expect(el.state.canUndo).toBe(false);
  });

  it('Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z drive undo/redo outside text fields', async () => {
    const el = mount();
    await el.load(PDF);
    sdk.state.undoStack = 2;
    el.markDirty();
    const key = (k: string, extra: KeyboardEventInit = {}) =>
      q(el, '.pdfe-scroll').dispatchEvent(new KeyboardEvent('keydown', { key: k, ctrlKey: true, bubbles: true, composed: true, cancelable: true, ...extra }));
    key('z');
    expect(sdk.state.undoStack).toBe(1);
    key('y');
    expect(sdk.state.undoStack).toBe(2);
    key('z');
    key('Z', { shiftKey: true });
    expect(sdk.state.undoStack).toBe(2);
    // Inside the search field the browser's own undo is left alone.
    q(el, '.pdfe-search input').dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, composed: true, cancelable: true }));
    expect(sdk.state.undoStack).toBe(2);
  });

  it('undo/redo without a document are harmless', () => {
    const el = mount();
    el.undo();
    el.redo();
    expect(el.state.canUndo).toBe(false);
  });
});

describe('tool shortcuts', () => {
  const press = (el: HTMLElement, key: string, init: KeyboardEventInit = {}) =>
    q(el, '.pdfe-scroll').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));

  it('V selects the Select tool (advertised in its tooltip); not with modifiers or while typing', async () => {
    const el = mount();
    await el.load(PDF);
    expect(q(el, '[data-tool="select"]').getAttribute('title')).toBe('Select (V)');
    el.setTool('text');
    press(el, 'v', { ctrlKey: true });
    press(el, 'V', { shiftKey: true });
    expect(el.state.tool).toBe('text');
    q(el, '.pdfe-search input').dispatchEvent(new KeyboardEvent('keydown', { key: 'v', bubbles: true, composed: true, cancelable: true }));
    expect(el.state.tool).toBe('text');
    press(el, 'v');
    expect(el.state.tool).toBe('select');
  });

  it('V does nothing when the tool is disabled by the `tools` attribute', async () => {
    const el = mount({ tools: 'text' });
    await el.load(PDF);
    el.setTool('text');
    press(el, 'v');
    expect(el.state.tool).toBe('text');
  });
});

describe('tools', () => {
  it('setTool selects known tools and ignores unknown ones', async () => {
    const el = mount();
    await el.load(PDF);
    el.setTool('nope');
    expect(el.state.tool).toBe('select');
    el.setTool('text');
    expect(el.state.tool).toBe('text');
    el.setTool('select');
    expect(q(el, '[data-tool="select"]').getAttribute('aria-pressed')).toBe('true');
    q(el, '[data-tool="select"]').click();
    expect(el.state.tool).toBe('select');
  });

  it('respects the tools attribute when selecting', async () => {
    const el = mount({ tools: 'annotate' });
    el.setTool('select');
    expect(el.state.tool).toBe('select'); // default stays; disabled tool cannot be chosen explicitly
  });
});

describe('viewport controls', () => {
  it('zooms with the footer buttons, presets and clamps', async () => {
    const el = mount();
    await el.load(PDF);
    const zoom = () => q(el, '[data-testid="zoom-level"]').textContent;
    expect(zoom()).toBe('100%');
    q(el, '[aria-label="Zoom in"]').click();
    expect(zoom()).toBe('125%');
    q(el, '[aria-label="Zoom out"]').click();
    q(el, '[aria-label="Zoom out"]').click();
    expect(zoom()).toBe('75%');
    expect(q(el, '.pdfe-page').style.width).toBe('450px');
    el.setZoom(2);
    expect(zoom()).toBe('200%');
    el.setZoom(99);
    expect(zoom()).toBe('600%');
    el.zoomIn();
    el.zoomOut();
  });

  it('fit-width uses the container width', async () => {
    const el = mount();
    await el.load(PDF);
    const scroller = q(el, '.pdfe-scroll');
    Object.defineProperty(scroller, 'clientWidth', { value: 648, configurable: true });
    q(el, '[data-testid="fit-width"]').click();
    expect(el.state.fitWidth).toBe(true);
    expect(el.state.zoom).toBeCloseTo(600 / 602, 3); // (648 - 2×24 padding) / widest page (602pt)
    el.setZoom(1);
    expect(el.state.fitWidth).toBe(false);
  });

  it('honours the zoom attribute (number and fit-width) and updates live', async () => {
    const el = mount({ zoom: '1.5' });
    await el.load(PDF);
    expect(el.state.zoom).toBe(1.5);
    Object.defineProperty(q(el, '.pdfe-scroll'), 'clientWidth', { value: 648, configurable: true });
    el.setAttribute('zoom', 'fit-width');
    expect(el.state.fitWidth).toBe(true);
    el.setAttribute('zoom', 'garbage');
    expect(el.state.zoom).toBe(1);
    const fit = mount({ zoom: 'fit-width' });
    Object.defineProperty(q(fit, '.pdfe-scroll'), 'clientWidth', { value: 648, configurable: true });
    await fit.load(PDF);
    expect(fit.state.fitWidth).toBe(true);
  });

  it('page indicator and pagechange follow scrolling; thumbnails jump', async () => {
    const el = mount();
    await el.load(PDF);
    const seen = events(el, ['pagechange']);
    const scroller = q(el, '.pdfe-scroll');
    scroller.scrollTop = 1700;
    scroller.dispatchEvent(new Event('scroll'));
    await tick(60);
    expect(q(el, '[data-testid="page-indicator"]').textContent).toBe('Page 3 / 3');
    expect(seen.at(-1)![1].detail).toEqual({ page: 3, pageCount: 3 });
    expect(q(el, '.pdfe-thumb.is-active').getAttribute('data-thumb')).toBe('2');
    el.shadowRoot!.querySelectorAll<HTMLElement>('.pdfe-thumb')[0]!.click();
    expect(scroller.scrollTop).toBeLessThan(100);
    el.goToPage(2);
    expect(scroller.scrollTop).toBeGreaterThan(700);
    el.goToPage(99);
    el.goToPage(-5);
  });

  it('goTo/zoom APIs are no-ops without a document', () => {
    const el = mount();
    el.goToPage(2);
    el.fitWidth();
    el.setZoom(2);
    expect(el.state.zoom).toBe(1);
  });
});

describe('search', () => {
  it('Enter finds the first match, again steps, Shift+Enter goes back; count is shown', async () => {
    const el = mount();
    await el.load(PDF);
    const input = q<HTMLInputElement>(el, '.pdfe-search input');
    input.value = 'Page';
    const enter = (shiftKey = false) => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey, cancelable: true }));
    enter();
    expect(q(el, '.pdfe-count').textContent).toBe('1 / 3');
    expect(el.shadowRoot!.querySelectorAll('.pdfe-hit')).toHaveLength(3);
    expect(el.shadowRoot!.querySelectorAll('.pdfe-hit.is-current')).toHaveLength(1);
    enter();
    expect(q(el, '.pdfe-count').textContent).toBe('2 / 3');
    enter(true);
    enter(true);
    expect(q(el, '.pdfe-count').textContent).toBe('3 / 3');
    expect(el.state).toMatchObject({ matchCount: 3, matchIndex: 2, query: 'Page' });
  });

  it('shows "No results" and clears highlights when the text changes or is emptied', async () => {
    const el = mount();
    await el.load(PDF);
    const input = q<HTMLInputElement>(el, '.pdfe-search input');
    input.value = 'none';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(q(el, '.pdfe-count').textContent).toBe('No results');
    input.value = 'Page';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(el.shadowRoot!.querySelectorAll('.pdfe-hit').length).toBeGreaterThan(0);
    input.value = 'Pag';
    input.dispatchEvent(new Event('input'));
    expect(el.shadowRoot!.querySelectorAll('.pdfe-hit')).toHaveLength(0);
    expect(q(el, '.pdfe-count').textContent).toBe('');
    input.value = '';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(q(el, '.pdfe-count').textContent).toBe('');
  });

  it('reports a failing search engine call without crashing', async () => {
    const el = mount();
    await el.load(PDF);
    sdk.state.searchError = 'search engine failure';
    const seen = events(el, ['error']);
    const input = q<HTMLInputElement>(el, '.pdfe-search input');
    input.value = 'Page';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(q(el, '.pdfe-count').textContent).toBe('Search unavailable');
    expect(seen[0]![1].detail.code).toBe('search');
    expect(el.state.searchFailed).toBe(true);
    sdk.state.searchError = null;
    input.value = 'Pag';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(q(el, '.pdfe-count').textContent).toBe('1 / 3');
  });

  it('Ctrl+F focuses the search box', async () => {
    const el = mount();
    await el.load(PDF);
    const ev = new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true, composed: true, cancelable: true });
    q(el, '.pdfe-scroll').dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(el.shadowRoot!.activeElement).toBe(q(el, '.pdfe-search input'));
  });

  it('search is a no-op without a document', () => {
    const el = mount();
    const input = q<HTMLInputElement>(el, '.pdfe-search input');
    input.value = 'x';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(el.state.matchCount).toBe(0);
  });
});

describe('open: file input and drag & drop', () => {
  const file = (name = 'dropped.pdf', type = 'application/pdf', body: Uint8Array = PDF) => new File([body as BlobPart], name, { type });

  it('Open button clicks the hidden file input; choosing a file loads it', async () => {
    const el = mount();
    const input = q<HTMLInputElement>(el, '[data-testid="file-input"]');
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    q(el, '[data-action="open"]').click();
    q(el, '[data-testid="empty-state"] button').click();
    expect(click).toHaveBeenCalledTimes(2);
    Object.defineProperty(input, 'files', { value: [file('picked.pdf')], configurable: true });
    input.dispatchEvent(new Event('change'));
    await tick(80);
    expect(q(el, '.pdfe-name').textContent).toBe('picked.pdf');
    input.dispatchEvent(new Event('change')); // files now empty list value is still mocked; ignore
  });

  const dropEvent = (type: string, files: File[], types: string[] = ['Files']) => {
    const ev = new Event(type, { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(ev, 'dataTransfer', { value: { types, files, dropEffect: 'none' } });
    return ev;
  };

  it('shows the drop veil while dragging files and opens the dropped PDF', async () => {
    const el = mount();
    const root = q(el, '.pdfe-root');
    root.dispatchEvent(dropEvent('dragenter', []));
    expect(q(el, '.pdfe-veil').hidden).toBe(false);
    root.dispatchEvent(dropEvent('dragover', []));
    root.dispatchEvent(dropEvent('dragleave', []));
    expect(q(el, '.pdfe-veil').hidden).toBe(true);
    root.dispatchEvent(dropEvent('dragover', []));
    root.dispatchEvent(dropEvent('drop', [file('readme.txt', 'text/plain', enc('x')), file('d.pdf')]));
    expect(q(el, '.pdfe-veil').hidden).toBe(true);
    await tick(80);
    expect(q(el, '.pdfe-name').textContent).toBe('d.pdf');
  });

  it('ignores non-file drags and drops without files', async () => {
    const el = mount();
    const root = q(el, '.pdfe-root');
    const ev = dropEvent('dragenter', [], ['text/plain']);
    root.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    expect(q(el, '.pdfe-veil').hidden).toBe(true);
    root.dispatchEvent(dropEvent('drop', []));
    await tick();
    expect(el.state.hasDoc).toBe(false);
  });

  it('falls back to the first file when none is recognisably a PDF', async () => {
    const el = mount();
    q(el, '.pdfe-root').dispatchEvent(dropEvent('drop', [file('noext', '')]));
    await tick(80);
    expect(el.state.hasDoc).toBe(true);
  });
});

