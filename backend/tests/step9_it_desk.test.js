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
import { decidePlaceChange } from "../src/places.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s9-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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
    withCred = true,
    password = "UserStrongPass#2026",
  }
) {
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
  if (withCred) {
    const cred = await hashPassword(password);
    await db.query(
      `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, FALSE, 0, 'test', $7)`,
      [id, cred.salt, cred.hash, cred.algo, cred.iterations, status === "inactive" ? "disabled" : "active", nowIso]
    );
  }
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

// ---------- Fix 0: withTxRetry 20-100 ms jitter + 409 after retries ----------

test("Fix 0: withTxRetry waits 20-100ms random jitter before each retry and returns 409 after last attempt", async () => {
  const delays = [];
  let count = 0;
  const val = await withTxRetry(
    async () => {
      count += 1;
      if (count <= 2) {
        const err = new Error("deadlock");
        err.code = "40P01";
        throw err;
      }
      return "ok";
    },
    3,
    async (ms) => {
      delays.push(ms);
    }
  );
  assert.equal(val, "ok");
  assert.equal(delays.length, 2);
  for (const ms of delays) {
    assert.ok(ms >= 20 && ms <= 100, `Expected jitter in 20..100ms, got ${ms}`);
  }

  // Real sleep timing check across 2 retries (>= 35ms total) and 409 after exhaustion.
  const t0 = Date.now();
  let tries = 0;
  await assert.rejects(
    () =>
      withTxRetry(async () => {
        tries += 1;
        const err = new Error("serialization");
        err.code = "40001";
        throw err;
      }),
    (e) => e instanceof TransactionConflictError && e.httpStatus === 409 && e.message === "Please try again."
  );
  assert.equal(tries, 4);
  assert.ok(Date.now() - t0 >= 50, "Expected real jitter waits across 3 retries");
});

// ---------- 1. IT ticket lifecycle, account-prepare, activity review, SLA & inbox ----------

test("IT desk: ticket lifecycle, prepareNewAccount, activity review, SLA, role permissions & stale 409", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "E-ADM1", name: "Admin 1", email: "adm1@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-ADM2", name: "Admin 2", email: "adm2@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-IT", name: "IT Ops", email: "it@co.com", role: "it", department: "ENG" });
    await seedUser(env.db, { id: "E-EMP", name: "Emp", email: "emp@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "E-NEW", name: "New Hire", email: "newhire@pending.local", role: "emp", withCred: false });

    const adm1Req = await loginAgent(env.baseUrl, "adm1@co.com");
    const adm2Req = await loginAgent(env.baseUrl, "adm2@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const empReq = await loginAgent(env.baseUrl, "emp@co.com");

    // 1. SLA settings (Admin only, IT gets 403).
    assert.equal((await itReq("PUT", "/api/it/sla", { high: 6 })).status, 403);
    const curSla = await itReq("GET", "/api/it/sla");
    assert.equal(curSla.status, 200);
    const updSla = await adm1Req("PUT", "/api/it/sla", { high: 6, version: curSla.data.record.version });
    assert.equal(updSla.status, 200);
    assert.equal(updSla.data.record.high, 6);
    assert.equal((await adm1Req("PUT", "/api/it/sla", { high: 5, version: curSla.data.record.version })).status, 409);

    // 2. Non-sensitive issue ticket: Emp raises -> IT assigns & resolves -> lands on activity review -> Admin marks reviewed.
    const t1 = await empReq("POST", "/api/it/requests", {
      type: "it-issue",
      title: "VPN drops every 5 mins",
      priority: "normal",
    });
    assert.equal(t1.status, 200);
    const r1 = t1.data.record;
    assert.equal(r1.state, "open");
    assert.equal((await empReq("POST", `/api/it/requests/${r1.id}/assign`, { assigneeId: "E-IT" })).status, 403);

    const asg1 = await itReq("POST", `/api/it/requests/${r1.id}/assign`, { assigneeId: "E-IT", version: r1.version });
    assert.equal(asg1.status, 200);
    assert.equal(asg1.data.record.state, "in-progress");

    const cmt1 = await empReq("POST", `/api/it/requests/${r1.id}/comments`, { note: "Tried rebooting router" });
    assert.equal(cmt1.status, 200);

    // Submitting non-sensitive ticket for approval refused (400).
    assert.equal(
      (await itReq("POST", `/api/it/requests/${r1.id}/submit`, { version: cmt1.data.record.version })).status,
      400
    );

    const res1 = await itReq("POST", `/api/it/requests/${r1.id}/resolve`, {
      note: "Updated VPN profile",
      version: cmt1.data.record.version,
    });
    assert.equal(res1.status, 200);
    assert.equal(res1.data.record.state, "done");

    // Activity review check (IT/Emp get 403; Admin reviews once + idempotent retry).
    assert.equal((await itReq("GET", "/api/it/activity")).status, 403);
    const actList = await adm1Req("GET", "/api/it/activity?reviewed=false");
    assert.equal(actList.status, 200);
    assert.ok(actList.data.record.activities.length >= 1);
    const ia = actList.data.record.activities.find((a) => a.requestId === r1.id);
    const revOk = await adm1Req("POST", `/api/it/activity/${ia.id}/review`, { version: ia.version });
    assert.equal(revOk.status, 200);
    assert.equal(revOk.data.record.reviewedBy, "E-ADM1");
    assert.equal((await adm1Req("POST", `/api/it/activity/${ia.id}/review`, { version: revOk.data.record.version })).status, 200);

    // 3. New-account prepare & sensitive approval flow + Admin inbox visibility.
    const na = await hrReq("POST", "/api/it/new-account", { personId: "E-NEW" });
    assert.equal(na.status, 200);
    const naAsg = await itReq("POST", `/api/it/requests/${na.data.record.id}/assign`, {
      assigneeId: "E-IT",
      version: na.data.record.version,
    });
    assert.equal(naAsg.status, 200);

    // Submitting before prepare refused.
    assert.equal((await itReq("POST", `/api/it/requests/${na.data.record.id}/submit`)).status, 400);
    // Preparing admin role when HR raised request refused (403).
    assert.equal(
      (
        await itReq("POST", `/api/it/requests/${na.data.record.id}/prepare`, {
          role: "admin",
          email: "newhire@co.com",
          department: "ENG",
          startDate: "2026-12-10",
          version: naAsg.data.record.version,
        })
      ).status,
      403
    );

    const prep = await itReq("POST", `/api/it/requests/${na.data.record.id}/prepare`, {
      role: "emp",
      email: "newhire@co.com",
      department: "ENG",
      startDate: "2026-12-10",
      version: naAsg.data.record.version,
    });
    assert.equal(prep.status, 200);
    assert.equal(prep.data.record.prepared.email, "newhire@co.com");

    const subNa = await itReq("POST", `/api/it/requests/${na.data.record.id}/submit`, {
      version: prep.data.record.version,
    });
    assert.equal(subNa.status, 200);
    assert.equal(subNa.data.record.state, "awaiting-approval");

    // IT cannot decide (403); HR cannot decide (403); Admin sees in /api/inbox and approves!
    assert.equal((await itReq("POST", `/api/it/requests/${na.data.record.id}/decide`, { decision: "approve" })).status, 403);
    assert.equal((await hrReq("POST", `/api/it/requests/${na.data.record.id}/decide`, { decision: "approve" })).status, 403);

    const admInbox = await adm1Req("GET", "/api/inbox");
    assert.equal(admInbox.status, 200);
    assert.equal(admInbox.data.record.counts.toDecide.byType.it, 1);
    assert.equal(admInbox.data.record.toDecide[0].id, na.data.record.id);

    // Stale version on decide -> 409.
    assert.equal(
      (await adm1Req("POST", `/api/it/requests/${na.data.record.id}/decide`, { decision: "approve", version: 99 })).status,
      409
    );

    const appNa = await adm1Req("POST", `/api/it/requests/${na.data.record.id}/decide`, {
      decision: "approve",
      version: subNa.data.record.version,
    });
    assert.equal(appNa.status, 200);
    assert.equal(appNa.data.record.state, "approved");

    // Idempotent approve repeat -> 200.
    assert.equal(
      (await adm2Req("POST", `/api/it/requests/${na.data.record.id}/decide`, { decision: "approve", version: appNa.data.record.version })).status,
      200
    );

    const newHireRow = (await env.db.query("SELECT email, department FROM users WHERE id = 'E-NEW'")).rows[0];
    assert.equal(newHireRow.email, "newhire@co.com");
    assert.equal(newHireRow.department, "ENG");
  } finally {
    await env.close();
  }
});

