# OfficeOS Backend

Step 1 backend service for OfficeOS (authentication, RBAC, and append-only audit logging), built to match the client data layer contracts in `assets/js/`.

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
    migrate.js                  Forward-only migration runner (schema_migrations)
    pool.js                     DB adapter (pg Pool via DATABASE_URL with optional schema isolation, or PGlite)
  generated/
    permissions.json            Exported snapshot from assets/js/config/{permissions,roles}.js
  src/
    app.js                      Express 5 app factory (Origin check, trust proxy, cookie auth, rate limits, RBAC)
    server.js                   HTTP server entrypoint
    crypto.js                   PBKDF2-SHA256 (210,000 iterations), dummy verify credential, SHA-256 token hashing
    audit.js                    Transactional audit log writer (caps stored email meta to 254 chars)
    mailer.js                   Pluggable email transport (dev/test in-memory capture + token-masked console log)
    rbac.js                     Permission sync, effective permissions, override management, middleware
    auth.js                     Atomic lockout login, logout, session check, change/set password, invite/reset/account control
    rate-limit.js               Sliding-window limiter (per IP & per email, 1 audit row per key per window)
  tools/
    export-permissions.js       Reads assets/js/config/{permissions,roles}.js -> generated/permissions.json
    bootstrap-admin.js          Creates the initial Admin account (env vars or TTY prompt)
  tests/
    helpers/db.js               Per-test isolated DB helper (unique Postgres schema when DATABASE_URL is set, else PGlite)
    backend.test.js             Integration tests (migrations, auth, RBAC, hardening, invite/reset, audit, bootstrap)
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
