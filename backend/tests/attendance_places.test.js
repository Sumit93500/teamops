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
import { checkIn, computeDaySummary } from "../src/attendance.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 4, 0, 0)) {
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

async function seedUser(db, { id, name, email, role, department = "ENG", managerId = null, password = "UserStrongPass#2026" }) {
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

test("punch rules: open-session guard, 60s repeat debounce, max sessions, device limit, and permission check", async () => {
  // 2026-12-08 09:30 IST = 04:00 UTC
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "admin@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp" });

    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // Set maxSessions = 2 via HR
    const setRes = await httpJson(`${env.baseUrl}/api/places/settings`, {
      method: "PUT",
      cookie: hrCookie,
      body: { maxSessions: 2 },
    });
    assert.equal(setRes.status, 200);
    assert.equal(setRes.json.record.maxSessions, 2);

    // Punch without deviceToken is refused (400, field deviceToken)
    const missingTokenIn = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head" },
    });
    assert.equal(missingTokenIn.status, 400);
    assert.equal(missingTokenIn.json.field, "deviceToken");

    const missingTokenOut = await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: {},
    });
    assert.equal(missingTokenOut.status, 400);
    assert.equal(missingTokenOut.json.field, "deviceToken");

    // Check-out without an open session fails
    const noOut = await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { deviceToken: "dev-token-1" },
    });
    assert.equal(noOut.status, 400);

    // Check-in session 1 on device 1
    const in1 = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-token-1" },
    });
    assert.equal(in1.status, 200);
    assert.equal(in1.json.record.day.sessions.length, 1);

    // Double-tapped check-in within 60s -> 200 "already recorded" (NOT 409) and stays at 1 session
    env.advanceMs(15_000);
    const doubleTapIn = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-token-1" },
    });
    assert.equal(doubleTapIn.status, 200);
    assert.equal(doubleTapIn.json.record.alreadyRecorded, true);
    assert.equal(doubleTapIn.json.record.day.sessions.length, 1);

    // Check-out within 60s of check-in -> 200 "already recorded" and changes nothing
    env.advanceMs(10_000);
    const soonOut = await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { deviceToken: "dev-token-1" },
    });
    assert.equal(soonOut.status, 200);
    assert.equal(soonOut.json.record.alreadyRecorded, true);
    assert.match(soonOut.json.record.message, /already recorded/i);
    assert.equal(soonOut.json.record.day.sessions[0].out, null);

    // After 60s, second check-in while open -> 409 open-session
    env.advanceMs(60_000);
    const dupIn = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-token-1" },
    });
    assert.equal(dupIn.status, 409);

    // Advance 90m and check out with a DIFFERENT device (dev-token-2): flags device-changed
    env.advanceMs(90 * 60_000);
    const out1 = await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { deviceToken: "dev-token-2" },
    });
    assert.equal(out1.status, 200);
    assert.ok(out1.json.record.session.flags.includes("device-changed"));

    // Double-tapped check-out within 60s (now no open session) -> 200 "already recorded" (NOT 400)
    env.advanceMs(15_000);
    const doubleTapOut = await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { deviceToken: "dev-token-2" },
    });
    assert.equal(doubleTapOut.status, 200);
    assert.equal(doubleTapOut.json.record.alreadyRecorded, true);
    assert.equal(doubleTapOut.json.record.day.sessions.length, 1);

    // Immediate re-check-in within 60s of check-out -> 200 "already recorded" and stays at 1 session
    env.advanceMs(15_000);
    const soonIn2 = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-token-1" },
    });
    assert.equal(soonIn2.status, 200);
    assert.equal(soonIn2.json.record.alreadyRecorded, true);
    assert.equal(soonIn2.json.record.day.sessions.length, 1);

    // Advance 30m: 3rd device refused by device limit (MAX_DEVICES = 2)
    env.advanceMs(30 * 60_000);
    const dev3 = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-token-3" },
    });
    assert.equal(dev3.status, 403);

    // Session 2 succeeds on dev-token-1, then closes
    const in2 = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-token-1" },
    });
    assert.equal(in2.status, 200);
    env.advanceMs(60 * 60_000);
    const out2 = await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { deviceToken: "dev-token-1" },
    });
    assert.equal(out2.status, 200);
    assert.equal(out2.json.record.day.sessions.length, 2);

    // Session 3 refused by maxSessions = 2
    env.advanceMs(5 * 60_000);
    const in3 = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", deviceToken: "dev-token-1" },
    });
    assert.equal(in3.status, 400);
    assert.match(in3.json.error, /most a day allows/i);

    // attendance:mark permission enforced (Finance denied if overridden)
    await seedUser(env.db, { id: "EMP-1008", name: "Kabir", email: "kabir@co.com", role: "fin" });
    const kabirCookie = await loginAs(env.baseUrl, "kabir@co.com");
    await env.db.query(
      "UPDATE permissions SET overridable = TRUE WHERE id = 'attendance:mark'"
    );
    await setPermissionOverrides(env.db, {
      actorId: "EMP-1001",
      targetUserId: "EMP-1008",
      grants: [],
      denies: ["attendance:mark"],
    });
    const deniedPunch = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: kabirCookie,
      body: { placeRef: "head", deviceToken: "dev-kabir-1" },
    });
    assert.equal(deniedPunch.status, 403);
  } finally {
    await env.close();
  }
});

