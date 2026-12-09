import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { assertValidSchemaName, createDb } from "../db/pool.js";
import { createTestDb } from "./helpers/db.js";
import { runMigrations } from "../db/migrate.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { bootstrapAdmin } from "../tools/bootstrap-admin.js";
import { DUMMY_CREDENTIAL, hashPassword, PBKDF2_ALGO, PBKDF2_ITERATIONS, verifyPassword } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { can, getEffectivePermissions, setPermissionOverrides, syncPermissions } from "../src/rbac.js";
import { adminResetPassword, INVITE_HOURS, LOCK_AFTER, LOCK_MINUTES, loginWithPassword, MESSAGES, RESET_MINUTES } from "../src/auth.js";
import { capturedEmails, clearCapturedEmails, createMailer, maskTokenText } from "../src/mailer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function loadSourceModules() {
  const permMod = await import(pathToFileURL(path.join(REPO_ROOT, "assets/js/config/permissions.js")).href);
  const rolesMod = await import(pathToFileURL(path.join(REPO_ROOT, "assets/js/config/roles.js")).href);
  const usersMod = await import(pathToFileURL(path.join(REPO_ROOT, "assets/js/data/users.js")).href);
  return { ...permMod, ...rolesMod, ...usersMod };
}

function registerTestProbeRoutes(app, { requirePermission }) {
  app.get("/test/payroll-probe", requirePermission("payroll:view"), (_req, res) => {
    res.json({ ok: true, record: { allowed: true, permission: "payroll:view" } });
  });
}

async function setupEnv({ nowFn, sessionTtlMs, rateLimit, trustProxy, allowedOrigins, verifyPasswordFn, mailer, dbOverride } = {}) {
  clearCapturedEmails();
  const db = dbOverride ?? (await createTestDb());
  const tmpOut = path.join(os.tmpdir(), `perms-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  const snapshot = await exportPermissions(tmpOut, REPO_ROOT);
  fs.rmSync(tmpOut, { force: true });
  await syncPermissions(db, snapshot);
  let currentNow = nowFn ?? (() => Date.now());
  const { app } = createApp({
    db,
    now: () => currentNow(),
    sessionTtlMs,
    cookieSecure: false,
    trustProxy,
    allowedOrigins,
    rateLimit,
    verifyPasswordFn,
    mailer,
    registerRoutes: registerTestProbeRoutes,
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const close = async () => {
    await new Promise((resolve) => server.close(resolve));
    if (!dbOverride) await db.close();
  };
  return { db, snapshot, baseUrl, close, setNow: (fn) => { currentNow = fn; } };
}

async function createUserWithCred(db, { id, name, email, role, status = "active", credStatus = "active", mustChange = false, password }) {
  const cred = password ? await hashPassword(password) : { salt: null, hash: null, algo: PBKDF2_ALGO, iterations: PBKDF2_ITERATIONS };
  const nowIso = new Date().toISOString();
  await db.query(
    `INSERT INTO users (id, name, email, department, designation, role, status, created_at, updated_at)
     VALUES ($1, $2, $3, 'ENG', $4, $5, $6, $7, $7)`,
    [id, name, email, role, role, status, nowIso]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 0, 'test', $8)`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations, credStatus, mustChange, nowIso]
  );
}

async function httpJson(url, { method = "GET", body, cookie, headers: extraHeaders } = {}) {
  const headers = { "content-type": "application/json", ...extraHeaders };
  if (cookie) headers.cookie = cookie;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get("set-cookie");
  const json = await res.json();
  return { status: res.status, json, setCookie };
}

function cookiePair(setCookieHeader) {
  if (!setCookieHeader) return null;
  return setCookieHeader.split(";")[0];
}

function extractTokenFromEmailText(text) {
  const m = /\?token=([^&\s]+)/.exec(String(text ?? ""));
  return m ? decodeURIComponent(m[1]) : null;
}

