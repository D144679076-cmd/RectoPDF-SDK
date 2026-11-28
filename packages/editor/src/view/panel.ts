import { h } from '../dom';
import type { Translate } from '../i18n';
import type { SignatureVerification } from '@rectopdf/sdk';
import { TextPanel } from './text-panel';
import type { TextPanelCallbacks } from './text-panel';
import { SignPanel } from './sign-panel';
import type { SignPanelCallbacks } from './sign-panel';

/** Read-only facts shown in the Document panel. */
export interface DocInfo {
  pageCount: number;
  version: string;
  encrypted: boolean;
  /** `null` when signature verification is unavailable. */
  signatures: SignatureVerification[] | null;
}

type SigTone = 'ok' | 'bad' | 'none';

/** Summarise verification results into a tone, headline and detail line. */
export function summariseSignatures(
  sigs: SignatureVerification[] | null,
  t: Translate,
): { tone: SigTone; title: string; detail: string } {
  if (sigs === null) return { tone: 'none', title: t('sigUnavailable'), detail: '' };
  if (sigs.length === 0) return { tone: 'none', title: t('sigNone'), detail: '' };
  const invalid = sigs.filter((s) => !s.valid).length;
  const detail = [...new Set(sigs.map((s) => s.pades_level).filter(Boolean))].join(' · ');
  if (invalid > 0) return { tone: 'bad', title: t('sigInvalid', { n: invalid }), detail };
  return { tone: 'ok', title: t('sigValid', { n: sigs.length }), detail };
}

/** Right-hand properties panel. E1 shows the read-only Document panel only. */
export class Panel {
  readonly el: HTMLElement;
  private body: HTMLElement;
  /** Text-tool controls; shown instead of the Document facts while the text tool is active. */
  readonly text: TextPanel;
  /** Digital-signature form; shown while the Sign tool is active. */
  readonly sign: SignPanel;
  /** Mount point of lazily loaded tool panels (annotations, forms, redaction). */
  readonly features: HTMLElement;
  private featurePanels = new Map<string, HTMLElement>();

  constructor(
    private readonly t: Translate,
    textCb: TextPanelCallbacks = { onDone() {}, onCancel() {}, onFormat() {} },
    signCb: SignPanelCallbacks = { onSign() {}, onPlacement() {} },
  ) {
    this.body = h('div', { class: 'pdfe-panel-body' });
    this.text = new TextPanel(t, textCb);
    this.sign = new SignPanel(t, signCb);
    this.features = h('div', { class: 'pdfe-features' });
    this.features.hidden = true;
    this.el = h('aside', { class: 'pdfe-panel', attrs: { 'aria-label': t('properties') } }, this.body, this.text.el, this.sign.el, this.features);
    this.setInfo(null);
  }

  /** Show the Document facts (`false`) or the text-tool panel (`true`). */
  showText(on: boolean): void {
    this.showMode(on ? 'text' : 'doc');
  }

  /** Show the Document facts, the text-tool panel, the signing panel or a lazy tool's panel (by tool id). */
  showMode(mode: string): void {
    const feature = this.featurePanels.has(mode);
    this.body.hidden = mode === 'text' || mode === 'sign' || feature;
    this.text.el.hidden = mode !== 'text';
    this.sign.el.hidden = mode !== 'sign';
    this.features.hidden = !feature;
    for (const [id, el] of this.featurePanels) el.hidden = id !== mode;
  }

  /** Register the panel of a lazily loaded tool. */
  mountFeature(id: string, el: HTMLElement): void {
    el.hidden = true;
    this.featurePanels.set(id, el);
    this.features.append(el);
  }

  setInfo(info: DocInfo | null): void {
    const t = this.t;
    const dash = '—';
    const rows = h(
      'dl',
      { class: 'pdfe-facts' },
      ...(
        [
          [t('pageCount'), info ? String(info.pageCount) : dash, 'pagecount'],
          [t('pdfVersion'), info ? `PDF ${info.version}` : dash, 'version'],
          [t('encryption'), info ? (info.encrypted ? t('encYes') : t('encNone')) : dash, 'encryption'],
        ] as const
      ).flatMap(([k, v, id]) => [
        h('dt', { text: k }),
        h('dd', { text: v, attrs: { 'data-testid': `doc-${id}` } }),
      ]),
    );
    const children: HTMLElement[] = [h('h3', { text: t('panelDocument') }), rows];
    if (info) {
      const sum = summariseSignatures(info.signatures, t);
      children.push(
        h(
          'div',
          { class: `pdfe-sig is-${sum.tone}`, attrs: { 'data-testid': 'doc-signatures' } },
          h('span', { class: 'pdfe-sig-title', text: sum.title }),
          sum.detail ? h('span', { class: 'pdfe-sig-detail', text: sum.detail }) : null,
          info.signatures && info.signatures.length > 0
            ? h(
                'ul',
                { class: 'pdfe-sig-list' },
                ...info.signatures.map((s) =>
                  h('li', {
                    attrs: { 'data-testid': 'doc-signature' },
                    text: `${s.signer_name ?? t('sigSignerUnknown')}: ${s.valid ? t('sigIntegrityOk') : t('sigIntegrityFailed')}`,
                  }),
                ),
              )
            : null,
        ),
        h('p', { class: 'pdfe-hint', text: t('docHint') }),
      );
    }
    this.body.replaceChildren(...children);
  }
}
