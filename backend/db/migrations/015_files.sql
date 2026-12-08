-- Forward-only migration 015: File metadata & content-addressed blob references (Step 10)

CREATE SEQUENCE IF NOT EXISTS files_seq START WITH 1;

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  sha256 TEXT NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  size INTEGER NOT NULL CHECK (size > 0 AND size <= 5242880),
  type TEXT NOT NULL CHECK (type IN ('pdf', 'jpg', 'png')),
  mime TEXT NOT NULL CHECK (mime IN ('application/pdf', 'image/jpeg', 'image/png')),
  original_name TEXT NOT NULL,
  owner_kind TEXT NOT NULL CHECK (owner_kind IN ('expense', 'expense-line', 'employee-document', 'profile-photo')),
  owner_id TEXT NOT NULL,
  owner_slot TEXT,
  doc_type TEXT NOT NULL DEFAULT '',
  uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  deleted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_files_owner_active
  ON files (owner_kind, owner_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_files_sha256_active
  ON files (sha256)
  WHERE deleted_at IS NULL;
