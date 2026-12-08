-- Forward-only migration 012: Software licences and seat assignments (Step 7)

CREATE SEQUENCE IF NOT EXISTS licences_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS licence_seats_seq START WITH 1;

CREATE TABLE IF NOT EXISTS licences (
  id TEXT PRIMARY KEY,
  software TEXT NOT NULL,
  vendor_id TEXT,
  vendor_name TEXT NOT NULL DEFAULT '',
  seats INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 100000),
  cost_per_year_paise BIGINT NOT NULL DEFAULT 0 CHECK (cost_per_year_paise >= 0),
  renewal_date TEXT NOT NULL CHECK (renewal_date ~ '^\d{4}-\d{2}-\d{2}$'),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
  notes TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_licences_active_software_lower
  ON licences (LOWER(software))
  WHERE status = 'active';

CREATE TABLE IF NOT EXISTS licence_assignments (
  id TEXT PRIMARY KEY,
  licence_id TEXT NOT NULL REFERENCES licences(id) ON DELETE RESTRICT,
  person_id TEXT NOT NULL REFERENCES users(id),
  assigned_at TEXT NOT NULL CHECK (assigned_at ~ '^\d{4}-\d{2}-\d{2}$'),
  assigned_by TEXT NOT NULL REFERENCES users(id),
  revoked_at TEXT CHECK (revoked_at IS NULL OR revoked_at ~ '^\d{4}-\d{2}-\d{2}$'),
  revoked_by TEXT REFERENCES users(id),
  notes TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_licence_one_active_seat_per_person
  ON licence_assignments (licence_id, person_id)
  WHERE revoked_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_licence_assignments_person
  ON licence_assignments (person_id, revoked_at);

CREATE OR REPLACE FUNCTION licence_assignments_no_delete()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'licence_assignments rows cannot be deleted (revoke instead)';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_licence_assignments_no_delete ON licence_assignments;
CREATE TRIGGER trg_licence_assignments_no_delete
  BEFORE DELETE ON licence_assignments
  FOR EACH ROW EXECUTE FUNCTION licence_assignments_no_delete();