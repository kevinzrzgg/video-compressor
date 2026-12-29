-- Waffo checkout orders: an opaque order persisted before the buyer leaves for
-- the hosted checkout, bound to the buyer session, project, store, tier, period,
-- approved amount and currency, with the unique merchant reference that every
-- later verification joins back to (never a session id as an order id).
CREATE TABLE IF NOT EXISTS shipsite_pay_orders (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  session_id TEXT,
  user_id TEXT,
  project_id TEXT NOT NULL,
  store_id TEXT NOT NULL,
  mode TEXT NOT NULL,
  tier TEXT NOT NULL,
  period TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  order_id TEXT,
  granted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_pay_orders_user ON shipsite_pay_orders(user_id);
CREATE INDEX IF NOT EXISTS shipsite_pay_orders_session ON shipsite_pay_orders(session_id);
-- The grant is atomic and idempotent, keyed by store, mode and provider order:
-- at most one paid row per provider order, and the webhook and the return share it.
CREATE UNIQUE INDEX IF NOT EXISTS shipsite_pay_orders_grant ON shipsite_pay_orders(store_id, mode, order_id) WHERE status = 'paid';

-- The entitlement itself, keyed by the buyer (not the provider customer id).
CREATE TABLE IF NOT EXISTS shipsite_pay_plans (
  user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

-- Signed deliveries are deduplicated by (event_type, event_id); refunds by refund id.
CREATE TABLE IF NOT EXISTS shipsite_pay_events (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
