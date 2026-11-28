/**
 * Single source of truth for product names, URLs, config values and page order.
 *
 * Used by `config.ts` (VitePress), the theme, `scripts/docs-llms.mjs` and the markdown token
 * replacement. `scripts/docs-llms.mjs` transpiles this file with esbuild, so keep it free of imports.
 */

/** Production origin. The one place to change it. */
export const SITE_URL = 'https://recto.lynx-lab.org';
export const COMPANY_URL = 'https://lynx-lab.org';
export const HUB_URL = SITE_URL;
export const PRICING_URL = `${SITE_URL}/pricing`;
export const DOCS_URL = `${SITE_URL}/docs/`;
/** Kept for config.ts: the site is served from the domain root. */
export const DOCS_BASE = '/';
/** Public repository URL (placeholder). `null` hides every repo link. */
export const REPO_URL: string | null = null;

export const PUBLISHER = 'LynxLabVN';
export const PRODUCT = 'Recto';
export const LICENSE_NAME = 'Elastic License 2.0';
/** Bump when the content changes; shown in the footer and used as lastmod fallback. */
export const LAST_UPDATED = '2026-11-28';

// ---- Config the maintainer fills in -------------------------------------------------------------
/** Payment link for "Buy Pro". Empty = Buy Pro opens the contact route (see contactLink). */
export const PAYMENT_URL = '';
/** Optional sales inbox. Empty until the maintainer supplies a real address (never invent one). When set, Buy Pro / Contact sales use mailto. */
export const CONTACT_EMAIL = '';
/** Company contact form, used while CONTACT_EMAIL is empty. Opens in a new tab. */
export const CONTACT_FORM_URL = `${COMPANY_URL}/#contact`;
/** Where Buy Pro / Contact sales / Contact links go: mailto when CONTACT_EMAIL is set, otherwise the company contact form (new tab). */
export function contactLink(subject?: string): { href: string; external: boolean } {
  if (CONTACT_EMAIL) return { href: `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`, external: false };
  return { href: CONTACT_FORM_URL, external: true };
}
/** Recto Free app (/app): a Pro key domain-locked to recto.lynx-lab.org, minted with `keygen`. Empty = view-only, "not configured". */
/** Pro key domain-locked to recto.lynx-lab.org (expires in 1 year; minted 2026-11-28). Useless on any other host. */
export const FREE_APP_LICENSE_KEY = 'UERMAgEAAAAAbOtNAB5SZWN0byBGcmVlIHdlYiBhcHAgKEx5bnhMYWJWTikBEnJlY3RvLmx5bngtbGFiLm9yZ91RhHoP_cZgn26nkEzrDovr9h9Jjlz76cyPq9vyp7hrNlxVpcxCTiYeH1pwVzsJRvYYydRUfuiWKf5oNlCWnw8';
/** Origin of the quota Worker. The Worker is routed on recto.lynx-lab.org/quota/*, so this is the site origin; the app calls QUOTA_URL + '/quota/claim'. Empty = not configured. */
export const QUOTA_URL = SITE_URL;
/** Edited files per day per visitor (display only; the Worker enforces its own limit). */
export const FREE_DAILY_LIMIT = 3;
/** Where the lazily loaded demo/app assets live (see public/demo/README.md). */
export const DEMO_BASE = '/demo/';
export const EDITOR_BASE = '/editor/';

/** Measured 2026-11-28 on release builds (docs/docs/guide/wasm-bundle-size.md). */
export const SIZES = { viewerBrotliMB: '3.2', sdkBrotliMB: '4.2', viewerBytes: 3201462, sdkBytes: 4164880, measured: '2026-11-28' } as const;
/** Measured 2026-11-28 on engine commit a691f0a (clean worktree): `cargo test --no-fail-fast --features "render writer forms crypto search signatures trust-roots ua"`: 1,374 passed, 1 failed (snapshots_match_mupdf_reference needs the external MuPDF reference). Default features alone run far fewer. */
export const RUST_TESTS = '1,370+';

/** Package names, identical to the `name` fields of the packages and the crate. */
export const PKG = {
  sdk: '@rectopdf/sdk',
  editor: '@rectopdf/editor',
  viewer: '@rectopdf/viewer',
  uiCore: '@rectopdf/ui-core',
  react: '@rectopdf/react',
  vue: '@rectopdf/vue',
  crate: 'rectopdf',
} as const;

export const PRICING = {
  free: { name: 'Free', price: '$0' },
  pro: { name: 'Pro', price: '$150 per developer per year' },
  enterprise: { name: 'Enterprise', price: 'contact us' },
} as const;

/** Replace `%%TOKEN%%` placeholders in markdown source. `absolute=false` gives site-relative links for rendered pages. */
export function replaceTokens(s: string, absolute = true): string {
  const site = absolute ? SITE_URL : '';
  return s
    .replaceAll('%%SITE_URL%%', SITE_URL)
    .replaceAll('%%HUB_URL%%', absolute ? HUB_URL : '/')
    .replaceAll('%%PRICING_URL%%', `${site}/pricing`)
    .replaceAll('%%DOCS_URL%%', DOCS_URL)
    .replaceAll('%%REPO_URL%%', REPO_URL ?? '');
}

