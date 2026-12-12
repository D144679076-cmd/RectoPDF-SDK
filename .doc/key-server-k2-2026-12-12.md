# Key Server K2 — Implementation Report

**Date:** 2026-12-12
**Scope:** `apps/key-server/` — payment-provider webhooks, Polar adapter, token hand-over, domain editing (task K2 of `PLAN/license-key-server-pricing-plan-2026-12-12.md`)

Not deployed. No Polar account, sandbox delivery or API call was made; no real secret or id is in any file.

## What Was Implemented

Provider-agnostic layer, `src/providers/`:
- `types.ts` — `BillingEvent` (`provider, eventId, eventType, occurredAtMs, customerRef, email, name, productRef, subscriptionRef, status, currentPeriodEnd`), `BillingStatus` (`active | canceled_at_period_end | past_due | paused | pending | ended`), `ProviderAdapter` (`requireConfig`, `verify`, `parse`), `WebhookVerificationError`, `ProviderConfigError`.
- `standard-webhooks.ts` — Standard Webhooks verification: `webhook-id`/`-timestamp`/`-signature`, `HMAC-SHA256("<id>.<ts>.<body>")`, `v1,<base64>` list, constant-time compare over every candidate key and signature without early exit, 5 minute tolerance in both directions against an injected clock. Key encodings are configurable (`base64` and `utf8`).
- `polar.ts` — the Polar adapter: both of Polar's secret encodings are tried, subscription events are normalised from the Subscription payload (`mapPolarStatus`), non-subscription events and unusable payloads are reported as `ignored`, never thrown. `index.ts` is the registry (`getProvider`).

Business logic and storage:
- `src/billing.ts` — `decide()` (pure: stale / apply, status and period end), `processBillingEvent()` (idempotency check, one atomic D1 batch per event, one retry after a lost unique-index race, first-token issue), `recordIgnoredDelivery()`. Consumes only `BillingEvent`.
- `src/db-billing.ts` — all webhook SQL (parameterised). `migrations/0002_billing.sql` — `customers.provider/provider_ref` (unique), `subscriptions.provider_status/provider_product_ref/last_event_ms` and a unique `(provider, provider_ref)` index (excluding `manual` and `community`), table `webhook_events` (unique `(provider, event_id)`).
- `src/product-map.ts` (`PRODUCT_PLAN_MAP` parsing, `dev`/`enterprise` only), `src/licensee.ts` (licensee derivation, UTF-8-safe truncation), `src/delivery.ts` (`TokenDelivery` interface + `pendingDelivery` default), `plausibleEmail` in `validation.ts`, `base64Decode`/`equalBytes` in `crypto.ts`, `readBodyBytes` in `http.ts` (`readJsonObject` now uses it, behaviour unchanged).
- Handlers: `handlers/webhook.ts` (`POST /webhook/:provider`), `handlers/admin-token.ts` (`POST /admin/subscriptions/:id/token`), `handlers/domains.ts` (`PUT /v1/domains`). `requireAdmin` moved to `auth.ts` (shared by both admin handlers). `refresh` got the `domains_required` guard.
- `Env` gained `POLAR_WEBHOOK_SECRET`, `PRODUCT_PLAN_MAP`; `Deps` gained `delivery`.

Polar documentation read on 2026-12-12 (fetched pages):
- https://polar.sh/docs/integrate/webhooks/delivery — headers, `v1,` signature, secret encodings (before/after 2026-09-08), 5 minute tolerance, `webhook-id` stable across retries, retry policy
- https://polar.sh/docs/integrate/webhooks/events — event list and ordering ("delivery order isn't guaranteed ... `subscription.canceled` doesn't end access; `subscription.revoked` does")
- https://polar.sh/docs/integrate/webhooks/endpoints — dashboard setup, secret generation
- https://polar.sh/docs/api-reference/webhooks/subscription.updated and https://polar.sh/docs/api-reference/subscriptions/get — payload and Subscription fields, `status` enum
- https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md — signature scheme
- https://docs.svix.com/receiving/verifying-payloads/how-manual — public test vector used in the tests

