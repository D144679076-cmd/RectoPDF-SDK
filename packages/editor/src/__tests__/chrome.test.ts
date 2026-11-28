import { describe, expect, it, vi } from 'vitest';
import { createTranslator } from '../i18n';
import { registerTool, registeredTools, enabledTools, parseToolGroups } from '../tools';
import { icon, registerIcon } from '../icons';
import { h, clear } from '../dom';
import { Toolbar } from '../view/toolbar';
import { Footer } from '../view/footer';
import { Panel, summariseSignatures } from '../view/panel';
import { emptyState, errorState, loadingState, passwordDialog } from '../view/states';
import { Thumbnails } from '../view/thumbnails';
import { RenderQueue } from '../view/render-queue';
import { SearchController } from '../search';
import { initialState } from '../state';
import type { SignatureVerification } from '@rectopdf/sdk';

const t = createTranslator('en');
const sig = (o: Partial<SignatureVerification>): SignatureVerification =>
  ({ field_name: 'S', valid: true, covers_whole_file: true, revocation: 'good', pades_level: 'B-LT', doc_timestamp: false, ...o }) as SignatureVerification;

describe('dom + icons', () => {
  it('builds elements with props and children', () => {
    const fn = vi.fn();
    const el = h('button', { class: 'a', attrs: { type: 'button', 'data-x': 1, off: false, un: undefined, on: true }, on: { click: fn }, text: 'hi' }, 'x', null, false, h('i'));
    el.click();
    expect(fn).toHaveBeenCalled();
    expect(el.className).toBe('a');
    expect(el.getAttribute('data-x')).toBe('1');
    expect(el.hasAttribute('off')).toBe(false);
    expect(el.hasAttribute('on')).toBe(true);
    clear(el);
    expect(el.childNodes).toHaveLength(0);
    expect(h('div', { html: '<b>x</b>' }).querySelector('b')).toBeTruthy();
  });
  it('renders registered icons as decorative svg', () => {
    expect(icon('select')).toContain('aria-hidden="true"');
    registerIcon('custom', '<path d="M0 0"/>');
    expect(icon('custom', 20)).toContain('width="20"');
    expect(icon('missing')).toContain('<svg');
  });
});

describe('tool registry', () => {
  it('ships the built-in tools', () => {
    expect(registeredTools().map((x) => x.id).slice(0, 6)).toEqual(['select', 'text', 'annotate', 'forms', 'redact', 'sign']);
  });
  it('parses the tools attribute', () => {
    expect(parseToolGroups(null)).toBeNull();
    expect(parseToolGroups('  ')).toBeNull();
    expect([...parseToolGroups('View, text ,')!]).toEqual(['view', 'text']);
  });
  it('filters by group or id and supports registering new tools', () => {
    expect(enabledTools(null).map((x) => x.id).slice(0, 6)).toEqual(['select', 'text', 'annotate', 'forms', 'redact', 'sign']);
    expect(enabledTools(new Set(['text'])).map((x) => x.id)).toEqual(['text']);
    expect(enabledTools(new Set(['nothing']))).toEqual([]);
    expect(enabledTools(new Set(['select']))).toHaveLength(1);
    registerTool({ id: 'zz', group: 'zgroup', icon: 'select', label: 'toolSelect', title: 'toolSelectTitle', separatorBefore: true, showLabel: true });
    expect(enabledTools(new Set(['zgroup'])).map((x) => x.id)).toEqual(['zz']);
    registerTool({ id: 'zz', group: 'zgroup2', icon: 'select', label: 'toolSelect', title: 'toolSelectTitle' });
    expect(registeredTools().filter((x) => x.id === 'zz')).toHaveLength(1);
    expect(enabledTools(new Set(['zgroup2'])).map((x) => x.id)).toEqual(['zz']);
  });
});

