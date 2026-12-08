-- 0004: Shipsite's event record.
-- The site reports a visit or a key action through POST /api/_site/events at
-- the moment it happens; one row per event, append-only, never updated.
-- Shipsite reads this table to see traffic and the plan's key events.
CREATE TABLE shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL
);

CREATE INDEX shipsite_events_occurred ON shipsite_events(occurred_at DESC);
CREATE INDEX shipsite_events_name_occurred ON shipsite_events(name, occurred_at DESC);
