import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vitepress';
import type { HeadConfig, DefaultTheme } from 'vitepress';
import {
  DOCS_BASE, DOCS_URL, HUB_URL, LICENSE_NAME, PKG, PRICING_URL, PRODUCT, PUBLISHER, REPO_URL, SECTIONS, SITE_URL,
  SRC_EXCLUDE, VI_PAGES, replaceTokens,
} from './recto';

const sidebarEn: DefaultTheme.SidebarItem[] = SECTIONS.map((s) => ({
  text: s.text,
  items: s.pages.map((p) => ({ text: p.text, link: `/${p.path}` })),
}));

const ENGLISH_ONLY_NOTE = 'Các trang dưới đây chưa có bản tiếng Việt, đang hiển thị bản tiếng Anh';
const sidebarVi: DefaultTheme.SidebarItem[] = [
  { text: 'Tiếng Việt', items: VI_PAGES.map((p) => ({ text: p.text, link: `/${p.path}` })) },
  {
    text: `English only (${ENGLISH_ONLY_NOTE})`,
    collapsed: true,
    items: SECTIONS.filter((s) => s.text !== 'Project')
      .flatMap((s) => s.pages)
      .filter((p) => !['guide/getting-started', 'guide/pdf-editor', 'guide/licensing', 'faq'].includes(p.path))
      .map((p) => ({ text: p.text, link: `/${p.path}` })),
  },
];

/** `guide/x.md` -> `guide/x.html`, `index.md` -> ``, `vi/index.md` -> `vi/`. */
function urlPath(relativePath: string): string {
  return relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html');
}

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9À-ỹ]+/g, '-').replace(/^-|-$/g, '');
}

