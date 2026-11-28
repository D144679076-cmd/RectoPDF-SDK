import type { FormFieldInfo } from '@rectopdf/sdk';
import type { FormsKey } from './strings';

export type WidgetKind = 'text' | 'multiline' | 'checkbox' | 'radio' | 'combo' | 'list' | 'signature' | 'unsupported';

/** How a field is edited on the page. */
export function widgetKind(f: FormFieldInfo): WidgetKind {
  switch (f.fieldType) {
    case 'Text': return f.multiline ? 'multiline' : 'text';
    case 'Checkbox': return 'checkbox';
    case 'Radio': return f.kids.length ? 'radio' : 'unsupported';
    case 'Combo': return 'combo';
    case 'List': return 'list';
    case 'Signature': return 'signature';
    default: return 'unsupported';
  }
}

export function typeKey(f: FormFieldInfo): FormsKey {
  switch (widgetKind(f)) {
    case 'text': case 'multiline': return 'typeText';
    case 'checkbox': return 'typeCheckbox';
    case 'radio': return 'typeRadio';
    case 'combo': return 'typeCombo';
    case 'list': return 'typeList';
    case 'signature': return 'typeSignature';
    default: return 'typeOther';
  }
}

type Rect = [number, number, number, number];

/** Representative rectangle of a field (a radio group uses its first button). */
export function fieldRect(f: FormFieldInfo): Rect {
  return f.kids[0]?.rect ?? f.rect;
}

/**
 * Tab / reading order: page by page, rows top to bottom, then left to right inside a row.
 * Rows are fields whose tops are within `tolerance` points of the row's first field.
 */
export function orderFields(fields: readonly FormFieldInfo[], tolerance = 5): FormFieldInfo[] {
  const out: FormFieldInfo[] = [];
  const pages = [...new Set(fields.map((f) => f.page))].sort((a, b) => a - b);
  for (const page of pages) {
    const onPage = fields.filter((f) => f.page === page).sort((a, b) => fieldRect(b)[3] - fieldRect(a)[3]);
    let row: FormFieldInfo[] = [];
    let rowTop = Infinity;
    const flush = (): void => {
      out.push(...row.sort((a, b) => fieldRect(a)[0] - fieldRect(b)[0]));
      row = [];
    };
    for (const f of onPage) {
      const top = fieldRect(f)[3];
      if (row.length && rowTop - top > tolerance) flush();
      if (!row.length) rowTop = top;
      row.push(f);
    }
    flush();
  }
  return out;
}

/** Text shown in the field list for a field. */
export function displayName(f: FormFieldInfo): string {
  return f.fullName || f.name || `#${f.id}`;
}
