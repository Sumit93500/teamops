import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDb } from "./helpers/db.js";
import { TransactionConflictError, withTxRetry } from "../db/pool.js";
import { seedDemo } from "../db/seed-demo.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { hashPassword } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { deactivateEmployee, deleteEmployee, updateEmployee } from "../src/employees.js";
import { markAnnouncementRead } from "../src/announcements.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0), extraOpts = {}) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s8-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  const snapshot = await exportPermissions(tmpOut, REPO_ROOT);
  fs.rmSync(tmpOut, { force: true });
  await syncPermissions(db, snapshot);

  let clock = initialNowMs;
  const { app } = createApp({
    db,
    now: () => clock,
    cookieSecure: false,
    rateLimit: { ipMaxAttempts: 500, emailMaxAttempts: 500, windowMs: 60_000 },
    encryptionKey: TEST_KEY_HEX,
    ...extraOpts,
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const close = async () => {
    await new Promise((resolve) => server.close(resolve));
    await db.close();
  };
  return { db, baseUrl, close, getNow: () => clock, setNow: (ms) => { clock = ms; } };
}

async function seedUser(
  db,
  {
    id,
    name,
    email,
    role,
    department = "ENG",
    managerId = null,
    joiningDate = "2020-01-01",
    dateOfLeaving = null,
    status = "active",
    password = "UserStrongPass#2026",
  }
) {
  const cred = await hashPassword(password);
  const nowIso = new Date().toISOString();
  await db.query(
    `INSERT INTO users (id, name, email, department, designation, role, status, reporting_manager_id, joining_date, date_of_leaving, employment_type, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9, 'full-time', $10, $10)`,
    [id, name, email, department, role, status, managerId, joiningDate, dateOfLeaving, nowIso]
  );
  await db.query(
    `INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at)
     VALUES ($1, $2, $3, 'full-time', $4, $4)`,
    [id, joiningDate, dateOfLeaving, nowIso]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, FALSE, 0, 'test', $7)`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations, status === "inactive" ? "disabled" : "active", nowIso]
  );
}

async function loginAgent(baseUrl, email, password = "UserStrongPass#2026") {
  let cookies = {};
  const request = async (method, urlPath, body = null) => {
    const headers = {};
    const cookieStr = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join("; ");
    if (cookieStr) headers.cookie = cookieStr;
    if (body !== null) headers["content-type"] = "application/json";
    const res = await fetch(`${baseUrl}${urlPath}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const sc of setCookies) {
      const pair = sc.split(";")[0];
      const eq = pair.indexOf("=");
      if (eq > 0) cookies[pair.slice(0, eq)] = pair.slice(eq + 1);
    }
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  };
  const res = await request("POST", "/auth/login", { email, password });
  assert.equal(res.status, 200, `Login failed for ${email}: ${JSON.stringify(res.data)}`);
  return request;
}

// ---------- Fix 0: withTxRetry + two-Admins mutual race 20x loop ----------

