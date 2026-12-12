import { describe, expect, it } from 'vitest';
import { isValidDomainPattern, validateDomainList } from '../src/domains';

const label63 = 'a'.repeat(63);

describe('isValidDomainPattern (same grammar as the engine)', () => {
  it.each([
    'example.com',
    'app.example.com',
    '*.example.com',
    'localhost',
    '*.localhost',
    '127.0.0.1',
    'xn--bcher-kva.example',
    'a-b.c-d.example',
    '1.2.3.4',
    'a',
    `${label63}.com`,
  ])('accepts %s', (d) => expect(isValidDomainPattern(d)).toBe(true));

  it.each([
    ['empty', ''],
    ['uppercase', 'Example.com'],
    ['bare star', '*'],
    ['star dot only', '*.'],
    ['double wildcard', '*.*.example.com'],
    ['inner wildcard', 'ex*.example.com'],
    ['empty label', 'a..example.com'],
    ['leading dot', '.example.com'],
    ['trailing dot', 'example.com.'],
    ['leading hyphen', '-a.example.com'],
    ['trailing hyphen', 'a-.example.com'],
    ['space', 'a b.example.com'],
    ['underscore', 'a_b.example.com'],
    ['scheme', 'https://example.com'],
    ['path', 'example.com/x'],
    ['port', 'example.com:8080'],
    ['non-ascii', 'bücher.example'],
    ['label of 64', `${'a'.repeat(64)}.com`],
    ['longer than 253', `${'a.'.repeat(127)}com`],
  ])('rejects %s', (_name, d) => expect(isValidDomainPattern(d)).toBe(false));
});

describe('validateDomainList', () => {
  it('accepts a list within bounds and returns a copy', () => {
    const input = ['a.example', '*.b.example'];
    const r = validateDomainList(input, 1, 3);
    expect(r).toEqual({ ok: true, domains: input });
    if (r.ok) expect(r.domains).not.toBe(input);
  });

  it('rejects non-arrays, wrong counts, non-strings, bad patterns and duplicates', () => {
    expect(validateDomainList('a.example', 1, 3)).toMatchObject({ ok: false, error: 'not_array' });
    expect(validateDomainList(undefined, 1, 3)).toMatchObject({ ok: false, error: 'not_array' });
    expect(validateDomainList([], 1, 3)).toMatchObject({ ok: false, error: 'count' });
    expect(validateDomainList(['a.example', 'b.example', 'c.example', 'd.example'], 1, 3)).toMatchObject({ ok: false, error: 'count' });
    expect(validateDomainList([1], 1, 3)).toMatchObject({ ok: false, error: 'not_string' });
    expect(validateDomainList(['Bad.Example'], 1, 3)).toMatchObject({ ok: false, error: 'invalid_pattern', detail: 'Bad.Example' });
    expect(validateDomainList(['a.example', 'a.example'], 1, 3)).toMatchObject({ ok: false, error: 'duplicate', detail: 'a.example' });
  });
});
