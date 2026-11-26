import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'pdf-core',
  description: 'Fast Rust/WASM PDF SDK for the browser',
  base: '/pdf-core/',
  head: [['link', { rel: 'icon', href: '/pdf-core/logo.svg' }]],
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'API', link: '/api/document' },
      { text: 'Frameworks', link: '/frameworks/vanilla-js' },
      { text: 'Recipes', link: '/recipes/open-and-render' },
      { text: 'Changelog', link: '/changelog' },
      { text: 'GitHub', link: 'https://github.com/YOUR_ORG/pdf-core' },
    ],
    sidebar: {
      '/guide/': [
        { text: 'Getting Started', link: '/guide/getting-started' },
        { text: 'Installation', link: '/guide/installation' },
        { text: 'Core Concepts', link: '/guide/concepts' },
        { text: 'Memory Management', link: '/guide/memory' },
        { text: 'WASM Bundle Size', link: '/guide/wasm-bundle-size' },
        { text: 'Licensing', link: '/guide/licensing' },
        { text: 'Releasing', link: '/guide/releasing' },
      ],
      '/api/': [
        { text: 'WasmDocument', link: '/api/document' },
        { text: 'WasmEditor', link: '/api/editor' },
        { text: 'WasmRenderer', link: '/api/renderer' },
        { text: 'Error Types', link: '/api/errors' },
        { text: 'Types & Interfaces', link: '/api/types' },
      ],
      '/frameworks/': [
        { text: 'Vanilla JS', link: '/frameworks/vanilla-js' },
        { text: 'React', link: '/frameworks/react' },
        { text: 'Vue 3', link: '/frameworks/vue' },
        { text: 'Next.js', link: '/frameworks/nextjs' },
        { text: 'Webpack', link: '/frameworks/webpack' },
      ],
      '/recipes/': [
        { text: 'Open & Render', link: '/recipes/open-and-render' },
        { text: 'Search & Highlight', link: '/recipes/search-and-highlight' },
        { text: 'Fill a Form', link: '/recipes/fill-a-form' },
        { text: 'Add Annotations', link: '/recipes/add-annotations' },
        { text: 'Watermark', link: '/recipes/watermark' },
        { text: 'Merge Documents', link: '/recipes/merge-documents' },
        { text: 'Redact Content', link: '/recipes/redact-content' },
        { text: 'Export Text', link: '/recipes/export-text' },
      ],
    },
    search: { provider: 'local' },
    editLink: {
      pattern: 'https://github.com/YOUR_ORG/pdf-core/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024-present pdf-core contributors',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/YOUR_ORG/pdf-core' }],
  },
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
});
