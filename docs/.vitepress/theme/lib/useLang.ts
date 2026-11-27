import { computed } from 'vue';
import { useData } from 'vitepress';
import { strings, type Lang } from './i18n';
import { VI_PAGES } from '../../recto';

/** Language of the current page (from the locale), its strings, and path helpers. */
export function useLang() {
  const { lang, page } = useData();
  const code = computed<Lang>(() => (lang.value.startsWith('vi') ? 'vi' : 'en'));
  const t = computed(() => strings(code.value));
  /** Prefix a site path with /vi for Vietnamese pages. */
  const l = (p: string): string => (code.value === 'vi' ? (p === '/' ? '/vi/' : `/vi${p}`) : p);
  /** URL of the same page in the other language (falls back to that language's home). */
  const alt = computed(() => {
    const rel = page.value.relativePath.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1');
    const toUrl = (r: string): string => '/' + r.replace(/\/$/, '') + (r.endsWith('/') || r === '' ? '/' : '');
    if (code.value === 'vi') {
      const en = rel.replace(/^vi\/?/, '');
      return en === '' ? '/' : toUrl(en);
    }
    const vi = `vi/${rel}`;
    const exists = rel === '' || ['pricing', 'faq', 'app', 'docs/'].includes(rel) || VI_PAGES.some((p) => p.path === vi);
    if (!exists) return '/vi/';
    return rel === '' ? '/vi/' : toUrl(vi);
  });
  return { code, t, l, alt };
}