## Event and status mapping

| Polar payload | Normalised | Stored `status` / `period_end` |
|---|---|---|
| `status` `active`/`trialing`, `cancel_at_period_end` false | `active` | `active`, `period_end = current_period_end` |
| same with `cancel_at_period_end` true; or `status` `canceled` without `ended_at` (UNVERIFIED reading) | `canceled_at_period_end` | `active`, `period_end = min(current_period_end, ends_at)` |
| event `subscription.revoked`; `incomplete_expired`; `ended_at` reached | `ended` | `canceled` at once, `period_end` unchanged |
| `past_due`, `unpaid` | `past_due` | paid subscription: stays `active`, `period_end = min(stored, provider's)`, never extended; held or ended: unchanged; new: on hold |
| `paused` | `paused` | on hold (`past_due`) unless already `canceled` |
| `incomplete`, `trial_ended` | `pending` | on hold; no token until it becomes `active` |
| unknown status, missing id/product/customer/time, `active` without period end | rejected | `ignored_invalid_payload`, `200` |
| other event types | not acted on | `ignored_event_type`, `200` |
| product not in `PRODUCT_PLAN_MAP` | — | `ignored_unknown_product`, `200`, audit row |

Event names handled (all carry the full Subscription, so `status` decides): `subscription.created, .active, .updated, .canceled, .uncanceled, .cycled, .past_due, .revoked, .paused, .resumed`.

## Design Decisions