test("migrations apply cleanly, are twice-safe, validate schema names, and migration 003 scrubs legacy tokens", async () => {
  assert.throws(() => assertValidSchemaName("bad-schema"), /Invalid schema name/);
  assert.throws(() => assertValidSchemaName("Foo; DROP TABLE users"), /Invalid schema name/);
  assert.doesNotThrow(() => assertValidSchemaName("test_123_abc"));

  const db = await createTestDb({ migrate: false });
  try {
    const first = await runMigrations(db);
    assert.ok(first.length >= 3);
    const second = await runMigrations(db);
    assert.deepEqual(second, []);
    const tables = await db.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = current_schema() ORDER BY tablename`
    );
    const names = tables.rows.map((r) => r.tablename);
    for (const expected of [
      "audit_log",
      "credentials",
      "email_outbox",
      "login_attempts",
      "permissions",
      "role_permissions",
      "roles",
      "schema_migrations",
      "sessions",
      "user_permission_overrides",
      "users",
    ]) {
      assert.ok(names.includes(expected), `Missing table ${expected}`);
    }
  } finally {
    await db.close();
  }

  // Verify migration 003 scrubs any legacy email_outbox row containing a token query value
  const legacyDb = await createTestDb({ migrate: false });
  try {
    const migDir = path.resolve(__dirname, "../db/migrations");
    await legacyDb.exec(fs.readFileSync(path.join(migDir, "001_init.sql"), "utf8"));
    await legacyDb.exec(fs.readFileSync(path.join(migDir, "002_step1b.sql"), "utf8"));
    await legacyDb.query(
      `INSERT INTO email_outbox (to_email, kind, subject, body, expires_at)
       VALUES ('legacy@company.com', 'reset', 'Reset', 'Click /pages/auth/set-password.html?token=legacySecretTok123', NOW())`
    );
    await legacyDb.exec(fs.readFileSync(path.join(migDir, "003_email_outbox_status.sql"), "utf8"));
    const row = (await legacyDb.query("SELECT body, status, sent_at FROM email_outbox")).rows[0];
    assert.ok(!row.body.includes("legacySecretTok123"), "Legacy token must be scrubbed");
    assert.match(row.body, /\[scrubbed\]/);
    assert.equal(row.status, "queued");
    assert.equal(row.sent_at, null);
  } finally {
    await legacyDb.close();
  }
});

test("audit_log rejects UPDATE, DELETE, and TRUNCATE via triggers", async () => {
  const db = await createTestDb();
  try {
    await db.query(
      `INSERT INTO audit_log (actor_id, user_id, kind, detail) VALUES ('EMP-1001', 'EMP-1001', 'test', 'initial')`
    );
    await assert.rejects(
      () => db.query(`UPDATE audit_log SET detail = 'tampered' WHERE kind = 'test'`),
      /append-only/i
    );
    await assert.rejects(
      () => db.query(`DELETE FROM audit_log WHERE kind = 'test'`),
      /append-only/i
    );
    await assert.rejects(
      () => db.query(`TRUNCATE audit_log`),
      /append-only/i
    );
  } finally {
    await db.close();
  }
});

test("permission counts and exported snapshot match source config files dynamically", async () => {
  const src = await loadSourceModules();
  const outPath = path.resolve(__dirname, "../generated/permissions.json");
  const snapshot = await exportPermissions(outPath, REPO_ROOT);
  const saved = JSON.parse(fs.readFileSync(outPath, "utf8"));

  assert.equal(saved.counts.modules, Object.keys(src.PERMISSIONS).length);
  assert.equal(saved.counts.permissions, src.ALL_PERMISSIONS.length);
  assert.equal(saved.counts.overridable, src.OVERRIDABLE.length);
  for (const roleKey of src.ROLE_KEYS) {
    assert.equal(saved.counts.roles[roleKey], src.ROLES[roleKey].permissions.length);
    assert.equal(snapshot.counts.roles[roleKey], src.ROLES[roleKey].permissions.length);
    assert.deepEqual(saved.roles[roleKey].permissions, src.ROLES[roleKey].permissions);
  }
});

test("per-role permission counts in generated/permissions.json match MG1+TE1 roles while total matches source", async () => {
  const src = await loadSourceModules();
  const outPath = path.resolve(__dirname, "../generated/permissions.json");
  const saved = JSON.parse(fs.readFileSync(outPath, "utf8"));
  const expectedSourceTotal = Object.values(src.PERMISSIONS).flat().length;
  assert.equal(saved.counts.permissions, expectedSourceTotal);
  assert.equal(saved.counts.roles.admin, 151);
  assert.equal(saved.counts.roles.hr, 85);
  assert.equal(saved.counts.roles.fin, 73);
  assert.equal(saved.counts.roles.emp, 40);
  assert.equal(saved.counts.roles.it, 55);
});

test("each role's permission set in DB equals what rbac.js/roles.js gives for seed users", async () => {
  const src = await loadSourceModules();
  const env = await setupEnv();
  try {
    const fixtureUsers = [
      ...src.USERS.filter((u) => u.status !== "inactive"),
      {
        id: "EMP-1999",
        name: "Kunal Bhatia",
        email: "kunal.bhatia@northwind.com",
        department: "IT",
        designation: "IT Engineer",
        role: "it",
        status: "active",
      },
    ];
    for (const u of fixtureUsers) {
      await env.db.query(
        `INSERT INTO users (id, name, email, department, designation, role, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [u.id, u.name, u.email, u.department, u.designation, u.role, u.status]
      );
      const dbPerms = await getEffectivePermissions(env.db, u);
      const sourcePerms = src.permissionsOf(u);
      assert.deepEqual(new Set(dbPerms), new Set(sourcePerms), `Mismatch for ${u.id} (${u.role})`);
      for (const perm of src.ALL_PERMISSIONS) {
        assert.equal(can(dbPerms, perm), sourcePerms.includes(perm));
      }
    }

    const coveredRoles = new Set(fixtureUsers.map((u) => u.role));
    for (const rk of src.ROLE_KEYS) {
      assert.ok(coveredRoles.has(rk), `Role ${rk} not covered in fixture`);
    }
  } finally {
    await env.close();
  }
});

