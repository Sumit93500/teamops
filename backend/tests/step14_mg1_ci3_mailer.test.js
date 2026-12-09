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
import { approverFor } from "../src/approvers.js";
import { capturedEmails, clearCapturedEmails, createMailer, createMemoryTransport } from "../src/mailer.js";
import { runDueScheduledReports } from "../src/jobs.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 4, 0, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s14-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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
  return { db, baseUrl, close, getNow: () => clock, setNow: (ms) => { clock = ms; } };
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
    `INSERT INTO user_offices (user_id, office_id, home_eligible) VALUES ($1, 'OFF-1', FALSE) ON CONFLICT (user_id) DO NOTHING`,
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

test("Step 14 Fix 1a+1b: mailer captures attachment metadata (no bytes) and retry skips already-sent recipients via report_runs.sent_recipients", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 2, 0, 0));
  try {
    clearCapturedEmails();
    await seedUser(env.db, { id: "USR-ADM", name: "Admin", email: "adm@test.com", role: "admin" });
    await seedUser(env.db, { id: "USR-HR", name: "HR One", email: "hr1@test.com", role: "hr" });
    const admCookie = await getCookie(env.baseUrl, "adm@test.com");

    // Custom memory mailer checks metadata capture (never bytes) and fails once on recipient 2
    const sink = [];
    const mem = createMemoryTransport(sink);
    let failSecondOnce = true;
    const flakyMailer = createMailer({
      async send(msg) {
        if (msg.to === "hr1@test.com" && failSecondOnce) {
          failSecondOnce = false;
          throw new Error("Temporary SMTP bounce on recipient 2");
        }
        return mem.send(msg);
      },
    });

    // Verify mailer strips raw bytes if passed
    await createMailer(mem).send({
      to: "probe@test.com",
      subject: "Probe",
      text: "Body only",
      attachments: [{ name: "test.csv", mime: "text/csv", size: 10, sha256: "abc", bytes: Buffer.from("secret") }],
    });
    assert.equal(sink[0].attachments.length, 1);
    assert.deepEqual(sink[0].attachments[0], { name: "test.csv", mime: "text/csv", size: 10, sha256: "abc" });
    assert.equal(sink[0].attachments[0].bytes, undefined);
    sink.length = 0;

    // Create due schedule to USR-ADM (rec 1) and USR-HR (rec 2)
    const createRes = await fetch(`${env.baseUrl}/api/report-schedules`, {
      method: "POST",
      headers: { cookie: admCookie, "content-type": "application/json" },
      body: JSON.stringify({
        name: "HC Two Recips",
        reportKind: "headcount",
        format: "csv",
        frequency: "daily",
        officeHour: 9,
        officeMinute: 0,
        recipients: ["USR-ADM", "USR-HR"],
      }),
    });
    assert.equal(createRes.status, 201);
    const { record: sched } = await createRes.json();

    // Advance to 09:01 IST and run tick 1 -> USR-ADM succeeds & checkpointed, USR-HR fails -> retry
    env.setNow(Date.UTC(2026, 11, 8, 3, 31, 0));
    const run1 = await runDueScheduledReports(env.db, { now: env.getNow(), mailer: flakyMailer, encryptionKey: TEST_KEY_HEX });
    assert.equal(run1.claimed, 1);
    assert.equal(run1.results[0].status, "retry");

    const { rows: afterTry1 } = await env.db.query(`SELECT * FROM report_runs WHERE schedule_id = $1`, [sched.id]);
    assert.equal(afterTry1.length, 1);
    assert.deepEqual(afterTry1[0].sent_recipients, ["USR-ADM"]);
    assert.equal(sink.filter((m) => m.to === "adm@test.com").length, 1);
    assert.equal(sink.filter((m) => m.to === "hr1@test.com").length, 0);

    // Tick 2 -> skips USR-ADM, sends ONLY to USR-HR, completes 'sent' with attachment metadata
    const run2 = await runDueScheduledReports(env.db, { now: env.getNow(), mailer: flakyMailer, encryptionKey: TEST_KEY_HEX });
    assert.equal(run2.claimed, 1);
    assert.equal(run2.results[0].status, "sent");

    assert.equal(sink.filter((m) => m.to === "adm@test.com").length, 1, "Recipient 1 must receive strictly 1 email");
    assert.equal(sink.filter((m) => m.to === "hr1@test.com").length, 1, "Recipient 2 receives email on retry");
    const hrMail = sink.find((m) => m.to === "hr1@test.com");
    assert.equal(hrMail.attachments.length, 1);
    assert.equal(hrMail.attachments[0].mime, "text/csv");
    assert.ok(hrMail.attachments[0].sha256.length === 64);

    const { rows: afterTry2 } = await env.db.query(`SELECT * FROM report_runs WHERE schedule_id = $1`, [sched.id]);
    assert.equal(afterTry2.length, 1);
    assert.equal(afterTry2[0].status, "sent");
    assert.deepEqual(afterTry2[0].sent_recipients, ["USR-ADM", "USR-HR"]);
  } finally {
    await env.close();
  }
});

