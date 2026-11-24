import { h } from './dom';

/** Fetch a URL as bytes; throws on HTTP errors. */
export async function fetchBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} while fetching ${url}`);
  return new Uint8Array(await res.arrayBuffer());
}

/** Last path segment of a URL (query/hash stripped), or `''`. */
export function fileNameFromUrl(url: string): string {
  try {
    const u = new URL(url, typeof location !== 'undefined' ? location.href : 'http://localhost/');
    const seg = u.pathname.split('/').filter(Boolean).pop() ?? '';
    return decodeURIComponent(seg);
  } catch {
    return '';
  }
}

/** Read a `File` into bytes (FileReader fallback for older engines). */
export function readFileBytes(file: Blob): Promise<Uint8Array> {
  if (typeof file.arrayBuffer === 'function') return file.arrayBuffer().then((b) => new Uint8Array(b));
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(new Uint8Array(r.result as ArrayBuffer));
    r.onerror = () => reject(r.error);
    r.readAsArrayBuffer(file);
  });
}

/** Trigger a browser download of `bytes` as `name` via a Blob URL anchor. */
export function downloadBytes(bytes: Uint8Array, name: string, host: ParentNode): void {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { attrs: { href: url, download: name, hidden: true } });
  host.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
