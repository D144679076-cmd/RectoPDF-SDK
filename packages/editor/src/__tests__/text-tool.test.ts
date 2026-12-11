import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTranslator } from '../i18n';
import { dimsFromGeometry } from '../geometry';
import { TextTool } from '../text/tool';
import type { TextHost, TextStatus } from '../text/tool';
import type { TextEditApi } from '../text/keys';

const BLOCK = { id: 7, text: 'Page 1', x: 100, y: 700, width: 60, fontSize: 12, fontName: 'F', fontKey: 'F1', frameIds: [0] };
const OTHER = { id: 8, text: 'Second', x: 100, y: 600, width: 60, fontSize: 12, fontName: 'F', fontKey: 'F1', frameIds: [1] };

function fakeApi() {
  const model = { text: '', caret: 0, committed: true, missing: '', style: { color: null, font: '', size: 12, bold: false, italic: false, underline: false, strike: false, align: 'left' } as Record<string, unknown> };
  const log: string[] = [];
  const call = (name: string) => (...args: unknown[]) => void log.push(`${name}${args.length ? `(${args.join(',')})` : ''}`);
  const api = {
    textEditEnter: vi.fn((p: number) => {
      log.push(`enter(${p})`);
      return p === 0 ? [BLOCK, OTHER] : [{ ...BLOCK, id: 20 }];
    }),
    textEditExit: vi.fn(call('exit')),
    textEditOpen: vi.fn((id: number) => {
      log.push(`open(${id})`);
      const b = [BLOCK, OTHER, { ...BLOCK, id: 20 }].find((x) => x.id === id);
      if (!b) return false;
      model.text = b.text;
      model.caret = b.text.length;
      return true;
    }),
    textEditCancel: vi.fn(call('cancel')),
    textEditCommit: vi.fn((id: number) => {
      log.push(`commit(${id})`);
      return { committed: model.committed, missing: model.missing };
    }),
    textEditState: vi.fn(() => ({
      blockId: 7, blockFontName: 'F', text: model.text, caret: model.caret, caretX: model.caret * 5, selStart: null, selEnd: null,
      selStartX: null, selEndX: null, x: 100, y: 700, fontSize: 12, width: model.text.length * 5, ascent: 10, descent: 3, style: model.style,
    })),
    textEditInsert: vi.fn((s: string) => {
      log.push(`insert(${s})`);
      model.text = model.text.slice(0, model.caret) + s + model.text.slice(model.caret);
      model.caret += s.length;
    }),
    textEditBackspace: vi.fn(() => {
      log.push('backspace');
      if (model.caret > 0) {
        model.text = model.text.slice(0, model.caret - 1) + model.text.slice(model.caret);
        model.caret--;
      }
    }),
    textEditDeleteForward: vi.fn(call('delete')),
    textEditDeleteAll: vi.fn(() => {
      log.push('deleteAll');
      model.text = '';
      model.caret = 0;
    }),
    textEditMove: vi.fn(call('move')),
    textEditHome: vi.fn(call('home')),
    textEditEnd: vi.fn(call('end')),
    textEditClick: vi.fn(call('click')),
    textEditSelectAll: vi.fn(call('selectAll')),
    textEditSelectWord: vi.fn(call('selectWord')),
    textEditToggleBold: vi.fn(call('bold')),
    textEditToggleItalic: vi.fn(call('italic')),
    textEditToggleUnderline: vi.fn(call('underline')),
    textEditToggleStrike: vi.fn(call('strike')),
    textEditSetFont: vi.fn(call('font')),
    textEditSetSize: vi.fn(call('size')),
    textEditApplyColor: vi.fn(call('color')),
    textEditSetAlign: vi.fn(call('align')),
    textEditRenderBlock: vi.fn(() => ({ imageData: { width: 40, height: 20, data: new Uint8ClampedArray(40 * 20 * 4) }, widthPx: 40, heightPx: 20, x: 0, y: 0 })),
  };
  return { api: api as unknown as TextEditApi & typeof api, model, log };
}

