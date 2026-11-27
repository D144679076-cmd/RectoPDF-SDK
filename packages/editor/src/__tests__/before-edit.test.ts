import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PDF, resetSdk, sdk } from './fake-sdk';
import { defineEditor } from '../element';
import { EditGate, sha256Hex } from '../gate';
import { resetSdkForTests } from '../session';
import { events, mount, q, resetDom, tick } from './element-helpers';
import type { PdfEditorElement } from '../element';

vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule);

defineEditor();

beforeEach(() => {
  resetSdk();
  resetSdkForTests();
  resetDom();
});

const mouse = (el: Element, type: string, x: number, y: number) =>
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));

async function open(hook: PdfEditorElement['beforeEdit'], bytes: Uint8Array = PDF): Promise<PdfEditorElement> {
  const el = mount();
  el.beforeEdit = hook;
  await el.load(bytes, undefined, 'x.pdf');
  q(el, '[data-tool="text"]').click();
  await tick();
  return el;
}

const clickBlock = async (el: PdfEditorElement) => {
  mouse(q(el, '.pdfe-page[data-page="0"]'), 'mousedown', 20, 800 - 702);
  await tick();
};
const opened = () => sdk.state.textCalls.includes('open(1)');

describe('beforeEdit hook', () => {
  it('is not required: editing works without a hook', async () => {
    const el = await open(null);
    await clickBlock(el);
    expect(opened()).toBe(true);
  });

  it('is called once with the SHA-256 of the file and the file name, then cached when allowed', async () => {
    const hook = vi.fn(async () => true);
    const el = await open(hook);
    await clickBlock(el);
    expect(opened()).toBe(true);
    expect(hook).toHaveBeenCalledTimes(1);
    expect(hook).toHaveBeenCalledWith({ docHash: await sha256Hex(PDF), fileName: 'x.pdf' });
    expect(await sha256Hex(PDF)).toMatch(/^[0-9a-f]{64}$/);
    q(el, '[data-action="text-cancel"]').click();
    await clickBlock(el);
    expect(hook).toHaveBeenCalledTimes(1);
  });

  it('accepts a synchronous hook', async () => {
    const el = await open(() => true);
    await clickBlock(el);
    expect(opened()).toBe(true);
  });

  it('false: stays read-only, emits edit-blocked (denied) and does not ask again', async () => {
    const hook = vi.fn(async () => false);
    const el = await open(hook);
    const seen = events(el, ['edit-blocked']);
    await clickBlock(el);
    await clickBlock(el);
    expect(opened()).toBe(false);
    expect(hook).toHaveBeenCalledTimes(1);
    expect(seen.length).toBe(2);
    expect(seen[0]![1].detail).toMatchObject({ reason: 'denied', fileName: 'x.pdf' });
    expect(seen[0]![1].detail.docHash).toMatch(/^[0-9a-f]{64}$/);
    expect(el.state.dirty).toBe(false);
  });

  it('throw: stays read-only, emits edit-blocked (error) and retries on the next attempt', async () => {
    const boom = new Error('network');
    let fail = true;
    const hook = vi.fn(async () => {
      if (fail) throw boom;
      return true;
    });
    const el = await open(hook);
    const seen = events(el, ['edit-blocked']);
    await clickBlock(el);
    expect(opened()).toBe(false);
    expect(seen[0]![1].detail).toMatchObject({ reason: 'error', error: boom });
    fail = false;
    await clickBlock(el);
    expect(opened()).toBe(true);
    expect(hook).toHaveBeenCalledTimes(2);
  });

  it('a non-true answer (undefined) counts as blocked', async () => {
    const el = await open((() => undefined) as never);
    await clickBlock(el);
    expect(opened()).toBe(false);
  });

  it('re-opening the same document asks again with the same hash (the host dedupes)', async () => {
    const hook = vi.fn(async () => true);
    const el = await open(hook);
    await clickBlock(el);
    await el.load(PDF, undefined, 'x.pdf');
    q(el, '[data-tool="text"]').click();
    await clickBlock(el);
    expect(hook).toHaveBeenCalledTimes(2);
    expect(hook.mock.calls[0]![0].docHash).toBe(hook.mock.calls[1]![0].docHash);
  });

  it('a different document gets a different hash', async () => {
    const hook = vi.fn(async () => true);
    const el = await open(hook);
    await clickBlock(el);
    await el.load(new Uint8Array([37, 80, 68, 70, 45, 49]), undefined, 'y.pdf');
    q(el, '[data-tool="text"]').click();
    await clickBlock(el);
    expect(hook.mock.calls[0]![0].docHash).not.toBe(hook.mock.calls[1]![0].docHash);
  });

  it('a pending hook is shared by rapid clicks (one call)', async () => {
    let release: (v: boolean) => void = () => undefined;
    const hook = vi.fn(() => new Promise<boolean>((r) => (release = r)));
    const el = await open(hook);
    await clickBlock(el);
    await clickBlock(el);
    expect(hook).toHaveBeenCalledTimes(1);
    release(true);
    await tick();
    expect(opened()).toBe(true);
  });
});

describe('EditGate', () => {
  it('reports an error when crypto.subtle is missing', async () => {
    const blocked = vi.fn();
    const gate = new EditGate(PDF, () => 'a.pdf', () => () => true, blocked);
    const real = globalThis.crypto;
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true });
    try {
      expect(await gate.check()).toBe(false);
    } finally {
      Object.defineProperty(globalThis, 'crypto', { value: real, configurable: true });
    }
    expect(blocked).toHaveBeenCalledWith(expect.objectContaining({ reason: 'error' }));
  });
});
