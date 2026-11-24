import { h } from '../dom';
import { icon } from '../icons';
import { percentLabel } from '../geometry';
import type { Translate } from '../i18n';
import type { EditorState } from '../state';

export interface FooterCallbacks {
  onZoomIn(): void;
  onZoomOut(): void;
  onFitWidth(): void;
}

/** Status bar: page indicator, zoom controls, unsaved dot, privacy note. */
export class Footer {
  readonly el: HTMLElement;
  private pageEl: HTMLElement;
  private zoomEl: HTMLElement;
  private dirtyEl: HTMLElement;
  private fitBtn: HTMLButtonElement;
  private zin: HTMLButtonElement;
  private zout: HTMLButtonElement;

  constructor(
    private readonly t: Translate,
    cb: FooterCallbacks,
  ) {
    this.pageEl = h('span', { class: 'pdfe-pageind', attrs: { 'data-testid': 'page-indicator' } });
    this.zout = h('button', {
      class: 'pdfe-zbtn',
      html: icon('minus', 14, 2),
      attrs: { type: 'button', 'aria-label': t('zoomOut'), title: t('zoomOut') },
      on: { click: cb.onZoomOut },
    });
    this.zoomEl = h('span', { class: 'pdfe-zoom', attrs: { 'data-testid': 'zoom-level', role: 'status', 'aria-label': t('zoomLevel') } });
    this.zin = h('button', {
      class: 'pdfe-zbtn',
      html: icon('plus', 14, 2),
      attrs: { type: 'button', 'aria-label': t('zoomIn'), title: t('zoomIn') },
      on: { click: cb.onZoomIn },
    });
    this.fitBtn = h('button', {
      class: 'pdfe-link',
      text: t('fitWidth'),
      attrs: { type: 'button', 'data-testid': 'fit-width' },
      on: { click: cb.onFitWidth },
    });
    this.dirtyEl = h(
      'span',
      { class: 'pdfe-dirty', attrs: { 'data-testid': 'dirty-indicator' } },
      h('span', { class: 'pdfe-dot', attrs: { 'aria-hidden': 'true' } }),
      t('unsaved'),
    );
    this.el = h(
      'div',
      { class: 'pdfe-footer' },
      this.pageEl,
      h('div', { class: 'pdfe-zoomctl' }, this.zout, this.zoomEl, this.zin, this.fitBtn),
      h('div', { class: 'pdfe-spacer' }),
      this.dirtyEl,
      h('span', { class: 'pdfe-privacy', text: t('privacy') }),
    );
  }

  update(s: Readonly<EditorState>): void {
    this.pageEl.textContent = s.hasDoc ? this.t('pageOf', { n: s.currentPage + 1, total: s.pageCount }) : '';
    this.zoomEl.textContent = percentLabel(s.zoom);
    this.dirtyEl.hidden = !s.dirty;
    this.fitBtn.setAttribute('aria-pressed', String(s.fitWidth));
    for (const b of [this.zin, this.zout, this.fitBtn]) b.disabled = !s.hasDoc;
  }
}
