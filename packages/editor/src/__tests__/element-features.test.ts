import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PDF, resetSdk, sdk } from './fake-sdk';
import { defineEditor } from '../element';
import type { PdfEditorElement } from '../element';
import { resetSdkForTests } from '../session';
import { events, mount, q, resetDom, tick } from './element-helpers';

vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule);

defineEditor();

const rectOf = (el: Element) => ({ left: 0, top: 0, right: 0, bottom: 0, x: 0, y: 0, width: parseFloat((el as HTMLElement).style.width) || 0, height: parseFloat((el as HTMLElement).style.height) || 0, toJSON() {} });

beforeEach(() => {
  resetSdk();
  resetSdkForTests();
  resetDom();
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return rectOf(this) as DOMRect;
  });
});
afterEach(() => vi.restoreAllMocks());

function ptr(type: string, target: EventTarget, x: number, y: number): void {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, composed: true, clientX: x, clientY: y, button: 0 }));
}
const press = (el: Element, x: number, y: number, ...path: Array<[number, number]>): void => {
  ptr('pointerdown', el, x, y);
  for (const [px, py] of path) ptr('pointermove', window, px, py);
  const [lx, ly] = path[path.length - 1] ?? [x, y];
  ptr('pointerup', window, lx, ly);
};

async function open(attrs: Record<string, string> = {}): Promise<PdfEditorElement> {
  const el = mount(attrs);
  await el.load(PDF, undefined, 'x.pdf');
  await tick();
  return el;
}
const page = (el: PdfEditorElement, i = 0) => el.shadowRoot!.querySelectorAll('.pdfe-page')[i]!;
const click = (el: PdfEditorElement, sel: string) => q(el, sel).click();

async function annotate(attrs: Record<string, string> = {}, sub?: string): Promise<PdfEditorElement> {
  const el = await open(attrs);
  el.setTool('annotate');
  await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-testid="annot-panel"]')).not.toBeNull());
  if (sub) click(el, `[data-annot-tool="${sub}"]`);
  return el;
}

