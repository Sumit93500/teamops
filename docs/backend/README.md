# OfficeOS Backend

Step 1 backend service for OfficeOS (authentication, RBAC, and append-only audit logging), built to match the client data layer contracts in `assets/js/`.

## Stack

- **Runtime:** Node.js 20+ (ES modules)
- **HTTP:** Express
- **Database:** PostgreSQL SQL (via `@electric-sql/pglite` for local development and automated tests; plain Postgres-compatible SQL for production PostgreSQL)
- **Tests:** `node:test` and `node:assert/strict`

## Folder Layout

```text
backend/
  package.json                  ESM package config and npm scripts
  db/
    migrations/
      001_init.sql              Forward-only PostgreSQL schema + append-only audit triggers
    migrate.js                  Forward-only migration runner (schema_migrations)
    pool.js                     DB adapter (PGlite wrapper with query() & transaction())
  generated/
    permissions.json            Exported snapshot from assets/js/config/{permissions,roles}.js
  src/
    app.js                      Express app factory (routes, cookie auth, RBAC, rate limiter)
    server.js                   HTTP server entrypoint (syncs permissions, runs migrations)
    crypto.js                   PBKDF2-SHA256 (210,000 iterations), SHA-256 token hashing, password rules
    audit.js                    Transactional audit log writer
    rbac.js                     Permission sync, effective permissions, override management, middleware
    auth.js                     Login, logout, session lookup, change-password, lockout
    rate-limit.js               Sliding-window login rate limiter
  tools/
    export-permissions.js       Reads assets/js/config/{permissions,roles}.js -> generated/permissions.json
    bootstrap-admin.js          Creates the initial Admin account (env vars or TTY prompt)
  tests/
    backend.test.js             Integration tests (migrations, auth, RBAC, audit, bootstrap)
    mutations.test.js           Mutation checks verifying test sensitivity
```

## Conventions

- **Formatting:** New `.js` files use CRLF (`\r\n`) line endings and no final newline.
- **No demo passwords:** Demo credentials from `assets/js/config/demo.js` are never used or stored in `backend/`. The first Admin is created explicitly via `tools/bootstrap-admin.js`.
- **Permission source of truth:** `assets/js/config/permissions.js` and `assets/js/config/roles.js` remain authoritative. Run `npm run export-permissions` in `backend/` to regenerate `backend/generated/permissions.json`.
- **Sessions:** Raw session tokens are never stored; only SHA-256 hashes live in `sessions.token_hash`. Cookies are `HttpOnly` and `SameSite=Lax` (plus `Secure` in production).
- **Transactions & Audit:** Every login, failed attempt, logout, password change, permission override, and bootstrap writes its `audit_log` row inside the same database transaction as the state change. `audit_log` has `BEFORE UPDATE` and `BEFORE DELETE` triggers that raise an exception.
- **Forward-only migrations:** Never edit an applied migration; add a new numbered `.sql` file under `backend/db/migrations/`.

## Response & Error Format

All endpoints follow the existing OfficeOS data-layer contract:

- **Success:** `{ "ok": true, "record": { ... } }`
- **Failure:** `{ "ok": false, "error": "Human-readable message", "field": "fieldName" | null }`

## Running & Testing

```bash
cd backend
npm install
npm run export-permissions
npm test
```

To bootstrap the first Admin against a PGlite data directory (or default `./.data/pglite`):

```bash
ADMIN_NAME="Admin User" ADMIN_EMAIL="admin@company.com" ADMIN_PASSWORD="StrongPassword#2026" npm run bootstrap-admin
```
