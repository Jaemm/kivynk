CREATE TABLE IF NOT EXISTS chart_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_date DATE NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chart_snapshot_items (
  snapshot_id UUID NOT NULL REFERENCES chart_snapshots(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL CHECK (rank > 0),
  artist_id UUID REFERENCES artists(id) ON DELETE SET NULL,
  artist_name TEXT NOT NULL,
  title TEXT NOT NULL,
  artwork_url TEXT,
  source_url TEXT,
  PRIMARY KEY (snapshot_id, rank)
);

CREATE INDEX IF NOT EXISTS chart_snapshots_date_idx ON chart_snapshots(snapshot_date DESC);
