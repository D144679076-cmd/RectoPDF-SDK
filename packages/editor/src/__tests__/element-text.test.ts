import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PDF, resetSdk, sdk } from './fake-sdk';
import { defineEditor } from '../element';
import { resetSdkForTests } from '../session';
import { mount, q, resetDom, tick } from './element-helpers';
import { Panel } from '../view/panel';
import { TextPanel } from '../view/text-panel';
import { createTranslator } from '../i18n';
import { parseZoomAttr } from '../geometry';
import { renderStage } from '../view/states';

vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule);

defineEditor();

beforeEach(() => {
  resetSdk();
  resetSdkForTests();
  resetDom();
});

const mouse = (el: Element, type: string, x: number, y: number) =>
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));

async function textEditor() {
  const el = mount();
  await el.load(PDF, undefined, 'x.pdf');
  q(el, '[data-tool="text"]').click();
  await tick();
  return el;
}

describe('<pdf-editor> text tool', () => {
  it('lists the text tool by default and honours the tools attribute', () => {
    const all = mount();
    expect(q(all, '[data-tool="text"]')).not.toBeNull();
    const viewOnly = mount({ tools: 'view' });
    expect(viewOnly.shadowRoot!.querySelector('[data-tool="text"]')).toBeNull();
    viewOnly.setTool('text');
    expect(viewOnly.state.tool).toBe('select');
  });

  it('swaps the Document panel for Text format and marks the root', async () => {
    const el = await textEditor();
    expect(el.state.tool).toBe('text');
    expect(q(el, '.pdfe-root').dataset['activeTool']).toBe('text');
    expect(q(el, '[data-testid="text-panel"]').hidden).toBe(false);
    expect(q(el, '.pdfe-panel-body').hidden).toBe(true);
    q(el, '[data-tool="select"]').click();
    expect(q(el, '[data-testid="text-panel"]').hidden).toBe(true);
    expect(q(el, '.pdfe-panel-body').hidden).toBe(false);
  });

  it('opens a block, edits it, commits on Done and marks the document dirty', async () => {
    const el = await textEditor();
    const page = q(el, '.pdfe-page[data-page="0"]');
    mouse(page, 'mousedown', 20, 800 - 702);
    expect(sdk.state.textCalls).toContain('open(1)');
    const done = q<HTMLButtonElement>(el, '[data-action="text-done"]');
    expect(done.disabled).toBe(false);
    const ta = q<HTMLTextAreaElement>(el, '.pdfe-tl-input');
    ta.value = 'X';
    ta.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'X', inputType: 'insertText' }));
    expect(el.state.dirty).toBe(false);
    done.click();
    expect(sdk.state.textCalls).toContain('commit(1)');
    expect(sdk.state.textCalls.at(-1)).toBe('exit');
    expect(el.state.dirty).toBe(true);
    // The engine can now undo the commit, so the button must follow (regression: it stayed disabled).
    expect(el.state.canUndo).toBe(true);
    expect(q<HTMLButtonElement>(el, '[aria-label="Undo"]').disabled).toBe(false);
    q<HTMLButtonElement>(el, '[aria-label="Undo"]').click();
    expect(q<HTMLButtonElement>(el, '[aria-label="Undo"]').disabled).toBe(true);
    expect(q<HTMLButtonElement>(el, '[aria-label="Redo"]').disabled).toBe(false);
    expect(done.disabled).toBe(true);
  });

  it('Cancel button and Esc discard the edit', async () => {
    const el = await textEditor();
    const page = q(el, '.pdfe-page[data-page="0"]');
    mouse(page, 'mousedown', 20, 800 - 702);
    q<HTMLButtonElement>(el, '[data-action="text-cancel"]').click();
    expect(sdk.state.textCalls).toContain('cancel');
    expect(el.state.dirty).toBe(false);
    mouse(page, 'mousedown', 20, 800 - 702);
    q(el, '.pdfe-tl-input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(sdk.state.textCalls.filter((c) => c === 'cancel')).toHaveLength(2);
  });

  it('Ctrl+Z inside the text editor does not trigger the editor undo', async () => {
    const el = await textEditor();
    mouse(q(el, '.pdfe-page[data-page="0"]'), 'mousedown', 20, 800 - 702);
    sdk.state.undoStack = 1;
    q(el, '.pdfe-tl-input').dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, composed: true, cancelable: true }));
    expect(sdk.state.undoStack).toBe(1);
  });

  it('save() flushes an open edit before serialising', async () => {
    const el = await textEditor();
    mouse(q(el, '.pdfe-page[data-page="0"]'), 'mousedown', 20, 800 - 702);
    const ta = q<HTMLTextAreaElement>(el, '.pdfe-tl-input');
    ta.value = 'X';
    ta.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'X', inputType: 'insertText' }));
    sdk.state.textCalls.length = 0;
    await el.save();
    expect(sdk.state.textCalls).toEqual(['commit(1)', 'exit']);
    const editor = sdk.state.editors[0] as { save: { mock: { invocationCallOrder: number[] } }; textEditExit: { mock: { invocationCallOrder: number[] } } };
    expect(editor.textEditExit.mock.invocationCallOrder[0]!).toBeLessThan(editor.save.mock.invocationCallOrder[0]!);
  });

  it('leaving the text tool exits the engine edit mode', async () => {
    const el = await textEditor();
    mouse(q(el, '.pdfe-page[data-page="0"]'), 'mousemove', 20, 800 - 702); // hover enters the page
    sdk.state.textCalls.length = 0;
    q(el, '[data-tool="select"]').click();
    expect(sdk.state.textCalls).toEqual(['exit']);
  });

  it('loading another document resets the text tool', async () => {
    const el = await textEditor();
    mouse(q(el, '.pdfe-page[data-page="0"]'), 'mousedown', 20, 800 - 702);
    await el.load(PDF, undefined, 'y.pdf');
    expect(el.shadowRoot!.querySelector('.pdfe-tl-input')).toBeNull();
    expect(q<HTMLButtonElement>(el, '[data-action="text-done"]').disabled).toBe(true);
  });
});

