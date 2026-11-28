import { describe, expect, it, vi } from 'vitest';
import { WordCache, lineBoxes, quadPoints, textOf, unionBox, wordIndexAt, wordsBetween, wordsFromSpans, wordsInRect } from '../shared/words';
import type { Word } from '../shared/words';
import { PageDrag } from '../shared/drag';
import { AnnotState, HANDLES, boxFromCss, centredBox, cssBox, defaultColor, hexToRgb, kindOf, resizeCss, rgbToHex, thinStroke, translateBox, typeKey, userDelta } from '../annot/model';
import { RedactMarks, boxesOverlap } from '../redact/model';
import { displayName, orderFields, widgetKind } from '../forms/model';
import { FeatureManager } from '../features';
import type { Feature, FeatureHost } from '../features';
import { auxTranslator } from '../aux-i18n';

const span = (text: string, x: number, y: number, w = 30) => ({ text, x, y, width: w, height: 10, fontSize: 10, fontName: 'F' });

describe('words', () => {
  const words = wordsFromSpans([span('Hello', 10, 100), span('big', 50, 100), span('world', 10, 80), span('', 0, 0), span('zero', 0, 0, 0)]);
  it('builds boxes around the baseline and drops empty spans', () => {
    expect(words).toHaveLength(3);
    expect(words[0]!.box).toEqual([10, 100 - 2.2, 40, 100 + 8.2]);
  });
  it('finds the word under or near a point', () => {
    expect(wordIndexAt(words, 20, 102)).toBe(0);
    expect(wordIndexAt(words, 41, 102, 2)).toBe(0);
    expect(wordIndexAt(words, 300, 300)).toBe(-1);
  });
  it('selects reading-order ranges and rectangles; misses select nothing', () => {
    expect(textOf(wordsBetween(words, [20, 102], [20, 82]))).toBe('Hello big world');
    expect(textOf(wordsBetween(words, [60, 102], [20, 102]))).toBe('Hello big');
    expect(wordsBetween(words, [20, 102], [500, 500])).toEqual([]);
    expect(wordsInRect(words, [0, 75, 100, 90]).map((w) => w.text)).toEqual(['world']);
  });
  it('merges words on a line into one quad', () => {
    const lines = lineBoxes(words);
    expect(lines).toHaveLength(2);
    expect(quadPoints(words.slice(0, 2))).toHaveLength(8);
    expect(quadPoints(words)).toHaveLength(16);
    expect(unionBox([[0, 0, 1, 1], [2, 2, 3, 3]])).toEqual([0, 0, 3, 3]);
  });
  it('caches per page, tolerates failures and clears', () => {
    const extract = vi.fn((p: number) => {
      if (p === 9) throw new Error('bad page');
      return [span('a', 0, 0)];
    });
    const c = new WordCache(extract);
    c.get(0);
    c.get(0);
    expect(extract).toHaveBeenCalledTimes(1);
    expect(c.get(9)).toEqual([] as Word[]);
    c.clear();
    c.get(0);
    expect(extract).toHaveBeenCalledTimes(3);
  });
});

describe('PageDrag', () => {
  function setup() {
    const scroller = document.createElement('div');
    const pg = document.createElement('div');
    pg.setAttribute('data-page', '2');
    const inner = document.createElement('div');
    inner.setAttribute('data-pdfe-nodraw', '');
    pg.append(inner);
    scroller.append(pg);
    document.body.append(scroller);
    vi.spyOn(pg, 'getBoundingClientRect').mockReturnValue({ left: 10, top: 10, width: 100, height: 100 } as DOMRect);
    const log: string[] = [];
    const drag = new PageDrag(scroller, { start: () => void log.push('start'), move: (p) => log.push(`move ${p.x},${p.y}`), end: (p) => log.push(`end ${p.page} ${p.moved}`), cancel: () => log.push('cancel') });
    const ev = (t: string, target: EventTarget, x: number, y: number) => target.dispatchEvent(new MouseEvent(t, { bubbles: true, clientX: x, clientY: y, button: 0 }));
    return { pg, inner, drag, log, ev };
  }
  it('ignores presses while disabled or on no-draw elements, and tracks a drag', () => {
    const { pg, inner, drag, log, ev } = setup();
    ev('pointerdown', pg, 20, 20);
    expect(log).toEqual([]);
    drag.enabled = true;
    ev('pointerdown', inner, 20, 20);
    expect(log).toEqual([]);
    ev('pointerdown', pg, 20, 20);
    ev('pointermove', window, 60, 70);
    ev('pointerup', window, 60, 70);
    expect(log).toEqual(['start', 'move 50,60', 'end 2 true']);
    drag.destroy();
  });
  it('a press without movement is a click; Escape cancels; start may refuse', () => {
    const { pg, drag, log, ev } = setup();
    drag.enabled = true;
    ev('pointerdown', pg, 20, 20);
    ev('pointerup', window, 21, 20);
    expect(log.at(-1)).toBe('end 2 false');
    ev('pointerdown', pg, 20, 20);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(log.at(-1)).toBe('cancel');
    expect(drag.dragging).toBe(false);
    drag.destroy();
  });
});

