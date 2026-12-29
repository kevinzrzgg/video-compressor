-- Payment idempotency: one row per Waffo order grant and per delivered webhook event.
CREATE TABLE IF NOT EXISTS shipsite_pay_events (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
