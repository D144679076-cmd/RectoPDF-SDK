import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vitepress';
import type { DefaultTheme, HeadConfig } from 'vitepress';
import { documentFontsPlugin } from './font-assets';
import {
  COMPANY_URL, DOCS_URL, LICENSE_NAME, PAYMENT_URL, PKG, PRODUCT, PUBLISHER, REPO_URL, SECTIONS, SITE_URL, SRC_EXCLUDE, VI_PAGES, replaceTokens,
} from './recto';
import { en, vi } from './theme/lib/i18n';

const esc = (s: string): string => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sidebarEn: DefaultTheme.SidebarItem[] = SECTIONS.map((s) => ({ text: s.text, items: s.pages.map((p) => ({ text: esc(p.text), link: `/${p.path}` })) }));
const viDone = new Set(VI_PAGES.map((p) => p.path.replace(/^vi\//, '')));
const sidebarVi: DefaultTheme.SidebarItem[] = [
  { text: 'Tiếng Việt', items: VI_PAGES.map((p) => ({ text: esc(p.text), link: `/${p.path}` })) },
  {
    text: 'English only',
    collapsed: true,
    items: SECTIONS.filter((s) => s.text !== 'Project').flatMap((s) => s.pages).filter((p) => !viDone.has(p.path)).map((p) => ({ text: esc(p.text), link: `/${p.path}` })),
  },
];

/** `docs/guide/x.md` -> `/docs/guide/x`, `index.md` -> `/`, `vi/index.md` -> `/vi/`, `docs/index.md` -> `/docs/`. */
function urlPath(rel: string): string {
  const p = rel.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1');
  return '/' + p;
}
const slug = (text: string): string => text.toLowerCase().replace(/[^a-z0-9À-ỹ]+/g, '-').replace(/^-|-$/g, '');
const jsonLd = (o: object): string => JSON.stringify(o).replace(/</g, '\\u003c');

const org = { '@type': 'Organization', name: PUBLISHER, url: COMPANY_URL };
function softwareApp(lang: 'en' | 'vi') {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: PRODUCT,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web browser, Node.js, Linux, macOS, Windows',
    url: lang === 'vi' ? `${SITE_URL}/vi/` : `${SITE_URL}/`,
    description: 'Recto is a PDF SDK written in Rust and compiled to WebAssembly that lets web apps view, search, edit, sign and redact PDFs entirely in the browser.',
    publisher: org,
    offers: [
      { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' },
      { '@type': 'Offer', name: 'Pro', price: '150', priceCurrency: 'USD', priceSpecification: { '@type': 'UnitPriceSpecification', price: '150', priceCurrency: 'USD', unitText: 'developer per year', billingDuration: 'P1Y' } },
    ],
  };
}

export default defineConfig({
  title: PRODUCT,
  titleTemplate: ':title | Recto docs',
  description: 'Recto is a PDF SDK in Rust and WebAssembly: view, search, edit, sign and redact PDFs in the browser without uploading them.',
  base: '/',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  appearance: false,
  srcExclude: SRC_EXCLUDE,
  sitemap: { hostname: SITE_URL },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'manifest', href: '/manifest.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#FAFAF7' }],
    ['link', { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/source-serif-4-latin-600-normal.woff2', crossorigin: '' }],
    ['link', { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/ibm-plex-sans-latin-400-normal.woff2', crossorigin: '' }],
  ],
  locales: {
    root: { label: 'English', lang: 'en-US' },
    vi: {
      label: 'Tiếng Việt',
      lang: 'vi-VN',
      link: '/vi/',
      description: 'Recto là SDK PDF viết bằng Rust và WebAssembly: xem, tìm kiếm, sửa, ký và redact PDF ngay trong trình duyệt, không cần upload.',
      themeConfig: {
        nav: [
          { text: vi.nav.product, link: '/vi/' },
          { text: vi.nav.pricing, link: '/vi/pricing' },
        ],
        sidebar: { '/vi/docs/': sidebarVi },
        outline: { label: 'Trên trang này' },
        docFooter: { prev: 'Trang trước', next: 'Trang sau' },
        lastUpdated: { text: 'Cập nhật lần cuối' },
        returnToTopLabel: 'Lên đầu trang',
        sidebarMenuLabel: 'Menu',
        langMenuLabel: 'Đổi ngôn ngữ',
        search: {
          provider: 'local',
          options: { translations: { button: { buttonText: 'Tìm kiếm', buttonAriaLabel: 'Tìm kiếm' }, modal: { noResultsText: 'Không có kết quả cho', resetButtonTitle: 'Xóa', footer: { selectText: 'chọn', navigateText: 'di chuyển', closeText: 'đóng' } } } },
        },
      },
    },
  },
  themeConfig: {
    siteTitle: false,
    nav: [
      { text: en.nav.product, link: '/' },
      { text: en.nav.pricing, link: '/pricing' },
    ],
    sidebar: { '/docs/': sidebarEn },
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this page' },
    ...(REPO_URL ? { editLink: { pattern: `${REPO_URL}/edit/main/docs/:path`, text: 'Edit this page on GitHub' }, socialLinks: [{ icon: 'github' as const, link: REPO_URL }] } : {}),
    footer: { message: `${PRODUCT} is released under the ${LICENSE_NAME}. Built by <a href="${COMPANY_URL}">${PUBLISHER}</a>.` },
  },
  markdown: { theme: 'github-dark' },
  vite: {
    plugins: [
      documentFontsPlugin(),
      {
        // Replace %%SITE_URL%%-style tokens in the markdown source before VitePress parses it (locale-aware, site-relative).
        name: 'recto-tokens',
        enforce: 'pre',
        transform(code: string, id: string) {
          if (!id.endsWith('.md')) return null;
          const out = replaceTokens(code, false);
          return id.includes('/docs/vi/') || id.includes('/vi/docs/') ? out.replaceAll('(/pricing)', '(/vi/pricing)').replaceAll('(/)', '(/vi/)') : out;
        },
      },
    ],
  },
  transformPageData(pageData, ctx) {
    if (pageData.frontmatter['layout'] === 'product') pageData.frontmatter['titleTemplate'] = false;
    if (pageData.relativePath.startsWith('docs/recipes/')) {
      try {
        const src = readFileSync(join(ctx.siteConfig.srcDir, pageData.relativePath), 'utf8');
        pageData.frontmatter['_steps'] = [...src.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.trim());
      } catch {
        /* leave without steps */
      }
    }
  },
  transformHead({ pageData }) {
    const head: HeadConfig[] = [];
    const rel = pageData.relativePath;
    if (rel === '404.md') return head;
    const isVi = rel.startsWith('vi/');
    const path = urlPath(rel);
    const url = `${SITE_URL}${path}`;
    const title = pageData.frontmatter['layout'] === 'product' ? pageData.title : `${pageData.title} | Recto docs`;
    const description = String(pageData.description || pageData.frontmatter['description'] || '');
    const lang = isVi ? 'vi' : 'en';
    const isHome = rel === 'index.md' || rel === 'vi/index.md';

    head.push(['link', { rel: 'canonical', href: url }]);
    head.push(['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }]);
    head.push(['meta', { property: 'og:site_name', content: PRODUCT }]);
    head.push(['meta', { property: 'og:title', content: title }]);
    head.push(['meta', { property: 'og:description', content: description }]);
    head.push(['meta', { property: 'og:url', content: url }]);
    head.push(['meta', { property: 'og:locale', content: isVi ? 'vi_VN' : 'en_US' }]);
    head.push(['meta', { property: 'og:image', content: `${SITE_URL}/og.png` }]);
    head.push(['meta', { name: 'twitter:card', content: 'summary_large_image' }]);
    head.push(['meta', { name: 'twitter:title', content: title }]);
    head.push(['meta', { name: 'twitter:description', content: description }]);
    head.push(['meta', { name: 'twitter:image', content: `${SITE_URL}/og.png` }]);

    // hreflang for pages that exist in both languages.
    const enRel = isVi ? rel.slice(3) : rel;
    const viRel = `vi/${enRel}`;
    const productPair = ['index.md', 'pricing.md', 'faq.md', 'app.md', 'compare/pdfjs.md', 'docs/index.md'].includes(enRel);
    if (productPair || VI_PAGES.some((p) => `${p.path}.md` === viRel)) {
      const enUrl = `${SITE_URL}${urlPath(enRel)}`;
      head.push(['link', { rel: 'alternate', hreflang: 'en', href: enUrl }]);
      head.push(['link', { rel: 'alternate', hreflang: 'vi', href: `${SITE_URL}${urlPath(viRel)}` }]);
      head.push(['link', { rel: 'alternate', hreflang: 'x-default', href: enUrl }]);
    }

    const s = isVi ? vi : en;
    const faq = {
      '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
      mainEntity: s.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    };
    const crumbs = (items: [string, string][]) => ({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: u })),
    });
    const homeUrl = isVi ? `${SITE_URL}/vi/` : `${SITE_URL}/`;
    const ld: object[] = [];
    const first = pageData.title.replace(/\s*[|:].*$/, '');
    if (isHome) {
      ld.push({ '@context': 'https://schema.org', ...org }, softwareApp(lang), faq);
    } else if (['pricing.md', 'vi/pricing.md'].includes(rel)) {
      ld.push(softwareApp(lang), crumbs([[PRODUCT, homeUrl], [first, url]]));
    } else if (['faq.md', 'vi/faq.md'].includes(rel)) {
      ld.push(faq, crumbs([[PRODUCT, homeUrl], [first, url]]));
    } else if (rel.includes('docs/') || rel === 'docs/index.md') {
      const publisher = org;
      const base = {
        '@context': 'https://schema.org', '@type': 'TechArticle', headline: pageData.title, description, inLanguage: lang, url, mainEntityOfPage: url, publisher, author: publisher,
        about: { '@type': 'SoftwareApplication', name: PRODUCT, url: SITE_URL },
        ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
      };
      ld.push(base);
      const steps = pageData.frontmatter['_steps'] as string[] | undefined;
      if (steps?.length) {
        ld.push({ '@context': 'https://schema.org', '@type': 'HowTo', name: pageData.title, description, inLanguage: lang, url, step: steps.map((x, i) => ({ '@type': 'HowToStep', position: i + 1, name: x, text: x, url: `${url}#${slug(x)}` })) });
      }
      const parts = rel.replace(/\.md$/, '').split('/').filter((p) => p !== 'vi' && p !== 'index');
      const items: [string, string][] = [[PRODUCT, homeUrl], ['Docs', `${SITE_URL}${isVi ? '/vi' : ''}/docs/`]];
      if (parts.length > 1) items.push([pageData.title, url]);
      ld.push(crumbs(items));
    } else {
      ld.push({ '@context': 'https://schema.org', '@type': 'WebPage', name: pageData.title, description, url, inLanguage: lang, isPartOf: { '@type': 'WebSite', name: PRODUCT, url: SITE_URL } }, crumbs([[PRODUCT, homeUrl], [first, url]]));
      if (rel.endsWith('app.md')) ld.push(softwareApp(lang));
    }
    for (const o of ld) head.push(['script', { type: 'application/ld+json' }, jsonLd(o)]);
    return head;
  },
});

export { PKG, PAYMENT_URL, DOCS_URL };
