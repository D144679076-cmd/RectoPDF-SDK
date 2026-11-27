import { clear, h } from '../dom';
import { icon } from '../icons';
import type { Translate } from '../i18n';
import type { EditorState } from '../state';
import type { ToolDef } from '../tools';

export interface ToolbarCallbacks {
  onTool(id: string): void;
  onUndo(): void;
  onRedo(): void;
  /** Enter pressed in the search box. */
  onFind(query: string, backward: boolean): void;
  /** Search text edited (empty string clears). */
  onQueryChange(query: string): void;
  /** "Match accents" checkbox toggled (`true` = exact accents). */
  onMatchAccents(on: boolean): void;
  onOpen(): void;
  onSave(): void;
}

function iconButton(
  t: Translate,
  cls: string,
  iconName: string,
  labelKey: 'undo' | 'redo',
  titleKey: 'undoTitle' | 'redoTitle',
  onClick: () => void,
): HTMLButtonElement {
  return h('button', {
    class: cls,
    html: icon(iconName),
    attrs: { type: 'button', 'aria-label': t(labelKey), title: t(titleKey), disabled: true },
    on: { click: onClick },
  });
}

/** Top bar: file identity, data-driven tool group, undo/redo, search, open, save. */
export class Toolbar {
  readonly el: HTMLElement;
  private nav: HTMLElement;
  private undoBtn: HTMLButtonElement;
  private redoBtn: HTMLButtonElement;
  readonly search: HTMLInputElement;
  private count: HTMLElement;
  private accents: HTMLInputElement;
  private saveBtn: HTMLButtonElement;
  private nameEl: HTMLElement;
  private statusEl: HTMLElement;
  private toolButtons = new Map<string, HTMLButtonElement>();

  constructor(
    private readonly t: Translate,
    private readonly cb: ToolbarCallbacks,
  ) {
    this.nameEl = h('span', { class: 'pdfe-name' });
    this.statusEl = h('span', { class: 'pdfe-status' });
    const brand = h(
      'div',
      { class: 'pdfe-brand' },
      h('div', { class: 'pdfe-logo', html: icon('logo', 16, 2) }),
      h('div', { class: 'pdfe-id' }, this.nameEl, this.statusEl),
    );
    this.nav = h('nav', { class: 'pdfe-tools', attrs: { 'aria-label': t('tools') } });
    this.undoBtn = iconButton(t, 'pdfe-iconbtn', 'undo', 'undo', 'undoTitle', cb.onUndo);
    this.redoBtn = iconButton(t, 'pdfe-iconbtn', 'redo', 'redo', 'redoTitle', cb.onRedo);

    this.search = h('input', {
      attrs: { type: 'search', placeholder: t('searchPlaceholder'), 'aria-label': t('searchLabel'), autocomplete: 'off' },
      on: {
        keydown: (e) => {
          const ke = e as KeyboardEvent;
          if (ke.key === 'Enter') {
            ke.preventDefault();
            cb.onFind(this.search.value, ke.shiftKey);
          }
        },
        input: () => cb.onQueryChange(this.search.value),
      },
    });
    this.count = h('span', { class: 'pdfe-count', attrs: { role: 'status', 'aria-live': 'polite' } });
    const searchBox = h(
      'label',
      { class: 'pdfe-search' },
      h('span', { html: icon('search', 16) }),
      this.search,
      this.count,
    );
    this.accents = h('input', {
      attrs: { type: 'checkbox', checked: true, 'data-testid': 'match-accents' },
      on: { change: () => cb.onMatchAccents(this.accents.checked) },
    });
    const accentsBox = h('label', { class: 'pdfe-accents', attrs: { title: t('matchAccentsTitle') } }, this.accents, h('span', { text: t('matchAccents') }));
    const openBtn = h(
      'button',
      {
        class: 'pdfe-btn pdfe-btn-ghost',
        attrs: { type: 'button', title: t('openTitle'), 'data-action': 'open' },
        on: { click: cb.onOpen },
      },
      h('span', { html: icon('open', 16, 2) }),
      t('open'),
    );
    this.saveBtn = h(
      'button',
      {
        class: 'pdfe-btn pdfe-btn-primary',
        attrs: { type: 'button', title: t('saveTitle'), 'data-action': 'save', disabled: true },
        on: { click: cb.onSave },
      },
      h('span', { html: icon('download', 16, 2) }),
      t('save'),
    );
    this.el = h(
      'div',
      { class: 'pdfe-header', attrs: { role: 'group', 'aria-label': t('toolbarLabel') } },
      brand,
      this.nav,
      h('div', { class: 'pdfe-undoredo' }, this.undoBtn, this.redoBtn),
      h('div', { class: 'pdfe-spacer' }),
      searchBox,
      accentsBox,
      openBtn,
      this.saveBtn,
    );
  }

  /** Rebuild the tool buttons from the enabled tool list. */
  setTools(tools: readonly ToolDef[], active: string): void {
    clear(this.nav);
    this.toolButtons.clear();
    tools.forEach((tool, i) => {
      if (tool.separatorBefore && i > 0) this.nav.append(h('span', { class: 'pdfe-sep', attrs: { 'aria-hidden': 'true' } }));
      const label = this.t(tool.label);
      const btn = h(
        'button',
        {
          class: 'pdfe-tool',
          attrs: {
            type: 'button',
            'data-tool': tool.id,
            'aria-label': label,
            title: this.t(tool.title),
            'aria-pressed': String(tool.id === active),
          },
          html: icon(tool.icon) + (tool.showLabel ? `<span class="pdfe-tool-label"></span>` : ''),
          on: { click: () => this.cb.onTool(tool.id) },
        },
      );
      const lab = btn.querySelector('.pdfe-tool-label');
      if (lab) lab.textContent = label;
      this.toolButtons.set(tool.id, btn);
      this.nav.append(btn);
    });
    this.nav.hidden = tools.length === 0;
  }

  /** Reflect state in the controls. */
  update(s: Readonly<EditorState>): void {
    this.nameEl.textContent = s.fileName || this.t('noFile');
    this.statusEl.textContent = this.statusText(s);
    this.undoBtn.disabled = !s.hasDoc || !s.canUndo;
    this.redoBtn.disabled = !s.hasDoc || !s.canRedo;
    this.saveBtn.disabled = !s.hasDoc;
    this.accents.checked = s.matchAccents;
    for (const [id, btn] of this.toolButtons) btn.setAttribute('aria-pressed', String(id === s.tool));
    if (s.searchFailed) this.count.textContent = this.t('searchUnavailable');
    else if (!s.query) this.count.textContent = '';
    else if (s.matchCount === 0) this.count.textContent = this.t('noResults');
    else this.count.textContent = this.t('matchCount', { i: s.matchIndex + 1, n: s.matchCount });
  }

  focusSearch(): void {
    this.search.focus();
    this.search.select();
  }

  private statusText(s: Readonly<EditorState>): string {
    if (s.loading) return this.t('statusLoading');
    if (!s.hasDoc) return this.t('statusEmpty');
    if (s.dirty) return this.t('statusUnsaved');
    if (s.savedAt) {
      const time = new Date(s.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return this.t('statusSaved', { time });
    }
    return this.t('statusReady');
  }
}
