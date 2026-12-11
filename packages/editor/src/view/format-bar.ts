import type { EditStyle } from '@rectopdf/sdk';
import { h } from '../dom';
import { icon, registerIcon } from '../icons';
import type { Translate } from '../i18n';
import { MAX_SIZE, MIN_SIZE, rgbToHex } from '../text/format';
import type { Align, FormatCmd } from '../text/format';

registerIcon('alignLeft', '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>');
registerIcon('alignCenter', '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>');
registerIcon('alignRight', '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>');

const ALIGNS: ReadonlyArray<{ align: Align; icon: string; label: 'alignLeft' | 'alignCenter' | 'alignRight' }> = [
  { align: 'left', icon: 'alignLeft', label: 'alignLeft' },
  { align: 'center', icon: 'alignCenter', label: 'alignCenter' },
  { align: 'right', icon: 'alignRight', label: 'alignRight' },
];

const TOGGLES = [
  { id: 'bold', glyph: 'B', label: 'fmtBold', key: 'B' },
  { id: 'italic', glyph: 'I', label: 'fmtItalic', key: 'I' },
  { id: 'underline', glyph: 'U', label: 'fmtUnderline', key: 'U' },
  { id: 'strike', glyph: 'S', label: 'fmtStrike', key: '' },
] as const;

/**
 * Formatting controls for the text being edited: font family, size, colour,
 * bold/italic/underline/strike and alignment. Pure view: every change is reported
 * through `onFormat`; the engine state is mirrored back with {@link setStyle}.
 */
export class FormatBar {
  readonly el: HTMLElement;
  private toggles = new Map<string, HTMLButtonElement>();
  private aligns = new Map<Align, HTMLButtonElement>();
  private font: HTMLSelectElement;
  private size: HTMLInputElement;
  private color: HTMLInputElement;
  private originalOpt: HTMLOptionElement;

  constructor(
    private readonly t: Translate,
    fonts: readonly string[],
    private readonly onFormat: (cmd: FormatCmd) => void,
  ) {
    this.originalOpt = h('option', { text: t('fmtFontOriginal'), attrs: { value: '' } });
    this.font = h(
      'select',
      {
        class: 'pdfe-fmt-select',
        attrs: { 'aria-label': t('fmtFont'), 'data-testid': 'fmt-font' },
        on: { change: () => this.onFormat({ type: 'font', family: this.font.value }) },
      },
      this.originalOpt,
      ...fonts.map((f) => h('option', { text: f, attrs: { value: f } })),
    );
    this.size = h('input', {
      class: 'pdfe-fmt-size',
      attrs: { type: 'number', min: MIN_SIZE, max: MAX_SIZE, step: 0.5, 'aria-label': t('fmtSize'), 'data-testid': 'fmt-size' },
      on: {
        change: () => this.onFormat({ type: 'size', size: this.size.valueAsNumber }),
        keydown: (e) => {
          // Enter applies the size, it must not reach the text editor / commit the block.
          if ((e as KeyboardEvent).key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            this.onFormat({ type: 'size', size: this.size.valueAsNumber });
          }
        },
      },
    });
    this.color = h('input', {
      class: 'pdfe-fmt-color',
      attrs: { type: 'color', value: '#000000', 'aria-label': t('fmtColor'), 'data-testid': 'fmt-color' },
      on: { change: () => this.onFormat({ type: 'color', hex: this.color.value }) },
    });
    const toggleGroup = h('div', { class: 'pdfe-fmt-group', attrs: { role: 'group', 'aria-label': t('fmtStyle') } });
    for (const d of TOGGLES) {
      const label = t(d.label);
      const btn = h('button', {
        class: `pdfe-fmt-btn pdfe-fmt-${d.id}`,
        text: d.glyph,
        attrs: {
          type: 'button',
          'aria-pressed': 'false',
          'aria-label': label,
          title: d.key ? `${label} (Ctrl+${d.key})` : label,
          'data-fmt': d.id,
        },
        on: { click: () => this.onFormat({ type: d.id }) },
      });
      this.toggles.set(d.id, btn);
      toggleGroup.append(btn);
    }
    const alignGroup = h('div', { class: 'pdfe-fmt-group', attrs: { role: 'group', 'aria-label': t('fmtAlign') } });
    for (const d of ALIGNS) {
      const label = t(d.label);
      const btn = h('button', {
        class: 'pdfe-fmt-btn',
        html: icon(d.icon, 16),
        attrs: { type: 'button', 'aria-pressed': 'false', 'aria-label': label, title: label, 'data-align': d.align },
        on: { click: () => this.onFormat({ type: 'align', align: d.align }) },
      });
      this.aligns.set(d.align, btn);
      alignGroup.append(btn);
    }
    this.el = h(
      'div',
      { class: 'pdfe-fmt', attrs: { role: 'group', 'aria-label': t('textFormat'), 'data-testid': 'format-bar' } },
      this.font,
      h('div', { class: 'pdfe-fmt-row' }, this.size, this.color),
      h('div', { class: 'pdfe-fmt-row' }, toggleGroup, alignGroup),
    );
    this.setStyle(null);
  }

  /** Replace the font list (families the engine can render); keeps the "original font" entry first. */
  setFonts(fonts: readonly string[]): void {
    const keep = this.font.value;
    this.font.replaceChildren(this.originalOpt, ...fonts.map((f) => h('option', { text: f, attrs: { value: f } })));
    this.font.value = keep;
  }

  /**
   * Mirror the engine's active style; `null` = no block open (controls disabled).
   * `originalFamily` names the block's own font (`Arial`), shown as "Arial
   * (original)" so it is not confused with the bundled `Arial` substitute the
   * list also offers; empty keeps the generic "Original font" label.
   */
  setStyle(style: EditStyle | null, originalFamily = ''): void {
    const all = this.el.querySelectorAll<HTMLElement>('button, select, input');
    for (const c of all) (c as HTMLButtonElement).disabled = style === null;
    const family = style ? originalFamily.trim() : '';
    this.originalOpt.textContent = family ? this.t('fmtFontOriginalNamed', { name: family }) : this.t('fmtFontOriginal');
    if (!style) return;
    for (const d of TOGGLES) this.toggles.get(d.id)?.setAttribute('aria-pressed', String(style[d.id] === true));
    for (const [a, btn] of this.aligns) btn.setAttribute('aria-pressed', String(style.align === a));
    this.font.value = style.font ?? '';
    if (this.font.value !== (style.font ?? '')) this.font.value = '';
    this.size.value = style.size === null ? '' : String(Math.round(style.size * 10) / 10);
    this.color.value = rgbToHex(style.color);
  }
}
