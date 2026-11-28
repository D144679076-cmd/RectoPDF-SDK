import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PDF, enc, resetSdk, sdk } from './fake-sdk';
import { defineEditor } from '../element';
import { extractFrom, licenseTier, resetSdkForTests, signBytes } from '../session';
import { clickSelect, dropTarget, selectionAfterDelete, slotAt, sortedSelection } from '../pages/selection';
import { actionEnabled } from '../view/page-tools';
import { mount, q, resetDom, tick } from './element-helpers';

vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule);
defineEditor();

beforeEach(() => {
  resetSdk();
  resetSdkForTests();
  resetDom();
});
afterEach(() => vi.restoreAllMocks());

describe('selection helpers', () => {
  const base = { selected: new Set([1]), anchor: 1 };
  it('plain click selects only that page', () => {
    expect([...clickSelect(base, 3, false, false).selected]).toEqual([3]);
  });
  it('ctrl click toggles and moves the anchor', () => {
    const a = clickSelect(base, 3, true, false);
    expect(sortedSelection(a.selected, 5)).toEqual([1, 3]);
    expect(sortedSelection(clickSelect(a, 1, true, false).selected, 5)).toEqual([3]);
  });
  it('shift click selects a range from the anchor in either direction', () => {
    expect(sortedSelection(clickSelect(base, 4, false, true).selected, 6)).toEqual([1, 2, 3, 4]);
    expect(sortedSelection(clickSelect(base, 0, false, true).selected, 6)).toEqual([0, 1]);
  });
  it('drops out-of-range indices', () => {
    expect(sortedSelection(new Set([0, 7, 2]), 3)).toEqual([0, 2]);
  });
  it('computes drop targets: no-op slots return null, others the final index', () => {
    expect(dropTarget(1, 1)).toBeNull();
    expect(dropTarget(1, 2)).toBeNull();
    expect(dropTarget(0, 3)).toBe(2);
    expect(dropTarget(2, 0)).toBe(0);
  });
  it('finds the insertion slot from midpoints', () => {
    expect(slotAt([10, 30, 50], 5)).toBe(0);
    expect(slotAt([10, 30, 50], 35)).toBe(2);
    expect(slotAt([10, 30, 50], 99)).toBe(3);
  });
  it('selects the page that took the place of a deleted one', () => {
    expect(selectionAfterDelete([1], 2)).toEqual([1]);
    expect(selectionAfterDelete([2], 2)).toEqual([1]);
    expect(selectionAfterDelete([0], 0)).toEqual([]);
  });
});

describe('actionEnabled', () => {
  const s = (o: Partial<Parameters<typeof actionEnabled>[1]>) => ({ allowed: true, hasDoc: true, pageCount: 3, selection: [1], ...o });
  it('is off without Pro, without a document or without a selection', () => {
    expect(actionEnabled('rotateLeft', s({ allowed: false }))).toBe(false);
    expect(actionEnabled('rotateLeft', s({ hasDoc: false }))).toBe(false);
    expect(actionEnabled('rotateLeft', s({ selection: [] }))).toBe(false);
  });
  it('limits move to a single page with room, and never deletes every page', () => {
    expect(actionEnabled('moveUp', s({ selection: [0] }))).toBe(false);
    expect(actionEnabled('moveUp', s({}))).toBe(true);
    expect(actionEnabled('moveDown', s({ selection: [2] }))).toBe(false);
    expect(actionEnabled('moveDown', s({ selection: [0, 1] }))).toBe(false);
    expect(actionEnabled('delete', s({ selection: [0, 1, 2] }))).toBe(false);
    expect(actionEnabled('delete', s({ selection: [0, 1] }))).toBe(true);
    expect(actionEnabled('extract', s({ selection: [0, 2] }))).toBe(true);
  });
});

describe('engine-reported tier', () => {
  it('maps the engine tier name and treats errors as Free', () => {
    sdk.state.tier = 'Enterprise';
    expect(licenseTier()).toBe('Enterprise');
    sdk.state.tier = 'Pro';
    expect(licenseTier()).toBe('Pro');
    sdk.state.tier = 'Free';
    expect(licenseTier()).toBe('Free');
    sdk.state.tier = 'Bogus';
    expect(licenseTier()).toBe('Free');
  });
});