function setup() {
  const f = fakeApi();
  const scroller = document.createElement('div');
  const pagesEl = document.createElement('div');
  const pages: HTMLElement[] = [0, 1].map((i) => {
    const el = document.createElement('div');
    el.className = 'pdfe-page';
    el.dataset['page'] = String(i);
    el.getBoundingClientRect = () => ({ left: 0, top: 0, right: 612, bottom: 792, width: 612, height: 792, x: 0, y: 0, toJSON() {} });
    pagesEl.append(el);
    return el;
  });
  scroller.append(pagesEl);
  document.body.append(scroller);
  const viewport = { scroller, scale: 1, pageEl: (i: number) => pages[i] ?? null } as unknown as TextHost['viewport'];
  const statuses: TextStatus[] = [];
  const host = {
    viewport,
    t: createTranslator('en'),
    api: vi.fn(() => f.api as TextEditApi | null),
    dims: vi.fn(() => dimsFromGeometry([0, 0, 612, 792], 0)),
    canEdit: vi.fn(() => true),
    onCommitted: vi.fn(),
    onStatus: vi.fn((s: TextStatus) => statuses.push(s)),
    onError: vi.fn(),
    onHistory: vi.fn(),
  };
  const tool = new TextTool(host);
  tool.setActive(true);
  const mouse = (type: string, page: HTMLElement, x: number, y: number, init: MouseEventInit = {}) => {
    const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, ...init });
    page.dispatchEvent(e);
    return e;
  };
  // css point just above the baseline of BLOCK (y=700) / OTHER (y=600)
  const onBlock = { x: 120, y: 792 - 702 };
  const onOther = { x: 120, y: 792 - 602 };
  const type = (text: string) => {
    const ta = scroller.querySelector('textarea')!;
    ta.value = text;
    ta.dispatchEvent(new InputEvent('input', { bubbles: true, data: text, inputType: 'insertText' }));
  };
  const press = (key: string, init: KeyboardEventInit = {}) =>
    scroller.querySelector('textarea')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
  return { ...f, scroller, pages, host, tool, statuses, mouse, onBlock, onOther, type, press };
}

