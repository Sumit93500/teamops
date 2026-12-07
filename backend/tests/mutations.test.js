import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { createTestDb } from "./helpers/db.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { hashPassword } from "../src/crypto.js";
import { capturedEmails, clearCapturedEmails } from "../src/mailer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(BACKEND_ROOT, "..");
const MUTANT_ROOT = path.join(BACKEND_ROOT, ".mutants");

let mutantSeq = 0;

async function loadMutatedSrc(name, patchFn) {
  mutantSeq += 1;
  const dir = path.join(MUTANT_ROOT, `${name}-${mutantSeq}`);
  const srcDir = path.join(dir, "src");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(srcDir, { recursive: true });
  for (const file of fs.readdirSync(path.join(BACKEND_ROOT, "src"))) {
    let text = fs.readFileSync(path.join(BACKEND_ROOT, "src", file), "utf8");
    text = text.replaceAll("../generated/permissions.json", "../../../generated/permissions.json");
    text = patchFn(file, text);
    fs.writeFileSync(path.join(srcDir, file), text, "utf8");
  }
  const tag = `?m=${Date.now()}-${mutantSeq}`;
  const rbac = await import(pathToFileURL(path.join(srcDir, "rbac.js")).href + tag);
  const auth = await import(pathToFileURL(path.join(srcDir, "auth.js")).href + tag);
  const appMod = await import(pathToFileURL(path.join(srcDir, "app.js")).href + tag);
  const mailer = await import(pathToFileURL(path.join(srcDir, "mailer.js")).href + tag);
  return { rbac, auth, appMod, mailer, dir };
}

async function seedMutantDb(rbac) {
  clearCapturedEmails();
  const db = await createTestDb();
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

function registerProbe(app, { requirePermission }) {
  app.get("/test/payroll-probe", requirePermission("payroll:view"), (_req, res) => {
    res.json({ ok: true, record: { allowed: true } });
  });
}

test.after(() => {
  fs.rmSync(MUTANT_ROOT, { recursive: true, force: true });
});

test("mutant 1 (flip deny -> grant) is caught by effective permissions check", async () => {
  const { rbac } = await loadMutatedSrc("flip-deny", (file, text) =>
    file === "rbac.js"
      ? text.replace(
          `else if (row.effect === "deny") perms.delete(row.permission_id);`,
          `else if (row.effect === "deny") perms.add(row.permission_id);`
        )
      : text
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

test("mutant 2 (skip audit on 403/signin) is caught by audit_log assertion", async () => {
  const { rbac, appMod } = await loadMutatedSrc("skip-audit", (file, text) =>
    file === "audit.js" ? text.replace(/await dbOrTx\.query\([\s\S]*?\);/, "/* mutated: skipped audit */") : text
  );
  const db = await seedMutantDb(rbac);
  const { app } = appMod.createApp({ db, cookieSecure: false, registerRoutes: registerProbe });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const login = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "aarav@co.com", password: "AdminStrong#2026" }),
    });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    await fetch(`${base}/test/payroll-probe`, { headers: { cookie } });
    const rows = await db.query("SELECT * FROM audit_log WHERE kind = 'signin'");
    assert.throws(() => assert.equal(rows.rows.length, 1));
  } finally {
    await new Promise((r) => server.close(r));
    await db.close();
  }
});

test("mutant 3 (skip lockout after 5 failures) is caught by lockout assertion", async () => {
  const { rbac, appMod } = await loadMutatedSrc("skip-lockout", (file, text) =>
    file === "auth.js"
      ? text.replace("lockedNow = Boolean(upd.rows[0]?.locked_until);", "lockedNow = false; await tx.query(`UPDATE credentials SET locked_until = NULL WHERE user_id = $1`, [user.id]);")
      : text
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
  const { app } = appMod.createApp({ db, cookieSecure: false, registerRoutes: registerProbe });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const login = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "kabir@co.com", password: "FinanceStrong#2026" }),
    });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const res = await fetch(`${base}/test/payroll-probe`, { headers: { cookie } });
    assert.throws(() => assert.equal(res.status, 403));
  } finally {
    await new Promise((r) => server.close(r));
    await db.close();
  }
});

test("mutant 6 (non-atomic lockout read-then-write) is caught by parallel failure test", async () => {
  const { rbac, auth } = await loadMutatedSrc("non-atomic-lockout", (file, text) => {
    if (file !== "auth.js") return text;
    return text.replaceAll("failed_count + 1", "1");
  });
  const db = await seedMutantDb(rbac);
  try {
    const results = await Promise.all(
      Array.from({ length: 6 }, () =>
        auth.loginWithPassword(db, { email: "aarav@co.com", password: "WrongPassword#1" })
      )
    );
    assert.throws(() => assert.equal(results[5].httpStatus, 423));
  } finally {
    await db.close();
  }
});

