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
import { setPermissionOverrides, syncPermissions } from "../src/rbac.js";
import { approverFor, routeFor } from "../src/approvers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 4, 0, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s15-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
    s.keepAliveTimeout = 60_000;
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const close = async () => {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    await db.close();
  };
  return { db, baseUrl, close, snapshot, getNow: () => clock, setNow: (ms) => { clock = ms; } };
}

async function seedUser(
  db,
  {
    id,
    name,
    email,
    role = "emp",
    department = "ENG",
    managerId = null,
    joiningDate = "2024-01-01",
    status = "active",
    password = "UserStrongPass#2026",
  }
) {
  const cred = await hashPassword(password);
  await db.query(
    `INSERT INTO users
       (id, name, email, department, designation, role, reporting_manager_id, joining_date, employment_type, status, version, created_at, updated_at)
     VALUES ($1, $2, $3, $4, 'Staff', $5, $6, $7, 'full-time', $8, 1, NOW(), NOW())`,
    [id, name, email, department, role, managerId, joiningDate, status]
  );
  await db.query("INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [id]);
  await db.query(
    "INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at) VALUES ($1, $2, NULL, 'full-time', NOW(), NOW())",
    [id, joiningDate]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'active', FALSE, 0, 'test', NOW())`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations]
  );
  await db.query(
    `INSERT INTO user_offices (user_id, office_id, home_eligible) VALUES ($1, 'OFF-1', TRUE) ON CONFLICT (user_id) DO NOTHING`,
    [id]
  );
}

async function getCookie(baseUrl, email) {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "UserStrongPass#2026" }),
  });
  assert.equal(res.status, 200);
  return res.headers.get("set-cookie")?.split(";")[0] ?? "";
}

test("Step 15 delegations: 60-day cap, overlap, no re-delegation, away + delegate resolution, end early & 409", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "USR-HR", name: "HR", email: "hr@test.com", role: "hr" });
    await seedUser(env.db, { id: "USR-DIR", name: "Director", email: "dir@test.com", role: "emp" });
    await seedUser(env.db, { id: "USR-M1", name: "Mgr One", email: "m1@test.com", role: "emp", managerId: "USR-DIR" });
    await seedUser(env.db, { id: "USR-DEL", name: "Delegate", email: "del@test.com", role: "emp", managerId: "USR-DIR" });
    await seedUser(env.db, { id: "USR-M3", name: "Mgr Three", email: "m3@test.com", role: "emp", managerId: "USR-DIR" });
    await seedUser(env.db, { id: "USR-SUB1", name: "Sub 1", email: "s1@test.com", role: "emp", managerId: "USR-M1" });
    await seedUser(env.db, { id: "USR-SUB2", name: "Sub 2", email: "s2@test.com", role: "emp", managerId: "USR-DEL" });
    await seedUser(env.db, { id: "USR-SUB3", name: "Sub 3", email: "s3@test.com", role: "emp", managerId: "USR-M3" });

    const hrCookie = await getCookie(env.baseUrl, "hr@test.com");
    const m1Cookie = await getCookie(env.baseUrl, "m1@test.com");
    const delCookie = await getCookie(env.baseUrl, "del@test.com");
    const m3Cookie = await getCookie(env.baseUrl, "m3@test.com");
    const sub1Cookie = await getCookie(env.baseUrl, "s1@test.com");

    // Unflagged employee refused own delegation -> 403
    assert.equal(
      (await fetch(`${env.baseUrl}/api/delegations`, {
        method: "POST",
        headers: { cookie: sub1Cookie, "content-type": "application/json" },
        body: JSON.stringify({ toId: "USR-M1", from: "2026-12-08", to: "2026-12-10" }),
      })).status,
      403
    );

    // 61 days refused (> 60); 60 days ok? Keep 5 days so we test overlap + re-delegation cleanly too
    assert.equal(
      (await fetch(`${env.baseUrl}/api/delegations`, {
        method: "POST",
        headers: { cookie: m1Cookie, "content-type": "application/json" },
        body: JSON.stringify({ toId: "USR-DEL", from: "2026-12-08", to: "2027-02-06" }), // 61 days inclusive
      })).status,
      400
    );

    // Valid delegation M1 -> DEL for 2026-12-08..2026-12-12
    const createRes = await fetch(`${env.baseUrl}/api/delegations`, {
      method: "POST",
      headers: { cookie: m1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ toId: "USR-DEL", from: "2026-12-08", to: "2026-12-12", kinds: ["leave", "expenses"] }),
    });
    assert.equal(createRes.status, 201);
    const dg1 = (await createRes.json()).record;
    assert.equal(dg1.fromId, "USR-M1");
    assert.equal(dg1.toId, "USR-DEL");
    assert.equal(dg1.state, "live");

    // Overlap for M1 refused (400)
    assert.equal(
      (await fetch(`${env.baseUrl}/api/delegations`, {
        method: "POST",
        headers: { cookie: m1Cookie, "content-type": "application/json" },
        body: JSON.stringify({ toId: "USR-M3", from: "2026-12-10", to: "2026-12-11" }),
      })).status,
      400
    );

    // No re-delegation: DEL (covering for M1) cannot hand their own approvals to M3 (400)
    assert.equal(
      (await fetch(`${env.baseUrl}/api/delegations`, {
        method: "POST",
        headers: { cookie: delCookie, "content-type": "application/json" },
        body: JSON.stringify({ toId: "USR-M3", from: "2026-12-09", to: "2026-12-11" }),
      })).status,
      400
    );
    // And M3 cannot delegate to M1 while M1 has delegated away (400)
    assert.equal(
      (await fetch(`${env.baseUrl}/api/delegations`, {
        method: "POST",
        headers: { cookie: m3Cookie, "content-type": "application/json" },
        body: JSON.stringify({ toId: "USR-M1", from: "2026-12-09", to: "2026-12-10" }),
      })).status,
      400
    );

    // Resolver while M1 is away on-leave: leave resolves via 'delegate' to USR-DEL!
    await env.db.query(`UPDATE users SET status = 'on-leave' WHERE id = 'USR-M1'`);
    const rLeave = await approverFor(env.db, "USR-SUB1", "leave", "2026-12-09");
    assert.equal(rLeave.approverId, "USR-DEL");
    assert.equal(rLeave.via, "delegate");
    assert.equal(rLeave.delegatorId, "USR-M1");
    assert.equal(rLeave.delegationId, dg1.id);

    // But kind 'places' is NOT in kinds=['leave','expenses'], so places skips away M1 to DIR!
    const rPlace = await approverFor(env.db, "USR-SUB1", "places", "2026-12-09");
    assert.equal(rPlace.approverId, "USR-DIR");
    assert.equal(rPlace.via, "skip-level");

    // End early: stale version 409, valid ends & routes immediately to DIR
    assert.equal(
      (await fetch(`${env.baseUrl}/api/delegations/${dg1.id}/end`, {
        method: "POST",
        headers: { cookie: hrCookie, "content-type": "application/json" },
        body: JSON.stringify({ version: 99 }),
      })).status,
      409
    );
    const endRes = await fetch(`${env.baseUrl}/api/delegations/${dg1.id}/end`, {
      method: "POST",
      headers: { cookie: m1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ version: dg1.version }),
    });
    assert.equal(endRes.status, 200);
    assert.equal((await endRes.json()).record.state, "ended");

    const rAfterEnd = await approverFor(env.db, "USR-SUB1", "leave", "2026-12-09");
    assert.equal(rAfterEnd.approverId, "USR-DIR");
    assert.equal(rAfterEnd.via, "skip-level");
  } finally {
    await env.close();
  }
});

test("Step 15 modules: leave, attendance corrections, expenses, assets, and place changes route through MG1 (skip-level, delegate, fallback, never self)", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "USR-ADM", name: "Admin", email: "adm@test.com", role: "admin" });
    await seedUser(env.db, { id: "USR-HR", name: "HR", email: "hr@test.com", role: "hr" });
    await seedUser(env.db, { id: "USR-FIN", name: "Fin", email: "fin@test.com", role: "fin" });
    await seedUser(env.db, { id: "USR-DIR", name: "Director", email: "dir@test.com", role: "emp" });
    await seedUser(env.db, { id: "USR-M1", name: "Mgr Unflagged", email: "m1@test.com", role: "emp", managerId: "USR-DIR" });
    await seedUser(env.db, { id: "USR-E1", name: "Employee", email: "e1@test.com", role: "emp", managerId: "USR-M1" });
    await seedUser(env.db, { id: "USR-NOMGR", name: "Solo", email: "solo@test.com", role: "emp", managerId: null });

    const admCookie = await getCookie(env.baseUrl, "adm@test.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@test.com");
    const finCookie = await getCookie(env.baseUrl, "fin@test.com");
    const dirCookie = await getCookie(env.baseUrl, "dir@test.com");
    const m1Cookie = await getCookie(env.baseUrl, "m1@test.com");
    const e1Cookie = await getCookie(env.baseUrl, "e1@test.com");
    const soloCookie = await getCookie(env.baseUrl, "solo@test.com");

    // Turn M1 people-manager flag OFF so USR-E1 skips to USR-DIR for every module!
    await fetch(`${env.baseUrl}/api/employees/USR-M1/manager-flag`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ value: false, version: 0 }),
    });

    // 1. Attendance correction -> M1 refused (403), self refused (403), skip-level DIR approves (200)
    const cor = (await (await fetch(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ date: "2026-12-07", kind: "missed-both", checkIn: "09:30", checkOut: "18:30", reason: "Forgot device" }),
    })).json()).record;
    assert.equal((await fetch(`${env.baseUrl}/api/attendance/corrections/${cor.id}/decide`, {
      method: "POST", headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: cor.version }),
    })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/attendance/corrections/${cor.id}/decide`, {
      method: "POST", headers: { cookie: m1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: cor.version }),
    })).status, 403);
    const corApp = await fetch(`${env.baseUrl}/api/attendance/corrections/${cor.id}/decide`, {
      method: "POST", headers: { cookie: dirCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: cor.version }),
    });
    assert.equal(corApp.status, 200);
    assert.equal((await corApp.json()).record.status, "approved");

    // 2. Expense claim -> M1 refused (403), skip-level DIR approves -> stage moves to 'finance' -> Fin decides
    const exp = (await (await fetch(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ lines: [{ category: "travel", description: "Cab", date: "2026-12-07", amountPaise: 25000 }], reason: "Site" }),
    })).json()).record;
    assert.equal((await fetch(`${env.baseUrl}/api/expenses/${exp.id}/decide`, {
      method: "POST", headers: { cookie: m1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: exp.version }),
    })).status, 403);
    const expMgrApp = await fetch(`${env.baseUrl}/api/expenses/${exp.id}/decide`, {
      method: "POST", headers: { cookie: dirCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: exp.version }),
    });
    assert.equal(expMgrApp.status, 200);
    const expStage2 = (await expMgrApp.json()).record;
    assert.equal(expStage2.stage, "finance");
    // Finance stage still requires Finance permission (HR refused 403, Finance approves 200)
    assert.equal((await fetch(`${env.baseUrl}/api/expenses/${exp.id}/decide`, {
      method: "POST", headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: expStage2.version }),
    })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/expenses/${exp.id}/decide`, {
      method: "POST", headers: { cookie: finCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: expStage2.version }),
    })).status, 200);

    // 3. Asset request -> skip-level DIR approves -> stage 'admin'; solo falls back directly to Admin
    const ast = (await (await fetch(`${env.baseUrl}/api/assets/requests`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ assetType: "monitor", reason: "Second screen" }),
    })).json()).record;
    assert.equal((await fetch(`${env.baseUrl}/api/assets/requests/${ast.id}/decide`, {
      method: "POST", headers: { cookie: m1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: ast.version }),
    })).status, 403);
    const astDirApp = await fetch(`${env.baseUrl}/api/assets/requests/${ast.id}/decide`, {
      method: "POST", headers: { cookie: dirCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: ast.version }),
    });
    assert.equal(astDirApp.status, 200);
    assert.equal((await astDirApp.json()).record.stage, "admin");

    const soloAst = (await (await fetch(`${env.baseUrl}/api/assets/requests`, {
      method: "POST",
      headers: { cookie: soloCookie, "content-type": "application/json" },
      body: JSON.stringify({ assetType: "phone", reason: "Testing" }),
    })).json()).record;
    assert.equal(soloAst.stage, "admin");
    assert.equal((await fetch(`${env.baseUrl}/api/assets/requests/${soloAst.id}/decide`, {
      method: "POST", headers: { cookie: admCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: soloAst.version }),
    })).status, 200);

    // 4. Location change ('places') -> capture home, confirm, request change -> M1 refused 403, skip-level DIR sees in inbox & approves!
    await fetch(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST", headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ placeRef: "home", lat: 12.9716, lng: 77.5946, accuracyM: 15, deviceToken: "dev-e1" }),
    });
    const revHome = (await (await fetch(`${env.baseUrl}/api/places/review`, { headers: { cookie: hrCookie } })).json()).record.places.find((p) => p.userId === "USR-E1");
    await fetch(`${env.baseUrl}/api/places/${revHome.id}/review`, {
      method: "POST", headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "confirm", note: "Verified", version: revHome.version }),
    });
    const pc = (await (await fetch(`${env.baseUrl}/api/places/${revHome.id}/change-requests`, {
      method: "POST", headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ reason: "New home address" }),
    })).json()).record;

    assert.equal((await fetch(`${env.baseUrl}/api/places/change-requests/${pc.id}/decide`, {
      method: "POST", headers: { cookie: m1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: pc.version }),
    })).status, 403);
    const dirInbox = (await (await fetch(`${env.baseUrl}/api/inbox?scope=decide`, { headers: { cookie: dirCookie } })).json()).record;
    assert.equal(dirInbox.toDecide.some((x) => x.id === pc.id), true);
    const pcApp = await fetch(`${env.baseUrl}/api/places/change-requests/${pc.id}/decide`, {
      method: "POST", headers: { cookie: dirCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: pc.version }),
    });
    assert.equal(pcApp.status, 200);
    assert.equal((await pcApp.json()).record.status, "waiting-it");
  } finally {
    await env.close();
  }
});

test("Step 15 escalation, 10 parallel old+new approver race, approval_settings 409, non-overridable perms, and role denials", async () => {
  // Start on Wed 2026-12-09 IST (04:00Z = 09:30 IST)
  const env = await setupEnv(Date.UTC(2026, 11, 9, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "USR-ADM", name: "Admin", email: "adm@test.com", role: "admin" });
    await seedUser(env.db, { id: "USR-HR", name: "HR", email: "hr@test.com", role: "hr" });
    await seedUser(env.db, { id: "USR-FIN", name: "Fin", email: "fin@test.com", role: "fin" });
    await seedUser(env.db, { id: "USR-DIR", name: "Director", email: "dir@test.com", role: "emp" });
    await seedUser(env.db, { id: "USR-M1", name: "Mgr One", email: "m1@test.com", role: "emp", managerId: "USR-DIR" });
    await seedUser(env.db, { id: "USR-E1", name: "Emp One", email: "e1@test.com", role: "emp", managerId: "USR-M1" });
    await seedUser(env.db, { id: "USR-SOLO", name: "Solo", email: "solo@test.com", role: "emp", managerId: null });

    // Closed company holiday on Friday 2026-12-11
    await env.db.query(
      `INSERT INTO holidays (id, holiday_date, name, kind, created_by)
       VALUES ('HOL-ESC-1', '2026-12-11', 'Midweek Founders Day', 'company', 'USR-HR')`
    );

    const admCookie = await getCookie(env.baseUrl, "adm@test.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@test.com");
    const finCookie = await getCookie(env.baseUrl, "fin@test.com");
    const dirCookie = await getCookie(env.baseUrl, "dir@test.com");
    const m1Cookie = await getCookie(env.baseUrl, "m1@test.com");
    const e1Cookie = await getCookie(env.baseUrl, "e1@test.com");
    const soloCookie = await getCookie(env.baseUrl, "solo@test.com");

    // 1. Verify approvals:delegate and approvals:settings are non-overridable from permissions.json & RBAC guard
    const savedPerms = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../generated/permissions.json"), "utf8"));
    const pDel = savedPerms.permissions.find((p) => p.id === "approvals:delegate");
    const pSet = savedPerms.permissions.find((p) => p.id === "approvals:settings");
    assert.equal(pDel.overridable, false);
    assert.equal(pSet.overridable, false);

    const ovTry = await setPermissionOverrides(env.db, {
      actorId: "USR-ADM",
      targetUserId: "USR-E1",
      grants: ["approvals:settings"],
      denies: [],
    });
    assert.equal(ovTry.ok, false);

    // 2. Role denials & 409 on /api/approval-settings + fallbackRole='admin' enforcement
    assert.equal((await fetch(`${env.baseUrl}/api/approval-settings`, { headers: { cookie: e1Cookie } })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/approval-settings`, {
      method: "PUT", headers: { cookie: finCookie, "content-type": "application/json" },
      body: JSON.stringify({ sla: { leave: 5 }, version: 1 }),
    })).status, 403);

    assert.equal((await fetch(`${env.baseUrl}/api/approval-settings`, {
      method: "PUT", headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ sla: { leave: 2 }, fallbackRole: "admin", version: 99 }),
    })).status, 409);

    const updSet = await fetch(`${env.baseUrl}/api/approval-settings`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ sla: { leave: 2 }, maxDelegationDays: 45, fallbackRole: "admin", version: 1 }),
    });
    assert.equal(updSet.status, 200);
    const setRec = (await updSet.json()).record;
    assert.equal(setRec.version, 2);
    assert.equal(setRec.fallbackRole, "admin");
    assert.equal((await env.db.query(`SELECT kind FROM audit_log WHERE kind = 'approval-rules-changed'`)).rows.length, 1);

    // Test solo leave with fallbackRole='admin' -> HR refused (403), Admin approves (200)
    const soloLvRes = await fetch(`${env.baseUrl}/api/leave/requests`, {
      method: "POST", headers: { cookie: soloCookie, "content-type": "application/json" },
      body: JSON.stringify({ type: "unpaid", from: "2026-12-17", to: "2026-12-17", reason: "Test", acceptLossOfPay: true }),
    });
    assert.equal(soloLvRes.status, 200);
    const soloLv = (await soloLvRes.json()).record;
    assert.equal((await fetch(`${env.baseUrl}/api/leave/requests/${soloLv.id}/decide`, {
      method: "POST", headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: soloLv.version }),
    })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/leave/requests/${soloLv.id}/decide`, {
      method: "POST", headers: { cookie: admCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: soloLv.version }),
    })).status, 200);

    // 3. Submit leave on Wed 2026-12-09 (leave SLA = 2 working days, Fri 11 = holiday, Sat 12 & Sun 13 = weekend)
    const lvRes = await fetch(`${env.baseUrl}/api/leave/requests`, {
      method: "POST", headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ type: "unpaid", from: "2026-12-21", to: "2026-12-21", reason: "Travel", acceptLossOfPay: true }),
    });
    const lv = (await lvRes.json()).record;

    // On Mon 2026-12-14: Thu(1) + Fri(holiday=0) + Sat/Sun(0) + Mon(1) = 2 working days <= SLA 2 -> NOT escalated yet
    const rMon = await routeFor(env.db, { userId: "USR-E1", kind: "leave", sentOn: "2026-12-09" }, "2026-12-14");
    assert.equal(rMon.escalated, null);
    assert.equal(rMon.approverId, "USR-M1");

    // On Tue 2026-12-15: 3 working days > SLA 2 -> ESCALATED to DIR!
    env.setNow(Date.UTC(2026, 11, 15, 4, 0, 0));
    const dirDayTueCookie = await getCookie(env.baseUrl, "dir@test.com");
    const m1DayTueCookie = await getCookie(env.baseUrl, "m1@test.com");
    const routeTue = (await (await fetch(`${env.baseUrl}/api/approvers/route?requesterId=USR-E1&kind=leave&sentOn=2026-12-09`, {
      headers: { cookie: dirDayTueCookie },
    })).json()).record;
    assert.equal(routeTue.approverId, "USR-DIR");
    assert.equal(routeTue.previousId, "USR-M1");
    assert.deepEqual(routeTue.escalated, { fromId: "USR-M1", days: 2, waited: 3 });

    // Both old (M1) and new (DIR) see lv in inbox; DIR sees escalatedToViewer=true!
    const dirInbox = (await (await fetch(`${env.baseUrl}/api/inbox?scope=decide`, { headers: { cookie: dirDayTueCookie } })).json()).record;
    const escItem = dirInbox.toDecide.find((x) => x.id === lv.id);
    assert.ok(escItem);
    assert.equal(escItem.escalatedToViewer, true);
    assert.equal(escItem.escalated.waited, 3);

    const m1Inbox = (await (await fetch(`${env.baseUrl}/api/inbox?scope=decide`, { headers: { cookie: m1DayTueCookie } })).json()).record;
    assert.equal(m1Inbox.toDecide.some((x) => x.id === lv.id), true);

    // 4. 10 parallel decisions mixing old M1 & new DIR -> first decision wins, decided strictly once!
    const calls = Array.from({ length: 10 }, (_, idx) => {
      const ck = idx % 2 === 0 ? dirDayTueCookie : m1DayTueCookie;
      return fetch(`${env.baseUrl}/api/leave/requests/${lv.id}/decide`, {
        method: "POST",
        headers: { cookie: ck, "content-type": "application/json" },
        body: JSON.stringify({ decision: "approve", version: lv.version }),
      }).then(async (r) => ({ status: r.status, body: await r.json() }));
    });
    const parallelRes = await Promise.all(calls);
    const wins = parallelRes.filter((r) => r.status === 200);
    const stale = parallelRes.filter((r) => r.status === 409);
    assert.equal(wins.length, 1, "Only one concurrent manager decision must win on version=1");
    assert.equal(stale.length, 9, "The other 9 concurrent requests must fail with 409 stale version");

    const mgrAud = (await env.db.query(`SELECT kind FROM audit_log WHERE kind = 'leave-manager-approved' AND user_id = 'USR-E1'`)).rows;
    assert.equal(mgrAud.length, 1);
  } finally {
    await env.close();
  }
});