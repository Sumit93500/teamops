# OfficeOS Backend

Step 1 & Step 2a backend service for OfficeOS (authentication, RBAC, append-only audit logging, multi-session attendance, and saved places), built to match the client data layer contracts in `assets/js/`.

## Stack

- **Runtime:** Node.js 20+ (ES modules)
- **HTTP:** Express 5
- **Database:** PostgreSQL (`pg` Pool when `DATABASE_URL` is set; `@electric-sql/pglite` for zero-install local dev and tests)
- **Tests:** `node:test` and `node:assert/strict`

## Folder Layout

```text
backend/
  package.json                  ESM package config and npm scripts
  db/
    migrations/
      001_init.sql              Initial PostgreSQL schema + UPDATE/DELETE audit triggers
      002_step1b.sql            BEFORE TRUNCATE audit trigger + email_outbox table
      003_email_outbox_status.sql  email_outbox status/sent_at columns + legacy token scrubbing
      004_attendance_places.sql attendance_days, attendance_sessions, saved_places, place_change_requests, place_settings, offices, devices
    migrate.js                  Forward-only migration runner (schema_migrations)
    pool.js                     DB adapter (pg Pool via DATABASE_URL with optional schema isolation, or PGlite)
  generated/
    permissions.json            Exported snapshot from assets/js/config/{permissions,roles}.js
  src/
    app.js                      Express 5 app factory (Origin check, trust proxy, cookie auth, rate limits, RBAC, attendance/places routes)
    server.js                   HTTP server entrypoint
    crypto.js                   PBKDF2-SHA256 (210,000 iterations), dummy verify credential, SHA-256 token hashing
    audit.js                    Transactional audit log writer (caps stored email meta to 254 chars)
    mailer.js                   Pluggable email transport (dev/test in-memory capture + token-masked console log)
    geo.js                      IST office clock, Haversine distance, 3-dp / 5-dp rounding
    places.js                   Saved places, first-capture & HR review, temporary places, location change requests, settings
    attendance.js               Multi-session check-in/out, 60s repeat guard, device limit, break/gap/late/early summary
    rbac.js                     Permission sync, effective permissions, override management, middleware
    auth.js                     Atomic lockout login, logout, session check, change/set password, invite/reset/account control
    rate-limit.js               Sliding-window limiter (per IP & per email, 1 audit row per key per window)
  tools/
    export-permissions.js       Reads assets/js/config/{permissions,roles}.js -> generated/permissions.json
    bootstrap-admin.js          Creates the initial Admin account (env vars or TTY prompt)
  tests/
    helpers/db.js               Per-test isolated DB helper (unique Postgres schema when DATABASE_URL is set, else PGlite)
    backend.test.js             Step 1 integration tests (migrations, auth, RBAC, hardening, invite/reset, audit, bootstrap)
    attendance_places.test.js   Step 2a tests (sessions, gaps/break, geo/modes, saved places, change requests, 10-way race)
    mutations.test.js           Mutation checks verifying test sensitivity
```

## Conventions & Hardening

- **Formatting:** New `.js` files use CRLF (`\r\n`) line endings and no final newline.
- **No demo passwords:** Demo credentials from `assets/js/config/demo.js` are never used or stored in `backend/`.
- **Permission source of truth:** `assets/js/config/permissions.js` and `roles.js` remain authoritative. Run `npm run export-permissions` in `backend/`.
- **Admin user/account routes permission mapping (`users:*`):**
  - `POST /admin/users/:id/invite` -> `users:create`
  - `POST /admin/users/:id/reset-password` -> `users:reset-password`
  - `POST /admin/users/:id/unlock` -> `users:edit`
  - `POST /admin/users/:id/disable` -> `users:deactivate`
  - `POST /admin/users/:id/enable` -> `users:deactivate`
- **Sessions & passwords:** Raw tokens are never stored (only SHA-256 hashes). Changing a password revokes all other sessions of that user; disabling or resetting revokes all sessions. Unknown emails run a dummy PBKDF2 verification to match timing.
- **Proxy & Origin:** `TRUST_PROXY` sets Express `trust proxy` (`Number(process.env.TRUST_PROXY ?? (NODE_ENV === "production" ? 1 : 0))`). State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) with an `Origin` header must match the request host or `ALLOWED_ORIGINS` (comma-separated).
- **Audit immutability:** `audit_log` has `BEFORE UPDATE`, `BEFORE DELETE`, and `BEFORE TRUNCATE` triggers. In production, the app database role **must have no `UPDATE`, `DELETE`, or `TRUNCATE` privileges on `audit_log`**.
- **Forward-only migrations:** Never edit an applied migration; add a new numbered `.sql` file under `backend/db/migrations/`.

## Attendance & Saved Places