describe('Toolbar', () => {
  const make = () => {
    const cb = { onTool: vi.fn(), onUndo: vi.fn(), onRedo: vi.fn(), onFind: vi.fn(), onQueryChange: vi.fn(), onOpen: vi.fn(), onSave: vi.fn() };
    const tb = new Toolbar(t, cb);
    document.body.append(tb.el);
    return { tb, cb };
  };

  it('renders one button per enabled tool, data-driven', () => {
    const { tb, cb } = make();
    tb.setTools(enabledTools(null).filter((x) => x.id === 'select'), 'select');
    const btns = tb.el.querySelectorAll('[data-tool]');
    expect(btns).toHaveLength(1);
    expect(btns[0]!.getAttribute('aria-pressed')).toBe('true');
    (btns[0] as HTMLElement).click();
    expect(cb.onTool).toHaveBeenCalledWith('select');
  });

  it('renders label + separator for tools that ask for them and hides the nav when empty', () => {
    const { tb } = make();
    tb.setTools(
      [
        { id: 'a', group: 'g', icon: 'select', label: 'toolSelect', title: 'toolSelectTitle', showLabel: true },
        { id: 'b', group: 'g', icon: 'select', label: 'toolSelect', title: 'toolSelectTitle', separatorBefore: true },
      ],
      'b',
    );
    expect(tb.el.querySelector('.pdfe-tool-label')!.textContent).toBe('Select');
    expect(tb.el.querySelectorAll('.pdfe-sep')).toHaveLength(1);
    tb.setTools([], 'select');
    expect(tb.el.querySelector<HTMLElement>('.pdfe-tools')!.hidden).toBe(true);
  });

  it('starts with undo/redo/save disabled and enables them from state', () => {
    const { tb, cb } = make();
    const undo = tb.el.querySelector<HTMLButtonElement>('[aria-label="Undo"]')!;
    const redo = tb.el.querySelector<HTMLButtonElement>('[aria-label="Redo"]')!;
    const save = tb.el.querySelector<HTMLButtonElement>('[data-action="save"]')!;
    expect([undo.disabled, redo.disabled, save.disabled]).toEqual([true, true, true]);
    tb.update({ ...initialState(), hasDoc: true, canUndo: true, canRedo: true });
    expect([undo.disabled, redo.disabled, save.disabled]).toEqual([false, false, false]);
    undo.click();
    redo.click();
    save.click();
    tb.el.querySelector<HTMLElement>('[data-action="open"]')!.click();
    expect(cb.onUndo).toHaveBeenCalled();
    expect(cb.onRedo).toHaveBeenCalled();
    expect(cb.onSave).toHaveBeenCalled();
    expect(cb.onOpen).toHaveBeenCalled();
  });

  it('search box: Enter finds (Shift+Enter backwards), typing notifies', () => {
    const { tb, cb } = make();
    tb.search.value = 'abc';
    tb.search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    tb.search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true }));
    tb.search.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    tb.search.dispatchEvent(new Event('input'));
    expect(cb.onFind.mock.calls).toEqual([['abc', false], ['abc', true]]);
    expect(cb.onQueryChange).toHaveBeenCalledWith('abc');
    tb.focusSearch();
  });

  it('shows match counts, no-results and status text', () => {
    const { tb } = make();
    const count = tb.el.querySelector('.pdfe-count')!;
    const status = tb.el.querySelector('.pdfe-status')!;
    const base = { ...initialState(), hasDoc: true };
    tb.update({ ...base, query: 'x', matchCount: 5, matchIndex: 1 });
    expect(count.textContent).toBe('2 / 5');
    tb.update({ ...base, query: 'x', matchCount: 0, matchIndex: -1 });
    expect(count.textContent).toBe('No results');
    tb.update({ ...base });
    expect(count.textContent).toBe('');
    expect(status.textContent).toBe('Ready');
    tb.update({ ...base, dirty: true });
    expect(status.textContent).toBe('Unsaved changes');
    tb.update({ ...base, savedAt: Date.now() });
    expect(status.textContent).toMatch(/^Saved at /);
    tb.update({ ...initialState(), loading: true });
    expect(status.textContent).toBe('Opening…');
    tb.update(initialState());
    expect(status.textContent).toBe('Open a PDF to start');
    expect(tb.el.querySelector('.pdfe-name')!.textContent).toBe('No file open');
  });
});