test("bootstrap creates first Admin, writes audit row, and refuses a second Admin", async () => {
  const env = await setupEnv();
  try {
    const first = await bootstrapAdmin(env.db, {
      id: "EMP-1001",
      name: "Aarav Mehta",
      email: "aarav.mehta@company.com",
      password: "UniqueBootstrap#2026",
    });
    assert.equal(first.ok, true);
    assert.equal(first.record.role, "admin");

    const credRow = await env.db.query("SELECT algo, iterations, must_change FROM credentials WHERE user_id = 'EMP-1001'");
    assert.equal(credRow.rows[0].algo, PBKDF2_ALGO);
    assert.equal(credRow.rows[0].iterations, PBKDF2_ITERATIONS);
    assert.equal(credRow.rows[0].must_change, false);

    const auditRow = await env.db.query("SELECT kind, actor_id FROM audit_log WHERE kind = 'admin-bootstrapped'");
    assert.equal(auditRow.rows.length, 1);
    assert.equal(auditRow.rows[0].actor_id, "EMP-1001");

    const second = await bootstrapAdmin(env.db, {
      id: "EMP-1002",
      name: "Second Admin",
      email: "second.admin@company.com",
      password: "AnotherStrong#2026",
    });
    assert.equal(second.ok, false);
    assert.match(second.error, /already exists/i);
  } finally {
    await env.close();
  }
});

test("login ok, wrong password, and unknown email give identical error text, hash session token, and logout kills session", async () => {
  const env = await setupEnv();
  try {
    await createUserWithCred(env.db, {
      id: "EMP-1105",
      name: "Arjun Kapoor",
      email: "arjun.kapoor@company.com",
      role: "emp",
      password: "ArjunStrongPass#2026",
    });

    const wrongPw = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "arjun.kapoor@company.com", password: "WrongPassword#1" },
    });
    const unknownEmail = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "nobody@company.com", password: "WrongPassword#1" },
    });

    assert.equal(wrongPw.status, 401);
    assert.equal(unknownEmail.status, 401);
    assert.equal(wrongPw.json.ok, false);
    assert.equal(unknownEmail.json.ok, false);
    assert.equal(wrongPw.json.error, MESSAGES.invalid);
    assert.equal(unknownEmail.json.error, wrongPw.json.error);

    const good = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "arjun.kapoor@company.com", password: "ArjunStrongPass#2026" },
    });
    assert.equal(good.status, 200);
    assert.equal(good.json.ok, true);
    assert.equal(good.json.record.user.id, "EMP-1105");
    assert.match(good.setCookie, /HttpOnly/i);
    assert.match(good.setCookie, /SameSite=Lax/i);

    const cookie = cookiePair(good.setCookie);
    const rawToken = decodeURIComponent(cookie.split("=")[1]);
    const sessRows = await env.db.query("SELECT token_hash FROM sessions WHERE user_id = 'EMP-1105'");
    assert.equal(sessRows.rows.length, 1);
    assert.notEqual(sessRows.rows[0].token_hash, rawToken);

    const meBefore = await httpJson(`${env.baseUrl}/auth/me`, { cookie });
    assert.equal(meBefore.status, 200);
    assert.equal(meBefore.json.record.user.email, "arjun.kapoor@company.com");

    const out = await httpJson(`${env.baseUrl}/auth/logout`, { method: "POST", cookie });
    assert.equal(out.status, 200);
    assert.equal(out.json.ok, true);

    const meAfter = await httpJson(`${env.baseUrl}/auth/me`, { cookie });
    assert.equal(meAfter.status, 401);
    assert.equal(meAfter.json.ok, false);

    const audits = await env.db.query("SELECT kind FROM audit_log ORDER BY id");
    const kinds = audits.rows.map((r) => r.kind);
    assert.ok(kinds.includes("signin-failed"));
    assert.ok(kinds.includes("signin"));
    assert.ok(kinds.includes("logout"));
  } finally {
    await env.close();
  }
});

