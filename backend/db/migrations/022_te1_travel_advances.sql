-- Forward-only migration 022: TE1 part 1 (trips, advances, advance_recoveries, claim_links, mileage_entries, expense_settings)

CREATE SEQUENCE IF NOT EXISTS trips_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS advances_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS advance_recoveries_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS mileage_entries_seq START WITH 1;

CREATE TABLE IF NOT EXISTS expense_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  changes JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO expense_settings (id, changes) VALUES (1, '{}'::jsonb) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS trips (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL,
  from_city TEXT NOT NULL,
  to_city TEXT NOT NULL,
  start_date TEXT NOT NULL CHECK (start_date ~ '^\d{4}-\d{2}-\d{2}$'),
  end_date TEXT NOT NULL CHECK (end_date ~ '^\d{4}-\d{2}-\d{2}$'),
  mode TEXT NOT NULL CHECK (mode IN ('flight', 'train', 'bus', 'own-vehicle', 'cab')),
  travel_paise BIGINT NOT NULL DEFAULT 0 CHECK (travel_paise >= 0),
  stay_paise BIGINT NOT NULL DEFAULT 0 CHECK (stay_paise >= 0),
  allowance_paise BIGINT NOT NULL DEFAULT 0 CHECK (allowance_paise >= 0),
  other_paise BIGINT NOT NULL DEFAULT 0 CHECK (other_paise >= 0),
  estimate_paise BIGINT NOT NULL CHECK (estimate_paise > 0),
  advance_paise BIGINT NOT NULL DEFAULT 0 CHECK (advance_paise >= 0 AND advance_paise <= estimate_paise),
  status TEXT NOT NULL CHECK (status IN ('waiting-manager', 'waiting-finance', 'approved', 'rejected', 'cancelled', 'closed')),
  applied_on TEXT NOT NULL CHECK (applied_on ~ '^\d{4}-\d{2}-\d{2}$'),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  advance_id TEXT,
  closed_at TIMESTAMPTZ,
  closed_by TEXT REFERENCES users(id),
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_trips_user_status ON trips (user_id, status);

CREATE TABLE IF NOT EXISTS advances (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  reason TEXT NOT NULL,
  trip_id TEXT REFERENCES trips(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('waiting-manager', 'waiting-finance', 'approved', 'paid', 'rejected', 'cancelled')),
  applied_on TEXT NOT NULL CHECK (applied_on ~ '^\d{4}-\d{2}-\d{2}$'),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  via_trip BOOLEAN NOT NULL DEFAULT FALSE,
  payout JSONB,
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_advances_user_status ON advances (user_id, status);
CREATE INDEX IF NOT EXISTS idx_advances_trip ON advances (trip_id) WHERE trip_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS advance_recoveries (
  id TEXT PRIMARY KEY,
  advance_id TEXT NOT NULL REFERENCES advances(id) ON DELETE CASCADE,
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  recovered_date TEXT NOT NULL CHECK (recovered_date ~ '^\d{4}-\d{2}-\d{2}$'),
  mode TEXT NOT NULL CHECK (mode IN ('cash', 'bank')),
  reference TEXT NOT NULL DEFAULT '',
  recorded_by TEXT NOT NULL REFERENCES users(id),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_advance_recoveries_adv ON advance_recoveries (advance_id, recorded_at);

CREATE TABLE IF NOT EXISTS claim_links (
  claim_id TEXT PRIMARY KEY REFERENCES expense_claims(id) ON DELETE CASCADE,
  trip_id TEXT REFERENCES trips(id) ON DELETE RESTRICT,
  advance_id TEXT REFERENCES advances(id) ON DELETE RESTRICT,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (trip_id IS NOT NULL OR advance_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_claim_links_trip ON claim_links (trip_id) WHERE trip_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_claim_links_adv ON claim_links (advance_id) WHERE advance_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS mileage_entries (
  id TEXT PRIMARY KEY,
  claim_id TEXT NOT NULL UNIQUE REFERENCES expense_claims(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('mileage', 'fuel')),
  entry_date TEXT NOT NULL CHECK (entry_date ~ '^\d{4}-\d{2}-\d{2}$'),
  trip_id TEXT REFERENCES trips(id) ON DELETE RESTRICT,
  vehicle TEXT CHECK (vehicle IS NULL OR vehicle IN ('car', 'bike')),
  km_tenths INTEGER CHECK (km_tenths IS NULL OR km_tenths > 0),
  rate_paise BIGINT CHECK (rate_paise IS NULL OR rate_paise > 0),
  from_place TEXT,
  to_place TEXT,
  odometer_start INTEGER CHECK (odometer_start IS NULL OR odometer_start >= 0),
  odometer_end INTEGER CHECK (odometer_end IS NULL OR odometer_end > odometer_start),
  litres_hundredths INTEGER CHECK (litres_hundredths IS NULL OR litres_hundredths > 0),
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mileage_user_date ON mileage_entries (user_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_mileage_trip ON mileage_entries (trip_id) WHERE trip_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_mileage_vehicle_odo ON mileage_entries (user_id, vehicle, odometer_start, odometer_end) WHERE odometer_start IS NOT NULL;
