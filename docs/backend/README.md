# OfficeOS Backend

Step 1, 2a, 2b & 3 backend service for OfficeOS (authentication, RBAC, route permission table, append-only audit log read/CSV export, multi-session attendance, saved places, leave, and attendance corrections), built to match the client data layer contracts in `assets/js/`.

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
      005_leave_corrections.sql leave_policy, leave_policy_meta, leave_openings, leave_year_closes, holidays, leave_requests, attendance_corrections
      006_employees_org.sql     departments, employee_profiles (encrypted PII), employment_periods, company_settings, offices extensions
      007_remove_demo_seeds.sql Leaves existing data alone; ensures fresh DB starts without demo company/department/office rows
      008_expenses.sql          expense_claims, expense_lines, expense_approvals, expense_payments
      009_assets.sql            assets, asset_assignments, asset_requests, asset_maintenance, asset_disposals, asset_events
      010_asset_history_restrict.sql Changes asset history FKs (assignments, maintenance, disposals, events, requests) to ON DELETE RESTRICT
      011_stock.sql             stock_locations, stock_items, stock_ledger (append-only triggers, unique opening per item/location)
      012_licences.sql          licences, licence_assignments (one active seat per person/licence, no-delete trigger)
      013_tasks_announcements.sql tasks, task_comments, announcements, announcement_reads (Step 8)
      014_it_desk.sql           it_sla_settings, it_requests, it_request_items, it_request_comments, it_activity, unlock_requests (Step 9)
      015_files.sql             files (file metadata, owner linking, soft delete; Step 10)
      016_file_blobs.sql        file_blobs (bytea storage) & files.sha256 FK ON DELETE RESTRICT (Step 11)
      017_imports.sql           import_runs, import_rows & users.employee_code unique index (Step 11)
    migrate.js                  Forward-only migration runner (schema_migrations)
    seed-demo.js                Explicit demo seed (company, departments, head office; refused when NODE_ENV=production)
    pool.js                     DB adapter (pg Pool via DATABASE_URL with optional schema isolation, or PGlite)
  generated/
    permissions.json            Exported snapshot from assets/js/config/{permissions,roles}.js
  src/
    app.js                      Express 5 app factory, declarative ROUTE_RULES table, Origin/proxy/cookie/rate-limit guards, mounted endpoints
    server.js                   HTTP server entrypoint
    crypto.js                   PBKDF2-SHA256 (210,000 iterations), dummy verify credential, SHA-256 token hashing
    audit.js                    Transactional audit writer, filter + keyset pagination reader, neutralized CSV stream exporter
    mailer.js                   Pluggable email transport (dev/test in-memory capture + token-masked console log)
    geo.js                      IST office clock, Haversine distance, 3-dp / 5-dp rounding
    places.js                   Saved places, first-capture & HR review, temporary places, location change requests, settings
    attendance.js               Multi-session check-in/out, 60s repeat guard, required deviceToken, break/gap/late/early summary
    leave.js                    Tenure leave policies, live holiday/weekend balances, openings/carry, apply/cancel/approve/reject
    corrections.js              Session-level attendance corrections, atomic session rewrite + day recompute, audit trail
    employees.js                Employees, encrypted profiles, field scoping/reveal, employment periods, last-admin & manager-cycle guards
    org.js                      Departments, offices, and company settings management with optimistic locking
    expenses.js                 Integer-paise expense claims, lines, category limits, receipt validation, approval chain, idempotent payout
    storage.js                  Pluggable binary storage interface + PostgreSQL file_blobs driver (default) & memory driver
    files.js                    Streaming multipart upload (`busboy`), single-tx blob+row insert, magic-byte/active-PDF/double-ext guards, owner scoping, single-tx GC
    csv.js                      UTF-8 RFC 4180 CSV parser & formula-safe exporter
    xlsx.js                     Minimal .xlsx reader/writer via built-in `node:zlib` with zip-bomb caps and formula cell detection
    imports.js                  Two-phase employee import engine (dry run + 30-min single-use token + atomic commit, cycle check, injection flagging, batched 500-row inserts)
    imports-modules.js          Attendance, leave balances, assets, licences & stock-opening import forms on the two-phase engine
    exports.js                  Scoped streaming CSV/XLSX module exports (`export:employees`, `export:employees-pay`, `export:leave`, `export:attendance`, `export:expenses`, `export:tasks`, `assets`, `licences`, `stock`), paise->rupees 2dp, field hiding, 50,000-row cap
    assets.js                   Fixed asset register, single open assignment constraint, maintenance, disposal, BigInt paise depreciation, request chain
    stock.js                    Stock locations, consumables & access cards, append-only ledger with FOR UPDATE issue cap, leaver returns
    licences.js                 Software licences, seat capacity locking, integer-paise cost hiding, expiry/renewal, leaver reclaim list
    tasks.js                    Personal (private) & work tasks, due/overdue flags, status/reassign/cancel/reopen, append-only comments
    announcements.js            Broadcast & audience-targeted announcements (all/department/role), draft/publish/pin/expire/end, idempotent read receipts
    it.js                       IT desk tickets, SLA/due dates, new-account staging, place-change link, offboarding checklist, unlock requests & IT activity
    inbox.js                    Unified requests inbox built dynamically from live leave, corrections, expenses, assets, places, place-changes, it & unlock tables
    rbac.js                     Permission sync, effective permissions, override management, middleware
    auth.js                     Atomic lockout login, logout, session check, change/set password, invite/reset/account control
    rate-limit.js               Sliding-window limiter (per IP & per email, 1 audit row per key per window)
  tools/
    export-permissions.js       Reads assets/js/config/{permissions,roles}.js -> generated/permissions.json
    bootstrap-admin.js          Creates the initial Admin account (env vars or TTY prompt)
    import-disk-files.js        One-time migration helper loading verified SHA-256 disk blobs from FILES_DIR into file_blobs
  tests/
    setup.js                    Preloaded by `npm test` via `--import` to set `NODE_ENV=test` across all platforms
    helpers/db.js               Per-test isolated DB helper (unique Postgres schema when DATABASE_URL is set, drops in close/after/exit; else PGlite)
    helpers/drop-schema.js      Synchronous exit-hook helper dropping leftover `test_*` Postgres schemas if a test aborts without `close()`
    backend.test.js             Step 1 integration tests (migrations, auth, RBAC, hardening, invite/reset, audit, bootstrap)
    attendance_places.test.js   Step 2a tests (sessions, double-taps, deviceToken, gaps/break, geo/modes, saved places, change requests, 10-way race)
    leave_corrections.test.js   Step 2b tests (leave balances, half-days, holidays, overlap, cancel, corrections, idempotent approvals, 10-way race)
    step3_guards_audit.test.js  Step 3 tests (correction overlap & future time guards, route table 401/403 enforcement, audit filter/paging/CSV export)
    step4_employees_org.test.js Step 4 tests (access-denied 1/min throttle, 404 scoping, admin/cycle guards, PII encryption/reveal, joiner/leaver rules, 10-way last-admin race)
    step5_expenses_security.test.js Step 5 tests (encryption key guards & rotation, seed isolation, paise totals, expense chain/limits/receipts/payout, 10-way pay race)
    step6_assets.test.js        Step 6 tests (NODE_ENV=test setup, failing-test schema cleanup, asset lifecycle, 10-way assign race, value hiding, depreciation parity, request chain)
    step7_stock_licences.test.js Step 7 tests (migration 010 RESTRICT FKs, append-only stock ledger, 10-way issue race on last 3 units, opening once, 10-way licence seat race, cost hiding, leavers)
    step8_tasks_announcements_inbox.test.js Step 8 tests (tx retry & 20x mutual Admin lock-order race, task privacy/scoping/reassign, announcements audience & 10-way read receipts, unified inbox scoping)
    step9_it_desk.test.js       Step 9 tests (withTxRetry 20-100ms jitter, IT tickets/SLA/staging/activity, 10-way place-change link & symmetric close, leaver offboarding checklist & live holdings, unlock-request lockout clear)
    step10_files_unlock.test.js Step 10 tests (public unlock 202 zero-leak + email/IP limiter, streaming multipart upload/validation/headers, owner access 404, sha256 dedupe, soft delete + GC cleanup, 10-way parallel upload race)
    step11_blobs_import.test.js Step 11 tests (Postgres file_blobs atomic tx/FK/20x cleanup race, import-disk-files, two-phase employee import CSV+XLSX, cycles, CSV injection, 500-row perf, history/permissions)
    step12_imports_exports.test.js Step 12 tests (attendance/leave/assets/licences/stock imports, overlap/cap/opening refusals, stale rollback, CSV+XLSX exports, role scoping, hidden fields, injection neutralization, 50k cap)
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
- **Multi-session punches:** `attendance_sessions` supports multiple sessions per day (capped by `place_settings.max_sessions`, default 8) with a partial unique index enforcing at most one open session (`out_at IS NULL`) per user. Both check-in and check-out require a non-empty `deviceToken` (`400`, `field: "deviceToken"`), and double-taps within 60 s (`TAP_GAP_MS`, same office date, minute step 0 or 1) are checked first and return HTTP 200 with `{ alreadyRecorded: true, message }` without modifying state.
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

