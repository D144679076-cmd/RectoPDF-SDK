import { h } from '../dom';
import { actionForKey } from './keys';
import type { TextAction } from './keys';

export interface TextInputCallbacks {
  /** A keyboard command (never `insert`). */
  onAction(a: TextAction): void;
  /** Text to insert at the caret: typed characters, pasted text, or a finished IME composition. */
  onInsert(text: string): void;
  /**
   * The IME's current (uncommitted) composition text changed; `''` when the composition ended.
   * The tool shows it in the live preview and replaces it on the next update.
   */
  onCompose(text: string): void;
}

/**
 * Hidden `<textarea>` that receives keyboard and IME input for the text tool.
 * Printable characters arrive via `input`. IME text (Telex/VNI, CJK, dead keys) is
 * reported while composing through `onCompose` (a live preview that is replaced on each
 * update) and inserted for good once, from `compositionend`.
 */
export class TextInput {
  readonly el: HTMLTextAreaElement;
  private composing = false;

  constructor(label: string, private readonly cb: TextInputCallbacks) {
    this.el = h('textarea', {
      class: 'pdfe-tl-input',
      attrs: { 'aria-label': label, autocomplete: 'off', autocapitalize: 'off', spellcheck: false, rows: 1, tabindex: 0 },
      on: {
        keydown: (e) => this.onKeyDown(e as KeyboardEvent),
        input: (e) => this.onInput(e as InputEvent),
        compositionstart: () => {
          this.composing = true;
        },
        compositionupdate: (e) => this.cb.onCompose((e as CompositionEvent).data ?? ''),
        compositionend: (e) => this.onCompositionEnd(e as CompositionEvent),
      },
    });
  }

  /** True between `compositionstart` and `compositionend`. */
  get isComposing(): boolean {
    return this.composing;
  }

  focus(): void {
    this.el.focus({ preventScroll: true });
  }

  private onKeyDown(e: KeyboardEvent): void {
    // Keys pressed during a composition belong to the IME (keyCode 229 on Chromium/Safari).
    if (this.composing || e.isComposing || e.keyCode === 229) return;
    const a = actionForKey(e);
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    this.cb.onAction(a);
  }

  private onInput(e: InputEvent): void {
    // Composition updates are inserted on compositionend (some engines fire the last
    // `input` after it with inputType insertCompositionText; ignore that to avoid doubling).
    if (this.composing || e.isComposing || e.inputType === 'insertCompositionText') return;
    const text = this.el.value;
    this.el.value = '';
    if (text) this.cb.onInsert(text.replace(/\r?\n/g, ' '));
  }

  private onCompositionEnd(e: CompositionEvent): void {
    this.composing = false;
    this.el.value = '';
    this.cb.onCompose('');
    if (e.data) this.cb.onInsert(e.data);
  }
}
