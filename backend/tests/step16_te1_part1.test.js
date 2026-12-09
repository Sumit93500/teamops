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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 10, 5, 0, 0)) {
  // 2026-12-10 10:30 IST (Thursday)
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
    rateLimit: { ipMaxAttempts: 500, emailMaxAttempts: 500, windowMs: 60_000 },
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return {
    db,
    baseUrl,
    getNow: () => clock,
    setNow: (ms) => {
      clock = ms;
    },
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await db.close();
    },
  };
}

async function seedUser(
  db,
  { id, name, email, role, department = "ENG", managerId = null, joiningDate = null, leavingDate = null, password = "UserStrongPass#2026" }
) {
  const cred = await hashPassword(password);
  const nowIso = new Date().toISOString();
  await db.query(
    `INSERT INTO users (id, name, email, department, designation, role, status, reporting_manager_id, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $5, 'active', $6, $7, $7)`,
    [id, name, email, department, role, managerId, nowIso]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'active', FALSE, 0, 'test', $6)`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations, nowIso]
  );
  if (joiningDate || leavingDate) {
    await db.query(
      `INSERT INTO employment_periods (user_id, joined_on, left_on, created_at, created_by)
       VALUES ($1, $2, $3, $4, NULL)`,
      [id, joiningDate ?? "2026-01-01", leavingDate, nowIso]
    );
  }
}

async function httpJson(url, { method = "GET", body, cookie } = {}) {
  const headers = { "content-type": "application/json" };
  if (cookie) headers.cookie = cookie;
  const res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  return { status: res.status, json: await res.json(), setCookie: res.headers.get("set-cookie") };
}

async function loginAs(baseUrl, email, password = "UserStrongPass#2026") {
  const res = await httpJson(`${baseUrl}/auth/login`, { method: "POST", body: { email, password } });
  assert.equal(res.status, 200);
  return res.setCookie.split(";")[0];
}

const VALID_RECEIPT = {
  name: "fuel-bill.pdf",
  mime: "application/pdf",
  size: 4096,
  sha256: "a".repeat(64),
};

test("step 16: expense settings store only changed fields, merge defaults, stale 409, role denials", async () => {
  const env = await setupEnv();
  try {
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-EMP", name: "Emp", email: "emp@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "EMP-IT", name: "IT", email: "it@co.com", role: "it", department: "IT" });

    const finC = await loginAs(env.baseUrl, "fin@co.com");
    const hrC = await loginAs(env.baseUrl, "hr@co.com");
    const empC = await loginAs(env.baseUrl, "emp@co.com");
    const itC = await loginAs(env.baseUrl, "it@co.com");

    // 1. Fresh DB returns code defaults and empty storedChanges
    const get1 = await httpJson(`${env.baseUrl}/api/expense-settings`, { cookie: empC });
    assert.equal(get1.status, 200);
    assert.equal(get1.json.record.financeLimitPaise, 2_500_000);
    assert.equal(get1.json.record.mileageRatePaise.car, 1200);
    assert.equal(get1.json.record.fuelCapPaise, 500_000);
    assert.deepEqual(get1.json.record.storedChanges, {});

    // 2. Role denials on PUT (only admin and fin hold travel:settings)
    for (const c of [hrC, empC, itC]) {
      const denied = await httpJson(`${env.baseUrl}/api/expense-settings`, {
        method: "PUT",
        cookie: c,
        body: { fuelCapPaise: 400_000, version: 1 },
      });
      assert.equal(denied.status, 403);
    }

    // 3. Finance changes two values -> Postgres stores ONLY those changed fields
    const put1 = await httpJson(`${env.baseUrl}/api/expense-settings`, {
      method: "PUT",
      cookie: finC,
      body: {
        mileageRatePaise: { car: 1500, bike: 500 },
        fuelCapPaise: 600_000,
        overEstimatePct: 10, // same as default -> NOT stored
        version: 1,
      },
    });
    assert.equal(put1.status, 200);
    assert.equal(put1.json.record.mileageRatePaise.car, 1500);
    assert.equal(put1.json.record.fuelCapPaise, 600_000);
    assert.equal(put1.json.record.version, 2);

    const dbRow = (await env.db.query(`SELECT changes, version FROM expense_settings WHERE id = 1`)).rows[0];
    assert.deepEqual(dbRow.changes, {
      fuelCapPaise: 600_000,
      mileageRatePaise: { car: 1500 },
    });

    // 4. Stale version -> 409
    const stale = await httpJson(`${env.baseUrl}/api/expense-settings`, {
      method: "PUT",
      cookie: finC,
      body: { fuelCapPaise: 700_000, version: 1 },
    });
    assert.equal(stale.status, 409);

    // 5. Audit row recorded
    const aud = (
      await env.db.query(`SELECT kind, meta FROM audit_log WHERE kind = 'travel-policy-changed'`)
    ).rows;
    assert.equal(aud.length, 1);
  } finally {
    await env.close();
  }
});

test("step 16: trips approval chain (skip-level, delegate, HR fallback, Finance stage, never self), paise totals, derived status & flags, inbox", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 10, 5, 0, 0)); // 2026-12-10
  try {
    await seedUser(env.db, { id: "EMP-ADMIN", name: "Admin", email: "admin@co.com", role: "admin", department: "OPS" });
    await seedUser(env.db, { id: "EMP-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-SKIP", name: "SkipMgr", email: "skip@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "EMP-MGR", name: "DirectMgr", email: "mgr@co.com", role: "emp", department: "ENG", managerId: "EMP-SKIP" });
    await seedUser(env.db, { id: "EMP-DEL", name: "Delegate", email: "del@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "EMP-TRAV", name: "Traveller", email: "trav@co.com", role: "emp", department: "ENG", managerId: "EMP-MGR" });
    await seedUser(env.db, { id: "EMP-ORPHAN", name: "NoMgr", email: "nomgr@co.com", role: "emp", department: "ENG", managerId: null });
    await seedUser(env.db, { id: "EMP-OTHER", name: "Outsider", email: "other@co.com", role: "emp", department: "SALES" });

    const adminC = await loginAs(env.baseUrl, "admin@co.com");
    const hrC = await loginAs(env.baseUrl, "hr@co.com");
    const finC = await loginAs(env.baseUrl, "fin@co.com");
    const skipC = await loginAs(env.baseUrl, "skip@co.com");
    const mgrC = await loginAs(env.baseUrl, "mgr@co.com");
    const delC = await loginAs(env.baseUrl, "del@co.com");
    const travC = await loginAs(env.baseUrl, "trav@co.com");
    const orphanC = await loginAs(env.baseUrl, "nomgr@co.com");
    const otherC = await loginAs(env.baseUrl, "other@co.com");

    // Disable EMP-MGR's people-manager flag so resolver skips to EMP-SKIP
    const mf = await httpJson(`${env.baseUrl}/api/employees/EMP-MGR/manager-flag`, {
      method: "PUT",
      cookie: hrC,
      body: { value: false, version: 0 },
    });
    assert.equal(mf.status, 200);

    // A) Request trip with non-round paise + over Tier C caps (daily 70_000, hotel 250_000) + advancePaise -> Finance stage
    const reqTrip = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: travC,
      body: {
        purpose: "Client audit in Surat (over hotel cap)",
        from: "Bengaluru",
        to: "Nagpur", // Tier B (daily 100_000, hotel 400_000) -> 2 days => max allowance 200_000, 1 night hotel 400_000
        start: "2026-12-10",
        end: "2026-12-11",
        mode: "flight",
        lines: {
          travelPaise: 100_033,
          stayPaise: 450_067, // exceeds Tier B hotel cap (400_000) -> abovePolicy true!
          allowancePaise: 150_000,
          otherPaise: 50_000,
        },
        advancePaise: 300_000,
      },
    });
    assert.equal(reqTrip.status, 201);
    const t1 = reqTrip.json.record;
    assert.equal(t1.estimatePaise, 100_033 + 450_067 + 150_000 + 50_000);
    assert.equal(t1.estimatePaise, 750_100);
    assert.equal(t1.storedStatus, "waiting-manager");
    assert.equal(t1.abovePolicy, true);
    assert.equal(t1.policyFlags.some((f) => f.line === "stay"), true);
    assert.equal(t1.overBudget, false);
    assert.equal(t1.overEstimate, false);

    // Check DB table does NOT have derived columns status='in-trip', above_policy, over_estimate, etc.
    const rawCols = (await env.db.query(`SELECT * FROM trips WHERE id = $1`, [t1.id])).rows[0];
    assert.equal(rawCols.status, "waiting-manager");
    assert.equal(Object.hasOwn(rawCols, "above_policy"), false);
    assert.equal(Object.hasOwn(rawCols, "over_estimate"), false);

    // Outsider cannot read trip -> 404
    const outsiderRead = await httpJson(`${env.baseUrl}/api/trips/${t1.id}`, { cookie: otherC });
    assert.equal(outsiderRead.status, 404);

    // Inbox for skip manager shows t1; direct unflagged manager does NOT have t1 in toDecide
    const inboxSkip = await httpJson(`${env.baseUrl}/api/inbox?scope=decide`, { cookie: skipC });
    assert.equal(inboxSkip.status, 200);
    assert.equal(inboxSkip.json.record.counts.toDecide.byType.travel, 1);
    assert.equal(inboxSkip.json.record.toDecide.some((i) => i.id === t1.id), true);

    const inboxMgr = await httpJson(`${env.baseUrl}/api/inbox?scope=decide`, { cookie: mgrC });
    assert.equal(inboxMgr.json.record.toDecide.some((i) => i.id === t1.id), false);

    // Direct unflagged manager cannot approve; HR/traveller self cannot approve
    const denyMgr = await httpJson(`${env.baseUrl}/api/trips/${t1.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: t1.version },
    });
    assert.equal(denyMgr.status, 403);

    const denySelf = await httpJson(`${env.baseUrl}/api/trips/${t1.id}/decide`, {
      method: "POST",
      cookie: travC,
      body: { decision: "approve", version: t1.version },
    });
    assert.equal(denySelf.status, 403);

    // Stale version -> 409
    const staleTrip = await httpJson(`${env.baseUrl}/api/trips/${t1.id}/decide`, {
      method: "POST",
      cookie: skipC,
      body: { decision: "approve", version: 99 },
    });
    assert.equal(staleTrip.status, 409);

    // Skip-level manager approves -> moves to waiting-finance
    const appMgr = await httpJson(`${env.baseUrl}/api/trips/${t1.id}/decide`, {
      method: "POST",
      cookie: skipC,
      body: { decision: "approve", note: "Approved skip-level", version: t1.version },
    });
    assert.equal(appMgr.status, 200);
    assert.equal(appMgr.json.record.storedStatus, "waiting-finance");

    // Non-Finance (HR or manager rejecting Finance stage) cannot decide waiting-finance; Inbox shows t1 for Finance
    const denyStage2Hr = await httpJson(`${env.baseUrl}/api/trips/${t1.id}/decide`, {
      method: "POST",
      cookie: hrC,
      body: { decision: "approve", version: appMgr.json.record.version },
    });
    assert.equal(denyStage2Hr.status, 403);

    const denyStage2MgrReject = await httpJson(`${env.baseUrl}/api/trips/${t1.id}/decide`, {
      method: "POST",
      cookie: skipC,
      body: { decision: "reject", note: "Try reject fin stage", version: appMgr.json.record.version },
    });
    assert.equal(denyStage2MgrReject.status, 403);

    const inboxFin = await httpJson(`${env.baseUrl}/api/inbox?scope=decide`, { cookie: finC });
    assert.equal(inboxFin.json.record.toDecide.some((i) => i.id === t1.id), true);

    // Finance approves -> status approved, derived "in-trip" (since 2026-12-10 in 12-10..12-11), and linked trip advance created!
    const appFin = await httpJson(`${env.baseUrl}/api/trips/${t1.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", note: "Budget ok", version: appMgr.json.record.version },
    });
    assert.equal(appFin.status, 200);
    assert.equal(appFin.json.record.storedStatus, "approved");
    assert.equal(appFin.json.record.status, "in-trip");
    assert.ok(appFin.json.record.advanceId);
    const linkedAdv = await httpJson(`${env.baseUrl}/api/advances/${appFin.json.record.advanceId}`, { cookie: finC });
    assert.equal(linkedAdv.status, 200);
    assert.equal(linkedAdv.json.record.amountPaise, 300_000);
    assert.equal(linkedAdv.json.record.viaTrip, true);
    assert.equal(linkedAdv.json.record.status, "approved");

    // B) Delegation: EMP-DEL needs people-manager flag, and EMP-SKIP on approved leave so delegation activates
    const mfDel = await httpJson(`${env.baseUrl}/api/employees/EMP-DEL/manager-flag`, {
      method: "PUT",
      cookie: hrC,
      body: { value: true, version: 0 },
    });
    assert.equal(mfDel.status, 200);
    await env.db.query(
      `INSERT INTO leave_requests (id, user_id, leave_type, from_date, to_date, days, status, stage, applied_on, reason, version)
       VALUES ('LR-AWAY-1', 'EMP-SKIP', 'casual', '2026-12-10', '2026-12-12', 3, 'approved', 'done', '2026-12-09', 'Away', 1)`
    );
    const delRes = await httpJson(`${env.baseUrl}/api/delegations`, {
      method: "POST",
      cookie: skipC,
      body: { toId: "EMP-DEL", from: "2026-12-10", to: "2026-12-15", kinds: ["travel"], note: "Cover travel" },
    });
    assert.equal(delRes.status, 201);

    const reqTripDel = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: travC,
      body: {
        purpose: "Delegate test",
        from: "Bengaluru",
        to: "Mumbai",
        start: "2026-12-20",
        end: "2026-12-21",
        mode: "train",
        lines: { travelPaise: 50_000, stayPaise: 100_000, allowancePaise: 50_000, otherPaise: 0 },
        advancePaise: 0,
      },
    });
    assert.equal(reqTripDel.status, 201);
    const t2 = reqTripDel.json.record;
    assert.equal(t2.abovePolicy, false);

    const appDel = await httpJson(`${env.baseUrl}/api/trips/${t2.id}/decide`, {
      method: "POST",
      cookie: delC,
      body: { decision: "approve", version: t2.version },
    });
    assert.equal(appDel.status, 200);
    assert.equal(appDel.json.record.storedStatus, "approved");

    // C) HR fallback for orphan user (no manager) + Admin self-approval refused
    const reqOrphan = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: orphanC,
      body: {
        purpose: "Orphan trip",
        from: "Delhi",
        to: "Pune",
        start: "2026-12-22",
        end: "2026-12-23",
        mode: "train",
        lines: { travelPaise: 40_000, stayPaise: 0, allowancePaise: 0, otherPaise: 0 },
        advancePaise: 0,
      },
    });
    assert.equal(reqOrphan.status, 201);

    const appHrFallback = await httpJson(`${env.baseUrl}/api/trips/${reqOrphan.json.record.id}/decide`, {
      method: "POST",
      cookie: hrC,
      body: { decision: "approve", version: reqOrphan.json.record.version },
    });
    assert.equal(appHrFallback.status, 200);
    assert.equal(appHrFallback.json.record.storedStatus, "approved");

    // Admin self-approval refused
    const reqAdmin = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: adminC,
      body: {
        purpose: "Admin own trip",
        from: "Delhi",
        to: "Mumbai",
        start: "2026-12-24",
        end: "2026-12-25",
        mode: "flight",
        lines: { travelPaise: 50_000, stayPaise: 0, allowancePaise: 0, otherPaise: 0 },
      },
    });
    assert.equal(reqAdmin.status, 201);
    const adminSelfDecide = await httpJson(`${env.baseUrl}/api/trips/${reqAdmin.json.record.id}/decide`, {
      method: "POST",
      cookie: adminC,
      body: { decision: "approve", version: reqAdmin.json.record.version },
    });
    assert.equal(adminSelfDecide.status, 403);
  } finally {
    await env.close();
  }
});

test("step 16: advances parallel pay (10x -> 1 payout), parallel recovery cap (10x -> 1), settlement/old-balance derived, claim-links write-once, over-estimate", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 10, 5, 0, 0)); // 2026-12-10
  try {
    await seedUser(env.db, { id: "EMP-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-MGR", name: "Mgr", email: "mgr@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "EMP-IT", name: "IT", email: "it@co.com", role: "it", department: "IT" });
    await seedUser(env.db, { id: "EMP-E1", name: "Emp1", email: "e1@co.com", role: "emp", department: "ENG", managerId: "EMP-MGR" });
    await seedUser(env.db, { id: "EMP-OTHER", name: "Other", email: "other@co.com", role: "emp", department: "SALES" });

    const finC = await loginAs(env.baseUrl, "fin@co.com");
    const mgrC = await loginAs(env.baseUrl, "mgr@co.com");
    const e1C = await loginAs(env.baseUrl, "e1@co.com");
    const hrC = await loginAs(env.baseUrl, "hr@co.com");
    const itC = await loginAs(env.baseUrl, "it@co.com");
    const otherC = await loginAs(env.baseUrl, "other@co.com");

    // 1. Standalone advance -> manager approve -> Finance approve -> check inbox shows advance
    const advReq = await httpJson(`${env.baseUrl}/api/advances`, {
      method: "POST",
      cookie: e1C,
      body: { amountPaise: 10_000, reason: "Field travel advance" },
    });
    assert.equal(advReq.status, 201);
    const a1 = advReq.json.record;
    assert.equal(a1.status, "waiting-manager");

    const inboxMgr = await httpJson(`${env.baseUrl}/api/inbox?scope=decide`, { cookie: mgrC });
    assert.equal(inboxMgr.json.record.counts.toDecide.byType.advance, 1);

    const aMgr = await httpJson(`${env.baseUrl}/api/advances/${a1.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: a1.version },
    });
    assert.equal(aMgr.status, 200);
    assert.equal(aMgr.json.record.status, "waiting-finance");

    const aFin = await httpJson(`${env.baseUrl}/api/advances/${a1.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", version: aMgr.json.record.version },
    });
    assert.equal(aFin.status, 200);
    assert.equal(aFin.json.record.status, "approved");

    // Stale version on pay -> 409; non-Finance roles -> 403 on pay/recover/old
    for (const c of [e1C, hrC, itC]) {
      const pDeny = await httpJson(`${env.baseUrl}/api/advances/${a1.id}/pay`, {
        method: "POST",
        cookie: c,
        body: { mode: "cash", version: aFin.json.record.version },
      });
      assert.equal(pDeny.status, 403);
      const rDeny = await httpJson(`${env.baseUrl}/api/advances/${a1.id}/recover`, {
        method: "POST",
        cookie: c,
        body: { amountPaise: 1000, mode: "cash" },
      });
      assert.equal(rDeny.status, 403);
      const oDeny = await httpJson(`${env.baseUrl}/api/advances/old`, { cookie: c });
      assert.equal(oDeny.status, 403);
    }

    const stalePay = await httpJson(`${env.baseUrl}/api/advances/${a1.id}/pay`, {
      method: "POST",
      cookie: finC,
      body: { mode: "bank", reference: "UTR123", version: 99 },
    });
    assert.equal(stalePay.status, 409);

    // 2. 10 parallel pay calls with the approved version -> strictly 1 pays out (200), 9 get 409, only 1 advance-paid audit row;
    // repeating pay with the paid version is idempotent (200)
    const payResults = await Promise.all(
      Array.from({ length: 10 }, () =>
        httpJson(`${env.baseUrl}/api/advances/${a1.id}/pay`, {
          method: "POST",
          cookie: finC,
          body: { mode: "bank", reference: "UTR-9901", version: aFin.json.record.version },
        })
      )
    );
    const payOk = payResults.filter((r) => r.status === 200);
    const payStale = payResults.filter((r) => r.status === 409);
    assert.equal(payOk.length, 1);
    assert.equal(payStale.length, 9);
    assert.equal(payOk[0].json.record.status, "paid");
    assert.equal(payOk[0].json.record.payout.reference, "UTR-9901");

    const payIdemp = await httpJson(`${env.baseUrl}/api/advances/${a1.id}/pay`, {
      method: "POST",
      cookie: finC,
      body: { mode: "bank", reference: "UTR-9901", version: payOk[0].json.record.version },
    });
    assert.equal(payIdemp.status, 200);
    assert.equal(payIdemp.json.record.status, "paid");

    const payAudits = (
      await env.db.query(`SELECT id FROM audit_log WHERE kind = 'advance-paid'`)
    ).rows;
    assert.equal(payAudits.length, 1);

    // 3. Approved trip (estimate 100_000) + expense claim (120_000, i.e. > 10% over estimate), linked write-once to trip + advance
    const tReq = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: e1C,
      body: {
        purpose: "Local audit trip",
        from: "Delhi",
        to: "Jaipur",
        start: "2026-12-10",
        end: "2026-12-10",
        mode: "train",
        lines: { travelPaise: 100_000, stayPaise: 0, allowancePaise: 0, otherPaise: 0 },
      },
    });
    assert.equal(tReq.status, 201);
    const tApp = await httpJson(`${env.baseUrl}/api/trips/${tReq.json.record.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: tReq.json.record.version },
    });
    assert.equal(tApp.status, 200);

    // Expense claim of 120_000 paise (approved)
    const expCreate = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: e1C,
      body: {
        category: "travel",
        date: "2026-12-10",
        reason: "Tickets + taxi",
        amountPaise: 120_000,
        receipt: VALID_RECEIPT,
      },
    });
    assert.equal(expCreate.status, 200);
    const claimBefore = expCreate.json.record;

    const expMgr = await httpJson(`${env.baseUrl}/api/expenses/${claimBefore.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: claimBefore.version },
    });
    assert.equal(expMgr.status, 200);
    const expFin = await httpJson(`${env.baseUrl}/api/expenses/${claimBefore.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", version: expMgr.json.record.version },
    });
    assert.equal(expFin.status, 200);

    // Write-once claim link
    const link1 = await httpJson(`${env.baseUrl}/api/claim-links`, {
      method: "POST",
      cookie: e1C,
      body: { claimId: claimBefore.id, tripId: tApp.json.record.id, advanceId: a1.id },
    });
    assert.equal(link1.status, 201);

    // Second write refused (409)
    const link2 = await httpJson(`${env.baseUrl}/api/claim-links`, {
      method: "POST",
      cookie: e1C,
      body: { claimId: claimBefore.id, tripId: tApp.json.record.id },
    });
    assert.equal(link2.status, 409);

    // Outsider gets 404 on claim-links/:claimId
    const outsiderLink = await httpJson(`${env.baseUrl}/api/claim-links/${claimBefore.id}`, { cookie: otherC });
    assert.equal(outsiderLink.status, 404);

    // Trip over-estimate computed on read (>110_000)
    const tripRead = await httpJson(`${env.baseUrl}/api/trips/${tApp.json.record.id}`, { cookie: e1C });
    assert.equal(tripRead.status, 200);
    assert.equal(tripRead.json.record.claimsSummary.claimedPaise, 120_000);
    assert.equal(tripRead.json.record.overEstimate, true);

    // Verify expense_claims row itself wasn't mutated by claim link
    const claimRowAfter = (
      await env.db.query(`SELECT total_paise, category, status FROM expense_claims WHERE id = $1`, [claimBefore.id])
    ).rows[0];
    assert.equal(Number(claimRowAfter.total_paise), 120_000);
    assert.equal(claimRowAfter.category, "travel");
    assert.equal(claimRowAfter.status, "approved");

    // 4. Advance settlement with partial linked claim: create a second paid advance of 50_000 and link 30_000 claim -> balance 20_000
    const adv2 = await httpJson(`${env.baseUrl}/api/advances`, {
      method: "POST",
      cookie: e1C,
      body: { amountPaise: 50_000, reason: "Second advance" },
    });
    const adv2m = await httpJson(`${env.baseUrl}/api/advances/${adv2.json.record.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: adv2.json.record.version },
    });
    const adv2f = await httpJson(`${env.baseUrl}/api/advances/${adv2.json.record.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", version: adv2m.json.record.version },
    });
    const adv2p = await httpJson(`${env.baseUrl}/api/advances/${adv2.json.record.id}/pay`, {
      method: "POST",
      cookie: finC,
      body: { mode: "cash", version: adv2f.json.record.version },
    });
    assert.equal(adv2p.status, 200);

    const exp2 = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: e1C,
      body: { category: "travel", date: "2026-12-10", reason: "Hotel bill", amountPaise: 30_000, receipt: VALID_RECEIPT },
    });
    const exp2m = await httpJson(`${env.baseUrl}/api/expenses/${exp2.json.record.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: exp2.json.record.version },
    });
    const exp2f = await httpJson(`${env.baseUrl}/api/expenses/${exp2.json.record.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", version: exp2m.json.record.version },
    });
    await httpJson(`${env.baseUrl}/api/claim-links`, {
      method: "POST",
      cookie: e1C,
      body: { claimId: exp2f.json.record.id, advanceId: adv2p.json.record.id },
    });

    // Live settlement before recovery: issued 50_000, settled 30_000, balance 20_000
    const adv2Read = await httpJson(`${env.baseUrl}/api/advances/${adv2p.json.record.id}`, { cookie: e1C });
    assert.equal(adv2Read.json.record.settlement.balancePaise, 20_000);
    assert.equal(adv2Read.json.record.settlement.old, false);

    // 10 parallel recoveries of full 20_000 balance -> strictly 1 succeeds, 9 fail!
    const recResults = await Promise.all(
      Array.from({ length: 10 }, () =>
        httpJson(`${env.baseUrl}/api/advances/${adv2p.json.record.id}/recover`, {
          method: "POST",
          cookie: finC,
          body: { amountPaise: 20_000, mode: "bank", reference: "REC-01" },
        })
      )
    );
    const recOk = recResults.filter((r) => r.status === 200);
    const recFail = recResults.filter((r) => r.status === 400);
    assert.equal(recOk.length, 1);
    assert.equal(recFail.length, 9);

    const adv2After = await httpJson(`${env.baseUrl}/api/advances/${adv2p.json.record.id}`, { cookie: e1C });
    assert.equal(adv2After.json.record.settlement.balancePaise, 0);
    const recAudits = (
      await env.db.query(`SELECT id FROM audit_log WHERE kind = 'advance-recovered'`)
    ).rows;
    assert.equal(recAudits.length, 1);

    // 5. Advance 3 unsettled + move clock +31 days -> old balance derived on read (never stored)
    const adv3 = await httpJson(`${env.baseUrl}/api/advances`, {
      method: "POST",
      cookie: e1C,
      body: { amountPaise: 15_000, reason: "Unsettled check" },
    });
    const adv3m = await httpJson(`${env.baseUrl}/api/advances/${adv3.json.record.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: adv3.json.record.version },
    });
    const adv3f = await httpJson(`${env.baseUrl}/api/advances/${adv3.json.record.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", version: adv3m.json.record.version },
    });
    await httpJson(`${env.baseUrl}/api/advances/${adv3.json.record.id}/pay`, {
      method: "POST",
      cookie: finC,
      body: { mode: "cash", version: adv3f.json.record.version },
    });

    // Advance clock 31 days -> 2027-01-10 (re-login since session TTL is 7 days)
    env.setNow(env.getNow() + 31 * 86_400_000);
    const finC2 = await loginAs(env.baseUrl, "fin@co.com");
    const e1C2 = await loginAs(env.baseUrl, "e1@co.com");
    const otherC2 = await loginAs(env.baseUrl, "other@co.com");

    const oldList = await httpJson(`${env.baseUrl}/api/advances/old`, { cookie: finC2 });
    assert.equal(oldList.status, 200);
    assert.equal(oldList.json.record.advances.some((x) => x.id === adv3.json.record.id), true);

    const ledgerE1 = await httpJson(`${env.baseUrl}/api/advances/ledger`, { cookie: e1C2 });
    assert.equal(ledgerE1.status, 200);
    assert.equal(ledgerE1.json.record.old, true);
    assert.equal(ledgerE1.json.record.balancePaise, 15_000);

    // Outsider gets 404 on ledger?userId=EMP-E1 and advances/:id
    assert.equal((await httpJson(`${env.baseUrl}/api/advances/ledger?userId=EMP-E1`, { cookie: otherC2 })).status, 404);
    assert.equal((await httpJson(`${env.baseUrl}/api/advances/${adv3.json.record.id}`, { cookie: otherC2 })).status, 404);
  } finally {
    await env.close();
  }
});