test("worked minutes with gaps and break (not double-deducted), late/early, and no-sessions day fallback", async () => {
  // Pure summary check: 60-min break
  const continuous = computeDaySummary([{ in: "09:30", out: "18:30" }], { startMin: 570, endMin: 1110, graceMin: 15, breakMin: 60 });
  assert.equal(continuous.workedMinutes, 480); // 540 - 60 break

  const smallGap = computeDaySummary(
    [{ in: "09:50", out: "13:00" }, { in: "13:20", out: "18:00" }],
    { startMin: 570, endMin: 1110, graceMin: 15, breakMin: 60 }
  );
  // Session sum = 190 + 280 = 470, gap = 20, remaining break = 60 - 20 = 40 -> 430
  assert.equal(smallGap.workedMinutes, 430);
  assert.equal(smallGap.lateMinutes, 20); // 09:50 vs 09:30 (past 09:45 grace)
  assert.equal(smallGap.earlyMinutes, 30); // 18:00 vs 18:30

  const fullGap = computeDaySummary(
    [{ in: "09:30", out: "13:00" }, { in: "14:15", out: "18:30" }],
    { startMin: 570, endMin: 1110, graceMin: 15, breakMin: 60 }
  );
  // Session sum = 210 + 255 = 465, gap = 75 >= 60 break -> break NOT deducted twice
  assert.equal(fullGap.workedMinutes, 465);
  assert.equal(fullGap.lateMinutes, 0);
  assert.equal(fullGap.earlyMinutes, 0);

  // End-to-end DB + API check for day with no sessions reading as 1 session from first_in/last_out
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp" });
    const cookie = await loginAs(env.baseUrl, "arjun@co.com");
    await env.db.query(
      `INSERT INTO attendance_days (user_id, work_date, first_in, last_out, worked_minutes, late_minutes, early_minutes)
       VALUES ('EMP-1105', '2026-12-01', '09:30', '18:30', 540, 0, 0)`
    );
    const legacyDay = await httpJson(`${env.baseUrl}/api/attendance/days/2026-12-01`, { cookie });
    assert.equal(legacyDay.status, 200);
    assert.equal(legacyDay.json.record.sessions.length, 1);
    assert.equal(legacyDay.json.record.sessions[0].in, "09:30");
    assert.equal(legacyDay.json.record.sessions[0].out, "18:30");
  } finally {
    await env.close();
  }
});

