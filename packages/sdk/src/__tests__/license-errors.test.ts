import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PdfError, PdfLicenseError, toLicenseError } from '../errors';
import { activateLicense } from '../license';

const wasm = vi.hoisted(() => ({ activate_license: vi.fn() }));
vi.mock('../_wasm', () => ({ getWasm: () => wasm }));

const KINDS = [
  'malformed', 'v1_format', 'bad_signature', 'expired', 'wrong_domain', 'domain_unavailable', 'already_activated', 'no_release_key',
] as const;

describe('toLicenseError', () => {
  it.each(KINDS)('maps [license:%s] to a typed error with a stable code', (kind) => {
    const e = toLicenseError(new Error(`[license:${kind}] something readable`));
    expect(e).toBeInstanceOf(PdfLicenseError);
    expect(e).toBeInstanceOf(PdfError);
    expect(e.kind).toBe(kind);
    expect(e.code).toBe(`license_${kind}`);
    expect(e.message).toBe('something readable');
    expect(e.name).toBe('PdfLicenseError');
  });

  it('keeps the v1 hint and wrong-domain details in the message', () => {
    const v1 = toLicenseError('[license:v1_format] license key format v1 is no longer supported; request a new key');
    expect(v1.kind).toBe('v1_format');
    expect(v1.message).toContain('request a new key');
    const wd = toLicenseError(new Error("[license:wrong_domain] license key is not valid for host 'evil.test' (licensed: a.com)"));
    expect(wd.message).toContain('evil.test');
  });

  it('tolerates an "Error: " prefix from JsError stringification', () => {
    expect(toLicenseError('Error: [license:expired] license key expired').kind).toBe('expired');
  });

  it('falls back to kind "unknown" for unrecognised messages and kinds', () => {
    expect(toLicenseError(new Error('boom')).kind).toBe('unknown');
    expect(toLicenseError(new Error('[license:martian] x')).kind).toBe('unknown');
    expect(toLicenseError(42).code).toBe('license_unknown');
  });

  it('returns an existing PdfLicenseError unchanged', () => {
    const e = new PdfLicenseError('expired', 'x');
    expect(toLicenseError(e)).toBe(e);
  });
});

describe('activateLicense', () => {
  beforeEach(() => {
    wasm.activate_license.mockReset();
  });

  it('throws PdfLicenseError for engine rejections', () => {
    wasm.activate_license.mockImplementation(() => {
      throw new Error('[license:expired] license key expired');
    });
    let caught: unknown;
    try {
      activateLicense('K', 1);
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(PdfLicenseError);
    expect((caught as PdfLicenseError).kind).toBe('expired');
  });

  it('passes key and clock through on success', () => {
    wasm.activate_license.mockImplementation(() => undefined);
    activateLicense('K', 123);
    expect(wasm.activate_license).toHaveBeenCalledWith('K', 123);
  });
});
