import type { DocSession } from './session';
import type { DelayedBusy } from './loader';
import type { Viewport } from './view/viewport';
import type { StringOverrides } from './aux-i18n';

/** What a lazily loaded tool module may use from the editor element. */
export interface FeatureHost {
  lang: string;
  overrides: StringOverrides;
  /** The editor root inside the shadow tree (dialogs mount here). */
  root: HTMLElement;
  viewport: Viewport;
  session(): DocSession | null;
  tier(): 'Free' | 'Pro' | 'Enterprise';
  announce(msg: string): void;
  /** The engine document changed: refresh views, repaint pages, mark dirty, update undo state. */
  changed(): void;
  /** Mark the document dirty without repainting (form values). */
  touched(): void;
  setTool(id: string): void;
  flushText(): void;
  /** The current search match, if any (keyboard alternative to selecting text with the pointer). */
  currentMatch(): { page: number; bounds: [number, number, number, number] } | null;
  /** Replace the open document with new bytes (undo history starts over). */
  replaceDocument(bytes: Uint8Array): Promise<void>;
  busy: DelayedBusy;
  onError(e: unknown): void;
  /** Add the module's CSS to the shadow root. */
  addStyles(css: string): void;
}

/** A tool module (annotations, forms, redaction). */
export interface Feature {
  /** Right-panel content. */
  readonly panel: HTMLElement;
  /** The tool was selected (`true`) or left (`false`). */
  setActive(on: boolean): void;
  /** A document was opened or its pages were rebuilt. */
  documentChanged(): void;
  /** The zoom changed: reposition overlays. */
  scaleChanged(): void;
  /** Undo/redo ran in the engine: re-read engine state. */
  historyChanged(): void;
  /** Undo/redo requested while this tool is active; return `true` when the module handled it itself. */
  history(kind: 'undo' | 'redo'): boolean;
  /** Commit pending input (called before save). */
  flush(): void;
  dispose(): void;
}

type Loader = () => Promise<{ create(host: FeatureHost): Feature }>;

const LOADERS: Record<string, Loader> = {
  annotate: () => import('./annot/index'),
  forms: () => import('./forms/index'),
  redact: () => import('./redact/index'),
};

/** Ids of the tools implemented as lazy modules. */
export function isFeatureTool(id: string): boolean {
  return id in LOADERS;
}

/** Loads tool modules on first use and forwards editor lifecycle events to the ones loaded. */
export class FeatureManager {
  private features = new Map<string, Feature>();
  private pending = new Map<string, Promise<Feature | null>>();
  private active: string | null = null;

  constructor(
    private readonly host: FeatureHost,
    private readonly mount: (id: string, panel: HTMLElement) => void,
    private readonly loadingLabel: () => string,
    private readonly override: Partial<Record<string, Loader>> = {},
  ) {}

  /** Switch to `tool` (any id); loads its module when it is a lazy tool. */
  async select(tool: string): Promise<void> {
    const prev = this.active;
    this.active = isFeatureTool(tool) ? tool : null;
    if (prev && prev !== this.active) this.features.get(prev)?.setActive(false);
    if (!this.active) return;
    const id = this.active;
    const f = await this.load(id);
    if (!f || this.active !== id) return;
    f.setActive(true);
  }

  get activeId(): string | null {
    return this.active;
  }

  get(id: string): Feature | undefined {
    return this.features.get(id);
  }

  private load(id: string): Promise<Feature | null> {
    const have = this.features.get(id);
    if (have) return Promise.resolve(have);
    let p = this.pending.get(id);
    if (!p) {
      this.host.busy.begin(`feature-${id}`, this.loadingLabel());
      const loader = this.override[id] ?? LOADERS[id]!;
      p = loader()
        .then((m) => {
          const f = m.create(this.host);
          this.features.set(id, f);
          this.mount(id, f.panel);
          f.documentChanged();
          return f;
        })
        .catch((e: unknown) => {
          this.host.onError(e);
          return null;
        })
        .finally(() => {
          this.pending.delete(id);
          this.host.busy.end(`feature-${id}`);
        });
      this.pending.set(id, p);
    }
    return p;
  }

  documentChanged(): void {
    for (const f of this.features.values()) f.documentChanged();
  }
  scaleChanged(): void {
    for (const f of this.features.values()) f.scaleChanged();
  }
  historyChanged(): void {
    for (const f of this.features.values()) f.historyChanged();
  }
  flush(): void {
    for (const f of this.features.values()) f.flush();
  }

  /** Give the active module the first chance to handle undo/redo. */
  history(kind: 'undo' | 'redo'): boolean {
    return !!this.active && !!this.features.get(this.active)?.history(kind);
  }

  dispose(): void {
    for (const f of this.features.values()) f.dispose();
    this.features.clear();
    this.active = null;
  }
}