test("Fix 0: withTxRetry retries 40P01/40001 -> 409, and 20x two-Admins mutual race ends with 1 active Admin & no error", async () => {
  // 1. Verify withTxRetry retries transient 40P01/40001 and returns result when recovered.
  let attempts = 0;
  const okVal = await withTxRetry(async () => {
    attempts += 1;
    if (attempts < 3) {
      const e = new Error("deadlock");
      e.code = "40P01";
      throw e;
    }
    return "recovered";
  });
  assert.equal(okVal, "recovered");
  assert.equal(attempts, 3);

  // 2. Verify withTxRetry after 3 retries throws TransactionConflictError (409 "Please try again.").
  let failAttempts = 0;
  await assert.rejects(
    () =>
      withTxRetry(async () => {
        failAttempts += 1;
        const e = new Error("serialization");
        e.code = "40001";
        throw e;
      }),
    (err) => err instanceof TransactionConflictError && err.httpStatus === 409 && err.message === "Please try again."
  );
  assert.equal(failAttempts, 4);

  // 3. Verify HTTP error middleware maps TransactionConflictError to 409 instead of 500.
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0), {
    registerRoutes: (app) => {
      app.get("/_test/tx-conflict", () => {
        throw new TransactionConflictError("Please try again.", "40P01");
      });
    },
  });
  try {
    const res = await fetch(`${env.baseUrl}/_test/tx-conflict`);
    const body = await res.json();
    assert.equal(res.status, 409);
    assert.equal(body.ok, false);
    assert.equal(body.error, "Please try again.");

    // 4. Seed two Admins (A-1 and A-2) and race deactivate + demote + delete 20 times in a loop.
    await seedUser(env.db, { id: "A-1", name: "Admin 1", email: "a1@co.com", role: "admin" });
    await seedUser(env.db, { id: "A-2", name: "Admin 2", email: "a2@co.com", role: "admin" });

    for (let i = 0; i < 20; i += 1) {
      // Restore both Admins to active/admin cleanly before each race iteration.
      await env.db.query("DELETE FROM employment_periods WHERE user_id IN ('A-1', 'A-2')");
      await env.db.query(
        "UPDATE users SET role = 'admin', status = 'active', date_of_leaving = NULL WHERE id IN ('A-1', 'A-2')"
      );
      await env.db.query("UPDATE credentials SET status = 'active' WHERE user_id IN ('A-1', 'A-2')");
      await env.db.query(
        "INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at) VALUES ('A-1', '2020-01-01', NULL, 'full-time', NOW(), NOW()), ('A-2', '2020-01-01', NULL, 'full-time', NOW(), NOW())"
      );

      let op1;
      let op2;
      if (i % 3 === 0) {
        op1 = deactivateEmployee(env.db, { actorId: "A-1", actorRole: "admin", targetId: "A-2", dateOfLeaving: "2026-06-15", now: env.getNow() });
        op2 = deactivateEmployee(env.db, { actorId: "A-2", actorRole: "admin", targetId: "A-1", dateOfLeaving: "2026-06-15", now: env.getNow() });
      } else if (i % 3 === 1) {
        op1 = updateEmployee(env.db, {
          actorId: "A-1",
          actorRole: "admin",
          actorPerms: ["users:edit", "salary:edit"],
          targetId: "A-2",
          changes: { role: "emp" },
          now: env.getNow(),
        });
        op2 = deactivateEmployee(env.db, { actorId: "A-2", actorRole: "admin", targetId: "A-1", dateOfLeaving: "2026-06-15", now: env.getNow() });
      } else {
        op1 = deleteEmployee(env.db, { actorId: "A-1", actorRole: "admin", targetId: "A-2", now: env.getNow() });
        op2 = updateEmployee(env.db, {
          actorId: "A-2",
          actorRole: "admin",
          actorPerms: ["users:edit", "salary:edit"],
          targetId: "A-1",
          changes: { role: "emp" },
          now: env.getNow(),
        });
      }

      const [r1, r2] = await Promise.all([op1, op2]);
      assert.ok(r1 && typeof r1.ok === "boolean", `Run ${i}: op1 must not throw`);
      assert.ok(r2 && typeof r2.ok === "boolean", `Run ${i}: op2 must not throw`);
      assert.equal(Number(r1.ok) + Number(r2.ok), 1, `Run ${i}: exactly one Admin change should succeed`);

      const activeAdmins = (
        await env.db.query("SELECT id FROM users WHERE role = 'admin' AND status = 'active'")
      ).rows;
      assert.equal(activeAdmins.length, 1, `Run ${i}: must leave exactly 1 active Admin`);

      // If delete succeeded for A-2, re-seed A-2 before next iteration.
      if (activeAdmins[0].id === "A-1" && i % 3 === 2 && r1.ok) {
        await seedUser(env.db, { id: "A-2", name: "Admin 2", email: "a2@co.com", role: "admin" });
      }
    }
  } finally {
    await env.close();
  }
});

