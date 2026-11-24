import { describe, expect, it, vi } from 'vitest';
import { downloadBytes, fetchBytes, fileNameFromUrl, readFileBytes } from '../io';

describe('io', () => {
  it('extracts file names from URLs', () => {
    expect(fileNameFromUrl('/files/My%20Doc.pdf?x=1#p')).toBe('My Doc.pdf');
    expect(fileNameFromUrl('https://x.test/')).toBe('');
    expect(fileNameFromUrl('http://[bad')).toBe('');
  });

  it('fetches bytes and throws on HTTP errors', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, arrayBuffer: async () => new Uint8Array([1, 2]).buffer })));
    expect([...(await fetchBytes('/a'))]).toEqual([1, 2]);
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404 })));
    await expect(fetchBytes('/b')).rejects.toThrow('HTTP 404');
    vi.unstubAllGlobals();
  });

  it('reads blobs via arrayBuffer() or FileReader', async () => {
    const blob = new Blob([new Uint8Array([7, 8])]);
    expect([...(await readFileBytes(blob))]).toEqual([7, 8]);
    const legacy = { arrayBuffer: undefined } as unknown as Blob;
    class FR {
      result: ArrayBuffer | null = null;
      error = null;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      readAsArrayBuffer() {
        this.result = new Uint8Array([9]).buffer;
        this.onload?.();
      }
    }
    vi.stubGlobal('FileReader', FR);
    expect([...(await readFileBytes(legacy))]).toEqual([9]);
    class FRBad extends FR {
      readAsArrayBuffer() {
        this.onerror?.();
      }
    }
    vi.stubGlobal('FileReader', FRBad);
    await expect(readFileBytes(legacy)).rejects.toBeNull();
    vi.unstubAllGlobals();
  });

  it('downloads via an anchor with a blob URL and revokes it later', () => {
    vi.useFakeTimers();
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const host = document.createElement('div');
    let clicked: HTMLAnchorElement | null = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked = this;
    });
    downloadBytes(new Uint8Array([1]), 'a.pdf', host);
    expect(create).toHaveBeenCalled();
    expect(clicked!.getAttribute('download')).toBe('a.pdf');
    expect(clicked!.getAttribute('href')).toBe('blob:x');
    expect(host.children).toHaveLength(0);
    vi.advanceTimersByTime(10_001);
    expect(revoke).toHaveBeenCalledWith('blob:x');
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
});
