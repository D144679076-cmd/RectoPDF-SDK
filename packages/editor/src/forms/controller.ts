import type { FormFieldInfo } from '@rectopdf/sdk';
import { h } from '../dom';
import { auxTranslator } from '../aux-i18n';
import type { Feature, FeatureHost } from '../features';
import { pdfRectToPageCss } from '../geometry';
import { displayName, fieldRect, orderFields, typeKey, widgetKind } from './model';
import { EN, VI } from './strings';
import type { FormsKey } from './strings';

type T = (k: FormsKey, v?: Record<string, string | number>) => string;

/** The Forms tool: HTML widgets over the page for the PDF's AcroForm fields. */
export class FormsController implements Feature {
  readonly panel: HTMLElement;
  private readonly t: T;
  private fields: FormFieldInfo[] = [];
  private layers = new Map<number, HTMLElement>();
  private active = false;
  private upsell: HTMLElement;
  private body: HTMLElement;
  private listTitle: HTMLElement;
  private list: HTMLElement;
  private empty: HTMLElement;
  private msg: HTMLElement;
  private marks: HTMLInputElement;
  private controls = new Map<number, HTMLElement[]>();

  constructor(private readonly host: FeatureHost) {
    const t = (this.t = auxTranslator(EN, VI, host.lang, host.overrides));
    this.upsell = h('p', { class: 'pdfe-upsell', text: t('upsell'), attrs: { 'data-testid': 'forms-upsell' } });
    this.marks = h('input', { attrs: { type: 'checkbox', checked: true, 'data-testid': 'forms-highlight' }, on: { change: () => this.applyHighlight() } });
    this.listTitle = h('h4');
    this.list = h('ol', { class: 'pdfe-an-list', attrs: { 'aria-label': t('listLabel'), 'data-testid': 'forms-list' } });
    this.empty = h('p', { class: 'pdfe-hint', text: t('none'), attrs: { 'data-testid': 'forms-none' } });
    this.msg = h('p', { class: 'pdfe-hint', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'forms-msg' } });
    this.body = h('div', { class: 'pdfe-an-body' }, h('p', { class: 'pdfe-hint', text: t('intro') }), h('label', { class: 'pdfe-fm-toggle' }, this.marks, t('highlight')), this.empty, this.listTitle, this.list, this.msg);
    this.panel = h('div', { class: 'pdfe-annot pdfe-forms', attrs: { 'data-testid': 'forms-panel' } }, h('h3', { text: t('title') }), this.upsell, this.body);
    this.render();
  }

  private get allowed(): boolean {
    return this.host.tier() !== 'Free';
  }

  // ── Feature ───────────────────────────────────────────────────────────

  setActive(on: boolean): void {
    this.active = on;
    this.reload();
    this.render();
  }

  documentChanged(): void {
    this.reload();
    this.render();
  }

  scaleChanged(): void {
    this.render();
  }

  historyChanged(): void {
    this.reload();
    this.render();
  }

  history(): boolean {
    return false;
  }

  /** Commit values typed into a field that has not fired `change` yet (e.g. Ctrl+S while focused). */
  flush(): void {
    for (const f of this.fields) this.commitFromControls(f);
  }

  dispose(): void {
    for (const l of this.layers.values()) l.remove();
    this.layers.clear();
  }

  // ── Data ──────────────────────────────────────────────────────────────

  private reload(): void {
    const s = this.host.session();
    try {
      this.fields = s && this.allowed ? orderFields(s.editor.listFormFields()) : [];
    } catch {
      this.fields = [];
    }
  }

  private set(f: FormFieldInfo, value: string, id = f.id): void {
    const s = this.host.session();
    if (!s) return;
    try {
      s.editor.setFormValue(id, value);
    } catch (e) {
      const msg = this.t('failed', { msg: e instanceof Error ? e.message : String(e) });
      this.msg.textContent = msg;
      this.host.announce(msg);
      this.host.onError(e);
      this.reload();
      this.render();
      return;
    }
    if (f.fieldType === 'Radio') f.value = value;
    else if (f.fieldType === 'Checkbox') f.checked = value === 'true';
    else f.value = value;
    this.host.touched();
  }

  private current(f: FormFieldInfo): string | null {
    const els = this.controls.get(f.id);
    const el = els?.[0];
    if (!el) return null;
    if (el instanceof HTMLInputElement && el.type === 'checkbox') return String(el.checked);
    if (f.fieldType === 'Radio') return els!.find((e) => (e as HTMLInputElement).checked)?.dataset['state'] ?? null;
    return (el as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
  }

  private commitFromControls(f: FormFieldInfo): void {
    const v = this.current(f);
    if (v === null) return;
    if (f.fieldType === 'Checkbox' ? v !== String(f.checked) : f.fieldType === 'Radio' ? v !== f.value && v !== '' : v !== f.value) this.set(f, v);
  }

  // ── Rendering ─────────────────────────────────────────────────────────

  private render(): void {
    this.upsell.hidden = this.allowed;
    this.body.hidden = !this.allowed;
    for (const l of this.layers.values()) l.remove();
    this.layers.clear();
    this.controls.clear();
    this.listTitle.textContent = this.t('listTitle', { n: this.fields.length });
    this.listTitle.hidden = this.list.hidden = !this.fields.length;
    this.empty.hidden = this.fields.length > 0 || !this.host.session();
    this.list.replaceChildren(...this.fields.map((f, i) => this.listItem(f, i)));
    const s = this.host.session();
    if (!this.active || !s || !this.allowed) return;
    const scale = this.host.viewport.scale;
    for (const f of this.fields) {
      const dims = s.sizes[f.page];
      const pageEl = this.host.viewport.pageEl(f.page);
      if (!dims || !pageEl) continue;
      let layer = this.layers.get(f.page);
      if (!layer) {
        layer = h('div', { class: 'pdfe-fm-layer', attrs: { 'data-testid': 'forms-layer' } });
        pageEl.append(layer);
        this.layers.set(f.page, layer);
      }
      const kind = widgetKind(f);
      const place = (el: HTMLElement, rect: [number, number, number, number]): void => {
        const r = pdfRectToPageCss(rect, dims, scale);
        Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, fontSize: `${Math.max(8, Math.min(r.height * 0.7, 16 * scale))}px` });
        layer!.append(el);
      };
      const label = displayName(f);
      const base = { 'aria-label': label, 'data-field-id': f.id, 'data-testid': 'form-widget', title: label };
      if (kind === 'text' || kind === 'multiline') {
        const el = kind === 'text'
          ? h('input', { class: 'pdfe-fm', attrs: { ...base, type: 'text', autocomplete: 'off', maxlength: f.maxLen ?? undefined, disabled: f.readonly, 'aria-required': f.required || undefined } })
          : h('textarea', { class: 'pdfe-fm', attrs: { ...base, disabled: f.readonly, maxlength: f.maxLen ?? undefined, 'aria-required': f.required || undefined } });
        el.value = f.value;
        el.addEventListener('change', () => this.set(f, el.value));
        el.addEventListener('keydown', (e) => e.stopPropagation());
        place(el, f.rect);
        this.controls.set(f.id, [el]);
      } else if (kind === 'checkbox') {
        const el = h('input', { class: 'pdfe-fm pdfe-fm-check', attrs: { ...base, type: 'checkbox', disabled: f.readonly } });
        el.checked = f.checked;
        el.addEventListener('change', () => this.set(f, String(el.checked)));
        place(el, f.rect);
        this.controls.set(f.id, [el]);
      } else if (kind === 'radio') {
        const els: HTMLElement[] = [];
        for (const k of f.kids) {
          const el = h('input', { class: 'pdfe-fm pdfe-fm-check', attrs: { ...base, type: 'radio', name: `pdfe-radio-${f.id}`, disabled: f.readonly, 'data-state': k.state, 'aria-label': `${label} ${k.state}` } });
          el.checked = f.value === k.state;
          el.addEventListener('change', () => el.checked && this.set(f, k.state));
          place(el, k.rect);
          els.push(el);
        }
        this.controls.set(f.id, els);
      } else if (kind === 'combo' || kind === 'list') {
        const el = h('select', { class: 'pdfe-fm', attrs: { ...base, disabled: f.readonly, size: kind === 'list' ? Math.min(4, Math.max(2, f.options.length)) : undefined } });
        if (kind === 'combo') el.append(h('option', { text: this.t('choose'), attrs: { value: '' } }));
        for (const o of f.options) el.append(h('option', { text: o, attrs: { value: o } }));
        el.value = f.value;
        el.addEventListener('change', () => this.set(f, el.value));
        el.addEventListener('keydown', (e) => e.stopPropagation());
        place(el, f.rect);
        this.controls.set(f.id, [el]);
      } else if (kind === 'signature') {
        const el = h('div', {
          class: 'pdfe-fm pdfe-fm-sig',
          text: this.t('signPlaceholder'),
          attrs: { role: 'button', tabindex: 0, 'aria-label': this.t('signLabel', { name: label, n: f.page + 1 }), 'data-testid': 'form-signature' },
          on: {
            click: () => this.host.setTool('sign'),
            keydown: (e) => {
              const k = (e as KeyboardEvent).key;
              if (k === 'Enter' || k === ' ') this.host.setTool('sign');
            },
          },
        });
        place(el, f.rect);
      }
    }
    this.applyHighlight();
  }

  private applyHighlight(): void {
    for (const l of this.layers.values()) l.toggleAttribute('data-highlight', this.marks.checked);
  }

  private listItem(f: FormFieldInfo, i: number): HTMLElement {
    const t = this.t;
    const flags = [f.required ? t('required') : '', f.readonly ? t('readonly') : ''].filter(Boolean).join(', ');
    return h('li', {}, h('button', {
      class: 'pdfe-an-item',
      attrs: { type: 'button', 'data-testid': 'forms-item', 'data-field-index': i },
      on: { click: () => this.focusField(f) },
    },
    h('span', { class: 'pdfe-an-item-head', text: displayName(f) }),
    h('span', { class: 'pdfe-an-item-text', text: `${t(typeKey(f))} · ${t('itemPage', { n: f.page + 1 })}${flags ? ` · ${flags}` : ''}` })));
  }

  private focusField(f: FormFieldInfo): void {
    this.host.viewport.scrollToRect(f.page, fieldRect(f));
    (this.controls.get(f.id)?.[0] ?? this.layers.get(f.page)?.querySelector<HTMLElement>(`[data-field-id="${f.id}"]`))?.focus();
  }
}
