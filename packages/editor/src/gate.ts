/** Argument of the host's `beforeEdit` hook. */
export interface BeforeEditContext {
  /** Lowercase hex SHA-256 of the opened file's bytes. */
  docHash: string;
  /** Name of the opened file, when known. */
  fileName?: string;
}

/** Host hook: resolve `true` to allow editing the open document, `false` to keep it read-only. */
export type BeforeEditHook = (ctx: BeforeEditContext) => Promise<boolean> | boolean;

/** `detail` of the `edit-blocked` event. */
export interface EditBlockedDetail {
  /** `denied`: the hook returned false; `error`: the hook threw/rejected (or the hash could not be computed). */
  reason: 'denied' | 'error';
  docHash: string;
  fileName?: string;
  /** The thrown value when `reason` is `error`. */
  error?: unknown;
}

/** Hex SHA-256 of `bytes` via `crypto.subtle` (needs a secure context). */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('crypto.subtle is unavailable (secure context required)');
  const digest = await subtle.digest('SHA-256', bytes as BufferSource);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Per-document gate in front of the first edit. Calls the host hook at most once while it
 * answers (`true` is cached, `false` is cached), and retries after a thrown error.
 */
export class EditGate {
  private state: 'idle' | 'allowed' | 'blocked' = 'idle';
  private pending: Promise<boolean> | null = null;
  private hash: string | null = null;

  constructor(
    private readonly bytes: Uint8Array,
    private readonly fileName: () => string,
    private readonly hook: () => BeforeEditHook | null | undefined,
    private readonly onBlocked: (d: EditBlockedDetail) => void,
  ) {}

  /** `true` when editing may proceed right now, `false` when blocked, else a promise of either. */
  check(): boolean | Promise<boolean> {
    const hook = this.hook();
    if (typeof hook !== 'function' || this.state === 'allowed') return true;
    if (this.state === 'blocked') {
      this.onBlocked({ reason: 'denied', docHash: this.hash ?? '', fileName: this.fileName() || undefined });
      return false;
    }
    this.pending ??= this.ask(hook).finally(() => {
      this.pending = null;
    });
    return this.pending;
  }

  private async ask(hook: BeforeEditHook): Promise<boolean> {
    const fileName = this.fileName() || undefined;
    try {
      this.hash ??= await sha256Hex(this.bytes);
      const ok = (await hook({ docHash: this.hash, fileName })) === true;
      this.state = ok ? 'allowed' : 'blocked';
      if (!ok) this.onBlocked({ reason: 'denied', docHash: this.hash, fileName });
      return ok;
    } catch (error) {
      this.onBlocked({ reason: 'error', docHash: this.hash ?? '', fileName, error });
      return false;
    }
  }
}