export interface PageEntry {
  /** Path relative to the docs source root, without `.md`. */
  path: string;
  text: string;
}
export interface Section {
  text: string;
  pages: PageEntry[];
}

/** English documentation navigation, in reading order. Drives the sidebar and `llms.txt`. */
export const SECTIONS: Section[] = [
  {
    text: 'Start',
    pages: [
      { path: 'docs/guide/getting-started', text: 'Getting started in 5 minutes' },
      { path: 'docs/guide/installation', text: 'Installation and bundlers' },
      { path: 'docs/guide/pdf-editor', text: '<pdf-editor> guide' },
      { path: 'docs/guide/licensing', text: 'Licensing' },
      { path: 'docs/faq', text: 'FAQ' },
    ],
  },
  {
    text: 'Frameworks',
    pages: [
      { path: 'docs/frameworks/react', text: 'React' },
      { path: 'docs/frameworks/vue', text: 'Vue 3' },
      { path: 'docs/frameworks/nextjs', text: 'Next.js' },
      { path: 'docs/frameworks/vite', text: 'Vite' },
      { path: 'docs/frameworks/webpack', text: 'webpack' },
    ],
  },
  {
    text: 'Guides',
    pages: [
      { path: 'docs/guide/concepts', text: 'Core concepts' },
      { path: 'docs/guide/memory', text: 'Memory management (free)' },
      { path: 'docs/api/document', text: 'PdfDocument' },
      { path: 'docs/api/editor', text: 'PdfEditor' },
      { path: 'docs/api/renderer', text: 'PdfRenderer and PdfWriter' },
      { path: 'docs/api/license', text: 'License functions' },
      { path: 'docs/api/errors', text: 'Errors' },
      { path: 'docs/api/types', text: 'Types' },
      { path: 'docs/guide/wasm-bundle-size', text: 'WASM bundle size' },
      { path: 'docs/guide/viewer', text: 'Viewer package' },
      { path: 'docs/guide/rust', text: 'Rust crate' },
    ],
  },
  {
    text: 'Recipes',
    pages: [
      { path: 'docs/recipes/open-and-render', text: 'Open and render' },
      { path: 'docs/recipes/search-and-highlight', text: 'Search and highlight' },
      { path: 'docs/recipes/export-text', text: 'Export text' },
      { path: 'docs/recipes/edit-text', text: 'Edit text in place' },
      { path: 'docs/recipes/fill-a-form', text: 'Fill a form' },
      { path: 'docs/recipes/add-annotations', text: 'Add annotations' },
      { path: 'docs/recipes/watermark', text: 'Watermark' },
      { path: 'docs/recipes/redact-content', text: 'Redact content' },
      { path: 'docs/recipes/merge-documents', text: 'Merge and split' },
      { path: 'docs/recipes/encrypt-decrypt', text: 'Encrypt and decrypt (Enterprise)' },
      { path: 'docs/recipes/pdfa-convert', text: 'Convert to PDF/A (Enterprise)' },
      { path: 'docs/recipes/pdfua-tagged', text: 'Tagged PDF/UA (Enterprise)' },
      { path: 'docs/recipes/sign-pades', text: 'PAdES signatures (Enterprise)' },
    ],
  },
  { text: 'Project', pages: [{ path: 'docs/changelog', text: 'Changelog' }] },
];

/** Vietnamese docs pages that exist; everything else falls back to the English page. */
export const VI_PAGES: PageEntry[] = [
  { path: 'vi/docs/guide/getting-started', text: 'Bắt đầu trong 5 phút' },
  { path: 'vi/docs/guide/pdf-editor', text: 'Hướng dẫn <pdf-editor>' },
  { path: 'vi/docs/guide/licensing', text: 'Giấy phép' },
  { path: 'vi/docs/faq', text: 'Câu hỏi thường gặp' },
];

/** Product pages (not part of the docs sidebar). Used by llms.txt and the sitemap checks. */
export const PRODUCT_PAGES: PageEntry[] = [
  { path: 'index', text: 'Recto' },
  { path: 'pricing', text: 'Pricing' },
  { path: 'faq', text: 'FAQ' },
  { path: 'app', text: 'Free editor' },
  { path: 'compare/pdfjs', text: 'Recto vs PDF.js' },
];

/** Markdown sources that must not be published. */
export const SRC_EXCLUDE = [
  'README.md',
  'node_modules/**',
  '_snippets/**',
  'public/**',
  'test-results/**',
  'playwright-report/**',
  'e2e/**',
  // Internal reports: they contain competitor comparisons that are not verified for publication (R20).
  'status-report-*.md',
  'competitive-feature-report-*.md',
];
