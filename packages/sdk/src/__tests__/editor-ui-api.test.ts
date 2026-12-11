import { describe, it, expect, vi } from 'vitest';
import { PdfEditor } from '../editor';
import type { WasmEditor } from '@rectopdf/sdk/wasm';

function fake(extra: Record<string, unknown>): PdfEditor {
  return new PdfEditor(extra as unknown as WasmEditor);
}

describe('PdfEditor annotation and form wrappers', () => {
  it('addMarkup passes kind, coordinates, colour, opacity and contents', () => {
    const annot_add = vi.fn(() => 7);
    const id = fake({ annot_add }).addMarkup(2, 'note', [10, 20], { color: [1, 0, 0], opacity: 0.5, contents: 'hi' });
    expect(id).toBe(7);
    const a = annot_add.mock.calls[0] as unknown as unknown[];
    expect(a[0]).toBe(2);
    expect(a[1]).toBe('note');
    expect([...(a[2] as Float64Array)]).toEqual([10, 20]);
    expect(a.slice(3)).toEqual([1, 0, 0, 0.5, 2, 'hi']);
  });

  it('listMarkup parses the engine JSON', () => {
    const rows = [{ id: 4, subtype: 'Highlight', rect: [0, 0, 1, 1], color: [1, 1, 0], opacity: 1, contents: '', width: 1 }];
    expect(fake({ annot_list: () => JSON.stringify(rows) }).listMarkup(0)).toEqual(rows);
  });

  it('updateMarkup sends sentinels for unchanged properties', () => {
    const annot_update = vi.fn();
    fake({ annot_update }).updateMarkup(9, { translate: [3, 4] });
    const a = annot_update.mock.calls[0] as unknown as unknown[];
    expect(a[0]).toBe(9);
    expect((a[1] as Float64Array).length).toBe(0);
    expect(a[2]).toBe(-1);
    expect(a[3]).toBeUndefined();
    expect([...(a[4] as Float64Array)]).toEqual([3, 4]);
    expect((a[5] as Float64Array).length).toBe(0);
  });

  it('textEditEnter exposes the display font, falling back to the raw name', () => {
    const raw = [
      { id: 0, text: 'a', x: 1, y: 2, width: 3, font_size: 12, font_name: 'ABCDEF+ArialMT', display_font: 'Arial', font_key: 'F1', frame_ids: [0] },
      { id: 1, text: 'b', x: 1, y: 2, width: 3, font_size: 12, font_name: 'Helvetica', font_key: 'F2', frame_ids: [1] },
    ];
    const [a, b] = fake({ text_edit_enter: () => JSON.stringify(raw) }).textEditEnter(0);
    expect([a!.fontName, a!.displayFont, a!.fontKey]).toEqual(['ABCDEF+ArialMT', 'Arial', 'F1']);
    expect(b!.displayFont).toBe('Helvetica');
  });

  it('listFormFields maps snake_case to camelCase', () => {
    const raw = [{ id: 5, name: 'a', full_name: 'g.a', field_type: 'Text', value: 'v', checked: false, readonly: false, required: true, multiline: false, max_len: 4, page: 1, rect: [1, 2, 3, 4], options: [], kids: [] }];
    const [f] = fake({ form_list: () => JSON.stringify(raw) }).listFormFields();
    expect(f).toMatchObject({ id: 5, fullName: 'g.a', fieldType: 'Text', maxLen: 4, page: 1, required: true });
  });

  it('engine errors surface as PdfEditError', () => {
    const ed = fake({ annot_delete: () => { throw new Error('nope'); }, form_set: () => { throw new Error('ro'); } });
    expect(() => ed.deleteMarkup(0, 1)).toThrow('nope');
    expect(() => ed.setFormValue(1, 'x')).toThrow('ro');
  });
});
