-- Forward-only migration 013: Tasks, task comments, announcements, and announcement read receipts (Step 8)

CREATE SEQUENCE IF NOT EXISTS tasks_personal_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS tasks_work_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS announcements_seq START WITH 1;

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('personal', 'work')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  owner_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  assignee_id TEXT REFERENCES users(id),
  assigner_id TEXT REFERENCES users(id),
  report_to_id TEXT REFERENCES users(id),
  status TEXT NOT NULL CHECK (
    (kind = 'personal' AND status IN ('pending', 'in-progress', 'done'))
    OR (kind = 'work' AND status IN ('pending', 'in-progress', 'done', 'cancelled'))
  ),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  due_date TEXT CHECK (
    (due_date IS NULL OR due_date ~ '^\d{4}-\d{2}-\d{2}$')
    AND (kind = 'personal' OR due_date IS NOT NULL)
  ),
  started_at TIMESTAMPTZ,
  done_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_personal_owner ON tasks (kind, owner_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_work_assignee ON tasks (kind, assignee_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_work_assigner ON tasks (kind, assigner_id);
CREATE INDEX IF NOT EXISTS idx_tasks_work_report_to ON tasks (kind, report_to_id);

CREATE TABLE IF NOT EXISTS task_comments (
  id BIGSERIAL PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  actor_id TEXT NOT NULL REFERENCES users(id),
  entry_kind TEXT NOT NULL CHECK (entry_kind IN ('created', 'assigned', 'status', 'comment', 'reassigned', 'reopened', 'cancelled', 'edited')),
  body TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_task_comments_task ON task_comments (task_id, id);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  audience_type TEXT NOT NULL DEFAULT 'all' CHECK (audience_type IN ('all', 'department', 'role')),
  audience_value TEXT,
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'ended')),
  expires_on TEXT CHECK (expires_on IS NULL OR expires_on ~ '^\d{4}-\d{2}-\d{2}$'),
  posted_by TEXT NOT NULL REFERENCES users(id),
  posted_at TIMESTAMPTZ,
  edited_by TEXT REFERENCES users(id),
  edited_at TIMESTAMPTZ,
  ended_by TEXT REFERENCES users(id),
  ended_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (audience_type = 'all' AND audience_value IS NULL)
    OR (audience_type IN ('department', 'role') AND audience_value IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_announcements_status_pin ON announcements (status, pinned DESC, posted_at DESC);

CREATE TABLE IF NOT EXISTS announcement_reads (
  announcement_id TEXT NOT NULL REFERENCES announcements(id) ON DELETE RESTRICT,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (announcement_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_announcement_reads_user ON announcement_reads (user_id, read_at DESC);