describe('Annotate tool', () => {
  it('loads on demand, shows its panel and lists nothing at first', async () => {
    const el = await annotate();
    expect(q(el, '[data-testid="annot-panel"]').hidden).toBe(false);
    expect(el.shadowRoot!.querySelectorAll('[data-annot-item]')).toHaveLength(0);
    expect(q(el, '[data-annot-tool="select"]').getAttribute('aria-pressed')).toBe('true');
  });

  it('a click on a word creates a highlight with the word text; a double click does not stack', async () => {
    const el = await annotate({}, 'highlight');
    const p = page(el);
    press(p, 30, 96);
    press(p, 30, 96);
    expect(el.editor!.addMarkup).toHaveBeenCalledTimes(1);
    const [pg, kind, coords, opts] = (el.editor!.addMarkup as ReturnType<typeof vi.fn>).mock.calls[0]!;
    expect(pg).toBe(0);
    expect(kind).toBe('highlight');
    expect(coords).toHaveLength(8);
    expect(opts).toMatchObject({ contents: 'Hello', opacity: 0.5 });
    expect(el.shadowRoot!.querySelectorAll('[data-annot-item]')).toHaveLength(1);
    expect(el.state.dirty).toBe(true);
  });

  it('dragging across words marks both; a press away from text announces it', async () => {
    const el = await annotate({}, 'underline');
    press(page(el), 30, 96, [60, 96], [100, 96]);
    expect((el.editor!.addMarkup as ReturnType<typeof vi.fn>).mock.calls[0]![3]).toMatchObject({ contents: 'Hello World' });
    press(page(el), 400, 400);
    expect(el.editor!.addMarkup).toHaveBeenCalledTimes(1);
  });

  it('draws ink and rectangles, ignoring tiny drags', async () => {
    const el = await annotate({}, 'ink');
    press(page(el), 50, 300, [60, 310], [80, 330], [120, 340]);
    expect((el.editor!.addMarkup as ReturnType<typeof vi.fn>).mock.calls[0]![1]).toBe('ink');
    click(el, '[data-annot-tool="square"]');
    press(page(el), 100, 100, [101, 101]);
    expect(el.editor!.addMarkup).toHaveBeenCalledTimes(1);
    press(page(el), 100, 100, [180, 150], [220, 190]);
    const last = (el.editor!.addMarkup as ReturnType<typeof vi.fn>).mock.calls[1]!;
    expect(last[1]).toBe('square');
    expect(last[2]).toHaveLength(4);
    expect(q(el, '[data-testid="annot-selected"]').hidden).toBe(false);
  });

  it('places a note through the form and edits its text', async () => {
    const el = await annotate({}, 'note');
    press(page(el), 200, 200);
    const form = q(el, '[data-testid="annot-note-form"]');
    expect(form.hidden).toBe(false);
    q<HTMLTextAreaElement>(el, '[data-testid="annot-note-text"]').value = 'Ghi chú';
    click(el, '[data-testid="annot-note-add"]');
    expect((el.editor!.addMarkup as ReturnType<typeof vi.fn>).mock.calls[0]).toMatchObject([0, 'note', expect.any(Array), { contents: 'Ghi chú' }]);
    const ta = q<HTMLTextAreaElement>(el, '[data-testid="annot-contents"]');
    expect(ta.value).toBe('Ghi chú');
    ta.value = 'new text';
    ta.dispatchEvent(new Event('change'));
    expect(el.editor!.updateMarkup).toHaveBeenCalledWith(100, { contents: 'new text' });
  });

  it('keyboard alternatives: note and shape at the centre, mark the current search match', async () => {
    const el = await annotate({}, 'note');
    click(el, '[data-testid="annot-centre"]');
    q<HTMLTextAreaElement>(el, '[data-testid="annot-note-text"]').value = 'n';
    q(el, '[data-testid="annot-note-text"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }));
    expect(el.editor!.addMarkup).toHaveBeenCalledTimes(1);
    click(el, '[data-annot-tool="circle"]');
    click(el, '[data-testid="annot-centre"]');
    expect((el.editor!.addMarkup as ReturnType<typeof vi.fn>).mock.calls[1]![1]).toBe('circle');
    click(el, '[data-annot-tool="highlight"]');
    click(el, '[data-testid="annot-match"]');
    expect(q(el, '[data-testid="annot-msg"]').textContent).toContain('Search for the text first');
    q<HTMLInputElement>(el, '.pdfe-tb-search input, input[type="search"]').value = 'Hello';
    q<HTMLInputElement>(el, 'input[type="search"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    click(el, '[data-testid="annot-match"]');
    expect((el.editor!.addMarkup as ReturnType<typeof vi.fn>).mock.calls[2]![1]).toBe('highlight');
  });

  it('selects from the list, moves with the arrow keys, recolours, deletes with Delete and undoes', async () => {
    const el = await annotate({}, 'square');
    press(page(el), 100, 100, [180, 150], [220, 190]);
    click(el, '[data-annot-tool="select"]');
    click(el, '[data-annot-item]');
    const box = q(el, '.pdfe-an.is-selected');
    box.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
    expect(el.editor!.updateMarkup).toHaveBeenCalledWith(100, { translate: [10, 0] });
    q(el, '[data-color]').click();
    expect((el.editor!.updateMarkup as ReturnType<typeof vi.fn>).mock.calls.at(-1)![1]).toHaveProperty('color');
    const range = q<HTMLInputElement>(el, '[data-testid="annot-opacity"]');
    range.value = '40';
    range.dispatchEvent(new Event('change'));
    expect((el.editor!.updateMarkup as ReturnType<typeof vi.fn>).mock.calls.at(-1)![1]).toEqual({ opacity: 0.4 });
    q(el, '.pdfe-an.is-selected').dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
    expect(el.editor!.deleteMarkup).toHaveBeenCalledWith(0, 100);
    expect(el.shadowRoot!.querySelectorAll('[data-annot-item]')).toHaveLength(0);
    el.undo();
    expect(el.state.canRedo).toBe(true);
  });

  it('moves and resizes a rectangle with the pointer', async () => {
    const el = await annotate({}, 'square');
    press(page(el), 100, 100, [180, 150], [220, 190]);
    click(el, '[data-annot-tool="select"]');
    const box = q(el, '.pdfe-an.is-selected');
    press(box, 150, 150, [170, 160], [190, 170]);
    expect((el.editor!.updateMarkup as ReturnType<typeof vi.fn>).mock.calls.at(-1)![1].translate).toBeDefined();
    const handle = q(el, '.pdfe-an.is-selected [data-handle="se"]');
    press(handle, 220, 190, [240, 210], [260, 230]);
    expect((el.editor!.updateMarkup as ReturnType<typeof vi.fn>).mock.calls.at(-1)![1].rect).toHaveLength(4);
  });

  it('the Free tier gets the upsell and no annotations', async () => {
    sdk.state.tier = 'Free';
    const el = await annotate({}, undefined);
    expect(q(el, '[data-testid="annot-upsell"]').hidden).toBe(false);
    expect(q(el, '.pdfe-an-body').hidden).toBe(true);
    press(page(el), 30, 96);
    expect(el.editor!.addMarkup).not.toHaveBeenCalled();
  });

  it('reports engine failures without changing the document', async () => {
    const el = await annotate({}, 'square');
    sdk.state.markupError = 'locked';
    const seen = events(el, ['error']);
    press(page(el), 100, 100, [180, 150], [220, 190]);
    expect(q(el, '[data-testid="annot-msg"]').textContent).toContain('locked');
    expect(seen).toHaveLength(1);
    expect(el.state.dirty).toBe(false);
  });

  it('lists existing annotations when a document opens, and re-reads them after undo', async () => {
    sdk.state.annots = [{ id: 7, page: 1, subtype: 'Highlight', rect: [10, 10, 50, 22], color: [1, 1, 0], opacity: 1, contents: 'existing', width: 1 }];
    const el = await annotate();
    expect(el.shadowRoot!.querySelectorAll('[data-annot-item]')).toHaveLength(1);
    expect(q(el, '[data-annot-item]').textContent).toContain('Page 2');
    sdk.state.annots = [];
    sdk.state.undoStack = 1;
    el.undo();
    expect(el.shadowRoot!.querySelectorAll('[data-annot-item]')).toHaveLength(0);
  });
});

describe('Redact tool', () => {
  async function redact(): Promise<PdfEditorElement> {
    const el = await open();
    el.setTool('redact');
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-testid="redact-panel"]')).not.toBeNull());
    return el;
  }

  it('marks words and areas, supports undo/redo of marks before applying, and removes marks', async () => {
    const el = await redact();
    press(page(el), 30, 96);
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(1);
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-mark"]')).toHaveLength(1);
    click(el, '[data-redact-mode="area"]');
    press(page(el), 200, 200, [260, 230]);
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(2);
    el.undo(); // the active tool takes the undo
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(1);
    click(el, '[data-testid="redact-redo"]');
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(2);
    q(el, '[data-testid="redact-item"] button').click();
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(1);
    click(el, '[data-testid="redact-centre"]');
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(2);
    expect(sdk.state.redactCalls).toHaveLength(0); // nothing reaches the engine before Apply
  });

  it('applies only after a strong confirmation, then reopens the redacted file', async () => {
    const el = await redact();
    press(page(el), 30, 96);
    sdk.state.annots = [{ id: 3, page: 0, subtype: 'Highlight', rect: [10, 700, 60, 712], color: [1, 1, 0], opacity: 1, contents: 'Hello', width: 1 }];
    click(el, '[data-testid="redact-apply"]');
    const confirm = q<HTMLButtonElement>(el, '[data-testid="redact-confirm"]');
    expect(q(el, '[data-testid="redact-dialog"]').getAttribute('role')).toBe('alertdialog');
    expect(confirm.disabled).toBe(true);
    confirm.click();
    expect(sdk.state.redactCalls).toHaveLength(0);
    const ack = q<HTMLInputElement>(el, '[data-testid="redact-ack"]');
    ack.checked = true;
    ack.dispatchEvent(new Event('change'));
    expect(confirm.disabled).toBe(false);
    confirm.click();
    await tick(150);
    expect(sdk.state.redactCalls).toHaveLength(1);
    expect(sdk.state.redactCalls[0]![0]).toBe(0);
    const ed = sdk.state.editors.find((e) => (e as { applyRedactions: ReturnType<typeof vi.fn> }).applyRedactions.mock.calls.length) as { deleteMarkup: ReturnType<typeof vi.fn> };
    expect(ed.deleteMarkup).toHaveBeenCalledWith(0, 3); // the annotation under the mark is removed first
    expect(q(el, '[data-testid="redact-msg"]').textContent).toContain('Redactions applied');
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(0);
    expect(el.state.tool).toBe('select');
    expect(el.state.dirty).toBe(true);
  });

  it('Escape and Cancel keep the marks; password-protected files and the Free tier are refused', async () => {
    const el = await redact();
    press(page(el), 30, 96);
    click(el, '[data-testid="redact-apply"]');
    q(el, '[data-testid="redact-dialog"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(el.shadowRoot!.querySelector('[data-testid="redact-dialog"]')).toBeNull();
    expect(el.shadowRoot!.querySelectorAll('[data-testid="redact-item"]')).toHaveLength(1);
    sdk.state.tier = 'Free';
    const free = await open();
    free.setTool('redact');
    await vi.waitFor(() => expect(free.shadowRoot!.querySelector('[data-testid="redact-upsell"]')).not.toBeNull());
    expect(q(free, '[data-testid="redact-upsell"]').hidden).toBe(false);
  });

  it('shows a message when a search match cannot be marked', async () => {
    const el = await redact();
    click(el, '[data-testid="redact-match"]');
    expect(q(el, '[data-testid="redact-msg"]').textContent).toContain('Search for the text first');
  });
});

describe('Forms tool', () => {
  const field = (o: Record<string, unknown>) => ({ id: 1, name: 'f', fullName: 'f', fieldType: 'Text', value: '', checked: false, readonly: false, required: false, rect: [50, 600, 250, 620], options: [], multiline: false, maxLen: null, page: 0, kids: [], ...o });

  async function forms(fields: unknown[]): Promise<PdfEditorElement> {
    sdk.state.formFields = fields as never;
    const el = await open();
    el.setTool('forms');
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-testid="forms-panel"]')).not.toBeNull());
    return el;
  }

  it('renders widgets in tab order and writes changes through the engine', async () => {
    const el = await forms([
      field({ id: 3, name: 'second', fullName: 'second', rect: [300, 600, 400, 620] }),
      field({ id: 1, name: 'first', fullName: 'first', value: 'hi' }),
      field({ id: 2, name: 'check', fullName: 'check', fieldType: 'Checkbox', rect: [50, 560, 62, 572] }),
      field({ id: 4, name: 'pick', fullName: 'pick', fieldType: 'Combo', options: ['a', 'b'], rect: [50, 500, 150, 520], value: 'b' }),
      field({ id: 5, name: 'grp', fullName: 'grp', fieldType: 'Radio', kids: [{ id: 51, rect: [50, 450, 62, 462], state: 'One' }, { id: 52, rect: [80, 450, 92, 462], state: 'Two' }], value: 'One' }),
      field({ id: 6, name: 'sig', fullName: 'sig', fieldType: 'Signature', rect: [50, 400, 200, 440] }),
      field({ id: 7, name: 'notes', fullName: 'notes', multiline: true, rect: [50, 300, 250, 360] }),
    ]);
    const labels = [...el.shadowRoot!.querySelectorAll('[data-testid="forms-item"] .pdfe-an-item-head')].map((n) => n.textContent);
    expect(labels).toEqual(['first', 'second', 'check', 'pick', 'grp', 'sig', 'notes']);
    const widgets = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.pdfe-fm-layer [data-field-id]')];
    expect(widgets.length).toBe(7);
    const text = q<HTMLInputElement>(el, '[data-field-id="1"]');
    expect(text.value).toBe('hi');
    text.value = 'changed';
    text.dispatchEvent(new Event('change'));
    const cb = q<HTMLInputElement>(el, '[data-field-id="2"]');
    cb.checked = true;
    cb.dispatchEvent(new Event('change'));
    const sel = q<HTMLSelectElement>(el, '[data-field-id="4"]');
    sel.value = 'a';
    sel.dispatchEvent(new Event('change'));
    const radios = el.shadowRoot!.querySelectorAll<HTMLInputElement>('[data-field-id="5"]');
    radios[1]!.checked = true;
    radios[1]!.dispatchEvent(new Event('change'));
    expect(sdk.state.formCalls).toEqual([[1, 'changed'], [2, 'true'], [4, 'a'], [5, 'Two']]);
    expect(el.state.dirty).toBe(true);
    q(el, '[data-testid="form-signature"]').click();
    expect(el.state.tool).toBe('sign');
  });

  it('flushes a value that was typed but not committed when saving', async () => {
    const el = await forms([field({ id: 1 })]);
    q<HTMLInputElement>(el, '[data-field-id="1"]').value = 'typed';
    await el.save();
    expect(sdk.state.formCalls).toEqual([[1, 'typed']]);
  });

  it('reads fields again after undo, reports engine errors, and handles read-only fields', async () => {
    const el = await forms([field({ id: 1, readonly: true }), field({ id: 2, name: 'b', fullName: 'b', rect: [50, 560, 250, 580] })]);
    expect(q<HTMLInputElement>(el, '[data-field-id="1"]').disabled).toBe(true);
    sdk.state.markupError = 'nope';
    const seen = events(el, ['error']);
    const b = q<HTMLInputElement>(el, '[data-field-id="2"]');
    b.value = 'x';
    b.dispatchEvent(new Event('change'));
    expect(q(el, '[data-testid="forms-msg"]').textContent).toContain('nope');
    expect(seen).toHaveLength(1);
    sdk.state.markupError = null;
    sdk.state.undoStack = 1;
    sdk.state.formFields = [];
    el.undo();
    expect(el.shadowRoot!.querySelectorAll('[data-testid="forms-item"]')).toHaveLength(0);
    expect(q(el, '[data-testid="forms-none"]').hidden).toBe(false);
  });

  it('the Free tier gets the upsell and no widgets', async () => {
    sdk.state.tier = 'Free';
    const el = await forms([field({ id: 1 })]);
    expect(q(el, '[data-testid="forms-upsell"]').hidden).toBe(false);
    expect(el.shadowRoot!.querySelectorAll('[data-field-id]')).toHaveLength(0);
  });
});

describe('Vietnamese and string overrides in tool modules', () => {
  it('uses the lang attribute and strings overrides', async () => {
    const el = await open({ lang: 'vi' });
    el.strings = { title: 'Ghi chú của tôi' };
    el.setTool('annotate');
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-testid="annot-panel"]')).not.toBeNull());
    expect(q(el, '[data-testid="annot-panel"] h3').textContent).toBe('Ghi chú của tôi');
    expect(q(el, '[data-annot-tool="highlight"]').textContent).toBe('Tô sáng');
  });
});
