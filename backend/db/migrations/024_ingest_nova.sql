-- Forward-only migration 024: Attendance source ingest (devices, API keys, dedupe ledger) & Nova daily usage

-- Allow source names in attendance_sessions.in_source / out_source instead of limiting to 4 literals.
ALTER TABLE attendance_sessions DROP CONSTRAINT IF EXISTS attendance_sessions_in_source_check;
ALTER TABLE attendance_sessions DROP CONSTRAINT IF EXISTS attendance_sessions_out_source_check;
ALTER TABLE attendance_sessions ADD CONSTRAINT attendance_sessions_in_source_check CHECK (length(btrim(in_source)) > 0);
ALTER TABLE attendance_sessions ADD CONSTRAINT attendance_sessions_out_source_check CHECK (out_source IS NULL OR length(btrim(out_source)) > 0);

CREATE SEQUENCE IF NOT EXISTS attendance_sources_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS source_api_keys_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS ingest_batches_seq START WITH 1;

CREATE TABLE IF NOT EXISTS attendance_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('biometric', 'integration', 'mobile', 'manual')),
  office_id TEXT REFERENCES offices(id) ON DELETE RESTRICT,
  max_late_days INTEGER NOT NULL DEFAULT 7 CHECK (max_late_days BETWEEN 1 AND 90),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  version INTEGER NOT NULL DEFAULT 1,
  created_by TEXT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS source_api_keys (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES attendance_sources(id) ON DELETE CASCADE,
  key_hash TEXT NOT NULL UNIQUE CHECK (key_hash ~ '^[0-9a-f]{64}$'),
  label TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  revoked_by TEXT REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_source_api_keys_source ON source_api_keys (source_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ingest_batches (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES attendance_sources(id) ON DELETE CASCADE,
  key_id TEXT REFERENCES source_api_keys(id) ON DELETE SET NULL,
  total_count INTEGER NOT NULL,
  applied_count INTEGER NOT NULL DEFAULT 0,
  duplicate_count INTEGER NOT NULL DEFAULT 0,
  refused_count INTEGER NOT NULL DEFAULT 0,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ingest_batches_source ON ingest_batches (source_id, received_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS ingest_punches (
  id BIGSERIAL PRIMARY KEY,
  batch_id TEXT REFERENCES ingest_batches(id) ON DELETE SET NULL,
  source_id TEXT NOT NULL REFERENCES attendance_sources(id) ON DELETE CASCADE,
  external_id TEXT NOT NULL,
  employee_code TEXT NOT NULL DEFAULT '',
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  punch_at TIMESTAMPTZ,
  work_date TEXT,
  direction TEXT NOT NULL CHECK (direction IN ('in', 'out', 'auto')),
  resolved_direction TEXT CHECK (resolved_direction IS NULL OR resolved_direction IN ('in', 'out')),
  device_ref TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('applied', 'duplicate', 'refused')),
  reason TEXT,
  session_seq INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (source_id, external_id)
);

CREATE INDEX IF NOT EXISTS idx_ingest_punches_batch ON ingest_punches (batch_id, id);

CREATE TABLE IF NOT EXISTS nova_usage_daily (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  usage_date TEXT NOT NULL CHECK (usage_date ~ '^\d{4}-\d{2}-\d{2}$'),
  request_count INTEGER NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, usage_date)
);
