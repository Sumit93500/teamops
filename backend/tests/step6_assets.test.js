import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

import { _getActiveTestSchemas, createTestDb } from "./helpers/db.js";
import { seedDemo } from "../db/seed-demo.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { hashPassword, resolveEncryptionKey } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { assignAsset, computeDepreciation, disposeAsset, toBigIntPaise } from "../src/assets.js";
import {
  depreciation as sourceDepreciation,
  disposalFigures as sourceDisposalFigures,
} from "../../assets/js/data/depreciation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const BACKEND_ROOT = path.resolve(__dirname, "..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s6-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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
  return { db, baseUrl, close, setNow: (ms) => { clock = ms; } };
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

// ---------- Fix 0a & 0b: setup.js NODE_ENV + failing-test schema cleanup ----------

test("Fix 0a: tests/setup.js sets NODE_ENV=test and keeps production key guard intact", () => {
  assert.equal(process.env.NODE_ENV, "test");
  assert.throws(
    () => resolveEncryptionKey(null, { NODE_ENV: "production", DATABASE_URL: "postgres://u:p@localhost:5432/db" }),
    /APP_ENCRYPTION_KEY is required/
  );
  assert.deepEqual(_getActiveTestSchemas(), []);
});

test("Fix 0b: drop-schema helper runs cleanly and failing child test leaves no test_* schema behind", async () => {
  // Always verify drop-schema helper handles empty invocation cleanly.
  const dropNoop = spawnSync(
    process.execPath,
    [path.join(BACKEND_ROOT, "tests", "helpers", "drop-schema.js")],
    { cwd: BACKEND_ROOT, encoding: "utf8" }
  );
  assert.equal(dropNoop.status, 0);

  // Verify after/exit cleanup in a child node:test process that fails without calling db.close().
  const relTmp = `tests/_tmp_fail_cleanup_${process.pid}.test.mjs`;
  const tmpFile = path.join(BACKEND_ROOT, relTmp);
  const script = [
    'import test from "node:test";',
    'import assert from "node:assert/strict";',
    'import { createTestDb, _getActiveTestSchemas } from "./helpers/db.js";',
    'test("intentional failure skips db.close", async () => {',
    "  const db = await createTestDb({ migrate: false });",
    "  assert.ok(db);",
    "  if (process.env.DATABASE_URL) assert.equal(_getActiveTestSchemas().length, 1);",
    '  assert.fail("intentional failure");',
    "});",
  ].join("\n");

  fs.writeFileSync(tmpFile, script, "utf8");
  let childRes;
  const childEnv = { ...process.env };
  delete childEnv.NODE_TEST_CONTEXT;
  try {
    childRes = spawnSync(
      process.execPath,
      ["--import", "./tests/setup.js", "--test", relTmp],
      { cwd: BACKEND_ROOT, encoding: "utf8", env: childEnv }
    );
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
  assert.notEqual(
    childRes.status,
    0,
    `Expected failing child test exit != 0; stdout=${childRes.stdout}; stderr=${childRes.stderr}`
  );

  if (process.env.DATABASE_URL) {
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      const leftover = await client.query(
        "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'test_%'"
      );
      const fromChild = leftover.rows.filter((r) => !r.schema_name.startsWith(`test_${process.pid}_`));
      assert.equal(fromChild.length, 0, `Leftover schemas: ${JSON.stringify(fromChild)}`);
    } finally {
      await client.end();
    }
  }
});

// ---------- 1. Asset register, uniqueness, assignments & concurrency ----------