describe('TextTool', () => {
  let s: ReturnType<typeof setup>;
  beforeEach(() => {
    document.body.replaceChildren();
    s = setup();
  });

  it('opens a block on mouse down: re-enters the page, opens it and shows the panel state', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    expect(s.tool.editing).toBe(true);
    expect(s.log.slice(0, 4)).toEqual(['enter(0)', 'enter(0)', 'open(7)', expect.stringMatching(/^click/)]);
    expect(s.statuses.at(-1)).toMatchObject({ editing: true, message: null });
    expect(s.scroller.querySelector('textarea')).not.toBeNull();
    expect(s.scroller.querySelector('.pdfe-tl-caret')).not.toBeNull();
    expect(s.api.textEditRenderBlock).toHaveBeenCalled();
    // textarea holds the keyboard focus
    expect(document.activeElement).toBe(s.scroller.querySelector('textarea'));
  });

  it('sizes the edit box from the engine line metrics, not the raw Tf size', () => {
    s.api.textEditState.mockReturnValue({ ...s.api.textEditState(), ascent: 8, descent: 2.5 });
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    const box = s.pages[0]!.querySelector<HTMLElement>('.pdfe-tl-box')!;
    // 8 + 2.5 line plus 3 px padding above and below.
    expect(parseFloat(box.style.height)).toBeCloseTo(16.5);
  });

  it('outlines a scaled block by its page-space font size', () => {
    s.api.textEditEnter.mockReturnValue([{ ...BLOCK, fontSize: 20, fontSizePage: 10 }, OTHER]);
    s.mouse('mousemove', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    const hover = s.pages[0]!.querySelector<HTMLElement>('.pdfe-tl-hover')!;
    // (0.85 + 0.3) * 10 pt plus 2 px padding above and below.
    expect(parseFloat(hover.style.height)).toBeCloseTo(15.5);
  });

  it('ignores clicks on empty page area and when the tool is off', () => {
    s.mouse('mousedown', s.pages[0]!, 500, 50);
    expect(s.tool.editing).toBe(false);
    s.tool.setActive(false);
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    expect(s.tool.editing).toBe(false);
  });

  it('ignores non-primary buttons', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y, { button: 2 });
    expect(s.tool.editing).toBe(false);
  });

  it('commits a changed block, flushes the engine, and notifies the host', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.log.length = 0;
    s.tool.done();
    expect(s.log).toEqual(['commit(7)', 'exit']);
    expect(s.host.onCommitted).toHaveBeenCalledWith(0);
    expect(s.tool.editing).toBe(false);
    expect(s.statuses.at(-1)).toEqual({ editing: false, message: null, style: null, fontName: '' });
    expect(s.scroller.querySelector('textarea')).toBeNull();
  });

  it('cancels instead of committing when the text is unchanged (no dirty document)', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.log.length = 0;
    s.tool.done();
    expect(s.log).toEqual(['cancel']);
    expect(s.host.onCommitted).not.toHaveBeenCalled();
    expect(s.tool.editing).toBe(false);
  });

  it('Esc cancels without committing', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.press('Escape');
    expect(s.api.textEditCommit).not.toHaveBeenCalled();
    expect(s.api.textEditCancel).toHaveBeenCalled();
    expect(s.tool.editing).toBe(false);
    expect(s.host.onCommitted).not.toHaveBeenCalled();
  });

  it('Enter commits', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.press('Enter');
    expect(s.api.textEditCommit).toHaveBeenCalledWith(7);
    expect(s.tool.editing).toBe(false);
  });

  it('keeps the block open and warns when glyphs are missing from the font', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('Zz');
    s.model.committed = false;
    s.model.missing = 'ZzZ';
    s.tool.done();
    expect(s.tool.editing).toBe(true);
    expect(s.statuses.at(-1)?.message).toContain('Z z');
    expect(s.host.onCommitted).not.toHaveBeenCalled();
    s.model.committed = true;
    s.tool.done();
    expect(s.tool.editing).toBe(false);
  });

  it('maps keys to engine calls and repaints', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.log.length = 0;
    s.press('ArrowLeft', { shiftKey: true });
    s.press('Home');
    s.press('End');
    s.press('Delete');
    s.press('Backspace');
    s.press('a', { ctrlKey: true });
    s.type('é');
    expect(s.log.filter((l) => !l.startsWith('click'))).toEqual(['move(true,true)', 'home(false)', 'end(false)', 'delete', 'backspace', 'selectAll', 'insert(é)']);
  });

  it('inserts finished IME compositions', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    const ta = s.scroller.querySelector('textarea')!;
    ta.dispatchEvent(new CompositionEvent('compositionstart'));
    ta.dispatchEvent(new CompositionEvent('compositionend', { data: 'ế' }));
    expect(s.api.textEditInsert).toHaveBeenCalledWith('ế');
  });

  it('places the caret on a second click inside the open block and drag-selects', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.api.textEditClick.mockClear();
    s.mouse('mousedown', s.pages[0]!, 130, s.onBlock.y, { shiftKey: true });
    expect(s.api.textEditClick).toHaveBeenCalledWith(30, true);
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 140, clientY: s.onBlock.y }));
    expect(s.api.textEditClick).toHaveBeenLastCalledWith(40, true);
    window.dispatchEvent(new MouseEvent('mouseup'));
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 150, clientY: s.onBlock.y }));
    expect(s.api.textEditClick).toHaveBeenLastCalledWith(40, true);
  });

  it('double-click selects the word under the pointer (opening the block when needed)', () => {
    s.mouse('dblclick', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    expect(s.tool.editing).toBe(true);
    expect(s.api.textEditSelectWord).toHaveBeenCalledWith(20);
    s.api.textEditSelectWord.mockClear();
    s.mouse('dblclick', s.pages[0]!, 110, s.onBlock.y);
    expect(s.api.textEditSelectWord).toHaveBeenCalledWith(10);
    s.mouse('dblclick', s.pages[0]!, 500, 50);
    expect(s.api.textEditSelectWord).toHaveBeenCalledTimes(1);
  });

  it('clicking another block commits the first and opens the second', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.mouse('mousedown', s.pages[0]!, s.onOther.x, s.onOther.y);
    expect(s.api.textEditCommit).toHaveBeenCalledWith(7);
    expect(s.api.textEditOpen).toHaveBeenLastCalledWith(8);
    expect(s.tool.editing).toBe(true);
  });

  it('clicking outside any block commits the open edit; the click on a failed commit keeps it open', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.model.committed = false;
    s.model.missing = 'X';
    s.mouse('mousedown', s.pages[0]!, 500, 50);
    expect(s.tool.editing).toBe(true);
    s.model.committed = true;
    s.mouse('mousedown', s.pages[0]!, 500, 50);
    expect(s.tool.editing).toBe(false);
    expect(s.host.onCommitted).toHaveBeenCalledTimes(1);
  });

  it('opening a block on another page flushes the previous page first and re-enters the new one', () => {
    s.mouse('mousemove', s.pages[0]!, s.onBlock.x, s.onBlock.y); // enters page 0 for hover
    s.log.length = 0;
    s.mouse('mousedown', s.pages[1]!, s.onBlock.x, s.onBlock.y);
    expect(s.log.slice(0, 4)).toEqual(['exit', 'enter(1)', 'enter(1)', 'open(20)']);
  });

  it('does not open when the engine refuses the block', () => {
    s.api.textEditOpen.mockReturnValueOnce(false);
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    expect(s.tool.editing).toBe(false);
  });

  it('hover outlines editable blocks only and enters the page lazily', () => {
    s.mouse('mousemove', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    const hover = s.pages[0]!.querySelector<HTMLElement>('.pdfe-tl-hover')!;
    expect(hover.hidden).toBe(false);
    expect(s.api.textEditEnter).toHaveBeenCalledTimes(1);
    s.mouse('mousemove', s.pages[0]!, s.onBlock.x + 1, s.onBlock.y);
    expect(s.api.textEditEnter).toHaveBeenCalledTimes(1);
    s.mouse('mousemove', s.pages[0]!, 500, 50);
    expect(hover.hidden).toBe(true);
    s.mouse('mousemove', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.scroller.dispatchEvent(new MouseEvent('mouseleave'));
    expect(hover.hidden).toBe(true);
  });

  it('reports engine errors through the host instead of throwing', () => {
    s.api.textEditEnter.mockImplementationOnce(() => {
      throw new Error('boom');
    });
    s.mouse('mousemove', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    expect(s.host.onError).toHaveBeenCalled();
  });

  it('flush commits the open block and exits the engine; leaving the tool does the same', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.log.length = 0;
    s.tool.setActive(false);
    expect(s.log).toEqual(['commit(7)', 'exit']);
    expect(s.host.onCommitted).toHaveBeenCalledWith(0);
  });

  it('flush discards an edit the engine refuses and still exits', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.model.committed = false;
    s.log.length = 0;
    s.tool.flush();
    expect(s.log).toEqual(['commit(7)', 'cancel', 'exit']);
    expect(s.tool.editing).toBe(false);
  });

  it('flush is a no-op when idle or without a document', () => {
    s.tool.flush();
    expect(s.log).toEqual([]);
    s.host.api.mockReturnValue(null);
    s.tool.flush();
    s.tool.cancel();
    expect(s.log).toEqual([]);
  });

  it('flush exits a page that was only hovered', () => {
    s.mouse('mousemove', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.log.length = 0;
    s.tool.flush();
    expect(s.log).toEqual(['exit']);
  });

  it('keeps a ghost preview after commit until the page repaints', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.type('X');
    s.tool.done();
    const canvas = s.pages[0]!.querySelector<HTMLCanvasElement>('.pdfe-tl-canvas')!;
    expect(canvas.width).toBeGreaterThan(0);
    s.tool.pagePainted(1);
    expect(canvas.width).toBeGreaterThan(0);
    s.tool.pagePainted(0);
    expect(canvas.width).toBe(0);
  });

  it('relayout repaints the open block at the new scale', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.api.textEditRenderBlock.mockClear();
    (s.host.viewport as unknown as { scale: number }).scale = 2;
    s.tool.relayout();
    expect(s.api.textEditRenderBlock).toHaveBeenCalledWith(7, 2);
  });

  it('reset forgets all state without calling the engine', () => {
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.log.length = 0;
    s.tool.reset();
    expect(s.log).toEqual([]);
    expect(s.tool.editing).toBe(false);
    expect(s.pages[0]!.querySelector('.pdfe-tl')).toBeNull();
  });

  it('copy and cut put the selection on the clipboard', () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    s.api.textEditState.mockReturnValue({ ...s.api.textEditState(), selStart: 5, selEnd: 1 });
    s.press('c', { ctrlKey: true });
    s.press('x', { ctrlKey: true });
    expect(writeText).toHaveBeenCalledWith('age ');
    expect(s.api.textEditBackspace).toHaveBeenCalledTimes(1);
  });

  it('survives a render failure (keeps editing, reports it)', () => {
    s.api.textEditRenderBlock.mockImplementation(() => {
      throw new Error('render');
    });
    s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
    expect(s.tool.editing).toBe(true);
    expect(s.host.onError).toHaveBeenCalled();
  });

  describe('formatting', () => {
    const open = () => s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);

    it('passes the active style to the panel on open and on every state change', () => {
      open();
      expect(s.statuses.at(-1)?.style).toMatchObject({ bold: false, align: 'left', size: 12 });
      s.model.style = { ...s.model.style, bold: true };
      s.press('ArrowLeft');
      expect(s.statuses.at(-1)?.style).toMatchObject({ bold: true });
    });

    it.each([
      [{ type: 'bold' }, 'bold'],
      [{ type: 'italic' }, 'italic'],
      [{ type: 'underline' }, 'underline'],
      [{ type: 'strike' }, 'strike'],
      [{ type: 'font', family: 'Courier' }, 'font(Courier)'],
      [{ type: 'size', size: 18 }, 'size(18)'],
      [{ type: 'align', align: 'right' }, 'align(right)'],
    ] as const)('format %j calls the engine and re-rasters the preview', (cmd, call) => {
      open();
      s.log.length = 0;
      s.api.textEditRenderBlock.mockClear();
      s.tool.format(cmd);
      expect(s.log).toEqual([call]);
      expect(s.api.textEditRenderBlock).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(s.scroller.querySelector('textarea'));
    });

    it('applies a colour as 0..1 channels', () => {
      open();
      s.tool.format({ type: 'color', hex: '#ff8000' });
      expect(s.api.textEditApplyColor).toHaveBeenCalledWith(1, 128 / 255, 0);
    });

    it('ignores invalid commands (bad size/colour/empty family) and does not mark the edit as changed', () => {
      open();
      s.log.length = 0;
      for (const cmd of [{ type: 'size', size: 0 }, { type: 'size', size: NaN }, { type: 'size', size: 9999 }, { type: 'color', hex: 'red' }, { type: 'font', family: '' }] as const) s.tool.format(cmd);
      expect(s.log).toEqual([]);
      s.tool.done();
      expect(s.api.textEditCommit).not.toHaveBeenCalled();
    });

    it('a pure format change (text unchanged) is committed, not discarded as a no-op', () => {
      open();
      s.tool.format({ type: 'bold' });
      s.log.length = 0;
      s.tool.done();
      expect(s.log).toEqual(['commit(7)', 'exit']);
      expect(s.host.onCommitted).toHaveBeenCalledWith(0);
    });

    it('does nothing without an open block', () => {
      s.tool.format({ type: 'bold' });
      expect(s.log).toEqual([]);
    });

    it('Ctrl+B / I / U toggle styles through the engine', () => {
      open();
      s.log.length = 0;
      s.press('b', { ctrlKey: true });
      s.press('i', { metaKey: true });
      s.press('u', { ctrlKey: true });
      expect(s.log).toEqual(['bold', 'italic', 'underline']);
    });

    it('reports engine errors from a format call through the host', () => {
      open();
      s.api.textEditToggleBold.mockImplementationOnce(() => {
        throw new Error('boom');
      });
      s.tool.format({ type: 'bold' });
      expect(s.host.onError).toHaveBeenCalled();
    });
  });

  describe('undo / redo keys', () => {
    it('Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y and Cmd+Z ask the host (which commits first)', () => {
      s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
      s.press('z', { ctrlKey: true });
      s.press('Z', { ctrlKey: true, shiftKey: true });
      s.press('y', { ctrlKey: true });
      s.press('z', { metaKey: true });
      expect(s.host.onHistory.mock.calls.map((c) => c[0])).toEqual(['undo', 'redo', 'redo', 'undo']);
    });
  });

  describe('IME composition preview', () => {
    const compose = (data: string) => s.scroller.querySelector('textarea')!.dispatchEvent(new CompositionEvent('compositionupdate', { data }));
    const end = (data: string) => s.scroller.querySelector('textarea')!.dispatchEvent(new CompositionEvent('compositionend', { data }));

    it('shows each composition state in the engine preview and replaces it on the next update', () => {
      s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
      s.model.caret = 0;
      s.model.text = '';
      s.api.textEditRenderBlock.mockClear();
      compose('t');
      expect(s.model.text).toBe('t');
      compose('tiê');
      expect(s.model.text).toBe('tiê');
      compose('tiế');
      expect(s.model.text).toBe('tiế');
      expect(s.api.textEditRenderBlock).toHaveBeenCalledTimes(3);
    });

    it('compositionend leaves exactly the final text (no doubled preview)', () => {
      s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
      s.model.caret = 0;
      s.model.text = '';
      compose('việ');
      compose('việt');
      end('việt');
      expect(s.model.text).toBe('việt');
    });

    it('a cancelled composition removes the preview text', () => {
      s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
      s.model.caret = 0;
      s.model.text = '';
      compose('abc');
      end('');
      expect(s.model.text).toBe('');
    });

    it('counts code points, so astral characters are removed whole', () => {
      s.mouse('mousedown', s.pages[0]!, s.onBlock.x, s.onBlock.y);
      s.model.caret = 0;
      s.model.text = '';
      s.api.textEditBackspace.mockClear();
      compose('𠮷');
      compose('𠮷野');
      expect(s.api.textEditBackspace).toHaveBeenCalledTimes(1);
    });
  });
});
