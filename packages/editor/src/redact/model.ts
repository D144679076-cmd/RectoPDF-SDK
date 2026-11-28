import type { Box } from '../shared/words';

/** One area marked for redaction (PDF user space). */
export interface Mark {
  id: number;
  page: number;
  box: Box;
  /** The text under the mark when it was made (for the list). */
  text: string;
}

/** Marks with an undo/redo history. Nothing reaches the PDF until the marks are applied. */
export class RedactMarks {
  private list: Mark[] = [];
  private undoStack: Mark[][] = [];
  private redoStack: Mark[][] = [];
  private next = 1;
  private listeners = new Set<() => void>();

  get marks(): readonly Mark[] {
    return this.list;
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private commit(next: Mark[]): void {
    this.undoStack.push(this.list);
    this.redoStack = [];
    this.list = next;
    this.emit();
  }

  private emit(): void {
    for (const fn of [...this.listeners]) fn();
  }

  /** Add one or more marks as a single undo step; returns the new ids. */
  add(items: ReadonlyArray<Omit<Mark, 'id'>>): number[] {
    const added = items.filter((m) => m.box[2] - m.box[0] > 0.5 && m.box[3] - m.box[1] > 0.5).map((m) => ({ ...m, id: this.next++ }));
    if (!added.length) return [];
    this.commit([...this.list, ...added]);
    return added.map((m) => m.id);
  }

  remove(id: number): boolean {
    if (!this.list.some((m) => m.id === id)) return false;
    this.commit(this.list.filter((m) => m.id !== id));
    return true;
  }

  undo(): boolean {
    const prev = this.undoStack.pop();
    if (!prev) return false;
    this.redoStack.push(this.list);
    this.list = prev;
    this.emit();
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.undoStack.push(this.list);
    this.list = next;
    this.emit();
    return true;
  }

  /** Forget everything (new document, or after applying). */
  reset(): void {
    this.list = [];
    this.undoStack = [];
    this.redoStack = [];
    this.emit();
  }

  /** Marks grouped by page, ascending. */
  byPage(): Map<number, Mark[]> {
    const out = new Map<number, Mark[]>();
    for (const m of [...this.list].sort((a, b) => a.page - b.page)) out.set(m.page, [...(out.get(m.page) ?? []), m]);
    return out;
  }
}

/** Whether two boxes overlap. */
export function boxesOverlap(a: Box, b: Box): boolean {
  return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
}