- **Server clock:** All timestamps and office dates (`Asia/Kolkata`, UTC+05:30) are computed server-side. Client clocks are never trusted.
- **Multi-session punches:** `attendance_sessions` supports multiple sessions per day (capped by `place_settings.max_sessions`, default 8) with a partial unique index enforcing at most one open session (`out_at IS NULL`) per user. Re-taps within 60 s return HTTP 200 with an `"Already recorded..."` message and write nothing.
- **Day summary:** `first_in`, `last_out`, `worked_minutes` (sum of sessions; gaps taken count toward the shift break without double deduction), `late_minutes` (first in), and `early_minutes` (last out) are recomputed inside the same transaction. Days with no session rows synthesize one session from `first_in` / `last_out`.
- **Location & modes:** Clients submit full-precision readings; the server computes `distance_m` / `outside_by_m`, persists only 3-dp coordinates (`lat3`/`lng3`) on sessions, and discards raw coordinates. Missing location is allowed and flagged (`no-location`); outside-radius follows per-type mode (`record`, `review`, or `block` -> 403).
- **Saved places & change requests:** Home (only when HR-enabled via `users:edit`) and Temporary places (up to 180 days, manager-approved) capture a 5-dp point on first check-in (accuracy <= 50 m) and queue for HR review (rejection voids the place and flags its sessions). Location change requests follow employee -> manager -> IT (pin or 7-day armed capture) -> HR check, with partial unique index enforcing one open request per place and `version` optimistic locking (`409` on conflict).

### Attendance & Places Routes

- `POST /api/attendance/check-in` (`attendance:mark`)
- `POST /api/attendance/check-out` (`attendance:mark`)
- `GET /api/attendance/today` (`attendance:view-own`)
- `GET /api/attendance/days/:date` (`attendance:view-own`)
- `GET /api/places/choices` (`attendance:mark`)
- `GET /api/places/settings` (`users:edit` or `offices:view`)
- `PUT /api/places/settings` (`users:edit`)
- `PUT /api/places/users/:userId/home-eligible` (`users:edit`)
- `PUT /api/places/users/:userId/extra-offices` (`users:edit`)
- `POST /api/places/temporary` (`places:request`)
- `POST /api/places/temporary/:id/decide` (`places:approve` + manager relation/HR fallback; `version`)
- `GET /api/places/review` (`users:edit` or `places:approve`)
- `POST /api/places/:id/review` (`users:edit`; `version`)
- `POST /api/places/:id/pin` (`places:manage`; `version`)
- `POST /api/places/:id/change-requests` (`places:request`)
- `GET /api/places/change-requests/:id` (owner / manager / HR / IT)
- `POST /api/places/change-requests/:id/decide` (`places:approve` + manager relation/HR fallback; `version`)
- `POST /api/places/change-requests/:id/complete` (`places:manage` or `manage_department`; `version`)
- `POST /api/places/change-requests/:id/cancel` (`places:request`; `version`)

## Mailer

- `backend/src/mailer.js` exposes a pluggable transport (`send({ to, subject, text })`).
- Default transport in dev/test captures messages in memory (`capturedEmails`) for tests and logs a console line with query token values masked (`?token=***`).
- Invite and reset flows generate the link in memory, store the `email_outbox` row with `body` containing `"[link sent, not stored]"` and `status = 'queued'`, commit the transaction, and then call `mailer.send(...)` with the real link.
- Delivery updates `email_outbox.status` to `'sent'` (with `sent_at`) or `'failed'`; on failure, an Admin re-issues (generating a new token and invalidating the previous one).

## Test Isolation

- `backend/db/pool.js` accepts an optional `schema` name validated against `^[a-z0-9_]+$`. When combined with `connectionString` (`DATABASE_URL`), it runs `CREATE SCHEMA IF NOT EXISTS "<schema>"` and configures the `pg.Pool` with `options: "-c search_path=<schema>"`.
- `backend/tests/helpers/db.js` (`createTestDb`) creates a unique schema `test_<pid>_<random>` per test DB when `DATABASE_URL` is set, runs migrations inside it, and runs `DROP SCHEMA IF EXISTS "<schema>" CASCADE` on `close()`. Without `DATABASE_URL`, it uses isolated in-memory PGlite instances.

## Response & Error Format

All endpoints follow the OfficeOS contract:

- **Success:** `{ "ok": true, "record": { ... } }`
- **Failure:** `{ "ok": false, "error": "Human-readable message", "field": "fieldName" | null }`

## Running & Testing

```bash
cd backend
npm install
npm run export-permissions
npm test
```

To run against a real PostgreSQL instance (including the parallel lockout concurrency test):

```bash
DATABASE_URL="postgres://user:pass@localhost:5432/officeos_test" npm test
```

To bootstrap the first Admin:

```bash
ADMIN_NAME="Admin User" ADMIN_EMAIL="admin@company.com" ADMIN_PASSWORD="StrongPassword#2026" npm run bootstrap-admin
```
