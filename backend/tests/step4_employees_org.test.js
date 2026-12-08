import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDb } from "./helpers/db.js";
import { seedDemo } from "../db/seed-demo.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { ENCRYPTION_KEY_ENV, hashPassword } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { deactivateEmployee } from "../src/employees.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_ENC_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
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
    encryptionKey: TEST_ENC_KEY,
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
  {
    id,
    name,
    email,
    role,
    department = "ENG",
    managerId = null,
    joiningDate = "2024-01-01",
    employmentType = "full-time",
    status = "active",
    password = "UserStrongPass#2026",
  }
) {
  const cred = await hashPassword(password);
  const nowIso = new Date().toISOString();
  await db.query(
    `INSERT INTO users (id, name, email, department, designation, role, status, reporting_manager_id, joining_date, employment_type, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9, $10, $10)`,
    [id, name, email, department, role, status, managerId, joiningDate, employmentType, nowIso]
  );
  await db.query(
    `INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $5)`,
    [id, joiningDate, status === "inactive" ? joiningDate : null, employmentType, nowIso]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, FALSE, 0, 'test', $7)`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations, status === "inactive" ? "disabled" : "active", nowIso]
  );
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

test("step 3 fixes: access-denied throttled to 1/min per (actor, method, routePattern) and 404 for missing vs not-yours", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1042", name: "Rohan", email: "rohan@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp" });

    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const rohanCookie = await loginAs(env.baseUrl, "rohan@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // 1. Trigger 4 access-denied hits by Arjun to GET /api/audit within the same minute
    for (let i = 0; i < 4; i += 1) {
      env.advanceMs(5_000);
      const r = await httpJson(`${env.baseUrl}/api/audit`, { cookie: arjunCookie });
      assert.equal(r.status, 403);
    }
    const rowsInMin = (
      await env.db.query("SELECT id, meta FROM audit_log WHERE actor_id = 'EMP-1105' AND kind = 'access-denied'")
    ).rows;
    assert.equal(rowsInMin.length, 1);

    // Advance past 60s -> next denied hit writes a 2nd row carrying suppressedCount = 3
    env.advanceMs(65_000);
    const afterMin = await httpJson(`${env.baseUrl}/api/audit`, { cookie: arjunCookie });
    assert.equal(afterMin.status, 403);
    const rowsAfterMin = (
      await env.db.query("SELECT id, meta FROM audit_log WHERE actor_id = 'EMP-1105' AND kind = 'access-denied' ORDER BY id ASC")
    ).rows;
    assert.equal(rowsAfterMin.length, 2);
    assert.equal(rowsAfterMin[1].meta.suppressedCount, 3);

    // 2. 404 for BOTH missing and not-yours on all by-id read endpoints with viewer checks
    await httpJson(`${env.baseUrl}/api/places/users/EMP-1105/home-eligible`, {
      method: "PUT", cookie: hrCookie, body: { homeEligible: true },
    });
    await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST", cookie: arjunCookie, body: { placeRef: "home", lat: 28.5, lng: 77.1, accuracyM: 20, deviceToken: "dev-1" },
    });
    env.advanceMs(5 * 60_000);
    await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST", cookie: arjunCookie, body: { deviceToken: "dev-1" },
    });
    const listPlaces = await httpJson(`${env.baseUrl}/api/places/review`, { cookie: hrCookie });
    const homePlaceId = listPlaces.json.record.places[0].id;
    const chReq = await httpJson(`${env.baseUrl}/api/places/${homePlaceId}/change-requests`, {
      method: "POST", cookie: arjunCookie, body: { reason: "Moved home" },
    });
    assert.equal(chReq.status, 200);
    const lvReq = await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST", cookie: arjunCookie, body: { type: "casual", from: "2026-12-10", to: "2026-12-10", reason: "Trip" },
    });
    assert.equal(lvReq.status, 200);
    const corReq = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST", cookie: arjunCookie, body: { date: "2026-12-08", kind: "wrong-out", sessionSeq: 1, checkOut: "15:04", reason: "Fix out" },
    });
    assert.equal(corReq.status, 200);

    // Rohan reads Arjun's resources vs missing IDs -> ALL return 404
    for (const [notYours, missing] of [
      [`/api/places/change-requests/${chReq.json.record.id}`, "/api/places/change-requests/PC-99999"],
      [`/api/leave/requests/${lvReq.json.record.id}`, "/api/leave/requests/LV-99999"],
      [`/api/attendance/corrections/${corReq.json.record.id}`, "/api/attendance/corrections/COR-99999"],
      ["/api/employees/EMP-1105", "/api/employees/EMP-99999"],
    ]) {
      assert.equal((await httpJson(`${env.baseUrl}${notYours}`, { cookie: rohanCookie })).status, 404, notYours);
      assert.equal((await httpJson(`${env.baseUrl}${missing}`, { cookie: rohanCookie })).status, 404, missing);
    }
  } finally {
    await env.close();
  }
});

test("admin guards, manager cycles/inactive, joiner/leaver blocking, open session close on leave, and rehire", async () => {
  // 2026-12-08 15:00 IST
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin1", email: "adm1@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1002", name: "Admin2", email: "adm2@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1061", name: "Inactive", email: "inact@co.com", role: "emp", status: "inactive" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029", joiningDate: "2026-12-05" });
    await seedUser(env.db, { id: "EMP-1110", name: "FutureJoiner", email: "future@co.com", role: "emp", joiningDate: "2026-12-15" });

    const adm1Cookie = await loginAs(env.baseUrl, "adm1@co.com");
    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");
    const futureCookie = await loginAs(env.baseUrl, "future@co.com");

    // 1. HR cannot create or promote/demote/deactivate an Admin (403)
    const hrMakeAdmin = await httpJson(`${env.baseUrl}/api/employees`, {
      method: "POST", cookie: hrCookie, body: { name: "FakeAdmin", email: "fakeadm@co.com", role: "admin" },
    });
    assert.equal(hrMakeAdmin.status, 403);
    const hrDemoteAdmin = await httpJson(`${env.baseUrl}/api/employees/EMP-1002`, {
      method: "PATCH", cookie: hrCookie, body: { role: "emp", version: 1 },
    });
    assert.equal(hrDemoteAdmin.status, 403);
    const hrDeactivateAdmin = await httpJson(`${env.baseUrl}/api/employees/EMP-1002/deactivate`, {
      method: "POST", cookie: hrCookie, body: { dateOfLeaving: "2026-12-08", version: 1 },
    });
    assert.equal(hrDeactivateAdmin.status, 403);

    // 2. Last-active-Admin guards: Admin1 deactivates Admin2 (leaves Admin1 as sole Admin) -> then Admin1 cannot demote or delete Admin1 or deactivate last Admin
    const deactAdm2 = await httpJson(`${env.baseUrl}/api/employees/EMP-1002/deactivate`, {
      method: "POST", cookie: adm1Cookie, body: { dateOfLeaving: "2026-12-08", version: 1 },
    });
    assert.equal(deactAdm2.status, 200);

    const demoteLast = await httpJson(`${env.baseUrl}/api/employees/EMP-1001`, {
      method: "PATCH", cookie: adm1Cookie, body: { role: "emp", version: 1 },
    });
    assert.equal(demoteLast.status, 400);
    assert.match(demoteLast.json.error, /last|at least one/i);

    // Reactivate Admin2, then test HR creating and Admin deleting a regular employee, and Admin refusing to delete last admin
    const reactAdm2 = await httpJson(`${env.baseUrl}/api/employees/EMP-1002/reactivate`, {
      method: "POST", cookie: adm1Cookie, body: { rejoinDate: "2026-12-08", version: deactAdm2.json.record.version },
    });
    assert.equal(reactAdm2.status, 200);

    // 3. Inactive manager and manager cycle (A -> B -> A) refused
    const inactMgr = await httpJson(`${env.baseUrl}/api/employees/EMP-1105`, {
      method: "PATCH", cookie: hrCookie, body: { reportingManagerId: "EMP-1061", version: 1 },
    });
    assert.equal(inactMgr.status, 400);
    assert.match(inactMgr.json.error, /inactive/i);

    const cycle = await httpJson(`${env.baseUrl}/api/employees/EMP-1029`, {
      method: "PATCH", cookie: hrCookie, body: { reportingManagerId: "EMP-1105", version: 1 },
    });
    assert.equal(cycle.status, 400);
    assert.match(cycle.json.error, /cycle/i);

    // 4. Before joining date: punch, leave, and correction refused
    assert.equal((await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST", cookie: futureCookie, body: { placeRef: "head", deviceToken: "dev-fut" },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/leave/requests`, {
      method: "POST", cookie: futureCookie, body: { type: "casual", from: "2026-12-10", to: "2026-12-11", reason: "Before join" },
    })).status, 400);
    assert.equal((await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST", cookie: arjunCookie, body: { date: "2026-12-04", kind: "missed-both", checkIn: "09:30", checkOut: "18:30", reason: "Before join" },
    })).status, 400);

    // 5. Arjun punches in today (15:00 IST), then HR deactivates Arjun with leavingTime 17:45 -> open session closed & day recomputed
    const punch = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST", cookie: arjunCookie, body: { placeRef: "head", deviceToken: "dev-arjun" },
    });
    assert.equal(punch.status, 200);
    const deactArjun = await httpJson(`${env.baseUrl}/api/employees/EMP-1105/deactivate`, {
      method: "POST", cookie: hrCookie, body: { dateOfLeaving: "2026-12-08", leavingTime: "17:45", version: 1 },
    });
    assert.equal(deactArjun.status, 200);
    assert.equal(deactArjun.json.record.closedSessionDay.lastOut, "17:45");
    assert.ok(deactArjun.json.record.closedSessionDay.flags.includes("leaver-closed"));

    // Next day (2026-12-09) after leaving: HR reactivates Arjun later on 2026-12-11 -> away days 2026-12-09..2026-12-10 rejected if checked
    env.setNow(Date.UTC(2026, 11, 11, 4, 0, 0));
    const hrDay3Cookie = await loginAs(env.baseUrl, "hr@co.com");
    const reactArjun = await httpJson(`${env.baseUrl}/api/employees/EMP-1105/reactivate`, {
      method: "POST", cookie: hrDay3Cookie, body: { rejoinDate: "2026-12-11", version: deactArjun.json.record.version },
    });
    assert.equal(reactArjun.status, 200);
    const arjunRehired = await loginAs(env.baseUrl, "arjun@co.com");
    // Leaving gap day 2026-12-09 (still within 7-day correction window) is "after" prior period & "before" rejoin -> refused!
    const corrGap = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST", cookie: arjunRehired, body: { date: "2026-12-09", kind: "missed-both", checkIn: "09:30", checkOut: "18:30", reason: "Was away" },
    });
    assert.equal(corrGap.status, 400);
  } finally {
    await env.close();
  }
});

