/** Optional per-key overrides supplied by the host (`element.strings`). */
export type StringOverrides = Readonly<Record<string, string | undefined>>;

/**
 * Translator for the lazily loaded tool modules. Each module owns an English and a Vietnamese
 * table (keeps them out of the main bundle); lookup order is overrides, language, English.
 */
export function auxTranslator<K extends string>(
  en: Readonly<Record<K, string>>,
  vi: Readonly<Record<K, string>>,
  lang: string | null | undefined,
  overrides: StringOverrides = {},
): (key: K, vars?: Record<string, string | number>) => string {
  const base = (lang ?? 'en').toLowerCase().split('-')[0] ?? 'en';
  const table = base === 'vi' ? vi : en;
  return (key, vars) => {
    let s: string = overrides[key] ?? table[key] ?? en[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
}