// ---------- 2. Place change <-> IT link: 10 parallel approves & symmetric close ----------

test("Place change <-> IT link: 10 parallel approves create 1 linked IT request, closing either side updates other", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-IT", name: "IT Ops", email: "it@co.com", role: "it", department: "ENG" });
    await seedUser(env.db, { id: "E-MGR", name: "Manager", email: "mgr@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-1", name: "Emp 1", email: "e1@co.com", role: "emp", managerId: "E-MGR" });
    await seedUser(env.db, { id: "E-2", name: "Emp 2", email: "e2@co.com", role: "emp", managerId: "E-MGR" });

    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const mgrReq = await loginAgent(env.baseUrl, "mgr@co.com");
    const e1Req = await loginAgent(env.baseUrl, "e1@co.com");
    const e2Req = await loginAgent(env.baseUrl, "e2@co.com");

    await hrReq("PUT", "/api/places/users/E-1/home-eligible", { homeEligible: true });
    await hrReq("PUT", "/api/places/users/E-2/home-eligible", { homeEligible: true });
    await e1Req("POST", "/api/attendance/check-in", { placeRef: "home", lat: 12.9716, lng: 77.5946, accuracyM: 20, deviceToken: "d1" });
    await e2Req("POST", "/api/attendance/check-in", { placeRef: "home", lat: 12.98, lng: 77.6, accuracyM: 20, deviceToken: "d2" });

    const reviews = (await hrReq("GET", "/api/places/review")).data.record.places;
    const h1 = reviews.find((p) => p.userId === "E-1");
    const h2 = reviews.find((p) => p.userId === "E-2");
    await hrReq("POST", `/api/places/${h1.id}/review`, { decision: "confirm", note: "OK", version: h1.version });
    await hrReq("POST", `/api/places/${h2.id}/review`, { decision: "confirm", note: "OK", version: h2.version });

    const pc1Res = await e1Req("POST", `/api/places/${h1.id}/change-requests`, { reason: "Moved A" });
    const pc2Res = await e2Req("POST", `/api/places/${h2.id}/change-requests`, { reason: "Moved B" });
    assert.equal(pc1Res.status, 200);
    assert.equal(pc2Res.status, 200);
    const pc1 = pc1Res.data.record;
    const pc2 = pc2Res.data.record;

    // 10 parallel approvals of pc1 by E-MGR -> 1 succeeds, 9 get 409 version conflict, strictly ONE linked it_requests row.
    const parApproves = await Promise.all(
      Array.from({ length: 10 }, () =>
        decidePlaceChange(env.db, {
          actorId: "E-MGR",
          actorPerms: ["places:approve"],
          changeId: pc1.id,
          decision: "approve",
          note: "Approved",
          expectedVersion: pc1.version,
          now: env.getNow(),
        })
      )
    );
    assert.equal(parApproves.filter((r) => r.ok).length, 1);
    assert.equal(parApproves.filter((r) => !r.ok).every((r) => r.httpStatus === 409), true);

    const linkedIt1 = (await env.db.query("SELECT * FROM it_requests WHERE place_change_id = $1", [pc1.id])).rows;
    assert.equal(linkedIt1.length, 1);
    const pc1Row = (await env.db.query("SELECT * FROM place_change_requests WHERE id = $1", [pc1.id])).rows[0];
    assert.equal(pc1Row.status, "waiting-it");
    assert.equal(pc1Row.it_request_id, linkedIt1[0].id);

    // Case A: Completing from Places side (pin) also closes linked IT request -> done.
    const pinned = await itReq("POST", `/api/places/change-requests/${pc1.id}/complete`, {
      how: "pin",
      lat: 13.01,
      lng: 77.61,
      note: "Pinned new flat",
      version: pc1Row.version,
    });
    assert.equal(pinned.status, 200);
    assert.equal(pinned.data.record.status, "done");
    const it1After = (await env.db.query("SELECT state FROM it_requests WHERE id = $1", [linkedIt1[0].id])).rows[0];
    assert.equal(it1After.state, "done");

    // Case B: Approve pc2, assign IT request, cancel from IT side -> place_change_requests also becomes cancelled!
    const mgrDec2 = await mgrReq("POST", `/api/places/change-requests/${pc2.id}/decide`, {
      decision: "approve",
      note: "OK",
      version: pc2.version,
    });
    assert.equal(mgrDec2.status, 200);
    const itId2 = mgrDec2.data.record.itRequestId;
    assert.ok(itId2);

    const itCancel = await itReq("POST", `/api/it/requests/${itId2}/cancel`, { reason: "Duplicate moved back" });
    assert.equal(itCancel.status, 200);
    const pc2After = (await env.db.query("SELECT status FROM place_change_requests WHERE id = $1", [pc2.id])).rows[0];
    assert.equal(pc2After.status, "cancelled");
  } finally {
    await env.close();
  }
});