## Leave & Attendance Corrections

- **Leave rules & balances:** Live balances are computed from requests, `leave_openings`, `leave_year_closes`, holidays (`national`/`company` holidays and weekends excluded; `optional` holidays count as working days), and tenure bands (`intern`, `under1`, `over1`), preserving `opening + carriedIn + usable - approved - pending`. Half days (`first-half` + `second-half`) are supported on single dates (0.5 day each). Applying checks overlaps (`409`), 7-day past window, checked-in days, and balance (`400`, unless `acceptLossOfPay: true`). Owners can cancel `pending` requests or `approved` requests starting strictly in the future (`from > today`).
- **Leave approvals:** Two-step chain (active reporting manager, then HR/Admin `leave:approve`), falling back directly to HR/Admin when nobody manages the requester; never self.
- **Attendance corrections:** Single-step per-session fixes (`late-arrival`, `wrong-in`, `wrong-out`, `missed-check-in`, `missed-check-out`, `missed-both`) requested via `attendance:regularize` within the 7-day window. Checked at request time AND inside the approval transaction (`FOR UPDATE`): corrected times cannot overlap any other session of that day (touching ends are allowed) and, for today, cannot exceed the current office time. Approved by active reporting manager or HR/Admin (`attendance:approve`, with required note when overriding an active manager); never self. Approval rewrites the target `attendance_sessions` row, recomputes `attendance_days` (`first_in`, `last_out`, `worked_minutes`, `late_minutes`, `early_minutes`) in one transaction, preserves old times in `old_in`/`old_out` and `history`, and audits the change.
- **Idempotency & optimistic locking:** All approval endpoints (leave, corrections, temporary places, place reviews, place changes) lock rows `FOR UPDATE`, return `409` on stale `version`, return `200` with current state when retrying on an already-decided request with matching `version`, and write `audit_log` entries inside the same transaction.

### Leave & Corrections Routes

- `GET /api/leave/holidays` (`leave:view-own`)
- `POST /api/leave/holidays` (`holidays:manage`)
- `DELETE /api/leave/holidays/:id` (`holidays:manage`)
- `GET /api/leave/policy` (`leave:view-own`)
- `PUT /api/leave/policy` (`leave-policy:edit`; `version`)
- `POST /api/leave/years/:year/close` (`leave-policy:edit`)
- `POST /api/leave/openings` (`import:leave-balances`)
- `GET /api/leave/balances` (`leave:view-own`)
- `GET /api/leave/requests` (`leave:view-own`)
- `GET /api/leave/requests/:id` (`leave:view-own`)
- `POST /api/leave/requests` (`leave:create`)
- `POST /api/leave/requests/:id/cancel` (`leave:cancel`)
- `POST /api/leave/requests/:id/decide` (manager relation or `leave:approve`; `version`)
- `GET /api/attendance/corrections` (`attendance:view-own`)
- `GET /api/attendance/corrections/:id` (`attendance:view-own`)
- `POST /api/attendance/corrections` (`attendance:regularize`)
- `POST /api/attendance/corrections/:id/cancel` (`attendance:regularize`)
- `POST /api/attendance/corrections/:id/decide` (manager relation or `attendance:approve`; `version`)

## Declarative Route Table & Audit API

