import { describe, expect, it } from 'vitest';
import { SUPPORTED_LANGS, createTranslator } from '../i18n';

describe('i18n', () => {
  it('defaults to English', () => {
    expect(createTranslator(undefined)('save')).toBe('Save PDF');
    expect(createTranslator(null)('open')).toBe('Open');
  });
  it('translates Vietnamese', () => {
    expect(createTranslator('vi')('save')).toBe('Lưu PDF');
  });
  it('ignores region suffix and case', () => {
    expect(createTranslator('VI-vn')('save')).toBe('Lưu PDF');
  });
  it('falls back to English for unknown languages', () => {
    expect(createTranslator('fr')('save')).toBe('Save PDF');
  });
  it('falls back to English for keys missing in a language bundle', () => {
    expect(createTranslator('vi')('matchCount', { i: 1, n: 3 })).toBe('1 / 3');
  });
  it('overrides win over the language table', () => {
    expect(createTranslator('vi', { save: 'Ghi' })('save')).toBe('Ghi');
    expect(createTranslator('en', { save: 'Store' })('open')).toBe('Open');
  });
  it('substitutes placeholders (all occurrences)', () => {
    expect(createTranslator('en')('pageOf', { n: 2, total: 9 })).toBe('Page 2 / 9');
    expect(createTranslator('en', { pageN: '{n}-{n}' })('pageN', { n: 4 })).toBe('4-4');
  });
  it('lists bundled languages', () => {
    expect(SUPPORTED_LANGS).toEqual(expect.arrayContaining(['en', 'vi']));
  });
});
