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
  rotateLeft: '<path d="M3 4v5h5"/><path d="M3.5 9A9 9 0 1 1 5 16"/>',
  rotateRight: '<path d="M21 4v5h-5"/><path d="M20.5 9A9 9 0 1 0 19 16"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  arrowUp: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',
  extract: '<path d="M6 3h8l4 4v6"/><path d="M14 3v4h4"/><path d="M6 3v18h6"/><path d="M14 18h7"/><path d="M18 15l3 3-3 3"/>',
  annotate: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  forms: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>',
  redact: '<rect x="3" y="9" width="18" height="6" fill="currentColor"/><path d="M6 5h12M6 19h12"/>',
  sign: '<path d="M4 20h16"/><path d="M5 16c3 0 3-8 6-8s0 8 3 8 2-4 5-4"/>',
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
