import type { Translate } from '../i18n';
import type { DocSession } from '../session';
import type { DelayedBusy } from '../loader';
import { confirmDialog } from '../view/confirm-dialog';
import { actionEnabled } from '../view/page-tools';
import type { PageToolAction, PageTools } from '../view/page-tools';
import { selectionAfterDelete } from './selection';

/** Everything the page-tools controller needs from the editor element. */
export interface PagesHost {
  t: Translate;
  root: HTMLElement;
  tools: PageTools;
  busy: DelayedBusy;
  session(): DocSession | null;
  /** Current selection (ascending). */
  selection(): number[];
  /** Tier allows page tools (engine-reported Pro or Enterprise). */
  allowed(): boolean;
  /** Commit any open text edit before the page structure changes. */
  flushText(): void;
  /** The page structure changed: rebuild viewport/thumbnails/info and mark dirty. */
  rebuilt(selection: number[], currentPage: number): void;
  download(bytes: Uint8Array, name: string): void;
  fileName(): string;
  onError(e: unknown): void;
}

/** Runs the thumbnail-sidebar page operations on the engine and keeps the views in sync. */
export class PagesController {
  constructor(private readonly host: PagesHost) {}

  /** Run a toolbar action. `opener` is refocused after the delete confirmation closes. */
  async run(action: PageToolAction, opener: HTMLElement | null = null): Promise<void> {
    const h = this.host;
    const session = h.session();
    const sel = h.selection();
    if (!session || !h.allowed()) return;
    const state = { allowed: true, hasDoc: true, pageCount: session.pageCount, selection: sel };
    if (!actionEnabled(action, state)) return;
    try {
      if (action === 'rotateLeft' || action === 'rotateRight') {
        this.apply(() => session.rotatePages(sel, action === 'rotateLeft' ? -90 : 90), sel, sel[0]!, h.t('ptRotated', { n: sel.length }));
      } else if (action === 'moveUp' || action === 'moveDown') {
        this.move(sel[0]!, sel[0]! + (action === 'moveUp' ? -1 : 1));
      } else if (action === 'delete') {
        const ok = await confirmDialog({
          title: h.t('delTitle', { n: sel.length }),
          message: h.t('delBody'),
          confirmLabel: h.t('delConfirm'),
          cancelLabel: h.t('cancel'),
          host: h.root,
          returnFocus: opener,
        });
        if (!ok) return;
        const next = selectionAfterDelete(sel, session.pageCount - sel.length);
        this.apply(() => session.deletePages(sel), next, next[0] ?? 0, h.t('ptDeleted', { n: sel.length }));
      } else {
        await this.extract(session, sel);
      }
    } catch (e) {
      h.tools.announce(h.t('ptFailed'));
      h.onError(e);
    }
  }

  /** Move the page at `from` to index `to` (drag-and-drop and Alt+Arrow). */
  move(from: number, to: number): void {
    const session = this.host.session();
    if (!session || !this.host.allowed() || from === to || to < 0 || to >= session.pageCount) return;
    try {
      this.apply(() => session.movePage(from, to), [to], to, this.host.t('ptMoved', { n: to + 1 }));
    } catch (e) {
      this.host.tools.announce(this.host.t('ptFailed'));
      this.host.onError(e);
    }
  }

  private apply(op: () => void, selection: number[], page: number, message: string): void {
    const h = this.host;
    h.flushText();
    op();
    h.rebuilt(selection, page);
    h.tools.announce(message);
  }

  private async extract(session: DocSession, sel: number[]): Promise<void> {
    const h = this.host;
    h.flushText();
    h.busy.begin('extract', h.t('loaderExtract'));
    try {
      await new Promise<void>((r) => setTimeout(r, 0)); // let the loader paint before the synchronous work
      const bytes = session.extractPages(sel);
      const base = (h.fileName() || 'document.pdf').replace(/\.pdf$/i, '');
      h.download(bytes, `${base}-pages.pdf`);
      h.tools.announce(h.t('ptExtracted', { n: sel.length }));
    } finally {
      h.busy.end('extract');
    }
  }
}