describe('annotation model', () => {
  it('converts colours and names kinds', () => {
    expect(rgbToHex([1, 0.5, 0])).toBe('#ff8000');
    expect(hexToRgb('#ff8000')).toEqual([1, 128 / 255, 0]);
    expect(hexToRgb('nope')).toBeNull();
    expect(kindOf('select')).toBeNull();
    expect(kindOf('ink')).toBe('ink');
    expect(typeKey('StrikeOut')).toBe('typeStrike');
    expect(typeKey('Sound')).toBe('typeOther');
  });
  it('keeps a picked colour across tools, but defaults until then; selection adopts properties', () => {
    const s = new AnnotState();
    s.setTool('highlight');
    expect(s.view.color).toEqual(defaultColor('highlight'));
    expect(s.view.opacity).toBe(0.5);
    s.setTool('square');
    expect(s.view.color).toEqual(defaultColor('square'));
    expect(s.view.opacity).toBe(1);
    s.setColor([0, 0, 1]);
    s.setOpacity(0.3);
    s.setTool('underline');
    expect(s.view.color).toEqual([0, 0, 1]);
    expect(s.view.opacity).toBe(0.3);
    s.select(5);
    s.setTool('select');
    expect(s.view.selected).toBe(5);
    s.setTool('square');
    expect(s.view.selected).toBeNull();
    s.setTool('note');
    s.setPendingNote({ page: 0, x: 1, y: 2 });
    s.setTool('ink');
    expect(s.view.pendingNote).toBeNull();
    s.setWidth(99);
    expect(s.view.width).toBe(20);
    const seen = vi.fn();
    const off = s.subscribe(seen);
    s.adopt({ id: 1, page: 0, subtype: 'Square', rect: [0, 0, 1, 1], color: [1, 0, 0], opacity: 0.8, contents: '', width: 4 });
    expect(seen).toHaveBeenCalledOnce();
    expect(s.view).toMatchObject({ color: [1, 0, 0], opacity: 0.8, width: 4 });
    off();
  });
  it('resizes by handle with a minimum size and maps css rects to user space', () => {
    const r: [number, number, number, number] = [10, 10, 110, 60];
    expect(resizeCss(r, 'e', 20, 0)).toEqual([10, 10, 130, 60]);
    expect(resizeCss(r, 'nw', 5, 5)).toEqual([15, 15, 110, 60]);
    expect(resizeCss(r, 'w', 500, 0)[0]).toBe(110 - 8);
    expect(resizeCss(r, 's', 0, -500)[3]).toBe(10 + 8);
    expect(HANDLES).toHaveLength(8);
    const dims = { widthPt: 600, heightPt: 800 };
    expect(boxFromCss(dims, 1, 10, 20, 110, 70)).toEqual([10, 730, 110, 780]);
    expect(cssBox(dims, 2, [10, 730, 110, 780])).toEqual([20, 40, 220, 140]);
    expect(translateBox([1, 2, 3, 4], 1, 1)).toEqual([2, 3, 4, 5]);
    expect(centredBox(dims)).toEqual([220, 355, 380, 445]);
  });
  it('maps arrow-key deltas through page rotation', () => {
    expect(userDelta({ widthPt: 600, heightPt: 800 }, 1, 0)).toEqual([1, 0]);
    expect(userDelta({ widthPt: 800, heightPt: 600, box: [0, 0, 600, 800], rotate: 90 }, 1, 0)).toEqual([0, 1]);
  });
  it('thins freehand strokes but keeps the endpoint', () => {
    const pts: Array<[number, number]> = [[0, 0], [0.5, 0], [1, 0], [5, 0], [5.2, 0]];
    expect(thinStroke(pts)).toEqual([[0, 0], [5, 0], [5.2, 0]]);
    expect(thinStroke([])).toEqual([]);
  });
});

