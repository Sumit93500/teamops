import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { createDb } from "../db/pool.js";
import { runMigrations } from "../db/migrate.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { hashPassword } from "../src/crypto.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(BACKEND_ROOT, "..");
const MUTANT_ROOT = path.join(BACKEND_ROOT, ".mutants");

async function loadMutatedSrc(name, patchFn) {
  const dir = path.join(MUTANT_ROOT, name);
  const srcDir = path.join(dir, "src");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(srcDir, { recursive: true });
  for (const file of fs.readdirSync(path.join(BACKEND_ROOT, "src"))) {
    let text = fs.readFileSync(path.join(BACKEND_ROOT, "src", file), "utf8");
    text = text.replaceAll("../generated/permissions.json", "../../../generated/permissions.json");
    text = patchFn(file, text);
    fs.writeFileSync(path.join(srcDir, file), text, "utf8");
  }
  const rbac = await import(pathToFileURL(path.join(srcDir, "rbac.js")).href + `?m=${Date.now()}`);
  const appMod = await import(pathToFileURL(path.join(srcDir, "app.js")).href + `?m=${Date.now()}`);
  return { rbac, appMod, dir };
}

async function seedMutantDb(rbac) {
  const db = await createDb();
  await runMigrations(db);
  const snapshot = await exportPermissions(path.join(BACKEND_ROOT, "generated/permissions.json"), REPO_ROOT);
  await rbac.syncPermissions(db, snapshot);
  const adminCred = await hashPassword("AdminStrong#2026");
  const finCred = await hashPassword("FinanceStrong#2026");
  const nowIso = new Date().toISOString();
  for (const [id, name, email, role, cred, mustChange] of [
    ["EMP-1001", "Aarav", "aarav@co.com", "admin", adminCred, false],
    ["EMP-1008", "Kabir", "kabir@co.com", "fin", finCred, true],
  ]) {
    await db.query(
      `INSERT INTO users (id, name, email, department, designation, role, status) VALUES ($1, $2, $3, 'ENG', $4, $4, 'active')`,
      [id, name, email, role]
    );
    await db.query(
      `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, created_by, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'active', $6, 'test', $7)`,
      [id, cred.salt, cred.hash, cred.algo, cred.iterations, mustChange, nowIso]
    );
  }
  return db;
}

test.after(() => {
  fs.rmSync(MUTANT_ROOT, { recursive: true, force: true });
});

test("mutant 1 (flip deny -> grant) is caught by effective permissions check", async () => {
  const { rbac } = await loadMutatedSrc("flip-deny", (file, text) =>
    file === "rbac.js" ? text.replace(`else if (row.effect === "deny") perms.delete(row.permission_id);`, `else if (row.effect === "deny") perms.add(row.permission_id);`) : text
  );
  const db = await seedMutantDb(rbac);
  try {
    await rbac.setPermissionOverrides(db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1008",
      grants: [],
      denies: ["payroll:view"],
    });
    const perms = await rbac.getEffectivePermissions(db, { id: "EMP-1008", role: "fin", status: "active" });
    assert.throws(() => assert.equal(rbac.can(perms, "payroll:view"), false));
  } finally {
    await db.close();
  }
});

test("mutant 2 (skip audit on 403) is caught by audit_log assertion", async () => {
  const { rbac, appMod } = await loadMutatedSrc("skip-audit", (file, text) =>
    file === "audit.js" ? `export async function writeAudit() {}` : text
  );
  const db = await seedMutantDb(rbac);
  const { app } = appMod.createApp({ db, cookieSecure: false });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const login = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "aarav@co.com", password: "AdminStrong#2026" }),
    });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    await fetch(`${base}/api/payroll/run`, { headers: { cookie } });
    const rows = await db.query("SELECT * FROM audit_log WHERE kind = 'signin'");
    assert.throws(() => assert.equal(rows.rows.length, 1));
  } finally {
    await new Promise((r) => server.close(r));
    await db.close();
  }
});

test("mutant 3 (skip lockout after 5 failures) is caught by lockout assertion", async () => {
  const { rbac, appMod } = await loadMutatedSrc("skip-lockout", (file, text) =>
    file === "auth.js" ? text.replace("if (nextCount >= LOCK_AFTER)", "if (false)") : text
  );
  const db = await seedMutantDb(rbac);
  const { app } = appMod.createApp({ db, cookieSecure: false });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    let lastStatus = 0;
    for (let i = 0; i < 5; i += 1) {
      const res = await fetch(`${base}/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "aarav@co.com", password: "WrongPassword#1" }),
      });
      lastStatus = res.status;
    }
    assert.throws(() => assert.equal(lastStatus, 423));
  } finally {
    await new Promise((r) => server.close(r));
    await db.close();
  }
});

test("mutant 4 (allow Admin permission override) is caught by Admin override guard assertion", async () => {
  const { rbac } = await loadMutatedSrc("allow-admin-override", (file, text) =>
    file === "rbac.js" ? text.replace(`if (target.role === "admin")`, `if (false && target.role === "admin")`) : text
  );
  const db = await seedMutantDb(rbac);
  try {
    await db.query(
      `INSERT INTO users (id, name, email, department, designation, role, status) VALUES ('EMP-1002', 'Admin2', 'a2@co.com', 'ENG', 'admin', 'admin', 'active')`
    );
    const res = await rbac.setPermissionOverrides(db, {
      actorId: "EMP-1002",
      targetUserId: "EMP-1001",
      grants: [],
      denies: ["payroll:view"],
    });
    assert.throws(() => assert.equal(res.ok, false));
  } finally {
    await db.close();
  }
});

test("mutant 5 (bypass mustChange on protected route) is caught by mustChange enforcement assertion", async () => {
  const { rbac, appMod } = await loadMutatedSrc("skip-must-change", (file, text) =>
    file === "rbac.js" ? text.replace("if (req.auth.mustChange)", "if (false && req.auth.mustChange)") : text
  );
  const db = await seedMutantDb(rbac);
  const { app } = appMod.createApp({ db, cookieSecure: false });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const login = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "kabir@co.com", password: "FinanceStrong#2026" }),
    });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const res = await fetch(`${base}/api/payroll/run`, { headers: { cookie } });
    assert.throws(() => assert.equal(res.status, 403));
  } finally {
    await new Promise((r) => server.close(r));
    await db.close();
  }
});