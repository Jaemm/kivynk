CREATE TABLE IF NOT EXISTS itunes_albums (
  collection_id TEXT PRIMARY KEY,
  artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  release_date DATE,
  album_type TEXT NOT NULL DEFAULT 'Album',
  source_url TEXT,
  artwork_url TEXT,
  copyright TEXT,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS itunes_albums_artist_date_idx ON itunes_albums (artist_id, release_date DESC);

CREATE TABLE IF NOT EXISTS youtube_videos (
  video_id TEXT PRIMARY KEY,
  artist_id UUID REFERENCES artists(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  channel_title TEXT NOT NULL DEFAULT '',
  published_at TIMESTAMPTZ,
  view_count BIGINT NOT NULL DEFAULT 0,
  thumbnail_url TEXT,
  watch_url TEXT NOT NULL,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS youtube_videos_views_idx ON youtube_videos (view_count DESC, published_at DESC);
