-- The visit's id (owner-accounts.md, Events): filled only in the "session" mode after consent.
ALTER TABLE shipsite_events ADD COLUMN sid TEXT;
CREATE INDEX IF NOT EXISTS shipsite_events_occurred_at ON shipsite_events (occurred_at);
