import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDb } from "./helpers/db.js";
import { seedDemo } from "../db/seed-demo.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { hashPassword } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { decideLeave } from "../src/leave.js";
import { decideCorrection } from "../src/corrections.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 4, 0, 0)) {
  // 2026-12-08 09:30 IST (Tuesday)
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  const snapshot = await exportPermissions(tmpOut, REPO_ROOT);
  fs.rmSync(tmpOut, { force: true });
  await syncPermissions(db, snapshot);

  let clock = initialNowMs;
  const { app } = createApp({
    db,
    now: () => clock,
    cookieSecure: false,
    rateLimit: { ipMaxAttempts: 200, emailMaxAttempts: 200, windowMs: 60_000 },
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const close = async () => {
    await new Promise((resolve) => server.close(resolve));
    await db.close();
  };
  return {
    db,
    baseUrl,
    close,
    getNow: () => clock,
    setNow: (ms) => { clock = ms; },
    advanceMs: (ms) => { clock += ms; },
  };
}

async function seedUser(
  db,
  { id, name, email, role, department = "ENG", managerId = null, joiningDate = null, employmentType = "full-time", password = "UserStrongPass#2026" }
) {
  const cred = await hashPassword(password);
  const nowIso = new Date().toISOString();
  await db.query(
    `INSERT INTO users (id, name, email, department, designation, role, status, reporting_manager_id, joining_date, employment_type, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $5, 'active', $6, $7, $8, $9, $9)`,
    [id, name, email, department, role, managerId, joiningDate, employmentType, nowIso]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'active', FALSE, 0, 'test', $6)`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations, nowIso]
  );
}

async function httpJson(url, { method = "GET", body, cookie, headers: extra = {} } = {}) {
  const headers = { "content-type": "application/json", ...extra };
  if (cookie) headers.cookie = cookie;
  const res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  return { status: res.status, json: await res.json(), setCookie: res.headers.get("set-cookie") };
}

async function loginAs(baseUrl, email, password = "UserStrongPass#2026") {
  const res = await httpJson(`${baseUrl}/auth/login`, { method: "POST", body: { email, password } });
  assert.equal(res.status, 200);
  return res.setCookie.split(";")[0];
}

test("leave balances, half-days, holidays/weekends, openings/carry, overlap and insufficient balance", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0)); // 2026-12-08 (Tue)
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "admin@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029" });
    await seedUser(env.db, { id: "EMP-1199", name: "Intern", email: "intern@co.com", role: "emp", joiningDate: "2026-10-01", employmentType: "intern" });

    const adminCookie = await loginAs(env.baseUrl, "admin@co.com");
    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");
    const internCookie = await loginAs(env.baseUrl, "intern@co.com");

    // Add company holiday on 2026-12-16 (Wed), and optional holiday on 2026-12-18 (Fri)
    const addClosed = await httpJson(`${env.baseUrl}/api/leave/holidays`, {
      method: "POST",
      cookie: hrCookie,
      body: { date: "2026-12-16", name: "Company Day", kind: "company" },
    });
    assert.equal(addClosed.status, 200);

    const addOpt = await httpJson(`${env.baseUrl}/api/leave/holidays`, {
      method: "POST",
      cookie: hrCookie,
      body: { date: "2026-12-18", name: "Optional Fest", kind: "optional" },
    });
    assert.equal(addOpt.status, 200);

    // Past holiday cannot be removed (seeded 2026-01-01 HOL-01)
    const pastRm = await httpJson(`${env.baseUrl}/api/leave/holidays/HOL-01`, { method: "DELETE", cookie: hrCookie });
    assert.equal(pastRm.status, 400);

    // Check balance before leave: over1 has casual 12, sick 8
    const bal0 = await httpJson(`${env.baseUrl}/api/leave/balances`, { cookie: arjunCookie });
    assert.equal(bal0.status, 200);
    assert.equal(bal0.json.record.balances.casual.entitled, 12);
    assert.equal(bal0.json.record.balances.casual.balance, 12);

    // HR imports an opening adjustment +2 casual for Arjun -> balance becomes 14
    const openRes = await httpJson(`${env.baseUrl}/api/leave/openings`, {
      method: "POST",
      cookie: hrCookie,
      body: { userId: "EMP-1105", type: "casual", year: 2026, asOf: "2026-01-01", adjust: 2, carriedIn: 0 },
    });
    assert.equal(openRes.status, 200);

    const bal1 = await httpJson(`${env.baseUrl}/api/leave/balances`, { cookie: arjunCookie });
    assert.equal(bal1.json.record.balances.casual.opening, 2);
    assert.equal(bal1.json.record.balances.casual.balance, 14);

    // Apply from Mon 2026-12-14 to Mon 2026-12-21:
    // 14(Mon), 15(Tue), [16 company holiday skipped], 17(Thu), 18(Fri optional -> counted!), [19 Sat, 20 Sun skipped], 21(Mon) = 5 working days
    const lv1 = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "casual", from: "2026-12-14", to: "2026-12-21", reason: "Year-end break" },
    });
    assert.equal(lv1.status, 200);
    assert.equal(lv1.json.record.days, 5);
    assert.equal(lv1.json.record.status, "pending");

    // Overlapping request refused with 409
    const overlap = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "sick", from: "2026-12-17", to: "2026-12-17", reason: "Dental checkup" },
    });
    assert.equal(overlap.status, 409);

    // Pure weekend request refused (0 working days)
    const weekendOnly = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "casual", from: "2026-12-19", to: "2026-12-20", reason: "Weekend" },
    });
    assert.equal(weekendOnly.status, 400);

    // Pending reduces available balance: 14 - 5 = 9
    const balAfterPending = await httpJson(`${env.baseUrl}/api/leave/balances`, { cookie: arjunCookie });
    assert.equal(balAfterPending.json.record.balances.casual.pending, 5);
    assert.equal(balAfterPending.json.record.balances.casual.balance, 9);

    // Approve manager stage then HR stage -> moves from pending (5) to approved (5)
    const mApp = await httpJson(`${env.baseUrl}/api/leave/requests/${lv1.json.record.id}/decide`, {
      method: "POST",
      cookie: snehaCookie,
      body: { decision: "approve", version: lv1.json.record.version },
    });
    assert.equal(mApp.status, 200);
    assert.equal(mApp.json.record.stage, "hr");

    const hApp = await httpJson(`${env.baseUrl}/api/leave/requests/${lv1.json.record.id}/decide`, {
      method: "POST",
      cookie: hrCookie,
      body: { decision: "approve", version: mApp.json.record.version },
    });
    assert.equal(hApp.status, 200);
    assert.equal(hApp.json.record.status, "approved");

    const balAfterApproved = await httpJson(`${env.baseUrl}/api/leave/balances`, { cookie: arjunCookie });
    assert.equal(balAfterApproved.json.record.balances.casual.approved, 5);
    assert.equal(balAfterApproved.json.record.balances.casual.pending, 0);
    assert.equal(balAfterApproved.json.record.balances.casual.balance, 9);

    // Half days on same date (first-half + second-half) allowed; another first-half overlaps
    const h1 = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "casual", from: "2026-12-22", to: "2026-12-22", duration: "first-half", reason: "Morning errand" },
    });
    assert.equal(h1.status, 200);
    assert.equal(h1.json.record.days, 0.5);

    const h2Dup = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "sick", from: "2026-12-22", to: "2026-12-22", duration: "first-half", reason: "Same morning" },
    });
    assert.equal(h2Dup.status, 409);

    const h2 = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "casual", from: "2026-12-22", to: "2026-12-22", duration: "second-half", reason: "Afternoon work" },
    });
    assert.equal(h2.status, 200);
    assert.equal(h2.json.record.days, 0.5);

    // Remaining casual in 2026 = 8. Requesting 3 more leaves 5; then 7 working days in Dec 2026 exceeds 5 -> refused 400
    const take3 = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "casual", from: "2026-12-09", to: "2026-12-11", reason: "Short break" },
    });
    assert.equal(take3.status, 200);
    const tooMuch = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "casual", from: "2026-12-23", to: "2026-12-31", reason: "Long trip" },
    });
    assert.equal(tooMuch.status, 400);
    assert.equal(tooMuch.json.field, "type");

    // Intern joined 2026-10-01 -> sick entitled = 0, casual = 3 (Oct, Nov, Dec)
    const intBal = await httpJson(`${env.baseUrl}/api/leave/balances`, { cookie: internCookie });
    assert.equal(intBal.json.record.band, "intern");
    assert.equal(intBal.json.record.balances.sick.balance, 0);
    assert.equal(intBal.json.record.balances.casual.entitled, 3);
    const intSick = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: internCookie,
      body: { type: "sick", from: "2026-12-09", to: "2026-12-09", reason: "Cold" },
    });
    assert.equal(intSick.status, 400);

    // Policy edit: Admin succeeds, HR denied (403), stale version returns 409
    const pol0 = await httpJson(`${env.baseUrl}/api/leave/policy`, { cookie: adminCookie });
    assert.equal(pol0.status, 200);
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/policy`, {
      method: "PUT",
      cookie: hrCookie,
      body: { band: "under1", type: "casual", changes: { amount: 14 } },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/policy`, {
      method: "PUT",
      cookie: adminCookie,
      body: { band: "under1", type: "casual", changes: { amount: 14 }, version: 999 },
    })).status, 409);
    const polEdit = await httpJson(`${env.baseUrl}/api/leave/policy`, {
      method: "PUT",
      cookie: adminCookie,
      body: { band: "under1", type: "casual", changes: { amount: 14 }, version: pol0.json.record.version },
    });
    assert.equal(polEdit.status, 200);
    assert.equal(polEdit.json.record.bands.under1.casual.amount, 14);
  } finally {
    await env.close();
  }
});

test("leave approvals (no-manager fallback, self/role denials, idempotent double-approve, stale 409, cancel rules)", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0)); // 2026-12-08
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "admin@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1008", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029" });
    await seedUser(env.db, { id: "EMP-1042", name: "Solo", email: "solo@co.com", role: "emp", managerId: null });

    const adminCookie = await loginAs(env.baseUrl, "admin@co.com");
    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const finCookie = await loginAs(env.baseUrl, "fin@co.com");
    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");
    const soloCookie = await loginAs(env.baseUrl, "solo@co.com");

    // Request with no manager -> starts at HR stage directly
    const soloReq = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: soloCookie,
      body: { type: "casual", from: "2026-12-10", to: "2026-12-11", reason: "Personal trip" },
    });
    assert.equal(soloReq.status, 200);
    assert.equal(soloReq.json.record.stage, "hr");

    // Self-approve refused (403)
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/requests/${soloReq.json.record.id}/decide`, {
      method: "POST", cookie: soloCookie, body: { decision: "approve", version: soloReq.json.record.version },
    })).status, 403);

    // Finance (neither manager nor leave:approve) refused (403)
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/requests/${soloReq.json.record.id}/decide`, {
      method: "POST", cookie: finCookie, body: { decision: "approve", version: soloReq.json.record.version },
    })).status, 403);

    // HR approves directly when nobody manages Solo -> approved (version = 2)
    const app1 = await httpJson(`${env.baseUrl}/api/leave/requests/${soloReq.json.record.id}/decide`, {
      method: "POST", cookie: hrCookie, body: { decision: "approve", version: soloReq.json.record.version },
    });
    assert.equal(app1.status, 200);
    assert.equal(app1.json.record.status, "approved");
    assert.equal(app1.json.record.version, 2);

    // Stale version on second approve -> 409
    const stale = await httpJson(`${env.baseUrl}/api/leave/requests/${soloReq.json.record.id}/decide`, {
      method: "POST", cookie: adminCookie, body: { decision: "approve", version: 1 },
    });
    assert.equal(stale.status, 409);

    // Idempotent second approve with current version -> 200 current state, no version bump
    const idem = await httpJson(`${env.baseUrl}/api/leave/requests/${soloReq.json.record.id}/decide`, {
      method: "POST", cookie: hrCookie, body: { decision: "approve", version: app1.json.record.version },
    });
    assert.equal(idem.status, 200);
    assert.equal(idem.json.record.status, "approved");
    assert.equal(idem.json.record.version, 2);

    // Another user cannot cancel Solo's approved leave -> 403
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/requests/${soloReq.json.record.id}/cancel`, {
      method: "POST", cookie: arjunCookie, body: {},
    })).status, 403);

    // Approved leave in the future CAN be cancelled by owner
    const cancelFuture = await httpJson(`${env.baseUrl}/api/leave/requests/${soloReq.json.record.id}/cancel`, {
      method: "POST", cookie: soloCookie, body: {},
    });
    assert.equal(cancelFuture.status, 200);
    assert.equal(cancelFuture.json.record.status, "cancelled");

    // Approved leave starting TODAY (2026-12-08) CANNOT be cancelled after approval
    const todayLv = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: soloCookie,
      body: { type: "casual", from: "2026-12-08", to: "2026-12-08", reason: "Today off" },
    });
    const appToday = await httpJson(`${env.baseUrl}/api/leave/requests/${todayLv.json.record.id}/decide`, {
      method: "POST", cookie: hrCookie, body: { decision: "approve", version: todayLv.json.record.version },
    });
    assert.equal(appToday.status, 200);
    const cancelToday = await httpJson(`${env.baseUrl}/api/leave/requests/${todayLv.json.record.id}/cancel`, {
      method: "POST", cookie: soloCookie, body: {},
    });
    assert.equal(cancelToday.status, 400);

    // Manager-stage refusal for HR when active manager exists, plus reject requires note
    const arjunLv = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { type: "casual", from: "2026-12-15", to: "2026-12-15", reason: "Errand" },
    });
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/requests/${arjunLv.json.record.id}/decide`, {
      method: "POST", cookie: hrCookie, body: { decision: "approve", version: arjunLv.json.record.version },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/requests/${arjunLv.json.record.id}/decide`, {
      method: "POST", cookie: snehaCookie, body: { decision: "reject", note: "", version: arjunLv.json.record.version },
    })).status, 400);
    const rej = await httpJson(`${env.baseUrl}/api/leave/requests/${arjunLv.json.record.id}/decide`, {
      method: "POST", cookie: snehaCookie, body: { decision: "reject", note: "Sprint demo", version: arjunLv.json.record.version },
    });
    assert.equal(rej.status, 200);
    assert.equal(rej.json.record.status, "rejected");
  } finally {
    await env.close();
  }
});