test("Step 14 MG1: manager_flags defaults/overrides/version 409, resolver chain/cycle/10-step/away, and leave + inbox routing", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0));
  try {
    await seedUser(env.db, { id: "USR-HR", name: "HR Lead", email: "hr@test.com", role: "hr" });
    await seedUser(env.db, { id: "USR-DIR", name: "Director", email: "dir@test.com", role: "emp" });
    await seedUser(env.db, { id: "USR-M1", name: "Mgr One", email: "m1@test.com", role: "emp", managerId: "USR-DIR" });
    await seedUser(env.db, { id: "USR-EMP", name: "Emp One", email: "e1@test.com", role: "emp", managerId: "USR-M1" });

    // Inactive skip test + Cycle test + 11-hop chain test
    await seedUser(env.db, { id: "USR-INACT", name: "Old Mgr", email: "old@test.com", role: "emp", managerId: "USR-DIR", status: "inactive" });
    await seedUser(env.db, { id: "USR-SUBINACT", name: "Under Old", email: "ui@test.com", role: "emp", managerId: "USR-INACT" });

    await seedUser(env.db, { id: "USR-CYCA", name: "Cyc A", email: "ca@test.com", role: "emp" });
    await seedUser(env.db, { id: "USR-CYCB", name: "Cyc B", email: "cb@test.com", role: "emp", managerId: "USR-CYCA" });
    await env.db.query(`UPDATE users SET reporting_manager_id = 'USR-CYCB' WHERE id = 'USR-CYCA'`);

    const hrCookie = await getCookie(env.baseUrl, "hr@test.com");
    const dirCookie = await getCookie(env.baseUrl, "dir@test.com");
    const m1Cookie = await getCookie(env.baseUrl, "m1@test.com");
    const empCookie = await getCookie(env.baseUrl, "e1@test.com");

    // Default manager flag: USR-M1 and USR-DIR have active reports -> true; USR-EMP has none -> false
    const fM1 = await (await fetch(`${env.baseUrl}/api/employees/USR-M1/manager-flag`, { headers: { cookie: hrCookie } })).json();
    assert.equal(fM1.record.value, true);
    assert.equal(fM1.record.stored, false);
    assert.equal(fM1.record.version, 0);

    const fEmp = await (await fetch(`${env.baseUrl}/api/employees/USR-EMP/manager-flag`, { headers: { cookie: hrCookie } })).json();
    assert.equal(fEmp.record.value, false);

    // Self cannot toggle -> 403
    const selfSet = await fetch(`${env.baseUrl}/api/employees/USR-M1/manager-flag`, {
      method: "PUT",
      headers: { cookie: m1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ value: false, version: 0 }),
    });
    assert.equal(selfSet.status, 403);

    // Resolver direct manager -> USR-M1
    const r0 = await approverFor(env.db, "USR-EMP", "leave", "2026-12-08");
    assert.equal(r0.approverId, "USR-M1");
    assert.equal(r0.via, "manager");

    // Employee applies for unpaid leave (routes to USR-M1 initially)
    const lvRes = await fetch(`${env.baseUrl}/api/leave/requests`, {
      method: "POST",
      headers: { cookie: empCookie, "content-type": "application/json" },
      body: JSON.stringify({ type: "unpaid", from: "2026-12-10", to: "2026-12-10", reason: "Personal", acceptLossOfPay: true }),
    });
    assert.equal(lvRes.status, 200);
    const lv = (await lvRes.json()).record;

    // HR turns USR-M1 manager flag OFF -> live reroute to skip-level USR-DIR (even for already-applied leave!)
    const setOff = await fetch(`${env.baseUrl}/api/employees/USR-M1/manager-flag`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ value: false, version: 0 }),
    });
    assert.equal(setOff.status, 200);
    assert.equal((await setOff.json()).record.version, 1);

    // Stale version -> 409
    const staleSet = await fetch(`${env.baseUrl}/api/employees/USR-M1/manager-flag`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ value: true, version: 0 }),
    });
    assert.equal(staleSet.status, 409);

    // Audit recorded people-manager-set
    const flagAud = (await env.db.query(`SELECT kind FROM audit_log WHERE kind = 'people-manager-set' AND user_id = 'USR-M1'`)).rows;
    assert.equal(flagAud.length, 1);

    const rSkip = await approverFor(env.db, "USR-EMP", "leave", "2026-12-08");
    assert.equal(rSkip.approverId, "USR-DIR");
    assert.equal(rSkip.via, "skip-level");
    assert.deepEqual(rSkip.chain, [
      { id: "USR-M1", step: "not-flagged" },
      { id: "USR-DIR", step: "approver" },
    ]);

    // Inbox check: USR-M1 NO LONGER sees lv in toDecide; USR-DIR DOES!
    const m1Inbox = (await (await fetch(`${env.baseUrl}/api/inbox?scope=decide`, { headers: { cookie: m1Cookie } })).json()).record;
    assert.equal(m1Inbox.toDecide.some((x) => x.id === lv.id), false);
    const dirInbox = (await (await fetch(`${env.baseUrl}/api/inbox?scope=decide`, { headers: { cookie: dirCookie } })).json()).record;
    assert.equal(dirInbox.toDecide.some((x) => x.id === lv.id), true);

    // Unflagged M1 refused 403; self refused 403; skip-level DIR approves -> stage 'hr'
    assert.equal(
      (await fetch(`${env.baseUrl}/api/leave/requests/${lv.id}/decide`, {
        method: "POST",
        headers: { cookie: m1Cookie, "content-type": "application/json" },
        body: JSON.stringify({ decision: "approve", version: lv.version }),
      })).status,
      403
    );
    assert.equal(
      (await fetch(`${env.baseUrl}/api/leave/requests/${lv.id}/decide`, {
        method: "POST",
        headers: { cookie: empCookie, "content-type": "application/json" },
        body: JSON.stringify({ decision: "approve", version: lv.version }),
      })).status,
      403
    );
    const dirApprove = await fetch(`${env.baseUrl}/api/leave/requests/${lv.id}/decide`, {
      method: "POST",
      headers: { cookie: dirCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "approve", version: lv.version }),
    });
    assert.equal(dirApprove.status, 200);
    assert.equal((await dirApprove.json()).record.stage, "hr");

    // Away skip test: turn M1 back ON (version 1) and mark M1 on-leave -> resolver skips M1 ('away') to DIR
    await fetch(`${env.baseUrl}/api/employees/USR-M1/manager-flag`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ value: true, version: 1 }),
    });
    await env.db.query(`UPDATE users SET status = 'on-leave' WHERE id = 'USR-M1'`);
    const rAway = await approverFor(env.db, "USR-EMP", "leave", "2026-12-08");
    assert.equal(rAway.approverId, "USR-DIR");
    assert.equal(rAway.chain[0].step, "away");

    // Turn DIR OFF -> nobody left -> HR fallback
    await fetch(`${env.baseUrl}/api/employees/USR-DIR/manager-flag`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ value: false, version: 0 }),
    });
    const rHr = await approverFor(env.db, "USR-EMP", "leave", "2026-12-08");
    assert.equal(rHr.approverId, null);
    assert.equal(rHr.via, "hr");

    // Inactive manager skipped -> USR-INACT skipped to USR-DIR (re-enable DIR first)
    await fetch(`${env.baseUrl}/api/employees/USR-DIR/manager-flag`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ value: true, version: 1 }),
    });
    const rInact = await approverFor(env.db, "USR-SUBINACT", "leave", "2026-12-08");
    assert.equal(rInact.approverId, "USR-DIR");
    assert.equal(rInact.chain[0].step, "inactive");

    // Cycle safety: CYCA <-> CYCB (turn CYCB off so CYCA sees CYCB then itself -> terminates at HR)
    await fetch(`${env.baseUrl}/api/employees/USR-CYCB/manager-flag`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ value: false, version: 0 }),
    });
    const rCyc = await approverFor(env.db, "USR-CYCA", "leave", "2026-12-08");
    assert.equal(rCyc.approverId, null);
    assert.equal(rCyc.via, "hr");
    assert.deepEqual(rCyc.chain.map((x) => x.step), ["not-flagged", "requester"]);

    // 10-step depth cap: chain C0 -> C1 -> ... -> C11 where C1..C10 are unflagged, C11 is flagged -> caps at 10 -> hr
    for (let i = 11; i >= 0; i -= 1) {
      await seedUser(env.db, {
        id: `USR-C${i}`,
        name: `Chain ${i}`,
        email: `c${i}@test.com`,
        managerId: i === 11 ? null : `USR-C${i + 1}`,
      });
    }
    for (let i = 1; i <= 10; i += 1) {
      await env.db.query(`INSERT INTO manager_flags (user_id, value, set_by) VALUES ($1, FALSE, 'USR-HR')`, [`USR-C${i}`]);
    }
    await env.db.query(`INSERT INTO manager_flags (user_id, value, set_by) VALUES ('USR-C11', TRUE, 'USR-HR')`);
    const r10 = await approverFor(env.db, "USR-C0", "leave", "2026-12-08");
    assert.equal(r10.approverId, null);
    assert.equal(r10.via, "hr");
    assert.equal(r10.chain.length, 10);
  } finally {
    await env.close();
  }
});

