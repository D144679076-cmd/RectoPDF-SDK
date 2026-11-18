import { describe, it, expect } from 'vitest';
import { buildSignOptionsJson, bytesToBase64, type SignOptions } from '../signing';

describe('bytesToBase64', () => {
  it('encodes known vectors', () => {
    expect(bytesToBase64(new Uint8Array([]))).toBe('');
    expect(bytesToBase64(new Uint8Array([0x61]))).toBe('YQ==');
    expect(bytesToBase64(new Uint8Array([0x61, 0x62]))).toBe('YWI=');
    expect(bytesToBase64(new Uint8Array([1, 2, 3]))).toBe('AQID');
    expect(bytesToBase64(new Uint8Array([255, 255, 255]))).toBe('////');
    expect(bytesToBase64(new Uint8Array([0xfb, 0xff]))).toBe('+/8=');
  });

  it('round-trips every byte value through the standard alphabet', () => {
    const all = new Uint8Array(256).map((_, i) => i);
    const b64 = bytesToBase64(all);
    // Decode with atob (node ≥16 provides it) and compare.
    const decoded = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    expect(Array.from(decoded)).toEqual(Array.from(all));
  });
});

describe('buildSignOptionsJson', () => {
  it('builds minimal options with only the required rect', () => {
    const json = buildSignOptionsJson({ rect: [10, 20, 30, 40] });
    expect(JSON.parse(json)).toEqual({ rect: [10, 20, 30, 40] });
  });

  it('maps camelCase fields to the snake_case wasm schema', () => {
    const options: SignOptions = {
      rect: [72, 720, 300, 760],
      fieldName: 'Contract',
      pageIndex: 1,
      reason: 'I approve "v2"\nsigned',
      location: 'Hanoi',
      contactInfo: 'a@b.c',
      ltv: true,
      tsaUrl: 'http://tsa.test/rfc3161',
      padesLevel: 'B-LT',
    };
    const parsed = JSON.parse(buildSignOptionsJson(options));
    expect(parsed).toEqual({
      rect: [72, 720, 300, 760],
      field_name: 'Contract',
      page_index: 1,
      reason: 'I approve "v2"\nsigned',
      location: 'Hanoi',
      contact_info: 'a@b.c',
      ltv: true,
      tsa_url: 'http://tsa.test/rfc3161',
      pades_level: 'B-LT',
    });
  });

  it('base64-encodes DER byte arrays and passes strings through', () => {
    const json = buildSignOptionsJson({
      rect: [1, 2, 3, 4],
      ltvCrls: [new Uint8Array([1, 2, 3])],
      ltvOcsps: ['AQID'], // already base64
      chainCerts: [new Uint8Array([255]), new Uint8Array([0, 0])],
    });
    const parsed = JSON.parse(json);
    expect(parsed.ltv_crls).toEqual(['AQID']);
    expect(parsed.ltv_ocsps).toEqual(['AQID']);
    expect(parsed.chain_certs).toEqual(['/w==', 'AAA=']);
  });

  it('omits absent optional fields entirely', () => {
    const parsed = JSON.parse(buildSignOptionsJson({ rect: [1, 2, 3, 4], fieldName: 'S' }));
    expect(parsed).toEqual({ rect: [1, 2, 3, 4], field_name: 'S' });
    expect(parsed).not.toHaveProperty('ltv');
    expect(parsed).not.toHaveProperty('tsa_url');
    expect(parsed).not.toHaveProperty('pades_level');
  });

  it('throws when rect is missing or malformed', () => {
    expect(() => buildSignOptionsJson({} as SignOptions)).toThrow(/rect/);
    expect(() => buildSignOptionsJson({ rect: [1, 2, 3] as never })).toThrow(/rect/);
    expect(() => buildSignOptionsJson({ rect: ['a', 2, 3, 4] as never })).toThrow(/rect/);
  });

  it('escapes strings so injected quotes cannot break the JSON', () => {
    const parsed = JSON.parse(buildSignOptionsJson({ rect: [1, 2, 3, 4], reason: '","ltv":true,"x":"' }));
    expect(parsed.reason).toBe('","ltv":true,"x":"');
    expect(parsed).not.toHaveProperty('ltv');
  });
});