- **Normalised events are the only input of the business logic**, so another provider is one adapter. Standard Webhooks verification is separate from Polar's payload mapping and reusable.
- **Both Polar secret encodings are accepted** (the docs describe a change on 2026-09-08 and say Polar's own SDK tries both), so the maintainer need not know which scheme an endpoint uses. Cost: none beyond a second HMAC.
- **One answer, no database, for every authentication failure**: `401 invalid_signature`; the static reason goes only to `console.warn`. Config check (`500 misconfigured`) runs before the body is read; the product map is checked after the signature, so a forged request never learns about configuration.
- **Atomic idempotency**: the `webhook_events` row is inserted in the same D1 batch as the state change. A concurrent identical delivery makes the batch fail on the unique key and roll back as a whole; the loser answers `duplicate`. There is no "processing" state that could strand an event after a crash. The same retry-once path handles `created` and `active` racing for one new subscription (unique indexes on customer and subscription refs).
- **Ordering** uses one source, the payload's top-level `timestamp` (mixing it with `modified_at` could order two events wrongly), stored in epoch milliseconds. Older = ignored (`ignored_stale`); equal timestamps are applied in arrival order (Polar sends several events for one change) except that a tie never resurrects an `ended` subscription. A late, older event also does not refresh customer data. An `ended` event for a never-seen subscription still creates the row (status `canceled`, no token) so later, older events cannot create an active one.
- **`subscriptions.status` keeps K1's meaning ("may get keys")**; the CHECK constraint cannot be widened without rebuilding the table (foreign keys from three tables), so "on hold" (not yet paid, paused) reuses `past_due`, and the provider's finer state is kept in `provider_status` for humans only.
- **past_due keeps what was already paid for and never extends** (the maintainer's suggestion): Polar documents `subscription.cycled` as sent whether or not the payment succeeds, so a past_due snapshot may already carry the next period end, which must not be granted.
- **Token at first entitlement**: a token is minted the first time the subscription is `active` (not at `incomplete`), by a guarded `INSERT ... WHERE NOT EXISTS` so concurrent first events mint one and a revoked/rotated token never triggers an automatic second one. It is committed before delivery; delivery problems never fail the webhook (a provider retry would only be a duplicate) and are audited as `delivery.failed`.
- **Delivery default fails safe**: `pendingDelivery` sends nothing; audit `delivery.pending`; the plaintext token exists only in memory. A customer without a usable email is `delivery.pending` with `reason=no_email` and the delivery service is not called. Tests assert the plaintext token appears nowhere in the database and in no console call.
- **`POST /admin/subscriptions/:id/token`** revokes every live token and inserts one new one in one batch, works for any subscription (also a lapsed one: the owner can read why), needs no body, same constant-time `ADMIN_TOKEN` check as K1 (`requireAdmin` moved to `auth.ts`).
- **`PUT /v1/domains` and `domains_required`**: a key without a domain list is unrestricted. Webhook-created `dev` subscriptions start with no domains, so `refresh` now refuses (`409 domains_required`, no slot consumed) for a domain-limited plan whose list is empty. K1 sign-up and admin creation always set 1 to 3 domains, so K1 behaviour is unchanged.
- **Licensee for webhook customers**: `billing_name`, else `name`, else email, else `Recto customer`; control characters become spaces; truncated at a code point boundary to 64 bytes (a webhook cannot be refused). It follows later name changes but is never blanked by a payload that lacks a name.
- **Replay of `ignored_unknown_product` is re-evaluated** (see decisions to confirm).
- **Sizes**: webhook bodies up to 256 KiB (a Polar payload embeds the product with prices and benefits); every other endpoint keeps 4096 bytes.
- **No new dependency**; WebCrypto HMAC only. `wrangler deploy --dry-run` bundles (53.55 KiB).

## Test Coverage

454 tests in 15 files (`npm test`, local D1, injected clock): the 216 K1 tests unchanged and green, 238 new.

- `standard-webhooks.test.ts` (20): public Svix test vectors (cited), both key encodings, wrong secret/body/id/timestamp, rotation with several `v1,` entries, malformed signature headers, empty/undecodable secrets, tolerance at 0, 299, 300 (accepted) and 301, 3600, -301, -86400 (rejected), `base64Decode`, `equalBytes`.
- `polar-adapter.test.ts` (70): every status mapping row, field extraction (billing_name before name, fallbacks, microseconds, offset-less times), ended_at in the future, `ends_at` cap, ignored event types, invalid payloads, hostile event type, adapter configuration, `PRODUCT_PLAN_MAP` parsing (11 error cases, `__proto__`), licensee truncation (ASCII, Vietnamese, CJK, surrogate pairs, control characters).
- `webhook.test.ts` (44): routing (unknown provider 404, 405, deeper paths), authentication (wrong secret, tampered body, ±301 s and a day, ±300 s accepted, each missing header, garbage signatures, signature for another body, 401 before any database use, both secret encodings), configuration (missing/short secret, missing/invalid product map, forged request still 401, body limit 413 and a legitimate 80 KB payload), ignored deliveries, unknown product (including the fix-and-resend flow), token handover (sent, pending default with no plaintext anywhere, failing delivery, no email), plans.
- `billing.test.ts` (46): creation (rows, audit without PII, licensee cases, second subscription of one customer, incomplete -> active token timing, rotated tokens, customer data refresh, community customers untouched), every status mapping end to end (cancel/uncancel, revoke, past_due never extends and shortens, paused/resume, product change, re-activation), ordering (older ignored, revoked then late active, same timestamp, tie after revoke, full lifecycle), idempotency (replays, content vs id, six parallel identical deliveries, three parallel events of one subscription), `decide()` table.
- `billing-refresh.test.ts` (9): refresh after activation, dev after `PUT /v1/domains` (truncated licensee), refused after revoke, cancel-at-period-end works until `period_end` and is refused at it, uncancel, past_due until the old period end then recovery, pause/resume, stale revoke cannot take keys away, seat limit on a webhook dev subscription.
- `admin-token.test.ts` (21): authorisation (missing/wrong/extended/truncated/customer token, fail-closed config, POST only), rotation revokes old tokens, one live token however often, isolation, hash-only storage, audit without token, no logging, any subscription, 404 cases, manual hand-over for a webhook customer, the README query.
- `domains-put.test.ts` (28): authentication, replace semantics and next key, community limit, audit count, isolation, lapsed subscriptions, 14 validation cases that change nothing, enterprise `domains_not_allowed`, webhook dev `domains_required` flow.

Mutation spot checks (each made tests fail, then reverted): tolerance removed (5 failures), signature always accepted (15), stale check removed (4), past_due extends (3), tie resurrects ended (2), `domains_required` removed (2), token insert without the NOT EXISTS guard (4).

Results on 2026-12-12: `npm test` 454 passed / 0 failed, `npm run typecheck` clean, `npx wrangler deploy --dry-run` bundles.

## Known Limitations / Follow-up

- **Nothing was tested against real Polar.** Payloads are hand-written from the documented field names. UNVERIFIED (marked in `polar.ts`, the README and here): that the top-level `timestamp` is the event's emission time; that `status: canceled` without `ended_at` means "until the period end"; that an offset-less timestamp is UTC; that `current_period_end` is the end of the paid period in every status; what exact `status` Polar shows during a failed renewal; the accepted `webhook-id` characters (printable ASCII without spaces, up to 256). First action after account creation: one sandbox purchase, renewal, cancel and failed payment, compared with `webhook_events`/`subscriptions`.
- **Renewal gap**: if Polar moves to `past_due` at the period boundary and recovers minutes later, `refresh` is refused in between (`subscription_expired`); a CI retry fixes it. A small grace period is a possible follow-up (not done: unmeasured).
- No rate limiting, no `webhook_events` retention/cleanup, no admin list of subscriptions awaiting hand-over (README has the SQL) — K3.
- `order.*` events (refunds, disputes), `subscription.migrated`, seat-/usage-based Polar subscriptions are ignored.
- Concurrent different events for one subscription are guarded by `last_event_ms <= ?` in the `UPDATE`, but the recorded outcome of the loser can say `updated` although the newer state won (state is always right).
- `/v1/status` does not show the provider's finer state (`provider_status`), because the K1 response shape is fixed by tests; a customer in `past_due` only sees `status: active` and the period end.
- Duplicate-customer risk when the provider ever returns a different customer id for the same person (no email-based merge).

## Decisions to confirm

1. **past_due**: stays usable until the stored `period_end`, never extended (maintainer's suggestion). Alternative: refuse at once (K1 behaviour), or add a grace period.
2. **`trialing` counts as active** (access during a trial). No trial is planned; if a product ever has one, access begins at the trial start.
3. **`status: canceled` without `ended_at` keeps access until the period end** and only `subscription.revoked` / `ended_at` ends it (follows the Polar sentence "`subscription.canceled` doesn't end access; `subscription.revoked` does").
4. **Replay of an `ignored_unknown_product` delivery is evaluated again** (every other replay is a no-op). Reason: the first events usually arrive before `PRODUCT_PLAN_MAP` is complete, and Polar's "resend" would otherwise be silently useless. Deviation from the literal "a replayed event id returns 200 without re-applying" for that one outcome.
5. **Missing or invalid `PRODUCT_PLAN_MAP` is `500 misconfigured`** (after the signature check, nothing written, Polar retries) rather than silently ignoring every event.
6. **An authentic but unusable payload is `200 ignored_invalid_payload`** (visible in `webhook_events`), not `400`: a retry cannot fix it and 10 consecutive failures make Polar disable the endpoint. Polar's SDK samples answer `403` for verification errors; the spec asked for `401`, which is used.
7. **`refresh` now answers `409 domains_required`** for `community`/`dev` with an empty domain list (K1 never produced one); needed so a webhook-created dev subscription cannot obtain an unrestricted key.
8. **"On hold" reuses the K1 status `past_due`** (no table rebuild); `provider_status` carries the real state.
9. **`PUT /v1/domains` is allowed on a lapsed subscription** and admin token rotation works on any subscription.
10. **Licensee from `billing_name`, then `name`, then email**, truncated, and it follows later name changes.
11. A token is minted only when a subscription first becomes `active`; if delivery is pending the maintainer must call the admin rotation endpoint (no self-service recovery until K3).