export default defineConfig({
  title: PRODUCT,
  titleTemplate: ':title | Recto docs',
  description: 'Recto is a client-side PDF SDK and the <pdf-editor> web component: open, search, edit and save PDFs in the browser with Rust and WebAssembly.',
  base: DOCS_BASE,
  lang: 'en-US',
  lastUpdated: true,
  srcExclude: SRC_EXCLUDE,
  sitemap: { hostname: DOCS_URL },
  head: [
    ['link', { rel: 'icon', href: `${DOCS_BASE}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#2F4FD6' }],
  ],
  locales: {
    root: { label: 'English', lang: 'en-US' },
    vi: {
      label: 'Tiếng Việt',
      lang: 'vi-VN',
      link: '/vi/',
      description: 'Recto là SDK PDF chạy ngay trong trình duyệt và web component <pdf-editor>: mở, tìm kiếm, sửa và lưu PDF bằng Rust và WebAssembly.',
      themeConfig: {
        nav: [
          { text: 'Bắt đầu', link: '/vi/guide/getting-started' },
          { text: '<pdf-editor>', link: '/vi/guide/pdf-editor' },
          { text: 'Giấy phép', link: '/vi/guide/licensing' },
          { text: 'Hỏi đáp', link: '/vi/faq' },
          { text: 'Bảng giá', link: PRICING_URL },
          { text: 'Trang Recto', link: HUB_URL },
        ],
        sidebar: { '/vi/': sidebarVi },
        outline: { label: 'Trên trang này' },
        docFooter: { prev: 'Trang trước', next: 'Trang sau' },
        lastUpdated: { text: 'Cập nhật lần cuối' },
        returnToTopLabel: 'Lên đầu trang',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Giao diện',
        langMenuLabel: 'Đổi ngôn ngữ',
        footer: { message: `${PRODUCT} dùng giấy phép ${LICENSE_NAME}. Phát hành bởi ${PUBLISHER}.` },
      },
    },
  },
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Recto docs',
    nav: [
      { text: 'Get started', link: '/guide/getting-started' },
      { text: '<pdf-editor>', link: '/guide/pdf-editor' },
      { text: 'Frameworks', link: '/frameworks/react' },
      { text: 'SDK', link: '/api/document' },
      { text: 'Recipes', link: '/recipes/open-and-render' },
      { text: 'Licensing', link: '/guide/licensing' },
      { text: 'Pricing', link: PRICING_URL },
      { text: 'Recto home', link: HUB_URL },
    ],
    sidebar: { '/': sidebarEn },
    search: { provider: 'local' },
    ...(REPO_URL
      ? {
          editLink: { pattern: `${REPO_URL}/edit/main/docs/:path`, text: 'Edit this page on GitHub' },
          socialLinks: [{ icon: 'github' as const, link: REPO_URL }],
        }
      : {}),
    footer: {
      message: `${PRODUCT} is released under the ${LICENSE_NAME}. Published by ${PUBLISHER}.`,
    },
  },
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
  vite: {
    plugins: [
      {
        // Replace %%SITE_URL%%-style tokens in the markdown source before VitePress parses it.
        name: 'recto-tokens',
        enforce: 'pre',
        transform(code: string, id: string) {
          return id.endsWith('.md') ? replaceTokens(code) : null;
        },
      },
    ],
  },
  transformPageData(pageData, ctx) {
    // Recipes become HowTo steps: use their level-2 headings.
    if (pageData.relativePath.startsWith('recipes/')) {
      try {
        const src = readFileSync(join(ctx.siteConfig.srcDir, pageData.relativePath), 'utf8');
        const steps = [...src.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.trim());
        pageData.frontmatter['_steps'] = steps;
      } catch {
        /* leave without steps */
      }
    }
  },
  transformHead({ pageData }) {
    const head: HeadConfig[] = [];
    const isVi = pageData.relativePath.startsWith('vi/');
    const path = urlPath(pageData.relativePath);
    const url = `${DOCS_URL}${path}`;
    const title = pageData.title || PRODUCT;
    const description = pageData.description || pageData.frontmatter['description'] || '';
    head.push(['link', { rel: 'canonical', href: url }]);
    head.push(['meta', { property: 'og:type', content: 'article' }]);
    head.push(['meta', { property: 'og:site_name', content: `${PRODUCT} docs` }]);
    head.push(['meta', { property: 'og:title', content: title }]);
    head.push(['meta', { property: 'og:description', content: String(description) }]);
    head.push(['meta', { property: 'og:url', content: url }]);
    head.push(['meta', { property: 'og:locale', content: isVi ? 'vi_VN' : 'en_US' }]);
    head.push(['meta', { name: 'twitter:card', content: 'summary' }]);

    // hreflang for the four pages that exist in both languages.
    const counterpart = isVi ? pageData.relativePath.slice(3) : `vi/${pageData.relativePath}`;
    const hasPair = VI_PAGES.some((p) => `${p.path}.md` === (isVi ? pageData.relativePath : counterpart)) || pageData.relativePath === 'index.md' || pageData.relativePath === 'vi/index.md';
    if (hasPair) {
      const en = isVi ? urlPath(counterpart) : path;
      const vi = isVi ? path : urlPath(counterpart);
      head.push(['link', { rel: 'alternate', hreflang: 'en', href: `${DOCS_URL}${en}` }]);
      head.push(['link', { rel: 'alternate', hreflang: 'vi', href: `${DOCS_URL}${vi}` }]);
      head.push(['link', { rel: 'alternate', hreflang: 'x-default', href: `${DOCS_URL}${en}` }]);
    }

    if (pageData.relativePath !== 'index.md' && pageData.relativePath !== 'vi/index.md') {
      const publisher = { '@type': 'Organization', name: PUBLISHER, url: SITE_URL };
      const about = {
        '@type': 'SoftwareApplication',
        name: PRODUCT,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web browser, Node.js, Linux, macOS, Windows',
        url: HUB_URL,
        softwareHelp: DOCS_URL,
        publisher,
      };
      const base = {
        '@context': 'https://schema.org',
        headline: title,
        description: String(description),
        inLanguage: isVi ? 'vi' : 'en',
        url,
        mainEntityOfPage: url,
        publisher,
        author: publisher,
        about,
        ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
      };
      const steps = pageData.frontmatter['_steps'] as string[] | undefined;
      const ld: object[] = [{ ...base, '@type': 'TechArticle' }];
      if (steps && steps.length > 0) {
        ld.push({
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: title,
          description: String(description),
          inLanguage: 'en',
          url,
          step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s, text: s, url: `${url}#${slug(s)}` })),
        });
      }
      for (const o of ld) head.push(['script', { type: 'application/ld+json' }, JSON.stringify(o)]);
    }
    return head;
  },
});

// Package names are exported so other tooling can import them from one place.
export { PKG };