- **Route table (`ROUTE_RULES` in `backend/src/app.js`):** Every HTTP route is declared in `ROUTE_RULES` with `{ method, path, access, permission }` and mounted solely by iterating over `ROUTE_RULES`. Unauthenticated requests to non-public routes return `401`; unauthorized permissioned requests return `403` and record an `access-denied` audit row throttled to at most one row per `(actor, method, routePattern)` per minute (suppressed repeat counts are carried in `meta.suppressedCount` on the next window's row without ever updating `audit_log`). No `/api/*` or `/admin/*` route may be `public`. By-id reads with viewer checks (`GET /api/places/change-requests/:id`, `GET /api/leave/requests/:id`, `GET /api/attendance/corrections/:id`, `GET /api/employees/:id`) answer `404` for both missing and unauthorized records.
- **`GET /api/audit` (`audit:view`):** Filters by `user` (`user_id` or `actor_id`), `userId`, `actorId`, `kind`, and IST date/timestamp range (`from`, `to`). Uses keyset pagination on `id DESC` (`cursor`/`beforeId`, `limit` max 200, default 50) returning `{ entries, nextCursor, hasMore }`.
- **`GET /api/audit/export` (`audit:export`):** Streams filtered rows as RFC 4180 CSV (`text/csv`) in keyset batches, neutralizes cells starting with `=`, `+`, `-`, `@` (plus tab/CR) by prefixing `'`, and records an `audit-exported` row in `audit_log`. No route updates or deletes `audit_log` rows (triggers stay active).

## Employees, Organisation & PII Encryption

- **Encryption key (`APP_ENCRYPTION_KEY`):** Sensitive bank and ID fields (`bankAccount`, `pan`, `aadhaar`, `uan`, `esi`, `documents`) are encrypted at rest in `employee_profiles` using AES-256-GCM (`enc:v1:<kid>:<iv>:<tag>:<ct>`, defaulting `<kid>` to `APP_ENCRYPTION_KEY_ID` or `"k1"`; `decryptSecret` still reads legacy 3-part `enc:v1:...` rows). When supplied in env, `APP_ENCRYPTION_KEY` must be **exactly 64 hex characters (32 bytes)** (no passphrase hashing). Dev fallback is allowed **only** when `DATABASE_URL` is unset (PGlite) or `NODE_ENV=test`; otherwise missing or invalid keys stop server startup immediately. Plaintext values are returned only via `POST /api/employees/:id/reveal` for `self` or `pii:view` holders (logged as `field-revealed` without storing the secret). Audit entries on updates record changed field names only.
- **Fresh DB & First-Admin Setup vs Demo Seed (`npm run seed-demo`):** Forward-only migration `007` removes untouched demo defaults so a fresh real database starts with **no** `company_settings`, `departments`, or `offices` rows. On first setup, the bootstrapped Admin calls `PUT /api/company` (`company:edit`), `POST /api/offices` (`offices:manage`, creating a head office first), and `POST /api/departments` (`departments:create`). For local development, `npm run seed-demo` (`backend/db/seed-demo.js`) inserts the sample company, departments, and head office (refused when `NODE_ENV=production`).
- **Organisation & employee lifecycle:** Active reporting managers cannot create cycles or be inactive; at least one active Admin must always remain (`FOR UPDATE` across all Admins); only an Admin may grant, remove, deactivate, or delete an Admin; attendance punches, leave requests, and corrections are blocked before `joined_on` and after `left_on` via `employment_periods` (at most one open period per user); deactivating an employee closes any open attendance session at the leaving time and revokes sessions.

### Employees & Organisation Routes

- `GET /api/employees` (`dashboard:view`; relation-scoped fields)
- `GET /api/employees/:id` (`dashboard:view`; `404` when missing or unrelated)
- `POST /api/employees` (`users:create`; Admin-only when `role = 'admin'`)
- `PATCH /api/employees/:id` (`profile:edit-own` / `users:edit` / `salary:edit`; field-scoped; `version`)
- `POST /api/employees/:id/reveal` (`dashboard:view` + `self` or `pii:view`)
- `POST /api/employees/:id/deactivate` (`users:deactivate`; Admin-only for Admins; `version`)
- `POST /api/employees/:id/reactivate` (`users:deactivate`; `version`)
- `DELETE /api/employees/:id` (`users:delete`, Admin-only)
- `GET /api/departments` (`dashboard:view`)
- `POST /api/departments` (`departments:create`)
- `PUT /api/departments/:code` (`departments:edit`; `version`)
- `GET /api/offices`, `GET /api/offices/:id` (`offices:view`)
- `POST /api/offices`, `PUT /api/offices/:id`, `POST /api/offices/:id/deactivate`, `POST /api/offices/:id/reactivate`, `PUT /api/offices/assign/:userId` (`offices:manage`; `version`)
- `GET /api/company` (`dashboard:view`), `PUT /api/company` (`company:edit`; `version`)

## Expenses

- **Integer paise & server totals:** Claim lines store exact `amount_paise` (`BIGINT`), rejecting >2 decimals; `expense_claims.total_paise` is summed strictly on the server in integer paise. Categories (`travel`, `meals`, `fuel`, `software`, `other`) enforce per-claim caps and 30-day spending window; employment period rules (`before`/`after` joining/leaving dates) apply per line date.
- **Receipts:** Metadata and 64-hex `sha256` only (`pdf`, `jpg`, `png`, <=5 MB, no double extensions, optional magic-byte/active-PDF scan without storing file bytes). Advisory emitted above ₹500 when no receipt is attached.
- **Approval chain & idempotent payment:** Stages follow `manager` (relation, or Finance fallback if inactive) -> `finance` (`fin` + `expenses:approve`) -> `admin` (strictly > ₹50,000 / `5_000_000` paise). Every decision writes to `expense_approvals` and `audit_log`. Self-approval is refused (`403`). Rejected claims require a note and can be resubmitted (`POST /api/expenses/:id/resubmit`). Payout (`POST /api/expenses/:id/pay`, `expenses:pay`) requires `status = 'approved'`, separates payer from final approver when another payer exists, returns `409` on stale `version`, returns `200` with existing payment on matching-version retry, and enforces `UNIQUE(claim_id)` in `expense_payments`.

### Expense Routes

- `GET /api/expenses` (`expenses:create` / `expenses:view` / `expenses:approve` / `expenses:pay`)
- `GET /api/expenses/:id` (`404` when missing or unauthorized)
- `POST /api/expenses` (`expenses:create`)
- `POST /api/expenses/:id/cancel` (`expenses:create`; `version`)
- `POST /api/expenses/:id/resubmit` (`expenses:create`; `version`)
- `POST /api/expenses/:id/decide` (`expenses:approve` + manager relation/fallback; `version`)
- `POST /api/expenses/:id/pay` (`expenses:pay`; `version`)

## Assets

- **Register & Uniqueness:** Asset classes (`laptop`, `monitor`, `phone`, `printer`, `furniture`, `other`; `access-card` is rejected as stock-only). Auto-tags `AST-0001` are editable once (`tagEditable`); case-insensitive unique `tag` (`UNIQUE (LOWER(tag))`) and unique non-blank `serial` (`UNIQUE (LOWER(serial))` when non-blank).
- **Assignments & Transitions:** `in-store` -> `assigned` | `under-maintenance` | `retired`, `assigned` -> `in-store`, `under-maintenance` -> `in-store`, `retired` -> `disposed`. Partial unique index `idx_one_open_assignment_per_asset` (`assigned_to IS NULL`) plus `FOR UPDATE` guarantees at most one open holder at any time. Transfer closes the current assignment and opens the next atomically while preserving history. Leavers cannot be assigned equipment, and their open holdings remain unreturned in `GET /api/assets/not-returned`.
- **Depreciation & Disposal:** `computeDepreciation` ports `assets/js/data/depreciation.js` in exact BigInt paise (`slm` & `wdv`, leap-year day counts, half-up rounding, disposal cap). Purchase price, salvage value, disposal sale/book/gain-or-loss, and `GET /api/assets/:id/depreciation` require `assets:view-values` (Finance/Admin); other roles (`hr`, `it`, `emp`) omit financial fields and receive `403` on the depreciation endpoint. Disposal sets `disposed_on`, closes any lingering open assignments, and records book value / gain or loss.
- **Asset Requests:** Two-stage approval (`manager` relation -> `admin` with `assets:approve`) then `fulfilment` (`assets:assign`, or close without issue). Self-approval is refused (`403`); repeat decide/fulfil are idempotent (`200`); mutating routes check optimistic `version` (`409`).

### Asset Routes

- `GET /api/assets` (`assets:view-own` or `assets:view-all`; omits values without `assets:view-values`)
- `GET /api/assets/not-returned` (`assets:view-all`)
- `GET /api/assets/:id` (`assets:view-own` or `assets:view-all`; `404` when missing or unrelated)
- `GET /api/assets/:id/depreciation` (`assets:view-values`; supports `?asOf=YYYY-MM-DD&schedule=true`)
- `POST /api/assets`, `PUT /api/assets/:id` (`assets:manage`; `version`)
- `POST /api/assets/:id/assign`, `POST /api/assets/:id/return`, `POST /api/assets/:id/transfer` (`assets:issue`; `version`)
- `POST /api/assets/:id/maintenance`, `POST /api/assets/maintenance/:id/close` (`assets:maintain`; `version`)
- `POST /api/assets/:id/retire`, `POST /api/assets/:id/dispose` (`assets:manage`; `version`)
- `POST /api/assets/:id/report` (`assets:report`)
- `GET /api/assets/requests`, `GET /api/assets/requests/:id` (`assets:request` / `assets:approve` / `assets:assign` / `assets:view-all`; `404` when missing or unrelated)
- `POST /api/assets/requests` (`assets:request`), `POST /api/assets/requests/:id/cancel` (`assets:request`; `version`)
- `POST /api/assets/requests/:id/decide` (manager relation or `assets:approve`; `version`)
- `POST /api/assets/requests/:id/fulfil`, `POST /api/assets/requests/:id/close` (`assets:assign`; `version`)

## Stock, Inventory & Licences

- **Asset history immutability (`010_asset_history_restrict.sql`):** Foreign keys pointing to `assets(id)` from `asset_assignments`, `asset_maintenance`, `asset_disposals`, `asset_events`, and `asset_requests` are `ON DELETE RESTRICT`. No API route deletes an asset with history; assets transition to `retired` -> `disposed`.
- **Append-only stock ledger & access cards:** `stock_items` stores metadata and optional integer-paise `unit_price_paise` (never an `on_hand` counter); quantity on hand per location and overall is always summed dynamically from `stock_ledger` (`qty_hundredths` / `delta_hundredths`). Database triggers forbid `UPDATE`, `DELETE`, and `TRUNCATE` on `stock_ledger`. Partial unique index `idx_stock_ledger_opening_once` allows at most one `opening` row per `(item_id, location_id)`, and `idx_stock_ledger_reverse_once` allows at most one reversal per movement. Every movement locks `stock_items ... FOR UPDATE`, walks chronological order per location/person, and refuses negative balances or over-returns. Access cards are stored as `item_kind = 'access-card'`. Leavers' net holdings stay open and appear in `GET /api/stock/not-returned`.
- **Licences & seat capacity:** `licences` stores integer-paise `cost_per_year_paise`, stripped from all reads unless the caller holds `it:licences-view-costs` (`fin`, `admin`). Changing cost requires `it:licences-view-costs` (`403` for IT). `assignSeat` locks `licences ... FOR UPDATE` so active seats never exceed `seats`, blocks leavers and duplicate seats per `(licence_id, person_id)`, and seat rows are revoked (`revoked_at`, `BEFORE DELETE` trigger, idempotent retries), never deleted. Leavers' active seats stay open in `GET /api/licences/not-returned`.

### Stock, Inventory & Licence Routes

- `GET /api/stock/my` (`dashboard:view`; caller's net issued stock & access cards)
- `GET /api/stock/not-returned` (`stock:view`), `GET /api/stock/locations` (`stock:view`), `POST /api/stock/locations`, `PUT /api/stock/locations/:id` (`stock:move`; `version`)
- `GET /api/stock/items`, `GET /api/stock/items/low`, `GET /api/stock/items/:id` (`stock:view`), `POST /api/stock/items`, `PUT /api/stock/items/:id` (`stock:move`; `version`)
- `GET /api/stock/movements` (`stock:view`), `POST /api/stock/movements`, `POST /api/stock/movements/:id/reverse` (`stock:move`), `POST /api/stock/opening` (`import:stock-opening`)
- `GET /api/inventory` (`inventory:view`), `POST /api/inventory/movements` (`inventory:create`), `PUT /api/inventory/items/:id` (`inventory:edit`; `version`)
- `GET /api/licences/my` (`dashboard:view`; caller's active seats without costs)
- `GET /api/licences`, `GET /api/licences/:id`, `GET /api/licences/expiring`, `GET /api/licences/under-used`, `GET /api/licences/not-returned` (`it:licences-view-costs` or `it:licences-manage`)
- `GET /api/licences/costs` (`it:licences-view-costs`)
- `POST /api/licences`, `PUT /api/licences/:id`, `POST /api/licences/:id/renew`, `POST /api/licences/:id/assign`, `POST /api/licences/seats/:id/revoke` (`it:licences-manage`; `version`)

## Deadlock Safety & Transaction Retries

- **Admin lock ordering (`backend/src/employees.js`):** Every mutation that may remove or deactivate an Admin (`deactivateEmployee`, `deleteEmployee`, and `updateEmployee` when `role` changes) acquires the `SELECT id, status FROM users WHERE role = 'admin' ORDER BY id FOR UPDATE` lock set *before* locking the target `user` row, eliminating mutually-reversed lock cycles between two concurrent Admins.
- **Transient conflict retries (`backend/db/pool.js`):** `withTxRetry` wraps transactions (`pg` Pool and `PGlite`) to retry up to 3 times on `40P01` (deadlock) and `40001` (serialization failure), then raises `TransactionConflictError` (`409` `"Please try again."`), which Express renders cleanly as HTTP `409` instead of `500`.

## Tasks, Announcements & Requests Inbox

- **Tasks (`tasks.js`):** Supports private personal tasks (`PT-n`, visible and editable strictly by `owner_id`, returning `404` to managers/HR/Admin and auditing without text words) and work tasks (`WT-n`, with `pending | in-progress | done | cancelled`, due dates, IST `overdue`/`dueSoon`, append-only `task_comments`, open cap 500, and optimistic `version` `409`). Only the assignee moves status (`pending <-> in-progress -> done`); only the assigner edits fields, reassigns (within self / direct reports / `tasks:view-all`), cancels, or reopens (`done`/`cancelled` -> `pending` with reason); comments are allowed for assignee, assigner, and `reportTo`.
- **Announcements (`announcements.js`):** Supports `draft | published | ended`, audience scoping (`all`, `department`, `role`), `pinned`, optional `expiresOn` (office day), and idempotent per-person `announcement_reads` (`ON CONFLICT (announcement_id, user_id) DO NOTHING`).
- **Requests Inbox (`GET /api/inbox`, `requests:view-own`):** Queries the six live tables (`leave_requests`, `attendance_corrections`, `expense_claims`, `asset_requests`, `saved_places`, `place_change_requests`) with zero duplicated rows, separating caller-pending decisions (`toDecide`, matching each module's stage/manager/fallback authority and excluding self) from caller's own open requests (`myOpen`), with per-type counts and pagination (`scope`, `type`, `limit`, `offset`).

### Tasks, Announcements & Inbox Routes

- `GET /api/tasks`, `GET /api/tasks/:id`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id` (`tasks:own`; `version`)
- `POST /api/tasks/:id/status`, `POST /api/tasks/:id/reassign`, `POST /api/tasks/:id/cancel`, `POST /api/tasks/:id/reopen`, `POST /api/tasks/:id/comments` (`tasks:own`; `version`)
- `GET /api/announcements`, `GET /api/announcements/:id`, `POST /api/announcements/:id/read` (`announcements:view`)
- `GET /api/announcements/all`, `POST /api/announcements`, `PUT /api/announcements/:id`, `POST /api/announcements/:id/pin`, `POST /api/announcements/:id/publish`, `POST /api/announcements/:id/end` (`announcements:create`; `version`)
- `GET /api/inbox` (`requests:view-own`; `?scope=all|decide|own&type=...&limit=...&offset=...`)
- `POST /auth/unlock-request` (`public`; accepts `email` only, ignores `userId`, uses the Step 1 per-IP + per-email rate limiter, always replies `202 { ok: true, message }` after uniform DB lookup timing shape; only real newly opened requests write audit rows)
- `GET /api/it/requests`, `GET /api/it/requests/:id`, `POST /api/it/requests`, `POST /api/it/requests/:id/submit`, `POST /api/it/requests/:id/decide`, `POST /api/it/requests/:id/comments`, `POST /api/it/requests/:id/prepare`, `POST /api/it/requests/:id/resolve` (`it:requests-create` / `it:requests-handle` / `it:approve` / `it:account-prepare`; optimistic locking `version`)
- `POST /api/it/requests/:id/checklist/:key/tick`, `POST /api/it/requests/:id/checklist/:key/waive` (`it:offboard` / `it:approve`; closes checklist items item-by-item, enforces sensitive `disable-signin` approval, reads live `assets`/`stock`/`licences`/`user_devices` holdings)
- `GET /api/it/sla`, `PUT /api/it/sla`, `GET /api/it/activity`, `POST /api/it/activity/:id/review` (`it:requests-handle` / `it:approve` / `it:activity-review`)
- `GET /api/it/unlock-requests`, `POST /api/it/unlock-requests`, `POST /api/it/unlock-requests/:id/decide` (`accounts:unlock` / `users:edit` / `it:approve` / `it:requests-create`; clears `credentials.locked_until` + `failed_count` and writes `account-unlocked` audit row)

## File Storage (`file_blobs`)

- **PostgreSQL Blob Store (`src/storage.js`, `016_file_blobs.sql`):** Binary content is stored in `file_blobs (sha256 PK, bytes bytea, size, created_at)`, and `files.sha256` references `file_blobs` with `ON DELETE RESTRICT` so live files can never lose their bytes. `uploadFile` inserts the blob (`ON CONFLICT DO NOTHING` + `SELECT ... FOR UPDATE`) and `files` row inside one transaction.
- **Upload & Validation (`src/files.js`, `busboy`):** `POST /api/files` (`multipart/form-data`) streams incoming uploads with a 5 MB byte limit (2 MB for `profile-photo`), verifies magic bytes against an allowed extension (`.pdf`, `.jpg`, `.jpeg`, `.png`), blocks double extensions (`*.pdf.exe`, `*.html.png`), SVG/HTML/executables/archives/polyglots, and active PDFs (`/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/RichMedia`, `/XFA`), sanitizes the display filename, and forces the server-derived `Content-Type`.
- **Ownership & Security:** Each `files` row binds to one owner record (`expense`, `expense-line`, `employee-document`, or `profile-photo`) and updates `expense_claims.receipt_meta` or `employee_profiles.documents_enc` / `photo` with `{ fileId, sha256 }` (preserving legacy SHA-256 metadata support). `GET /api/files/:id` enforces owner read scoping (`404` for outsiders, same as Step 4) and sends `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, and the stored MIME type.
- **Soft Delete & GC Cleanup:** `DELETE /api/files/:id` sets `deleted_at` and unlinks/audits while retaining shared blobs; `cleanupUnreferencedFiles` / `POST /api/files/cleanup` (`settings:edit`) locks unreferenced candidates `FOR UPDATE`, clears `sha256` on unreferenced soft-deleted rows, and deletes blobs atomically in one transaction. Existing local disk files (if any) can be imported once via `npm run import-disk-files`.

## Imports (`src/imports.js`, `src/imports-modules.js`, `017_imports.sql`)

- **Two-Phase Imports:** Every import exposes `POST /api/import/<kind>/dry-run`, `POST /api/import/<kind>/commit`, and `GET /api/import/<kind>/template?format=csv|xlsx` guarded by its `generated/permissions.json` permission (`import:employees`, `import:attendance-corrections` for `attendance`/`attendance-corrections`, `import:leave-balances` for `leave`/`leave-balances`, `import:assets` for `assets`, `import:licences` for `licences`, `import:stock-opening` for `stock-opening`/`stock`), with unified history (`GET /api/import/history`, `GET /api/import/history/:id` under `import:history-view`).
  - **Attendance (`attendance`):** Converts rows into sessions under CI2 rules (`maxSessions`, joining/leaving employment bounds, no overlap with existing sessions or pending corrections, recomputed day summaries; never silently overwrites existing closed sessions).
  - **Leave balances (`leave`):** Imports `leave_openings` strictly once per person/type/calendar year, enforcing band accrual eligibility and employment dates.
  - **Assets (`assets`):** Validates Step 6 asset categories (refuses access cards), case-insensitive unique tag/serial, paise values, warranty/purchase dates, active offices, and optional active current assignee.
  - **Licences (`licences`):** Validates seats (`1..100,000`), annual costs in paise, future/today renewal date, unique active software name, and optional seat assignees bounded `<= seats`.
  - **Stock opening (`stock-opening`):** Enforces one opening balance per `(item, location)` written into the append-only `stock_ledger`.

## Exports (`src/exports.js`)

- **Endpoints:** `GET /api/export/<kind>?format=csv|xlsx` (`employees`, `employees-pay`, `leave`, `attendance`, `expenses`, `tasks`, `assets`, `licences`, `stock`) guarded by each kind's permission in `ROUTE_RULES`.
- **SQL Cap & Keyset Streaming:** Every export kind applies scoping and query filters in PostgreSQL, verifies row count with a bounded `LIMIT maxRows + 1` (`50,000`) probe *before* loading rows or decrypting PII, and streams CSV output in `1,000`-row keyset batches (`EXPORT_BATCH_SIZE`) so memory stays flat across large exports.
- **Scoping & Security:** Matches each module's list visibility (e.g., managers see only self + direct reports; `tasks` excludes personal tasks), formats paise monetary columns as rupees with 2 decimals, hides restricted fields (`assets:view-values`, `it:licences-view-costs`, `pii:view` + `includeSensitive`), escapes formula cells (`protectCell`), streams with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`, and writes an audit row per export.

## Reports & Scheduled Reports (`src/reports.js`, `src/jobs.js`, `018_reports.sql`)

- **SQL Reports:** `GET /api/reports/:kind` (`headcount`, `attendance`, `leave`, `expenses`, `assets`, `licences`; requires `reports:view`) computes summaries and breakdowns directly in SQL with module-identical row scoping, integer paise monetary figures, and hidden monetary fields when `assets:view-values` or `it:licences-view-costs` is absent.
- **Scheduled Reports:** `GET/POST /api/report-schedules`, `GET/PUT /api/report-schedules/:id`, `POST /api/report-schedules/:id/pause|resume`, `DELETE /api/report-schedules/:id` (`reports:view` / `reports:create`, optimistic `version` `409`, `404` for outsiders). Next run times are computed in IST (`+05:30`) for `daily`, `weekly`, and `monthly` schedules (clamping day-of-month `29..31` to each month's length, including leap years). Every recipient must be active and hold both `reports:view` and module access to that report kind.
- **Locked Job Runner (`src/jobs.js`):** Started every minute by `server.js` (disabled by default under `NODE_ENV=test`), claims due schedules atomically using `SELECT ... FOR UPDATE SKIP LOCKED`, records every attempt in `report_runs` (`running | retry | sent | failed | paused`) with per-recipient delivery checkpoints in `sent_recipients` (committed in a small transaction after each recipient send so retries skip already-sent recipients), generates the CSV/XLSX attachment stored as a Step 11 `files` row (`owner_kind = 'scheduled-report'`), sends emails via `mailer.js` with attachment metadata (`name`, `mime`, `size`, `sha256` only, never bytes in logs, and zero tokens or PII in body), retries transient failures up to `3` times before marking `failed`, and automatically pauses schedules if the owner leaves or loses report permission.

## People Managers, Delegations, Escalation & Approval Settings (`src/approvers.js`, `019`, `021`)

- **People-Manager Flag (`manager_flags`):** Defaults to `true` when at least one active/`on-leave` user reports to the person (`reporting_manager_id`), or the explicit stored override when set by HR/Admin (`PUT /api/employees/:id/manager-flag`, `users:edit`, never self -> `403`, optimistic `version` `409`, audited `people-manager-set`).
- **Delegations (`delegations`, `021_mg1_delegations_settings.sql`):** Flagged managers (`approvals:delegate`) or HR/Admin (`approvals:settings`) create/end date-bounded delegations (`DG-n`, up to `60` days, no overlap, no re-delegation while covering or delegated, active delegate only, audited `delegation-set` / `delegation-ended`, optimistic `version` `409`). One-hop delegation resolves `via: 'delegate'` (`delegatorId`, `delegationId`).
- **Resolver & Escalation (`approverFor` / `routeFor`):** Wired into leave, attendance corrections, expense claims (manager stage; Finance fallback remains Finance), asset requests (manager stage; Admin fallback), location change requests (`places`), and `/api/inbox`. Computes working-day wait after `max(sentOn, 2026-12-08)` excluding weekends and national/company holidays (`sla`: leave `2`, attendance `2`, expenses `3`, visits `1`, shifts `2`, places `2`, plus `travel`/`advance` ready). Past SLA, `routeFor` escalates one step up (`escalated`, `previousId`); both old and new approvers may decide (first decision wins under row locks; escalated decision audits `approval-escalated`).
- **Approval Settings & Routes:** `GET/POST /api/delegations`, `POST /api/delegations/:id/end`, `GET /api/approvers/resolve`, `GET /api/approvers/route` (`404` for outsiders), `GET/PUT /api/approval-settings` (`approvals:settings`, version `409`, `approval-rules-changed` audit, configures `sla`, `maxDelegationDays`, `fallbackRole: 'hr' | 'admin'`). `approvals:delegate` and `approvals:settings` are non-overridable (`overridable: false` in `generated/permissions.json`).

## Self-Set Temporary Home (CI3, `src/places.js`, `020_places_ci3.sql`)

- **Temporary Home Routes (`places:request`):** `GET /api/places/temporary-home`, `POST /api/places/temporary-home`, `POST /api/places/temporary-home/:id/end` replace manager-approved temporary requests. Employees with `home_eligible = true` (`user_offices`) create an `'approved'` temporary home (`origin = 'self'`, `manager_id = NULL`, audited `place-temporary-set`) up to `place_settings.temporaryMaxDays` (`180` default, configurable `1..365` via `PUT /api/places/settings`, staying `NULL` in DB until HR updates it), strictly one active/upcoming temporary place at a time (including legacy `pending` rows).
- **Capture & End Early:** First check-in captures 5-dp coordinates (`<= 50 m`), queuing HR review (`approved` -> `saved` -> `voided` on reject). `endTemporaryHome` (`place-temporary-ended`) sets `to_date = today` if already started or transitions future temporary homes to `'cancelled'`, recording `ended_at` and `ended_by`.
- **Legacy Compatibility & Inbox:** Pre-CI3 `'approved'` manager places continue working unchanged and `POST /api/places/temporary/:id/decide` stays active only for already-`pending` legacy rows; `POST /api/places/temporary` refuses creating new `pending` rows (`410`), and `GET /api/inbox` (`places`) no longer lists new temporary homes.

## Travel, Advances, Claim Links & Mileage (TE1 Part 1, `022_te1_travel_advances.sql`)

All TE1 monetary totals and caps are handled strictly as **integer paise** on the server (never floating-point rupees).

- **Expense Settings (`src/expense-settings.js`):** Defaults (`financeLimitPaise: 2500000`, `overEstimatePct: 10`, city tiers A/B/C daily/hotel caps, `modes`, `advanceOldDays: 30`, `mileageRatePaise: { car: 1200, bike: 500 }`, `fuelCapPaise: 500000`, `pettyCapPaise: 200000`) live in code; PostgreSQL `expense_settings` stores only explicit Finance/Admin changes (`PUT /api/expense-settings`, `travel:settings`, optimistic `version` `409`, audited `travel-policy-changed`).
- **Trips (`src/travel.js`, `TR-n`):** Creates trip estimates (`lines`: `travelPaise`, `stayPaise`, `allowancePaise`, `otherPaise`, optional `advancePaise`) validated against employee joining/leaving employment bounds (`employment_periods`). Stored status stays `waiting-manager | waiting-finance | approved | rejected | cancelled | closed`; `"in-trip"` (`start <= today <= end`) plus `policyFlags` (`abovePolicy`, `disallowedMode`, `overEstimate`, `overBudget`), `claimsSummary`, and `advanceSummary` are derived at read time and never persisted. Approval routes through MG1 `routeFor(..., 'travel')` (SLA `2` working days, HR fallback via `approvals:settings`, never self), advances to Finance (`advances:manage`) when `advancePaise > 0 || estimatePaise > financeLimitPaise`, and atomically creates an approved linked trip advance (`AD-n`, `viaTrip: true`).
- **Advances & Recoveries (`src/advances.js`, `AD-n`, `AR-n`):** Standalone advances route through MG1 `routeFor(..., 'advance')` (SLA `1` working day) and Finance (`advances:manage`). `payAdvance` (`POST /api/advances/:id/pay`) locks `FOR UPDATE`, rejects stale `version` (`409`), refuses self-payout (`403`), and is idempotent on repeats (`200`). `recordAdvanceRecovery` (`POST /api/advances/:id/recover`) locks the advance and recovery rows to cap total recovery at `settlement.balancePaise` (`advance-recovered` audit). Settlement (`issued`, `settled`, `recovered`, `balance`), `old` (> `advanceOldDays`), and `GET /api/advances/ledger` are derived on read, never stored.
- **Claim Links (`src/claim-links.js`):** `POST /api/claim-links` links an existing Step 5 expense claim to an approved/closed trip and/or paid advance strictly once (`409` on second write), leaving `expense_claims` untouched (`GET /api/claim-links/:claimId` checks claim visibility and returns `404` for outsiders).
- **Mileage & Fuel (`src/mileage.js`, `ML-n`):** `POST /api/mileage` locks the claimant's `users` row `FOR UPDATE` before checking odometer overlap, atomically creates a Step 5 expense claim inside `submitExpenseTx`, links it if a `tripId` is supplied, and inserts a `mileage_entries` row (`mileage-claimed` audit). Computes mileage in exact integer paise (`km * ratePaise`), enforces paired odometer readings that never move backwards or overlap existing `(user, vehicle)` entries, enforces monthly `fuelCapPaise`, requires a receipt on fuel claims, and rejects mixing mileage and fuel on the same trip or day.
- **TE1 Part 1 Routes & Inbox:** `GET/POST /api/trips`, `GET /api/trips/:id`, `POST /api/trips/:id/decide|cancel|close`; `GET/POST /api/advances`, `GET /api/advances/ledger|old`, `GET /api/advances/:id`, `POST /api/advances/:id/decide|cancel|pay|recover`; `GET /api/claim-links/:claimId`, `POST /api/claim-links`; `GET/POST /api/mileage`, `GET /api/mileage/:id`; `GET/PUT /api/expense-settings`. `GET /api/inbox` includes pending `travel` and `advance` items for manager/delegate/escalated/HR-fallback/Finance decision makers.

## Petty Cash, Budgets & Over-Budget Flags (TE1 Part 2, `023_te1_petty_cash_budgets.sql`)

- **Petty Cash Funds, Vouchers, Top-ups & Counts (`src/petty-cash.js`):**
  - Funds (`PF-n`, `pettycash:manage`, optimistic `version` `409`) specify `scope` (`office` | `department`), `code`, `floatPaise`, `openingPaise`, active custodian (enforcing employment joining/leaving dates), and `lowPct` (`1..90`, defaulting to `pettyLowPct` `20`).
  - Book balance is derived strictly from `openingPaise + approved topups - recorded vouchers` (never stored). Mutations lock the `petty_funds` row `FOR UPDATE` before checking balances so concurrent vouchers never take a fund negative.
  - Vouchers (`PV-n`) are recorded by the active fund custodian; vouchers above `pettyCapPaise` (`200000` paise default) enter `'waiting-finance'` (`POST /api/petty-cash/vouchers/:id/decide`, `pettycash:manage`, custodian self-approval `403`, optimistic `version` `409`). Supports Step 11 file receipts (`ownerKind: 'petty-voucher'`, PDF/JPG/PNG, `404` for outsiders).
  - Top-ups (`PT-n`) are triggered automatically at or below the low mark (`why: 'low'`) or requested manually by the custodian (`why: 'asked'`), enforced one open `pending` top-up per fund (`idx_one_open_petty_topup`), and decided by Finance (`floatPaise - bookPaise` added on approval). Monthly counts (`PC-n`, `reconcileFund`) record `countedPaise`, `bookPaise`, and `differencePaise` (requiring a note when non-zero).
  - Audited with `petty-fund-set`, `petty-voucher`, `petty-voucher-approved`, `petty-voucher-rejected`, `petty-replenish-requested`, `petty-replenished`, `petty-replenish-rejected`, and `petty-reconciled`. `GET /api/inbox` surfaces `'petty-voucher'` and `'petty-topup'` decisions for `pettycash:manage`.
- **Budgets & Derived `overBudget` (`src/budgets.js`):** Monthly budgets keyed by `(month, department, category)` (`travel | fuel | petty | other`) in integer paise (`PUT /api/budgets`, `budgets:manage`, `version` `409`, `budget-set` audit; nullable `amount_paise` preserves monotonic cell versioning across clears). `computeOverBudgetFlags` totals approved/paid expense claims (by claimant department; mileage/fuel counted under `fuel`), un-claimed approved/closed trips (`travel`), and recorded petty vouchers (`petty`, counting office funds under the custodian's department) chronologically per month, wiring real read-time `overBudget` + `budgetFlag` into `GET /api/trips*`, `GET /api/expenses*`, and `GET /api/petty-cash/vouchers*`.
- **Petty Cash Export (`src/exports.js`):** `GET /api/export/pettycash?format=csv|xlsx` (`pettycash:view`) streams keyset-paginated vouchers with `Amount (₹)` in 2-decimal rupees, CSV injection protection, `50,000`-row SQL cap enforcement, and `export-done` audit rows.
- **Petty Cash & Budget Routes:** `GET/POST /api/petty-cash/funds`, `GET/PUT /api/petty-cash/funds/:id`, `GET /api/petty-cash/funds/:id/counts`, `POST /api/petty-cash/funds/:id/count`, `POST /api/petty-cash/funds/:id/vouchers`, `POST /api/petty-cash/funds/:id/topups`, `GET /api/petty-cash/vouchers`, `GET /api/petty-cash/vouchers/:id`, `POST /api/petty-cash/vouchers/:id/decide`, `GET /api/petty-cash/topups`, `GET /api/petty-cash/topups/:id`, `POST /api/petty-cash/topups/:id/decide`, `GET /api/budgets`, `GET /api/budgets/:month`, `PUT /api/budgets`, `GET /api/export/pettycash`. (`404` for unauthorized by-id reads; active fund custodians pass custodian-scoped fund guards via `custodianFallback` without needing global `pettycash:view`/`pettycash:manage`.)

## Attendance Source Ingest & Nova Provider (`024_ingest_nova.sql`)

- **Attendance Source Management (`src/ingest.js`):**
  - **Admin Permission:** Admin routes (`/api/attendance-sources*`) are guarded by `devices:reset` (the closest devices Admin permission in `generated/permissions.json`, Admin-only). All mutations (`attendance-source-created`, `attendance-source-updated`, `source-key-rotated`, `source-key-revoked`) write audit rows and enforce optimistic locking (`version` `409`).
  - **API Keys:** Keys are 32 random bytes hex (`64` hex chars), returned once upon source creation (`POST /api/attendance-sources`) or key rotation (`POST /api/attendance-sources/:id/rotate-key`, which revokes previous keys immediately). Only `sha256` hex is persisted in `source_api_keys.key_hash`. Authentication (`authenticateSourceKey`) compares in constant time (`crypto.timingSafeEqual`), rate-limits per key hash (`429`), audits failures without storing the key (`ingest-auth-failed`), and returns identical `401` responses for missing, unknown, revoked, or inactive-source keys.
  - **Punch Ingest (`POST /api/ingest/punches`):** Authenticated by `Authorization: Bearer <key>` (`access: "source-key"` in `ROUTE_RULES`). Accepts batches up to `500` punches (`{ externalId, employeeCode, at, direction: 'in'|'out'|'auto', deviceRef }`), sorts punches chronologically, and deduplicates atomically via `ingest_punches` (`UNIQUE (source_id, external_id)`). Each valid punch resolves the employee by `users.employee_code`, enforces active status, employment joining/leaving bounds, 60 s debounce, `place_settings.max_sessions`, non-overlapping chronological session `seq`, sets `in_source`/`out_source = source.name` (Migration 024 drops the 4-value `CHECK` on `attendance_sessions`), recomputes `attendance_days`, rejects punches > `5` minutes ahead or older than `source.max_late_days` (`7` default), and flags late-arrived punches (`'late-sync'`). One bad row never fails the batch.
- **Nova Provider Interface (`src/nova.js`):**
  - Pluggable interface (`createNovaProvider`) defaulting to `DISABLED_NOVA_PROVIDER` (`provider: "disabled"`, `configured: false`). No vendor SDK, API key, or network call is included.
  - `GET /api/nova/status` and `POST /api/nova/ask` (`access: "auth-only"`) enforce active caller scoping, scrub secret/PII patterns (`redactSecretsAndPii`), track per-user daily IST quotas in `nova_usage_daily` (`NOVA_DAILY_LIMIT = 50` default; `429` + `nova-rate-limited` audit on exhaustion), and audit every query with byte counts only (`nova-asked`, never storing prompt or reply content).

## Mailer

- `backend/src/mailer.js` exposes a pluggable transport (`send({ to, subject, text })`).
- Default transport in dev/test captures messages in memory (`capturedEmails`) for tests and logs a console line with query token values masked (`?token=***`).
- Invite and reset flows generate the link in memory, store the `email_outbox` row with `body` containing `"[link sent, not stored]"` and `status = 'queued'`, commit the transaction, and then call `mailer.send(...)` with the real link.
- Delivery updates `email_outbox.status` to `'sent'` (with `sent_at`) or `'failed'`; on failure, an Admin re-issues (generating a new token and invalidating the previous one).

## Test Isolation

- `backend/db/pool.js` accepts an optional `schema` name validated against `^[a-z0-9_]+$`. When combined with `connectionString` (`DATABASE_URL`), it runs `CREATE SCHEMA IF NOT EXISTS "<schema>"` and configures the `pg.Pool` with `options: "-c search_path=<schema>"`.
- `backend/tests/setup.js` sets `process.env.NODE_ENV = "test"` via `node --import ./tests/setup.js --test tests/*.test.js` in `npm test`, working cleanly across Windows PowerShell and POSIX shells while keeping the strict `APP_ENCRYPTION_KEY` production guard intact.
- `backend/tests/helpers/db.js` (`createTestDb`) creates a unique schema `test_<pid>_<random>` per test DB when `DATABASE_URL` is set, runs migrations inside it, and guarantees `DROP SCHEMA IF EXISTS "<schema>" CASCADE` via `close()`, a `node:test` `after` hook, `beforeExit`, and synchronous `exit` cleanup (`backend/tests/helpers/drop-schema.js`) even if a test fails mid-run. Without `DATABASE_URL`, it uses isolated in-memory PGlite instances.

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