describe('extractFrom and signBytes', () => {
  it('uses the engine range extraction for a contiguous selection', () => {
    expect([...extractFrom(PDF, [1, 2], 3)]).toEqual([1, 2, 3]);
    expect(sdk.state.pageOps).toContain('extract(1,3)');
  });
  it('rejects an empty selection', () => {
    expect(() => extractFrom(PDF, [], 3)).toThrow('No pages selected');
  });
  it('deletes the other pages from a scratch copy for a non-contiguous selection', () => {
    extractFrom(PDF, [0, 2], 3);
    expect(sdk.state.pageOps).toEqual(['delete(1)']);
  });
  it('zeroes key and certificate after signing, also when signing fails', () => {
    const key = enc('secretkey');
    const cert = enc('certbytes');
    const out = signBytes(PDF, { key, cert, reason: 'r', location: '', rect: [1, 2, 3, 4], pageIndex: 1 });
    expect(out.length).toBeGreaterThan(0);
    expect(sdk.state.signCalls[0]!.key[0]).toBe(115); // seen by the engine before wiping
    expect([...key].every((b) => b === 0)).toBe(true);
    expect([...cert].every((b) => b === 0)).toBe(true);
    const k2 = enc('k');
    const c2 = enc('c');
    sdk.FakeEditor.open.mockImplementationOnce(() => {
      throw new Error('boom');
    });
    expect(() => signBytes(PDF, { key: k2, cert: c2, reason: '', location: '', rect: null, pageIndex: 0 })).toThrow('boom');
    expect(k2[0]).toBe(0);
  });
});

describe('<pdf-editor> page tools', () => {
  async function opened(attrs: Record<string, string> = {}) {
    const el = mount(attrs);
    await el.load(PDF, undefined, 'doc.pdf');
    return el;
  }
  const btn = (el: Element, action: string) => q<HTMLButtonElement>(el as never, `[data-action="${action}"]`);

  it('shows the tools for Pro and the upsell for Free (from the engine tier)', async () => {
    let el = await opened();
    expect(q(el, '[data-testid="page-tools"]').hidden).toBe(false);
    expect(q(el, '[data-testid="pages-upsell"]').hidden).toBe(true);
    resetDom();
    sdk.state.tier = 'Free';
    el = await opened();
    expect(q(el, '[data-testid="page-tools"]').hidden).toBe(true);
    expect(q(el, '[data-testid="pages-upsell"]').hidden).toBe(false);
  });

  it('rotates the selected page, marks dirty, refreshes sizes and announces', async () => {
    sdk.state.geometry = true;
    const el = await opened();
    q<HTMLButtonElement>(el, '[data-thumb="1"]').click();
    btn(el, 'rotateRight').click();
    await tick();
    expect(sdk.state.pageOps).toContain('rotate(1,90)');
    expect(el.state.dirty).toBe(true);
    expect(q(el, '[data-thumb="1"]').getAttribute('data-rotate')).toBe('90');
    expect(q(el, '[data-testid="pages-status"]').textContent).toBe('1 page(s) rotated');
    expect(el.state.canUndo).toBe(true);
  });

  it('asks for confirmation before deleting; cancel keeps the page', async () => {
    const el = await opened();
    q<HTMLButtonElement>(el, '[data-thumb="2"]').click();
    btn(el, 'delete').click();
    await tick();
    const dlg = q(el, '[data-testid="confirm-dialog"]');
    expect(dlg.getAttribute('role')).toBe('alertdialog');
    expect(el.shadowRoot!.activeElement).toBe(q(el, '[data-action="confirm-cancel"]'));
    q<HTMLButtonElement>(el, '[data-action="confirm-cancel"]').click();
    await tick();
    expect(sdk.state.pageOps).toEqual([]);
    expect(el.shadowRoot!.querySelector('[data-testid="confirm-dialog"]')).toBeNull();
    btn(el, 'delete').click();
    await tick();
    q<HTMLButtonElement>(el, '[data-action="confirm-ok"]').click();
    await tick();
    expect(sdk.state.pageOps).toEqual(['delete(2)']);
    expect(el.state.pageCount).toBe(2);
    expect(el.shadowRoot!.querySelectorAll('.pdfe-thumb')).toHaveLength(2);
    expect(q(el, '[data-testid="doc-pagecount"]').textContent).toBe('2');
  });

  it('moves a page with the buttons and with Alt+Arrow, and undo rebuilds the page views', async () => {
    const el = await opened();
    q<HTMLButtonElement>(el, '[data-thumb="0"]').click();
    expect(btn(el, 'moveUp').disabled).toBe(true);
    btn(el, 'moveDown').click();
    expect(sdk.state.pageOps).toEqual(['move(0,1)']);
    expect(q(el, '[data-thumb="1"]').getAttribute('aria-pressed')).toBe('true');
    q<HTMLButtonElement>(el, '[data-thumb="1"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
    expect(sdk.state.pageOps).toEqual(['move(0,1)', 'move(1,2)']);
    const before = sdk.state.editors.length;
    el.undo();
    await tick();
    expect(sdk.state.pageOps).toHaveLength(2);
    expect(el.state.canRedo).toBe(true);
    expect(sdk.state.editors.length).toBe(before);
  });

  it('extracts the selected pages to a download', async () => {
    const el = await opened();
    const urls: Blob[] = [];
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: (b: Blob) => (urls.push(b), 'blob:x'), revokeObjectURL: () => undefined }));
    q<HTMLButtonElement>(el, '[data-thumb="0"]').click();
    q<HTMLButtonElement>(el, '[data-thumb="1"]').dispatchEvent(new MouseEvent('click', { shiftKey: true, bubbles: true }));
    btn(el, 'extract').click();
    await tick(250);
    expect(sdk.state.pageOps).toContain('extract(0,2)');
    expect(urls).toHaveLength(1);
    expect(q(el, '[data-testid="pages-status"]').textContent).toBe('2 page(s) extracted');
  });

  it('reports a failing engine call as an error event and in the live region', async () => {
    const el = await opened();
    const seen: string[] = [];
    el.addEventListener('error', (e) => seen.push((e as CustomEvent).detail.code));
    (el.editor!.rotatePage as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
      throw new Error('nope');
    });
    btn(el, 'rotateLeft').click();
    await tick();
    expect(seen).toEqual(['pages']);
    expect(q(el, '[data-testid="pages-status"]').textContent).toBe('The page operation failed.');
  });
});

