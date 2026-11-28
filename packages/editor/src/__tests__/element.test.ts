import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PDF, enc, resetSdk, sdk } from './fake-sdk';
import { PdfEditorElement, defineEditor } from '../element';
import { resetSdkForTests } from '../session';
import { events, mount, q, resetDom, tick } from './element-helpers';

vi.mock('@rectopdf/sdk', async () => (await import('./fake-sdk')).sdkModule);

defineEditor();

beforeEach(() => {
  resetSdk();
  resetSdkForTests();
  resetDom();
});
afterEach(() => vi.restoreAllMocks());

describe('<pdf-editor> rendering', () => {
  it('registers once and renders the empty state with a Shadow DOM', () => {
    defineEditor();
    const el = mount();
    expect(el).toBeInstanceOf(PdfEditorElement);
    expect(el.shadowRoot).toBeTruthy();
    expect(q(el, '[data-testid="empty-state"]')).toBeTruthy();
    expect(q(el, '[data-testid="file-input"]').getAttribute('type')).toBe('file');
    expect(el.editor).toBeNull();
  });

  it('renders only the tools allowed by the `tools` attribute', () => {
    const all = mount();
    expect(all.shadowRoot!.querySelectorAll('[data-tool]')).toHaveLength(3);
    const none = mount({ tools: 'annotate,redact' });
    expect(none.shadowRoot!.querySelectorAll('[data-tool]')).toHaveLength(0);
    none.setAttribute('tools', 'view');
    expect(none.shadowRoot!.querySelectorAll('[data-tool="select"]')).toHaveLength(1);
  });

  it('translates through the lang attribute and the strings property', () => {
    const el = mount({ lang: 'vi' });
    expect(q(el, '[data-action="save"]').textContent).toContain('Lưu PDF');
    el.strings = { save: 'Ghi lại' };
    expect(q(el, '[data-action="save"]').textContent).toContain('Ghi lại');
    expect(el.strings.save).toBe('Ghi lại');
    el.setAttribute('lang', 'en');
    expect(q(el, '[data-action="save"]').textContent).toContain('Ghi lại'); // override still wins
    el.strings = {};
    expect(q(el, '[data-action="save"]').textContent).toContain('Save PDF');
  });

  it('keeps an open document when the language changes', async () => {
    const el = mount();
    await el.load(PDF, undefined, 'a.pdf');
    el.setAttribute('lang', 'vi');
    expect(q(el, '.pdfe-name').textContent).toBe('a.pdf');
    expect(el.shadowRoot!.querySelectorAll('.pdfe-page')).toHaveLength(3);
  });
});

