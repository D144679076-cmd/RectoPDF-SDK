import { describe, expect, it, vi } from 'vitest';
import { TextInput } from '../text/input';

function make() {
  const onAction = vi.fn();
  const onInsert = vi.fn();
  const onCompose = vi.fn();
  const input = new TextInput('Text editor', { onAction, onInsert, onCompose });
  document.body.append(input.el);
  return { input, onAction, onInsert, onCompose, el: input.el };
}
const keydown = (el: HTMLElement, init: KeyboardEventInit) => {
  const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e;
};
const typeInto = (el: HTMLTextAreaElement, text: string, init: InputEventInit = {}) => {
  el.value = text;
  el.dispatchEvent(new InputEvent('input', { bubbles: true, data: text, inputType: 'insertText', ...init }));
};

describe('TextInput', () => {
  it('is a labelled textarea', () => {
    const { el } = make();
    expect(el.tagName).toBe('TEXTAREA');
    expect(el.getAttribute('aria-label')).toBe('Text editor');
  });

  it('turns command keys into actions and prevents the default', () => {
    const { onAction, el } = make();
    const e = keydown(el, { key: 'Backspace' });
    expect(onAction).toHaveBeenCalledWith({ type: 'backspace' });
    expect(e.defaultPrevented).toBe(true);
  });

  it('lets printable keys through to the input event', () => {
    const { onAction, el } = make();
    const e = keydown(el, { key: 'a' });
    expect(onAction).not.toHaveBeenCalled();
    expect(e.defaultPrevented).toBe(false);
  });

  it('inserts typed characters and clears the textarea', () => {
    const { onInsert, el } = make();
    typeInto(el, 'x');
    expect(onInsert).toHaveBeenCalledWith('x');
    expect(el.value).toBe('');
  });

  it('flattens pasted line breaks and ignores empty input', () => {
    const { onInsert, el } = make();
    typeInto(el, 'a\r\nb', { inputType: 'insertFromPaste' });
    expect(onInsert).toHaveBeenCalledWith('a b');
    onInsert.mockClear();
    typeInto(el, '');
    expect(onInsert).not.toHaveBeenCalled();
  });

  it('ignores keys and input events during an IME composition and inserts once at compositionend (Telex)', () => {
    const { input, onAction, onInsert, el } = make();
    el.dispatchEvent(new CompositionEvent('compositionstart', { data: '' }));
    expect(input.isComposing).toBe(true);
    // Telex: a, aa -> â, aas -> ấ. Browsers send keydown 229 and composition input events.
    for (const partial of ['a', 'â', 'ấ']) {
      keydown(el, { key: 'Process', keyCode: 229 });
      keydown(el, { key: 'Backspace' });
      typeInto(el, partial, { inputType: 'insertCompositionText', isComposing: true });
      el.dispatchEvent(new CompositionEvent('compositionupdate', { data: partial }));
    }
    expect(onAction).not.toHaveBeenCalled();
    expect(onInsert).not.toHaveBeenCalled();
    el.dispatchEvent(new CompositionEvent('compositionend', { data: 'ấ' }));
    expect(input.isComposing).toBe(false);
    expect(onInsert).toHaveBeenCalledTimes(1);
    expect(onInsert).toHaveBeenCalledWith('ấ');
    expect(el.value).toBe('');
    // Safari sends the last input after compositionend: it must not insert a second time.
    typeInto(el, 'ấ', { inputType: 'insertCompositionText' });
    expect(onInsert).toHaveBeenCalledTimes(1);
  });

  it('reports each composition update for the live preview, then clears it at compositionend', () => {
    const { onCompose, el } = make();
    el.dispatchEvent(new CompositionEvent('compositionstart', { data: '' }));
    for (const partial of ['v', 'vi', 'viê', 'việ', 'việt']) el.dispatchEvent(new CompositionEvent('compositionupdate', { data: partial }));
    expect(onCompose.mock.calls.map((c) => c[0])).toEqual(['v', 'vi', 'viê', 'việ', 'việt']);
    el.dispatchEvent(new CompositionEvent('compositionend', { data: 'việt' }));
    expect(onCompose).toHaveBeenLastCalledWith('');
  });

  it('does nothing for an empty composition (cancelled)', () => {
    const { onInsert, el } = make();
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.dispatchEvent(new CompositionEvent('compositionend', { data: '' }));
    expect(onInsert).not.toHaveBeenCalled();
  });

  it('focuses the textarea', () => {
    const { input, el } = make();
    input.focus();
    expect(document.activeElement).toBe(el);
  });
});
