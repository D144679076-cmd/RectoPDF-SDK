# recto-quota — quota Worker for the Recto Free web app

Cloudflare Worker + KV that enforces **3 edited files per day per visitor** for the hosted Free app (`/recto/app` on the website). The `<pdf-editor>` npm package contains no quota logic: the page registers a `beforeEdit` hook that calls this Worker.

## API

| Method and path | Description |
|---|---|
| `POST /quota/claim` | Body `{ "docHash": "<64 hex chars>" }` (SHA-256 of the file). Response `{ allowed, remaining, used, limit: 3, resetAt }`. |
| `GET /quota/health` | `{ "ok": true }`. |

Status codes: `400` bad input (docHash not 64 hex chars, invalid JSON, body over 1 KB, no `CF-Connecting-IP`), `403` origin not allowed, `405` wrong method, `429` rate limited (`Retry-After: 60`), `500` no `QUOTA_SALT` configured (the app must treat every non-200 as "editing refused": fail-closed).

Rules:

- Key `q:<YYYY-MM-DD>:<sha256(QUOTA_SALT + ip)>` (UTC day) holds the list of `docHash`es edited that day; TTL 48 h.
- Claiming a `docHash` already in the list is allowed and does not use quota (re-editing the same file the same day). A new `docHash` is allowed while fewer than 3 are stored.
- CORS: only origins listed in `ALLOWED_ORIGINS` (comma-separated, exact `https://host`) get CORS headers; others get `403`, including for the `OPTIONS` preflight. A request without an `Origin` header is also rejected.
- Rate limit: at most 30 claims per IP-hash per minute (`r:<minute>:<ip-hash>` counter, TTL 120 s). **KV is eventually consistent and has no atomic increment, so concurrent requests can slip past both the rate limit and the daily count. Both limits are approximate by design.** For a hard guarantee, move the counters to a Durable Object.

## Privacy note

The visitor IP is read from `CF-Connecting-IP`, hashed together with a secret salt and used only inside KV keys. Raw IPs are never stored or logged. Values contain only SHA-256 hashes of files edited that day (no names, no content, no PDF bytes ever reach the Worker). Everything expires after 48 hours. Without the secret salt the hashes cannot be reversed by brute-forcing the IPv4 space, so keep `QUOTA_SALT` secret and do not reuse it elsewhere. Mention this in the site's privacy policy.

## Local tests (no Cloudflare account)

```bash
cd apps/quota-worker
npm install          # only here; never at packages/ root
npm test             # @cloudflare/vitest-pool-workers + Miniflare, local KV, injected clock
npm run typecheck
```

## Deploy (Phase 2, maintainer only)

Nothing here has been deployed. Steps:

1. `cd apps/quota-worker && npx wrangler login` (you enter credentials yourself).
2. `npx wrangler kv namespace create QUOTA_KV` and copy the printed `id` into `wrangler.toml` (`[[kv_namespaces]] id`). Optionally create a preview namespace for `preview_id`.
3. Set `ALLOWED_ORIGINS` in `wrangler.toml` to the site origin(s), e.g. `https://yourdomain.com` (no trailing path).
4. Generate and set the secret salt: `openssl rand -hex 32 | npx wrangler secret put QUOTA_SALT`.
5. Add a route in `wrangler.toml` so the Worker answers on the site's domain, e.g. `routes = [{ pattern = "yourdomain.com/quota/*", zone_name = "yourdomain.com" }]` (the domain must be on your Cloudflare account), then `npx wrangler deploy`.
6. Smoke test: `curl https://yourdomain.com/quota/health` returns `{"ok":true}`.
7. In the website repo set `QUOTA_URL` in `src/data/recto.ts` to `https://yourdomain.com` (the page appends `/quota/claim`), and set `FREE_APP_LICENSE_KEY` to a Pro key domain-locked to the site (see `docs/guide/licensing.md`, `keygen`). Rebuild and deploy the site.

Changing the salt resets everyone's quota for the day. Rotating it is the way to "forget" all visitors.
