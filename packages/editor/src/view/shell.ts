import { h } from '../dom';
import { attachDropzone } from '../dropzone';
import type { Translate } from '../i18n';
import { BusyBar } from './busy';
import { Footer } from './footer';
import type { FooterCallbacks } from './footer';
import { Panel } from './panel';
import type { TextPanelCallbacks } from './text-panel';
import { Thumbnails } from './thumbnails';
import { PageTools } from './page-tools';
import type { PageToolAction } from './page-tools';
import type { SignPanelCallbacks } from './sign-panel';
import { Toolbar } from './toolbar';
import type { ToolbarCallbacks } from './toolbar';
import { Viewport } from './viewport';
import type { ViewportCallbacks } from './viewport';

export interface ShellHandlers {
  toolbar: ToolbarCallbacks;
  footer: FooterCallbacks;
  viewport: Omit<ViewportCallbacks, 'pageLabel'>;
  /** Called with the file chosen via the picker or dropped on the editor. */
  onFile(file: File): void;
  onPickPage(index: number): void;
  text: TextPanelCallbacks;
  sign: SignPanelCallbacks;
  pages: {
    onAction(a: PageToolAction, opener: HTMLElement): void;
    onSelect(selected: number[]): void;
    onMove(from: number, to: number): void;
  };
}

/** All building blocks of the editor UI, assembled and ready to mount. */
export interface Shell {
  root: HTMLElement;
  toolbar: Toolbar;
  thumbs: Thumbnails;
  pageTools: PageTools;
  viewport: Viewport;
  panel: Panel;
  footer: Footer;
  stageEl: HTMLElement;
  veil: HTMLElement;
  fileInput: HTMLInputElement;
  scroller: HTMLElement;
  /** Hidden-until-needed banner for license problems (role=alert). */
  licenseNotice: HTMLElement;
  /** Delayed busy indicator ("Opening…", "Saving…"). */
  busy: BusyBar;
}

/** Assemble toolbar, thumbnail sidebar, page viewport, panel and footer (layout from the approved design). */
export function buildShell(t: Translate, hd: ShellHandlers): Shell {
  const toolbar = new Toolbar(t, hd.toolbar);

  const thumbList = h('div', { class: 'pdfe-thumbs' });
  const thumbs = new Thumbnails(thumbList, { onPick: hd.onPickPage, label: (n) => t('pageN', { n }), onSelect: hd.pages.onSelect, onMove: hd.pages.onMove });
  const pageTools = new PageTools(t, { onAction: hd.pages.onAction });
  const side = h(
    'aside',
    { class: 'pdfe-side', attrs: { 'aria-label': t('pages') } },
    h('div', { class: 'pdfe-side-head' }, h('h2', { class: 'pdfe-side-title', text: t('pages') })),
    pageTools.el,
    h('div', { class: 'pdfe-side-scroll' }, thumbList),
  );

  const pagesEl = h('div', { class: 'pdfe-pages' });
  const scroller = h('div', { class: 'pdfe-scroll', attrs: { role: 'region', 'aria-label': t('documentLabel'), tabindex: 0 } }, pagesEl);
  const viewport = new Viewport(scroller, pagesEl, { ...hd.viewport, pageLabel: (n) => t('pageN', { n }) });
  const stageEl = h('div', { class: 'pdfe-stage' });
  const mainWrap = h('div', { class: 'pdfe-mainwrap' }, scroller, stageEl);

  const panel = new Panel(t, hd.text, hd.sign);
  const footer = new Footer(t, hd.footer);
  const veil = h('div', { class: 'pdfe-veil', text: t('dropHere'), attrs: { 'aria-hidden': 'true' } });
  veil.hidden = true;
  const fileInput = h('input', {
    class: 'pdfe-file',
    attrs: { type: 'file', accept: 'application/pdf,.pdf', 'aria-label': t('openTitle'), tabindex: -1, 'data-testid': 'file-input' },
    on: {
      change: () => {
        const f = fileInput.files?.[0];
        fileInput.value = '';
        if (f) hd.onFile(f);
      },
    },
  });

  const licenseNotice = h('div', { class: 'pdfe-license-notice', attrs: { role: 'alert', 'data-testid': 'license-error' } });
  licenseNotice.hidden = true;

  const busy = new BusyBar(t);
  const root = h(
    'div',
    { class: 'pdfe-root', attrs: { 'data-pdfe': 'dropzone', 'data-testid': 'dropzone' } },
    toolbar.el,
    licenseNotice,
    h('div', { class: 'pdfe-body' }, side, mainWrap, panel.el),
    footer.el,
    veil,
    fileInput,
    busy.el,
  );
  attachDropzone(root, veil, hd.onFile);
  return { root, toolbar, thumbs, pageTools, viewport, panel, footer, stageEl, veil, fileInput, scroller, licenseNotice, busy };
}
