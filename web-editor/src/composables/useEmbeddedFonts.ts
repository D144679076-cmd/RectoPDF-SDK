import { usePdfStore } from 'src/stores/usePdfStore'
import { resolveFontStyle } from 'src/utils/fontUtils'

// Resolved CSS family strings, keyed by "${pageIndex}:${resourceKey}".
// Populated by preloadPageFonts before textBlocks recomputes.
export const resolvedFontCache = new Map<string, string>()

export function getCachedFamily(pageIndex: number, resourceKey: string): string | null {
  return resolvedFontCache.get(`${pageIndex}:${resourceKey}`) ?? null
}

export async function preloadPageFonts(
  pageIndex: number,
  frames: Array<{ resource_key: string; font_name: string }>,
): Promise<void> {
  const store = usePdfStore()
  if (!store.editor) return

  // The edit preview renders through the real Rust page renderer (Option A),
  // which uses the embedded PDF fonts directly — so JS no longer needs to pull
  // font bytes and register FontFaces. This cache now only supplies a CSS family
  // for the Canvas2D *fallback* path (composite/XObject blocks), so map each
  // resource key to a base-14 system substitute derived from the font name.
  const seen = new Set<string>()
  for (const f of frames) {
    if (seen.has(f.resource_key)) continue
    seen.add(f.resource_key)
    const cacheKey = `${pageIndex}:${f.resource_key}`
    if (resolvedFontCache.has(cacheKey)) continue
    resolvedFontCache.set(cacheKey, resolveFontStyle(f.font_name).family)
  }
}

export function clearFontCache(): void {
  resolvedFontCache.clear()
}