// ---------- 3. Offboarding: idempotent on deactivation, live holdings, item-by-item close ----------

test("Offboarding: deactivation opens 1 request with live holdings, idempotent retry, item-by-item close", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-IT", name: "IT Ops", email: "it@co.com", role: "it", department: "ENG" });
    await seedUser(env.db, { id: "E-LEAV", name: "Leaver", email: "leav@co.com", role: "emp", department: "ENG" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const leavReq = await loginAgent(env.baseUrl, "leav@co.com");

    // Give E-LEAV: 1 fixed asset, 1 access card in stock, 1 licence seat, 1 device (check-in), and 1 permission override.
    const asset = (await itReq("POST", "/api/assets", { category: "laptop", name: "Leaver Laptop" })).data.record;
    const asgAsset = (await itReq("POST", `/api/assets/${asset.id}/assign`, { personId: "E-LEAV", version: asset.version })).data.record;

    await itReq("POST", "/api/stock/locations", { id: "store-a", name: "Store A" });
    const card = (await itReq("POST", "/api/stock/items", { name: "Badge", category: "it", itemKind: "access-card" })).data.record;
    await itReq("POST", "/api/stock/opening", { itemId: card.id, locationId: "store-a", qty: 5 });
    await itReq("POST", "/api/stock/movements", { itemId: card.id, kind: "issue", qty: 1, locationId: "store-a", toPersonId: "E-LEAV", reason: "Badge" });

    const lic = (await itReq("POST", "/api/licences", { software: "Figma Pro", seats: 5, renewalDate: "2027-01-01" })).data.record;
    const seat = (await itReq("POST", `/api/licences/${lic.id}/assign`, { personId: "E-LEAV" })).data.record;

    await leavReq("POST", "/api/attendance/check-in", { placeRef: "OFF-1", lat: 12.9716, lng: 77.5946, accuracyM: 20, deviceToken: "dev-leav-1" });
    await admReq("PUT", "/rbac/users/E-LEAV/overrides", { grants: ["reports:view"], denies: [] });

    // Deactivate E-LEAV -> auto-opens 1 offboarding request; manual retry returns same open id.
    const empBefore = (await admReq("GET", "/api/employees/E-LEAV")).data.record;
    const deact = await hrReq("POST", "/api/employees/E-LEAV/deactivate", { dateOfLeaving: "2026-06-15", version: empBefore.version });
    assert.equal(deact.status, 200);
    const offId = deact.data.record.offboardingId;
    assert.ok(offId);

    const retryOpen = await hrReq("POST", "/api/it/offboarding", { personId: "E-LEAV" });
    assert.equal(retryOpen.status, 200);
    assert.equal(retryOpen.data.record.id, offId);

    // Inspect offboarding live holdings (must show 1 asset, 1 stock card, 1 licence seat, 1 device).
    const offDetail = await itReq("GET", `/api/it/requests/${offId}`);
    assert.equal(offDetail.status, 200);
    assert.equal(offDetail.data.record.holdings.assets.length, 1);
    assert.equal(offDetail.data.record.holdings.stock.length, 1);
    assert.equal(offDetail.data.record.holdings.licences.length, 1);
    assert.equal(offDetail.data.record.holdings.devices.length, 1);

    // Assign offboarding to E-IT.
    const asgOff = await itReq("POST", `/api/it/requests/${offId}/assign`, { assigneeId: "E-IT", version: offDetail.data.record.version });
    assert.equal(asgOff.status, 200);

    // Cannot tick return-assets or revoke-licences while still held.
    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/return-assets/tick`)).status, 409);
    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/revoke-licences/tick`)).status, 409);

    // Return asset + card -> tick return-assets; revoke seat -> tick revoke-licences; clear-devices -> done.
    await itReq("POST", `/api/assets/${asset.id}/return`, { version: asgAsset.version });
    await itReq("POST", "/api/stock/movements", { itemId: card.id, kind: "return", qty: 1, locationId: "store-a", toPersonId: "E-LEAV", reason: "Returned" });
    await itReq("POST", `/api/licences/seats/${seat.id}/revoke`, { version: seat.version });

    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/return-assets/tick`)).status, 200);
    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/revoke-licences/tick`)).status, 200);
    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/clear-devices/tick`)).status, 200);
    assert.equal((await env.db.query("SELECT * FROM user_devices WHERE user_id = 'E-LEAV'")).rows.length, 0);

    // disable-signin & remove-overrides need Admin approval first.
    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/disable-signin/tick`)).status, 409);
    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/remove-overrides/tick`)).status, 409);

    await itReq("POST", `/api/it/requests/${offId}/submit`);
    await admReq("POST", `/api/it/requests/${offId}/decide`, { decision: "approve" });

    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/remove-overrides/tick`)).status, 200);
    assert.equal((await itReq("POST", `/api/it/requests/${offId}/checklist/disable-signin/tick`)).status, 200);

    // Resolve offboarding -> done!
    const doneOff = await itReq("POST", `/api/it/requests/${offId}/resolve`, { note: "All offboarding steps completed" });
    assert.equal(doneOff.status, 200);
    assert.equal(doneOff.data.record.state, "done");
  } finally {
    await env.close();
  }
});