test("location 3-dp rounding, no-location flag, outside-radius flag (review) and 403 refusal (block)", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp" });
    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // Set office mode = review
    await httpJson(`${env.baseUrl}/api/places/settings`, {
      method: "PUT",
      cookie: hrCookie,
      body: { mode: { office: "review" } },
    });

    // Full-precision reading ~600m away from OFF-1 (28.4523, 77.0723)
    const farLat = 28.4577123;
    const farLng = 77.0723456;
    const revIn = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", lat: farLat, lng: farLng, accuracyM: 24, deviceToken: "dev-token-1" },
    });
    assert.equal(revIn.status, 200);
    const sess = revIn.json.record.session;
    assert.ok(sess.flags.includes("outside-place"));
    assert.ok(sess.outsideByM > 0);
    // Only 3-dp rounded coordinates stored in DB
    assert.equal(sess.lat, 28.458);
    assert.equal(sess.lng, 77.072);
    assert.notEqual(sess.lat, farLat);
    assert.equal(sess.accuracyM, 20);

    // Check out with no location -> allowed, flagged no-location
    env.advanceMs(60 * 60_000);
    const noLocOut = await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { deviceToken: "dev-token-1" },
    });
    assert.equal(noLocOut.status, 200);
    assert.ok(noLocOut.json.record.session.flags.includes("no-location"));

    // Switch office mode = block -> outside radius refused 403
    await httpJson(`${env.baseUrl}/api/places/settings`, {
      method: "PUT",
      cookie: hrCookie,
      body: { mode: { office: "block" } },
    });
    env.advanceMs(5 * 60_000);
    const blocked = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "head", lat: farLat, lng: farLng, accuracyM: 15, deviceToken: "dev-token-1" },
    });
    assert.equal(blocked.status, 403);
    assert.match(blocked.json.error, /outside/i);
  } finally {
    await env.close();
  }
});

