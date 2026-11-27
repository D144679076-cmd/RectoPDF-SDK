/** Time a step must take before a loader is shown (avoids flicker on fast steps). */
export const LOADER_DELAY_MS = 150;

export interface BusyView {
  show(label: string, onCancel?: () => void): void;
  hide(): void;
}

interface Op {
  id: string;
  label: string;
  onCancel?: () => void;
}

/**
 * Delayed busy indicator. `begin` registers a slow step; the view is shown only if the step is still
 * running after `delay` ms. With several steps running the most recent label is shown. `end` removes
 * a step (hiding the view when none is left); `cancel` runs the step's cancel handler and ends it.
 */
export class DelayedBusy {
  private ops: Op[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private visible = false;

  constructor(private readonly view: BusyView, private readonly delay = LOADER_DELAY_MS) {}

  /** True while the view is shown. */
  get shown(): boolean {
    return this.visible;
  }

  /** True while any step is registered (shown or not). */
  get active(): boolean {
    return this.ops.length > 0;
  }

  begin(id: string, label: string, onCancel?: () => void): void {
    this.ops = this.ops.filter((o) => o.id !== id);
    this.ops.push({ id, label, onCancel });
    if (this.visible) return this.render();
    if (this.timer === null) {
      this.timer = setTimeout(() => {
        this.timer = null;
        if (this.ops.length) this.render();
      }, this.delay);
    }
  }

  /** Change the label of a running step (e.g. "Preparing engine…" to "Opening…"). */
  relabel(id: string, label: string): void {
    const op = this.ops.find((o) => o.id === id);
    if (!op) return;
    op.label = label;
    if (this.visible) this.render();
  }

  end(id: string): void {
    this.ops = this.ops.filter((o) => o.id !== id);
    if (this.ops.length) return this.visible ? this.render() : undefined;
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.visible) {
      this.visible = false;
      this.view.hide();
    }
  }

  /** Cancel the most recent cancellable step. Returns whether one was cancelled. */
  cancel(): boolean {
    const op = [...this.ops].reverse().find((o) => o.onCancel);
    if (!op) return false;
    op.onCancel?.();
    this.end(op.id);
    return true;
  }

  private render(): void {
    const op = this.ops[this.ops.length - 1]!;
    this.visible = true;
    this.view.show(op.label, op.onCancel ? () => void this.cancel() : undefined);
  }
}