describe('Footer', () => {
  it('shows page indicator, zoom, dirty dot and wires buttons', () => {
    const cb = { onZoomIn: vi.fn(), onZoomOut: vi.fn(), onFitWidth: vi.fn() };
    const f = new Footer(t, cb);
    document.body.append(f.el);
    f.update({ ...initialState(), hasDoc: true, pageCount: 7, currentPage: 2, zoom: 1.25, dirty: true, fitWidth: true });
    expect(f.el.textContent).toContain('Page 3 / 7');
    expect(f.el.querySelector('[data-testid="zoom-level"]')!.textContent).toBe('125%');
    expect(f.el.querySelector<HTMLElement>('[data-testid="dirty-indicator"]')!.hidden).toBe(false);
    expect(f.el.querySelector('[data-testid="fit-width"]')!.getAttribute('aria-pressed')).toBe('true');
    f.el.querySelector<HTMLElement>('[aria-label="Zoom in"]')!.click();
    f.el.querySelector<HTMLElement>('[aria-label="Zoom out"]')!.click();
    f.el.querySelector<HTMLElement>('[data-testid="fit-width"]')!.click();
    expect(cb.onZoomIn).toHaveBeenCalled();
    expect(cb.onZoomOut).toHaveBeenCalled();
    expect(cb.onFitWidth).toHaveBeenCalled();
    f.update(initialState());
    expect(f.el.querySelector<HTMLElement>('[data-testid="dirty-indicator"]')!.hidden).toBe(true);
    expect(f.el.querySelector<HTMLButtonElement>('[aria-label="Zoom in"]')!.disabled).toBe(true);
  });
});

describe('Panel', () => {
  it('summarises signatures', () => {
    expect(summariseSignatures(null, t).title).toBe('Signature check unavailable');
    expect(summariseSignatures([], t)).toMatchObject({ tone: 'none', title: 'No digital signatures' });
    expect(summariseSignatures([sig({}), sig({ pades_level: 'B-B' })], t)).toMatchObject({ tone: 'ok', title: '2 valid signature(s)', detail: 'B-LT · B-B' });
    expect(summariseSignatures([sig({}), sig({ valid: false })], t)).toMatchObject({ tone: 'bad', title: '1 signature(s) invalid' });
  });
  it('lists each signer with its integrity verdict', () => {
    const p = new Panel(t);
    p.setInfo({ pageCount: 1, version: '1.7', encrypted: false, signatures: [sig({ signer_name: 'Ada' }), sig({ valid: false })] });
    const rows = [...p.el.querySelectorAll('[data-testid="doc-signature"]')].map((n) => n.textContent);
    expect(rows).toEqual(['Ada: Integrity OK', 'Unknown signer: Integrity check failed']);
  });
  it('renders document facts and an empty placeholder', () => {
    const p = new Panel(t);
    expect(p.el.textContent).toContain('—');
    p.setInfo({ pageCount: 3, version: '1.7', encrypted: true, signatures: [sig({})] });
    expect(p.el.querySelector('[data-testid="doc-pagecount"]')!.textContent).toBe('3');
    expect(p.el.querySelector('[data-testid="doc-version"]')!.textContent).toBe('PDF 1.7');
    expect(p.el.querySelector('[data-testid="doc-encryption"]')!.textContent).toBe('Password protected');
    expect(p.el.querySelector('[data-testid="doc-signatures"]')!.className).toContain('is-ok');
    p.setInfo({ pageCount: 1, version: '1.4', encrypted: false, signatures: [] });
    expect(p.el.querySelector('[data-testid="doc-encryption"]')!.textContent).toBe('None');
  });
});