// ---------- 1. Tasks: scoping per role, reassign, transitions, comments, overdue & stale 409 ----------

test("Tasks: personal privacy, work scoping per role, reassign, transitions, comments, overdue & stale 409", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 10, 9, 0, 0)); // 2026-06-10 IST
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-MGR", name: "Manager", email: "mgr@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-1", name: "Report 1", email: "e1@co.com", role: "emp", managerId: "E-MGR" });
    await seedUser(env.db, { id: "E-2", name: "Report 2", email: "e2@co.com", role: "emp", managerId: "E-MGR" });
    await seedUser(env.db, { id: "E-OTHER", name: "Other", email: "other@co.com", role: "emp" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const mgrReq = await loginAgent(env.baseUrl, "mgr@co.com");
    const e1Req = await loginAgent(env.baseUrl, "e1@co.com");
    const e2Req = await loginAgent(env.baseUrl, "e2@co.com");
    const otherReq = await loginAgent(env.baseUrl, "other@co.com");

    // 1. Personal task is private even against Admin/HR/Manager; audit logs no title words.
    const pt = await e1Req("POST", "/api/tasks", { kind: "personal", title: "Secret bank errand", notes: "PIN 1234", dueDate: "2026-06-12" });
    assert.equal(pt.status, 200);
    const ptId = pt.data.record.id;
    assert.equal((await admReq("GET", `/api/tasks/${ptId}`)).status, 404);
    assert.equal((await hrReq("GET", `/api/tasks/${ptId}`)).status, 404);
    assert.equal((await mgrReq("GET", `/api/tasks/${ptId}`)).status, 404);
    assert.equal((await e1Req("GET", `/api/tasks/${ptId}`)).status, 200);

    const auditPersonal = (await env.db.query("SELECT detail FROM audit_log WHERE kind = 'task-personal' ORDER BY id DESC LIMIT 1")).rows[0];
    assert.equal(auditPersonal.detail.includes("Secret"), false);

    // 2. Peer cannot assign to peer; past due date refused; manager assigns to direct report E-1.
    assert.equal(
      (await e1Req("POST", "/api/tasks", { kind: "work", title: "Peer task", dueDate: "2026-06-15", assigneeId: "E-2" })).status,
      403
    );
    assert.equal(
      (await mgrReq("POST", "/api/tasks", { kind: "work", title: "Past due", dueDate: "2026-06-01", assigneeId: "E-1" })).status,
      400
    );

    const wtRes = await mgrReq("POST", "/api/tasks", {
      kind: "work",
      title: "Ship Q2 report",
      description: "Include charts",
      dueDate: "2026-06-11",
      priority: "high",
      assigneeId: "E-1",
    });
    assert.equal(wtRes.status, 200);
    const wt = wtRes.data.record;
    assert.equal(wt.dueSoon, true);
    assert.equal(wt.overdue, false);

    // Work task cannot be deleted; unrelated E-OTHER gets 404.
    assert.equal((await e1Req("DELETE", `/api/tasks/${wt.id}`)).status, 404);
    assert.equal((await otherReq("GET", `/api/tasks/${wt.id}`)).status, 404);

    // Assignee cannot edit or reassign; assigner cannot change status; assignee moves to in-progress.
    assert.equal((await e1Req("PUT", `/api/tasks/${wt.id}`, { title: "Tamper", version: wt.version })).status, 403);
    assert.equal((await mgrReq("POST", `/api/tasks/${wt.id}/status`, { status: "done", version: wt.version })).status, 403);

    const st1 = await e1Req("POST", `/api/tasks/${wt.id}/status`, { status: "in-progress", version: wt.version });
    assert.equal(st1.status, 200);
    assert.equal(st1.data.record.status, "in-progress");

    // Stale version -> 409.
    assert.equal((await e1Req("POST", `/api/tasks/${wt.id}/status`, { status: "done", version: wt.version })).status, 409);

    // Manager reassigns to E-2 -> resets status to pending.
    const reas = await mgrReq("POST", `/api/tasks/${wt.id}/reassign`, {
      assigneeId: "E-2",
      note: "Handing to E-2",
      version: st1.data.record.version,
    });
    assert.equal(reas.status, 200);
    assert.equal(reas.data.record.assigneeId, "E-2");
    assert.equal(reas.data.record.status, "pending");

    // HR can read via tasks:view-all, but cannot comment (403 because HR is neither assignee, assigner, nor reportTo).
    assert.equal((await hrReq("GET", `/api/tasks/${wt.id}`)).status, 200);
    assert.equal((await hrReq("POST", `/api/tasks/${wt.id}/comments`, { note: "HR note" })).status, 403);

    // Assignee comments and finishes -> assigner reopens with reason.
    const cmt = await e2Req("POST", `/api/tasks/${wt.id}/comments`, { note: "Starting now" });
    assert.equal(cmt.status, 200);
    const doneRes = await e2Req("POST", `/api/tasks/${wt.id}/status`, { status: "done", version: cmt.data.record.version });
    assert.equal(doneRes.status, 200);
    assert.equal((await mgrReq("PUT", `/api/tasks/${wt.id}`, { title: "Locked", version: doneRes.data.record.version })).status, 409);

    const reop = await mgrReq("POST", `/api/tasks/${wt.id}/reopen`, { reason: "Needs appendix", version: doneRes.data.record.version });
    assert.equal(reop.status, 200);
    assert.equal(reop.data.record.status, "pending");

    // Advance clock past dueDate (2026-06-11 -> 2026-06-12) and re-login (session expiry tracks clock).
    env.setNow(Date.UTC(2026, 5, 12, 9, 0, 0));
    const e2AfterReq = await loginAgent(env.baseUrl, "e2@co.com");
    const overdueView = await e2AfterReq("GET", `/api/tasks/${wt.id}`);
    assert.equal(overdueView.status, 200);
    assert.equal(overdueView.data.record.overdue, true);
  } finally {
    await env.close();
  }
});

