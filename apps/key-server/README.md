# Recto key server (task K1)

A Cloudflare Worker + D1 database that **only manages license keys**: it signs Recto license keys (format v2,
Ed25519), tracks which developers (seats), servers and domains use a subscription, and enforces the plan limits
when a key is refreshed. It does nothing else: no payments, no analytics, no file handling.

**Status: not deployed.** Everything here runs locally (Miniflare). `wrangler.toml` holds placeholders only.
Deploying, creating the real D1 database, setting secrets and attaching a route are maintainer actions (rule R13).

Design: `PLAN/license-key-server-pricing-plan-2026-12-12.md` (sections 1, 4, 4b, 5).
Implementation report: `.doc/key-server-k1-2026-12-12.md`.

## Plans

All plans unlock **all** features. The engine still has three tiers, so every key is minted with the highest
tier byte (`2`, Enterprise); task L1 collapses the engine tiers and this constant (`FULL_ACCESS_TIER` in
`src/plans.ts`) can then change in one place.

| Plan | Seats | Domains | Servers | Key validity | Domains in the key |
|---|---|---|---|---|---|
| `community` | 2 | 3 | 3 | 365 days | yes (1 to 3) |
| `dev` | 2 | 3 | 3 | 35 days | yes (1 to 3) |
| `enterprise` | unlimited | unlimited | unlimited | 35 days | **none** (unrestricted key) |

A key expires at `min(now + keyDays, subscription.period_end)`. Plans live in `src/plans.ts`.

## API

All bodies are JSON, at most 4096 bytes (413 `body_too_large` otherwise). Errors look like
`{ "error": "<machine_code>", "message": "..." }`. Responses are never cacheable.
"Bearer" means `Authorization: Bearer <token>` with the token from sign-up (Community) or from the admin endpoint.

