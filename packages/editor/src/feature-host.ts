import type { FeatureHost } from './features';
import type { DelayedBusy } from './loader';
import { licenseTier } from './session';
import type { DocSession } from './session';
import type { SearchMatch } from '@rectopdf/sdk';
import type { Viewport } from './view/viewport';
import type { StringOverrides } from './aux-i18n';

/** The parts of the editor element a tool module needs; `createFeatureHost` adapts them to {@link FeatureHost}. */
export interface HostSource {
  attr(name: string): string | null;
  overrides(): StringOverrides;
  root: HTMLElement;
  viewport: Viewport;
  session(): DocSession | null;
  announce(msg: string): void;
  changed(): void;
  touched(): void;
  setTool(id: string): void;
  flushText(): void;
  currentMatch(): SearchMatch | null;
  replace(bytes: Uint8Array): Promise<void>;
  busy: DelayedBusy;
  onError(e: unknown): void;
  addStyles(css: string): void;
}

/** Build the host interface handed to lazily loaded tool modules. */
export function createFeatureHost(src: HostSource): FeatureHost {
  return {
    lang: src.attr('lang') ?? 'en',
    get overrides() {
      return src.overrides();
    },
    root: src.root,
    viewport: src.viewport,
    session: src.session,
    tier: () => licenseTier(),
    announce: src.announce,
    changed: src.changed,
    touched: src.touched,
    setTool: src.setTool,
    flushText: src.flushText,
    currentMatch: () => {
      const m = src.currentMatch();
      return m ? { page: m.pageIndex, bounds: m.bounds } : null;
    },
    replaceDocument: src.replace,
    busy: src.busy,
    onError: src.onError,
    addStyles: src.addStyles,
  };
}
