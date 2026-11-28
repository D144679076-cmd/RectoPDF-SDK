import { shortcutFor } from './shortcuts';
import type { ToolDef } from './tools';

export interface KeyHost {
  hasDoc(): boolean;
  tools(): ToolDef[];
  setTool(id: string): void;
  save(): void;
  find(): void;
  undo(): void;
  redo(): void;
}

let lastActive: object | null = null;

/** Keyboard shortcuts of one editor element (on its root, and on the page when nothing has focus). */
export class KeyRouter {
  constructor(
    private readonly owner: HTMLElement,
    private readonly host: KeyHost,
  ) {}

  /** Remember that the user last worked in this editor (so page-level shortcuts go to it). */
  markActive = (): void => {
    lastActive = this.owner;
  };

  /** Key press inside the editor. */
  onKey = (e: KeyboardEvent): void => {
    // The text tool's own textarea handles Ctrl/Cmd+Z/Y itself (and stops the event).
    const inField = e.composedPath().some((n) => n instanceof HTMLTextAreaElement || n instanceof HTMLSelectElement || (n instanceof HTMLInputElement && n.type !== 'file'));
    const act = shortcutFor(e, inField, this.host.hasDoc(), this.host.tools());
    if (!act) return;
    e.preventDefault();
    if (act.kind === 'tool') this.host.setTool(act.tool);
    else if (act.kind === 'save') this.host.save();
    else if (act.kind === 'find') this.host.find();
    else if (act.kind === 'redo') this.host.redo();
    else this.host.undo();
  };

  /** Key press on the page: handled when nothing has focus (body) and this editor was last used. */
  onDocKey = (e: KeyboardEvent): void => {
    if (e.composedPath().includes(this.owner)) return;
    const ae = document.activeElement;
    if (ae && ae !== document.body) return;
    if (lastActive && lastActive !== this.owner) return;
    if (!lastActive && document.querySelectorAll('pdf-editor').length > 1) return;
    this.onKey(e);
  };
}