describe('TextPanel / Panel', () => {
  const t = createTranslator('en');
  it('shows the idle hint, then the editing state with a warning', () => {
    const cb = { onDone: vi.fn(), onCancel: vi.fn() };
    const p = new TextPanel(t, cb);
    document.body.append(p.el);
    expect(p.el.querySelector('h3')!.textContent).toBe('Text format');
    expect(p.el.querySelector('[data-testid="text-hint"]')!.textContent).toBe(t('textHintIdle'));
    p.update(true, 'warn');
    expect(p.el.querySelector('[data-testid="text-hint"]')!.textContent).toBe(t('textHintEditing'));
    const msg = p.el.querySelector<HTMLElement>('[data-testid="text-message"]')!;
    expect(msg.textContent).toBe('warn');
    expect(msg.hidden).toBe(false);
    p.el.querySelector<HTMLButtonElement>('[data-action="text-done"]')!.click();
    p.el.querySelector<HTMLButtonElement>('[data-action="text-cancel"]')!.click();
    expect(cb.onDone).toHaveBeenCalled();
    expect(cb.onCancel).toHaveBeenCalled();
    p.update(false, null);
    expect(msg.hidden).toBe(true);
    expect(p.formatSlot).toBeInstanceOf(HTMLElement);
  });

  it('Panel toggles between document facts and the text panel', () => {
    const panel = new Panel(t);
    document.body.append(panel.el);
    panel.showText(true);
    expect(panel.text.el.hidden).toBe(false);
    panel.showText(false);
    expect(panel.text.el.hidden).toBe(true);
  });
});

describe('helpers moved out of element.ts', () => {
  it('parseZoomAttr', () => {
    expect(parseZoomAttr(null)).toEqual({ fit: false, zoom: 1 });
    expect(parseZoomAttr(' Fit-Width ')).toEqual({ fit: true, zoom: 1 });
    expect(parseZoomAttr('fit').fit).toBe(true);
    expect(parseZoomAttr('1.5')).toEqual({ fit: false, zoom: 1.5 });
    expect(parseZoomAttr('abc')).toEqual({ fit: false, zoom: 1 });
    expect(parseZoomAttr('99').zoom).toBeLessThanOrEqual(6);
  });
  it('renderStage replaces the stage content', () => {
    const t = createTranslator('en');
    const el = document.createElement('div');
    const open = vi.fn();
    renderStage(el, t, { kind: 'empty' }, open);
    expect(el.querySelector('[data-testid="empty-state"]')).not.toBeNull();
    renderStage(el, t, { kind: 'loading' }, open);
    expect(el.querySelector('[data-testid="empty-state"]')).toBeNull();
    expect(el.childElementCount).toBe(1);
    renderStage(el, t, { kind: 'error', message: 'bad' }, open);
    expect(el.textContent).toContain('bad');
    renderStage(el, t, { kind: 'none' }, open);
    expect(el.childElementCount).toBe(0);
  });
});
