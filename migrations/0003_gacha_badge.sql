-- 0003: optional self-reported badge on Legends entries.
-- 'gacha' = the poster says they completed the /gacha card collection (fan
-- mini-game, self-reported like scores; unverified by design).
ALTER TABLE community_entries ADD COLUMN badge TEXT;