test("attendance corrections: fix in/out/missed-check-out per session, transaction recompute, history preserved, role denials, idempotency", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 30, 0)); // 2026-12-08 10:00 IST (late 30m after 09:30)
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "admin@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1008", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029" });
    await seedUser(env.db, { id: "EMP-1999", name: "IT", email: "it@co.com", role: "it", department: "IT" });

    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const finCookie = await loginAs(env.baseUrl, "fin@co.com");
    const itCookie = await loginAs(env.baseUrl, "it@co.com");
    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // Arjun checks in late at 10:00 IST (s1), leaves out open -> missed check-out
    const punchIn = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-1" },
    });
    assert.equal(punchIn.status, 200);
    assert.equal(punchIn.json.record.day.lateMinutes, 30);

    // Advance office time to 19:00 IST so 18:45 check-out isn't in the future
    env.setNow(Date.UTC(2026, 11, 8, 13, 30, 0));

    // 1. Arjun requests missed-check-out on session 1 -> out = 18:45
    const fixOut = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-08", kind: "missed-check-out", sessionSeq: 1, checkOut: "18:45", reason: "Forgot to tap out" },
    });
    assert.equal(fixOut.status, 200);
    assert.equal(fixOut.json.record.oldIn, "10:00");
    assert.equal(fixOut.json.record.oldOut, null);

    // Duplicate open correction for same session -> 409
    const dupFix = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-08", kind: "missed-check-out", sessionSeq: 1, checkOut: "18:30", reason: "Duplicate" },
    });
    assert.equal(dupFix.status, 409);

    // Self, Finance, IT cannot approve
    assert.equal((await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixOut.json.record.id}/decide`, {
      method: "POST", cookie: arjunCookie, body: { decision: "approve", version: fixOut.json.record.version },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixOut.json.record.id}/decide`, {
      method: "POST", cookie: finCookie, body: { decision: "approve", version: fixOut.json.record.version },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixOut.json.record.id}/decide`, {
      method: "POST", cookie: itCookie, body: { decision: "approve", version: fixOut.json.record.version },
    })).status, 403);

    // HR override without note refused (400); manager approves cleanly
    assert.equal((await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixOut.json.record.id}/decide`, {
      method: "POST", cookie: hrCookie, body: { decision: "approve", version: fixOut.json.record.version },
    })).status, 400);

    const appOut = await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixOut.json.record.id}/decide`, {
      method: "POST",
      cookie: snehaCookie,
      body: { decision: "approve", note: "Confirmed", version: fixOut.json.record.version },
    });
    assert.equal(appOut.status, 200);
    assert.equal(appOut.json.record.status, "approved");
    assert.equal(appOut.json.record.day.lastOut, "18:45");
    assert.equal(appOut.json.record.day.workedMinutes, 525); // 10:00..18:45
    assert.equal(appOut.json.record.day.lateMinutes, 30);
    assert.equal(appOut.json.record.day.earlyMinutes, 0);

    // Stale version -> 409; idempotent re-approve with current version -> 200
    assert.equal((await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixOut.json.record.id}/decide`, {
      method: "POST", cookie: snehaCookie, body: { decision: "approve", version: 1 },
    })).status, 409);
    const idemOut = await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixOut.json.record.id}/decide`, {
      method: "POST", cookie: snehaCookie, body: { decision: "approve", version: appOut.json.record.version },
    });
    assert.equal(idemOut.status, 200);
    assert.equal(idemOut.json.record.version, appOut.json.record.version);

    // 2. Fix in time (late-arrival 10:00 -> 09:25) via HR override with note -> recomputes lateMinutes = 0, workedMinutes = 560, preserves old in "10:00"
    const fixIn = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-08", kind: "late-arrival", sessionSeq: 1, checkIn: "09:25", reason: "Was on gate call" },
    });
    assert.equal(fixIn.status, 200);
    assert.equal(fixIn.json.record.oldIn, "10:00");
    assert.equal(fixIn.json.record.oldOut, "18:45");

    const appIn = await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixIn.json.record.id}/decide`, {
      method: "POST",
      cookie: hrCookie,
      body: { decision: "approve", note: "Verified with security log", version: fixIn.json.record.version },
    });
    assert.equal(appIn.status, 200);
    assert.equal(appIn.json.record.day.firstIn, "09:25");
    assert.equal(appIn.json.record.day.lastOut, "18:45");
    assert.equal(appIn.json.record.day.workedMinutes, 560);
    assert.equal(appIn.json.record.day.lateMinutes, 0);
    assert.equal(appIn.json.record.day.earlyMinutes, 0);
    assert.equal(appIn.json.record.oldIn, "10:00");
    assert.equal(appIn.json.record.history.at(-1).old.in, "10:00");
    assert.equal(appIn.json.record.history.at(-1).next.in, "09:25");

    // 3. Fix out time (wrong-out 18:45 -> 17:30) -> earlyMinutes = 60, workedMinutes = 485
    const fixWrongOut = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-08", kind: "wrong-out", sessionSeq: 1, checkOut: "17:30", reason: "Left early" },
    });
    assert.equal(fixWrongOut.status, 200);
    const appWrongOut = await httpJson(`${env.baseUrl}/api/attendance/corrections/${fixWrongOut.json.record.id}/decide`, {
      method: "POST",
      cookie: snehaCookie,
      body: { decision: "approve", version: fixWrongOut.json.record.version },
    });
    assert.equal(appWrongOut.status, 200);
    assert.equal(appWrongOut.json.record.day.lastOut, "17:30");
    assert.equal(appWrongOut.json.record.day.workedMinutes, 485);
    assert.equal(appWrongOut.json.record.day.earlyMinutes, 60);

    // Audit log recorded day-fix-requested and day-fix-approved
    const audits = (await env.db.query("SELECT kind FROM audit_log WHERE user_id = 'EMP-1105' ORDER BY id")).rows.map((r) => r.kind);
    assert.ok(audits.includes("day-fix-requested"));
    assert.ok(audits.includes("day-fix-approved"));
  } finally {
    await env.close();
  }
});

