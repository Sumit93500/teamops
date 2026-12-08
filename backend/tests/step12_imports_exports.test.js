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
import { checkIn, checkOut } from "../src/attendance.js";
import { applyLeave } from "../src/leave.js";
import { exportModuleData } from "../src/exports.js";
import { readXlsx } from "../src/xlsx.js";
import { parseCsv } from "../src/csv.js";
import { createLocation } from "../src/stock.js";
import { assignAsset, createAsset } from "../src/assets.js";
import { createLicence } from "../src/licences.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s12-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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

async function seedUser(db, { id, name, email, role, department = "ENG", managerId = null, joiningDate = "2024-01-01", empType = "full-time", code = null, password = "UserStrongPass#2026" }) {
  const cred = await hashPassword(password);
  await db.query(
    `INSERT INTO users
       (id, name, email, department, designation, role, reporting_manager_id, joining_date, employment_type, status, employee_code, version, created_at, updated_at)
     VALUES ($1, $2, $3, $4, 'Staff', $5, $6, $7, $8, 'active', $9, 1, NOW(), NOW())`,
    [id, name, email, department, role, managerId, joiningDate, empType, code]
  );
  await db.query("INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [id]);
  await db.query(
    "INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at) VALUES ($1, $2, NULL, $3, NOW(), NOW())",
    [id, joiningDate, empType]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'active', FALSE, 0, 'test', NOW())`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations]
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

async function dryRun(baseUrl, cookie, kind, csvText) {
  const form = new FormData();
  form.set("file", new Blob([Buffer.from(csvText, "utf8")], { type: "text/csv" }), `${kind}.csv`);
  const res = await fetch(`${baseUrl}/api/import/${kind}/dry-run`, {
    method: "POST",
    headers: { cookie },
    body: form,
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}

async function commitRun(baseUrl, cookie, kind, token) {
  const res = await fetch(`${baseUrl}/api/import/${kind}/commit`, {
    method: "POST",
    headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}

// ---------- 1. Attendance, Leave, Assets, Licences & Stock Opening Imports ----------

test("Imports: attendance (overlap refused, recomputed summary), leave openings (once/year), assets (tag/serial/paise/assignee), licences (seat cap), stock (opening once), stale rollback", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it", department: "ENG" });
    await seedUser(env.db, { id: "E-1", name: "Emp 1", email: "e1@co.com", role: "emp", joiningDate: "2024-06-01", code: "C101" });
    await seedUser(env.db, { id: "E-INT", name: "Intern", email: "int@co.com", role: "emp", joiningDate: "2026-06-01", empType: "intern" });

    const admCookie = await getCookie(env.baseUrl, "adm@co.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@co.com");
    const itCookie = await getCookie(env.baseUrl, "it@co.com");

    // Permission checks across kinds: IT denied leave/attendance (403); HR denied assets/licences/stock (403).
    assert.equal((await fetch(`${env.baseUrl}/api/import/attendance/template`, { headers: { cookie: itCookie } })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/import/leave/template`, { headers: { cookie: itCookie } })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/import/assets/template`, { headers: { cookie: hrCookie } })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/import/licences/template`, { headers: { cookie: hrCookie } })).status, 403);
    assert.equal((await fetch(`${env.baseUrl}/api/import/stock-opening/template`, { headers: { cookie: hrCookie } })).status, 403);

    // ----- 1A. Attendance import: existing session 09:30-13:00 on 2026-12-06 -> overlapping 11:00-14:00 refused, clean 14:00-18:00 imported & recomputed! -----
    const d06In = Date.UTC(2026, 11, 6, 4, 0, 0); // 09:30 IST
    const d06Out = Date.UTC(2026, 11, 6, 7, 30, 0); // 13:00 IST
    const inRes = await checkIn(env.db, { userId: "E-1", userPerms: ["attendance:mark"], placeRef: "head", reading: { lat: 28.4523, lng: 77.0723, accuracyM: 15 }, deviceToken: "d1", now: d06In });
    const outRes = await checkOut(env.db, { userId: "E-1", userPerms: ["attendance:mark"], placeRef: "head", reading: { lat: 28.4523, lng: 77.0723, accuracyM: 15 }, deviceToken: "d1", now: d06Out });
    assert.equal(inRes.ok, true);
    assert.equal(outRes.ok, true);

    const attCsv = [
      "Employee,Date,What to correct,Correct time,Check-out time,Reason",
      "e1@co.com,2026-12-06,Missed check-in,11:00,14:00,Overlapping afternoon punch",
      "e1@co.com,2026-12-06,Missed check-in,14:00,18:00,Forgot afternoon check-in",
      "e1@co.com,2024-01-01,Missed check-in,09:30,18:00,Before joining date",
    ].join("\r\n");

    const attDr = await dryRun(env.baseUrl, hrCookie, "attendance", attCsv);
    assert.equal(attDr.status, 200);
    assert.equal(attDr.data.record.summary.ok, 1);
    assert.equal(attDr.data.record.summary.errors, 2);
    assert.equal(attDr.data.record.rows[0].problems[0].reason, "overlap");
    assert.equal(attDr.data.record.rows[2].problems[0].reason, "outside employment");

    // Dry run wrote nothing to attendance_sessions!
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM attendance_sessions WHERE user_id = 'E-1'")).rows[0].c, 1);

    const attCommit = await commitRun(env.baseUrl, hrCookie, "attendance", attDr.data.record.token);
    assert.equal(attCommit.status, 200);
    assert.equal(attCommit.data.record.imported, 1);

    const dayRec = (await env.db.query("SELECT * FROM attendance_days WHERE user_id = 'E-1' AND work_date = '2026-12-06'")).rows[0];
    assert.equal(dayRec.first_in, "09:30");
    assert.equal(dayRec.last_out, "18:00");
    assert.equal(Number(dayRec.worked_minutes), 210 + 240); // 3.5h + 4h recomputed!

    // Stale rollback test on Attendance: dry-run 14:00-17:00 on 2026-12-05, punch 15:00 in between -> commit 409 nothing applied!
    const attStaleCsv = [
      "Employee,Date,What to correct,Correct time,Check-out time,Reason",
      "e1@co.com,2026-12-05,Missed check-in,09:30,12:00,Clean morning",
      "e1@co.com,2026-12-05,Missed check-in,14:00,17:00,Clean afternoon",
    ].join("\r\n");
    const attDr2 = await dryRun(env.baseUrl, hrCookie, "attendance", attStaleCsv);
    assert.equal(attDr2.data.record.summary.ok, 2);

    // Concurrent session added directly on 2026-12-05 before commit:
    await env.db.query("INSERT INTO attendance_days (user_id, work_date, created_at, updated_at) VALUES ('E-1', '2026-12-05', NOW(), NOW())");
    const d05Id = (await env.db.query("SELECT id FROM attendance_days WHERE user_id = 'E-1' AND work_date = '2026-12-05'")).rows[0].id;
    await env.db.query(
      "INSERT INTO attendance_sessions (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, place_type, in_source, created_at) VALUES ($1, 'E-1', 1, NOW(), NOW(), '15:00', '16:00', 'office', 'manual', NOW())",
      [d05Id]
    );
    const attStaleCommit = await commitRun(env.baseUrl, hrCookie, "attendance", attDr2.data.record.token);
    assert.equal(attStaleCommit.status, 409);
    // Row 1 (09:30-12:00) rolled back cleanly too! Only the manually inserted session exists!
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM attendance_sessions WHERE day_id = $1", [d05Id])).rows[0].c, 1);

    // ----- 1B. Leave balances: one opening per person/type/year, intern restricted, second import refused -----
    const leaveCsv = [
      "Employee,Leave type,Days left,As of",
      "C101,Earned,7.5,2026-12-08",
      "C101,Earned,9,2026-12-08", // duplicate in file
      "int@co.com,Sick,3,2026-12-08", // intern has no sick leave
    ].join("\r\n");
    const lvDr = await dryRun(env.baseUrl, hrCookie, "leave", leaveCsv);
    assert.equal(lvDr.status, 200);
    assert.equal(lvDr.data.record.summary.ok, 1);
    assert.equal(lvDr.data.record.summary.errors, 2);
    assert.equal((await commitRun(env.baseUrl, hrCookie, "leave", lvDr.data.record.token)).status, 200);

    // Trying to import C101 Earned 2026 again is refused as already on record!
    const lvDup = await dryRun(env.baseUrl, hrCookie, "leave", "Employee,Leave type,Days left,As of\nC101,Earned,5,2026-12-08");
    assert.equal(lvDup.data.record.summary.errors, 1);

    // ----- 1C. Assets: access cards refused, unique tag/serial, values in paise, optional active assignee -----
    const assetCsv = [
      "Name,Category,Tag,Make and model,Serial number,Purchase date,Purchase price,Office,Assigned to",
      "ThinkPad T14,Laptop,AST-9001,Lenovo T14,SN-TP-1,2026-11-15,85000.50,Head office,e1@co.com",
      "DuplicateTag,Laptop,ast-9001,Dell,SN-2,2026-11-15,50000,Head office,",
      "Badge,Access card,AST-9002,HID,SN-3,2026-11-15,100,Head office,",
    ].join("\r\n");
    const asDr = await dryRun(env.baseUrl, itCookie, "assets", assetCsv);
    assert.equal(asDr.status, 200);
    assert.equal(asDr.data.record.summary.ok, 1);
    assert.equal(asDr.data.record.summary.errors, 2);
    assert.equal((await commitRun(env.baseUrl, itCookie, "assets", asDr.data.record.token)).status, 200);

    const astRow = (await env.db.query("SELECT * FROM assets WHERE tag = 'AST-9001'")).rows[0];
    assert.equal(Number(astRow.purchase_price_paise), 8_500_050);
    assert.equal(astRow.state, "assigned");
    assert.equal(astRow.holder_id, "E-1");

    // ----- 1D. Licences: seats, costs in paise, assignments within seat cap (over cap refused!) -----
    const licCsv = [
      "Software,Vendor,Seats,Cost per year,Renewal date,Assigned to",
      'Figma,Figma Inc,2,129600.50,2027-06-01,"e1@co.com;int@co.com"',
      'Slack,Slack,1,10000,2027-06-01,"e1@co.com;int@co.com"', // 2 > 1 seat -> refused!
    ].join("\r\n");
    const licDr = await dryRun(env.baseUrl, itCookie, "licences", licCsv);
    assert.equal(licDr.status, 200);
    assert.equal(licDr.data.record.summary.ok, 1);
    assert.equal(licDr.data.record.summary.errors, 1);
    assert.equal(licDr.data.record.rows[1].problems[0].reason, "over seat cap");
    assert.equal((await commitRun(env.baseUrl, itCookie, "licences", licDr.data.record.token)).status, 200);

    const figma = (await env.db.query("SELECT * FROM licences WHERE software = 'Figma'")).rows[0];
    assert.equal(Number(figma.cost_per_year_paise), 12_960_050);
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM licence_assignments WHERE licence_id = $1", [figma.id])).rows[0].c, 2);

    // ----- 1E. Stock opening: creates item + opening ledger once; 2nd opening for same item/location refused -----
    await createLocation(env.db, { actorId: "E-ADM", fields: { id: "main-store", name: "Main store" }, now: env.getNow() });
    const stockCsv = [
      "Item,Location,Category,Unit,Reorder level,Opening quantity,As of,Reference",
      "A4 Paper 75gsm,main-store,stationery,ream,10,45.5,2026-12-01,STK-1",
      "A4 Paper 75gsm,main-store,stationery,ream,10,12,2026-12-01,STK-2", // duplicate in file
    ].join("\r\n");
    const stDr = await dryRun(env.baseUrl, itCookie, "stock-opening", stockCsv);
    assert.equal(stDr.status, 200);
    assert.equal(stDr.data.record.summary.ok, 1);
    assert.equal(stDr.data.record.summary.errors, 1);
    assert.equal((await commitRun(env.baseUrl, itCookie, "stock-opening", stDr.data.record.token)).status, 200);

    // Second opening attempt for A4 Paper 75gsm @ main-store refused!
    const stDup = await dryRun(
      env.baseUrl,
      itCookie,
      "stock-opening",
      "Item,Location,Opening quantity,As of\nA4 Paper 75gsm,main-store,5,2026-12-02"
    );
    assert.equal(stDup.data.record.summary.errors, 1);

    // History covers all import kinds!
    const histRes = await fetch(`${env.baseUrl}/api/import/history`, { headers: { cookie: admCookie } });
    const runs = (await histRes.json()).record.runs;
    const formsSeen = new Set(runs.map((r) => r.formId));
    for (const f of ["attendance-corrections", "leave-balances", "assets", "licences", "stock-opening"]) {
      assert.equal(formsSeen.has(f), true, `History missing ${f}`);
    }
  } finally {
    await env.close();
  }
});