test("lockout after repeated failures and per-IP + per-email rate-limiting with single audit row per window", async () => {
  let clock = 1_700_000_000_000;
  const env = await setupEnv({
    nowFn: () => clock,
    trustProxy: 1,
    rateLimit: { ipMaxAttempts: 12, emailMaxAttempts: 6, windowMs: 60_000 },
  });
  try {
    await createUserWithCred(env.db, {
      id: "EMP-1042",
      name: "Rohan Gupta",
      email: "rohan.gupta@company.com",
      role: "emp",
      password: "RohanStrongPass#2026",
    });

    for (let i = 1; i < LOCK_AFTER; i += 1) {
      const r = await httpJson(`${env.baseUrl}/auth/login`, {
        method: "POST",
        headers: { "x-forwarded-for": `10.0.0.${i}` },
        body: { email: "rohan.gupta@company.com", password: "BadPassword#99" },
      });
      assert.equal(r.status, 401);
      assert.equal(r.json.error, MESSAGES.invalid);
    }

    const fifth = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.5" },
      body: { email: "rohan.gupta@company.com", password: "BadPassword#99" },
    });
    assert.equal(fifth.status, 423);
    assert.equal(fifth.json.error, MESSAGES.locked);

    const duringLock = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.6" },
      body: { email: "rohan.gupta@company.com", password: "RohanStrongPass#2026" },
    });
    assert.equal(duringLock.status, 423);
    assert.equal(duringLock.json.error, MESSAGES.locked);

    // 7th attempt on same email from a new IP hits the per-email rate limiter (emailMaxAttempts = 6)
    const emailLimited1 = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.7" },
      body: { email: "rohan.gupta@company.com", password: "BadPassword#99" },
    });
    const emailLimited2 = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.8" },
      body: { email: "rohan.gupta@company.com", password: "BadPassword#99" },
    });
    assert.equal(emailLimited1.status, 429);
    assert.equal(emailLimited2.status, 429);

    // At most ONE signin-rate-limited audit row for that email key in the window
    const rlEmailAudits = await env.db.query(
      "SELECT meta FROM audit_log WHERE kind = 'signin-rate-limited' AND meta->>'keyType' = 'email'"
    );
    assert.equal(rlEmailAudits.rows.length, 1);

    // Unknown email locks identically after LOCK_AFTER failures
    clock += 120_000;
    for (let i = 1; i < LOCK_AFTER; i += 1) {
      const u = await httpJson(`${env.baseUrl}/auth/login`, {
        method: "POST",
        headers: { "x-forwarded-for": `10.0.1.${i}` },
        body: { email: "ghost@company.com", password: "BadPassword#99" },
      });
      assert.equal(u.status, 401);
      assert.equal(u.json.error, MESSAGES.invalid);
    }
    const unknownLocked = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.1.5" },
      body: { email: "ghost@company.com", password: "BadPassword#99" },
    });
    assert.equal(unknownLocked.status, 423);
    assert.equal(unknownLocked.json.error, MESSAGES.locked);

    // Advance past LOCK_MINUTES: login succeeds again
    clock += LOCK_MINUTES * 60_000 + 1000;
    const afterLock = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.2.1" },
      body: { email: "rohan.gupta@company.com", password: "RohanStrongPass#2026" },
    });
    assert.equal(afterLock.status, 200);
    assert.equal(afterLock.json.ok, true);

    // Same IP hitting many different emails hits per-IP rate limit (ipMaxAttempts = 12) and logs once
    for (let i = 0; i < 12; i += 1) {
      await httpJson(`${env.baseUrl}/auth/login`, {
        method: "POST",
        headers: { "x-forwarded-for": "10.9.9.9" },
        body: { email: `other-${i}@company.com`, password: "x" },
      });
    }
    const ipLimited1 = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.9.9.9" },
      body: { email: "other-a@company.com", password: "x" },
    });
    const ipLimited2 = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "x-forwarded-for": "10.9.9.9" },
      body: { email: "other-b@company.com", password: "x" },
    });
    assert.equal(ipLimited1.status, 429);
    assert.equal(ipLimited2.status, 429);
    const rlIpAudits = await env.db.query(
      "SELECT meta FROM audit_log WHERE kind = 'signin-rate-limited' AND meta->>'keyType' = 'ip'"
    );
    assert.equal(rlIpAudits.rows.length, 1);
  } finally {
    await env.close();
  }
});