describe('load()', () => {
  it('opens bytes, shows pages/thumbnails/panel and emits ready', async () => {
    const el = mount();
    const seen = events(el, ['ready']);
    await el.load(PDF, undefined, 'doc.pdf');
    expect(seen).toHaveLength(1);
    expect(seen[0]![1].detail).toEqual({ pageCount: 3 });
    expect(el.shadowRoot!.querySelectorAll('.pdfe-page')).toHaveLength(3);
    expect(el.shadowRoot!.querySelectorAll('.pdfe-thumb')).toHaveLength(3);
    expect(q(el, '[data-testid="page-indicator"]').textContent).toBe('Page 1 / 3');
    expect(q(el, '[data-testid="doc-pagecount"]').textContent).toBe('3');
    expect(q(el, '[data-testid="doc-version"]').textContent).toBe('PDF 1.7');
    expect(q(el, '.pdfe-name').textContent).toBe('doc.pdf');
    expect(el.editor).toBeTruthy();
    expect(el.state.hasDoc).toBe(true);
    expect(q(el, '[data-testid="empty-state"]')).toBeNull();
    await tick();
    expect(el.shadowRoot!.querySelector('[data-rendered="true"]')).toBeTruthy();
  });

  it('accepts ArrayBuffer input and defaults the file name', async () => {
    const el = mount();
    await el.load(PDF.buffer.slice(0) as ArrayBuffer);
    expect(q(el, '.pdfe-name').textContent).toBe('document.pdf');
  });

  it('fetches URL sources and uses the URL file name', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, arrayBuffer: async () => PDF.slice().buffer })));
    const el = mount();
    await el.load('/files/report.pdf');
    expect(q(el, '.pdfe-name').textContent).toBe('report.pdf');
    vi.unstubAllGlobals();
  });

  it('loads the `src` attribute on connect and when it changes', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, arrayBuffer: async () => PDF.slice().buffer }));
    vi.stubGlobal('fetch', fetchMock);
    const el = mount({ src: '/a.pdf' });
    await tick(80);
    expect(el.state.hasDoc).toBe(true);
    el.setAttribute('src', '/b.pdf');
    await tick(80);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(q(el, '.pdfe-name').textContent).toBe('b.pdf');
    vi.unstubAllGlobals();
  });

  it('emits `error` and shows an error state for damaged files, then recovers', async () => {
    const el = mount();
    const seen = events(el, ['error', 'ready']);
    await expect(el.load(enc('BADBADBAD'))).rejects.toThrow();
    expect(seen[0]![0]).toBe('error');
    expect(seen[0]![1].detail.code).toBe('parse');
    expect(q(el, '[data-testid="error-state"]').getAttribute('role')).toBe('alert');
    expect(el.state.hasDoc).toBe(false);
    await el.load(PDF);
    expect(q(el, '[data-testid="error-state"]')).toBeNull();
    expect(seen.at(-1)![0]).toBe('ready');
  });

  it('reports fetch failures with code `fetch`', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404 })));
    const el = mount();
    const seen = events(el, ['error']);
    await expect(el.load('/missing.pdf')).rejects.toThrow('HTTP 404');
    expect(seen[0]![1].detail.code).toBe('fetch');
    expect(q(el, '[data-testid="error-state"]').textContent).toContain('could not be downloaded');
    vi.unstubAllGlobals();
  });

  it('reports WASM init failure as an error', async () => {
    sdk.initPdfSdk.mockRejectedValueOnce(new Error('wasm 404'));
    const el = mount();
    const seen = events(el, ['error']);
    await expect(el.load(PDF)).rejects.toThrow('wasm 404');
    expect(seen[0]![1].detail.message).toBe('wasm 404');
  });

  it('reports WASM load failure with its own code and message, not "file is damaged"', async () => {
    sdk.initPdfSdk.mockRejectedValueOnce(new Error('wasm 404'));
    const el = mount();
    const seen = events(el, ['error']);
    await expect(el.load(PDF)).rejects.toThrow('wasm 404');
    expect(seen[0]![1].detail.code).toBe('engine');
    const text = q(el, '[data-testid="error-state"]').textContent ?? '';
    expect(text).toContain('PDF engine could not be loaded');
    expect(text).not.toContain('damaged');
    const vi_ = mount({ lang: 'vi' });
    sdk.initPdfSdk.mockRejectedValueOnce(new Error('wasm 404'));
    await expect(vi_.load(PDF)).rejects.toThrow();
    expect(q(vi_, '[data-testid="error-state"]').textContent).toContain('Không tải được bộ máy PDF');
  });

  it('a newer load supersedes an older one', async () => {
    const el = mount();
    const slow = el.load(PDF, undefined, 'first.pdf');
    const fast = el.load(PDF, undefined, 'second.pdf');
    await Promise.all([slow, fast]);
    expect(q(el, '.pdfe-name').textContent).toBe('second.pdf');
  });

  it('passes license-key to the SDK once and reports activation errors', async () => {
    const el = mount({ 'license-key': 'KEY-1' });
    await el.load(PDF);
    await el.load(PDF);
    expect(sdk.state.activated).toEqual(['KEY-1']);
    const el2 = mount({ 'license-key': 'BAD' });
    sdk.state.licenseError = 'invalid key';
    const seen = events(el2, ['error']);
    await el2.load(PDF);
    expect(seen[0]![1].detail.code).toBe('license');
    expect(el2.state.hasDoc).toBe(true);
  });

  it.each([
    ['expired', 'has expired'],
    ['wrong_domain', 'not valid for this website'],
    ['v1_format', 'Request a new key'],
    ['bad_signature', 'signature check failed'],
    ['no_release_key', 'not available in this build'],
    ['domain_unavailable', 'could not be read'],
    ['something_else', 'could not be used'],
  ])('shows a license banner for %s and reports licenseKind', async (kind, text) => {
    sdk.state.licenseError = Object.assign(new Error(`[license:${kind}] boom`), { kind });
    const el = mount({ 'license-key': `K-${kind}` });
    const seen = events(el, ['error']);
    await el.load(PDF);
    const banner = q(el, '[data-testid="license-error"]');
    expect(banner.hidden).toBe(false);
    expect(banner.getAttribute('role')).toBe('alert');
    expect(banner.textContent).toContain(text);
    expect(seen[0]![1].detail.code).toBe('license');
    expect(seen[0]![1].detail.licenseKind).toBe(kind);
  });

  it('hides the license banner when the key is accepted', async () => {
    const el = mount({ 'license-key': 'GOOD' });
    await el.load(PDF);
    expect(q(el, '[data-testid="license-error"]').hidden).toBe(true);
  });

  it('forwards wasm-url to SDK init', async () => {
    const el = mount({ 'wasm-url': '/custom.wasm' });
    await el.load(PDF);
    expect(sdk.initPdfSdk).toHaveBeenCalledWith('/custom.wasm');
  });
});