| Method and path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `POST /v1/community` | none | `{ email, org, domains: [1..3], revenueUnder100k: true }` | `201 { token, subscriptionId, plan, periodEnd, domains, limits }` (token shown **once**) | `400` `invalid_email`, `invalid_org`, `invalid_domains`, `revenue_attestation_required`, `invalid_json`; `413` |
| `POST /v1/refresh` | Bearer | `{ deviceId, kind: "seat" \| "server" }` | `200 { key, expiresAt, plan, kind, activationId }` | `401` `missing_token`, `invalid_token`, `token_revoked`; `403` `subscription_inactive`, `subscription_expired`; `409` `seat_limit_reached`, `server_limit_reached`; `400` `invalid_kind`, `invalid_device_id`; `500` `misconfigured` |
| `GET /v1/status` | Bearer | none | `200 { plan, status, periodEnd, keyDays, limits, usage: { seats, servers }, domains, activations: [{ id, kind, firstSeen, lastSeen }] }` (`null` limit = unlimited) | `401` as above |
| `DELETE /v1/activations/:id` | Bearer | none | `200 { deleted: true, id }` | `401` as above; `404` `activation_not_found` (also for another subscription's id) |
| `POST /admin/subscriptions` | `ADMIN_TOKEN` | `{ plan: "dev" \| "enterprise", periodEnd (ISO-8601), providerRef?, domains, customerId \| (email, org) }` | `201 { token, customerId, subscriptionId, plan, periodEnd, domains, limits }` | `401` `unauthorized`; `500` `misconfigured`; `400` `invalid_plan`, `invalid_period_end`, `invalid_domains`, `domains_not_allowed`, `invalid_provider_ref`, `invalid_email`, `invalid_org`; `404` `customer_not_found` |

Other: unknown paths `404 not_found`, wrong method `405 method_not_allowed` (with `Allow`), unexpected failure
`500 internal_error` (details only in the Worker log).

Behaviour worth knowing:

- **Slots.** `refresh` counts distinct activations of the requested `kind` per subscription. A device that is
  already known re-uses its slot (only `last_seen` changes) even when the plan is full; a new device takes a slot
  with one conditional `INSERT`, so concurrent requests cannot exceed the limit. `DELETE /v1/activations/:id`
  frees a slot (the id comes from `refresh` or `status`).
- **Domains** are validated like the engine (`license/domain.rs`): lowercase exact host or `*.host`, no scheme,
  port or path, labels of at most 63 bytes. They are **not** normalised: uppercase is rejected. `dev` needs 1 to 3
  domains; `enterprise` must have none.
- **Org name** becomes the key's licensee (at most 64 bytes of UTF-8). Longer names are rejected, never truncated.
- **Lapsed subscriptions** (`status != active` or `now >= period_end`): `refresh` is refused, but `status` and
  `DELETE /v1/activations/:id` still work so the owner can see why and free slots.
- `deviceId` is chosen by the caller (1 to 200 characters), e.g. a random id the CLI stores per machine.

Example (placeholders; nothing is deployed):

```bash
curl -sS -X POST https://<worker-host>/v1/community -H 'Content-Type: application/json' \
  -d '{"email":"dev@acme.example","org":"Acme Corp","domains":["app.acme.example"],"revenueUnder100k":true}'
curl -sS -X POST https://<worker-host>/v1/refresh -H "Authorization: Bearer $RECTO_TOKEN" \
  -H 'Content-Type: application/json' -d '{"deviceId":"<random id kept on the machine>","kind":"seat"}'
```

## Key format and signing

`src/license.ts` reproduces the v2 encoder byte for byte (`pdf-editor-rust-core/src/license/format.rs` and
`issue.rs`): `"PDL\x02" | tier | expiry u64 BE | len + licensee | count + (len + domain)* | Ed25519 signature`,
base64url without padding. Signing sits behind the `Signer` interface (`src/signer.ts`); the default
implementation uses **WebCrypto Ed25519 in workerd**, importing the 32-byte seed as PKCS#8. Task L1 can replace
it with a sub-key or certificate-chain signer without touching the endpoints (`Deps.signer`).

Golden check: `test/fixtures/golden-keys.json` holds keys produced by the reference encoder
(`packages/editor/scripts/gen-test-license.mjs`) with the committed **TEST** key; the tests require the Worker to
produce them identically and verify the signatures with the TEST public key. Regenerate with
`npm run gen:golden` (see `test/fixtures/README.md`). No real private key exists in this directory.

## Database

`migrations/0001_init.sql` (timestamps are Unix seconds):

| Table | Holds |
|---|---|
| `customers` | `id, email, org, revenue_attested, created_at` |
| `subscriptions` | `id, customer_id, plan (community/dev/enterprise), status (active/past_due/canceled), provider, provider_ref, period_end, created_at` |
| `tokens` | `token_hash` (SHA-256 hex), `subscription_id, created_at, revoked_at` |
| `activations` | `id, subscription_id, kind (seat/server), device_hash, first_seen, last_seen`; unique `(subscription_id, kind, device_hash)` |
| `domains` | `subscription_id, host` |
| `audit` | `id, at, subscription_id, action, detail` (no personal data) |

## Privacy

Personal data stored: **email, organisation name and domains**, nothing else. Bearer tokens are stored only as
SHA-256 hashes (the token is shown once at creation). Device ids are stored only as SHA-256 hashes scoped to the
subscription (`sha256("recto-device-v1\n<subscriptionId>\n<deviceId>")`), so the same machine under two customers
produces unrelated values. IP addresses are not stored; `audit.detail` holds short codes such as `kind=seat`
and never an email, org, token or device id. The tests assert that no raw token, device id or key is stored and that audit rows hold no personal data. Viewer machines are never counted and
never contact this server: only the build step of a developer calls `refresh`.

## Secrets and setup (maintainer only)

Nothing below has been done. Secrets are entered by the maintainer, never by an agent or in a file:

```bash
cd apps/key-server
npx wrangler d1 create recto-key-server            # paste the printed id into wrangler.toml (database_id)
npx wrangler d1 migrations apply recto-key-server --remote
npx wrangler secret put SIGNING_KEY_SEED           # 64 hex characters: the Ed25519 seed (keygen --generate-keypair)
npx wrangler secret put ADMIN_TOKEN                # long random string (at least 16 characters)
npx wrangler deploy
```

| Secret | Meaning | If missing |
|---|---|---|
| `SIGNING_KEY_SEED` | 32-byte Ed25519 seed as 64 hex characters, same format as the `keygen` private key file | `refresh` returns `500 misconfigured` (no slot is consumed) |
| `ADMIN_TOKEN` | guards `/admin/*`; compared in constant time | every admin call returns `500 misconfigured`; shorter than 16 characters counts as missing |

Until task L1 (sub-key certificates) lands, `SIGNING_KEY_SEED` would be the **root** release key. Do not put the
root key on the Worker for real use before L1. For local runs put dummy values in `.dev.vars` (git-ignored).

## Local development and tests

```bash
cd apps/key-server
npm install            # only inside this directory
npm test               # vitest + @cloudflare/vitest-pool-workers, local D1 (Miniflare), injected clock
npm run typecheck      # tsc --noEmit
npm run gen:golden     # regenerate test/fixtures/golden-keys.json (needs node, uses the TEST key)
```

No Cloudflare account or network is needed. Tests inject the clock (`Deps.now`) and call `handle()` directly.

## Out of scope (TODO, later tasks)

- **K2** payment-provider webhooks (signature check, de-duplication, Polar adapter), turning `past_due` / `canceled`
  into state changes, creating subscriptions from payments.
- **K3** rate limiting, revocation of tokens from the provider side, token rotation and lost-token recovery,
  a privacy policy text, log hygiene review, abuse handling for repeated Community sign-ups (today the same
  email can sign up again and gets a new subscription), email verification.
- **K4** the `refresh` CLI for CI and its documentation.
- **L1** engine support for sub-key certificates and collapsing the tiers; **L3** the Community sign-up form
  (browser calls need CORS or a same-origin route, neither is configured here).
- Editing the domains of an existing subscription (today they are fixed at creation).
