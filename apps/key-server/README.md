# Recto key server (tasks K1 and K2)

A Cloudflare Worker + D1 database that **only manages license keys**: it signs Recto license keys (format v2,
Ed25519), tracks which developers (seats), servers and domains use a subscription, and enforces the plan limits
when a key is refreshed. It does nothing else: no payments, no analytics, no file handling.

**Status: not deployed.** Everything here runs locally (Miniflare). `wrangler.toml` holds placeholders only.
Deploying, creating the real D1 database, setting secrets and attaching a route are maintainer actions (rule R13).

Design: `PLAN/license-key-server-pricing-plan-2026-12-12.md` (sections 1, 4, 4b, 5).
Implementation reports: `.doc/key-server-k1-2026-12-12.md` (keys, limits), `.doc/key-server-k2-2026-12-12.md`
(payment webhooks, Polar adapter, token hand-over, domains).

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
| `POST /v1/refresh` | Bearer | `{ deviceId, kind: "seat" \| "server" }` | `200 { key, expiresAt, plan, kind, activationId }` | `401` `missing_token`, `invalid_token`, `token_revoked`; `403` `subscription_inactive`, `subscription_expired`; `409` `seat_limit_reached`, `server_limit_reached`, `domains_required`; `400` `invalid_kind`, `invalid_device_id`; `500` `misconfigured` |
| `GET /v1/status` | Bearer | none | `200 { plan, status, periodEnd, keyDays, limits, usage: { seats, servers }, domains, activations: [{ id, kind, firstSeen, lastSeen }] }` (`null` limit = unlimited) | `401` as above |
| `DELETE /v1/activations/:id` | Bearer | none | `200 { deleted: true, id }` | `401` as above; `404` `activation_not_found` (also for another subscription's id) |
| `PUT /v1/domains` | Bearer | `{ domains: [1..3] }` (replaces the whole list) | `200 { domains, limits }` | `401` as above; `400` `invalid_domains`, `domains_not_allowed` (enterprise), `invalid_json`; `413` |
| `POST /webhook/:provider` | provider signature | the provider's raw webhook (see "Payment webhooks") | `200 { received: true, outcome }` or `{ received: true, duplicate: true }` | `401` `invalid_signature`; `404` `unknown_provider`; `413`; `500` `misconfigured` |
| `POST /admin/subscriptions/:id/token` | `ADMIN_TOKEN` | none | `200 { token, subscriptionId, revokedTokens }` (token shown **once**) | `401` `unauthorized`; `404` `subscription_not_found`; `500` `misconfigured` |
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
- **Domains.** `PUT /v1/domains` replaces the list (same validation, limit 3 for `community` and `dev`; `enterprise`
  is always `400 domains_not_allowed` because its keys are unrestricted). It applies to keys issued from then on.
  A `community` or `dev` key without a domain list would be unrestricted, so `refresh` answers
  `409 domains_required` (no key, no slot consumed) while the list is empty. Subscriptions created by a payment
  webhook start with no domains, so the customer sets them once with `PUT /v1/domains`.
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

`migrations/0002_billing.sql` (task K2):

| Change | Holds |
|---|---|
| `customers.provider`, `customers.provider_ref` | the payment provider's customer id (unique per provider); NULL for community/manual customers |
| `subscriptions.provider_ref` (K1 column) | for webhook rows, the provider's subscription id; unique per provider (`manual`/`community` rows excluded) |
| `subscriptions.provider_status` | the provider's state as `active`, `canceled_at_period_end`, `past_due`, `paused`, `pending` or `ended`; informational, never used for access |
| `subscriptions.provider_product_ref`, `last_event_ms` | product id of the last applied event; time of that event in epoch **milliseconds** (orders events) |
| `webhook_events` | `provider, event_id` (unique), `event_type, subscription_id, received_at, outcome`. No payload, email or name |

`subscriptions.status` keeps its K1 meaning, "may get keys": `active` (entitled until `period_end`), `past_due`
(on hold: not yet paid, paused, failed first payment) and `canceled` (ended).

## Privacy

Personal data stored: **email, organisation name and domains**, plus the payment provider's customer and
subscription ids for paying customers (no card or billing data; those stay at the provider), nothing else. Bearer tokens are stored only as
SHA-256 hashes (the token is shown once at creation). Device ids are stored only as SHA-256 hashes scoped to the
subscription (`sha256("recto-device-v1\n<subscriptionId>\n<deviceId>")`), so the same machine under two customers
produces unrelated values. IP addresses are not stored; `audit.detail` holds short codes such as `kind=seat`
and never an email, org, token or device id. The tests assert that no raw token, device id or key is stored and that audit rows hold no personal data. Viewer machines are never counted and
never contact this server: only the build step of a developer calls `refresh`. Webhook payloads are never stored
(`webhook_events` holds ids and the outcome only), and the plaintext token of a new customer exists only in memory
for the delivery call: it is never logged or written.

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
| `POLAR_WEBHOOK_SECRET` | the `whsec_...` secret Polar shows for the webhook endpoint | `POST /webhook/polar` returns `500 misconfigured`; shorter than 16 characters counts as missing |

Plain variable (not secret), set in `wrangler.toml` `[vars]` or the dashboard:

| Variable | Meaning | If missing or invalid |
|---|---|---|
| `PRODUCT_PLAN_MAP` | JSON object `{"<Polar product id>":"dev"}`; values `dev` or `enterprise` only | webhooks that need a product lookup return `500 misconfigured` after the signature check (nothing is written); Polar retries |

Until task L1 (sub-key certificates) lands, `SIGNING_KEY_SEED` would be the **root** release key. Do not put the
root key on the Worker for real use before L1. For local runs put dummy values in `.dev.vars` (git-ignored).

## Payment webhooks (task K2)

```
Polar --signed webhook--> POST /webhook/polar --> src/providers/polar.ts   verify + normalise
                                                      |  BillingEvent (provider-agnostic)
                                                      v
                                                  src/billing.ts            map status, order, apply (one D1 batch)
                                                      |  first time a subscription is entitled
                                                      v
                                                  TokenDelivery             (no email provider yet: delivery.pending)
```

`src/providers/types.ts` defines the `BillingEvent` the business logic consumes (`provider, eventId, occurredAtMs,
customerRef, email, name, productRef, subscriptionRef, status, currentPeriodEnd`). `src/billing.ts` never sees a
provider payload, so Dodo, Lemon Squeezy or Paddle are one more adapter in `src/providers/` plus a line in
`src/providers/index.ts`. The signature scheme of `src/providers/standard-webhooks.ts` is reusable by any provider
that uses Standard Webhooks.

### What the maintainer does by hand in Polar (nothing here has been done)

1. Create the products in Polar (sandbox first). Copy each product id.
2. Set `PRODUCT_PLAN_MAP`, e.g. `{"<dev product id>":"dev","<enterprise product id>":"enterprise"}`.
3. In Polar: Settings, Webhooks, **Add Endpoint**. URL `https://<worker-host>/webhook/polar`, format **Raw**, API
   version as offered. Select the events `subscription.created`, `.active`, `.updated`, `.canceled`, `.uncanceled`,
   `.cycled`, `.past_due`, `.revoked`, `.paused`, `.resumed`. (Polar documents `subscription.updated` as sent
   alongside every other subscription event, so fewer events may do; this was not tested.)
4. Click **Copy Secret** and store it: `npx wrangler secret put POLAR_WEBHOOK_SECRET`. Both of Polar's secret
   encodings are accepted (secrets from 2026-09-08 on and older ones), so nothing depends on which one the endpoint uses.
5. Send a sandbox test purchase. Check `webhook_events` (outcome `created`), `audit`, and hand the token over
   (below). If the outcome is `ignored_unknown_product`, fix `PRODUCT_PLAN_MAP` and use Polar's **resend**: that
   one outcome is evaluated again on a replay, every other replayed delivery is a no-op.

### Event and status mapping

Every handled event carries the full Subscription object, so the **`status` field decides**, not the event name.
Events other than the ten above (orders, customers, benefits, `subscription.migrated`...) are answered `200` and
recorded as `ignored_event_type`.

| Polar payload | Normalised | Stored `status` / `period_end` |
|---|---|---|
| `status` `active` or `trialing`, `cancel_at_period_end` false | `active` | `active`; `period_end = current_period_end` |
| same with `cancel_at_period_end` true, or `status` `canceled` without `ended_at` | `canceled_at_period_end` | `active`; `period_end = min(current_period_end, ends_at)`: usable until it |
| event `subscription.revoked`, `status` `incomplete_expired`, or `ended_at` reached | `ended` | `canceled` immediately; `period_end` unchanged |
| `status` `past_due` or `unpaid` | `past_due` | on a paid subscription: stays `active` with `period_end = min(stored, provider's)`, **never extended**; otherwise unchanged (a new one starts on hold) |
| `status` `paused` | `paused` | `past_due` (on hold, no keys) until `subscription.resumed` / an `active` event |
| `status` `incomplete` or `trial_ended` | `pending` | `past_due` (on hold); no token yet |
| any other `status` value, a missing id, product, customer, time or (for active) period end | rejected | recorded `ignored_invalid_payload`, answered `200` |

Product to plan: `PRODUCT_PLAN_MAP`. An unknown product is answered `200`, recorded as `ignored_unknown_product` with an
audit row, and changes nothing. A product change of an existing subscription changes its plan.

Licensee of a webhook-created customer: the invoice name (`billing_name`), else `name`, else the email, else
`Recto customer`. Unlike `POST /v1/community` a webhook cannot be refused, so a value over 64 bytes is **truncated at
a UTF-8 code point boundary** (never in the middle of a character). The licensee follows later changes of the
customer's name, but is never blanked.

### Safety properties

- **Authentication first.** Wrong secret, missing header, bad signature or a timestamp more than 5 minutes from the
  Worker clock (past or future): `401 invalid_signature`, one answer for every cause, no database access.
- **Replays.** The delivery id (`webhook-id`, stable across Polar's retries) is stored with the change in the same
  atomic D1 batch. A replay is `200 { received: true, duplicate: true }` and changes nothing.
- **Ordering.** Each subscription remembers the time of the newest event applied (`last_event_ms`, from the payload's
  top-level `timestamp`). An older event is recorded as `ignored_stale` and ignored, so a late `created` cannot undo
  a `revoked`. Events with the same timestamp are applied in arrival order, except that a tie never resurrects an
  `ended` subscription.
- **Concurrency.** Polar sends `created` and `active` back to back; unique indexes plus the batch rollback make
  concurrent deliveries create one customer, one subscription and one token.
- **Provider errors.** An authentic but unusable payload is `200` (retrying cannot fix it) and visible in
  `webhook_events.outcome`. A server error is `500` and Polar retries (10 attempts, then it disables the endpoint).

### Token hand-over

The first time a subscription is entitled (`active`), one bearer token is minted, stored only as a hash, and given to
`TokenDelivery.deliver({ email, token, plan, subscriptionId })` (`src/delivery.ts`). **No email provider is chosen
yet**, so the production default sends nothing and the audit table gets `delivery.pending` (or `delivery.failed` if
a delivery throws, `delivery.sent` if one reports success). The token is then gone: the maintainer mints one with

```bash
curl -sS -X POST https://<worker-host>/admin/subscriptions/<subscription id>/token -H "Authorization: Bearer $ADMIN_TOKEN"
# {"token":"recto_...","subscriptionId":"...","revokedTokens":1}   (send it to the customer yourself; it is shown once)
```

which revokes every live token of that subscription and returns a new one. Which customers still wait?

```sql
SELECT a.subscription_id AS id, c.email AS email, a.action AS action
  FROM audit a
  JOIN subscriptions s ON s.id = a.subscription_id
  JOIN customers c ON c.id = s.customer_id
 WHERE a.action IN ('delivery.pending', 'delivery.failed')
   AND NOT EXISTS (SELECT 1 FROM audit r WHERE r.subscription_id = a.subscription_id AND r.action = 'admin.token.rotate' AND r.at >= a.at);
```

(run with `npx wrangler d1 execute recto-key-server --remote --command "..."`). A dev customer then calls
`PUT /v1/domains` once and runs the refresh CLI.

### What is NOT verified

The Polar documentation was read (URLs in `src/providers/polar.ts` and the K2 report); **no Polar account, sandbox
delivery or API call was ever made**, and the test payloads are hand-written from the documented field names, not
captured from Polar. Unverified, to check with the first sandbox delivery:

- the top-level `timestamp` being the event's emission time (it orders events);
- `status: "canceled"` without `ended_at` meaning "access until the period end" (only `subscription.revoked` ends it);
- an ISO timestamp without a UTC offset being UTC;
- `current_period_end` being the end of the paid period in every status, and what Polar sends at a failed renewal
  (there may be a gap between the old `period_end` and the recovery `subscription.active`: see the K2 report);
- `webhook-id` characters (anything printable without spaces, up to 256, is accepted);
- that the Polar dashboard accepts a `401` answer to bad requests as a failure (its own SDK samples answer `403`).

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

- **K3** rate limiting (the webhook and the other endpoints), a real `TokenDelivery` (email provider), lost-token
  recovery by the customer, a privacy policy text, log hygiene review, abuse handling for repeated Community sign-ups
  (today the same email can sign up again and gets a new subscription), email verification, `webhook_events`
  retention, an admin endpoint to list subscriptions waiting for a hand-over (the SQL above is the interim).
- **K4** the `refresh` CLI for CI and its documentation.
- **L1** engine support for sub-key certificates and collapsing the tiers; **L3** the Community sign-up form
  (browser calls need CORS or a same-origin route, neither is configured here).
- Other payment providers (Dodo, Lemon Squeezy, Paddle): one adapter each in `src/providers/`.
- Polar `subscription.migrated`, usage/seat-based subscriptions and refunds/disputes (`order.*` events) are ignored.
