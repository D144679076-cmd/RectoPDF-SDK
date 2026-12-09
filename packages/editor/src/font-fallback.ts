import { registerFont } from '@rectopdf/sdk';

type FontStyle = 'regular' | 'bold' | 'italic' | 'boldItalic';

interface FontFamilyAsset {
  aliases: string[];
  variants: Partial<Record<FontStyle, string>>;
}

interface FontAssetManifest {
  families: FontFamilyAsset[];
}

const manifestCache = new Map<string, Promise<FontAssetManifest>>();
const fontCache = new Map<string, Promise<Uint8Array>>();

function stripSubsetPrefix(name: string): string {
  return name.replace(/^[A-Z]{6}\+/, '');
}

function splitFontName(name: string): { family: string; style: FontStyle } {
  const clean = stripSubsetPrefix(name).replace(/[,_]/g, '-');
  const italic = /italic|oblique/i.test(clean);
  const bold = /bold|black|heavy|demi/i.test(clean);
  const family = clean
    .replace(/[- ]?(bold|black|heavy|demi|italic|oblique|regular|medium|light).*$/i, '')
    .replace(/[^a-z\d]/gi, '')
    .toLowerCase();
  return { family, style: bold ? (italic ? 'boldItalic' : 'bold') : italic ? 'italic' : 'regular' };
}

async function loadManifest(url: string): Promise<FontAssetManifest> {
  let pending = manifestCache.get(url);
  if (!pending) {
    pending = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`Font manifest request failed: HTTP ${response.status}`);
      return (await response.json()) as FontAssetManifest;
    });
    manifestCache.set(url, pending);
    pending.catch(() => manifestCache.delete(url));
  }
  return pending;
}

async function loadFont(url: string): Promise<Uint8Array> {
  let pending = fontCache.get(url);
  if (!pending) {
    pending = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`Font request failed: HTTP ${response.status}`);
      return new Uint8Array(await response.arrayBuffer());
    });
    fontCache.set(url, pending);
    pending.catch(() => fontCache.delete(url));
  }
  return pending;
}

/** Fetch and register only the curated fallback fonts used by this PDF. */
export async function registerMissingFonts(names: readonly string[], assetsBase: string): Promise<string[]> {
  if (!names.length) return [];
  const base = new URL(`${assetsBase.replace(/\/+$/, '')}/`, document.baseURI);
  const manifestUrl = new URL('manifest.json', base).href;
  const manifest = await loadManifest(manifestUrl);
  const failed: string[] = [];

  for (const name of names) {
    const { family, style } = splitFontName(name);
    const asset = manifest.families.find((entry) =>
      entry.aliases.some((alias) => alias.replace(/[^a-z\d]/gi, '').toLowerCase() === family),
    );
    if (!asset) continue;

    const path = asset.variants[style] ?? asset.variants.regular;
    if (!path) continue;
    try {
      const bytes = await loadFont(new URL(path, base).href);
      registerFont(name, bytes);
      const withoutSubset = stripSubsetPrefix(name);
      if (withoutSubset !== name) registerFont(withoutSubset, bytes);
    } catch (error) {
      console.warn(`[recto] fallback font "${name}" could not be loaded`, error);
      failed.push(name);
    }
  }
  return failed;
}
