-- Forward-only migration 023: TE1 part 2 (petty_funds, petty_vouchers, petty_topups, petty_counts, budgets, petty-voucher files)

ALTER TABLE files DROP CONSTRAINT IF EXISTS files_owner_kind_check;
ALTER TABLE files ADD CONSTRAINT files_owner_kind_check
  CHECK (owner_kind IN ('expense', 'expense-line', 'employee-document', 'profile-photo', 'scheduled-report', 'petty-voucher'));

CREATE SEQUENCE IF NOT EXISTS petty_funds_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS petty_vouchers_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS petty_topups_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS petty_counts_seq START WITH 1;

CREATE TABLE IF NOT EXISTS petty_funds (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('office', 'department')),
  code TEXT NOT NULL,
  float_paise BIGINT NOT NULL CHECK (float_paise > 0),
  opening_paise BIGINT NOT NULL CHECK (opening_paise >= 0),
  custodian_id TEXT NOT NULL REFERENCES users(id),
  low_pct INTEGER NOT NULL CHECK (low_pct BETWEEN 1 AND 90),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  set_by TEXT REFERENCES users(id),
  set_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_petty_funds_custodian ON petty_funds (custodian_id) WHERE active = TRUE;

CREATE TABLE IF NOT EXISTS petty_vouchers (
  id TEXT PRIMARY KEY,
  fund_id TEXT NOT NULL REFERENCES petty_funds(id) ON DELETE RESTRICT,
  voucher_date TEXT NOT NULL CHECK (voucher_date ~ '^\d{4}-\d{2}-\d{2}$'),
  category TEXT NOT NULL CHECK (category IN ('stationery', 'travel', 'food', 'courier', 'repairs', 'other')),
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  note TEXT NOT NULL,
  receipt TEXT,
  receipt_meta JSONB,
  status TEXT NOT NULL CHECK (status IN ('recorded', 'waiting-finance', 'rejected')),
  recorded_by TEXT NOT NULL REFERENCES users(id),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_by TEXT REFERENCES users(id),
  decided_at TIMESTAMPTZ,
  decision_note TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_petty_vouchers_fund_status ON petty_vouchers (fund_id, status);
CREATE INDEX IF NOT EXISTS idx_petty_vouchers_date ON petty_vouchers (voucher_date, id);

CREATE TABLE IF NOT EXISTS petty_topups (
  id TEXT PRIMARY KEY,
  fund_id TEXT NOT NULL REFERENCES petty_funds(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  why TEXT NOT NULL CHECK (why IN ('low', 'asked')),
  asked_by TEXT NOT NULL REFERENCES users(id),
  asked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_by TEXT REFERENCES users(id),
  decided_at TIMESTAMPTZ,
  amount_paise BIGINT CHECK (amount_paise IS NULL OR amount_paise >= 0),
  note TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- At most one open pending top-up per fund.
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_petty_topup
  ON petty_topups (fund_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_petty_topups_fund_status ON petty_topups (fund_id, status);

CREATE TABLE IF NOT EXISTS petty_counts (
  id TEXT PRIMARY KEY,
  fund_id TEXT NOT NULL REFERENCES petty_funds(id) ON DELETE RESTRICT,
  month TEXT NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  count_date TEXT NOT NULL CHECK (count_date ~ '^\d{4}-\d{2}-\d{2}$'),
  counted_paise BIGINT NOT NULL CHECK (counted_paise >= 0),
  book_paise BIGINT NOT NULL,
  difference_paise BIGINT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  counted_by TEXT NOT NULL REFERENCES users(id),
  counted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_petty_counts_fund_month ON petty_counts (fund_id, month);

CREATE TABLE IF NOT EXISTS budgets (
  month TEXT NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  department TEXT NOT NULL REFERENCES departments(code) ON DELETE RESTRICT,
  category TEXT NOT NULL CHECK (category IN ('travel', 'fuel', 'petty', 'other')),
  amount_paise BIGINT CHECK (amount_paise IS NULL OR amount_paise >= 0),
  set_by TEXT REFERENCES users(id),
  set_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  version INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (month, department, category)
);
