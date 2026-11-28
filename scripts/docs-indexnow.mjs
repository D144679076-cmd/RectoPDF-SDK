#!/usr/bin/env node
/**
 * Notify IndexNow (Bing, Yandex, Seznam, Naver; Bing feeds ChatGPT search and Copilot) that the live
 * product site changed. Reads the live sitemap and submits every URL. Run after a production deploy:
 *
 *   node scripts/docs-indexnow.mjs            # all sitemap URLs
 *   node scripts/docs-indexnow.mjs /pricing   # only the given paths
 *
 * The key file docs/public/<KEY>.txt must be deployed first (IndexNow fetches it to verify ownership).
 */
const HOST = 'recto.lynx-lab.org';
const KEY = 'b548e16dd6e565de9bd3e7b5ce51d529';

let urls = process.argv.slice(2).map((p) => `https://${HOST}${p.startsWith('/') ? p : `/${p}`}`);
if (urls.length === 0) {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`docs-indexnow: submitted ${urls.length} URLs -> HTTP ${res.status}`);
if (res.status >= 400) process.exit(1);
