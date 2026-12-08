-- Forward-only Step 2a migration: multi-session attendance, saved places, place change requests, settings, devices, offices

CREATE SEQUENCE IF NOT EXISTS saved_places_seq START 1;
CREATE SEQUENCE IF NOT EXISTS place_changes_seq START 1;
CREATE SEQUENCE IF NOT EXISTS devices_seq START 1;

CREATE TABLE IF NOT EXISTS offices (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('head', 'branch')),
  address TEXT NOT NULL DEFAULT '',
  state TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  radius_m INTEGER NOT NULL DEFAULT 150 CHECK (radius_m BETWEEN 20 AND 1000),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO offices (id, name, type, address, state, lat, lng, radius_m, active)
VALUES ('OFF-1', 'Head office', 'head', 'Sector 44, Gurugram, Haryana 122003', 'Haryana', 28.4523, 77.0723, 150, TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS user_offices (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  office_id TEXT NOT NULL REFERENCES offices(id),
  home_eligible BOOLEAN NOT NULL DEFAULT FALSE,
  extra_office_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_devices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, token_hash)
);

CREATE INDEX IF NOT EXISTS idx_user_devices_token_hash ON user_devices (token_hash);

CREATE TABLE IF NOT EXISTS place_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  max_sessions INTEGER NOT NULL DEFAULT 8 CHECK (max_sessions BETWEEN 1 AND 20),
  office_radius_m INTEGER CHECK (office_radius_m IS NULL OR office_radius_m BETWEEN 10 AND 5000),
  home_radius_m INTEGER NOT NULL DEFAULT 100 CHECK (home_radius_m BETWEEN 10 AND 5000),
  temporary_radius_m INTEGER NOT NULL DEFAULT 100 CHECK (temporary_radius_m BETWEEN 10 AND 5000),
  office_mode TEXT NOT NULL DEFAULT 'record' CHECK (office_mode IN ('record', 'review', 'block')),
  home_mode TEXT NOT NULL DEFAULT 'review' CHECK (home_mode IN ('record', 'review', 'block')),
  temporary_mode TEXT NOT NULL DEFAULT 'review' CHECK (temporary_mode IN ('record', 'review', 'block')),
  manage_department TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO place_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS attendance_days (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  work_date TEXT NOT NULL CHECK (work_date ~ '^\d{4}-\d{2}-\d{2}$'),
  first_in TEXT,
  last_out TEXT,
  worked_minutes INTEGER,
  late_minutes INTEGER NOT NULL DEFAULT 0,
  early_minutes INTEGER NOT NULL DEFAULT 0,
  shift_start TEXT NOT NULL DEFAULT '09:30',
  shift_end TEXT NOT NULL DEFAULT '18:30',
  grace_minutes INTEGER NOT NULL DEFAULT 15,
  break_minutes INTEGER NOT NULL DEFAULT 0,
  flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, work_date)
);

CREATE TABLE IF NOT EXISTS attendance_sessions (
  id BIGSERIAL PRIMARY KEY,
  day_id BIGINT NOT NULL REFERENCES attendance_days(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  in_at TIMESTAMPTZ NOT NULL,
  out_at TIMESTAMPTZ,
  in_hhmm TEXT NOT NULL,
  out_hhmm TEXT,
  place_type TEXT,
  place_ref TEXT,
  place_name TEXT,
  in_source TEXT NOT NULL DEFAULT 'manual' CHECK (in_source IN ('manual', 'mobile', 'biometric', 'integration')),
  out_source TEXT CHECK (out_source IS NULL OR out_source IN ('manual', 'mobile', 'biometric', 'integration')),
  lat3 DOUBLE PRECISION,
  lng3 DOUBLE PRECISION,
  accuracy_m INTEGER,
  distance_m INTEGER,
  out_lat3 DOUBLE PRECISION,
  out_lng3 DOUBLE PRECISION,
  out_accuracy_m INTEGER,
  out_distance_m INTEGER,
  radius_m INTEGER,
  outside_by_m INTEGER,
  device_id TEXT,
  flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (day_id, seq)
);

-- At most one open session per user at a time.
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_session_per_user
  ON attendance_sessions (user_id)
  WHERE out_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_attendance_sessions_day_id ON attendance_sessions (day_id);

CREATE TABLE IF NOT EXISTS saved_places (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('home', 'temporary')),
  name TEXT NOT NULL,
  lat5 DOUBLE PRECISION,
  lng5 DOUBLE PRECISION,
  accuracy_m INTEGER,
  state TEXT NOT NULL CHECK (state IN ('pending', 'approved', 'saved', 'voided', 'declined', 'cancelled')),
  from_date TEXT,
  to_date TEXT,
  reason TEXT NOT NULL DEFAULT '',
  manager_id TEXT REFERENCES users(id),
  stage TEXT CHECK (stage IS NULL OR stage IN ('manager', 'hr')),
  captured_at TIMESTAMPTZ,
  review JSONB,
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_home_place_per_user
  ON saved_places (user_id)
  WHERE type = 'home';

CREATE INDEX IF NOT EXISTS idx_saved_places_user_id ON saved_places (user_id);

CREATE TABLE IF NOT EXISTS place_change_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  place_id TEXT NOT NULL REFERENCES saved_places(id) ON DELETE CASCADE,
  place_type TEXT NOT NULL CHECK (place_type IN ('home', 'temporary')),
  place_name TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('waiting-manager', 'waiting-it', 'armed', 'done', 'rejected', 'cancelled', 'expired')),
  manager_id TEXT REFERENCES users(id),
  stage TEXT CHECK (stage IS NULL OR stage IN ('manager', 'hr')),
  it_request_id TEXT,
  armed_until TEXT,
  from_point JSONB,
  to_point JSONB,
  note TEXT NOT NULL DEFAULT '',
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- At most one open change request per saved place.
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_change_per_place
  ON place_change_requests (place_id)
  WHERE status IN ('waiting-manager', 'waiting-it', 'armed');

CREATE INDEX IF NOT EXISTS idx_place_changes_user_id ON place_change_requests (user_id);
