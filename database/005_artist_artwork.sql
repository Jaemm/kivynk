ALTER TABLE artists ADD COLUMN IF NOT EXISTS latest_artwork_url TEXT;
ALTER TABLE artists ADD COLUMN IF NOT EXISTS latest_artwork_source_url TEXT;
ALTER TABLE artists ADD COLUMN IF NOT EXISTS latest_artwork_synced_at TIMESTAMPTZ;
