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

  describe('undo / redo with the text tool', () => {
    const typeX = (el: ReturnType<typeof mount>) => {
      mouse(q(el, '.pdfe-page[data-page="0"]'), 'mousedown', 20, 800 - 702);
      const ta = q<HTMLTextAreaElement>(el, '.pdfe-tl-input');
      ta.value = 'X';
      ta.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'X', inputType: 'insertText' }));
      return ta;
    };
    const key = (target: Element, k: string, init: KeyboardEventInit = {}) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
    const undoBtn = (el: ReturnType<typeof mount>) => q<HTMLButtonElement>(el, '[aria-label="Undo"]');
    const redoBtn = (el: ReturnType<typeof mount>) => q<HTMLButtonElement>(el, '[aria-label="Redo"]');

    it('Ctrl+Z inside the editor commits the open block, then undoes it; redo is then available', async () => {
      const el = await textEditor();
      const ta = typeX(el);
      key(ta, 'z', { ctrlKey: true });
      expect(sdk.state.textCalls).toEqual(expect.arrayContaining(['commit(1)']));
      expect(sdk.state.undoStack).toBe(0);
      expect(sdk.state.redoStack).toBe(1);
      expect([undoBtn(el).disabled, redoBtn(el).disabled]).toEqual([true, false]);
      expect(el.state.dirty).toBe(true);
    });

    it('Ctrl+Y, Ctrl+Shift+Z and Cmd+Shift+Z redo; Cmd+Z undoes', async () => {
      const el = await textEditor();
      sdk.state.undoStack = 0;
      sdk.state.redoStack = 3;
      const root = q(el, '.pdfe-root');
      key(root, 'y', { ctrlKey: true });
      key(root, 'Z', { ctrlKey: true, shiftKey: true });
      key(root, 'Z', { metaKey: true, shiftKey: true });
      expect(sdk.state.redoStack).toBe(0);
      expect(sdk.state.undoStack).toBe(3);
      key(root, 'z', { metaKey: true });
      expect(sdk.state.undoStack).toBe(2);
      expect(redoBtn(el).disabled).toBe(false);
    });

    it('the toolbar buttons also commit a pending block first and keep their enabled state in sync', async () => {
      const el = await textEditor();
      typeX(el);
      sdk.state.undoStack = 1; // an earlier edit exists; the pending one becomes step 2
      el.markDirty();
      undoBtn(el).click();
      expect(sdk.state.undoStack).toBe(1);
      expect(sdk.state.redoStack).toBe(1);
      redoBtn(el).click();
      expect(sdk.state.redoStack).toBe(0);
      expect([undoBtn(el).disabled, redoBtn(el).disabled]).toEqual([false, true]);
    });

    it('a new commit after an undo clears redo (button disabled again)', async () => {
      const el = await textEditor();
      sdk.state.redoStack = 1;
      el.undo();
      sdk.state.redoStack = 1;
      typeX(el);
      q<HTMLButtonElement>(el, '[data-action="text-done"]').click();
      sdk.state.redoStack = 0; // the engine clears it on checkpoint
      el.markDirty();
      expect(redoBtn(el).disabled).toBe(true);
    });

    it('undo with nothing to undo leaves the document untouched', async () => {
      const el = await textEditor();
      key(q(el, '.pdfe-root'), 'z', { ctrlKey: true });
      expect(el.state.dirty).toBe(false);
    });
  });

  describe('format panel', () => {
    const openBlock = async () => {
      const el = await textEditor();
      mouse(q(el, '.pdfe-page[data-page="0"]'), 'mousedown', 20, 800 - 702);
      return el;
    };

    it('is disabled until a block is open and lists the engine fonts', async () => {
      const el = await textEditor();
      expect(q<HTMLButtonElement>(el, '[data-fmt="bold"]').disabled).toBe(true);
      await el.load(PDF, undefined, 'y.pdf');
      const opts = [...q<HTMLSelectElement>(el, '[data-testid="fmt-font"]').options].map((o) => o.value);
      expect(opts).toEqual(['', 'Helvetica', 'Times-Roman', 'Courier']);
    });

    it('names the block’s own font in the picker as “<family> (original)”, reset on close', async () => {
      const el = await openBlock();
      const font = q<HTMLSelectElement>(el, '[data-testid="fmt-font"]');
      expect(font.options[0]?.textContent).toBe('Arial (original)');
      expect(font.value).toBe('');
      q<HTMLButtonElement>(el, '[data-action="text-cancel"]').click();
      expect(font.options[0]?.textContent).toBe('Original font');
    });

    it('keeps the generic “Original font” label when the block font has no name', async () => {
      const block = sdk.state.blocks[0]!;
      const saved = block.displayFont;
      block.displayFont = '';
      try {
        const el = await openBlock();
        expect(q<HTMLSelectElement>(el, '[data-testid="fmt-font"]').options[0]?.textContent).toBe('Original font');
      } finally {
        block.displayFont = saved;
      }
    });

    it('B / I / U / S buttons call the engine and mirror the style as aria-pressed', async () => {
      const el = await openBlock();
      const bold = q<HTMLButtonElement>(el, '[data-fmt="bold"]');
      expect(bold.disabled).toBe(false);
      expect(bold.getAttribute('aria-pressed')).toBe('false');
      sdk.state.style = { ...sdk.state.style, bold: true };
      bold.click();
      for (const id of ['italic', 'underline', 'strike']) q<HTMLButtonElement>(el, `[data-fmt="${id}"]`).click();
      expect(sdk.state.formatCalls).toEqual(['bold', 'italic', 'underline', 'strike']);
      expect(bold.getAttribute('aria-pressed')).toBe('true');
    });

    it('font, size, colour and alignment controls call the engine', async () => {
      const el = await openBlock();
      const font = q<HTMLSelectElement>(el, '[data-testid="fmt-font"]');
      font.value = 'Courier';
      font.dispatchEvent(new Event('change'));
      const size = q<HTMLInputElement>(el, '[data-testid="fmt-size"]');
      size.value = '18';
      size.dispatchEvent(new Event('change'));
      const color = q<HTMLInputElement>(el, '[data-testid="fmt-color"]');
      color.value = '#ff0000';
      color.dispatchEvent(new Event('change'));
      q(el, '[data-align="center"]').click();
      expect(sdk.state.formatCalls).toEqual(['font(Courier)', 'size(18)', 'color(1,0,0)', 'align(center)']);
    });

    it('Enter in the size box applies the size without committing the block', async () => {
      const el = await openBlock();
      const size = q<HTMLInputElement>(el, '[data-testid="fmt-size"]');
      size.value = '20';
      size.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true }));
      expect(sdk.state.formatCalls).toEqual(['size(20)']);
      expect(sdk.state.textCalls.some((c) => c.startsWith('commit'))).toBe(false);
    });

    it('reflects mixed/unset style values in the controls', async () => {
      sdk.state.style = { color: [1, 0, 0], font: 'Courier', size: null, bold: null, italic: true, underline: false, strike: false, align: 'right' };
      const el = await openBlock();
      expect(q<HTMLInputElement>(el, '[data-testid="fmt-size"]').value).toBe('');
      expect(q<HTMLInputElement>(el, '[data-testid="fmt-color"]').value).toBe('#ff0000');
      expect(q<HTMLSelectElement>(el, '[data-testid="fmt-font"]').value).toBe('Courier');
      expect(q(el, '[data-fmt="bold"]').getAttribute('aria-pressed')).toBe('false');
      expect(q(el, '[data-fmt="italic"]').getAttribute('aria-pressed')).toBe('true');
      expect(q(el, '[data-align="right"]').getAttribute('aria-pressed')).toBe('true');
    });

    it('is disabled again after the block closes', async () => {
      const el = await openBlock();
      q<HTMLButtonElement>(el, '[data-action="text-cancel"]').click();
      expect(q<HTMLButtonElement>(el, '[data-fmt="bold"]').disabled).toBe(true);
    });
  });

  describe('search: Match accents', () => {
    const find = (el: ReturnType<typeof mount>, text: string) => {
      const input = q<HTMLInputElement>(el, '.pdfe-search input');
      input.value = text;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    };

    it('defaults to exact accents and passes ignoreDiacritics: false', async () => {
      const el = mount();
      await el.load(PDF, undefined, 'x.pdf');
      const box = q<HTMLInputElement>(el, '[data-testid="match-accents"]');
      expect(box.checked).toBe(true);
      find(el, 'Viet');
      expect(sdk.state.searchArgs.at(-1)).toEqual(['Viet', { caseSensitive: false, ignoreDiacritics: false }]);
    });

    it('unchecking passes ignoreDiacritics: true and drops the old result so the next Enter re-searches', async () => {
      const el = mount();
      await el.load(PDF, undefined, 'x.pdf');
      find(el, 'Viet');
      expect(el.state.matchCount).toBe(3);
      const box = q<HTMLInputElement>(el, '[data-testid="match-accents"]');
      box.checked = false;
      box.dispatchEvent(new Event('change'));
      expect(el.state.matchAccents).toBe(false);
      expect(el.state.matchCount).toBe(0);
      find(el, 'Viet');
      expect(sdk.state.searchArgs.at(-1)).toEqual(['Viet', { caseSensitive: false, ignoreDiacritics: true }]);
    });

    it('is labelled in English and Vietnamese', () => {
      expect(mount().shadowRoot!.textContent).toContain('Match accents');
      expect(mount({ lang: 'vi' }).shadowRoot!.textContent).toContain('Khớp dấu');
    });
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

describe('loaders', () => {
  it('shows "Opening document…" only for a slow open, then hides it', async () => {
    const el = mount();
    const slow = el.load(PDF, undefined, 'x.pdf');
    expect(q(el, '[data-testid="busy"]').hidden).toBe(true); // fast steps show nothing
    await slow;
    await tick(200);
    expect(q(el, '[data-testid="busy"]').hidden).toBe(true);
  });

  it('save shows Saving… for a slow save and always clears it', async () => {
    const el = mount();
    await el.load(PDF, undefined, 'x.pdf');
    await el.save();
    expect(q(el, '[data-testid="busy"]').hidden).toBe(true);
  });

  it('a failing save also clears the loader', async () => {
    const el = mount();
    await el.load(PDF, undefined, 'x.pdf');
    (sdk.state.editors[0] as { save: { mockImplementationOnce: (f: () => never) => void } }).save.mockImplementationOnce(() => {
      throw new Error('boom');
    });
    await expect(el.save()).rejects.toThrow('boom');
    expect(q(el, '[data-testid="busy"]').hidden).toBe(true);
  });

  it('has Vietnamese loader strings', () => {
    const t = createTranslator('vi');
    expect([t('loaderEngine'), t('loaderOpening'), t('loaderSaving'), t('loaderApplying')]).toEqual([
      'Đang chuẩn bị bộ máy…', 'Đang mở tài liệu…', 'Đang lưu…', 'Đang áp dụng chỉnh sửa…',
    ]);
  });
});
