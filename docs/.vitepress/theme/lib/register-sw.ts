/** Registers the offline service worker (see scripts/docs-sw.mjs). Safe to call repeatedly; no-op without support. */
export function registerSW(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (location.hostname === 'localhost' && location.port === '5173') return; // dev server
  void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
}