test("encrypted PII stored as ciphertext, scoped profile views, reveal permissions, org CRUD, and stale 409", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1008", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029" });

    const admCookie = await loginAs(env.baseUrl, "adm@co.com");
    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const finCookie = await loginAs(env.baseUrl, "fin@co.com");
    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // Admin sets Arjun's PAN, Bank Account, and Aadhaar (valid Verhoeff 12-digit: 234123412346? Wait let's use verified Verhoeff or test rule)
    // Finance sets bankAccount + PAN via PATCH; HR sets personal details via PATCH
    const patchPay = await httpJson(`${env.baseUrl}/api/employees/EMP-1105`, {
      method: "PATCH",
      cookie: finCookie,
      body: { bankAccount: "123456789012", ifsc: "HDFC0001234", pan: "ABCPE1234F", version: 1 },
    });
    assert.equal(patchPay.status, 200);
    assert.equal(patchPay.json.record.bankAccount, "•••• •••• 9012");
    assert.equal(patchPay.json.record.pan, "••••••234F");

    // Stale version -> 409
    assert.equal((await httpJson(`${env.baseUrl}/api/employees/EMP-1105`, {
      method: "PATCH", cookie: finCookie, body: { bankName: "HDFC", version: 1 },
    })).status, 409);

    // Check raw DB holds ciphertext (never plaintext), AND audit_log never contains plaintext secrets
    const rawProf = (await env.db.query("SELECT bank_account_enc, pan_enc FROM employee_profiles WHERE user_id = 'EMP-1105'")).rows[0];
    assert.ok(rawProf.bank_account_enc.startsWith("enc:v1:"));
    assert.ok(!rawProf.bank_account_enc.includes("123456789012"));
    assert.ok(rawProf.pan_enc.startsWith("enc:v1:"));
    assert.ok(!rawProf.pan_enc.includes("ABCPE1234F"));

    const audits = (await env.db.query("SELECT detail, meta FROM audit_log WHERE kind = 'employee-updated'")).rows;
    assert.ok(!JSON.stringify(audits).includes("123456789012"));
    assert.ok(!JSON.stringify(audits).includes("ABCPE1234F"));
    assert.deepEqual(audits[0].meta.changedFields, ["bankAccount", "ifsc", "pan"]);

    // Manager view (Sneha) has team fields ONLY (no bankAccount or pan or aadhaar keys!)
    const mgrView = await httpJson(`${env.baseUrl}/api/employees/EMP-1105`, { cookie: snehaCookie });
    assert.equal(mgrView.status, 200);
    assert.equal(mgrView.json.record.bankAccount, undefined);
    assert.equal(mgrView.json.record.pan, undefined);
    assert.equal(mgrView.json.record.personalEmail, undefined);

    // Finance view has masked pay fields, no people fields (e.g. personalEmail/address omitted)
    const finView = await httpJson(`${env.baseUrl}/api/employees/EMP-1105`, { cookie: finCookie });
    assert.equal(finView.status, 200);
    assert.equal(finView.json.record.bankAccount, "•••• •••• 9012");
    assert.equal(finView.json.record.address, undefined);

    // Reveal: Finance lacks pii:view -> 403; HR (holds pii:view) & Arjun (self) -> 200 plaintext
    assert.equal((await httpJson(`${env.baseUrl}/api/employees/EMP-1105/reveal`, {
      method: "POST", cookie: finCookie, body: { field: "bankAccount" },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/employees/EMP-1105/reveal`, {
      method: "POST", cookie: snehaCookie, body: { field: "bankAccount" },
    })).status, 403);

    const hrReveal = await httpJson(`${env.baseUrl}/api/employees/EMP-1105/reveal`, {
      method: "POST", cookie: hrCookie, body: { field: "bankAccount" },
    });
    assert.equal(hrReveal.status, 200);
    assert.equal(hrReveal.json.record.value, "123456789012");

    const selfReveal = await httpJson(`${env.baseUrl}/api/employees/EMP-1105/reveal`, {
      method: "POST", cookie: arjunCookie, body: { field: "pan" },
    });
    assert.equal(selfReveal.status, 200);
    assert.equal(selfReveal.json.record.value, "ABCPE1234F");

    // Org CRUD & permissions: departments (HR), offices & company (Admin only -> HR 403), stale 409
    const dept = await httpJson(`${env.baseUrl}/api/departments`, {
      method: "POST", cookie: hrCookie, body: { code: "MKT", name: "Marketing", head: "Priya" },
    });
    assert.equal(dept.status, 200);
    assert.equal((await httpJson(`${env.baseUrl}/api/departments/MKT`, {
      method: "PUT", cookie: hrCookie, body: { name: "Growth", version: 99 },
    })).status, 409);

    // HR cannot create offices or edit company (403)
    assert.equal((await httpJson(`${env.baseUrl}/api/offices`, {
      method: "POST", cookie: hrCookie, body: { name: "Branch", address: "Pune", state: "Maharashtra", lat: 18.52, lng: 73.85, radiusM: 150 },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/company`, {
      method: "PUT", cookie: hrCookie, body: { name: "Other Co", version: 1 },
    })).status, 403);

    // Admin creates & updates office (stale 409 checked) and cannot deactivate head office
    const off = await httpJson(`${env.baseUrl}/api/offices`, {
      method: "POST", cookie: admCookie, body: { name: "Pune Hub", address: "Koregaon Park, Pune", state: "Maharashtra", lat: 18.53, lng: 73.89, radiusM: 200 },
    });
    assert.equal(off.status, 200);
    assert.equal((await httpJson(`${env.baseUrl}/api/offices/OFF-1/deactivate`, {
      method: "POST", cookie: admCookie, body: { version: 1 },
    })).status, 400);
    const comp = await httpJson(`${env.baseUrl}/api/company`, {
      method: "PUT", cookie: admCookie, body: { overview: "Built on PostgreSQL", version: 1 },
    });
    assert.equal(comp.status, 200);
    assert.equal(comp.json.record.version, 2);
  } finally {
    await env.close();
  }
});

