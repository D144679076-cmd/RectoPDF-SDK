import type { PdfEditor } from '@rectopdf/sdk';

/** The subset of the SDK editor the text tool drives (fakeable in tests). */
export type TextEditApi = Pick<
  PdfEditor,
  | 'textEditEnter' | 'textEditExit' | 'textEditOpen' | 'textEditCancel' | 'textEditCommit' | 'textEditState'
  | 'textEditInsert' | 'textEditBackspace' | 'textEditDeleteForward' | 'textEditDeleteAll' | 'textEditMove'
  | 'textEditHome' | 'textEditEnd' | 'textEditClick' | 'textEditSelectAll' | 'textEditSelectWord' | 'textEditRenderBlock'
>;

/** An editing command produced by the keyboard (or by IME / paste for `insert`). */
export type TextAction =
  | { type: 'insert'; text: string }
  | { type: 'backspace' }
  | { type: 'delete' }
  | { type: 'deleteAll' }
  | { type: 'move'; left: boolean; extend: boolean }
  | { type: 'home'; extend: boolean }
  | { type: 'end'; extend: boolean }
  | { type: 'selectAll' }
  | { type: 'copy' }
  | { type: 'cut' }
  | { type: 'commit' }
  | { type: 'cancel' };

/** Minimal key event shape (a real `KeyboardEvent` satisfies it). */
export interface KeyLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/**
 * Map a key press to an editing command, or `null` when the key is not handled
 * here (printable characters arrive through `input`/composition events instead).
 */
export function actionForKey(e: KeyLike): TextAction | null {
  const mod = e.ctrlKey || e.metaKey;
  if (mod) {
    switch (e.key.toLowerCase()) {
      case 'a': return { type: 'selectAll' };
      case 'c': return { type: 'copy' };
      case 'x': return { type: 'cut' };
      case 'delete': return e.shiftKey ? { type: 'deleteAll' } : { type: 'delete' };
      default: break;
    }
  }
  switch (e.key) {
    case 'Enter': return { type: 'commit' };
    case 'Escape': return { type: 'cancel' };
    case 'Backspace': return { type: 'backspace' };
    case 'Delete': return { type: 'delete' };
    case 'ArrowLeft': return { type: 'move', left: true, extend: e.shiftKey };
    case 'ArrowRight': return { type: 'move', left: false, extend: e.shiftKey };
    case 'Home': return { type: 'home', extend: e.shiftKey };
    case 'End': return { type: 'end', extend: e.shiftKey };
    default: return null;
  }
}

/** What an applied action changed: text (needs a re-raster), only caret/selection, or nothing. */
export type ActionEffect = 'text' | 'caret' | 'none';

/**
 * Run an editing command against the engine. `commit`, `cancel`, `copy`
 * and `cut` are handled by the tool itself and report `none` here.
 */
export function runAction(api: TextEditApi, a: TextAction): ActionEffect {
  switch (a.type) {
    case 'insert': api.textEditInsert(a.text); return 'text';
    case 'backspace': api.textEditBackspace(); return 'text';
    case 'delete': api.textEditDeleteForward(); return 'text';
    case 'deleteAll': api.textEditDeleteAll(); return 'text';
    case 'move': api.textEditMove(a.left, a.extend); return 'caret';
    case 'home': api.textEditHome(a.extend); return 'caret';
    case 'end': api.textEditEnd(a.extend); return 'caret';
    case 'selectAll': api.textEditSelectAll(); return 'caret';
    default: return 'none';
  }
}
