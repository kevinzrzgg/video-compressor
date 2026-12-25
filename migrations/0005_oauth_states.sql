-- OAuth sign-in state lives in D1 (no KV binding on this site): a short-lived
-- row keyed by the state token, carrying the `next` URL to continue after the
-- Google round trip.
CREATE TABLE IF NOT EXISTS shipsite_oauth_states (
  state TEXT PRIMARY KEY,
  next TEXT NOT NULL DEFAULT '/',
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_oauth_states_expires ON shipsite_oauth_states (expires_at);
