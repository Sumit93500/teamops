-- Forward-only migration 009: Fixed assets, assignments, requests, maintenance, disposals, and lifecycle events (Step 6)

CREATE SEQUENCE IF NOT EXISTS assets_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS asset_requests_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS asset_maintenance_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS asset_disposals_seq START WITH 1;

CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  tag TEXT NOT NULL,
  tag_edited BOOLEAN NOT NULL DEFAULT FALSE,
  serial TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('laptop', 'monitor', 'phone', 'printer', 'furniture', 'other')),
  make_model TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'in-store' CHECK (state IN ('in-store', 'assigned', 'under-maintenance', 'retired', 'disposed')),
  holder_id TEXT REFERENCES users(id),
  condition TEXT CHECK (condition IS NULL OR condition IN ('good', 'fair', 'poor')),
  location_id TEXT REFERENCES offices(id),
  purchase_date TEXT CHECK (purchase_date IS NULL OR purchase_date ~ '^\d{4}-\d{2}-\d{2}$'),
  purchase_price_paise BIGINT CHECK (purchase_price_paise IS NULL OR purchase_price_paise >= 0),
  salvage_value_paise BIGINT CHECK (salvage_value_paise IS NULL OR salvage_value_paise >= 0),
  useful_life_years INTEGER CHECK (useful_life_years IS NULL OR useful_life_years BETWEEN 1 AND 100),
  depreciation_method TEXT NOT NULL DEFAULT 'slm' CHECK (depreciation_method IN ('slm', 'wdv')),
  wdv_rate_bp INTEGER CHECK (wdv_rate_bp IS NULL OR wdv_rate_bp BETWEEN 0 AND 10000),
  vendor_name TEXT NOT NULL DEFAULT '',
  invoice_ref TEXT NOT NULL DEFAULT '',
  warranty_until TEXT CHECK (warranty_until IS NULL OR warranty_until ~ '^\d{4}-\d{2}-\d{2}$'),
  retired_on TEXT CHECK (retired_on IS NULL OR retired_on ~ '^\d{4}-\d{2}-\d{2}$'),
  retire_reason TEXT NOT NULL DEFAULT '',
  disposed_on TEXT CHECK (disposed_on IS NULL OR disposed_on ~ '^\d{4}-\d{2}-\d{2}$'),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_assets_tag_lower ON assets (LOWER(tag));
CREATE UNIQUE INDEX IF NOT EXISTS idx_assets_serial_lower ON assets (LOWER(serial)) WHERE serial <> '';

CREATE TABLE IF NOT EXISTS asset_assignments (
  id BIGSERIAL PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  person_id TEXT NOT NULL REFERENCES users(id),
  assigned_from TEXT NOT NULL CHECK (assigned_from ~ '^\d{4}-\d{2}-\d{2}$'),
  assigned_to TEXT CHECK (assigned_to IS NULL OR assigned_to ~ '^\d{4}-\d{2}-\d{2}$'),
  issued_by TEXT NOT NULL REFERENCES users(id),
  returned_to TEXT REFERENCES users(id),
  condition_at_issue TEXT NOT NULL CHECK (condition_at_issue IN ('good', 'fair', 'poor')),
  condition_at_return TEXT CHECK (condition_at_return IS NULL OR condition_at_return IN ('good', 'fair', 'poor')),
  issue_notes TEXT NOT NULL DEFAULT '',
  return_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- At most one open assignment per asset.
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_assignment_per_asset
  ON asset_assignments (asset_id)
  WHERE assigned_to IS NULL;

CREATE INDEX IF NOT EXISTS idx_asset_assignments_person ON asset_assignments (person_id, assigned_to);

CREATE TABLE IF NOT EXISTS asset_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('laptop', 'monitor', 'phone', 'printer', 'furniture', 'other')),
  reason TEXT NOT NULL,
  replaces_tag TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'fulfilled', 'rejected', 'cancelled', 'closed')),
  stage TEXT NOT NULL CHECK (stage IN ('manager', 'admin', 'fulfilment', 'done')),
  manager_id TEXT REFERENCES users(id),
  asset_id TEXT REFERENCES assets(id),
  asset_tag TEXT,
  applied_on TEXT NOT NULL CHECK (applied_on ~ '^\d{4}-\d{2}-\d{2}$'),
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_asset_requests_user ON asset_requests (user_id, status);

CREATE TABLE IF NOT EXISTS asset_maintenance (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  maint_date TEXT NOT NULL CHECK (maint_date ~ '^\d{4}-\d{2}-\d{2}$'),
  issue TEXT NOT NULL,
  cost_paise BIGINT NOT NULL DEFAULT 0 CHECK (cost_paise >= 0),
  vendor_name TEXT NOT NULL DEFAULT '',
  next_service_due TEXT CHECK (next_service_due IS NULL OR next_service_due ~ '^\d{4}-\d{2}-\d{2}$'),
  status TEXT NOT NULL CHECK (status IN ('open', 'done')),
  notes TEXT NOT NULL DEFAULT '',
  opened_by TEXT NOT NULL REFERENCES users(id),
  closed_on TEXT CHECK (closed_on IS NULL OR closed_on ~ '^\d{4}-\d{2}-\d{2}$'),
  closed_by TEXT REFERENCES users(id),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_asset_maintenance_asset ON asset_maintenance (asset_id, status);

CREATE TABLE IF NOT EXISTS asset_disposals (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL UNIQUE REFERENCES assets(id) ON DELETE CASCADE,
  disposal_date TEXT NOT NULL CHECK (disposal_date ~ '^\d{4}-\d{2}-\d{2}$'),
  reason TEXT NOT NULL,
  sale_value_paise BIGINT CHECK (sale_value_paise IS NULL OR sale_value_paise >= 0),
  book_value_paise BIGINT,
  gain_or_loss_paise BIGINT,
  disposed_by TEXT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS asset_events (
  id BIGSERIAL PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  event_date TEXT NOT NULL CHECK (event_date ~ '^\d{4}-\d{2}-\d{2}$'),
  by_id TEXT REFERENCES users(id),
  from_state TEXT,
  to_state TEXT,
  person_id TEXT REFERENCES users(id),
  condition TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_asset_events_asset ON asset_events (asset_id, id);
