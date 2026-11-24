/** Inline SVG path data (24x24 viewBox, stroke icons) copied from the approved design. */
const PATHS = {
  logo: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  select: '<path d="M5 3l14 8-6 2-3 6z"/>',
  text: '<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  download: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  open: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
} as const;

export type IconName = keyof typeof PATHS;

const registry: Record<string, string> = { ...PATHS };

/** Register additional icon markup (used by tools added in later steps). */
export function registerIcon(name: string, markup: string): void {
  registry[name] = markup;
}

/** Return inline SVG markup for an icon (decorative, hidden from assistive tech). */
export function icon(name: string, size = 18, strokeWidth = 1.8): string {
  const body = registry[name] ?? '';
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
    `stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
  );
}
