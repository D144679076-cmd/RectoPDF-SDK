-- Recto key server: initial schema (task K1).
--
-- Personal data kept: customer email, organisation name, and the domains a key is locked to.
-- Nothing else identifies a person. Bearer tokens and device ids are stored ONLY as SHA-256 hex
-- hashes (see src/crypto.ts); the raw values are never written. `audit.detail` must never contain
-- an email, organisation name, token or device id.
--
-- All timestamps are Unix seconds (UTC), the same unit the license key format uses for expiry.

CREATE TABLE customers (
  id               TEXT PRIMARY KEY,
  email            TEXT NOT NULL,
  org              TEXT NOT NULL,
  -- 1 when the customer attested annual revenue under the Community threshold (community signup).
  revenue_attested INTEGER NOT NULL DEFAULT 0 CHECK (revenue_attested IN (0, 1)),
  created_at       INTEGER NOT NULL
);

CREATE TABLE subscriptions (
  id           TEXT PRIMARY KEY,
  customer_id  TEXT NOT NULL REFERENCES customers (id),
  plan         TEXT NOT NULL CHECK (plan IN ('community', 'dev', 'enterprise')),
  -- Only 'active' subscriptions get keys. Payment webhooks (task K2) move it to past_due/canceled.
  status       TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled')),
  -- 'community' (free signup), 'manual' (admin endpoint); payment providers are added in task K2,
  -- so there is deliberately no CHECK here (SQLite cannot alter one without rebuilding the table).
  provider     TEXT NOT NULL,
  provider_ref TEXT,
  -- Keys are never valid beyond this instant.
  period_end   INTEGER NOT NULL,
  created_at   INTEGER NOT NULL
);
CREATE INDEX subscriptions_customer ON subscriptions (customer_id);

CREATE TABLE tokens (
  -- SHA-256 hex of the bearer token. The token itself is shown once and never stored.
  token_hash      TEXT PRIMARY KEY CHECK (length(token_hash) = 64),
  subscription_id TEXT NOT NULL REFERENCES subscriptions (id),
  created_at      INTEGER NOT NULL,
  revoked_at      INTEGER
);
CREATE INDEX tokens_subscription ON tokens (subscription_id);

CREATE TABLE activations (
  -- Random id handed back to the owner so they can free the slot (DELETE /v1/activations/:id).
  id              TEXT PRIMARY KEY,
  subscription_id TEXT NOT NULL REFERENCES subscriptions (id),
  kind            TEXT NOT NULL CHECK (kind IN ('seat', 'server')),
  -- SHA-256 hex of the (subscription-scoped) device id. The raw id is never stored.
  device_hash     TEXT NOT NULL CHECK (length(device_hash) = 64),
  first_seen      INTEGER NOT NULL,
  last_seen       INTEGER NOT NULL,
  UNIQUE (subscription_id, kind, device_hash)
);

CREATE TABLE domains (
  subscription_id TEXT NOT NULL REFERENCES subscriptions (id),
  -- Lowercase exact host or `*.host` (same grammar as the engine's license domain patterns).
  host            TEXT NOT NULL,
  PRIMARY KEY (subscription_id, host)
);

CREATE TABLE audit (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  at              INTEGER NOT NULL,
  subscription_id TEXT,
  action          TEXT NOT NULL,
  -- Short machine-readable note, e.g. 'kind=seat'. No PII, no tokens, no device ids.
  detail          TEXT NOT NULL DEFAULT ''
);
CREATE INDEX audit_subscription ON audit (subscription_id, at);
