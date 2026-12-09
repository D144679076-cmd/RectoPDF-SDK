import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

type FontStyle = 'regular' | 'bold' | 'italic' | 'boldItalic';

interface FontVariantAsset {
  source: string;
  output: string;
}

interface FontFamilyAsset {
  aliases: string[];
  variants: Partial<Record<FontStyle, FontVariantAsset>>;
  license: string;
}

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const families: FontFamilyAsset[] = [
  {
    aliases: ['Calibri', 'Carlito'],
    variants: {
      regular: { source: 'commercial-fonts/crosextra/Carlito-Regular.ttf', output: 'carlito/Carlito-Regular.ttf' },
      bold: { source: 'commercial-fonts/crosextra/Carlito-Bold.ttf', output: 'carlito/Carlito-Bold.ttf' },
      italic: { source: 'commercial-fonts/crosextra/Carlito-Italic.ttf', output: 'carlito/Carlito-Italic.ttf' },
      boldItalic: { source: 'commercial-fonts/crosextra/Carlito-BoldItalic.ttf', output: 'carlito/Carlito-BoldItalic.ttf' },
    },
    license: 'commercial-fonts/crosextra/LICENSE.txt',
  },
  {
    aliases: ['Cambria', 'Caladea'],
    variants: {
      regular: { source: 'commercial-fonts/caladea/caladea-regular.ttf', output: 'caladea/caladea-regular.ttf' },
      bold: { source: 'commercial-fonts/caladea/caladea-bold.ttf', output: 'caladea/caladea-bold.ttf' },
      italic: { source: 'commercial-fonts/caladea/caladea-italic.ttf', output: 'caladea/caladea-italic.ttf' },
      boldItalic: { source: 'commercial-fonts/caladea/caladea-bolditalic.ttf', output: 'caladea/caladea-bolditalic.ttf' },
    },
    license: 'commercial-fonts/caladea/LICENSE.txt',
  },
  {
    aliases: ['Noto Naskh Arabic'],
    variants: {
      regular: {
        source: 'commercial-fonts/noto/NotoNaskhArabic-hinted/NotoNaskhArabic-Regular.ttf',
        output: 'noto/NotoNaskhArabic-Regular.ttf',
      },
      bold: {
        source: 'commercial-fonts/noto/NotoNaskhArabic-hinted/NotoNaskhArabic-Bold.ttf',
        output: 'noto/NotoNaskhArabic-Bold.ttf',
      },
    },
    license: 'commercial-fonts/noto/NotoNaskhArabic-hinted/LICENSE_OFL.txt',
  },
  {
    aliases: ['Lohit Devanagari'],
    variants: {
      regular: { source: 'commercial-fonts/lohit-devanagari/Lohit-Devanagari.ttf', output: 'lohit/Lohit-Devanagari.ttf' },
    },
    license: 'commercial-fonts/lohit-devanagari/LICENSE.txt',
  },
  {
    aliases: ['Lohit Bengali'],
    variants: {
      regular: { source: 'commercial-fonts/lohit-bengali/Lohit-Bengali.ttf', output: 'lohit/Lohit-Bengali.ttf' },
    },
    license: 'commercial-fonts/lohit-bengali/LICENSE.txt',
  },
  {
    aliases: ['Lohit Tamil'],
    variants: {
      regular: { source: 'commercial-fonts/lohit-tamil/Lohit-Tamil.ttf', output: 'lohit/Lohit-Tamil.ttf' },
    },
    license: 'commercial-fonts/lohit-tamil/LICENSE.txt',
  },
  {
    aliases: ['Lohit Telugu'],
    variants: {
      regular: { source: 'commercial-fonts/lohit-telugu/Lohit-Telugu.ttf', output: 'lohit/Lohit-Telugu.ttf' },
    },
    license: 'commercial-fonts/lohit-telugu/LICENSE.txt',
  },
];

const licenseFiles = new Map<string, string>();
for (const family of families) {
  licenseFiles.set(family.license, `licenses/${family.license.split('/').at(-2)}-${family.license.split('/').at(-1)}`);
}
const bundledSummary = 'commercial-fonts/LICENSE-SUMMARY.md';

const manifest = {
  families: families.map((family) => ({
    aliases: family.aliases,
    variants: Object.fromEntries(
      Object.entries(family.variants).map(([style, asset]) => [style, asset.output]),
    ),
    license: licenseFiles.get(family.license),
  })),
};
const manifestJson = JSON.stringify(manifest);

function sourcePath(path: string): string {
  return resolve(REPO_ROOT, path);
}

export function documentFontsPlugin(): Plugin {
  return {
    name: 'recto-document-fonts',
    configureServer(server) {
      server.middlewares.use('/fonts/pdf', (request, response, next) => {
        const path = new URL(request.url ?? '/', 'http://localhost').pathname.replace(/^\/+/, '');
        if (path === 'manifest.json') {
          response.setHeader('content-type', 'application/json; charset=utf-8');
          response.end(manifestJson);
          return;
        }

        const asset = families
          .flatMap((family) => Object.values(family.variants))
          .find((variant) => variant?.output === path);
        const license = [...licenseFiles].find(([, output]) => output === path);
        const summary = path === 'LICENSE-SUMMARY.md' ? bundledSummary : undefined;
        const source = asset?.source ?? license?.[0] ?? summary;
        if (!source) {
          next();
          return;
        }

        response.setHeader(
          'content-type',
          source.endsWith('.md') || source.endsWith('.txt') ? 'text/plain; charset=utf-8' : 'font/ttf',
        );
        response.setHeader('cache-control', 'public, max-age=3600');
        response.end(readFileSync(sourcePath(source)));
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'fonts/pdf/manifest.json',
        source: manifestJson,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'fonts/pdf/LICENSE-SUMMARY.md',
        source: readFileSync(sourcePath(bundledSummary)),
      });
      for (const family of families) {
        for (const asset of Object.values(family.variants)) {
          if (!asset) continue;
          this.emitFile({
            type: 'asset',
            fileName: `fonts/pdf/${asset.output}`,
            source: readFileSync(sourcePath(asset.source)),
          });
        }
      }
      for (const [source, output] of licenseFiles) {
        this.emitFile({
          type: 'asset',
          fileName: `fonts/pdf/${output}`,
          source: readFileSync(sourcePath(source)),
        });
      }
    },
  };
}
