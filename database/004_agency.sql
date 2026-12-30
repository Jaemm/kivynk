ALTER TABLE artists ADD COLUMN IF NOT EXISTS agency TEXT NOT NULL DEFAULT 'Other';

DO $$ BEGIN
  ALTER TABLE artists ADD CONSTRAINT artists_agency_check CHECK (agency IN ('SM', 'YG', 'JYP', 'Other'));
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS artists_agency_idx ON artists(agency);

UPDATE artists SET agency = 'SM' WHERE slug IN ('aespa', 'riize');
UPDATE artists SET agency = 'JYP' WHERE slug IN ('nmixx', 'day6');
