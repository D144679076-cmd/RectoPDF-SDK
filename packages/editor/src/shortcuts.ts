import type { ToolDef } from './tools';

export type Shortcut =
  | { kind: 'tool'; tool: string }
  | { kind: 'save' }
  | { kind: 'find' }
  | { kind: 'undo' }
  | { kind: 'redo' };

/**
 * Map a key press on the editor root to an editor-level action, or `null` when it is not ours.
 * `inField`: the event came from a text field (plain-key tools and undo/redo are then left to the field).
 */
export function shortcutFor(e: KeyboardEvent, inField: boolean, hasDoc: boolean, tools: readonly ToolDef[]): Shortcut | null {
  if (e.altKey) return null;
  const key = e.key.toLowerCase();
  if (!(e.ctrlKey || e.metaKey)) {
    // Plain single-key tool shortcuts (e.g. V = Select); never while typing or with Shift.
    if (e.shiftKey || inField || !hasDoc) return null;
    const tool = tools.find((t) => t.shortcut === key);
    return tool ? { kind: 'tool', tool: tool.id } : null;
  }
  if (key === 's') return { kind: 'save' };
  if (key === 'f' && hasDoc) return { kind: 'find' };
  if ((key === 'z' || key === 'y') && hasDoc && !inField) return key === 'y' || e.shiftKey ? { kind: 'redo' } : { kind: 'undo' };
  return null;
}
