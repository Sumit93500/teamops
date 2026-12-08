-- Forward-only migration 017: Two-phase import engine runs, row logs, and employee_code uniqueness (Step 11)

CREATE SEQUENCE IF NOT EXISTS import_runs_seq START WITH 1;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS employee_code TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_employee_code
  ON users (LOWER(employee_code))
  WHERE employee_code IS NOT NULL;

CREATE TABLE IF NOT EXISTS import_runs (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL DEFAULT 'employees',
  actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('csv', 'xlsx')),
  file_size INTEGER NOT NULL CHECK (file_size > 0),
  file_sha256 TEXT NOT NULL CHECK (file_sha256 ~ '^[0-9a-f]{64}$'),
  token_hash TEXT UNIQUE,
  expires_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('checked', 'committed', 'failed', 'refused')),
  total_rows INTEGER NOT NULL DEFAULT 0,
  ready_rows INTEGER NOT NULL DEFAULT 0,
  warning_rows INTEGER NOT NULL DEFAULT 0,
  error_rows INTEGER NOT NULL DEFAULT 0,
  imported_count INTEGER NOT NULL DEFAULT 0,
  skipped_count INTEGER NOT NULL DEFAULT 0,
  created_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  failure_reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  committed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_import_runs_created ON import_runs (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_import_runs_actor ON import_runs (actor_id, created_at DESC);

CREATE TABLE IF NOT EXISTS import_rows (
  id BIGSERIAL PRIMARY KEY,
  run_id TEXT NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ok', 'warning', 'error')),
  problems JSONB NOT NULL DEFAULT '[]'::jsonb,
  warnings JSONB NOT NULL DEFAULT '[]'::jsonb,
  payload_enc TEXT,
  created_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  it_request_id TEXT,
  UNIQUE (run_id, row_number)
);

CREATE INDEX IF NOT EXISTS idx_import_rows_run ON import_rows (run_id, row_number);