// ---------- 2. Announcements: audience filtering, draft/publish/expire/end, 10 parallel read receipts ----------

test("Announcements: create/edit/publish/expire/pin, audience filtering, stale 409 & 10 parallel read receipts", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 10, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-ENG", name: "Eng", email: "eng@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "E-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it", department: "ENG" });

    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const engReq = await loginAgent(env.baseUrl, "eng@co.com");
    const finReq = await loginAgent(env.baseUrl, "fin@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");

    // Permission check: non-HR/Admin cannot create announcements (403).
    assert.equal((await engReq("POST", "/api/announcements", { title: "No", body: "Blocked" })).status, 403);
    assert.equal((await itReq("POST", "/api/announcements", { title: "No", body: "Blocked" })).status, 403);

    // Draft -> hidden from live reads until published.
    const draft = await hrReq("POST", "/api/announcements", {
      title: "Draft Policy",
      body: "Coming soon",
      audienceType: "all",
      publish: false,
    });
    assert.equal(draft.status, 200);
    assert.equal((await engReq("GET", `/api/announcements/${draft.data.record.id}`)).status, 404);
    assert.equal((await hrReq("GET", "/api/announcements/all")).data.record.announcements.length, 1);

    const pub = await hrReq("POST", `/api/announcements/${draft.data.record.id}/publish`, { version: draft.data.record.version });
    assert.equal(pub.status, 200);
    assert.equal(pub.data.record.live, true);

    // Department audience ("ENG") & role audience ("it") scoping.
    const engOnly = await hrReq("POST", "/api/announcements", {
      title: "ENG Standup",
      body: "Daily at 10am",
      audienceType: "department",
      audienceValue: "ENG",
      expiresOn: "2026-06-11",
    });
    const itOnly = await hrReq("POST", "/api/announcements", {
      title: "IT Patch Window",
      body: "Weekend maintenance",
      audienceType: "role",
      audienceValue: "it",
      pinned: true,
    });
    assert.equal(engOnly.status, 200);
    assert.equal(itOnly.status, 200);

    // E-ENG sees all-audience + ENG only (2); E-FIN sees all-audience only (1); E-IT sees all + ENG + role:it (3), pinned first!
    assert.equal((await engReq("GET", "/api/announcements")).data.record.announcements.length, 2);
    assert.equal((await finReq("GET", "/api/announcements")).data.record.announcements.length, 1);
    assert.equal((await finReq("GET", `/api/announcements/${engOnly.data.record.id}`)).status, 404);
    const itList = (await itReq("GET", "/api/announcements")).data.record.announcements;
    assert.equal(itList.length, 3);
    assert.equal(itList[0].id, itOnly.data.record.id); // pinned first

    // Stale version on edit/pin -> 409.
    assert.equal((await hrReq("PUT", `/api/announcements/${engOnly.data.record.id}`, { title: "Stale", version: 99 })).status, 409);

    // 10 parallel read receipts for E-ENG on draft (now published) -> all succeed, strictly 1 DB row!
    const parReads = await Promise.all(
      Array.from({ length: 10 }, () =>
        markAnnouncementRead(env.db, {
          viewerUser: { id: "E-ENG", department: "ENG", role: "emp" },
          announcementId: draft.data.record.id,
          now: env.getNow(),
        })
      )
    );
    assert.equal(parReads.every((r) => r.ok && r.record.read === true), true);
    const receiptRows = (
      await env.db.query("SELECT * FROM announcement_reads WHERE announcement_id = $1 AND user_id = 'E-ENG'", [
        draft.data.record.id,
      ])
    ).rows;
    assert.equal(receiptRows.length, 1);

    // Expire engOnly by advancing date past 2026-06-11 and re-login (sessions expire after 24h) -> hidden from live reads.
    env.setNow(Date.UTC(2026, 5, 13, 9, 0, 0));
    const engAfterReq = await loginAgent(env.baseUrl, "eng@co.com");
    const hrAfterReq = await loginAgent(env.baseUrl, "hr@co.com");
    assert.equal((await engAfterReq("GET", `/api/announcements/${engOnly.data.record.id}`)).status, 404);

    // End itOnly -> ended, unpinned, cannot edit afterwards (409).
    const ended = await hrAfterReq("POST", `/api/announcements/${itOnly.data.record.id}/end`, { version: itOnly.data.record.version });
    assert.equal(ended.status, 200);
    assert.equal(ended.data.record.state, "ended");
    assert.equal(ended.data.record.pinned, false);
    assert.equal(
      (await hrAfterReq("PUT", `/api/announcements/${itOnly.data.record.id}`, { title: "Reedit", version: ended.data.record.version })).status,
      409
    );
  } finally {
    await env.close();
  }
});

