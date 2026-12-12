-- Recto key server: payment-provider webhooks (task K2).
--
-- Adds the columns that tie a customer and a subscription to the payment provider, and the table that makes
-- webhook processing idempotent. No payload, email or name is stored in `webhook_events`: only ids and outcomes.
-- Timestamps are Unix seconds, except `last_event_ms` (provider event time in epoch MILLISECONDS, because two
-- events of one subscription can be less than a second apart and must still be ordered).

-- The provider's customer id. Webhook-created customers are found again by it (a customer can hold several
-- subscriptions). NULL for community and manual customers.
ALTER TABLE customers ADD COLUMN provider TEXT;
ALTER TABLE customers ADD COLUMN provider_ref TEXT;
CREATE UNIQUE INDEX customers_provider_ref ON customers (provider, provider_ref) WHERE provider_ref IS NOT NULL;

-- `subscriptions.provider_ref` (K1) now holds the provider's SUBSCRIPTION id for webhook-created rows.
-- `status` keeps its K1 meaning, "may get keys": 'active' = entitled until period_end; 'past_due' = on hold
-- (not yet paid, paused, or a failed first payment); 'canceled' = ended. The provider's finer state is kept in
-- `provider_status` for humans (it is never used for access decisions).
ALTER TABLE subscriptions ADD COLUMN provider_status TEXT;
ALTER TABLE subscriptions ADD COLUMN provider_product_ref TEXT;
-- Time (epoch ms) of the newest provider event applied to this subscription; older events are ignored.
ALTER TABLE subscriptions ADD COLUMN last_event_ms INTEGER;
-- One row per provider subscription. 'manual' rows carry free-form references from the admin endpoint, so they
-- are excluded; community rows have no reference.
CREATE UNIQUE INDEX subscriptions_provider_ref ON subscriptions (provider, provider_ref)
  WHERE provider_ref IS NOT NULL AND provider NOT IN ('manual', 'community');

CREATE TABLE webhook_events (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  provider        TEXT NOT NULL,
  -- The provider's delivery id (Polar: the `webhook-id` header, stable across its retries).
  event_id        TEXT NOT NULL,
  -- The provider's event type, e.g. 'subscription.active' (a short static string, no payload data).
  event_type      TEXT NOT NULL,
  -- Our subscription the event was applied to, when there is one.
  subscription_id TEXT,
  received_at     INTEGER NOT NULL,
  -- created | updated | ignored_stale | ignored_unknown_product | ignored_event_type | ignored_invalid_payload
  outcome         TEXT NOT NULL,
  UNIQUE (provider, event_id)
);
