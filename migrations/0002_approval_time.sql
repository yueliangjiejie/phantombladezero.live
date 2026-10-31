ALTER TABLE community_entries ADD COLUMN approved_at INTEGER;
UPDATE community_entries SET approved_at = created_at WHERE status = 'approved';
CREATE INDEX community_daily_score ON community_entries(status, approved_at, score DESC, created_at ASC);