// ---------- 3. Requests inbox across all 6 types: manager, HR fallback, Finance, Admin scoping & counts ----------

test("Inbox: role/manager/fallback scoping & exact module count parity across all 6 request types", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0)); // 2026-12-08 15:00 IST
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "E-MGR", name: "Manager", email: "mgr@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "E-REP", name: "Managed Emp", email: "rep@co.com", role: "emp", department: "ENG", managerId: "E-MGR" });
    await seedUser(env.db, { id: "E-NOMGR", name: "No-Manager Emp", email: "nomgr@co.com", role: "emp", department: "ENG", managerId: null });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const finReq = await loginAgent(env.baseUrl, "fin@co.com");
    const mgrReq = await loginAgent(env.baseUrl, "mgr@co.com");
    const repReq = await loginAgent(env.baseUrl, "rep@co.com");
    const nomgrReq = await loginAgent(env.baseUrl, "nomgr@co.com");

    // Make E-REP & E-NOMGR home-eligible and seed 1 session each for corrections.
    await hrReq("PUT", "/api/places/users/E-REP/home-eligible", { homeEligible: true });
    await hrReq("PUT", "/api/places/users/E-NOMGR/home-eligible", { homeEligible: true });

    // Create all 6 request types for E-REP (with active manager E-MGR):
    // 1) Leave
    assert.equal((await repReq("POST", "/api/leave/requests", { type: "unpaid", from: "2026-12-10", to: "2026-12-10", reason: "Family event", acceptLossOfPay: true })).status, 200);
    // 2) Attendance correction (missed-both yesterday 2026-12-07)
    assert.equal((await repReq("POST", "/api/attendance/corrections", { date: "2026-12-07", kind: "missed-both", checkIn: "09:30", checkOut: "18:30", reason: "Forgot phone" })).status, 200);
    // 3) Expense claim (Manager stage)
    assert.equal((await repReq("POST", "/api/expenses", { lines: [{ category: "travel", description: "Cab", date: "2026-12-07", amountPaise: 45000 }], reason: "Client visit" })).status, 200);
    // 4) Asset request (Manager stage)
    assert.equal((await repReq("POST", "/api/assets/requests", { assetType: "laptop", reason: "Screen flicker" })).status, 200);
    // 5) Temporary home (CI3: self-set with WFH switch, immediately approved -> NEVER creates pending inbox item)
    await hrReq("PUT", "/api/places/users/E-REP/home-eligible", { homeEligible: true });
    const tempHomeRes = await repReq("POST", "/api/places/temporary-home", {
      name: "Client Office",
      from: "2026-12-09",
      to: "2026-12-12",
      reason: "Onsite sprint",
    });
    assert.equal(tempHomeRes.status, 200);
    assert.equal(tempHomeRes.data.record.state, "approved");
    // 6) Home capture -> HR confirms -> place change request (waiting-manager stage)
    assert.equal((await repReq("POST", "/api/attendance/check-in", { placeRef: "home", lat: 12.9716, lng: 77.5946, accuracyM: 20, deviceToken: "dev-rep" })).status, 200);
    env.setNow(env.getNow() + 120_000);
    assert.equal((await repReq("POST", "/api/attendance/check-out", { lat: 12.9716, lng: 77.5946, accuracyM: 20, deviceToken: "dev-rep" })).status, 200);
    const reviewList = await hrReq("GET", "/api/places/review");
    const repHome = reviewList.data.record.places.find((p) => p.userId === "E-REP" && p.type === "home");
    assert.ok(repHome);
    assert.equal((await hrReq("POST", `/api/places/${repHome.id}/review`, { decision: "confirm", note: "Confirmed", version: repHome.version })).status, 200);
    assert.equal((await repReq("POST", `/api/places/${repHome.id}/change-requests`, { reason: "Moved apartment" })).status, 200);

    // Also create E-NOMGR requests (no manager -> skips/falls back to HR/Finance/Admin):
    assert.equal((await nomgrReq("POST", "/api/leave/requests", { type: "unpaid", from: "2026-12-14", to: "2026-12-14", reason: "Personal", acceptLossOfPay: true })).status, 200);
    assert.equal((await nomgrReq("POST", "/api/expenses", { lines: [{ category: "meals", description: "Team lunch", date: "2026-12-07", amountPaise: 80000 }], reason: "Workshop" })).status, 200);
    assert.equal((await nomgrReq("POST", "/api/assets/requests", { assetType: "monitor", reason: "New desk" })).status, 200);
    assert.equal((await nomgrReq("POST", "/api/attendance/check-in", { placeRef: "home", lat: 12.98, lng: 77.6, accuracyM: 20, deviceToken: "dev-nomgr" })).status, 200);

    // E-MGR also submits their own leave request (must NEVER appear in E-MGR's toDecide, only in E-MGR's myOpen!).
    assert.equal((await mgrReq("POST", "/api/leave/requests", { type: "unpaid", from: "2026-12-22", to: "2026-12-22", reason: "Year end break", acceptLossOfPay: true })).status, 200);

    // Check E-MGR's inbox: 5 pending items to decide (leave, correction, expense, asset, place-change; CI3 temp home needs no approval!), 1 own open!
    const mgrInbox = await mgrReq("GET", "/api/inbox");
    assert.equal(mgrInbox.status, 200);
    assert.equal(mgrInbox.data.record.counts.toDecide.total, 5);
    assert.deepEqual(mgrInbox.data.record.counts.toDecide.byType, {
      leave: 1,
      correction: 1,
      expense: 1,
      asset: 1,
      place: 0,
      "place-change": 1,
      it: 0,
      unlock: 0,
      travel: 0,
      advance: 0,
      "petty-voucher": 0,
      "petty-topup": 0,
    });
    assert.equal(mgrInbox.data.record.counts.myOpen.total, 1);
    assert.equal(mgrInbox.data.record.counts.myOpen.byType.leave, 1);
    assert.equal(mgrInbox.data.record.toDecide.some((x) => x.userId === "E-MGR"), false);
    assert.equal(mgrInbox.data.record.toDecide.some((x) => x.userId === "E-NOMGR"), false);

    // Check E-REP's inbox: 0 to decide, 5 own open!
    const repInbox = await repReq("GET", "/api/inbox");
    assert.equal(repInbox.status, 200);
    assert.equal(repInbox.data.record.counts.toDecide.total, 0);
    assert.equal(repInbox.data.record.counts.myOpen.total, 5);

    // Check E-HR's inbox:
    // - E-NOMGR's leave (stage hr) + E-MGR's leave (stage hr, E-MGR has no manager) = 2 leaves
    // - E-NOMGR's home capture waiting-review = 1 place
    // Must NOT see E-NOMGR's expense (Finance) or asset (Admin) or E-REP's manager-stage items!
    const hrInbox = await hrReq("GET", "/api/inbox");
    assert.equal(hrInbox.status, 200);
    assert.equal(hrInbox.data.record.counts.toDecide.byType.leave, 2);
    assert.equal(hrInbox.data.record.counts.toDecide.byType.place, 1);
    assert.equal(hrInbox.data.record.counts.toDecide.byType.expense, 0);
    assert.equal(hrInbox.data.record.counts.toDecide.byType.asset, 0);

    // Check HR inbox count parity against module endpoints (GET /api/leave/requests, GET /api/places/review):
    const hrLeaves = (await hrReq("GET", "/api/leave/requests")).data.record.requests.filter(
      (r) => r.status === "pending" && r.stage === "hr" && r.userId !== "E-HR"
    );
    assert.equal(hrInbox.data.record.counts.toDecide.byType.leave, hrLeaves.length);

    // Check E-FIN's inbox: sees E-NOMGR's fallback expense (finance stage), not manager-stage E-REP expense!
    const finInbox = await finReq("GET", "/api/inbox");
    assert.equal(finInbox.data.record.counts.toDecide.total, 1);
    assert.equal(finInbox.data.record.counts.toDecide.byType.expense, 1);

    // Check E-ADM's inbox: sees E-NOMGR's admin-stage asset request (+ HR-level fallbacks).
    const admInbox = await admReq("GET", "/api/inbox");
    assert.equal(admInbox.data.record.counts.toDecide.byType.asset, 1);

    // Pagination & filter check on E-MGR's inbox:
    const page1 = await mgrReq("GET", "/api/inbox?scope=decide&limit=2&offset=0");
    const page2 = await mgrReq("GET", "/api/inbox?scope=decide&limit=2&offset=2");
    assert.equal(page1.data.record.items.length, 2);
    assert.equal(page2.data.record.items.length, 2);
    assert.equal(page1.data.record.pagination.total, 5);
    assert.notEqual(page1.data.record.items[0].id, page2.data.record.items[0].id);
  } finally {
    await env.close();
  }
});