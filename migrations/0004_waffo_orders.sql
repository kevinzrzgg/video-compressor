-- Waffo Pancake orders: the saved order that checkout, return and webhook are bound to.
ALTER TABLE shipsite_orders ADD COLUMN provider TEXT DEFAULT 'stripe';
ALTER TABLE shipsite_orders ADD COLUMN store_id TEXT;
ALTER TABLE shipsite_orders ADD COLUMN mode TEXT;
ALTER TABLE shipsite_orders ADD COLUMN merchant_ref TEXT;
ALTER TABLE shipsite_orders ADD COLUMN waffo_order_id TEXT;
ALTER TABLE shipsite_orders ADD COLUMN waffo_session_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS shipsite_orders_merchant_ref ON shipsite_orders(merchant_ref);
CREATE INDEX IF NOT EXISTS shipsite_orders_user ON shipsite_orders(user_id, created_at);
ALTER TABLE shipsite_orders ADD COLUMN currency TEXT;
ALTER TABLE shipsite_orders ADD COLUMN session_key TEXT;
CREATE INDEX IF NOT EXISTS shipsite_orders_session ON shipsite_orders(session_key);
CREATE TABLE IF NOT EXISTS shipsite_events_waffo (
  event_id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
