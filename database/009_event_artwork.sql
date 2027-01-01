ALTER TABLE events ADD COLUMN IF NOT EXISTS artwork_url TEXT;

CREATE INDEX IF NOT EXISTS events_artwork_url_idx ON events(artwork_url) WHERE artwork_url IS NOT NULL;