test("mustChange enforcement, change-password revokes other sessions with count in audit, disabled user, and session expiry", async () => {
  let clock = 1_700_000_000_000;
  const env = await setupEnv({ nowFn: () => clock, sessionTtlMs: 30_000 });
  try {
    await createUserWithCred(env.db, {
      id: "EMP-1008",
      name: "Kabir Shah",
      email: "kabir.shah@company.com",
      role: "fin",
      mustChange: true,
      password: "TempPassword#2026",
    });

    // Two concurrent sessions for Kabir
    const login1 = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "kabir.shah@company.com", password: "TempPassword#2026" },
    });
    const login2 = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "kabir.shah@company.com", password: "TempPassword#2026" },
    });
    assert.equal(login1.status, 200);
    assert.equal(login1.json.record.mustChange, true);
    const cookie1 = cookiePair(login1.setCookie);
    const cookie2 = cookiePair(login2.setCookie);

    const blocked = await httpJson(`${env.baseUrl}/test/payroll-probe`, { cookie: cookie1 });
    assert.equal(blocked.status, 403);
    assert.equal(blocked.json.ok, false);

    // Change password on session 1: keeps session 1, revokes session 2, writes count in audit
    const changed = await httpJson(`${env.baseUrl}/auth/change-password`, {
      method: "POST",
      cookie: cookie1,
      body: { currentPassword: "TempPassword#2026", newPassword: "KabirNewPass#2026" },
    });
    assert.equal(changed.status, 200);
    assert.equal(changed.json.ok, true);
    assert.equal(changed.json.record.revokedSessions, 1);

    const allowed1 = await httpJson(`${env.baseUrl}/test/payroll-probe`, { cookie: cookie1 });
    assert.equal(allowed1.status, 200);
    const revoked2 = await httpJson(`${env.baseUrl}/auth/me`, { cookie: cookie2 });
    assert.equal(revoked2.status, 401);

    const pwAudit = await env.db.query(
      "SELECT detail, meta FROM audit_log WHERE user_id = 'EMP-1008' AND kind = 'password-set' ORDER BY id DESC LIMIT 1"
    );
    assert.equal(pwAudit.rows[0].meta.revokedCount, 1);
    assert.match(pwAudit.rows[0].detail, /Revoked 1 other session/i);

    // Session expiry check
    clock += 31_000;
    const expired = await httpJson(`${env.baseUrl}/auth/me`, { cookie: cookie1 });
    assert.equal(expired.status, 401);

    // Disabled user refused at login
    await createUserWithCred(env.db, {
      id: "EMP-1061",
      name: "Divya Menon",
      email: "divya.menon@company.com",
      role: "emp",
      credStatus: "disabled",
      password: "DivyaPassword#2026",
    });
    const disabledRes = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "divya.menon@company.com", password: "DivyaPassword#2026" },
    });
    assert.equal(disabledRes.status, 403);
    assert.equal(disabledRes.json.error, MESSAGES.disabled);
  } finally {
    await env.close();
  }
});

test("RBAC overrides (grant and deny), Admin cannot be overridden, and requirePermission 403 writes audit row", async () => {
  const env = await setupEnv();
  try {
    await bootstrapAdmin(env.db, {
      id: "EMP-1001",
      name: "Aarav Mehta",
      email: "aarav.mehta@company.com",
      password: "AdminStrongPass#2026",
    });
    await createUserWithCred(env.db, {
      id: "EMP-1105",
      name: "Arjun Kapoor",
      email: "arjun.kapoor@company.com",
      role: "emp",
      password: "ArjunStrongPass#2026",
    });
    await createUserWithCred(env.db, {
      id: "EMP-1008",
      name: "Kabir Shah",
      email: "kabir.shah@company.com",
      role: "fin",
      password: "KabirStrongPass#2026",
    });

    const empLogin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "arjun.kapoor@company.com", password: "ArjunStrongPass#2026" },
    });
    const empCookie = cookiePair(empLogin.setCookie);

    const deniedBefore = await httpJson(`${env.baseUrl}/test/payroll-probe`, { cookie: empCookie });
    assert.equal(deniedBefore.status, 403);
    assert.equal(deniedBefore.json.ok, false);
    const deniedAudits = await env.db.query(
      "SELECT actor_id, kind, meta FROM audit_log WHERE kind = 'access-denied' AND actor_id = 'EMP-1105'"
    );
    assert.equal(deniedAudits.rows.length, 1);
    assert.equal(deniedAudits.rows[0].meta.permission, "payroll:view");

    const grantRes = await setPermissionOverrides(env.db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1105",
      grants: ["payroll:view"],
      denies: [],
    });
    assert.equal(grantRes.ok, true);
    assert.equal((await httpJson(`${env.baseUrl}/test/payroll-probe`, { cookie: empCookie })).status, 200);

    const finLogin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "kabir.shah@company.com", password: "KabirStrongPass#2026" },
    });
    const finCookie = cookiePair(finLogin.setCookie);
    assert.equal((await httpJson(`${env.baseUrl}/test/payroll-probe`, { cookie: finCookie })).status, 200);

    const denyRes = await setPermissionOverrides(env.db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1008",
      grants: [],
      denies: ["payroll:view"],
    });
    assert.equal(denyRes.ok, true);
    assert.equal((await httpJson(`${env.baseUrl}/test/payroll-probe`, { cookie: finCookie })).status, 403);

    const adminOverrideSelf = await setPermissionOverrides(env.db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1001",
      grants: [],
      denies: ["payroll:view"],
    });
    assert.equal(adminOverrideSelf.ok, false);

    await createUserWithCred(env.db, {
      id: "EMP-1002",
      name: "Second Admin",
      email: "second@company.com",
      role: "admin",
      password: "SecondAdminPass#2026",
    });
    const adminOverrideOther = await setPermissionOverrides(env.db, {
      actorId: "EMP-1002",
      targetUserId: "EMP-1001",
      grants: [],
      denies: ["payroll:view"],
    });
    assert.equal(adminOverrideOther.ok, false);
    assert.match(adminOverrideOther.error, /Admin/i);

    const ovAudits = await env.db.query("SELECT * FROM audit_log WHERE kind = 'permission-override'");
    assert.equal(ovAudits.rows.length, 2);
  } finally {
    await env.close();
  }
});

