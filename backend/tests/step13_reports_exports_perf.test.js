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
import { parseCsv } from "../src/csv.js";
import { readXlsx } from "../src/xlsx.js";
import { capturedEmails, clearCapturedEmails } from "../src/mailer.js";
import { computeNextRunAt } from "../src/reports.js";
import { runDueScheduledReports } from "../src/jobs.js";
import { createAsset } from "../src/assets.js";
import { createLicence } from "../src/licences.js";
import { getEffectivePermissions } from "../src/rbac.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s13-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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
    role,
    department = "ENG",
    managerId = null,
    joiningDate = "2024-01-01",
    dateOfLeaving = null,
    status = "active",
    empType = "full-time",
    code = null,
    password = "UserStrongPass#2026",
  }
) {
  const cred = await hashPassword(password);
  await db.query(
    `INSERT INTO users
       (id, name, email, department, designation, role, reporting_manager_id, joining_date, date_of_leaving, employment_type, status, employee_code, version, created_at, updated_at)
     VALUES ($1, $2, $3, $4, 'Staff', $5, $6, $7, $8, $9, $10, $11, 1, NOW(), NOW())`,
    [id, name, email, department, role, managerId, joiningDate, dateOfLeaving, empType, status, code]
  );
  await db.query("INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [id]);
  await db.query(
    "INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at) VALUES ($1, $2, $3, $4, NOW(), NOW())",
    [id, joiningDate, dateOfLeaving, empType]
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

test("Step 13 Fix 0: bounded SQL cap refuses 60k attendance export without loading 60k rows, and streams 20k via keyset batches", async () => {
  const env = await setupEnv();
  try {
    await seedUser(env.db, { id: "USR-ADM", name: "Admin", email: "adm@test.com", role: "admin", department: "OPS" });
    await seedUser(env.db, { id: "USR-E1", name: "Worker", email: "w1@test.com", role: "emp", department: "ENG" });
    const adminCookie = await getCookie(env.baseUrl, "adm@test.com");

    // Seed 20,000 attendance_days rows in SQL.
    await env.db.query(
      `INSERT INTO attendance_days (user_id, work_date, first_in, last_out, worked_minutes, late_minutes, early_minutes, flags)
       SELECT
         'USR-E1',
         to_char(DATE '1970-01-01' + gs, 'YYYY-MM-DD'),
         '2026-12-01T04:00:00Z'::timestamptz,
         '2026-12-01T12:30:00Z'::timestamptz,
         480, 0, 0, '[]'::jsonb
       FROM generate_series(1, 20000) AS gs`
    );

    const origQuery = env.db.query.bind(env.db);
    let maxBatchRows = 0;
    let totalLoadedRows = 0;
    let batchSelectCount = 0;

    env.db.query = async (sql, params) => {
      const res = await origQuery(sql, params);
      if (typeof sql === "string" && sql.includes("FROM attendance_days ad") && !sql.includes("SELECT 1")) {
        batchSelectCount += 1;
        maxBatchRows = Math.max(maxBatchRows, res.rows.length);
        totalLoadedRows += res.rows.length;
      }
      return res;
    };

    const res20k = await fetch(`${env.baseUrl}/api/export/attendance?format=csv`, {
      headers: { cookie: adminCookie },
    });
    assert.equal(res20k.status, 200);
    const csv20k = await res20k.text();
    const parsed = parseCsv(csv20k, { rows: 25000 });
    assert.equal(parsed.ok, true);
    assert.equal(parsed.records[0].cells.length, 9);
    assert.equal(parsed.records.length, 20001);
    assert.equal(totalLoadedRows, 20000);
    assert.ok(batchSelectCount >= 20, `Expected >=20 keyset batches for 20k rows, got ${batchSelectCount}`);
    assert.ok(maxBatchRows <= 1000, `Expected batch size <= 1000, got ${maxBatchRows}`);

    // Now grow to 60,000 rows in SQL and verify bounded probe stops without loading 60,000 rows.
    await origQuery(
      `INSERT INTO attendance_days (user_id, work_date, first_in, last_out, worked_minutes, late_minutes, early_minutes, flags)
       SELECT
         'USR-E1',
         to_char(DATE '1970-01-01' + gs, 'YYYY-MM-DD'),
         '2026-12-01T04:00:00Z'::timestamptz,
         '2026-12-01T12:30:00Z'::timestamptz,
         480, 0, 0, '[]'::jsonb
       FROM generate_series(20001, 60000) AS gs`
    );

    let probeRowCount = 0;
    let payloadRowCount60k = 0;
    env.db.query = async (sql, params) => {
      const res = await origQuery(sql, params);
      if (typeof sql === "string" && sql.includes("FROM attendance_days ad")) {
        if (sql.includes("SELECT 1")) {
          probeRowCount += res.rows.length;
        } else {
          payloadRowCount60k += res.rows.length;
        }
      }
      return res;
    };

    const res60k = await fetch(`${env.baseUrl}/api/export/attendance?format=csv`, {
      headers: { cookie: adminCookie },
    });
    assert.equal(res60k.status, 400);
    const errBody = await res60k.json();
    assert.equal(errBody.ok, false);
    assert.match(errBody.error, /50,000/);
    assert.equal(probeRowCount, 50001, "SQL probe must cap at maxRows + 1 = 50,001");
    assert.equal(payloadRowCount60k, 0, "Must never load payload rows when exceeding 50,000");
  } finally {
    await env.close();
  }
});

test("Step 13: SQL reports match hand-computed fixtures, return money in paise, and respect role scoping and hidden values", async () => {
  const env = await setupEnv();
  try {
    await seedUser(env.db, { id: "USR-ADM", name: "Admin", email: "adm@test.com", role: "admin", department: "OPS" });
    await seedUser(env.db, { id: "USR-HR", name: "HR Lead", email: "hr@test.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "USR-FIN", name: "Fin Lead", email: "fin@test.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "USR-FINREP", name: "Fin Analyst", email: "finrep@test.com", role: "emp", department: "FIN", managerId: "USR-FIN" });
    await seedUser(env.db, { id: "USR-ENG1", name: "Dev One", email: "dev1@test.com", role: "emp", department: "ENG", joiningDate: "2026-12-02" });
    await seedUser(env.db, { id: "USR-OLD", name: "Leaver", email: "old@test.com", role: "emp", department: "ENG", status: "inactive", dateOfLeaving: "2026-12-05" });
    await seedUser(env.db, { id: "USR-IT", name: "IT User", email: "it@test.com", role: "it", department: "IT" });

    // Attendance fixtures
    await env.db.query(
      `INSERT INTO attendance_days (user_id, work_date, first_in, last_out, worked_minutes, late_minutes, early_minutes, flags)
       VALUES
         ('USR-ENG1', '2026-12-03', '2026-12-03T04:15:00Z', '2026-12-03T12:15:00Z', 480, 15, 0, '[]'::jsonb),
         ('USR-FINREP', '2026-12-03', '2026-12-03T04:00:00Z', '2026-12-03T11:30:00Z', 450, 0, 30, '["outside-radius"]'::jsonb)`
    );

    // Leave fixtures
    await env.db.query(
      `INSERT INTO leave_requests (id, user_id, leave_type, from_date, to_date, duration, days, reason, status, stage, applied_on, lop_days)
       VALUES
         ('LR-1', 'USR-ENG1', 'casual', '2026-12-10', '2026-12-11', 'full', 2, 'Break', 'approved', 'done', '2026-12-05', 0),
         ('LR-2', 'USR-FINREP', 'sick', '2026-12-12', '2026-12-12', 'full', 1, 'Flu', 'pending', 'manager', '2026-12-06', 0)`
    );

    // Expenses fixtures (paise)
    await env.db.query(
      `INSERT INTO expense_claims (id, user_id, category, spend_date, reason, total_paise, line_count, status, stage, applied_on)
       VALUES
         ('EC-1', 'USR-ENG1', 'travel', '2026-12-04', 'Cab', 12550, 1, 'paid', 'done', '2026-12-04'),
         ('EC-2', 'USR-FINREP', 'meals', '2026-12-05', 'Lunch', 4500, 1, 'approved', 'payment', '2026-12-05'),
         ('EC-3', 'USR-ENG1', 'software', '2026-12-06', 'Tool', 9900, 1, 'pending', 'manager', '2026-12-06')`
    );
    await env.db.query(
      `INSERT INTO expense_lines (claim_id, line_no, category, description, spend_date, amount_paise)
       VALUES
         ('EC-1', 1, 'travel', 'Cab ride', '2026-12-04', 12550),
         ('EC-2', 1, 'meals', 'Team lunch', '2026-12-05', 4500),
         ('EC-3', 1, 'software', 'IDE plugin', '2026-12-06', 9900)`
    );

    // Assets & Licences fixtures
    const { rows: [admRow] } = await env.db.query(`SELECT * FROM users WHERE id = 'USR-ADM'`);
    const admPerms = await getEffectivePermissions(env.db, admRow);
    const assetOut = await createAsset(env.db, {
      actorId: "USR-ADM",
      actorPerms: admPerms,
      fields: {
        name: "MacBook Pro",
        category: "laptop",
        serial: "SN-REP-1",
        purchaseDate: "2026-01-01",
        purchasePricePaise: 15000000,
        salvageValuePaise: 1500000,
        usefulLifeYears: 3,
        locationId: "OFF-1",
      },
      now: env.getNow(),
    });
    assert.equal(assetOut.ok, true, assetOut.error);

    const licOut = await createLicence(env.db, {
      actorId: "USR-ADM",
      actorPerms: admPerms,
      fields: {
        software: "Figma Org",
        seats: 10,
        costPerYearPaise: 3600000,
        renewalDate: "2027-01-01",
      },
      now: env.getNow(),
    });
    assert.equal(licOut.ok, true, licOut.error);

    const admCookie = await getCookie(env.baseUrl, "adm@test.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@test.com");
    const finCookie = await getCookie(env.baseUrl, "fin@test.com");
    const engCookie = await getCookie(env.baseUrl, "dev1@test.com");
    const itCookie = await getCookie(env.baseUrl, "it@test.com");

    // Employee & IT refused with 403
    assert.equal((await fetch(`${env.baseUrl}/api/reports/headcount`, { headers: { cookie: engCookie } })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/reports/headcount`, { headers: { cookie: itCookie } })).status, 403);

    // Headcount (HR sees all 7 users)
    const hcRes = await fetch(`${env.baseUrl}/api/reports/headcount?fromDate=2026-12-01&toDate=2026-12-31`, {
      headers: { cookie: hrCookie },
    });
    assert.equal(hcRes.status, 200);
    const hc = (await hcRes.json()).record;
    assert.equal(hc.summary.total, 7);
    assert.equal(hc.summary.active, 6);
    assert.equal(hc.summary.inactive, 1);
    assert.equal(hc.summary.joinersInPeriod, 1);
    assert.equal(hc.summary.leaversInPeriod, 1);

    // Attendance: HR sees all (2 days, 930 min), Fin sees only Fin+FinRep (1 day, 450 min)
    const attHr = (await (await fetch(`${env.baseUrl}/api/reports/attendance`, { headers: { cookie: hrCookie } })).json()).record;
    assert.equal(attHr.summary.dayCount, 2);
    assert.equal(attHr.summary.totalWorkedMinutes, 930);
    assert.equal(attHr.summary.lateDays, 1);
    const attFin = (await (await fetch(`${env.baseUrl}/api/reports/attendance`, { headers: { cookie: finCookie } })).json()).record;
    assert.equal(attFin.summary.dayCount, 1);
    assert.equal(attFin.summary.totalWorkedMinutes, 450);

    // Leave: HR sees 3 total days (2 approved, 1 pending); Fin sees only FinRep's 1 pending day
    const lvHr = (await (await fetch(`${env.baseUrl}/api/reports/leave`, { headers: { cookie: hrCookie } })).json()).record;
    assert.equal(lvHr.summary.requestCount, 2);
    assert.equal(lvHr.summary.approvedDays, 2);
    assert.equal(lvHr.summary.pendingDays, 1);
    const lvFin = (await (await fetch(`${env.baseUrl}/api/reports/leave`, { headers: { cookie: finCookie } })).json()).record;
    assert.equal(lvFin.summary.requestCount, 1);
    assert.equal(lvFin.summary.pendingDays, 1);
    assert.equal(lvFin.summary.approvedDays, 0);

    // Expenses: Finance & Admin see integer paise totals (12550 + 4500 + 9900 = 26950)
    const expFin = (await (await fetch(`${env.baseUrl}/api/reports/expenses`, { headers: { cookie: finCookie } })).json()).record;
    assert.equal(expFin.unit, "paise");
    assert.equal(expFin.summary.totalPaise, 26950);
    assert.equal(expFin.summary.paidPaise, 12550);
    assert.equal(expFin.summary.approvedUnpaidPaise, 4500);
    assert.equal(expFin.summary.pendingPaise, 9900);

    // Assets: Admin sees 15000000 paise, HR sees count=1 with values hidden (null)
    const astAdm = (await (await fetch(`${env.baseUrl}/api/reports/assets`, { headers: { cookie: admCookie } })).json()).record;
    assert.equal(astAdm.summary.totalAssets, 1);
    assert.equal(astAdm.summary.totalPurchaseValuePaise, 15000000);
    const astHr = (await (await fetch(`${env.baseUrl}/api/reports/assets`, { headers: { cookie: hrCookie } })).json()).record;
    assert.equal(astHr.valuesHidden, true);
    assert.equal(astHr.summary.totalAssets, 1);
    assert.equal(astHr.summary.totalPurchaseValuePaise, null);

    // Licences: Finance sees cost 3600000 paise; HR lacks it:licences-* so sees 0 assigned licences & null cost
    const licFin = (await (await fetch(`${env.baseUrl}/api/reports/licences`, { headers: { cookie: finCookie } })).json()).record;
    assert.equal(licFin.summary.activeCount, 1);
    assert.equal(licFin.summary.totalAnnualCostPaise, 3600000);
    const licHr = (await (await fetch(`${env.baseUrl}/api/reports/licences`, { headers: { cookie: hrCookie } })).json()).record;
    assert.equal(licHr.costsHidden, true);
    assert.equal(licHr.summary.licenceCount, 0);
    assert.equal(licHr.summary.totalAnnualCostPaise, null);
  } finally {
    await env.close();
  }
});

test("Step 13: IST next-run calculation handles daily, weekly, and monthly clamping across Feb/leap/30-day months", () => {
  // 2026-01-31 09:00 IST == 2026-01-31T03:30:00Z
  const jan31Ist0900 = Date.UTC(2026, 0, 31, 3, 30, 0);
  const nextFeb2026 = computeNextRunAt({ frequency: "monthly", officeHour: 9, officeMinute: 0, dayOfMonth: 31 }, jan31Ist0900);
  assert.equal(new Date(nextFeb2026).toISOString(), "2026-02-28T03:30:00.000Z");

  const nextMar2026 = computeNextRunAt({ frequency: "monthly", officeHour: 9, officeMinute: 0, dayOfMonth: 31 }, nextFeb2026);
  assert.equal(new Date(nextMar2026).toISOString(), "2026-03-31T03:30:00.000Z");

  const nextApr2026 = computeNextRunAt({ frequency: "monthly", officeHour: 9, officeMinute: 0, dayOfMonth: 31 }, nextMar2026);
  assert.equal(new Date(nextApr2026).toISOString(), "2026-04-30T03:30:00.000Z");

  // Leap year Feb 29, 2024
  const jan31Ist2024 = Date.UTC(2024, 0, 31, 3, 30, 0);
  const feb2024 = computeNextRunAt({ frequency: "monthly", officeHour: 9, officeMinute: 0, dayOfMonth: 31 }, jan31Ist2024);
  assert.equal(new Date(feb2024).toISOString(), "2024-02-29T03:30:00.000Z");

  // Daily before 09:00 IST vs after 09:00 IST
  const dec8Ist0800 = Date.UTC(2026, 11, 8, 2, 30, 0);
  assert.equal(
    new Date(computeNextRunAt({ frequency: "daily", officeHour: 9, officeMinute: 0 }, dec8Ist0800)).toISOString(),
    "2026-12-08T03:30:00.000Z"
  );
  const dec8Ist1000 = Date.UTC(2026, 11, 8, 4, 30, 0);
  assert.equal(
    new Date(computeNextRunAt({ frequency: "daily", officeHour: 9, officeMinute: 0 }, dec8Ist1000)).toISOString(),
    "2026-12-09T03:30:00.000Z"
  );
});

test("Step 13: scheduled reports validate permissions, execute once under 10 parallel runners, retry 3x to failed, and pause for leaver/permission loss", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 2, 0, 0)); // 07:30 IST
  try {
    clearCapturedEmails();
    await seedUser(env.db, { id: "USR-ADM", name: "Admin", email: "adm@test.com", role: "admin", department: "OPS" });
    await seedUser(env.db, { id: "USR-HR", name: "HR Lead", email: "hr@test.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "USR-FIN", name: "Fin Lead", email: "fin@test.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "USR-EMP", name: "Emp User", email: "emp@test.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "USR-EMP2", name: "Private Secret Name", email: "secret@test.com", role: "emp", department: "ENG" });

    const admCookie = await getCookie(env.baseUrl, "adm@test.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@test.com");
    const finCookie = await getCookie(env.baseUrl, "fin@test.com");
    const empCookie = await getCookie(env.baseUrl, "emp@test.com");

    // HR lacks reports:create -> 403; Finance lacks leave module view -> 403
    assert.equal(
      (await fetch(`${env.baseUrl}/api/report-schedules`, {
        method: "POST",
        headers: { cookie: hrCookie, "content-type": "application/json" },
        body: JSON.stringify({ name: "HC", reportKind: "headcount", frequency: "daily", officeHour: 9 }),
      })).status,
      403
    );
    assert.equal(
      (await fetch(`${env.baseUrl}/api/report-schedules`, {
        method: "POST",
        headers: { cookie: finCookie, "content-type": "application/json" },
        body: JSON.stringify({ name: "Lv", reportKind: "leave", frequency: "daily", officeHour: 9 }),
      })).status,
      403
    );

    // Recipient without permission refused (emp lacks reports:view; HR lacks expenses:view)
    const badRecip1 = await fetch(`${env.baseUrl}/api/report-schedules`, {
      method: "POST",
      headers: { cookie: admCookie, "content-type": "application/json" },
      body: JSON.stringify({
        name: "HC Bad",
        reportKind: "headcount",
        frequency: "daily",
        officeHour: 9,
        recipients: ["USR-EMP"],
      }),
    });
    assert.equal(badRecip1.status, 400);
    assert.equal((await badRecip1.json()).field, "recipients");

    const badRecip2 = await fetch(`${env.baseUrl}/api/report-schedules`, {
      method: "POST",
      headers: { cookie: finCookie, "content-type": "application/json" },
      body: JSON.stringify({
        name: "Exp Bad",
        reportKind: "expenses",
        frequency: "daily",
        officeHour: 9,
        recipients: ["USR-HR"],
      }),
    });
    assert.equal(badRecip2.status, 400);
    assert.equal((await badRecip2.json()).field, "recipients");

    // Create valid daily XLSX headcount schedule for Admin + HR at 09:00 IST
    const createRes = await fetch(`${env.baseUrl}/api/report-schedules`, {
      method: "POST",
      headers: { cookie: admCookie, "content-type": "application/json" },
      body: JSON.stringify({
        name: "Daily Headcount",
        reportKind: "headcount",
        format: "xlsx",
        frequency: "daily",
        officeHour: 9,
        officeMinute: 0,
        recipients: ["USR-ADM", "USR-HR"],
      }),
    });
    assert.equal(createRes.status, 201);
    const { record: schedule } = await createRes.json();
    assert.equal(schedule.nextRunAt, "2026-12-08T03:30:00.000Z");

    // 404 privacy for outsider on GET by-id; 409 on stale version
    assert.equal((await fetch(`${env.baseUrl}/api/report-schedules/${schedule.id}`, { headers: { cookie: finCookie } })).status, 404);
    assert.equal(
      (await fetch(`${env.baseUrl}/api/report-schedules/${schedule.id}`, {
        method: "PUT",
        headers: { cookie: admCookie, "content-type": "application/json" },
        body: JSON.stringify({ name: "Renamed", version: 99 }),
      })).status,
      409
    );

    // Advance clock to 09:01 IST and run 10 parallel job runners
    env.setNow(Date.UTC(2026, 11, 8, 3, 31, 0));
    clearCapturedEmails();
    const parallelRuns = await Promise.all(
      Array.from({ length: 10 }, () => runDueScheduledReports(env.db, { now: env.getNow(), encryptionKey: TEST_KEY_HEX }))
    );
    const totalClaimed = parallelRuns.reduce((sum, r) => sum + r.claimed, 0);
    assert.equal(totalClaimed, 1, "10 parallel runners must claim due schedule strictly once");

    const { rows: runRows } = await env.db.query(`SELECT * FROM report_runs WHERE schedule_id = $1`, [schedule.id]);
    assert.equal(runRows.length, 1);
    assert.equal(runRows[0].status, "sent");
    assert.ok(runRows[0].file_id?.startsWith("FL-"));

    // Both recipients received 1 email; body has ZERO PII/tokens; attachment downloadable as XLSX
    assert.equal(capturedEmails.length, 2);
    for (const email of capturedEmails) {
      assert.equal(email.text.includes("Private Secret Name"), false);
      assert.equal(email.text.includes("secret@test.com"), false);
      assert.equal(email.text.includes("?token="), false);
      assert.ok(email.text.includes(runRows[0].file_id));
    }

    const dlHr = await fetch(`${env.baseUrl}/api/files/${runRows[0].file_id}`, { headers: { cookie: hrCookie } });
    assert.equal(dlHr.status, 200);
    const xlsxBuf = Buffer.from(await dlHr.arrayBuffer());
    const parsedXlsx = readXlsx(xlsxBuf);
    assert.equal(parsedXlsx.ok, true, parsedXlsx.error);
    assert.ok(parsedXlsx.records.length >= 6);

    const dlEmp = await fetch(`${env.baseUrl}/api/files/${runRows[0].file_id}`, { headers: { cookie: empCookie } });
    assert.equal(dlEmp.status, 404);

    // Test retry x3 then failed on a second due schedule
    const finSchedRes = await fetch(`${env.baseUrl}/api/report-schedules`, {
      method: "POST",
      headers: { cookie: finCookie, "content-type": "application/json" },
      body: JSON.stringify({
        name: "Daily Assets",
        reportKind: "assets",
        format: "csv",
        frequency: "daily",
        officeHour: 10,
        officeMinute: 0,
        recipients: ["USR-FIN"],
      }),
    });
    assert.equal(finSchedRes.status, 201);
    const finSched = (await finSchedRes.json()).record;

    env.setNow(Date.UTC(2026, 11, 8, 4, 31, 0)); // 10:01 IST -> finSched due
    const failGen = async () => {
      throw new Error("Simulated report failure");
    };
    const r1 = await runDueScheduledReports(env.db, { now: env.getNow(), generateReportOverride: failGen });
    assert.equal(r1.results[0].status, "retry");
    assert.equal(r1.results[0].attempt, 1);

    const r2 = await runDueScheduledReports(env.db, { now: env.getNow(), generateReportOverride: failGen });
    assert.equal(r2.results[0].status, "retry");
    assert.equal(r2.results[0].attempt, 2);

    const r3 = await runDueScheduledReports(env.db, { now: env.getNow(), generateReportOverride: failGen });
    assert.equal(r3.results[0].status, "failed");
    assert.equal(r3.results[0].attempt, 3);

    // 4th attempt should NOT fire until tomorrow
    const r4 = await runDueScheduledReports(env.db, { now: env.getNow(), generateReportOverride: failGen });
    assert.equal(r4.claimed, 0);

    // Test auto-pause when owner loses permission (role changed to emp)
    env.setNow(Date.UTC(2026, 11, 9, 4, 31, 0)); // next day 10:01 IST
    await env.db.query(`UPDATE users SET role = 'emp' WHERE id = 'USR-FIN'`);
    clearCapturedEmails();
    const permPauseRun = await runDueScheduledReports(env.db, { now: env.getNow() });
    assert.equal(permPauseRun.results.find((x) => x.scheduleId === finSched.id)?.status, "paused");
    assert.equal(capturedEmails.filter((e) => e.subject.includes("Daily Assets")).length, 0);

    const { rows: [pausedFinRow] } = await env.db.query(`SELECT status, pause_reason FROM report_schedules WHERE id = $1`, [finSched.id]);
    assert.equal(pausedFinRow.status, "paused");
    assert.match(pausedFinRow.pause_reason, /permission/i);

    // Test auto-pause for leaver on a due schedule owned by a second Finance user who becomes inactive
    await seedUser(env.db, { id: "USR-FIN2", name: "Fin Two", email: "fin2@test.com", role: "fin", department: "FIN" });
    const fin2Cookie = await getCookie(env.baseUrl, "fin2@test.com");
    const leaveSchedRes = await fetch(`${env.baseUrl}/api/report-schedules`, {
      method: "POST",
      headers: { cookie: fin2Cookie, "content-type": "application/json" },
      body: JSON.stringify({
        name: "Weekly Exp",
        reportKind: "expenses",
        format: "csv",
        frequency: "daily",
        officeHour: 11,
        recipients: ["USR-FIN2"],
      }),
    });
    assert.equal(leaveSchedRes.status, 201);
    const leaveSched = (await leaveSchedRes.json()).record;

    env.setNow(Date.UTC(2026, 11, 9, 5, 31, 0)); // 11:01 IST
    await env.db.query(`UPDATE users SET status = 'inactive', date_of_leaving = '2026-12-09' WHERE id = 'USR-FIN2'`);
    const leaverPauseRun = await runDueScheduledReports(env.db, { now: env.getNow() });
    assert.equal(leaverPauseRun.results.find((x) => x.scheduleId === leaveSched.id)?.status, "paused");
    const { rows: [pausedLeaverRow] } = await env.db.query(`SELECT status, pause_reason FROM report_schedules WHERE id = $1`, [leaveSched.id]);
    assert.equal(pausedLeaverRow.status, "paused");
    assert.match(pausedLeaverRow.pause_reason, /left|inactive/i);
  } finally {
    await env.close();
  }
});