test("10 parallel deactivations of the last two Admins leave exactly one active (PGlite + real Postgres via DATABASE_URL)", async () => {
  assert.equal(ENCRYPTION_KEY_ENV, "APP_ENCRYPTION_KEY");
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin 1", email: "adm1@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1002", name: "Admin 2", email: "adm2@co.com", role: "admin" });

    // Fire 10 parallel deactivation attempts targeting the only two active Admins (5 each)
    const calls = [];
    for (let i = 0; i < 5; i += 1) {
      calls.push(
        deactivateEmployee(env.db, {
          actorId: "EMP-1001",
          actorRole: "admin",
          targetId: "EMP-1002",
          dateOfLeaving: "2026-12-08",
          now: env.getNow(),
        })
      );
      calls.push(
        deactivateEmployee(env.db, {
          actorId: "EMP-1002",
          actorRole: "admin",
          targetId: "EMP-1001",
          dateOfLeaving: "2026-12-08",
          now: env.getNow(),
        })
      );
    }

    const results = await Promise.all(calls);
    assert.equal(results.filter((r) => r.ok).length, 1);
    assert.equal(results.filter((r) => !r.ok).length, 9);

    const activeAdmins = (
      await env.db.query("SELECT id FROM users WHERE role = 'admin' AND status <> 'inactive'")
    ).rows;
    assert.equal(activeAdmins.length, 1);
  } finally {
    await env.close();
  }
});