test("Express 5 async error handler catches session middleware DB failure without crashing process", async () => {
  const realDb = await createTestDb();
  let failSessionQuery = false;
  const wrappedDb = {
    query: (sql, params) => {
      if (failSessionQuery && String(sql).includes("FROM sessions s")) {
        return Promise.reject(new Error("Simulated DB connection blip"));
      }
      return realDb.query(sql, params);
    },
    exec: (sql) => realDb.exec(sql),
    transaction: (fn) => realDb.transaction(fn),
    close: () => realDb.close(),
  };

  const env = await setupEnv({ dbOverride: wrappedDb });
  try {
    await createUserWithCred(realDb, {
      id: "EMP-1105",
      name: "Arjun Kapoor",
      email: "arjun.kapoor@company.com",
      role: "emp",
      password: "ArjunStrongPass#2026",
    });
    const login = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "arjun.kapoor@company.com", password: "ArjunStrongPass#2026" },
    });
    const cookie = cookiePair(login.setCookie);

    failSessionQuery = true;
    const errRes = await httpJson(`${env.baseUrl}/auth/me`, { cookie });
    assert.equal(errRes.status, 500);
    assert.deepEqual(errRes.json, { ok: false, error: "Internal server error.", field: null });

    // Process stays alive and serves subsequent requests
    failSessionQuery = false;
    const okRes = await httpJson(`${env.baseUrl}/auth/me`, { cookie });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.json.ok, true);
  } finally {
    await env.close();
    await realDb.close();
  }
});

test("dummy PBKDF2 verifyPassword runs on unknown email and no-hash credential paths", async () => {
  const calls = [];
  const spyVerify = async (pw, cred) => {
    calls.push({ pw, cred });
    return verifyPassword(pw, cred);
  };

  const env = await setupEnv({ verifyPasswordFn: spyVerify });
  try {
    await createUserWithCred(env.db, {
      id: "EMP-1029",
      name: "Sneha Rao",
      email: "sneha.rao@company.com",
      role: "emp",
      password: null, // invited / no hash yet
    });

    const unknownRes = await loginWithPassword(env.db, {
      email: "unknown.person@company.com",
      password: "SomePassword#2026",
      verifyPasswordFn: spyVerify,
    });
    assert.equal(unknownRes.ok, false);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].cred.salt, DUMMY_CREDENTIAL.salt);

    const noHashRes = await loginWithPassword(env.db, {
      email: "sneha.rao@company.com",
      password: "SomePassword#2026",
      verifyPasswordFn: spyVerify,
    });
    assert.equal(noHashRes.ok, false);
    assert.equal(calls.length, 2);
    assert.equal(calls[1].cred.salt, DUMMY_CREDENTIAL.salt);
  } finally {
    await env.close();
  }
});

test("hardening: Origin check, audit email capped to 254 chars, and /api/payroll/run removed from app.js", async () => {
  const env = await setupEnv({ allowedOrigins: "https://app.northwind.com" });
  try {
    // /api/payroll/run probe route is not mounted by app.js
    const probeRes = await fetch(`${env.baseUrl}/api/payroll/run`);
    assert.equal(probeRes.status, 404);

    // State-changing request with disallowed Origin is rejected 403
    const badOrigin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { origin: "https://evil.example.com" },
      body: { email: "x@y.com", password: "z" },
    });
    assert.equal(badOrigin.status, 403);
    assert.equal(badOrigin.json.ok, false);

    // Allowed configured origin passes Origin check (hits login validation instead of 403 Origin)
    const allowedOrigin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { origin: "https://app.northwind.com" },
      body: { email: "x@y.com", password: "z" },
    });
    assert.equal(allowedOrigin.status, 401);

    // Request's own origin passes Origin check
    const selfOrigin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { origin: env.baseUrl },
      body: { email: "x@y.com", password: "z" },
    });
    assert.equal(selfOrigin.status, 401);

    // Email stored in audit_log meta is capped at 254 characters
    const longEmail = `${"a".repeat(300)}@company.com`;
    await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: longEmail, password: "bad" },
    });
    const auditRow = await env.db.query(
      "SELECT meta->>'email' AS email FROM audit_log WHERE kind = 'signin-failed' ORDER BY id DESC LIMIT 1"
    );
    assert.equal(auditRow.rows[0].email.length, 254);
  } finally {
    await env.close();
  }
});

