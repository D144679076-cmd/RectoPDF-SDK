/** Pure helpers for the thumbnail selection and page reordering. */

/** Result of a click on thumbnail `index` with optional modifier keys. */
export interface SelectionState {
  selected: ReadonlySet<number>;
  /** Anchor for shift-range selection. */
  anchor: number;
}

/** Apply a click: plain = only this page, ctrl/meta = toggle, shift = range from the anchor. */
export function clickSelect(cur: SelectionState, index: number, ctrl: boolean, shift: boolean): SelectionState {
  if (shift) {
    const lo = Math.min(cur.anchor, index);
    const hi = Math.max(cur.anchor, index);
    return { selected: new Set(Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)), anchor: cur.anchor };
  }
  if (ctrl) {
    const next = new Set(cur.selected);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    return { selected: next, anchor: index };
  }
  return { selected: new Set([index]), anchor: index };
}

/** Sorted selection restricted to valid page indices. */
export function sortedSelection(sel: ReadonlySet<number>, count: number): number[] {
  return [...sel].filter((i) => i >= 0 && i < count).sort((a, b) => a - b);
}

/**
 * Final index of a dragged page when it is dropped before slot `slot` (0..count, where `count`
 * means after the last page), or `null` when the page would not move.
 */
export function dropTarget(from: number, slot: number): number | null {
  const to = slot > from ? slot - 1 : slot;
  return to === from ? null : to;
}

/** Insertion slot (0..count) for a pointer at `y`, given the vertical midpoints of the thumbnails. */
export function slotAt(mids: readonly number[], y: number): number {
  let slot = 0;
  while (slot < mids.length && y > mids[slot]!) slot++;
  return slot;
}

/** Selection after deleting `deleted` pages: the page now at the first deleted index (clamped). */
export function selectionAfterDelete(deleted: readonly number[], newCount: number): number[] {
  if (newCount <= 0) return [];
  return [Math.max(0, Math.min(deleted[0] ?? 0, newCount - 1))];
}
