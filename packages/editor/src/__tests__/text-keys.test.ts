import { describe, expect, it, vi } from 'vitest';
import { actionForKey, runAction } from '../text/keys';
import type { TextEditApi } from '../text/keys';

const key = (k: string, o: Partial<{ ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }> = {}) =>
  actionForKey({ key: k, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...o });

describe('actionForKey', () => {
  it('maps navigation and editing keys', () => {
    expect(key('Backspace')).toEqual({ type: 'backspace' });
    expect(key('Delete')).toEqual({ type: 'delete' });
    expect(key('ArrowLeft')).toEqual({ type: 'move', left: true, extend: false });
    expect(key('ArrowRight', { shiftKey: true })).toEqual({ type: 'move', left: false, extend: true });
    expect(key('Home')).toEqual({ type: 'home', extend: false });
    expect(key('End', { shiftKey: true })).toEqual({ type: 'end', extend: true });
    expect(key('Enter')).toEqual({ type: 'commit' });
    expect(key('Escape')).toEqual({ type: 'cancel' });
  });
  it('maps Ctrl/Cmd shortcuts', () => {
    expect(key('a', { ctrlKey: true })).toEqual({ type: 'selectAll' });
    expect(key('A', { metaKey: true })).toEqual({ type: 'selectAll' });
    expect(key('c', { ctrlKey: true })).toEqual({ type: 'copy' });
    expect(key('x', { ctrlKey: true })).toEqual({ type: 'cut' });
    expect(key('Delete', { ctrlKey: true })).toEqual({ type: 'delete' });
    expect(key('Delete', { ctrlKey: true, shiftKey: true })).toEqual({ type: 'deleteAll' });
  });
  it('leaves printable keys, paste and unknown shortcuts to the input event', () => {
    expect(key('a')).toBeNull();
    expect(key('ế')).toBeNull();
    expect(key('v', { ctrlKey: true })).toBeNull();
    expect(key('ArrowUp')).toBeNull();
  });
});

describe('runAction', () => {
  const api = () => {
    const fns = ['textEditInsert', 'textEditBackspace', 'textEditDeleteForward', 'textEditDeleteAll', 'textEditMove', 'textEditHome', 'textEditEnd', 'textEditSelectAll'];
    return Object.fromEntries(fns.map((f) => [f, vi.fn()])) as unknown as TextEditApi & Record<string, ReturnType<typeof vi.fn>>;
  };
  it('calls the matching SDK method and reports the effect', () => {
    const a = api();
    expect(runAction(a, { type: 'insert', text: 'ệ' })).toBe('text');
    expect(a['textEditInsert']).toHaveBeenCalledWith('ệ');
    expect(runAction(a, { type: 'backspace' })).toBe('text');
    expect(runAction(a, { type: 'delete' })).toBe('text');
    expect(runAction(a, { type: 'deleteAll' })).toBe('text');
    expect(runAction(a, { type: 'move', left: true, extend: true })).toBe('caret');
    expect(a['textEditMove']).toHaveBeenCalledWith(true, true);
    expect(runAction(a, { type: 'home', extend: false })).toBe('caret');
    expect(a['textEditHome']).toHaveBeenCalledWith(false);
    expect(runAction(a, { type: 'end', extend: true })).toBe('caret');
    expect(a['textEditEnd']).toHaveBeenCalledWith(true);
    expect(runAction(a, { type: 'selectAll' })).toBe('caret');
    expect(a['textEditSelectAll']).toHaveBeenCalled();
  });
  it('ignores commands the tool handles itself', () => {
    const a = api();
    for (const type of ['commit', 'cancel', 'copy', 'cut'] as const) expect(runAction(a, { type })).toBe('none');
  });
});