test("invite, reset-password, set-password, unlock, disable, and enable endpoints + token rules + session revocation", async () => {
  let clock = 1_700_000_000_000;
  const env = await setupEnv({ nowFn: () => clock });
  try {
    await bootstrapAdmin(env.db, {
      id: "EMP-1001",
      name: "Aarav Mehta",
      email: "aarav.mehta@company.com",
      password: "AdminStrongPass#2026",
    });
    await env.db.query(
      `INSERT INTO users (id, name, email, department, designation, role, status)
       VALUES ('EMP-1017', 'Ananya Iyer', 'ananya.iyer@company.com', 'SAL', 'Sales Executive', 'emp', 'active')`
    );
    await createUserWithCred(env.db, {
      id: "EMP-1088",
      name: "Vikram Singh",
      email: "vikram.singh@company.com",
      role: "emp",
      password: "VikramStrongPass#2026",
    });

    const adminLogin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "aarav.mehta@company.com", password: "AdminStrongPass#2026" },
    });
    const adminCookie = cookiePair(adminLogin.setCookie);

    const vikramLogin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "vikram.singh@company.com", password: "VikramStrongPass#2026" },
    });
    const vikramCookie = cookiePair(vikramLogin.setCookie);

    // Non-HR/Admin employee is denied 403 on admin routes
    const empForbidden = await httpJson(`${env.baseUrl}/admin/users/EMP-1017/invite`, {
      method: "POST",
      cookie: vikramCookie,
    });
    assert.equal(empForbidden.status, 403);

    // 1. Invite Ananya (24h single-use hashed token, mailer capture, no token in email_outbox)
    const inviteRes = await httpJson(`${env.baseUrl}/admin/users/EMP-1017/invite`, {
      method: "POST",
      cookie: adminCookie,
    });
    assert.equal(inviteRes.status, 200);
    assert.equal(inviteRes.json.ok, true);
    assert.equal(inviteRes.json.record.emailStatus, "sent");

    const capturedInvite = capturedEmails.at(-1);
    assert.equal(capturedInvite.to, "ananya.iyer@company.com");
    const inviteToken = extractTokenFromEmailText(capturedInvite.text);
    assert.ok(inviteToken);
    assert.ok(!maskTokenText(capturedInvite.text).includes(inviteToken));

    const outboxInvite = (await env.db.query("SELECT * FROM email_outbox WHERE id = $1", [inviteRes.json.record.outboxId])).rows[0];
    assert.equal(outboxInvite.kind, "invite");
    assert.equal(outboxInvite.status, "sent");
    assert.ok(outboxInvite.sent_at);
    assert.ok(outboxInvite.body.includes("[link sent, not stored]"));
    assert.ok(!outboxInvite.body.includes(inviteToken));

    const credInvite = (await env.db.query("SELECT token_hash, token_expiry, token_kind FROM credentials WHERE user_id = 'EMP-1017'")).rows[0];
    assert.notEqual(credInvite.token_hash, inviteToken);
    assert.equal(credInvite.token_kind, "invite");
    assert.equal(new Date(credInvite.token_expiry).getTime(), clock + INVITE_HOURS * 3600_000);

    // Wrong token -> generic error
    const wrongTokRes = await httpJson(`${env.baseUrl}/auth/set-password`, {
      method: "POST",
      body: { token: "nonexistent-token", newPassword: "AnanyaStrongPass#2026" },
    });
    assert.equal(wrongTokRes.status, 400);
    assert.equal(wrongTokRes.json.error, MESSAGES.tokenInvalid);

    // Redeem invite token
    const setRes = await httpJson(`${env.baseUrl}/auth/set-password`, {
      method: "POST",
      body: { token: inviteToken, newPassword: "AnanyaStrongPass#2026" },
    });
    assert.equal(setRes.status, 200);
    assert.equal(setRes.json.ok, true);

    // Reuse same invite token -> identical generic error
    const reuseRes = await httpJson(`${env.baseUrl}/auth/set-password`, {
      method: "POST",
      body: { token: inviteToken, newPassword: "AnanyaOtherPass#2026" },
    });
    assert.equal(reuseRes.status, 400);
    assert.equal(reuseRes.json.error, MESSAGES.tokenInvalid);

    // 2. Failed mailer send leaves email_outbox status='failed', and re-issue invalidates old token
    const failedSink = [];
    const failingMailer = createMailer({
      async send(msg) {
        failedSink.push(msg);
        throw new Error("Simulated SMTP outage");
      },
    });
    const failedReset = await adminResetPassword(env.db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1088",
      now: clock,
      mailer: failingMailer,
    });
    assert.equal(failedReset.ok, false);
    assert.equal(failedReset.httpStatus, 502);
    const failedToken = extractTokenFromEmailText(failedSink[0].text);
    const failedOutbox = (await env.db.query("SELECT status, sent_at, body FROM email_outbox WHERE user_id = 'EMP-1088' ORDER BY id DESC LIMIT 1")).rows[0];
    assert.equal(failedOutbox.status, "failed");
    assert.equal(failedOutbox.sent_at, null);
    assert.ok(!failedOutbox.body.includes(failedToken));

    // Re-issue reset-password via HTTP (default captured mailer): revokes session / invalidates failedToken
    const resetRes = await httpJson(`${env.baseUrl}/admin/users/EMP-1088/reset-password`, {
      method: "POST",
      cookie: adminCookie,
    });
    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.json.record.revokedSessions, 0); // already revoked when failedReset committed
    assert.equal(resetRes.json.record.emailStatus, "sent");
    assert.equal((await httpJson(`${env.baseUrl}/auth/me`, { cookie: vikramCookie })).status, 401);

    const capturedReset = capturedEmails.at(-1);
    const resetToken = extractTokenFromEmailText(capturedReset.text);
    assert.ok(resetToken);
    assert.notEqual(resetToken, failedToken);

    const outboxReset = (await env.db.query("SELECT * FROM email_outbox WHERE id = $1", [resetRes.json.record.outboxId])).rows[0];
    assert.equal(outboxReset.status, "sent");
    assert.ok(outboxReset.sent_at);
    assert.ok(!outboxReset.body.includes(resetToken));

    // Old failed-send token is invalidated by re-issue
    const oldFailedTokRes = await httpJson(`${env.baseUrl}/auth/set-password`, {
      method: "POST",
      body: { token: failedToken, newPassword: "VikramNewStrong#2026" },
    });
    assert.equal(oldFailedTokRes.status, 400);
    assert.equal(oldFailedTokRes.json.error, MESSAGES.tokenInvalid);

    // Expired reset token -> identical generic error
    clock += RESET_MINUTES * 60_000 + 1000;
    const expiredRes = await httpJson(`${env.baseUrl}/auth/set-password`, {
      method: "POST",
      body: { token: resetToken, newPassword: "VikramNewStrong#2026" },
    });
    assert.equal(expiredRes.status, 400);
    assert.equal(expiredRes.json.error, MESSAGES.tokenInvalid);

    // 3. Unlock locked account
    for (let i = 0; i < LOCK_AFTER; i += 1) {
      await httpJson(`${env.baseUrl}/auth/login`, {
        method: "POST",
        body: { email: "ananya.iyer@company.com", password: "BadPassword#1" },
      });
    }
    const lockedAttempt = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "ananya.iyer@company.com", password: "AnanyaStrongPass#2026" },
    });
    assert.equal(lockedAttempt.status, 423);

    const unlockRes = await httpJson(`${env.baseUrl}/admin/users/EMP-1017/unlock`, {
      method: "POST",
      cookie: adminCookie,
    });
    assert.equal(unlockRes.status, 200);
    const afterUnlockLogin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "ananya.iyer@company.com", password: "AnanyaStrongPass#2026" },
    });
    assert.equal(afterUnlockLogin.status, 200);
    const ananyaCookie = cookiePair(afterUnlockLogin.setCookie);

    // 4. Disable revokes active sessions; enable restores login
    const disableRes = await httpJson(`${env.baseUrl}/admin/users/EMP-1017/disable`, {
      method: "POST",
      cookie: adminCookie,
    });
    assert.equal(disableRes.status, 200);
    assert.equal(disableRes.json.record.revokedSessions, 1);
    assert.equal((await httpJson(`${env.baseUrl}/auth/me`, { cookie: ananyaCookie })).status, 401);

    const enableRes = await httpJson(`${env.baseUrl}/admin/users/EMP-1017/enable`, {
      method: "POST",
      cookie: adminCookie,
    });
    assert.equal(enableRes.status, 200);
    const afterEnableLogin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "ananya.iyer@company.com", password: "AnanyaStrongPass#2026" },
    });
    assert.equal(afterEnableLogin.status, 200);

    const auditKinds = (await env.db.query("SELECT kind FROM audit_log ORDER BY id")).rows.map((r) => r.kind);
    for (const k of ["account-invited", "invite-redeemed", "reset-issued", "account-unlocked", "account-disabled", "account-enabled"]) {
      assert.ok(auditKinds.includes(k), `Missing audit kind ${k}`);
    }
  } finally {
    await env.close();
  }
});

