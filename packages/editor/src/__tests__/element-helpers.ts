import { vi } from 'vitest';
import type { PdfEditorElement } from '../element';

export const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
export const q = <T extends Element = HTMLElement>(el: PdfEditorElement, sel: string): T => el.shadowRoot!.querySelector<T>(sel)!;

/** Create and attach a `<pdf-editor>` with the given attributes. */
export function mount(attrs: Record<string, string> = {}): PdfEditorElement {
  const el = document.createElement('pdf-editor') as PdfEditorElement;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  return el;
}

/** Record CustomEvents of the given names. */
export function events(el: PdfEditorElement, names: string[]): Array<[string, CustomEvent]> {
  const seen: Array<[string, CustomEvent]> = [];
  for (const n of names) el.addEventListener(n, (e) => seen.push([n, e as CustomEvent]));
  return seen;
}

export const resetDom = () => document.body.replaceChildren();
export { vi };