describe('<pdf-editor> sign tool', () => {
  async function opened() {
    const el = mount();
    await el.load(PDF, undefined, 'doc.pdf');
    return el;
  }

  it('shows the upsell for Pro and Free, from the engine tier', async () => {
    const el = await opened();
    expect(q(el, '[data-testid="sign-upsell"]').hidden).toBe(false);
    expect(q(el, '.pdfe-sign-form').hidden).toBe(true);
  });

  it('shows the form for Enterprise, and signs invisibly then replaces the document', async () => {
    sdk.state.tier = 'Enterprise';
    const el = await opened();
    expect(q(el, '.pdfe-sign-form').hidden).toBe(false);
    const signedEvents: unknown[] = [];
    el.addEventListener('signed', (e) => signedEvents.push((e as CustomEvent).detail));
    q<HTMLButtonElement>(el, '[data-tool="sign"]').click();
    expect(q(el, '[data-testid="sign-panel"]').hidden).toBe(false);
    const sign = q<HTMLButtonElement>(el, '[data-testid="sign-button"]');
    expect(sign.disabled).toBe(true);
    const setFile = (sel: string, bytes: Uint8Array) => {
      const input = q<HTMLInputElement>(el, sel);
      const file = new File([bytes as BlobPart], 'f.der');
      Object.defineProperty(input, 'files', { value: [file], configurable: true });
      input.dispatchEvent(new Event('change'));
    };
    setFile('[data-testid="sign-key"]', enc('KEY!'));
    setFile('[data-testid="sign-cert"]', enc('CERT'));
    expect(sign.disabled).toBe(true); // visible placement without a rectangle
    const invisible = el.shadowRoot!.querySelector<HTMLInputElement>('input[value="invisible"]')!;
    invisible.checked = true;
    invisible.dispatchEvent(new Event('change'));
    expect(sign.disabled).toBe(false);
    q<HTMLInputElement>(el, '[data-testid="sign-reason"]').value = 'Approved';
    sign.click();
    await tick(300);
    expect(sdk.state.signCalls).toHaveLength(1);
    expect(sdk.state.signCalls[0]!.opts).toMatchObject({ reason: 'Approved', rect: [0, 0, 0, 0], pageIndex: 0 });
    expect(signedEvents).toHaveLength(1);
    expect(el.state.tool).toBe('select');
    expect(q<HTMLInputElement>(el, '[data-testid="sign-key"]').value).toBe('');
  });
});