test("Assets: unique tag/serial, access-card rejected, assign/return/transfer history, and 10 parallel assigns", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-IT", name: "IT Ops", email: "it@co.com", role: "it" });
    await seedUser(env.db, { id: "E-1", name: "Emp One", email: "e1@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-2", name: "Emp Two", email: "e2@co.com", role: "emp" });
    await seedUser(env.db, {
      id: "E-LEFT",
      name: "Former Emp",
      email: "left@co.com",
      role: "emp",
      dateOfLeaving: "2026-05-01",
      status: "inactive",
    });

    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const admReq = await loginAgent(env.baseUrl, "adm@co.com");

    // Reject access-card (stock item, not fixed asset).
    const cardRes = await itReq("POST", "/api/assets", {
      category: "access-card",
      name: "Door Card",
    });
    assert.equal(cardRes.status, 400);
    assert.equal(cardRes.data.field, "category");

    // Create first asset -> auto AST-0001.
    const c1 = await itReq("POST", "/api/assets", {
      category: "laptop",
      name: "ThinkPad X1",
      serial: "SN-X1-100",
      locationId: "OFF-1",
      purchasePrice: 85000,
      purchaseDate: "2025-01-10",
    });
    assert.equal(c1.status, 200);
    const a1 = c1.data.record;
    assert.equal(a1.tag, "AST-0001");
    assert.equal(a1.tagEdited, false);
    assert.equal(a1.state, "in-store");

    // Duplicate case-insensitive tag refused (409).
    const dupTag = await itReq("POST", "/api/assets", {
      category: "laptop",
      name: "Other Laptop",
      tag: "ast-0001",
    });
    assert.equal(dupTag.status, 409);

    // Duplicate non-blank serial refused (409); blank serial allowed.
    const dupSerial = await itReq("POST", "/api/assets", {
      category: "monitor",
      name: "Dell 24",
      serial: "sn-x1-100",
    });
    assert.equal(dupSerial.status, 409);

    const blank1 = await itReq("POST", "/api/assets", { category: "furniture", name: "Chair 1", serial: "" });
    const blank2 = await itReq("POST", "/api/assets", { category: "furniture", name: "Chair 2", serial: "" });
    assert.equal(blank1.status, 200);
    assert.equal(blank2.status, 200);

    // Tag editable once, second rename refused (400).
    const tagEdit1 = await itReq("PUT", `/api/assets/${a1.id}`, { tag: "LAP-001", version: a1.version });
    assert.equal(tagEdit1.status, 200);
    assert.equal(tagEdit1.data.record.tag, "LAP-001");
    assert.equal(tagEdit1.data.record.tagEdited, true);

    const tagEdit2 = await itReq("PUT", `/api/assets/${a1.id}`, {
      tag: "LAP-002",
      version: tagEdit1.data.record.version,
    });
    assert.equal(tagEdit2.status, 400);

    // Assign to leaver refused.
    const leaverAssign = await itReq("POST", `/api/assets/${a1.id}/assign`, {
      personId: "E-LEFT",
      version: tagEdit1.data.record.version,
    });
    assert.equal(leaverAssign.status, 400);

    // Assign -> Return -> Assign -> Transfer builds full assignment history.
    const asg1 = await itReq("POST", `/api/assets/${a1.id}/assign`, {
      personId: "E-1",
      date: "2026-06-01",
      condition: "good",
      version: tagEdit1.data.record.version,
    });
    assert.equal(asg1.status, 200);
    assert.equal(asg1.data.record.state, "assigned");
    assert.equal(asg1.data.record.holderId, "E-1");

    const ret1 = await itReq("POST", `/api/assets/${a1.id}/return`, {
      date: "2026-06-05",
      condition: "good",
      version: asg1.data.record.version,
    });
    assert.equal(ret1.status, 200);
    assert.equal(ret1.data.record.state, "in-store");
    assert.equal(ret1.data.record.holderId, null);

    // Concurrency test: 10 parallel assignAsset calls -> 1 succeeds, 9 fail, 1 open row.
    const parallel = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        assignAsset(env.db, {
          actorId: "E-IT",
          actorPerms: ["assets:issue", "assets:view-all"],
          assetId: a1.id,
          personId: idx % 2 === 0 ? "E-1" : "E-2",
          date: "2026-06-06",
          now: Date.UTC(2026, 5, 15, 9, 0, 0),
        })
      )
    );
    const winners = parallel.filter((r) => r.ok);
    const losers = parallel.filter((r) => !r.ok);
    assert.equal(winners.length, 1);
    assert.equal(losers.length, 9);

    const openAssigns = await env.db.query(
      "SELECT * FROM asset_assignments WHERE asset_id = $1 AND assigned_to IS NULL",
      [a1.id]
    );
    assert.equal(openAssigns.rows.length, 1);

    // Transfer from current holder to the other employee.
    const curHolder = winners[0].record.holderId;
    const targetEmp = curHolder === "E-1" ? "E-2" : "E-1";
    const xfer = await itReq("POST", `/api/assets/${a1.id}/transfer`, {
      toPersonId: targetEmp,
      date: "2026-06-10",
      version: winners[0].record.version,
    });
    assert.equal(xfer.status, 200);
    assert.equal(xfer.data.record.state, "assigned");
    assert.equal(xfer.data.record.holderId, targetEmp);

    const fullView = await admReq("GET", `/api/assets/${a1.id}`);
    assert.equal(fullView.status, 200);
    assert.equal(fullView.data.record.assignments.length, 3);
    assert.equal(fullView.data.record.assignments.filter((x) => x.to === null).length, 1);
  } finally {
    await env.close();
  }
});