test("10 parallel approvals of one request decide it once (PGlite + real Postgres via DATABASE_URL)", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1042", name: "Solo", email: "solo@co.com", role: "emp", managerId: null });

    const soloCookie = await loginAs(env.baseUrl, "solo@co.com");

    // 10 parallel approvals on a leave request
    const lv = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      cookie: soloCookie,
      body: { type: "casual", from: "2026-12-10", to: "2026-12-10", reason: "Parallel approve test" },
    });
    assert.equal(lv.status, 200);

    const lvResults = await Promise.all(
      Array.from({ length: 10 }, () =>
        decideLeave(env.db, {
          actorId: "EMP-1003",
          actorPerms: ["leave:approve"],
          requestId: lv.json.record.id,
          decision: "approve",
          expectedVersion: lv.json.record.version,
          now: env.getNow(),
        })
      )
    );
    assert.equal(lvResults.filter((r) => r.ok).length, 1);
    assert.equal(lvResults.filter((r) => !r.ok && r.httpStatus === 409).length, 9);
    const lvAudits = (
      await env.db.query("SELECT id FROM audit_log WHERE user_id = 'EMP-1042' AND kind = 'leave-approved'")
    ).rows;
    assert.equal(lvAudits.length, 1);

    // 10 parallel approvals on an attendance correction
    await env.db.query(
      `INSERT INTO attendance_days (user_id, work_date, first_in, last_out, worked_minutes, late_minutes, early_minutes, created_at, updated_at)
       VALUES ('EMP-1042', '2026-12-07', '10:00', '18:30', 510, 30, 0, NOW(), NOW())`
    );
    const dayRow = (
      await env.db.query("SELECT id FROM attendance_days WHERE user_id = 'EMP-1042' AND work_date = '2026-12-07'")
    ).rows[0];
    await env.db.query(
      `INSERT INTO attendance_sessions (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, in_source, out_source, created_at)
       VALUES ($1, 'EMP-1042', 1, '2026-12-07T04:30:00.000Z', '2026-12-07T13:00:00.000Z', '10:00', '18:30', 'manual', 'manual', NOW())`,
      [dayRow.id]
    );

    const cor = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: soloCookie,
      body: { date: "2026-12-07", kind: "late-arrival", sessionSeq: 1, checkIn: "09:20", reason: "Concurrent decide test" },
    });
    assert.equal(cor.status, 200);

    const corResults = await Promise.all(
      Array.from({ length: 10 }, () =>
        decideCorrection(env.db, {
          actorId: "EMP-1003",
          actorPerms: ["attendance:approve"],
          correctionId: cor.json.record.id,
          decision: "approve",
          expectedVersion: cor.json.record.version,
          now: env.getNow(),
        })
      )
    );
    assert.equal(corResults.filter((r) => r.ok).length, 1);
    assert.equal(corResults.filter((r) => !r.ok && r.httpStatus === 409).length, 9);
    const corAudits = (
      await env.db.query("SELECT id FROM audit_log WHERE user_id = 'EMP-1042' AND kind = 'day-fix-approved'")
    ).rows;
    assert.equal(corAudits.length, 1);
  } finally {
    await env.close();
  }
});