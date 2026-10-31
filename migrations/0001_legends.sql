CREATE TABLE community_entries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  score INTEGER,
  proof_mime TEXT,
  proof BLOB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at INTEGER NOT NULL,
  ip_hash TEXT NOT NULL,
  content_hash TEXT NOT NULL
);

CREATE INDEX community_status_score ON community_entries(status, score DESC, created_at ASC);
CREATE INDEX community_status_created ON community_entries(status, created_at DESC);
CREATE INDEX community_ip_created ON community_entries(ip_hash, created_at DESC);
CREATE UNIQUE INDEX community_content_hash ON community_entries(content_hash);

CREATE TABLE community_bans (
  kind TEXT NOT NULL CHECK (kind IN ('name', 'ip')),
  value TEXT NOT NULL,
  PRIMARY KEY (kind, value)
);
