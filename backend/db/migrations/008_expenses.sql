-- Forward-only migration 008: Expense claims, lines, approvals, and one-time payments (Step 5)

CREATE SEQUENCE IF NOT EXISTS expense_claims_seq START WITH 3200;

CREATE TABLE IF NOT EXISTS expense_claims (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('travel', 'meals', 'fuel', 'software', 'other')),
  spend_date TEXT NOT NULL CHECK (spend_date ~ '^\d{4}-\d{2}-\d{2}$'),
  reason TEXT NOT NULL,
  total_paise BIGINT NOT NULL CHECK (total_paise > 0),
  line_count INTEGER NOT NULL CHECK (line_count >= 1),
  receipt_meta JSONB,
  advisories JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'paid', 'rejected', 'cancelled')),
  stage TEXT NOT NULL CHECK (stage IN ('manager', 'finance', 'admin', 'payment', 'done')),
  manager_id TEXT REFERENCES users(id),
  applied_on TEXT NOT NULL,
  parent_claim_id TEXT REFERENCES expense_claims(id),
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expense_claims_user_status ON expense_claims (user_id, status);
CREATE INDEX IF NOT EXISTS idx_expense_claims_stage ON expense_claims (status, stage);

CREATE TABLE IF NOT EXISTS expense_lines (
  id BIGSERIAL PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES expense_claims(id) ON DELETE CASCADE,
  line_no INTEGER NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('travel', 'meals', 'fuel', 'software', 'other')),
  description TEXT NOT NULL,
  spend_date TEXT NOT NULL CHECK (spend_date ~ '^\d{4}-\d{2}-\d{2}$'),
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  UNIQUE (claim_id, line_no)
);

CREATE INDEX IF NOT EXISTS idx_expense_lines_claim ON expense_lines (claim_id);

CREATE TABLE IF NOT EXISTS expense_approvals (
  id BIGSERIAL PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES expense_claims(id) ON DELETE CASCADE,
  stage TEXT NOT NULL CHECK (stage IN ('manager', 'finance', 'admin')),
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'auto-approved', 'rejected', 'skipped')),
  actor_id TEXT REFERENCES users(id),
  note TEXT NOT NULL DEFAULT '',
  decided_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expense_approvals_claim ON expense_approvals (claim_id);

CREATE TABLE IF NOT EXISTS expense_payments (
  id BIGSERIAL PRIMARY KEY,
  claim_id TEXT NOT NULL UNIQUE REFERENCES expense_claims(id) ON DELETE CASCADE,
  paid_by TEXT NOT NULL REFERENCES users(id),
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  reference TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
