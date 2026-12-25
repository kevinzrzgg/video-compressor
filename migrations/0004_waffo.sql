-- Waffo subscriptions and the credit pack: provider-agnostic plan storage.
-- shipsite_plan/shipsite_orders were built for Stripe; Waffo has no customer id,
-- so subscriptions are stored per signed-in user and orders carry a provider ref.
ALTER TABLE shipsite_orders ADD COLUMN provider TEXT;
ALTER TABLE shipsite_orders ADD COLUMN provider_ref TEXT;
CREATE TABLE IF NOT EXISTS shipsite_subscriptions (
  user_id TEXT PRIMARY KEY,
  provider TEXT NOT NULL DEFAULT 'waffo',
  merchant_ref TEXT,
  waffo_order_id TEXT,
  tier TEXT NOT NULL,
  period TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shipsite_credits (
  user_id TEXT PRIMARY KEY,
  remaining INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_orders_provider_ref ON shipsite_orders(provider_ref);
