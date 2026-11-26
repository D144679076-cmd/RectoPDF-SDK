/**
 * Single source of truth for product names, URLs and page order.
 *
 * Used by `config.ts` (VitePress), `scripts/docs-llms.mjs` (llms.txt) and the
 * markdown token replacement below. Node 24 loads this file directly, so keep
 * it free of imports and of non-erasable TypeScript syntax (no enums).
 *
 * Fill the placeholders before publishing:
 *   - SITE_URL   : set the SITE_URL environment variable at build time, or edit the default.
 *   - REPO_URL   : set to the public repository URL, or leave null to omit repo links.
 */

export const SITE_URL: string = (process.env.SITE_URL ?? 'https://lynxlab.example').replace(/\/$/, '');
export const DOCS_BASE = '/recto/docs/';
export const HUB_URL = `${SITE_URL}/recto`;
export const PRICING_URL = `${SITE_URL}/recto#pricing`;
export const DOCS_URL = `${SITE_URL}${DOCS_BASE}`;
/** Public repository URL (placeholder). `null` hides every repo link. */
export const REPO_URL: string | null = null; // e.g. 'https://github.com/<owner>/rectopdf'

export const PUBLISHER = 'LynxLabVN';
export const PRODUCT = 'Recto';
export const LICENSE_NAME = 'Elastic License 2.0';

/** Final package names (the repository still uses the old names until the rename task runs). */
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
  pro: { name: 'Pro', price: '$150 per year' },
  enterprise: { name: 'Enterprise', price: 'contact us' },
} as const;

/** Replace `%%TOKEN%%` placeholders in markdown source (pages, llms.txt, .md copies). */
export function replaceTokens(s: string): string {
  return s
    .replaceAll('%%SITE_URL%%', SITE_URL)
    .replaceAll('%%HUB_URL%%', HUB_URL)
    .replaceAll('%%PRICING_URL%%', PRICING_URL)
    .replaceAll('%%DOCS_URL%%', DOCS_URL)
    .replaceAll('%%REPO_URL%%', REPO_URL ?? '');
}

export interface PageEntry {
  /** Path relative to the docs root, without `.md`. */
  path: string;
  /** Sidebar text. */
  text: string;
}
export interface Section {
  text: string;
  /** Sidebar group key: the first URL segment, or '' for top-level pages. */
  pages: PageEntry[];
}

/** English navigation, in reading order. Drives the sidebar and `llms.txt`. */
export const SECTIONS: Section[] = [
  {
    text: 'Start here',
    pages: [
      { path: 'guide/getting-started', text: 'Getting started in 5 minutes' },
      { path: 'guide/installation', text: 'Installation and bundlers' },
      { path: 'guide/pdf-editor', text: '<pdf-editor> guide' },
      { path: 'guide/licensing', text: 'Licensing' },
      { path: 'faq', text: 'FAQ' },
    ],
  },
  {
    text: 'Frameworks',
    pages: [
      { path: 'frameworks/react', text: 'React' },
      { path: 'frameworks/vue', text: 'Vue 3' },
      { path: 'frameworks/nextjs', text: 'Next.js' },
      { path: 'frameworks/vite', text: 'Vite' },
      { path: 'frameworks/webpack', text: 'webpack' },
    ],
  },
  {
    text: 'Low-level SDK',
    pages: [
      { path: 'guide/concepts', text: 'Core concepts' },
      { path: 'guide/memory', text: 'Memory management (free)' },
      { path: 'api/document', text: 'PdfDocument' },
      { path: 'api/editor', text: 'PdfEditor' },
      { path: 'api/renderer', text: 'PdfRenderer and PdfWriter' },
      { path: 'api/license', text: 'License functions' },
      { path: 'api/errors', text: 'Errors' },
      { path: 'api/types', text: 'Types' },
      { path: 'guide/wasm-bundle-size', text: 'WASM bundle size' },
    ],
  },
  {
    text: 'Viewer, Rust and server',
    pages: [
      { path: 'guide/viewer', text: 'Viewer package' },
      { path: 'guide/rust', text: 'Rust crate' },
    ],
  },
  {
    text: 'Recipes',
    pages: [
      { path: 'recipes/open-and-render', text: 'Open and render' },
      { path: 'recipes/search-and-highlight', text: 'Search and highlight' },
      { path: 'recipes/export-text', text: 'Export text' },
      { path: 'recipes/edit-text', text: 'Edit text in place' },
      { path: 'recipes/fill-a-form', text: 'Fill a form' },
      { path: 'recipes/add-annotations', text: 'Add annotations' },
      { path: 'recipes/watermark', text: 'Watermark' },
      { path: 'recipes/redact-content', text: 'Redact content' },
      { path: 'recipes/merge-documents', text: 'Merge and split' },
      { path: 'recipes/encrypt-decrypt', text: 'Encrypt and decrypt (Enterprise)' },
      { path: 'recipes/pdfa-convert', text: 'Convert to PDF/A (Enterprise)' },
      { path: 'recipes/pdfua-tagged', text: 'Tagged PDF/UA (Enterprise)' },
      { path: 'recipes/sign-pades', text: 'PAdES signatures (Enterprise)' },
    ],
  },
  { text: 'Project', pages: [{ path: 'changelog', text: 'Changelog' }] },
];

/** Vietnamese pages that exist; everything else falls back to the English page. */
export const VI_PAGES: PageEntry[] = [
  { path: 'vi/guide/getting-started', text: 'Bắt đầu trong 5 phút' },
  { path: 'vi/guide/pdf-editor', text: 'Hướng dẫn <pdf-editor>' },
  { path: 'vi/guide/licensing', text: 'Giấy phép' },
  { path: 'vi/faq', text: 'Câu hỏi thường gặp' },
];

/** Markdown sources that must not be published. */
export const SRC_EXCLUDE = [
  'README.md',
  'node_modules/**',
  // Internal reports: they contain competitor comparisons that are not verified for publication (R20).
  'status-report-*.md',
  'competitive-feature-report-*.md',
];
