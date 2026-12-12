# Key Server K1 — Implementation Report

**Date:** 2026-12-12
**Scope:** `apps/key-server/` — Cloudflare Worker + D1 that only manages license keys (task K1 of `PLAN/license-key-server-pricing-plan-2026-12-12.md`)

## What Was Implemented

New package `apps/key-server/` (own `package.json`/lockfile, TypeScript, D1 binding `DB`). Not deployed; `wrangler.toml` has placeholders only (all-zero database id, no account id, no routes).

- `migrations/0001_init.sql` — `customers`, `subscriptions`, `tokens` (SHA-256 hex hash), `activations` (unique `(subscription_id, kind, device_hash)`), `domains`, `audit`. Timestamps are Unix seconds.
- `src/plans.ts` — plans as config: `community` {2 seats, 3 domains, 3 servers, 365 d}, `dev` {2, 3, 3, 35 d}, `enterprise` {unlimited, unlimited, unlimited, 35 d}. Every plan uses `FULL_ACCESS_TIER = 2` (the engine's Enterprise tier byte). `keyExpiry` = `min(now + keyDays, period_end)`. A plan with unlimited domains (`domains: null`) produces keys with **no** domain list.
- `src/license.ts` — v2 payload encoder and `encodeLicenseKey(fields, signer)`; mirrors Rust `encode_license_key_with` (licensee <= 64 bytes, <= 16 domains, ASCII lowercase then engine domain validation, u64 BE expiry, base64url without padding).
- `src/signer.ts` — `Signer` interface (`sign(payload) -> 64 bytes`), `WebCryptoEd25519Signer` (seed -> PKCS#8 -> `crypto.subtle.importKey('pkcs8', ..., 'Ed25519')`), `signerFromEnv` reading the `SIGNING_KEY_SEED` secret. `Deps.signer` overrides it (plug point for task L1).
- `src/domains.ts` — port of the engine's `is_valid_domain_pattern` plus list validation (count, type, duplicates).
- `src/crypto.ts`, `src/http.ts`, `src/db.ts`, `src/auth.ts`, `src/validation.ts`, `src/env.ts` — hashing/random tokens/constant-time compare, bounded JSON body reader (4096 bytes, stream cancelled on overflow), all SQL, bearer authentication, field validation, bindings and injected clock.
- `src/handlers/{community,refresh,status,activations,admin}.ts` and `src/index.ts` (router, `handle()` exported for tests, uniform JSON errors, 500s leak nothing).
- Endpoints: `POST /v1/community`, `POST /v1/refresh`, `GET /v1/status`, `DELETE /v1/activations/:id`, `POST /admin/subscriptions` (details and error codes in `apps/key-server/README.md`).
- `scripts/gen-golden.mjs` + `test/fixtures/` (TEST seed copy, `golden-keys.json`, README with the command).
- `README.md` (API table, schema, secrets for the maintainer, test commands, privacy note, out-of-scope list).

## Design Decisions

- **Ed25519 via WebCrypto, no JS library.** workerd supports `Ed25519` natively; seed import by prefixing the RFC 8410 PKCS#8 header works in the vitest-pool-workers runtime and in the real bundle (`wrangler deploy --dry-run` bundles to 27 KiB). So no `@noble/ed25519` dependency was needed. The key is imported non-extractable.
- **Tier byte 2 for every plan** (spec). The engine still distinguishes Free/Pro/Enterprise, so keys are minted at the highest tier until task L1 collapses the tiers; `FULL_ACCESS_TIER` is the single place to change.
- **Atomic slot limit.** A known device is a plain `UPDATE ... RETURNING` (re-uses its slot, even when the plan is full). A new device is one `INSERT OR IGNORE ... SELECT ... WHERE ?limit IS NULL OR (SELECT COUNT(*) ...) < ?limit`, so concurrent requests cannot exceed the limit (tested with 8 parallel requests). If nothing was inserted, a follow-up `SELECT` separates "limit reached" from "the same device raced in".
- **Sign before taking a slot.** `refresh` builds and signs the key first, so a missing/invalid `SIGNING_KEY_SEED` (500 `misconfigured`) never consumes an activation.
- **Device hash is scoped to the subscription**: `sha256("recto-device-v1\n<subscriptionId>\n<deviceId>")`. Still a SHA-256 of the device id as required, but the same machine under two customers yields unrelated values.
- **Org name becomes the licensee** and must be 1..64 UTF-8 bytes without control characters; longer is rejected with 400, never silently truncated (the format cannot hold more).
- **Domains are validated strictly, not normalised**: uppercase is rejected, so what is stored is exactly what the key carries. Duplicates are rejected. (Ambiguity in the spec: "validated like the engine's rules ... lowercase". Normalising instead is a one-line change in `src/validation.ts` if the maintainer prefers.)
- **Enterprise + domains.** `POST /admin/subscriptions` rejects a non-empty `domains` for `enterprise` (`domains_not_allowed`) instead of silently dropping it; `refresh` additionally never puts domains into an unlimited-domain plan's key even if rows exist (tested).
- **Admin endpoint** accepts either `customerId` (attach a new subscription to an existing customer, e.g. a Community customer buying Dev) or `email` + `org`. `periodEnd` is an ISO-8601 string that must be in the future and at most 10 years away (catches seconds/milliseconds mix-ups). `ADMIN_TOKEN` is compared in constant time (both sides hashed with SHA-256, then XOR-compared); unset or shorter than 16 characters fails closed with 500.
- **Lapsed subscriptions**: `refresh` requires `active` and `now < period_end` (403 `subscription_inactive` / `subscription_expired`); `status` and `DELETE /v1/activations/:id` still work so the owner can see why and free slots. A token that is revoked is refused everywhere (401).
- **Audit rows** record `community.signup`, `admin.subscription.create`, `activation.create`, `activation.limit`, `activation.delete`, `key.issue` with short codes only (no email, org, token, device id, key); tests assert this.
- **No CORS, no rate limiting, no `/health`** (not in the spec); listed in the README TODOs.
- **Dependencies**: same toolchain as `apps/quota-worker` (`vitest ~3.2`, `@cloudflare/vitest-pool-workers ^0.8` which resolved to 0.8.71 and is marked deprecated/renamed upstream, `wrangler ^3`, `typescript`). The npm "allow-scripts" warning on install is harmless here (workerd ships its binary as an optional dependency).

## Test Coverage

216 tests in 8 files (`npm test` in `apps/key-server`, local D1 via Miniflare, injected clock; isolated storage per test):

- `license.test.ts` (43): golden cross-check for 5 fixed inputs — the Worker's encoded + signed key equals the `gen-test-license.mjs` output byte for byte, signature verifies with the TEST public key (`e8f73b1d...9a7d`), fields round-trip through an independent decoder; wrong-signer and tampered keys fail verification; encoder error paths (licensee > 64 bytes incl. multi-byte, 17 domains, bad domain, tier/expiry out of range); swappable `Signer`; signer seed errors; plan constants and `min(now + keyDays, period_end)`; hash/constant-time helpers.
- `domains.test.ts` (32): engine domain grammar, accept/reject lists, list validation.
- `community.test.ts` (41): happy path with row-level checks, only token hash stored, attestation required, per-field validation (email, org, domains), nothing stored on failure, body limits (invalid JSON, non-UTF-8, 413 with and without Content-Length, exactly 4096 bytes accepted), 405.
- `refresh.test.ts` (36): keys for community/dev/enterprise (tier, licensee, domains, expiry, signature), expiry capped by `period_end`, injected signer, seat/server limits (3rd seat 409, known device re-uses slot, kinds counted separately, per-subscription, enterprise 60 slots), concurrency (8 parallel new devices -> exactly 2 win; same device x6 -> 1 slot), expired / past_due / canceled subscription, revoked / unknown / missing / Basic token, request validation, fail-closed on missing or bad signing secret, privacy (no raw token/device id/key in the DB or audit).
- `activations.test.ts` (12): delete frees a seat/server slot, double delete 404, cross-subscription delete 404, malformed ids, audit row, lapsed subscription allowed, revoked token refused.
- `status.test.ts` (6): fields, usage counts, no device data, enterprise `null` limits, lapsed subscription still readable, isolation, auth/405.
- `admin.test.ts` (41): wrong/missing/truncated/extended admin token, fail-closed config, token checked before body, dev/enterprise creation with a working token, enterprise domain rule, existing customer, audit, 22 validation cases that store nothing, body limits.
- `http.test.ts` (5): 404 routes, error body shape, generic 500 without leaks, default export, default clock.

Mutation spot checks (limit `<` -> `<=`, no `period_end` cap, admin compare disabled, magic byte, enterprise carrying domains) each made tests fail; the last one exposed a missing test, which was added (stray domain rows on an enterprise subscription).

Rust cross-check: the prebuilt `pdf-editor-rust-core/target/debug/keygen` reproduced all 5 golden keys byte for byte (every golden expiry is a midnight-UTC date or 0 for that purpose). Rust encoder == JS reference == Worker.

Results on 2026-12-12: `npm test` 216 passed / 0 failed, `npm run typecheck` clean, `npx wrangler deploy --dry-run` bundles.

## Known Limitations / Follow-up

- Out of scope by design (README TODOs): payment webhooks and subscription state changes (K2), rate limiting, provider-side revocation, token rotation/lost-token recovery, privacy-policy text (K3), the refresh CLI (K4), sub-key certificate signer and engine tier collapse (L1), Community sign-up form incl. CORS or a same-origin route (L3).
- Until L1, `SIGNING_KEY_SEED` would be the root release key; it must not be put on a real Worker before sub-keys exist (README says so).
- No endpoint edits a subscription's domains after creation; a duplicate Community sign-up with the same email creates a second subscription (no de-duplication, no email verification).
- D1 `batch` makes sign-up atomic, but `delete`/`refresh` write their audit rows in separate statements: a failure between them would leave an action without its audit row (acceptable for K1; revisit if audit becomes a compliance record).
- `@cloudflare/vitest-pool-workers` is deprecated upstream (renamed `@cloudflare/vitest-plugin`) and `wrangler` 3.x is out of date; both match `apps/quota-worker`. Migrating both Workers together is a separate chore.
- `/tmp` (tmpfs) was full during the session because of an unrelated large directory from another session, which made an attempt to build the Rust `keygen` into a scratch target dir fail; the cross-check used the existing prebuilt binary instead. Nothing was deleted except this task's own scratch build directory.