test("mutant 7 (sessions not revoked on password change) is caught by other-session assertion", async () => {
  const { rbac, appMod } = await loadMutatedSrc("sessions-not-revoked", (file, text) =>
    file === "auth.js"
      ? text.replace(
          `UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND id <> $3 AND revoked_at IS NULL RETURNING id`,
          `SELECT id FROM sessions WHERE $1::timestamptz IS NOT NULL AND user_id = $2 AND id <> $3 AND FALSE`
        )
      : text
  );
  const db = await seedMutantDb(rbac);
  const { app } = appMod.createApp({ db, cookieSecure: false });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const l1 = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "aarav@co.com", password: "AdminStrong#2026" }),
    });
    const l2 = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "aarav@co.com", password: "AdminStrong#2026" }),
    });
    const c1 = l1.headers.get("set-cookie").split(";")[0];
    const c2 = l2.headers.get("set-cookie").split(";")[0];
    const ch = await fetch(`${base}/auth/change-password`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: c1 },
      body: JSON.stringify({ currentPassword: "AdminStrong#2026", newPassword: "AdminNewStrong#2026" }),
    });
    assert.equal(ch.status, 200);
    const me2 = await fetch(`${base}/auth/me`, { headers: { cookie: c2 } });
    assert.throws(() => assert.equal(me2.status, 401));
  } finally {
    await new Promise((r) => server.close(r));
    await db.close();
  }
});

test("mutant 8 (rate limit keyed only by IP) is caught by multi-IP same-email check", async () => {
  const { rbac, appMod } = await loadMutatedSrc("ip-only-ratelimit", (file, text) =>
    file === "app.js"
      ? text.replace(
          `const emailCheck = cleanEmail ? emailLimiter.check(\`email:\${cleanEmail}\`) : { allowed: true, shouldAudit: false };`,
          `const emailCheck = { allowed: true, shouldAudit: false };`
        )
      : text
  );
  const db = await seedMutantDb(rbac);
  const { app } = appMod.createApp({
    db,
    cookieSecure: false,
    trustProxy: 1,
    rateLimit: { ipMaxAttempts: 20, emailMaxAttempts: 3, windowMs: 60_000 },
  });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    let fourthStatus = 0;
    for (let i = 1; i <= 4; i += 1) {
      const r = await fetch(`${base}/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": `192.0.2.${i}` },
        body: JSON.stringify({ email: "aarav@co.com", password: "WrongPassword#1" }),
      });
      fourthStatus = r.status;
    }
    assert.throws(() => assert.equal(fourthStatus, 429));
  } finally {
    await new Promise((r) => server.close(r));
    await db.close();
  }
});

test("mutant 9 (skip dummy PBKDF2 verify) is caught by unknown-email verify spy check", async () => {
  const { rbac, auth } = await loadMutatedSrc("skip-dummy-verify", (file, text) =>
    file === "auth.js"
      ? text.replace(`await verifyPasswordFn(pw, DUMMY_CREDENTIAL);`, `/* mutated: skipped dummy verify */`)
      : text
  );
  const db = await seedMutantDb(rbac);
  try {
    let called = 0;
    await auth.loginWithPassword(db, {
      email: "nobody@co.com",
      password: "Password#2026",
      verifyPasswordFn: async () => { called += 1; return false; },
    });
    assert.throws(() => assert.equal(called, 1));
  } finally {
    await db.close();
  }
});

test("mutant 10 (token reusable after redemption) is caught by reuse assertion", async () => {
  const { rbac, auth, mailer: mailerMod } = await loadMutatedSrc("token-reusable", (file, text) =>
    file === "auth.js"
      ? text.replace(`token_hash = NULL,\n           token_expiry = NULL,\n           token_kind = NULL,`, ``)
          .replace(`token_hash = NULL,\r\n           token_expiry = NULL,\r\n           token_kind = NULL,`, ``)
      : text
  );
  const db = await seedMutantDb(rbac);
  try {
    const sink = [];
    const mailer = mailerMod.createMailer(mailerMod.createMemoryTransport(sink));
    await auth.adminResetPassword(db, { actorId: "EMP-1001", targetUserId: "EMP-1008", mailer });
    const captured = sink.at(-1);
    const token = decodeURIComponent(/\?token=([^&\s]+)/.exec(captured.text)[1]);
    const first = await auth.setPasswordWithToken(db, { token, newPassword: "KabirFreshPass#2026" });
    assert.equal(first.ok, true);
    const second = await auth.setPasswordWithToken(db, { token, newPassword: "KabirSecondPass#2026" });
    assert.throws(() => assert.equal(second.ok, false));
  } finally {
    await db.close();
  }
});

test("mutant 11 (expired token accepted) is caught by expiry assertion", async () => {
  const { rbac, auth, mailer: mailerMod } = await loadMutatedSrc("expired-token-accepted", (file, text) =>
    file === "auth.js"
      ? text.replace(`new Date(row.token_expiry).getTime() <= now ||`, `false ||`)
      : text
  );
  const db = await seedMutantDb(rbac);
  try {
    const now = 1_700_000_000_000;
    const sink = [];
    const mailer = mailerMod.createMailer(mailerMod.createMemoryTransport(sink));
    await auth.adminResetPassword(db, { actorId: "EMP-1001", targetUserId: "EMP-1008", now, mailer });
    const captured = sink.at(-1);
    const token = decodeURIComponent(/\?token=([^&\s]+)/.exec(captured.text)[1]);
    const expiredAttempt = await auth.setPasswordWithToken(db, {
      token,
      newPassword: "KabirExpiredPass#2026",
      now: now + 2 * 3600_000,
    });
    assert.throws(() => assert.equal(expiredAttempt.ok, false));
  } finally {
    await db.close();
  }
});