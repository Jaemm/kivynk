ALTER TABLE artists ADD COLUMN IF NOT EXISTS musicbrainz_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS artists_musicbrainz_id_idx ON artists(musicbrainz_id) WHERE musicbrainz_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS events_artist_title_date_idx ON events(artist_id, title, event_date);
