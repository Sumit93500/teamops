-- Forward-only migration 014: IT desk requests, offboarding checklist items, timeline comments, review trail, SLA, and unlock requests (Step 9)

CREATE SEQUENCE IF NOT EXISTS it_requests_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS it_activity_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS unlock_requests_seq START WITH 1;

CREATE TABLE IF NOT EXISTS it_sla_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  low_hours INTEGER NOT NULL DEFAULT 72 CHECK (low_hours BETWEEN 1 AND 720),
  normal_hours INTEGER NOT NULL DEFAULT 24 CHECK (normal_hours BETWEEN 1 AND 720),
  high_hours INTEGER NOT NULL DEFAULT 8 CHECK (high_hours BETWEEN 1 AND 720),
  urgent_hours INTEGER NOT NULL DEFAULT 4 CHECK (urgent_hours BETWEEN 1 AND 720),
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO it_sla_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS it_requests (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (
    type IN (
      'new-account',
      'password-reset',
      'account-unlock',
      'access-request',
      'asset-request',
      'asset-return',
      'software-request',
      'offboarding',
      'it-issue',
      'place-change'
    )
  ),
  requester_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  subject_person_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  state TEXT NOT NULL DEFAULT 'open' CHECK (
    state IN ('open', 'in-progress', 'awaiting-approval', 'approved', 'rejected', 'done', 'cancelled')
  ),
  assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
  due_at TIMESTAMPTZ NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  prepared JSONB,
  prepared_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  approved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  worked_by JSONB NOT NULL DEFAULT '[]'::jsonb,
  place_change_id TEXT REFERENCES place_change_requests(id),
  closed_note TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- At most one linked IT request per place change request.
CREATE UNIQUE INDEX IF NOT EXISTS idx_it_one_place_change
  ON it_requests (place_change_id)
  WHERE place_change_id IS NOT NULL;

-- At most one open offboarding request per employee.
CREATE UNIQUE INDEX IF NOT EXISTS idx_it_one_open_offboarding
  ON it_requests (subject_person_id)
  WHERE type = 'offboarding' AND state IN ('open', 'in-progress', 'awaiting-approval', 'approved', 'rejected');

-- At most one open new-account request per employee.
CREATE UNIQUE INDEX IF NOT EXISTS idx_it_one_open_new_account
  ON it_requests (subject_person_id)
  WHERE type = 'new-account' AND state IN ('open', 'in-progress', 'awaiting-approval', 'approved', 'rejected');

CREATE INDEX IF NOT EXISTS idx_it_requests_state ON it_requests (state, due_at);
CREATE INDEX IF NOT EXISTS idx_it_requests_requester ON it_requests (requester_id, state);
CREATE INDEX IF NOT EXISTS idx_it_requests_assigned ON it_requests (assigned_to, state);

CREATE TABLE IF NOT EXISTS it_request_items (
  id BIGSERIAL PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES it_requests(id) ON DELETE RESTRICT,
  item_key TEXT NOT NULL CHECK (item_key IN ('disable-signin', 'return-assets', 'revoke-licences', 'remove-overrides', 'clear-devices')),
  label TEXT NOT NULL,
  sensitive BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done', 'waived')),
  done_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  done_at TIMESTAMPTZ,
  waive_reason TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  UNIQUE (request_id, item_key)
);

CREATE TABLE IF NOT EXISTS it_request_comments (
  id BIGSERIAL PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES it_requests(id) ON DELETE RESTRICT,
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  entry_kind TEXT NOT NULL CHECK (
    entry_kind IN ('created', 'assigned', 'comment', 'status', 'approved', 'rejected', 'executed', 'cancelled', 'reviewed')
  ),
  body TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_it_request_comments_req ON it_request_comments (request_id, id);

CREATE TABLE IF NOT EXISTS it_activity (
  id TEXT PRIMARY KEY,
  request_id TEXT REFERENCES it_requests(id),
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  person_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL,
  override BOOLEAN NOT NULL DEFAULT FALSE,
  break_glass BOOLEAN NOT NULL DEFAULT FALSE,
  summary TEXT NOT NULL,
  reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_it_activity_reviewed ON it_activity (reviewed_by, created_at DESC);

CREATE TABLE IF NOT EXISTS unlock_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  locked_at TIMESTAMPTZ NOT NULL,
  locked_until TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 5 CHECK (attempts >= 1),
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'unlocked', 'dismissed')),
  decided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  decided_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- At most one open unlock request per person.
CREATE UNIQUE INDEX IF NOT EXISTS idx_unlock_one_open_per_user
  ON unlock_requests (user_id)
  WHERE status = 'open';

CREATE INDEX IF NOT EXISTS idx_unlock_requests_status ON unlock_requests (status, locked_at);