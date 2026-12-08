-- Forward-only migration 005: Leave policies, openings, requests, holidays, and attendance corrections (Step 2b)

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS joining_date TEXT,
  ADD COLUMN IF NOT EXISTS employment_type TEXT NOT NULL DEFAULT 'full-time' CHECK (employment_type IN ('full-time', 'intern', 'contract'));

CREATE SEQUENCE IF NOT EXISTS leave_requests_seq START WITH 2300;
CREATE SEQUENCE IF NOT EXISTS holidays_seq START WITH 100;
CREATE SEQUENCE IF NOT EXISTS leave_openings_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS attendance_corrections_seq START WITH 100;

CREATE TABLE IF NOT EXISTS leave_policy (
  band TEXT NOT NULL CHECK (band IN ('intern', 'under1', 'over1')),
  leave_type TEXT NOT NULL CHECK (leave_type IN ('casual', 'sick', 'earned', 'wfh', 'unpaid')),
  label TEXT NOT NULL,
  accrual TEXT NOT NULL CHECK (accrual IN ('perMonth', 'perYear', 'per20Days', 'perMonthReset', 'none', 'unlimited')),
  amount NUMERIC,
  per INTEGER,
  usable_after_months INTEGER NOT NULL DEFAULT 0,
  carry_forward_max NUMERIC NOT NULL DEFAULT 0,
  encash_above NUMERIC,
  active_from TEXT NOT NULL DEFAULT '2026-12-01',
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (band, leave_type)
);

-- Global version row for leave policy edits & optimistic locking across policy updates.
CREATE TABLE IF NOT EXISTS leave_policy_meta (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  active_from TEXT NOT NULL DEFAULT '2026-12-01',
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO leave_policy_meta (id, active_from, version)
VALUES (1, '2026-12-01', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO leave_policy (band, leave_type, label, accrual, amount, per, usable_after_months, carry_forward_max, encash_above, active_from, version)
VALUES
  ('intern', 'casual', 'Casual leave', 'perMonth', 1, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('intern', 'sick', 'Sick leave', 'none', 0, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('intern', 'earned', 'Earned leave', 'none', 0, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('intern', 'wfh', 'Work from home', 'perMonthReset', 4, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('intern', 'unpaid', 'Unpaid leave', 'unlimited', NULL, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('under1', 'casual', 'Casual leave', 'perYear', 12, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('under1', 'sick', 'Sick leave', 'perYear', 8, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('under1', 'earned', 'Earned leave', 'per20Days', 1, 20, 6, 30, NULL, '2026-12-01', 1),
  ('under1', 'wfh', 'Work from home', 'perMonthReset', 4, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('under1', 'unpaid', 'Unpaid leave', 'unlimited', NULL, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('over1', 'casual', 'Casual leave', 'perYear', 12, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('over1', 'sick', 'Sick leave', 'perYear', 8, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('over1', 'earned', 'Earned leave', 'per20Days', 1, 20, 0, 30, 30, '2026-12-01', 1),
  ('over1', 'wfh', 'Work from home', 'perMonthReset', 4, NULL, 0, 0, NULL, '2026-12-01', 1),
  ('over1', 'unpaid', 'Unpaid leave', 'unlimited', NULL, NULL, 0, 0, NULL, '2026-12-01', 1)
ON CONFLICT (band, leave_type) DO NOTHING;

CREATE TABLE IF NOT EXISTS leave_openings (
  id INTEGER PRIMARY KEY DEFAULT nextval('leave_openings_seq'),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  leave_type TEXT NOT NULL CHECK (leave_type IN ('casual', 'sick', 'earned')),
  year INTEGER NOT NULL,
  as_of TEXT NOT NULL,
  balance NUMERIC NOT NULL DEFAULT 0,
  adjust NUMERIC NOT NULL DEFAULT 0,
  carried_in NUMERIC NOT NULL DEFAULT 0,
  by_id TEXT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, leave_type, year)
);

CREATE INDEX IF NOT EXISTS idx_leave_openings_user_year ON leave_openings (user_id, year);

CREATE TABLE IF NOT EXISTS leave_year_closes (
  year INTEGER PRIMARY KEY,
  closed_by TEXT REFERENCES users(id),
  closed_on TEXT NOT NULL,
  rows JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id TEXT PRIMARY KEY,
  holiday_date TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('national', 'company', 'optional')),
  created_by TEXT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_holidays_date ON holidays (holiday_date);

INSERT INTO holidays (id, holiday_date, name, kind)
VALUES
  ('HOL-01', '2026-01-01', 'New Year''s Day', 'company'),
  ('HOL-02', '2026-01-26', 'Republic Day', 'national'),
  ('HOL-03', '2026-03-04', 'Holi', 'company'),
  ('HOL-04', '2026-08-15', 'Independence Day', 'national'),
  ('HOL-05', '2026-10-02', 'Gandhi Jayanti', 'national'),
  ('HOL-06', '2026-10-20', 'Dussehra', 'optional'),
  ('HOL-07', '2026-11-08', 'Diwali', 'company')
ON CONFLICT (holiday_date) DO NOTHING;

CREATE TABLE IF NOT EXISTS leave_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  leave_type TEXT NOT NULL CHECK (leave_type IN ('casual', 'sick', 'earned', 'wfh', 'unpaid')),
  from_date TEXT NOT NULL,
  to_date TEXT NOT NULL,
  duration TEXT NOT NULL DEFAULT 'full' CHECK (duration IN ('full', 'first-half', 'second-half')),
  days NUMERIC NOT NULL,
  reason TEXT NOT NULL,
  contact_phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  stage TEXT NOT NULL CHECK (stage IN ('manager', 'hr', 'done')),
  manager_id TEXT REFERENCES users(id),
  approver_id TEXT REFERENCES users(id),
  applied_on TEXT NOT NULL,
  under_policy BOOLEAN NOT NULL DEFAULT TRUE,
  policy_band TEXT CHECK (policy_band IN ('intern', 'under1', 'over1')),
  lop_days NUMERIC NOT NULL DEFAULT 0,
  advisories JSONB NOT NULL DEFAULT '[]'::jsonb,
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leave_requests_user_status ON leave_requests (user_id, status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON leave_requests (from_date, to_date);

CREATE TABLE IF NOT EXISTS attendance_corrections (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day_id BIGINT REFERENCES attendance_days(id) ON DELETE SET NULL,
  work_date TEXT NOT NULL,
  session_seq INTEGER NOT NULL DEFAULT 1,
  kind TEXT NOT NULL CHECK (kind IN ('late-arrival', 'wrong-in', 'wrong-out', 'missed-check-in', 'missed-check-out', 'missed-both')),
  requested_in TEXT,
  requested_out TEXT,
  old_in TEXT,
  old_out TEXT,
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  stage TEXT NOT NULL CHECK (stage IN ('manager', 'hr', 'done')),
  manager_id TEXT REFERENCES users(id),
  approver_id TEXT REFERENCES users(id),
  applied_on TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_att_corr_user_date ON attendance_corrections (user_id, work_date);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_correction_per_session
  ON attendance_corrections (user_id, work_date, session_seq)
  WHERE status = 'pending';
