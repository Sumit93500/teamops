-- Forward-only migration 018: Reports, scheduled report deliveries, locked job runs, and scheduled-report file support (Step 13)

ALTER TABLE files DROP CONSTRAINT IF EXISTS files_type_check;
ALTER TABLE files ADD CONSTRAINT files_type_check
  CHECK (type IN ('pdf', 'jpg', 'png', 'csv', 'xlsx'));

ALTER TABLE files DROP CONSTRAINT IF EXISTS files_mime_check;
ALTER TABLE files ADD CONSTRAINT files_mime_check
  CHECK (
    mime IN (
      'application/pdf',
      'image/jpeg',
      'image/png',
      'text/csv',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
  );

ALTER TABLE files DROP CONSTRAINT IF EXISTS files_owner_kind_check;
ALTER TABLE files ADD CONSTRAINT files_owner_kind_check
  CHECK (owner_kind IN ('expense', 'expense-line', 'employee-document', 'profile-photo', 'scheduled-report'));

CREATE SEQUENCE IF NOT EXISTS report_schedules_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS report_runs_seq START WITH 1;

CREATE TABLE IF NOT EXISTS report_schedules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  report_kind TEXT NOT NULL CHECK (report_kind IN ('headcount', 'attendance', 'leave', 'expenses', 'assets', 'licences')),
  format TEXT NOT NULL DEFAULT 'csv' CHECK (format IN ('csv', 'xlsx')),
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  office_hour INTEGER NOT NULL CHECK (office_hour BETWEEN 0 AND 23),
  office_minute INTEGER NOT NULL DEFAULT 0 CHECK (office_minute BETWEEN 0 AND 59),
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),
  day_of_month INTEGER CHECK (day_of_month BETWEEN 1 AND 31),
  recipients JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  pause_reason TEXT NOT NULL DEFAULT '',
  next_run_at TIMESTAMPTZ NOT NULL,
  last_run_at TIMESTAMPTZ,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_report_schedules_due ON report_schedules (status, next_run_at);
CREATE INDEX IF NOT EXISTS idx_report_schedules_owner ON report_schedules (owner_id, status);

CREATE TABLE IF NOT EXISTS report_runs (
  id TEXT PRIMARY KEY,
  schedule_id TEXT NOT NULL REFERENCES report_schedules(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMPTZ NOT NULL,
  attempt INTEGER NOT NULL DEFAULT 1 CHECK (attempt BETWEEN 1 AND 10),
  status TEXT NOT NULL CHECK (status IN ('running', 'retry', 'sent', 'failed', 'paused')),
  row_count INTEGER NOT NULL DEFAULT 0,
  file_id TEXT REFERENCES files(id) ON DELETE SET NULL,
  error TEXT NOT NULL DEFAULT '',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_report_runs_sched ON report_runs (schedule_id, started_at DESC, id DESC);