test(
  "real Postgres concurrency: 20 parallel wrong logins lock account cleanly after 5",
  { skip: !process.env.DATABASE_URL ? "DATABASE_URL not set; skipping real Postgres concurrency test" : false },
  async () => {
    const db = await createTestDb();
    try {
      const snapshot = await exportPermissions(path.resolve(__dirname, "../generated/permissions.json"), REPO_ROOT);
      await syncPermissions(db, snapshot);
      const uniqueEmail = `race-${Date.now()}@company.com`;
      const uniqueId = `EMP-RACE-${Date.now()}`;
      await createUserWithCred(db, {
        id: uniqueId,
        name: "Race Tester",
        email: uniqueEmail,
        role: "emp",
        password: "RaceStrongPass#2026",
      });

      const results = await Promise.all(
        Array.from({ length: 20 }, () =>
          loginWithPassword(db, { email: uniqueEmail, password: "WrongPassword#1" })
        )
      );
      const lockedCount = results.filter((r) => r.httpStatus === 423).length;
      const invalidCount = results.filter((r) => r.httpStatus === 401).length;
      assert.equal(invalidCount, LOCK_AFTER - 1);
      assert.equal(lockedCount, 20 - (LOCK_AFTER - 1));

      const credRow = (await db.query("SELECT locked_until FROM credentials WHERE user_id = $1", [uniqueId])).rows[0];
      assert.ok(credRow.locked_until);
    } finally {
      await db.close();
    }
  }
);