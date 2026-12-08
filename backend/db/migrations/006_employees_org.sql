-- Forward-only migration 006: Employees, profiles (encrypted bank/ID), employment periods, departments, company settings, full office shape (Step 4)

CREATE SEQUENCE IF NOT EXISTS employees_seq START WITH 1200;
CREATE SEQUENCE IF NOT EXISTS offices_seq START WITH 2;

CREATE TABLE IF NOT EXISTS departments (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  head TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO departments (code, name, head, active)
VALUES
  ('ENG', 'Engineering', 'Rahul Deshmukh', TRUE),
  ('SAL', 'Sales', 'Meenal Arora', TRUE),
  ('OPS', 'Operations', 'Nikhil Rao', TRUE),
  ('SUP', 'Customer Support', 'Tanvi Sethi', TRUE),
  ('FIN', 'Finance', 'Kabir Shah', TRUE),
  ('HR', 'Human Resources', 'Priya Nair', TRUE),
  ('IT', 'IT', '', TRUE)
ON CONFLICT (code) DO NOTHING;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS date_of_leaving TEXT,
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS employee_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  dob TEXT,
  photo TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  personal_email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  permanent_address TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  dependants JSONB NOT NULL DEFAULT '[]'::jsonb,
  emergency_contacts JSONB NOT NULL DEFAULT '[]'::jsonb,
  previous_employment JSONB NOT NULL DEFAULT '[]'::jsonb,
  education JSONB NOT NULL DEFAULT '[]'::jsonb,
  bank_account_enc TEXT,
  ifsc TEXT NOT NULL DEFAULT '',
  bank_name TEXT NOT NULL DEFAULT '',
  branch TEXT NOT NULL DEFAULT '',
  account_holder TEXT NOT NULL DEFAULT '',
  pan_enc TEXT,
  aadhaar_enc TEXT,
  uan_enc TEXT,
  esi_enc TEXT,
  documents_enc TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employment_periods (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_on TEXT NOT NULL CHECK (joined_on ~ '^\d{4}-\d{2}-\d{2}$'),
  left_on TEXT CHECK (left_on IS NULL OR left_on ~ '^\d{4}-\d{2}-\d{2}$'),
  employment_type TEXT NOT NULL DEFAULT 'full-time' CHECK (employment_type IN ('full-time', 'intern', 'contract')),
  created_by TEXT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- A person has at most one open employment period.
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_employment_period
  ON employment_periods (user_id)
  WHERE left_on IS NULL;

CREATE INDEX IF NOT EXISTS idx_employment_periods_user ON employment_periods (user_id, joined_on);

CREATE TABLE IF NOT EXISTS company_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name TEXT NOT NULL DEFAULT 'Northwind Technologies Pvt. Ltd.',
  overview TEXT NOT NULL DEFAULT '',
  mission TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO company_settings (id, name, overview, mission)
VALUES (1, 'Northwind Technologies Pvt. Ltd.', '', '')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE offices
  ADD COLUMN IF NOT EXISTS sample BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS note TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE offices
SET sample = TRUE, note = 'Sample coordinates: set the real location.'
WHERE id = 'OFF-1' AND note = '';