test("home first-capture accuracy, HR reject voids place & flags sessions, and temporary place date window", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0)); // 2026-12-08 IST
  try {
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029" });

    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // Home refused until HR enables it
    const homeBlocked = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "home", lat: 28.5, lng: 77.1, accuracyM: 15, deviceToken: "dev-token-1" },
    });
    assert.equal(homeBlocked.status, 403);

    await httpJson(`${env.baseUrl}/api/places/users/EMP-1105/home-eligible`, {
      method: "PUT",
      cookie: hrCookie,
      body: { homeEligible: true },
    });

    // First capture with accuracy > 50m refused
    const badAcc = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "home", lat: 28.500012, lng: 77.100012, accuracyM: 80, deviceToken: "dev-token-1" },
    });
    assert.equal(badAcc.status, 400);

    // First capture with accuracy <= 50m succeeds, saves 5-dp point, queues HR review
    const goodHome = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "home", lat: 28.500014, lng: 77.100014, accuracyM: 25, deviceToken: "dev-token-1" },
    });
    assert.equal(goodHome.status, 200);
    const savedHome = goodHome.json.record.capturedPlace;
    assert.equal(savedHome.lat, 28.50001);
    assert.equal(savedHome.lng, 77.10001);
    assert.equal(savedHome.review.status, "waiting");

    env.advanceMs(30 * 60_000);
    await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { lat: 28.500014, lng: 77.100014, accuracyM: 25, deviceToken: "dev-token-1" },
    });

    // HR rejects home capture -> voids place and flags session
    const rejectRes = await httpJson(`${env.baseUrl}/api/places/${savedHome.id}/review`, {
      method: "POST",
      cookie: hrCookie,
      body: { decision: "reject", note: "Wrong neighbourhood", version: savedHome.version },
    });
    assert.equal(rejectRes.status, 200);
    assert.equal(rejectRes.json.record.state, "voided");
    assert.equal(rejectRes.json.record.flaggedSessions, 1);

    const todayAfter = await httpJson(`${env.baseUrl}/api/attendance/today`, { cookie: arjunCookie });
    assert.ok(todayAfter.json.record.sessions[0].flags.includes("place-rejected"));

    // Voided home cannot be used for check-in
    env.advanceMs(5 * 60_000);
    const voidedPunch = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "home", lat: 28.500014, lng: 77.100014, accuracyM: 25, deviceToken: "dev-token-1" },
    });
    assert.equal(voidedPunch.status, 403);

    // Temporary place (CI3): no new pending rows via old route; pre-existing pending row still decides -> date window enforced
    const legacyDenied = await httpJson(`${env.baseUrl}/api/places/temporary`, {
      method: "POST",
      cookie: arjunCookie,
      body: { name: "Client Annex", from: "2026-12-10", to: "2026-12-12", reason: "Project workshop" },
    });
    assert.equal(legacyDenied.status, 410);

    await env.db.query(
      `INSERT INTO saved_places (id, user_id, type, name, state, from_date, to_date, reason, manager_id, stage, version)
       VALUES ('PL-LEG-1', 'EMP-1105', 'temporary', 'Client Annex', 'pending', '2026-12-10', '2026-12-12', 'Project workshop', 'EMP-1029', 'manager', 1)`
    );
    const tempId = "PL-LEG-1";

    // Stale version -> 409
    const staleTemp = await httpJson(`${env.baseUrl}/api/places/temporary/${tempId}/decide`, {
      method: "POST",
      cookie: snehaCookie,
      body: { decision: "approve", version: 99 },
    });
    assert.equal(staleTemp.status, 409);

    const appTemp = await httpJson(`${env.baseUrl}/api/places/temporary/${tempId}/decide`, {
      method: "POST",
      cookie: snehaCookie,
      body: { decision: "approve", version: 1 },
    });
    assert.equal(appTemp.status, 200);

    // Before 2026-12-10 (today is 2026-12-08) -> refused
    const earlyTemp = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: `temp:${tempId}`, lat: 28.6, lng: 77.2, accuracyM: 20, deviceToken: "dev-token-1" },
    });
    assert.equal(earlyTemp.status, 403);

    // Move to 2026-12-10 (re-sign in after 2 days) -> allowed
    env.setNow(Date.UTC(2026, 11, 10, 4, 0, 0));
    const arjunDay2 = await loginAs(env.baseUrl, "arjun@co.com");
    const onWindow = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunDay2,
      body: { placeRef: `temp:${tempId}`, lat: 28.6, lng: 77.2, accuracyM: 20, deviceToken: "dev-token-1" },
    });
    assert.equal(onWindow.status, 200);
  } finally {
    await env.close();
  }
});