test("step 16: mileage km x rate, odometer backwards/overlap rules, fuel cap, no mileage+fuel mix, employment bounds", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 10, 5, 0, 0)); // 2026-12-10
  try {
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, {
      id: "EMP-E1",
      name: "Emp1",
      email: "e1@co.com",
      role: "emp",
      department: "ENG",
      joiningDate: "2026-12-05",
      leavingDate: "2026-12-20",
    });
    await seedUser(env.db, { id: "EMP-OTHER", name: "Other", email: "other@co.com", role: "emp", department: "SALES" });

    const e1C = await loginAs(env.baseUrl, "e1@co.com");
    const otherC = await loginAs(env.baseUrl, "other@co.com");

    // 1. Mileage calculation: 12.5 km * 1200 paise/km = 15_000 paise; odometer 1000..1012
    const m1 = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: {
        kind: "mileage",
        date: "2026-12-08",
        vehicle: "car",
        km: 12.5,
        fromPlace: "Office",
        toPlace: "Airport",
        odometerStart: 1000,
        odometerEnd: 1012,
      },
    });
    assert.equal(m1.status, 201);
    assert.equal(m1.json.record.mileage.amountPaise, 15_000);
    assert.equal(m1.json.record.claim.totalPaise, 15_000);

    // 2. Odometer backwards (end < start) refused -> 400
    const backOdo = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: {
        kind: "mileage",
        date: "2026-12-09",
        vehicle: "car",
        km: 10,
        fromPlace: "Office",
        toPlace: "Site B",
        odometerStart: 1020,
        odometerEnd: 1015,
      },
    });
    assert.equal(backOdo.status, 400);
    assert.match(backOdo.json.error, /end reading/i);

    // 3. Odometer earlier than existing vehicle entry refused -> 400
    const prevOdo = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: {
        kind: "mileage",
        date: "2026-12-09",
        vehicle: "car",
        km: 5,
        fromPlace: "Office",
        toPlace: "Site B",
        odometerStart: 990,
        odometerEnd: 995,
      },
    });
    assert.equal(prevOdo.status, 400);
    assert.match(prevOdo.json.error, /backwards/i);

    // 4. Odometer overlapping existing (1000..1012 overlaps 1005..1020) refused -> 400
    const overlapOdo = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: {
        kind: "mileage",
        date: "2026-12-09",
        vehicle: "car",
        km: 15,
        fromPlace: "Office",
        toPlace: "Site B",
        odometerStart: 1005,
        odometerEnd: 1020,
      },
    });
    assert.equal(overlapOdo.status, 400);
    assert.match(overlapOdo.json.error, /overlap/i);

    // 5. Touching start (1012..1025) succeeds
    const touchOdo = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: {
        kind: "mileage",
        date: "2026-12-09",
        vehicle: "car",
        km: 13,
        fromPlace: "Office B",
        toPlace: "Airport C",
        odometerStart: 1012,
        odometerEnd: 1025,
      },
    });
    assert.equal(touchOdo.status, 201);

    // 6. Fuel on same date 2026-12-08 as mileage refused; fuel without receipt refused; fuel over 500_000 monthly cap refused
    const mixSameDay = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: { kind: "fuel", date: "2026-12-08", litres: 10, amountPaise: 100_000, receipt: VALID_RECEIPT },
    });
    assert.equal(mixSameDay.status, 400);

    const noRcpt = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: { kind: "fuel", date: "2026-12-10", litres: 10, amountPaise: 100_000 },
    });
    assert.equal(noRcpt.status, 400);

    const f1 = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: { kind: "fuel", date: "2026-12-10", litres: 40, amountPaise: 420_000, receipt: VALID_RECEIPT },
    });
    assert.equal(f1.status, 201);

    const fOverCap = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: { kind: "fuel", date: "2026-12-10", litres: 10, amountPaise: 100_000, receipt: VALID_RECEIPT },
    });
    assert.equal(fOverCap.status, 400);

    // 7. Outsider gets 404 on GET /api/mileage/:id
    assert.equal((await httpJson(`${env.baseUrl}/api/mileage/${m1.json.record.mileage.id}`, { cookie: otherC })).status, 404);

    // 8. Employment joining/leaving bounds enforced on trips, advances, mileage
    const beforeJoinMileage = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: { kind: "mileage", date: "2026-12-04", vehicle: "bike", km: 5, fromPlace: "Office", toPlace: "Hub" },
    });
    assert.equal(beforeJoinMileage.status, 400);
    assert.match(beforeJoinMileage.json.error, /employment/i);

    const afterLeaveTrip = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: e1C,
      body: {
        purpose: "After exit",
        from: "Delhi",
        to: "Pune",
        start: "2026-12-22",
        end: "2026-12-23",
        mode: "bus",
        lines: { travelPaise: 1000, stayPaise: 0, allowancePaise: 0, otherPaise: 0 },
      },
    });
    assert.equal(afterLeaveTrip.status, 400);
    assert.match(afterLeaveTrip.json.error, /employment/i);

    const bikeMileageOk = await httpJson(`${env.baseUrl}/api/mileage`, {
      method: "POST",
      cookie: e1C,
      body: { kind: "mileage", date: "2026-12-06", vehicle: "bike", km: 5, fromPlace: "Office", toPlace: "Hub" },
    });
    assert.equal(bikeMileageOk.status, 201);
    assert.equal(bikeMileageOk.json.record.mileage.amountPaise, 2500);

    // Move clock past leaving date 2026-12-20 -> advance refused (re-login past 7d TTL)
    env.setNow(Date.UTC(2026, 11, 25, 5, 0, 0));
    const e1AfterLeave = await loginAs(env.baseUrl, "e1@co.com");
    const afterLeaveAdv = await httpJson(`${env.baseUrl}/api/advances`, {
      method: "POST",
      cookie: e1AfterLeave,
      body: { amountPaise: 5000, reason: "Post exit" },
    });
    assert.equal(afterLeaveAdv.status, 400);
    assert.match(afterLeaveAdv.json.error, /employment/i);

    const mileageAudits = (
      await env.db.query(`SELECT id FROM audit_log WHERE kind = 'mileage-claimed'`)
    ).rows;
    assert.equal(mileageAudits.length, 4);
  } finally {
    await env.close();
  }
});