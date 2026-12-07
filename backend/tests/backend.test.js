import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { createDb } from "../db/pool.js";
import { runMigrations } from "../db/migrate.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { bootstrapAdmin } from "../tools/bootstrap-admin.js";
import { hashPassword, PBKDF2_ALGO, PBKDF2_ITERATIONS } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { can, getEffectivePermissions, setPermissionOverrides, syncPermissions } from "../src/rbac.js";
import { LOCK_AFTER, LOCK_MINUTES, MESSAGES } from "../src/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function loadSourceModules() {
  const permMod = await import(pathToFileURL(path.join(REPO_ROOT, "assets/js/config/permissions.js")).href);
  const rolesMod = await import(pathToFileURL(path.join(REPO_ROOT, "assets/js/config/roles.js")).href);
  const usersMod = await import(pathToFileURL(path.join(REPO_ROOT, "assets/js/data/users.js")).href);
  return { ...permMod, ...rolesMod, ...usersMod };
}

async function setupEnv({ nowFn, sessionTtlMs, rateLimit } = {}) {
  const db = await createDb();
  await runMigrations(db);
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
    rateLimit,
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const close = async () => {
    await new Promise((resolve) => server.close(resolve));
    await db.close();
  };
  return { db, snapshot, baseUrl, close, setNow: (fn) => { currentNow = fn; } };
}

async function createUserWithCred(db, { id, name, email, role, status = "active", credStatus = "active", mustChange = false, password }) {
  const cred = await hashPassword(password);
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

async function httpJson(url, { method = "GET", body, cookie } = {}) {
  const headers = { "content-type": "application/json" };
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

test("migrations apply cleanly and are twice-safe (idempotent)", async () => {
  const db = await createDb();
  try {
    const first = await runMigrations(db);
    assert.ok(first.length >= 1);
    const second = await runMigrations(db);
    assert.deepEqual(second, []);
    const tables = await db.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
    );
    const names = tables.rows.map((r) => r.tablename);
    for (const expected of [
      "audit_log",
      "credentials",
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
});

test("audit_log rejects UPDATE and DELETE via triggers", async () => {
  const db = await createDb();
  try {
    await runMigrations(db);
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
  } finally {
    await db.close();
  }
});

test("permission counts and exported snapshot match source config files dynamically", async () => {
  const src = await loadSourceModules();
  const outPath = path.resolve(__dirname, "../generated/permissions.json");
  const snapshot = await exportPermissions(outPath, REPO_ROOT);

  assert.equal(snapshot.counts.modules, Object.keys(src.PERMISSIONS).length);
  assert.equal(snapshot.counts.permissions, src.ALL_PERMISSIONS.length);
  assert.equal(snapshot.counts.overridable, src.OVERRIDABLE.length);
  for (const roleKey of src.ROLE_KEYS) {
    assert.equal(snapshot.counts.roles[roleKey], src.ROLES[roleKey].permissions.length);
    assert.deepEqual(snapshot.roles[roleKey].permissions, src.ROLES[roleKey].permissions);
  }
});

test("each role's permission set in DB equals what rbac.js/roles.js gives for seed users", async () => {
  const src = await loadSourceModules();
  const env = await setupEnv();
  try {
    // Build a fixture from the real seed users (USERS in assets/js/data/users.js) plus an IT user
    // covering the 5th role defined in ROLES/DESIGNATIONS.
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

    // Verify all 5 roles were represented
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

test("lockout after repeated failures and rate-limiting on login", async () => {
  let clock = 1_700_000_000_000;
  const env = await setupEnv({
    nowFn: () => clock,
    rateLimit: { maxAttempts: 12, windowMs: 60_000 },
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
        body: { email: "rohan.gupta@company.com", password: "BadPassword#99" },
      });
      assert.equal(r.status, 401);
      assert.equal(r.json.error, MESSAGES.invalid);
    }

    const fifth = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "rohan.gupta@company.com", password: "BadPassword#99" },
    });
    assert.equal(fifth.status, 423);
    assert.equal(fifth.json.error, MESSAGES.locked);

    // Even the right password is refused while locked
    const duringLock = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "rohan.gupta@company.com", password: "RohanStrongPass#2026" },
    });
    assert.equal(duringLock.status, 423);
    assert.equal(duringLock.json.error, MESSAGES.locked);

    // Unknown email locks identically after LOCK_AFTER failures
    for (let i = 1; i < LOCK_AFTER; i += 1) {
      const u = await httpJson(`${env.baseUrl}/auth/login`, {
        method: "POST",
        body: { email: "ghost@company.com", password: "BadPassword#99" },
      });
      assert.equal(u.status, 401);
      assert.equal(u.json.error, MESSAGES.invalid);
    }
    const unknownLocked = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "ghost@company.com", password: "BadPassword#99" },
    });
    assert.equal(unknownLocked.status, 423);
    assert.equal(unknownLocked.json.error, MESSAGES.locked);

    // Advance past LOCK_MINUTES: login succeeds again
    clock += LOCK_MINUTES * 60_000 + 1000;
    const afterLock = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "rohan.gupta@company.com", password: "RohanStrongPass#2026" },
    });
    assert.equal(afterLock.status, 200);
    assert.equal(afterLock.json.ok, true);

    // Trigger rate limiter (already 12 calls inside 60s window? clock moved > 60s so do 12 more)
    for (let i = 0; i < 12; i += 1) {
      await httpJson(`${env.baseUrl}/auth/login`, {
        method: "POST",
        body: { email: "other@company.com", password: "x" },
      });
    }
    const rateLimited = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "other@company.com", password: "x" },
    });
    assert.equal(rateLimited.status, 429);
    assert.equal(rateLimited.json.ok, false);
  } finally {
    await env.close();
  }
});

