-- Forward-only migration 016: Store file bytes in PostgreSQL file_blobs with ON DELETE RESTRICT (Step 11)

CREATE TABLE IF NOT EXISTS file_blobs (
  sha256 TEXT PRIMARY KEY CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  bytes BYTEA NOT NULL,
  size INTEGER NOT NULL CHECK (size > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Allow cleanup to detach purged soft-deleted history rows while enforcing ON DELETE RESTRICT for all live references.
ALTER TABLE files
  ALTER COLUMN sha256 DROP NOT NULL;

ALTER TABLE files
  DROP CONSTRAINT IF EXISTS fk_files_blob_sha256;

ALTER TABLE files
  ADD CONSTRAINT fk_files_blob_sha256
  FOREIGN KEY (sha256) REFERENCES file_blobs(sha256) ON DELETE RESTRICT;
