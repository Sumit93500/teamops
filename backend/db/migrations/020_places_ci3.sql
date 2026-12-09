-- Forward-only migration 020: Self-set temporary home (CI3) and temporary_max_days setting (existing rows untouched)

ALTER TABLE saved_places
  ADD COLUMN IF NOT EXISTS origin TEXT CHECK (origin IS NULL OR origin IN ('self', 'manager')),
  ADD COLUMN IF NOT EXISTS ended_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ended_by TEXT REFERENCES users(id);

ALTER TABLE place_settings
  ADD COLUMN IF NOT EXISTS temporary_max_days INTEGER
    CHECK (temporary_max_days IS NULL OR temporary_max_days BETWEEN 1 AND 365);
