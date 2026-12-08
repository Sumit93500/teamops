-- Forward-only migration 011: Stock locations, stock items, and append-only stock ledger (Step 7)

CREATE SEQUENCE IF NOT EXISTS stock_items_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS stock_ledger_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS stock_transfers_seq START WITH 1;

CREATE TABLE IF NOT EXISTS stock_locations (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  name TEXT NOT NULL,
  office_id TEXT REFERENCES offices(id),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_stock_locations_name_lower ON stock_locations (LOWER(name));

CREATE TABLE IF NOT EXISTS stock_items (
  id TEXT PRIMARY KEY,
  sku TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('it', 'furniture', 'stationery', 'pantry')),
  item_kind TEXT NOT NULL DEFAULT 'consumable' CHECK (item_kind IN ('consumable', 'access-card')),
  unit TEXT NOT NULL DEFAULT 'unit',
  reorder_level_hundredths BIGINT NOT NULL DEFAULT 0 CHECK (reorder_level_hundredths >= 0),
  unit_price_paise BIGINT CHECK (unit_price_paise IS NULL OR unit_price_paise >= 0),
  default_location_id TEXT REFERENCES stock_locations(id),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_stock_items_name_lower ON stock_items (LOWER(name));
CREATE UNIQUE INDEX IF NOT EXISTS idx_stock_items_sku_lower ON stock_items (LOWER(sku)) WHERE sku <> '';

CREATE TABLE IF NOT EXISTS stock_ledger (
  id TEXT PRIMARY KEY,
  seq BIGINT NOT NULL UNIQUE,
  item_id TEXT NOT NULL REFERENCES stock_items(id) ON DELETE RESTRICT,
  location_id TEXT NOT NULL REFERENCES stock_locations(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK (kind IN ('opening', 'receive', 'issue', 'return', 'transfer', 'adjust')),
  qty_hundredths BIGINT NOT NULL CHECK (qty_hundredths > 0),
  delta_hundredths BIGINT NOT NULL CHECK (delta_hundredths <> 0),
  move_date TEXT NOT NULL CHECK (move_date ~ '^\d{4}-\d{2}-\d{2}$'),
  by_person_id TEXT NOT NULL REFERENCES users(id),
  to_person_id TEXT REFERENCES users(id),
  department_code TEXT REFERENCES departments(code),
  reason TEXT NOT NULL,
  reference TEXT NOT NULL DEFAULT '',
  transfer_id TEXT,
  counterparty_location_id TEXT REFERENCES stock_locations(id),
  reverses TEXT REFERENCES stock_ledger(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Opening balance may be recorded at most once per (item_id, location_id).
CREATE UNIQUE INDEX IF NOT EXISTS idx_stock_ledger_opening_once
  ON stock_ledger (item_id, location_id)
  WHERE kind = 'opening';

-- Each movement can be reversed at most once.
CREATE UNIQUE INDEX IF NOT EXISTS idx_stock_ledger_reverse_once
  ON stock_ledger (reverses)
  WHERE reverses IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_stock_ledger_item_loc ON stock_ledger (item_id, location_id, move_date, seq);
CREATE INDEX IF NOT EXISTS idx_stock_ledger_person ON stock_ledger (to_person_id, item_id) WHERE to_person_id IS NOT NULL;

CREATE OR REPLACE FUNCTION stock_ledger_immutable()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'stock_ledger is append-only: % is not allowed', TG_OP;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_stock_ledger_no_update ON stock_ledger;
CREATE TRIGGER trg_stock_ledger_no_update
  BEFORE UPDATE ON stock_ledger
  FOR EACH ROW EXECUTE FUNCTION stock_ledger_immutable();

DROP TRIGGER IF EXISTS trg_stock_ledger_no_delete ON stock_ledger;
CREATE TRIGGER trg_stock_ledger_no_delete
  BEFORE DELETE ON stock_ledger
  FOR EACH ROW EXECUTE FUNCTION stock_ledger_immutable();

DROP TRIGGER IF EXISTS trg_stock_ledger_no_truncate ON stock_ledger;
CREATE TRIGGER trg_stock_ledger_no_truncate
  BEFORE TRUNCATE ON stock_ledger
  FOR EACH STATEMENT EXECUTE FUNCTION stock_ledger_immutable();