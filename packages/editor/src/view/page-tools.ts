import { h } from '../dom';
import { icon } from '../icons';
import type { StringKey, Translate } from '../i18n';

export type PageToolAction = 'rotateLeft' | 'rotateRight' | 'moveUp' | 'moveDown' | 'delete' | 'extract';

/** What the toolbar needs to know to enable/disable its buttons. */
export interface PageToolsState {
  /** `false` shows the upsell instead of the buttons. */
  allowed: boolean;
  hasDoc: boolean;
  pageCount: number;
  /** Selected page indices, ascending. */
  selection: readonly number[];
}

const BUTTONS: ReadonlyArray<{ id: PageToolAction; icon: string; label: StringKey }> = [
  { id: 'rotateLeft', icon: 'rotateLeft', label: 'ptRotateL' },
  { id: 'rotateRight', icon: 'rotateRight', label: 'ptRotateR' },
  { id: 'moveUp', icon: 'arrowUp', label: 'ptMoveUp' },
  { id: 'moveDown', icon: 'arrowDown', label: 'ptMoveDown' },
  { id: 'delete', icon: 'trash', label: 'ptDelete' },
  { id: 'extract', icon: 'extract', label: 'ptExtract' },
];

/** Whether `action` can run for the given selection (pure; used by the UI and tests). */
export function actionEnabled(action: PageToolAction, s: PageToolsState): boolean {
  if (!s.allowed || !s.hasDoc || s.selection.length === 0) return false;
  const first = s.selection[0]!;
  const last = s.selection[s.selection.length - 1]!;
  switch (action) {
    case 'moveUp':
      return s.selection.length === 1 && first > 0;
    case 'moveDown':
      return s.selection.length === 1 && last < s.pageCount - 1;
    case 'delete':
      return s.selection.length < s.pageCount;
    default:
      return true;
  }
}

/** Page tools shown above the thumbnails: rotate, reorder, delete, extract (or a Pro upsell). */
export class PageTools {
  readonly el: HTMLElement;
  private bar: HTMLElement;
  private upsell: HTMLElement;
  private status: HTMLElement;
  private buttons = new Map<PageToolAction, HTMLButtonElement>();

  constructor(
    t: Translate,
    cb: { onAction(a: PageToolAction, opener: HTMLElement): void },
  ) {
    this.bar = h('div', { class: 'pdfe-pagetools', attrs: { role: 'toolbar', 'aria-label': t('pageTools'), 'data-testid': 'page-tools' } });
    for (const b of BUTTONS) {
      const btn = h('button', {
        class: 'pdfe-iconbtn',
        html: icon(b.icon, 16),
        attrs: { type: 'button', 'aria-label': t(b.label), title: t(b.label), 'data-action': b.id, disabled: true },
        on: { click: () => cb.onAction(b.id, btn) },
      });
      this.buttons.set(b.id, btn);
      this.bar.append(btn);
    }
    this.upsell = h('p', { class: 'pdfe-upsell', text: t('ptUpsell'), attrs: { 'data-testid': 'pages-upsell' } });
    this.status = h('p', { class: 'pdfe-pt-status', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'pages-status' } });
    this.el = h('div', { class: 'pdfe-pt' }, this.bar, this.upsell, this.status);
    this.update({ allowed: true, hasDoc: false, pageCount: 0, selection: [] });
  }

  /** Enable/disable buttons for the current selection. */
  update(s: PageToolsState): void {
    this.bar.hidden = !s.allowed;
    this.upsell.hidden = s.allowed || !s.hasDoc;
    for (const [id, btn] of this.buttons) btn.disabled = !actionEnabled(id, s);
  }

  /** Announce the result of an operation (polite live region). */
  announce(msg: string): void {
    this.status.textContent = msg;
  }
}
