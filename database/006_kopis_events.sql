CREATE TABLE IF NOT EXISTS kopis_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kopis_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  event_kind TEXT NOT NULL CHECK (event_kind IN ('concert', 'fan-event', 'other')),
  start_date DATE NOT NULL,
  end_date DATE,
  venue TEXT,
  city TEXT,
  poster_url TEXT,
  source_url TEXT NOT NULL,
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS kopis_events_start_date_idx ON kopis_events (start_date);
CREATE INDEX IF NOT EXISTS kopis_events_kind_idx ON kopis_events (event_kind);