test("change-request chain (employee -> manager -> IT armed -> expiry), one-open rule, role denials, and 409 stale version", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "admin@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1008", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1999", name: "IT", email: "it@co.com", role: "it", department: "IT" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029" });

    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const finCookie = await loginAs(env.baseUrl, "fin@co.com");
    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const itCookie = await loginAs(env.baseUrl, "it@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    await httpJson(`${env.baseUrl}/api/places/users/EMP-1105/home-eligible`, {
      method: "PUT",
      cookie: hrCookie,
      body: { homeEligible: true },
    });

    const firstIn = await httpJson(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      cookie: arjunCookie,
      body: { placeRef: "home", lat: 28.5, lng: 77.1, accuracyM: 20, deviceToken: "dev-token-1" },
    });
    const place = firstIn.json.record.capturedPlace;
    env.advanceMs(30 * 60_000);
    await httpJson(`${env.baseUrl}/api/attendance/check-out`, {
      method: "POST",
      cookie: arjunCookie,
      body: { lat: 28.5, lng: 77.1, accuracyM: 20, deviceToken: "dev-token-1" },
    });

    // Employee requests change
    const chReq = await httpJson(`${env.baseUrl}/api/places/${place.id}/change-requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { reason: "Moved to new apartment" },
    });
    assert.equal(chReq.status, 200);
    const chId = chReq.json.record.id;

    // Second open change request for same place refused (409)
    const dupCh = await httpJson(`${env.baseUrl}/api/places/${place.id}/change-requests`, {
      method: "POST",
      cookie: arjunCookie,
      body: { reason: "Duplicate request" },
    });
    assert.equal(dupCh.status, 409);

    // Role permission denials: Finance cannot decide (not manager/HR), Employee cannot pin, HR cannot complete without places:manage
    assert.equal(
      (await httpJson(`${env.baseUrl}/api/places/change-requests/${chId}/decide`, {
        method: "POST", cookie: finCookie, body: { decision: "approve", version: 1 },
      })).status,
      403
    );
    assert.equal(
      (await httpJson(`${env.baseUrl}/api/places/${place.id}/pin`, {
        method: "POST", cookie: arjunCookie, body: { lat: 28.7, lng: 77.3, note: "Self edit", version: place.version },
      })).status,
      403
    );
    assert.equal(
      (await httpJson(`${env.baseUrl}/api/places/change-requests/${chId}/complete`, {
        method: "POST", cookie: hrCookie, body: { how: "capture", note: "HR complete", version: 1 },
      })).status,
      403
    );

    // Stale version on manager approve -> 409
    assert.equal(
      (await httpJson(`${env.baseUrl}/api/places/change-requests/${chId}/decide`, {
        method: "POST", cookie: snehaCookie, body: { decision: "approve", version: 99 },
      })).status,
      409
    );

    // Manager approves -> waiting-it
    const mgrApp = await httpJson(`${env.baseUrl}/api/places/change-requests/${chId}/decide`, {
      method: "POST",
      cookie: snehaCookie,
      body: { decision: "approve", version: chReq.json.record.version },
    });
    assert.equal(mgrApp.status, 200);
    assert.equal(mgrApp.json.record.status, "waiting-it");

    // IT arms 7-day capture
    const armed = await httpJson(`${env.baseUrl}/api/places/change-requests/${chId}/complete`, {
      method: "POST",
      cookie: itCookie,
      body: { how: "capture", note: "Check in from new flat", version: mgrApp.json.record.version },
    });
    assert.equal(armed.status, 200);
    assert.equal(armed.json.record.status, "armed");
    assert.equal(armed.json.record.armedUntil, "2026-12-15");

    // Advance 8 days (re-sign in) -> reads as expired, and a new change request is now allowed
    env.setNow(Date.UTC(2026, 11, 16, 4, 0, 0));
    const arjunDay8 = await loginAs(env.baseUrl, "arjun@co.com");
    const readExpired = await httpJson(`${env.baseUrl}/api/places/change-requests/${chId}`, { cookie: arjunDay8 });
    assert.equal(readExpired.status, 200);
    assert.equal(readExpired.json.record.status, "expired");

    const chReq2 = await httpJson(`${env.baseUrl}/api/places/${place.id}/change-requests`, {
      method: "POST",
      cookie: arjunDay8,
      body: { reason: "Asking again after 7 days lapsed" },
    });
    assert.equal(chReq2.status, 200);
  } finally {
    await env.close();
  }
});

test("10 parallel check-ins produce exactly one open session (PGlite + real Postgres via DATABASE_URL)", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp" });
    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        checkIn(env.db, {
          userId: "EMP-1105",
          userPerms: ["attendance:mark"],
          placeRef: "head",
          deviceToken: "dev-token-1",
          now: env.getNow(),
        })
      )
    );
    const created = results.filter((r) => r.ok && !r.record.alreadyRecorded);
    const ignored = results.filter((r) => r.ok && r.record.alreadyRecorded);
    assert.equal(created.length, 1);
    assert.equal(ignored.length, 9);

    const openRows = await env.db.query(
      "SELECT id FROM attendance_sessions WHERE user_id = 'EMP-1105' AND out_at IS NULL"
    );
    assert.equal(openRows.rows.length, 1);
  } finally {
    await env.close();
  }
});