test("Step 14 CI3: self-set temporary home lifecycle, switch, one-at-a-time (incl legacy pending), max days setting, capture/void, end early, legacy check-in, and inbox", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 0, 0)); // 2026-12-08 IST
  try {
    await seedUser(env.db, { id: "USR-HR", name: "HR Lead", email: "hr@test.com", role: "hr" });
    await seedUser(env.db, { id: "USR-MGR", name: "Mgr", email: "mgr@test.com", role: "emp" });
    await seedUser(env.db, { id: "USR-E1", name: "Emp One", email: "e1@test.com", role: "emp", managerId: "USR-MGR" });
    await seedUser(env.db, { id: "USR-E2", name: "Emp Legacy", email: "e2@test.com", role: "emp", managerId: "USR-MGR" });

    const hrCookie = await getCookie(env.baseUrl, "hr@test.com");
    const mgrCookie = await getCookie(env.baseUrl, "mgr@test.com");
    const e1Cookie = await getCookie(env.baseUrl, "e1@test.com");
    const e2Cookie = await getCookie(env.baseUrl, "e2@test.com");

    // 1. Refused on invalid payload (400) and when home_eligible switch is OFF (403)
    const noSwitch = await fetch(`${env.baseUrl}/api/places/temporary-home`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(noSwitch.status, 400);

    const noSwitchValid = await fetch(`${env.baseUrl}/api/places/temporary-home`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ name: "My PG", from: "2026-12-08", to: "2026-12-20", reason: "Relocating nearby" }),
    });
    assert.equal(noSwitchValid.status, 403);

    // 2. Old pending request still blocks new temporary home; refusing new pending route (410)
    await env.db.query(
      `INSERT INTO saved_places (id, user_id, type, name, state, from_date, to_date, reason, manager_id, stage, version)
       VALUES ('PL-OLD-PEND', 'USR-E1', 'temporary', 'Old Wait', 'pending', '2026-12-15', '2026-12-20', 'Old request', 'USR-MGR', 'manager', 1)`
    );
    await fetch(`${env.baseUrl}/api/places/users/USR-E1/home-eligible`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ homeEligible: true }),
    });
    const blockedByOldPend = await fetch(`${env.baseUrl}/api/places/temporary-home`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ name: "My PG", from: "2026-12-08", to: "2026-12-10", reason: "While working remotely" }),
    });
    assert.equal(blockedByOldPend.status, 400);
    // Decline old pending so USR-E1 is free to set temporary home
    await fetch(`${env.baseUrl}/api/places/temporary/PL-OLD-PEND/decide`, {
      method: "POST",
      headers: { cookie: mgrCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "reject", note: "No longer needed", version: 1 }),
    });

    // 3. Default temporaryMaxDays = 180 (nullable column stays NULL until changed by HR)
    const settInit = await (await fetch(`${env.baseUrl}/api/places/settings`, { headers: { cookie: hrCookie } })).json();
    assert.equal(settInit.record.temporaryMaxDays, 180);
    const dbSettNull = (await env.db.query(`SELECT temporary_max_days FROM place_settings WHERE id = 1`)).rows[0].temporary_max_days;
    assert.equal(dbSettNull, null);

    // 181 days refused by default 180 limit
    const overDefault = await fetch(`${env.baseUrl}/api/places/temporary-home`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ name: "My PG", from: "2026-12-08", to: "2027-06-07", reason: "Long stay" }), // 181 days
    });
    assert.equal(overDefault.status, 400);

    // HR updates temporaryMaxDays to 10 (invalid 400 rejected)
    assert.equal(
      (await fetch(`${env.baseUrl}/api/places/settings`, {
        method: "PUT",
        headers: { cookie: hrCookie, "content-type": "application/json" },
        body: JSON.stringify({ temporaryMaxDays: 400 }),
      })).status,
      400
    );
    const updSett = await fetch(`${env.baseUrl}/api/places/settings`, {
      method: "PUT",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ temporaryMaxDays: 10 }),
    });
    assert.equal(updSett.status, 200);
    assert.equal((await updSett.json()).record.temporaryMaxDays, 10);

    // 11 days refused under new 10-day setting; 10 days succeeds with NO manager & origin 'self'
    assert.equal(
      (await fetch(`${env.baseUrl}/api/places/temporary-home`, {
        method: "POST",
        headers: { cookie: e1Cookie, "content-type": "application/json" },
        body: JSON.stringify({ name: "My PG", from: "2026-12-08", to: "2026-12-19", reason: "Eleven days" }),
      })).status,
      400
    );
    const setRes = await fetch(`${env.baseUrl}/api/places/temporary-home`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ name: "My PG", from: "2026-12-08", to: "2026-12-18", reason: "Ten days remote" }),
    });
    assert.equal(setRes.status, 200);
    const pg = (await setRes.json()).record;
    assert.equal(pg.state, "approved");
    assert.equal(pg.origin, "self");
    assert.equal(pg.managerId, null);
    assert.equal(pg.lat, null);

    // Inbox for USR-MGR has NO temporary place approval item
    const mgrInbox = (await (await fetch(`${env.baseUrl}/api/inbox?scope=decide`, { headers: { cookie: mgrCookie } })).json()).record;
    assert.equal(mgrInbox.counts.toDecide.byType.place, 0);

    // Second temporary home refused (one at a time)
    assert.equal(
      (await fetch(`${env.baseUrl}/api/places/temporary-home`, {
        method: "POST",
        headers: { cookie: e1Cookie, "content-type": "application/json" },
        body: JSON.stringify({ name: "Another PG", from: "2026-12-09", to: "2026-12-12", reason: "Duplicate" }),
      })).status,
      400
    );

    // 4. First check-in captures 5dp point, HR reject voids it
    const ci = await fetch(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({ placeRef: `temp:${pg.id}`, lat: 12.9716123, lng: 77.5946123, accuracyM: 18, deviceToken: "dev-e1" }),
    });
    assert.equal(ci.status, 200);
    const { rows: [capturedRow] } = await env.db.query(`SELECT state, lat5, lng5, version FROM saved_places WHERE id = $1`, [pg.id]);
    assert.equal(capturedRow.state, "saved");
    assert.equal(capturedRow.lat5, 12.97161);
    assert.equal(capturedRow.lng5, 77.59461);

    const rej = await fetch(`${env.baseUrl}/api/places/${pg.id}/review`, {
      method: "POST",
      headers: { cookie: hrCookie, "content-type": "application/json" },
      body: JSON.stringify({ decision: "reject", note: "Looks like cafe", version: capturedRow.version }),
    });
    assert.equal(rej.status, 200);
    assert.equal((await rej.json()).record.state, "voided");

    // 5. End early: started -> to becomes today (2026-12-08) with ended_at & ended_by
    const endStarted = await fetch(`${env.baseUrl}/api/places/temporary-home/${pg.id}/end`, {
      method: "POST",
      headers: { cookie: e1Cookie, "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(endStarted.status, 200);
    const endedPg = (await endStarted.json()).record;
    assert.equal(endedPg.to, "2026-12-08");
    assert.ok(endedPg.endedAt);
    assert.equal(endedPg.endedBy, "USR-E1");

    // Future temporary home -> end early becomes 'cancelled'
    env.setNow(Date.UTC(2026, 11, 9, 4, 0, 0)); // next day 2026-12-09
    const e1Day2Cookie = await getCookie(env.baseUrl, "e1@test.com");
    const futRes = await fetch(`${env.baseUrl}/api/places/temporary-home`, {
      method: "POST",
      headers: { cookie: e1Day2Cookie, "content-type": "application/json" },
      body: JSON.stringify({ name: "Future Stay", from: "2026-12-12", to: "2026-12-15", reason: "Trip" }),
    });
    assert.equal(futRes.status, 200);
    const fut = (await futRes.json()).record;

    const endFuture = await fetch(`${env.baseUrl}/api/places/temporary-home/${fut.id}/end`, {
      method: "POST",
      headers: { cookie: e1Day2Cookie, "content-type": "application/json" },
      body: JSON.stringify({ version: fut.version }),
    });
    assert.equal(endFuture.status, 200);
    assert.equal((await endFuture.json()).record.state, "cancelled");

    // 6. Old manager-approved temporary place (origin NULL, no home_eligible switch needed!) still checks in
    const e2Day2Cookie = await getCookie(env.baseUrl, "e2@test.com");
    await env.db.query(
      `INSERT INTO saved_places (id, user_id, type, name, state, from_date, to_date, reason, manager_id, origin, version)
       VALUES ('PL-LEG-APP', 'USR-E2', 'temporary', 'Legacy Branch', 'approved', '2026-12-08', '2026-12-10', 'Old approved', 'USR-MGR', NULL, 1)`
    );
    const legCi = await fetch(`${env.baseUrl}/api/attendance/check-in`, {
      method: "POST",
      headers: { cookie: e2Day2Cookie, "content-type": "application/json" },
      body: JSON.stringify({ placeRef: "temp:PL-LEG-APP", lat: 28.61, lng: 77.21, accuracyM: 20, deviceToken: "dev-e2" }),
    });
    assert.equal(legCi.status, 200);

    // Audits verified
    const audKinds = (await env.db.query(`SELECT kind FROM audit_log WHERE kind IN ('place-temporary-set', 'place-temporary-ended')`)).rows.map((r) => r.kind);
    assert.ok(audKinds.includes("place-temporary-set"));
    assert.ok(audKinds.includes("place-temporary-ended"));
  } finally {
    await env.close();
  }
});