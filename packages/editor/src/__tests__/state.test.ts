import { describe, expect, it, vi } from 'vitest';
import { Store, initialState } from '../state';

describe('Store', () => {
  it('starts from the initial state', () => {
    expect(new Store().state).toEqual(initialState());
  });

  it('notifies only for keys that changed', () => {
    const s = new Store();
    const fn = vi.fn();
    s.subscribe(fn);
    const changed = s.set({ zoom: 2, tool: 'select' });
    expect([...changed]).toEqual(['zoom']);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.calls[0]![1].zoom).toBe(2);
  });

  it('does not notify on a no-op patch', () => {
    const s = new Store();
    const fn = vi.fn();
    s.subscribe(fn);
    expect(s.set({ zoom: 1 }).size).toBe(0);
    expect(fn).not.toHaveBeenCalled();
  });

  it('unsubscribe stops notifications', () => {
    const s = new Store();
    const fn = vi.fn();
    const off = s.subscribe(fn);
    off();
    s.set({ dirty: true });
    expect(fn).not.toHaveBeenCalled();
  });

  it('tracks dirty flag and page transitions', () => {
    const s = new Store();
    s.set({ hasDoc: true, pageCount: 5 });
    s.set({ currentPage: 3 });
    s.set({ dirty: true });
    expect(s.state).toMatchObject({ currentPage: 3, dirty: true, pageCount: 5 });
    s.set({ dirty: false, savedAt: 123 });
    expect(s.state.dirty).toBe(false);
    expect(s.state.savedAt).toBe(123);
  });

  it('tracks tool, undo/redo availability and search cursor', () => {
    const s = new Store();
    s.set({ tool: 'text', canUndo: true, canRedo: false, query: 'x', matchIndex: 2, matchCount: 5 });
    expect(s.state).toMatchObject({ tool: 'text', canUndo: true, matchIndex: 2, matchCount: 5 });
  });

  it('reset clears document state but keeps tool and zoom', () => {
    const s = new Store();
    s.set({ hasDoc: true, pageCount: 4, dirty: true, zoom: 2, fitWidth: true, tool: 'text', fileName: 'a.pdf' });
    s.reset();
    expect(s.state).toMatchObject({ hasDoc: false, pageCount: 0, dirty: false, fileName: '', zoom: 2, fitWidth: true, tool: 'text' });
  });
});
