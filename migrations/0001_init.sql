-- Video Compressor: Google sign-in sessions, Stripe subscriptions, the contact form.
CREATE TABLE IF NOT EXISTS shipsite_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  google_sub TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shipsite_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shipsite_orders (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  tier TEXT NOT NULL,
  period TEXT NOT NULL,
  status TEXT NOT NULL,
  amount_usd REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shipsite_plan (
  stripe_customer_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  message TEXT NOT NULL,
  page TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_sessions_user ON shipsite_sessions(user_id);
CREATE INDEX IF NOT EXISTS shipsite_orders_user ON shipsite_orders(user_id);
CREATE INDEX IF NOT EXISTS shipsite_contact_created ON shipsite_contact_messages(created_at);