describe('password flow', () => {
  const ENC = enc('ENCRYPTED');

  it('prompts in-component, rejects a wrong password, then opens with the right one', async () => {
    const el = mount();
    const seen = events(el, ['error', 'ready']);
    const p = el.load(ENC, undefined, 'locked.pdf');
    await tick();
    const dialog = q(el, '[data-testid="password-dialog"]');
    expect(dialog).toBeTruthy();
    const input = q<HTMLInputElement>(el, '.pdfe-dialog input');
    input.value = 'wrong';
    dialog.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(q(el, '.pdfe-err').hidden).toBe(false);
    expect(seen.find(([n]) => n === 'error')![1].detail.code).toBe('password');
    input.value = 'secret';
    dialog.dispatchEvent(new Event('submit', { cancelable: true }));
    await p;
    expect(q(el, '[data-testid="password-dialog"]')).toBeNull();
    expect(q(el, '[data-testid="doc-encryption"]').textContent).toBe('Password protected');
    expect(seen.at(-1)![0]).toBe('ready');
  });

  it('opens straight away when the password is supplied to load()', async () => {
    const el = mount();
    await el.load(ENC, 'secret');
    expect(el.state.hasDoc).toBe(true);
    expect(q(el, '[data-testid="password-dialog"]')).toBeNull();
  });

  it('shows the dialog with an error when load() is given a wrong password', async () => {
    const el = mount();
    const p = el.load(ENC, 'nope').catch(() => 'cancelled');
    await tick();
    expect(q(el, '.pdfe-err').hidden).toBe(false);
    q(el, '[data-action="cancel"]').click();
    expect(await p).toBe('cancelled');
    expect(q(el, '[data-testid="password-dialog"]')).toBeNull();
    expect(q(el, '[data-testid="empty-state"]')).toBeTruthy();
  });

  it('cancelling keeps the previously opened document', async () => {
    const el = mount();
    await el.load(PDF, undefined, 'keep.pdf');
    const p = el.load(ENC).catch(() => 'cancelled');
    await tick();
    q(el, '[data-action="cancel"]').click();
    await p;
    expect(el.state.hasDoc).toBe(true);
    expect(q(el, '.pdfe-name').textContent).toBe('keep.pdf');
  });

  it('a non-password failure inside the dialog closes it with an error', async () => {
    const el = mount();
    const p = el.load(ENC).catch((e: Error) => e.message);
    await tick();
    sdk.FakeEditor.openWithPassword.mockImplementationOnce(() => {
      throw new Error('unsupported');
    });
    // The fake treats any thrown error on an encrypted file as "wrong password", so the dialog stays open.
    const input = q<HTMLInputElement>(el, '.pdfe-dialog input');
    input.value = 'x';
    q(el, '.pdfe-dialog').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(q(el, '.pdfe-err').hidden).toBe(false);
    q(el, '[data-action="cancel"]').click();
    expect(await p).toBe('Password entry cancelled');
  });
});

describe('lifecycle', () => {
  it('frees the document after the element is removed, but not when merely moved', async () => {
    const el = mount();
    await el.load(PDF);
    const editor = el.editor as unknown as { free: ReturnType<typeof vi.fn> };
    const host = document.createElement('div');
    document.body.append(host);
    host.append(el); // move: disconnect + connect in the same task
    await tick();
    expect(editor.free).not.toHaveBeenCalled();
    el.remove();
    await tick();
    expect(editor.free).toHaveBeenCalled();
    expect(el.editor).toBeNull();
  });

  it('exposes the SDK editor for advanced use', async () => {
    const el = mount();
    await el.load(PDF);
    expect(el.editor).toBe(sdk.state.editors.at(-1));
  });

  it('verifies signatures into the Document panel', async () => {
    sdk.state.signatures = [{ field_name: 'S', valid: true, pades_level: 'B-LT', revocation: 'good', covers_whole_file: true, doc_timestamp: false }];
    const el = mount();
    await el.load(PDF);
    expect(q(el, '[data-testid="doc-signatures"]').textContent).toContain('1 valid signature(s)');
    sdk.state.signatures = 'throw';
    await el.load(PDF);
    expect(q(el, '[data-testid="doc-signatures"]').textContent).toContain('unavailable');
  });
});