describe('RedactMarks', () => {
  const m = (page = 0, x = 0) => ({ page, box: [x, 0, x + 10, 10] as [number, number, number, number], text: 't' });
  it('adds, removes, undoes and redoes as whole steps', () => {
    const r = new RedactMarks();
    const seen = vi.fn();
    r.subscribe(seen);
    expect(r.add([m(0, 0), m(0, 20)])).toHaveLength(2);
    expect(r.marks).toHaveLength(2);
    const [id] = r.add([m(1)]);
    expect(r.remove(id!)).toBe(true);
    expect(r.remove(999)).toBe(false);
    expect(r.undo()).toBe(true);
    expect(r.marks).toHaveLength(3);
    expect(r.undo()).toBe(true);
    expect(r.marks).toHaveLength(2);
    expect(r.redo()).toBe(true);
    expect(r.canRedo).toBe(true);
    r.add([m(2)]);
    expect(r.canRedo).toBe(false);
    expect(r.byPage().get(2)).toHaveLength(1);
    r.reset();
    expect(r.marks).toHaveLength(0);
    expect(r.undo()).toBe(false);
    expect(r.redo()).toBe(false);
    expect(seen).toHaveBeenCalled();
  });
  it('ignores degenerate boxes', () => {
    const r = new RedactMarks();
    expect(r.add([{ page: 0, box: [0, 0, 0.1, 5], text: '' }])).toEqual([]);
    expect(r.canUndo).toBe(false);
    expect(boxesOverlap([0, 0, 10, 10], [5, 5, 20, 20])).toBe(true);
    expect(boxesOverlap([0, 0, 10, 10], [10, 0, 20, 10])).toBe(false);
  });
});

describe('forms model', () => {
  const f = (o: Record<string, unknown>) => ({ id: 1, name: 'n', fullName: '', fieldType: 'Text', value: '', checked: false, readonly: false, required: false, rect: [0, 0, 10, 10], options: [], multiline: false, maxLen: null, page: 0, kids: [], ...o }) as never;
  it('orders by page, row (top first) then column, tolerating small offsets', () => {
    const fields = [
      f({ id: 1, page: 1, rect: [0, 700, 10, 710] }),
      f({ id: 2, page: 0, rect: [200, 502, 250, 512] }),
      f({ id: 3, page: 0, rect: [50, 500, 100, 510] }),
      f({ id: 4, page: 0, rect: [50, 700, 100, 710] }),
    ];
    expect(orderFields(fields).map((x) => x.id)).toEqual([4, 3, 2, 1]);
  });
  it('classifies widgets and names fields', () => {
    expect(widgetKind(f({ fieldType: 'Text', multiline: true }))).toBe('multiline');
    expect(widgetKind(f({ fieldType: 'Radio' }))).toBe('unsupported');
    expect(widgetKind(f({ fieldType: 'Radio', kids: [{}] }))).toBe('radio');
    expect(widgetKind(f({ fieldType: 'Unknown' }))).toBe('unsupported');
    expect(displayName(f({ fullName: 'a.b' }))).toBe('a.b');
    expect(displayName(f({ id: 9, name: '' }))).toBe('#9');
  });
});

describe('FeatureManager and aux translator', () => {
  const host = (): FeatureHost => ({ busy: { begin: vi.fn(), end: vi.fn() }, onError: vi.fn() }) as unknown as FeatureHost;
  const feature = (): Feature => ({ panel: document.createElement('div'), setActive: vi.fn(), documentChanged: vi.fn(), scaleChanged: vi.fn(), historyChanged: vi.fn(), history: vi.fn(() => true), flush: vi.fn(), dispose: vi.fn() });
  it('loads a module once, mounts its panel and forwards lifecycle calls', async () => {
    const f = feature();
    const h = host();
    const load = vi.fn(async () => ({ create: () => f }));
    const mount = vi.fn();
    const m = new FeatureManager(h, mount, () => 'loading', { annotate: load });
    await Promise.all([m.select('annotate'), m.select('annotate')]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(mount).toHaveBeenCalledWith('annotate', f.panel);
    expect(f.setActive).toHaveBeenCalledWith(true);
    m.documentChanged();
    m.scaleChanged();
    m.historyChanged();
    m.flush();
    expect(m.history('undo')).toBe(true);
    await m.select('text');
    expect(f.setActive).toHaveBeenLastCalledWith(false);
    expect(m.history('undo')).toBe(false);
    expect(m.activeId).toBeNull();
    m.dispose();
    expect(f.dispose).toHaveBeenCalled();
  });
  it('reports a failed load and stays usable', async () => {
    const h = host();
    const m = new FeatureManager(h, vi.fn(), () => 'x', { forms: async () => Promise.reject(new Error('chunk 404')) });
    await m.select('forms');
    expect(h.onError).toHaveBeenCalled();
    expect(m.get('forms')).toBeUndefined();
  });
  it('translates with language, overrides and English fallback', () => {
    const t = auxTranslator({ a: 'Hello {n}', b: 'B' }, { a: 'Xin chào {n}', b: 'B-vi' }, 'vi-VN', { b: 'custom' });
    expect(t('a', { n: 2 })).toBe('Xin chào 2');
    expect(t('b')).toBe('custom');
    expect(auxTranslator({ a: 'Hello' }, { a: 'Xin' }, 'fr')('a')).toBe('Hello');
  });
});
