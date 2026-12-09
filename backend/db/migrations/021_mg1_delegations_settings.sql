-- Forward-only migration 021: MG1 delegations and approval_settings

CREATE SEQUENCE IF NOT EXISTS delegations_seq START WITH 1;

CREATE TABLE IF NOT EXISTS delegations (
  id TEXT PRIMARY KEY,
  from_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  from_date TEXT NOT NULL CHECK (from_date ~ '^\d{4}-\d{2}-\d{2}$'),
  to_date TEXT NOT NULL CHECK (to_date ~ '^\d{4}-\d{2}-\d{2}$'),
  kinds JSONB NOT NULL DEFAULT '"all"'::jsonb,
  note TEXT NOT NULL DEFAULT '',
  set_by TEXT NOT NULL REFERENCES users(id),
  set_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  ended_by TEXT REFERENCES users(id),
  version INTEGER NOT NULL DEFAULT 1,
  CHECK (to_date >= from_date),
  CHECK (from_id <> to_id)
);

CREATE INDEX IF NOT EXISTS idx_delegations_from ON delegations (from_id, from_date, to_date);
CREATE INDEX IF NOT EXISTS idx_delegations_to ON delegations (to_id, from_date, to_date);

CREATE TABLE IF NOT EXISTS approval_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  sla JSONB NOT NULL DEFAULT '{"leave":2,"attendance":2,"expenses":3,"visits":1,"shifts":2,"places":2,"travel":2,"advance":1}'::jsonb,
  max_delegation_days INTEGER NOT NULL DEFAULT 60 CHECK (max_delegation_days BETWEEN 1 AND 90),
  fallback_role TEXT NOT NULL DEFAULT 'hr' CHECK (fallback_role IN ('hr', 'admin')),
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO approval_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
