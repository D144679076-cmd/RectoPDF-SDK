import { h } from '../dom';
import type { Translate } from '../i18n';

export type SignPlacement = 'visible' | 'invisible';

export interface SignPanelCallbacks {
  onSign(): void;
  onPlacement(mode: SignPlacement): void;
}

/** Which body the panel shows, as decided from what the engine reports. */
export type SignAvailability = 'ok' | 'upsell' | 'unsupported';

/** Right-panel content of the Sign tool: key/certificate pickers, reason, location, placement. */
export class SignPanel {
  readonly el: HTMLElement;
  private form: HTMLElement;
  private upsell: HTMLElement;
  private unsupported: HTMLElement;
  readonly key: HTMLInputElement;
  readonly cert: HTMLInputElement;
  readonly reason: HTMLInputElement;
  readonly location: HTMLInputElement;
  private visible: HTMLInputElement;
  private invisible: HTMLInputElement;
  private hint: HTMLElement;
  private msg: HTMLElement;
  private btn: HTMLButtonElement;
  private hasRect = false;
  private working = false;

  constructor(private readonly t: Translate, cb: SignPanelCallbacks) {
    const refresh = (): void => this.updateEnabled();
    this.key = h('input', { attrs: { type: 'file', 'data-testid': 'sign-key' }, on: { change: refresh } });
    this.cert = h('input', { attrs: { type: 'file', 'data-testid': 'sign-cert' }, on: { change: refresh } });
    this.reason = h('input', { attrs: { type: 'text', autocomplete: 'off', 'data-testid': 'sign-reason' } });
    this.location = h('input', { attrs: { type: 'text', autocomplete: 'off', 'data-testid': 'sign-location' } });
    const radio = (value: SignPlacement, label: string, checked: boolean): HTMLInputElement =>
      h('input', {
        attrs: { type: 'radio', name: 'pdfe-sign-placement', value, checked },
        on: {
          change: () => {
            cb.onPlacement(value);
            this.updateEnabled();
          },
        },
      });
    this.visible = radio('visible', t('signVisible'), true);
    this.invisible = radio('invisible', t('signInvisible'), false);
    this.hint = h('p', { class: 'pdfe-sign-hint', text: t('signDrawHint'), attrs: { 'data-testid': 'sign-hint' } });
    this.msg = h('p', { class: 'pdfe-sign-msg', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'sign-status' } });
    this.btn = h('button', { class: 'pdfe-btn pdfe-btn-primary', text: t('signButton'), attrs: { type: 'button', 'data-testid': 'sign-button', disabled: true }, on: { click: () => cb.onSign() } });
    this.form = h(
      'div',
      { class: 'pdfe-sign-form' },
      h('p', { text: t('signPrivacy'), attrs: { 'data-testid': 'sign-privacy' } }),
      h('label', { class: 'pdfe-field' }, t('signKey'), this.key),
      h('label', { class: 'pdfe-field' }, t('signCert'), this.cert),
      h('label', { class: 'pdfe-field' }, t('signReason'), this.reason),
      h('label', { class: 'pdfe-field' }, t('signLocation'), this.location),
      h(
        'fieldset',
        {},
        h('legend', { text: t('signPlacement') }),
        h('label', {}, this.visible, t('signVisible')),
        h('label', {}, this.invisible, t('signInvisible')),
        this.hint,
      ),
      this.btn,
    );
    this.upsell = h('p', { class: 'pdfe-upsell', text: t('signUpsell'), attrs: { 'data-testid': 'sign-upsell' } });
    this.unsupported = h('p', { class: 'pdfe-upsell', text: t('signUnavailable'), attrs: { 'data-testid': 'sign-unsupported' } });
    this.el = h('div', { class: 'pdfe-sign', attrs: { 'data-testid': 'sign-panel' } }, h('h3', { text: t('signTitle') }), this.form, this.upsell, this.unsupported, this.msg);
    this.el.hidden = true;
    this.setAvailability('ok');
  }

  /** Show the form, the Enterprise upsell, or the "engine cannot sign" notice. */
  setAvailability(a: SignAvailability): void {
    this.form.hidden = a !== 'ok';
    this.upsell.hidden = a !== 'upsell';
    this.unsupported.hidden = a !== 'unsupported';
  }

  get placement(): SignPlacement {
    return this.invisible.checked ? 'invisible' : 'visible';
  }

  /** Describe the drawn rectangle (or `null` to ask for one). */
  setRect(info: { page: number; w: number; h: number } | null): void {
    this.hasRect = !!info;
    this.hint.textContent = info
      ? this.t('signRectSet', { page: info.page, w: Math.round(info.w), h: Math.round(info.h) })
      : this.t('signDrawHint');
    this.hint.hidden = this.placement === 'invisible';
    this.updateEnabled();
  }

  setBusy(on: boolean): void {
    this.working = on;
    this.updateEnabled();
  }

  setMessage(text: string, tone: 'ok' | 'bad' | ''): void {
    this.msg.textContent = text;
    this.msg.className = `pdfe-sign-msg${tone ? ` is-${tone}` : ''}`;
    this.msg.setAttribute('role', tone === 'bad' ? 'alert' : 'status');
  }

  /** Drop references to the chosen key and certificate (the inputs are emptied). */
  clearSecrets(): void {
    this.key.value = '';
    this.cert.value = '';
    this.updateEnabled();
  }

  private updateEnabled(): void {
    const files = !!this.key.files?.length && !!this.cert.files?.length;
    const placed = this.placement === 'invisible' || this.hasRect;
    this.btn.disabled = this.working || !files || !placed;
    this.hint.hidden = this.placement === 'invisible';
  }
}