describe('states + dialog', () => {
  it('empty/loading/error states', () => {
    const open = vi.fn();
    const e = emptyState(t, open);
    e.querySelector('button')!.click();
    expect(open).toHaveBeenCalled();
    expect(loadingState(t).getAttribute('aria-busy')).toBe('true');
    const err = errorState(t, 'bad', open);
    expect(err.getAttribute('role')).toBe('alert');
    expect(err.textContent).toContain('bad');
    err.querySelector('button')!.click();
    expect(open).toHaveBeenCalledTimes(2);
  });

  it('password dialog submits, shows errors and cancels with Escape', () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    const d = passwordDialog(t, onSubmit, onCancel);
    document.body.append(d.el);
    const form = d.el.querySelector('form')!;
    const input = d.el.querySelector<HTMLInputElement>('input')!;
    expect(form.getAttribute('role')).toBe('dialog');
    input.value = 'pw';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(onSubmit).toHaveBeenCalledWith('pw');
    d.setError('Incorrect');
    expect(d.el.querySelector<HTMLElement>('[role="alert"]')!.hidden).toBe(false);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    d.setError(null);
    expect(d.el.querySelector<HTMLElement>('[role="alert"]')!.hidden).toBe(true);
    d.focus();
    form.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    form.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    form.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(onCancel).toHaveBeenCalled();
    d.el.querySelector<HTMLElement>('[data-action="cancel"]')!.click();
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});

describe('Thumbnails', () => {
  const sizes = [1, 2, 3].map(() => ({ widthPt: 600, heightPt: 800 }));
  it('renders a button per page, paints lazily, highlights and picks', async () => {
    const wrap = h('div', { attrs: { style: 'overflow:auto' } });
    const list = h('div');
    wrap.append(list);
    document.body.append(wrap);
    const onPick = vi.fn();
    const th = new Thumbnails(list, { onPick, label: (n) => `Page ${n}`, getDpr: () => 2 });
    const queue = new RenderQueue(() => ({ width: 2, height: 2, data: new Uint8ClampedArray(16) }));
    const spy = vi.spyOn(queue, 'enqueue');
    th.setDocument(sizes, queue);
    expect(th.count).toBe(3);
    expect(list.querySelectorAll('button')).toHaveLength(3);
    expect(spy.mock.calls[0]![1]).toBeCloseTo((132 * 2) / 600);
    await new Promise((r) => setTimeout(r, 30));
    expect(list.querySelectorAll('[data-rendered="true"]')).toHaveLength(3);
    th.setActive(1);
    expect(list.querySelectorAll('.is-active')).toHaveLength(1);
    expect(list.querySelectorAll('button')[1]!.getAttribute('aria-current')).toBe('page');
    th.setActive(2);
    expect(list.querySelectorAll('button')[1]!.hasAttribute('aria-current')).toBe(false);
    th.setActive(2);
    th.setActive(99);
    list.querySelectorAll('button')[0]!.click();
    expect(onPick).toHaveBeenCalledWith(0);
    th.setDocument(null, null);
    expect(list.children).toHaveLength(0);
  });

  it('uses IntersectionObserver when available', async () => {
    const observed: Element[] = [];
    let cb: (e: unknown[]) => void = () => undefined;
    class IO {
      constructor(c: (e: unknown[]) => void) {
        cb = c;
      }
      observe(el: Element) {
        observed.push(el);
      }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', IO);
    const list = h('div');
    const th = new Thumbnails(list, { onPick: vi.fn(), label: (n) => `P${n}` });
    const queue = new RenderQueue(() => ({ width: 2, height: 2, data: new Uint8ClampedArray(16) }));
    th.setDocument(sizes, queue);
    expect(observed).toHaveLength(3);
    cb([{ isIntersecting: false, target: observed[0] }, { isIntersecting: true, target: observed[1] }]);
    await new Promise((r) => setTimeout(r, 30));
    expect(list.querySelectorAll('[data-rendered="true"]')).toHaveLength(1);
    vi.unstubAllGlobals();
  });
});

describe('SearchController', () => {
  const m = (p: number) => ({ pageIndex: p, text: 'x', bounds: [0, 0, 1, 1] as [number, number, number, number] });
  it('starts, steps with wrap-around in both directions, and clears', () => {
    const s = new SearchController();
    expect(s.step(false)).toBeNull();
    expect(s.start('x', () => [m(0), m(1), m(2)])).toBe(3);
    expect(s.current()!.pageIndex).toBe(0);
    expect(s.step(false)!.pageIndex).toBe(1);
    expect(s.step(false)!.pageIndex).toBe(2);
    expect(s.step(false)!.pageIndex).toBe(0);
    expect(s.step(true)!.pageIndex).toBe(2);
    expect(s.start('none', () => [])).toBe(0);
    expect(s.index).toBe(-1);
    expect(s.start('', () => [m(0)])).toBe(0);
    s.clear();
    expect(s.query).toBe('');
  });
});
