/** Editor UI state. Plain data; mutated only through `Store.set`. */
export interface EditorState {
  loading: boolean;
  hasDoc: boolean;
  fileName: string;
  pageCount: number;
  /** 0-based index of the page nearest the top of the viewport. */
  currentPage: number;
  /** Scale: 1 = 100% (1 PDF pt = 1 CSS px). */
  zoom: number;
  fitWidth: boolean;
  tool: string;
  dirty: boolean;
  canUndo: boolean;
  canRedo: boolean;
  /** Epoch ms of the last successful save, or null. */
  savedAt: number | null;
  query: string;
  matchIndex: number;
  matchCount: number;
  /** The last search could not run (e.g. the engine's license tier lacks search). */
  searchFailed: boolean;
  /** Search matches accents exactly (`true`, default) or ignores diacritics (`false`). */
  matchAccents: boolean;
}

export type StateKey = keyof EditorState;

/** Fresh state for an editor with no document. */
export function initialState(): EditorState {
  return {
    loading: false,
    hasDoc: false,
    fileName: '',
    pageCount: 0,
    currentPage: 0,
    zoom: 1,
    fitWidth: false,
    tool: 'select',
    dirty: false,
    canUndo: false,
    canRedo: false,
    savedAt: null,
    query: '',
    matchIndex: -1,
    matchCount: 0,
    searchFailed: false,
    matchAccents: true,
  };
}

type Listener = (changed: ReadonlySet<StateKey>, state: Readonly<EditorState>) => void;

/** Minimal pub/sub store: `set` notifies subscribers only when a value changed. */
export class Store {
  private s: EditorState = initialState();
  private listeners = new Set<Listener>();

  get state(): Readonly<EditorState> {
    return this.s;
  }

  /** Apply a patch; returns the set of keys that actually changed. */
  set(patch: Partial<EditorState>): ReadonlySet<StateKey> {
    const changed = new Set<StateKey>();
    const next = { ...this.s };
    for (const k of Object.keys(patch) as StateKey[]) {
      if (next[k] !== patch[k]) {
        (next as Record<StateKey, unknown>)[k] = patch[k];
        changed.add(k);
      }
    }
    if (changed.size === 0) return changed;
    this.s = next;
    for (const fn of [...this.listeners]) fn(changed, this.s);
    return changed;
  }

  /** Reset to the initial state (keeps `tool` and `zoom` preferences). */
  reset(keep: Partial<EditorState> = {}): void {
    const init = initialState();
    this.set({ ...init, tool: this.s.tool, zoom: this.s.zoom, fitWidth: this.s.fitWidth, matchAccents: this.s.matchAccents, ...keep });
  }

  /** Subscribe; returns an unsubscribe function. */
  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}