// ---------- 2. Exports: scoping, hidden fields, CSV injection, XLSX readable, audit, 50,000 cap ----------

test("Exports: manager row scoping, hidden values/costs/PII, paise->rupees 2dp, protectCell, XLSX round-trip, audit, 50,000-row cap", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it", department: "ENG" });
    await seedUser(env.db, { id: "E-MGR", name: "Manager", email: "mgr@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-R1", name: "=SUM(1,2) Report", email: "r1@co.com", role: "emp", managerId: "E-MGR" });
    await seedUser(env.db, { id: "E-OUT", name: "Outsider", email: "out@co.com", role: "emp" });

    // Create leave requests for both E-R1 and E-OUT.
    await applyLeave(env.db, { userId: "E-R1", type: "casual", from: "2026-12-10", to: "2026-12-10", reason: "+cmd|calc", now: env.getNow() });
    await applyLeave(env.db, { userId: "E-OUT", type: "casual", from: "2026-12-10", to: "2026-12-10", reason: "Outsider trip", now: env.getNow() });

    // Create personal task for E-OUT and work task for E-R1 (personal tasks must NEVER appear in tasks export!).
    await env.db.query(
      "INSERT INTO tasks (id, kind, title, owner_id, status, priority, created_at, updated_at) VALUES ('PT-1', 'personal', 'Secret Personal Note', 'E-OUT', 'pending', 'normal', NOW(), NOW())"
    );
    await env.db.query(
      "INSERT INTO tasks (id, kind, title, assignee_id, assigner_id, status, priority, due_date, created_at, updated_at) VALUES ('WT-1', 'work', 'Quarterly Review', 'E-R1', 'E-HR', 'pending', 'high', '2026-12-20', NOW(), NOW())"
    );

    // Create assets (MacBook assigned to E-R1, ThinkPad assigned to E-OUT) with value 95,000.25 and licence with cost 48,000.50.
    const a1 = (
      await createAsset(env.db, {
        actorId: "E-IT",
        actorPerms: ["assets:manage"],
        fields: { name: "MacBook Pro", category: "laptop", purchaseDate: "2026-11-01", purchasePricePaise: 9_500_025 },
        now: env.getNow(),
      })
    ).record;
    await assignAsset(env.db, { actorId: "E-IT", actorPerms: ["assets:manage"], assetId: a1.id, personId: "E-R1", date: "2026-11-02", now: env.getNow() });
    const aOut = (
      await createAsset(env.db, {
        actorId: "E-IT",
        actorPerms: ["assets:manage"],
        fields: { name: "Outsider Laptop", category: "laptop", purchaseDate: "2026-11-01", purchasePricePaise: 5_000_000 },
        now: env.getNow(),
      })
    ).record;
    await assignAsset(env.db, { actorId: "E-IT", actorPerms: ["assets:manage"], assetId: aOut.id, personId: "E-OUT", date: "2026-11-02", now: env.getNow() });
    await createLicence(env.db, {
      actorId: "E-IT",
      actorPerms: ["it:licences-manage"],
      fields: { software: "JetBrains", seats: 5, costPerYearPaise: 4_800_050, renewalDate: "2027-06-01" },
      now: env.getNow(),
    });

    // Create an expense claim for rupees->2dp check: 123450 paise -> "1234.50"
    await env.db.query(
      `INSERT INTO expense_claims (id, user_id, category, spend_date, reason, total_paise, line_count, status, stage, applied_on, created_at, updated_at)
       VALUES ('EX-900', 'E-R1', 'travel', '2026-12-07', '@formula test', 123450, 1, 'pending', 'finance', '2026-12-08', NOW(), NOW())`
    );

    const mgrCookie = await getCookie(env.baseUrl, "mgr@co.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@co.com");
    const itCookie = await getCookie(env.baseUrl, "it@co.com");
    const finCookie = await getCookie(env.baseUrl, "fin@co.com");
    const admCookie = await getCookie(env.baseUrl, "adm@co.com");

    // 1. Role permission check & manager row scoping:
    // Without export:leave, E-MGR gets 403 on HTTP; with assets:view-own, E-MGR sees E-R1's asset ONLY (never E-OUT's), and values hidden!
    assert.equal((await fetch(`${env.baseUrl}/api/export/leave?format=csv`, { headers: { cookie: mgrCookie } })).status, 403);
    const mgrAssetRes = await fetch(`${env.baseUrl}/api/export/assets?format=csv`, { headers: { cookie: mgrCookie } });
    assert.equal(mgrAssetRes.status, 200);
    const mgrAssetCsv = (await mgrAssetRes.text()).replace(/^\uFEFF/, "");
    assert.equal(mgrAssetCsv.includes("MacBook Pro"), true);
    assert.equal(mgrAssetCsv.includes("Outsider Laptop"), false);
    assert.equal(mgrAssetCsv.includes("95000.25"), false);

    // Manager scoped leave export (with export:leave perm) -> sees E-R1 ONLY (never E-OUT!), and CSV injection cells are apostrophe-prefixed!
    const mgrLeaveOut = await exportModuleData(env.db, "leave", { viewerId: "E-MGR", viewerPerms: ["export:leave"], format: "csv", now: env.getNow() });
    assert.equal(mgrLeaveOut.ok, true);
    const mgrChunks = [];
    for await (const c of mgrLeaveOut.stream) mgrChunks.push(Buffer.from(c));
    const mgrCsvText = Buffer.concat(mgrChunks).toString("utf8").replace(/^\uFEFF/, "");
    const mgrParsed = parseCsv(mgrCsvText);
    assert.equal(mgrParsed.records.length, 2); // header + E-R1 only!
    assert.equal(mgrCsvText.includes("Outsider trip"), false);
    assert.equal(mgrCsvText.includes("'=SUM(1,2) Report"), true);
    assert.equal(mgrCsvText.includes("'+cmd|calc"), true);

    // Also verify HTTP header assertions on HR leave CSV export:
    const hrLeaveRes = await fetch(`${env.baseUrl}/api/export/leave?format=csv`, { headers: { cookie: hrCookie } });
    assert.equal(hrLeaveRes.status, 200);
    assert.equal(hrLeaveRes.headers.get("x-content-type-options"), "nosniff");
    assert.match(hrLeaveRes.headers.get("content-disposition") ?? "", /^attachment;\s*filename="leave-.*\.csv"/);

    // 2. Hidden fields: IT lacks assets:view-values & it:licences-view-costs -> omitted! Finance/Admin see values & costs formatted with 2 decimals!
    const itAssetsCsv = await (await fetch(`${env.baseUrl}/api/export/assets?format=csv`, { headers: { cookie: itCookie } })).text();
    assert.equal(itAssetsCsv.includes("Purchase price"), false);
    assert.equal(itAssetsCsv.includes("95000.25"), false);

    const finAssetsCsv = await (await fetch(`${env.baseUrl}/api/export/assets?format=csv`, { headers: { cookie: finCookie } })).text();
    assert.equal(finAssetsCsv.includes("Purchase price (₹)"), true);
    assert.equal(finAssetsCsv.includes("95000.25"), true);

    const itLicCsv = await (await fetch(`${env.baseUrl}/api/export/licences?format=csv`, { headers: { cookie: itCookie } })).text();
    assert.equal(itLicCsv.includes("Cost per year"), false);
    assert.equal(itLicCsv.includes("48000.50"), false);

    const finLicCsv = await (await fetch(`${env.baseUrl}/api/export/licences?format=csv`, { headers: { cookie: finCookie } })).text();
    assert.equal(finLicCsv.includes("Cost per year (₹)"), true);
    assert.equal(finLicCsv.includes("48000.50"), true);

    // 3. Expenses: Admin denied (403); Finance gets "1234.50" & "'@formula test"!
    assert.equal((await fetch(`${env.baseUrl}/api/export/expenses`, { headers: { cookie: admCookie } })).status, 403);
    const expCsv = await (await fetch(`${env.baseUrl}/api/export/expenses?format=csv`, { headers: { cookie: finCookie } })).text();
    assert.equal(expCsv.includes("1234.50"), true);
    assert.equal(expCsv.includes("'@formula test"), true);

    // 4. Tasks: HR exports XLSX -> readable by Step 11 readXlsx(), includes WT-1, NEVER includes PT-1!
    const taskXlsxRes = await fetch(`${env.baseUrl}/api/export/tasks?format=xlsx`, { headers: { cookie: hrCookie } });
    assert.equal(taskXlsxRes.status, 200);
    const taskBuf = Buffer.from(await taskXlsxRes.arrayBuffer());
    const taskRead = readXlsx(taskBuf);
    assert.equal(taskRead.ok, true);
    assert.equal(taskRead.records.length, 2); // header + WT-1
    assert.equal(JSON.stringify(taskRead.records).includes("Quarterly Review"), true);
    assert.equal(JSON.stringify(taskRead.records).includes("Secret Personal Note"), false);

    // 5. Audit row written for exports!
    const exportAudits = (await env.db.query("SELECT * FROM audit_log WHERE kind = 'export-done'")).rows;
    assert.ok(exportAudits.length >= 4);

    // 6. 50,000 row cap enforced cleanly: seed 50,001 attendance_days rows in one batch SQL INSERT -> export returns 400 plain message!
    await env.db.query(
      `WITH gs AS (SELECT generate_series(0, 50000) AS n)
       INSERT INTO attendance_days (user_id, work_date, created_at, updated_at)
       SELECT 'E-R1',
              TO_CHAR(DATE '2000-01-01' + n, 'YYYY-MM-DD'),
              NOW(),
              NOW()
       FROM gs
       ON CONFLICT (user_id, work_date) DO NOTHING`
    );
    const capRes = await fetch(`${env.baseUrl}/api/export/attendance?format=csv`, { headers: { cookie: hrCookie } });
    assert.equal(capRes.status, 400);
    const capJson = await capRes.json();
    assert.match(capJson.error, /50,000/);
  } finally {
    await env.close();
  }
});