test("mustChange enforcement, change-password rules, disabled user, and session expiry", async () => {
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

    const loginRes = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "kabir.shah@company.com", password: "TempPassword#2026" },
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.json.record.mustChange, true);
    const cookie = cookiePair(loginRes.setCookie);

    // Protected route blocked while mustChange is true
    const blocked = await httpJson(`${env.baseUrl}/api/payroll/run`, { cookie });
    assert.equal(blocked.status, 403);
    assert.equal(blocked.json.ok, false);

    // Change password works and clears mustChange
    const changed = await httpJson(`${env.baseUrl}/auth/change-password`, {
      method: "POST",
      cookie,
      body: { currentPassword: "TempPassword#2026", newPassword: "KabirNewPass#2026" },
    });
    assert.equal(changed.status, 200);
    assert.equal(changed.json.ok, true);

    const allowed = await httpJson(`${env.baseUrl}/api/payroll/run`, { cookie });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.json.ok, true);

    // Session expiry check
    clock += 31_000;
    const expired = await httpJson(`${env.baseUrl}/auth/me`, { cookie });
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

    // Employee initially denied payroll:view -> 403 + audit row
    const deniedBefore = await httpJson(`${env.baseUrl}/api/payroll/run`, { cookie: empCookie });
    assert.equal(deniedBefore.status, 403);
    assert.equal(deniedBefore.json.ok, false);
    const deniedAudits = await env.db.query(
      "SELECT actor_id, kind, meta FROM audit_log WHERE kind = 'access-denied' AND actor_id = 'EMP-1105'"
    );
    assert.equal(deniedAudits.rows.length, 1);
    assert.equal(deniedAudits.rows[0].meta.permission, "payroll:view");

    // Admin grants payroll:view (overridable) to Employee
    const grantRes = await setPermissionOverrides(env.db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1105",
      grants: ["payroll:view"],
      denies: [],
    });
    assert.equal(grantRes.ok, true);

    const allowedAfterGrant = await httpJson(`${env.baseUrl}/api/payroll/run`, { cookie: empCookie });
    assert.equal(allowedAfterGrant.status, 200);

    // Admin denies payroll:view for Finance Manager (overridable)
    const finLogin = await httpJson(`${env.baseUrl}/auth/login`, {
      method: "POST",
      body: { email: "kabir.shah@company.com", password: "KabirStrongPass#2026" },
    });
    const finCookie = cookiePair(finLogin.setCookie);
    assert.equal((await httpJson(`${env.baseUrl}/api/payroll/run`, { cookie: finCookie })).status, 200);

    const denyRes = await setPermissionOverrides(env.db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1008",
      grants: [],
      denies: ["payroll:view"],
    });
    assert.equal(denyRes.ok, true);
    assert.equal((await httpJson(`${env.baseUrl}/api/payroll/run`, { cookie: finCookie })).status, 403);

    // Admin cannot be overridden (self or by another Admin)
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

    // Override audit rows exist
    const ovAudits = await env.db.query("SELECT * FROM audit_log WHERE kind = 'permission-override'");
    assert.equal(ovAudits.rows.length, 2);
  } finally {
    await env.close();
  }
});