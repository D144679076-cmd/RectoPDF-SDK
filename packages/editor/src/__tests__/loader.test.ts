import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DelayedBusy, LOADER_DELAY_MS } from '../loader';
import { BusyBar } from '../view/busy';
import { createTranslator } from '../i18n';

function make() {
  const view = { show: vi.fn(), hide: vi.fn() };
  return { view, busy: new DelayedBusy(view) };
}

describe('DelayedBusy', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows nothing for a fast step (no flicker)', () => {
    const { view, busy } = make();
    busy.begin('a', 'Opening');
    vi.advanceTimersByTime(LOADER_DELAY_MS - 1);
    busy.end('a');
    vi.advanceTimersByTime(1000);
    expect(view.show).not.toHaveBeenCalled();
    expect(view.hide).not.toHaveBeenCalled();
    expect(busy.active).toBe(false);
  });

  it('shows after the delay and hides when the step ends', () => {
    const { view, busy } = make();
    busy.begin('a', 'Opening');
    expect(busy.active).toBe(true);
    expect(busy.shown).toBe(false);
    vi.advanceTimersByTime(LOADER_DELAY_MS);
    expect(view.show).toHaveBeenCalledWith('Opening', undefined);
    expect(busy.shown).toBe(true);
    busy.end('a');
    expect(view.hide).toHaveBeenCalledTimes(1);
    expect(busy.shown).toBe(false);
  });

  it('relabels a running step, shown or not', () => {
    const { view, busy } = make();
    busy.relabel('missing', 'x');
    busy.begin('a', 'Preparing engine');
    busy.relabel('a', 'Opening');
    vi.advanceTimersByTime(LOADER_DELAY_MS);
    expect(view.show).toHaveBeenLastCalledWith('Opening', undefined);
    busy.relabel('a', 'Almost');
    expect(view.show).toHaveBeenLastCalledWith('Almost', undefined);
  });

  it('keeps the view while another step runs and shows the most recent label', () => {
    const { view, busy } = make();
    busy.begin('a', 'Opening');
    vi.advanceTimersByTime(LOADER_DELAY_MS);
    busy.begin('b', 'Saving');
    expect(view.show).toHaveBeenLastCalledWith('Saving', undefined);
    busy.end('b');
    expect(view.show).toHaveBeenLastCalledWith('Opening', undefined);
    expect(view.hide).not.toHaveBeenCalled();
    busy.end('a');
    expect(view.hide).toHaveBeenCalledTimes(1);
  });

  it('ending a step that is not running is harmless; a second begin with the same id replaces it', () => {
    const { view, busy } = make();
    busy.end('zzz');
    busy.begin('a', 'One');
    busy.begin('a', 'Two');
    vi.advanceTimersByTime(LOADER_DELAY_MS);
    expect(view.show).toHaveBeenCalledTimes(1);
    expect(view.show).toHaveBeenCalledWith('Two', undefined);
    busy.begin('b', 'Other');
    busy.end('a');
    busy.end('b');
    expect(view.hide).toHaveBeenCalledTimes(1);
  });

  it('cancel runs the handler of the newest cancellable step and ends it', () => {
    const { view, busy } = make();
    const onCancel = vi.fn();
    expect(busy.cancel()).toBe(false);
    busy.begin('a', 'Searching', onCancel);
    vi.advanceTimersByTime(LOADER_DELAY_MS);
    const passed = view.show.mock.calls[0]![1] as () => void;
    expect(typeof passed).toBe('function');
    passed();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(view.hide).toHaveBeenCalled();
    expect(busy.active).toBe(false);
  });

  it('cancel before the delay elapses prevents the loader from ever showing', () => {
    const { view, busy } = make();
    const onCancel = vi.fn();
    busy.begin('a', 'Searching', onCancel);
    expect(busy.cancel()).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(view.show).not.toHaveBeenCalled();
  });
});

describe('BusyBar', () => {
  it('is a polite status region, hidden until shown, with an optional Cancel', () => {
    const bar = new BusyBar(createTranslator('en'));
    expect(bar.el.getAttribute('role')).toBe('status');
    expect(bar.el.getAttribute('aria-live')).toBe('polite');
    expect(bar.el.hidden).toBe(true);
    const cancel = vi.fn();
    bar.show('Saving…', cancel);
    expect(bar.el.hidden).toBe(false);
    expect(bar.el.textContent).toContain('Saving…');
    const btn = bar.el.querySelector<HTMLButtonElement>('button')!;
    expect(btn.hidden).toBe(false);
    btn.click();
    expect(cancel).toHaveBeenCalled();
    bar.show('Opening…');
    expect(btn.hidden).toBe(true);
    bar.hide();
    expect(bar.el.hidden).toBe(true);
  });
});
