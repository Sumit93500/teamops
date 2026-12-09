-- Forward-only migration 019: People-manager flags (MG1) and per-recipient delivery tracking on report_runs

ALTER TABLE report_runs
  ADD COLUMN IF NOT EXISTS sent_recipients JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS manager_flags (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  value BOOLEAN NOT NULL,
  set_by TEXT REFERENCES users(id),
  set_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  version INTEGER NOT NULL DEFAULT 1
);