// ---------- 2. Role visibility, value hiding, leaver unreturned & lifecycle ----------

test("Assets: value visibility per role, leaver unreturned list, maintenance, retire, dispose & stale 409", async () => {
  const env = await setupEnv(Date.UTC(2026, 3, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-FIN", name: "Finance", email: "fin@co.com", role: "fin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr" });
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it" });
    await seedUser(env.db, { id: "E-EMP1", name: "Holder", email: "emp1@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-EMP2", name: "Other", email: "emp2@co.com", role: "emp" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const finReq = await loginAgent(env.baseUrl, "fin@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const emp1Req = await loginAgent(env.baseUrl, "emp1@co.com");
    const emp2Req = await loginAgent(env.baseUrl, "emp2@co.com");

    // Create Redmi Note 10 sample asset (disposal figures checked too).
    const created = await itReq("POST", "/api/assets", {
      category: "phone",
      name: "Redmi Note 10",
      purchaseDate: "2021-05-10",
      purchasePrice: 14999,
      salvageValue: 749.95,
      depreciationMethod: "wdv",
      wdvRatePercent: 63.16,
      usefulLifeYears: 3,
    });
    assert.equal(created.status, 200);
    const assetId = created.data.record.id;

    // Assign to E-EMP1.
    const assigned = await itReq("POST", `/api/assets/${assetId}/assign`, {
      personId: "E-EMP1",
      date: "2026-04-01",
      version: created.data.record.version,
    });
    assert.equal(assigned.status, 200);

    // Value hiding checks: hr, it, emp1 do NOT see prices; fin and adm DO; emp2 gets 404 on emp1's asset.
    for (const [label, fn] of [["hr", hrReq], ["it", itReq], ["emp1", emp1Req]]) {
      const r = await fn("GET", `/api/assets/${assetId}`);
      assert.equal(r.status, 200, label);
      assert.equal("purchasePricePaise" in r.data.record, false, `${label} must not see purchasePricePaise`);
      assert.equal("salvageValuePaise" in r.data.record, false, `${label} must not see salvageValuePaise`);
      const depDeny = await fn("GET", `/api/assets/${assetId}/depreciation`);
      assert.equal(depDeny.status, 403, `${label} must be refused depreciation endpoint`);
    }

    const emp2View = await emp2Req("GET", `/api/assets/${assetId}`);
    assert.equal(emp2View.status, 404);

    // Simulate E-EMP1 leaving while holding asset -> must stay assigned and appear in not-returned.
    await env.db.query("UPDATE users SET status = 'inactive', date_of_leaving = '2026-04-10' WHERE id = 'E-EMP1'");
    const notRet = await hrReq("GET", "/api/assets/not-returned");
    assert.equal(notRet.status, 200);
    assert.equal(notRet.data.record.unreturned.length, 1);
    assert.equal(notRet.data.record.unreturned[0].personId, "E-EMP1");
    assert.equal(notRet.data.record.unreturned[0].asset.id, assetId);
    assert.equal("purchasePricePaise" in notRet.data.record.unreturned[0].asset, false);

    for (const [label, fn] of [["fin", finReq], ["admin", admReq]]) {
      const r = await fn("GET", `/api/assets/${assetId}`);
      assert.equal(r.status, 200, label);
      assert.equal(r.data.record.purchasePricePaise, 1499900);
      assert.equal(r.data.record.salvageValuePaise, 74995);
      const depOk = await fn("GET", `/api/assets/${assetId}/depreciation?asOf=2026-03-31`);
      assert.equal(depOk.status, 200);
    }

    // Stale version -> 409.
    const staleReturn = await itReq("POST", `/api/assets/${assetId}/return`, {
      date: "2026-04-12",
      version: 99,
    });
    assert.equal(staleReturn.status, 409);

    // Return, open maintenance, close maintenance, retire, dispose.
    const returned = await itReq("POST", `/api/assets/${assetId}/return`, {
      date: "2026-04-12",
      version: assigned.data.record.version,
    });
    assert.equal(returned.status, 200);
    const afterRetNotRet = await hrReq("GET", "/api/assets/not-returned");
    assert.equal(afterRetNotRet.data.record.unreturned.length, 0);

    const maintOpen = await itReq("POST", `/api/assets/${assetId}/maintenance`, {
      date: "2026-04-13",
      issue: "Battery replacement",
      vendorName: "Service Center",
      version: returned.data.record.version,
    });
    assert.equal(maintOpen.status, 200);
    const assetUnderMaint = await itReq("GET", `/api/assets/${assetId}`);
    assert.equal(assetUnderMaint.data.record.state, "under-maintenance");

    const badAssign = await itReq("POST", `/api/assets/${assetId}/assign`, {
      personId: "E-EMP2",
      version: assetUnderMaint.data.record.version,
    });
    assert.equal(badAssign.status, 409);

    const maintClose = await itReq("POST", `/api/assets/maintenance/${maintOpen.data.record.id}/close`, {
      date: "2026-04-14",
      costPaise: 250000,
      version: maintOpen.data.record.version,
    });
    assert.equal(maintClose.status, 200);
    assert.equal(maintClose.data.record.status, "done");
    const assetBackInStore = await itReq("GET", `/api/assets/${assetId}`);
    assert.equal(assetBackInStore.data.record.state, "in-store");

    const retired = await itReq("POST", `/api/assets/${assetId}/retire`, {
      date: "2026-04-14",
      reason: "End of life",
      version: assetBackInStore.data.record.version,
    });
    assert.equal(retired.status, 200);
    assert.equal(retired.data.record.state, "retired");

    // Verify disposal ends any lingering open assignment and hides financial details from IT while Finance sees them.
    await env.db.query(
      "INSERT INTO asset_assignments (asset_id, person_id, assigned_from, assigned_to, issued_by, condition_at_issue, created_at, updated_at) VALUES ($1, 'E-EMP2', '2026-04-14', NULL, 'E-IT', 'good', '2026-04-14T00:00:00.000Z', '2026-04-14T00:00:00.000Z')",
      [assetId]
    );
    const disposed = await itReq("POST", `/api/assets/${assetId}/dispose`, {
      date: "2026-04-15",
      reason: "Sold to recycler",
      saleValue: 1500,
      version: retired.data.record.version,
    });
    assert.equal(disposed.status, 200);
    assert.equal(disposed.data.record.state, "disposed");
    assert.equal("disposal" in disposed.data.record, false); // IT has no assets:view-values

    const openAfterDisp = await env.db.query(
      "SELECT * FROM asset_assignments WHERE asset_id = $1 AND assigned_to IS NULL",
      [assetId]
    );
    assert.equal(openAfterDisp.rows.length, 0);

    const finDispView = await finReq("GET", `/api/assets/${assetId}`);
    assert.equal(finDispView.status, 200);
    assert.equal(finDispView.data.record.disposal.saleValuePaise, 150000);

    // Verify permission denials across roles.
    assert.equal((await hrReq("POST", "/api/assets", { category: "laptop", name: "No" })).status, 403);
    assert.equal((await finReq("POST", "/api/assets", { category: "laptop", name: "No" })).status, 403);
    assert.equal((await emp2Req("POST", `/api/assets/${assetId}/assign`, { personId: "E-EMP2" })).status, 403);
    assert.equal((await hrReq("POST", `/api/assets/${assetId}/maintenance`, { issue: "No" })).status, 403);
  } finally {
    await env.close();
  }
});

// ---------- 3. Exact depreciation parity against assets/js/data/depreciation.js ----------

test("Depreciation: exact paise & schedule parity with source depreciation.js on all 3 sample assets", async () => {
  const samples = [
    {
      name: "HP LaserJet Pro printer",
      params: {
        cost: 32500,
        salvage: 1625,
        purchaseDate: "2023-06-12",
        method: "slm",
        usefulLifeYears: 5,
      },
      dates: ["2023-06-11", "2023-06-12", "2024-02-29", "2026-04-15", "2028-06-12"],
    },
    {
      name: "Dell Latitude 5410",
      params: {
        cost: 62000,
        salvage: 3100,
        purchaseDate: "2021-02-01",
        method: "slm",
        usefulLifeYears: 3,
      },
      dates: ["2021-02-01", "2022-02-01", "2024-01-31", "2024-02-01", "2026-04-15"],
    },
    {
      name: "Redmi Note 10",
      params: {
        cost: 14999,
        salvage: 749.95,
        purchaseDate: "2021-05-10",
        method: "wdv",
        usefulLifeYears: 3,
        wdvRatePercent: 63.16,
        disposalDate: "2026-03-31",
      },
      dates: ["2021-05-10", "2022-05-10", "2024-02-29", "2026-03-31", "2026-06-01"],
      saleValue: 1500,
    },
  ];

  for (const s of samples) {
    for (const asOf of s.dates) {
      const src = sourceDepreciation(s.params, asOf, { schedule: true });
      const srv = computeDepreciation(
        {
          purchasePricePaise: toBigIntPaise(s.params.cost),
          salvageValuePaise: toBigIntPaise(s.params.salvage),
          purchaseDate: s.params.purchaseDate,
          depreciationMethod: s.params.method,
          usefulLifeYears: s.params.usefulLifeYears,
          wdvRateBp: s.params.wdvRatePercent ? Number(toBigIntPaise(s.params.wdvRatePercent)) : 0,
          disposalDate: s.params.disposalDate,
        },
        asOf,
        { schedule: true }
      );
      assert.equal(srv.ok, src.ok, `${s.name} @ ${asOf}`);
      assert.equal(srv.record.accumulated, src.accumulated, `${s.name} accumulated @ ${asOf}`);
      assert.equal(srv.record.bookValue, src.bookValue, `${s.name} bookValue @ ${asOf}`);
      assert.equal(srv.record.annualCharge, src.annualCharge, `${s.name} annualCharge @ ${asOf}`);
      assert.equal(srv.record.fullyDepreciated, src.fullyDepreciated, `${s.name} fullyDepreciated @ ${asOf}`);
      assert.equal(srv.record.fullyDepreciatedOn, src.fullyDepreciatedOn, `${s.name} fullyDepreciatedOn @ ${asOf}`);
      assert.equal(srv.record.endsOn, src.endsOn, `${s.name} endsOn @ ${asOf}`);
      assert.equal(srv.record.schedule.years.length, src.schedule.years.length, `${s.name} years len @ ${asOf}`);
      for (let i = 0; i < src.schedule.years.length; i += 1) {
        assert.equal(srv.record.schedule.years[i].year, src.schedule.years[i].year);
        assert.equal(srv.record.schedule.years[i].from, src.schedule.years[i].from);
        assert.equal(srv.record.schedule.years[i].to, src.schedule.years[i].to);
        assert.equal(srv.record.schedule.years[i].opening, src.schedule.years[i].opening);
        assert.equal(srv.record.schedule.years[i].charge, src.schedule.years[i].charge);
        assert.equal(srv.record.schedule.years[i].closing, src.schedule.years[i].closing);
      }
      assert.equal(srv.record.schedule.financialYears.length, src.schedule.financialYears.length);
      assert.equal(srv.record.schedule.months.length, src.schedule.months.length);
    }
  }

  // Disposal figures parity via disposeAsset for Redmi Note 10 on 2026-03-31.
  const env = await setupEnv(Date.UTC(2026, 3, 1, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-FIN", name: "Finance", email: "fin2@co.com", role: "fin" });
    await env.db.query(
      `INSERT INTO assets
         (id, tag, category, name, state, condition, purchase_date, purchase_price_paise, salvage_value_paise, depreciation_method, useful_life_years, wdv_rate_bp, version, created_at, updated_at)
       VALUES ('AST-REDMI', 'AST-9001', 'phone', 'Redmi Note 10', 'retired', 'fair', '2021-05-10', 1499900, 74995, 'wdv', 3, 6316, 1, '2026-03-31T00:00:00.000Z', '2026-03-31T00:00:00.000Z')`
    );
    const disp = await disposeAsset(env.db, {
      actorId: "E-FIN",
      actorPerms: ["assets:manage", "assets:view-values"],
      assetId: "AST-REDMI",
      date: "2026-03-31",
      reason: "End of life sale",
      saleValue: 1500,
      version: 1,
      now: Date.UTC(2026, 3, 1, 9, 0, 0),
    });
    assert.equal(disp.ok, true);
    const srcDisp = sourceDisposalFigures(samples[2].params, "2026-03-31", 1500);
    assert.equal(Number(disp.record.disposal.bookValuePaise) / 100, srcDisp.bookValue);
    assert.equal(Number(disp.record.disposal.saleValuePaise) / 100, srcDisp.saleValue);
    assert.equal(Number(disp.record.disposal.gainOrLossPaise) / 100, srcDisp.gainOrLoss);
  } finally {
    await env.close();
  }
});

// ---------- 4. Asset request approval chain, self-approval refusal & idempotency ----------

test("Asset requests: manager -> admin -> fulfilment chain, self-approval refused, idempotent, cancel/close", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it" });
    await seedUser(env.db, { id: "E-MGR", name: "Manager", email: "mgr@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-EMP", name: "Requester", email: "emp@co.com", role: "emp", managerId: "E-MGR" });
    await seedUser(env.db, { id: "E-PEER", name: "Peer", email: "peer@co.com", role: "emp" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const mgrReq = await loginAgent(env.baseUrl, "mgr@co.com");
    const empReq = await loginAgent(env.baseUrl, "emp@co.com");
    const peerReq = await loginAgent(env.baseUrl, "peer@co.com");

    const lapRes = await itReq("POST", "/api/assets", { category: "laptop", name: "Spare MacBook", locationId: "OFF-1" });
    assert.equal(lapRes.status, 200);
    const lap = lapRes.data.record;

    // Requester submits laptop request -> stage manager.
    const sub = await empReq("POST", "/api/assets/requests", { assetType: "laptop", reason: "Old battery swollen" });
    assert.equal(sub.status, 200);
    const arq = sub.data.record;
    assert.equal(arq.status, "pending");
    assert.equal(arq.stage, "manager");

    // Self-approval refused; IT has no assets:approve and is not manager -> 403; peer cannot view -> 404.
    assert.equal((await empReq("POST", `/api/assets/requests/${arq.id}/decide`, { decision: "approve" })).status, 403);
    assert.equal((await itReq("POST", `/api/assets/requests/${arq.id}/decide`, { decision: "approve" })).status, 403);
    assert.equal((await peerReq("GET", `/api/assets/requests/${arq.id}`)).status, 404);

    // Manager approves -> stage admin.
    const d1 = await mgrReq("POST", `/api/assets/requests/${arq.id}/decide`, {
      decision: "approve",
      version: arq.version,
    });
    assert.equal(d1.status, 200);
    assert.equal(d1.data.record.status, "pending");
    assert.equal(d1.data.record.stage, "admin");

    // Stale version refused.
    assert.equal(
      (await admReq("POST", `/api/assets/requests/${arq.id}/decide`, { decision: "approve", version: arq.version })).status,
      409
    );

    // Admin approves -> status approved, stage fulfilment.
    const d2 = await admReq("POST", `/api/assets/requests/${arq.id}/decide`, {
      decision: "approve",
      version: d1.data.record.version,
    });
    assert.equal(d2.status, 200);
    assert.equal(d2.data.record.status, "approved");
    assert.equal(d2.data.record.stage, "fulfilment");

    // Repeat approve is idempotent (200).
    const d2Again = await admReq("POST", `/api/assets/requests/${arq.id}/decide`, { decision: "approve" });
    assert.equal(d2Again.status, 200);

    // IT lacks assets:assign -> 403 on fulfil.
    assert.equal(
      (await itReq("POST", `/api/assets/requests/${arq.id}/fulfil`, { assetId: lap.id })).status,
      403
    );

    // Admin fulfils -> asset issued to requester.
    const ful = await admReq("POST", `/api/assets/requests/${arq.id}/fulfil`, {
      assetId: lap.id,
      version: d2.data.record.version,
    });
    assert.equal(ful.status, 200);
    assert.equal(ful.data.record.status, "fulfilled");
    assert.equal(ful.data.record.assetTag, lap.tag);
    assert.equal(ful.data.record.asset.holderId, "E-EMP");

    // Repeat fulfil is idempotent (200).
    const fulAgain = await admReq("POST", `/api/assets/requests/${arq.id}/fulfil`, { assetId: lap.id });
    assert.equal(fulAgain.status, 200);

    // Cancel flow + Close without issue flow.
    const sub2 = await empReq("POST", "/api/assets/requests", { assetType: "monitor", reason: "Dual monitor" });
    assert.equal(sub2.status, 200);
    const can2 = await empReq("POST", `/api/assets/requests/${sub2.data.record.id}/cancel`, {
      version: sub2.data.record.version,
    });
    assert.equal(can2.status, 200);
    assert.equal(can2.data.record.status, "cancelled");

    const sub3 = await empReq("POST", "/api/assets/requests", { assetType: "phone", reason: "Test device" });
    assert.equal(sub3.status, 200);
    const mgr3 = await mgrReq("POST", `/api/assets/requests/${sub3.data.record.id}/decide`, { decision: "approve" });
    const adm3 = await admReq("POST", `/api/assets/requests/${sub3.data.record.id}/decide`, { decision: "approve" });
    const cls3 = await admReq("POST", `/api/assets/requests/${sub3.data.record.id}/close`, {
      note: "No stock",
      version: adm3.data.record.version,
    });
    assert.equal(cls3.status, 200);
    assert.equal(cls3.data.record.status, "closed");
    assert.equal(mgr3.status, 200);
  } finally {
    await env.close();
  }
});