// ---------- 4. Unlock requests: one-open rule, permissions, approval clears lockout & inbox ----------

test("Unlock requests: 5 failed logins lock, one-open request rule, inbox visibility, approval clears lockout", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it", department: "ENG" });
    await seedUser(env.db, { id: "E-LOCK", name: "Locked User", email: "locked@co.com", role: "emp" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");

    // Lock E-LOCK via 5 wrong passwords.
    for (let i = 0; i < 5; i += 1) {
      await fetch(`${env.baseUrl}/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "locked@co.com", password: "WrongPassword#99" }),
      });
    }
    const lockedRes = await fetch(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "locked@co.com", password: "UserStrongPass#2026" }),
    });
    assert.equal(lockedRes.status, 423);

    // Locked person asks for unlock -> public endpoint always answers 202; one-open rule keeps only 1 row.
    const ul1 = await fetch(`${env.baseUrl}/auth/unlock-request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "locked@co.com", reason: "Caps lock was on" }),
    });
    assert.equal(ul1.status, 202);
    const ul1Json = await ul1.json();
    assert.deepEqual(ul1Json, { ok: true, message: "If this account is locked, IT has been told." });

    const ul2 = await fetch(`${env.baseUrl}/auth/unlock-request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "locked@co.com", reason: "Retry" }),
    });
    assert.equal(ul2.status, 202);

    // IT cannot list or decide unlock requests (403); Admin sees 1 request in /api/it/unlock-requests AND /api/inbox!
    assert.equal((await itReq("GET", "/api/it/unlock-requests")).status, 403);
    const admUls = await admReq("GET", "/api/it/unlock-requests");
    assert.equal(admUls.status, 200);
    assert.equal(admUls.data.record.requests.length, 1);
    const ulRec = admUls.data.record.requests[0];
    const ulId = ulRec.id;
    assert.equal((await itReq("POST", `/api/it/unlock-requests/${ulId}/decide`, { decision: "approve" })).status, 403);

    const admInbox = await admReq("GET", "/api/inbox");
    assert.equal(admInbox.data.record.counts.toDecide.byType.unlock, 1);

    // Stale version -> 409; approve clears lockout and audits account-unlocked!
    assert.equal(
      (await admReq("POST", `/api/it/unlock-requests/${ulId}/decide`, { decision: "approve", version: 99 })).status,
      409
    );
    const appUl = await admReq("POST", `/api/it/unlock-requests/${ulId}/decide`, {
      decision: "approve",
      version: ulRec.version,
    });
    assert.equal(appUl.status, 200);
    assert.equal(appUl.data.record.status, "unlocked");

    // Idempotent repeat -> 200.
    assert.equal(
      (await admReq("POST", `/api/it/unlock-requests/${ulId}/decide`, { decision: "approve", version: appUl.data.record.version })).status,
      200
    );

    // User can immediately sign in now!
    const okLogin = await fetch(`${env.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "locked@co.com", password: "UserStrongPass#2026" }),
    });
    assert.equal(okLogin.status, 200);

    const unlockAudit = (await env.db.query("SELECT * FROM audit_log WHERE kind = 'account-unlocked' AND user_id = 'E-LOCK'")).rows;
    assert.equal(unlockAudit.length, 1);
  } finally {
    await env.close();
  }
});