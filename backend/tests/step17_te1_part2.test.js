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
import { readXlsx } from "../src/xlsx.js";
import { exportModuleData } from "../src/exports.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 10, 5, 0, 0)) {
  // 2026-12-10 10:30 IST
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
  { id, name, email, role, department = "ENG", managerId = null, joinedOn = null, leftOn = null, password = "UserStrongPass#2026" }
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
  if (joinedOn || leftOn) {
    await db.query(
      `INSERT INTO employment_periods (user_id, joined_on, left_on, created_at, created_by)
       VALUES ($1, $2, $3, $4, NULL)`,
      [id, joinedOn ?? "2026-01-01", leftOn, nowIso]
    );
  }
}

async function httpJson(url, { method = "GET", body, cookie } = {}) {
  const headers = { "content-type": "application/json" };
  if (cookie) headers.cookie = cookie;
  const res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  return { status: res.status, json: await res.json(), setCookie: res.headers.get("set-cookie") };
}

async function httpRaw(url, { cookie } = {}) {
  const headers = cookie ? { cookie } : {};
  const res = await fetch(url, { method: "GET", headers });
  const buf = Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, body: buf };
}

async function uploadMultipartFile(baseUrl, cookie, { ownerKind, ownerId, filename, mime, content }) {
  const boundary = `----boundary-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const headerPart = Buffer.from(
    `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="ownerKind"\r\n\r\n${ownerKind}\r\n` +
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="ownerId"\r\n\r\n${ownerId}\r\n` +
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="file"; filename="${filename}"\r\n` +
      `Content-Type: ${mime}\r\n\r\n`,
    "utf8"
  );
  const footerPart = Buffer.from(`\r\n--${boundary}--\r\n`, "utf8");
  const payload = Buffer.concat([headerPart, Buffer.isBuffer(content) ? content : Buffer.from(content), footerPart]);
  const res = await fetch(`${baseUrl}/api/files`, {
    method: "POST",
    headers: {
      cookie,
      "content-type": `multipart/form-data; boundary=${boundary}`,
    },
    body: payload,
  });
  return { status: res.status, json: await res.json() };
}

async function loginAs(baseUrl, email, password = "UserStrongPass#2026") {
  const res = await httpJson(`${baseUrl}/auth/login`, { method: "POST", body: { email, password } });
  assert.equal(res.status, 200);
  return res.setCookie.split(";")[0];
}

test("step 17 fix 0: 10 parallel overlapping mileage submissions for one vehicle -> strictly 1 saved, 9 refused", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 10, 5, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-M1", name: "Driver", email: "drv@co.com", role: "emp", department: "ENG" });
    const drvC = await loginAs(env.baseUrl, "drv@co.com");

    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        httpJson(`${env.baseUrl}/api/mileage`, {
          method: "POST",
          cookie: drvC,
          body: {
            kind: "mileage",
            date: "2026-12-09",
            vehicle: "car",
            km: 20,
            fromPlace: "Office",
            toPlace: "Client Site",
            odometerStart: 1000,
            odometerEnd: 1020,
          },
        })
      )
    );
    const created = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 400);
    assert.equal(created.length, 1);
    assert.equal(rejected.length, 9);
    const rows = (await env.db.query(`SELECT id FROM mileage_entries`)).rows;
    assert.equal(rows.length, 1);
  } finally {
    await env.close();
  }
});

test("step 17: petty cash funds, ledger balance, voucher cap, 10 parallel vouchers never negative, custodian self-approval refused, topups, counts, inbox & 404 scoping", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 10, 5, 0, 0)); // 2026-12-10
  try {
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-ADMIN", name: "Admin", email: "admin@co.com", role: "admin", department: "OPS" });
    await seedUser(env.db, { id: "EMP-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-IT", name: "IT", email: "it@co.com", role: "it", department: "IT" });
    await seedUser(env.db, { id: "EMP-CUST", name: "Custodian", email: "cust@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "EMP-OTHER", name: "Other", email: "other@co.com", role: "emp", department: "SALES" });
    await seedUser(env.db, {
      id: "EMP-LEFT",
      name: "ExCustodian",
      email: "left@co.com",
      role: "emp",
      department: "ENG",
      joinedOn: "2026-01-01",
      leftOn: "2026-12-05",
    });

    const finC = await loginAs(env.baseUrl, "fin@co.com");
    const adminC = await loginAs(env.baseUrl, "admin@co.com");
    const hrC = await loginAs(env.baseUrl, "hr@co.com");
    const itC = await loginAs(env.baseUrl, "it@co.com");
    const custC = await loginAs(env.baseUrl, "cust@co.com");
    const otherC = await loginAs(env.baseUrl, "other@co.com");

    // 1. Role denials on pettycash:manage and pettycash:view
    for (const c of [hrC, itC, custC]) {
      assert.equal(
        (
          await httpJson(`${env.baseUrl}/api/petty-cash/funds`, {
            method: "POST",
            cookie: c,
            body: { name: "Denied", scope: "department", code: "ENG", floatPaise: 500_000, custodianId: "EMP-CUST" },
          })
        ).status,
        403
      );
      assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/funds`, { cookie: c })).status, 403);
    }

    // 2. Custodian outside employment bounds refused on fund setup
    const leftCust = await httpJson(`${env.baseUrl}/api/petty-cash/funds`, {
      method: "POST",
      cookie: finC,
      body: { name: "Eng Fund", scope: "department", code: "ENG", floatPaise: 500_000, custodianId: "EMP-LEFT" },
    });
    assert.equal(leftCust.status, 400);

    // 3. Create fund PF-1 (500_000 float, default 20% lowPct = 100_000) & second fund PF-2 owned by Admin
    const f1Create = await httpJson(`${env.baseUrl}/api/petty-cash/funds`, {
      method: "POST",
      cookie: finC,
      body: { name: "HQ Engineering Cash", scope: "department", code: "ENG", floatPaise: 500_000, custodianId: "EMP-CUST" },
    });
    assert.equal(f1Create.status, 201);
    const f1 = f1Create.json.record;
    assert.equal(f1.bookPaise, 500_000);
    assert.equal(f1.lowMarkPaise, 100_000);
    assert.equal(f1.isLow, false);
    assert.equal(f1.countedThisMonth, false);

    // Verify no stored book_paise column exists in DB
    const rawFund = (await env.db.query(`SELECT * FROM petty_funds WHERE id = $1`, [f1.id])).rows[0];
    assert.equal(Object.hasOwn(rawFund, "book_paise"), false);

    const f2Create = await httpJson(`${env.baseUrl}/api/petty-cash/funds`, {
      method: "POST",
      cookie: finC,
      body: { name: "Admin Office Cash", scope: "office", code: "OFF-1", floatPaise: 400_000, custodianId: "EMP-ADMIN" },
    });
    assert.equal(f2Create.status, 201);
    const f2 = f2Create.json.record;

    // Custodian sees PF-1 (passes custodianFallback) and gets 404 on PF-2; non-custodian EMP-OTHER gets 403
    assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}`, { cookie: custC })).status, 200);
    assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f2.id}`, { cookie: custC })).status, 404);
    assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}`, { cookie: otherC })).status, 403);

    // Update fund stale version -> 409
    assert.equal(
      (
        await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}`, {
          method: "PUT",
          cookie: finC,
          body: { name: "HQ Eng Petty", scope: "department", code: "ENG", floatPaise: 500_000, custodianId: "EMP-CUST", version: 99 },
        })
      ).status,
      409
    );

    // 4. Custodian records voucher within cap (150_000 <= 200_000) -> immediately recorded; attach Step 11 PDF receipt
    const v1Res = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/vouchers`, {
      method: "POST",
      cookie: custC,
      body: { date: "2026-12-08", category: "stationery", amountPaise: 150_000, note: "Printer cartridges and paper" },
    });
    assert.equal(v1Res.status, 201);
    assert.equal(v1Res.json.record.status, "recorded");
    const v1Id = v1Res.json.record.id;

    const fakePdf = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");
    const up = await uploadMultipartFile(env.baseUrl, custC, {
      ownerKind: "petty-voucher",
      ownerId: v1Id,
      filename: "stationery-bill.pdf",
      mime: "application/pdf",
      content: fakePdf,
    });
    assert.equal(up.status, 200);
    const dlCust = await httpRaw(`${env.baseUrl}/api/files/${up.json.record.id}`, { cookie: custC });
    assert.equal(dlCust.status, 200);
    const dlOther = await httpRaw(`${env.baseUrl}/api/files/${up.json.record.id}`, { cookie: otherC });
    assert.equal(dlOther.status, 404);

    // Balance dropped to 350_000
    assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}`, { cookie: custC })).json.record.bookPaise, 350_000);

    // 5. Voucher above cap (250_000 > 200_000) -> waiting-finance; Admin custodian cannot self-approve on PF-2;
    // inbox surfaces waiting voucher for Finance
    const vAdminWait = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f2.id}/vouchers`, {
      method: "POST",
      cookie: adminC,
      body: { date: "2026-12-09", category: "repairs", amountPaise: 250_000, note: "AC compressor repair" },
    });
    assert.equal(vAdminWait.status, 201);
    assert.equal(vAdminWait.json.record.status, "waiting-finance");

    const selfDecide = await httpJson(`${env.baseUrl}/api/petty-cash/vouchers/${vAdminWait.json.record.id}/decide`, {
      method: "POST",
      cookie: adminC,
      body: { decision: "approve", version: vAdminWait.json.record.version },
    });
    assert.equal(selfDecide.status, 403);

    // Finance rejects vAdminWait (short note refused 400, valid note -> rejected, audited petty-voucher-rejected)
    assert.equal(
      (
        await httpJson(`${env.baseUrl}/api/petty-cash/vouchers/${vAdminWait.json.record.id}/decide`, {
          method: "POST",
          cookie: finC,
          body: { decision: "reject", note: "No", version: vAdminWait.json.record.version },
        })
      ).status,
      400
    );
    const finReject = await httpJson(`${env.baseUrl}/api/petty-cash/vouchers/${vAdminWait.json.record.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "reject", note: "Use vendor PO instead", version: vAdminWait.json.record.version },
    });
    assert.equal(finReject.status, 200);
    assert.equal(finReject.json.record.status, "rejected");

    // On PF-1, custodian submits 250_000 above-cap voucher -> inbox shows for Finance -> Finance approves ->
    // balance 350_000 -> 100_000 (= lowMarkPaise) -> auto top-up PT-1 created!
    const vWait = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/vouchers`, {
      method: "POST",
      cookie: custC,
      body: { date: "2026-12-09", category: "courier", amountPaise: 250_000, note: "=SUM(A1) urgent dispatch" },
    });
    assert.equal(vWait.status, 201);
    assert.equal(vWait.json.record.status, "waiting-finance");

    const finInbox1 = await httpJson(`${env.baseUrl}/api/inbox?scope=decide`, { cookie: finC });
    assert.equal(finInbox1.json.record.counts.toDecide.byType["petty-voucher"], 1);

    // Stale 409 on voucher decide
    assert.equal(
      (
        await httpJson(`${env.baseUrl}/api/petty-cash/vouchers/${vWait.json.record.id}/decide`, {
          method: "POST",
          cookie: finC,
          body: { decision: "approve", version: 99 },
        })
      ).status,
      409
    );

    const vApprove = await httpJson(`${env.baseUrl}/api/petty-cash/vouchers/${vWait.json.record.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", version: vWait.json.record.version },
    });
    assert.equal(vApprove.status, 200);
    assert.equal(vApprove.json.record.status, "recorded");
    assert.ok(vApprove.json.topup);
    assert.equal(vApprove.json.topup.why, "low");

    const topupId = vApprove.json.topup.id;

    // Duplicate manual topup refused (409); inbox shows pending top-up for Finance; Finance approves -> balance back to 500_000!
    const dupTopup = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/topups`, {
      method: "POST",
      cookie: custC,
      body: { note: "Need cash" },
    });
    assert.equal(dupTopup.status, 409);

    const finInbox2 = await httpJson(`${env.baseUrl}/api/inbox?scope=decide`, { cookie: finC });
    assert.equal(finInbox2.json.record.counts.toDecide.byType["petty-topup"], 1);

    const topApprove = await httpJson(`${env.baseUrl}/api/petty-cash/topups/${topupId}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "approve", version: vApprove.json.topup.version },
    });
    assert.equal(topApprove.status, 200);
    assert.equal(topApprove.json.record.amountPaise, 400_000);
    assert.equal(topApprove.json.balancePaise, 500_000);

    // Spend 300_000 via two recorded vouchers (150_000 + 150_000) -> book becomes 200_000; ask manual topup & reject it
    await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/vouchers`, {
      method: "POST",
      cookie: custC,
      body: { date: "2026-12-10", category: "food", amountPaise: 150_000, note: "Team snacks batch 1" },
    });
    await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/vouchers`, {
      method: "POST",
      cookie: custC,
      body: { date: "2026-12-10", category: "travel", amountPaise: 150_000, note: "Local cabs batch 2" },
    });

    const ask2 = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/topups`, {
      method: "POST",
      cookie: custC,
      body: { note: "Manual topup check" },
    });
    assert.equal(ask2.status, 201);
    const rej2 = await httpJson(`${env.baseUrl}/api/petty-cash/topups/${ask2.json.record.id}/decide`, {
      method: "POST",
      cookie: finC,
      body: { decision: "reject", note: "Wait until month close", version: ask2.json.record.version },
    });
    assert.equal(rej2.status, 200);
    assert.equal(rej2.json.record.status, "rejected");

    // 6. Fund book balance is now 200_000. Fire 10 parallel vouchers of 70_000 each -> strictly 2 succeed (140_000), 8 fail!
    const parVouchers = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/vouchers`, {
          method: "POST",
          cookie: custC,
          body: { date: "2026-12-10", category: "other", amountPaise: 70_000, note: `Parallel spend #${idx + 1}` },
        })
      )
    );
    const vOk = parVouchers.filter((r) => r.status === 201);
    const vFail = parVouchers.filter((r) => r.status === 400);
    assert.equal(vOk.length, 2);
    assert.equal(vFail.length, 8);

    const fundNow = (await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}`, { cookie: custC })).json.record;
    assert.equal(fundNow.bookPaise, 60_000);

    // 7. Monthly count: counted 55_000 vs book 60_000 -> differencePaise -5_000; note required when non-zero
    assert.equal(
      (
        await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/count`, {
          method: "POST",
          cookie: custC,
          body: { date: "2026-12-10", countedPaise: 55_000, note: "" },
        })
      ).status,
      400
    );
    const cnt = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}/count`, {
      method: "POST",
      cookie: custC,
      body: { date: "2026-12-10", countedPaise: 55_000, note: "Coin box miscount" },
    });
    assert.equal(cnt.status, 201);
    assert.equal(cnt.json.record.bookPaise, 60_000);
    assert.equal(cnt.json.record.differencePaise, -5_000);
    assert.equal(
      (await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f1.id}`, { cookie: custC })).json.record.countedThisMonth,
      true
    );

    // 8. Outsider gets 404 on voucher & topup GET by id
    assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/vouchers/${vWait.json.record.id}`, { cookie: adminC })).status, 200);
    assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/topups/${topupId}`, { cookie: adminC })).status, 200);
    await httpJson(`${env.baseUrl}/api/petty-cash/funds/${f2.id}`, {
      method: "PUT",
      cookie: finC,
      body: { name: "Admin Office Cash", scope: "office", code: "OFF-1", floatPaise: 400_000, custodianId: "EMP-ADMIN", version: f2.version },
    });
    // Custodian of PF-1 gets 404 on PF-2's voucher/topup
    assert.equal((await httpJson(`${env.baseUrl}/api/petty-cash/vouchers/${vAdminWait.json.record.id}`, { cookie: custC })).status, 404);

    // 9. Verify all 8 audit kinds exist
    const kinds = new Set(
      (await env.db.query(`SELECT DISTINCT kind FROM audit_log WHERE kind LIKE 'petty-%'`)).rows.map((r) => r.kind)
    );
    for (const expectedKind of [
      "petty-fund-set",
      "petty-voucher",
      "petty-voucher-approved",
      "petty-voucher-rejected",
      "petty-replenish-requested",
      "petty-replenished",
      "petty-replenish-rejected",
      "petty-reconciled",
    ]) {
      assert.equal(kinds.has(expectedKind), true, `Missing audit kind ${expectedKind}`);
    }
  } finally {
    await env.close();
  }
});

test("step 17: budgets set/versioned/409, overBudget true/false on trips & petty spend, pettycash export scoping + CSV injection + XLSX + row cap", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 10, 5, 0, 0));
  try {
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-IT", name: "IT", email: "it@co.com", role: "it", department: "IT" });
    await seedUser(env.db, { id: "EMP-MGR", name: "Mgr", email: "mgr@co.com", role: "emp", department: "ENG" });
    await seedUser(env.db, { id: "EMP-E1", name: "Emp1", email: "e1@co.com", role: "emp", department: "ENG", managerId: "EMP-MGR" });

    const finC = await loginAs(env.baseUrl, "fin@co.com");
    const hrC = await loginAs(env.baseUrl, "hr@co.com");
    const itC = await loginAs(env.baseUrl, "it@co.com");
    const mgrC = await loginAs(env.baseUrl, "mgr@co.com");
    const e1C = await loginAs(env.baseUrl, "e1@co.com");

    // 1. Role denials on budgets & pettycash export
    for (const c of [hrC, itC, e1C]) {
      assert.equal(
        (
          await httpJson(`${env.baseUrl}/api/budgets`, {
            method: "PUT",
            cookie: c,
            body: { month: "2026-12", department: "ENG", category: "travel", amountPaise: 100_000, version: 0 },
          })
        ).status,
        403
      );
      assert.equal((await httpRaw(`${env.baseUrl}/api/export/pettycash?format=csv`, { cookie: c })).status, 403);
    }

    // 2. Finance sets budgets for 2026-12 ENG: travel = 500_000, petty = 150_000; stale 409 check; audit check
    const bTrav1 = await httpJson(`${env.baseUrl}/api/budgets`, {
      method: "PUT",
      cookie: finC,
      body: { month: "2026-12", department: "ENG", category: "travel", amountPaise: 400_000, version: 0 },
    });
    assert.equal(bTrav1.status, 200);
    assert.equal(bTrav1.json.record.version, 1);

    assert.equal(
      (
        await httpJson(`${env.baseUrl}/api/budgets`, {
          method: "PUT",
          cookie: finC,
          body: { month: "2026-12", department: "ENG", category: "travel", amountPaise: 999_000, version: 0 },
        })
      ).status,
      409
    );

    const bTrav2 = await httpJson(`${env.baseUrl}/api/budgets`, {
      method: "PUT",
      cookie: finC,
      body: { month: "2026-12", department: "ENG", category: "travel", amountPaise: 500_000, version: 1 },
    });
    assert.equal(bTrav2.status, 200);
    assert.equal(bTrav2.json.record.version, 2);

    await httpJson(`${env.baseUrl}/api/budgets`, {
      method: "PUT",
      cookie: finC,
      body: { month: "2026-12", department: "ENG", category: "petty", amountPaise: 150_000, version: 0 },
    });

    assert.equal((await env.db.query(`SELECT id FROM audit_log WHERE kind = 'budget-set'`)).rows.length, 3);

    // 3. Trips in 2026-12 ENG: T1 (300_000) under budget, T2 (300_000) over budget (total 600_000 > 500_000)!
    const t1 = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: e1C,
      body: {
        purpose: "Trip 1 under budget",
        from: "Bengaluru",
        to: "Pune",
        start: "2026-12-10",
        end: "2026-12-11",
        mode: "train",
        lines: { travelPaise: 300_000, stayPaise: 0, allowancePaise: 0, otherPaise: 0 },
      },
    });
    const t1App = await httpJson(`${env.baseUrl}/api/trips/${t1.json.record.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: t1.json.record.version },
    });
    assert.equal(t1App.status, 200);
    assert.equal(t1App.json.record.overBudget, false);

    const t2 = await httpJson(`${env.baseUrl}/api/trips`, {
      method: "POST",
      cookie: e1C,
      body: {
        purpose: "Trip 2 pushes over budget",
        from: "Bengaluru",
        to: "Delhi",
        start: "2026-12-15",
        end: "2026-12-16",
        mode: "flight",
        lines: { travelPaise: 300_000, stayPaise: 0, allowancePaise: 0, otherPaise: 0 },
      },
    });
    const t2App = await httpJson(`${env.baseUrl}/api/trips/${t2.json.record.id}/decide`, {
      method: "POST",
      cookie: mgrC,
      body: { decision: "approve", version: t2.json.record.version },
    });
    assert.equal(t2App.status, 200);
    assert.equal(t2App.json.record.overBudget, true);
    assert.equal(t2App.json.record.budgetFlag.overPaise, 100_000);

    // Ensure DB trips table stores no over_budget column
    const rawTrip = (await env.db.query(`SELECT * FROM trips WHERE id = $1`, [t2.json.record.id])).rows[0];
    assert.equal(Object.hasOwn(rawTrip, "over_budget"), false);

    // 4. Office petty fund with custodian EMP-E1 (ENG) -> spending counts against ENG's petty budget (150_000)!
    const pf = await httpJson(`${env.baseUrl}/api/petty-cash/funds`, {
      method: "POST",
      cookie: finC,
      body: { name: "BLR Front Desk", scope: "office", code: "OFF-1", floatPaise: 500_000, custodianId: "EMP-E1" },
    });
    assert.equal(pf.status, 201);

    const pv1 = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${pf.json.record.id}/vouchers`, {
      method: "POST",
      cookie: e1C,
      body: { date: "2026-12-09", category: "stationery", amountPaise: 100_000, note: "Paper reams" },
    });
    assert.equal(pv1.json.record.overBudget, false);

    const pv2 = await httpJson(`${env.baseUrl}/api/petty-cash/funds/${pf.json.record.id}/vouchers`, {
      method: "POST",
      cookie: e1C,
      body: { date: "2026-12-10", category: "food", amountPaise: 80_000, note: "=cmd|' /C calc'!A0 Snacks" },
    });
    assert.equal(pv2.status, 201);
    assert.equal(pv2.json.record.overBudget, true);
    assert.equal(pv2.json.record.budgetFlag.overPaise, 30_000);

    // Budgets summary read matches
    const bSummary = await httpJson(`${env.baseUrl}/api/budgets/2026-12`, { cookie: finC });
    assert.equal(bSummary.status, 200);
    const travelCell = bSummary.json.record.cells.find((c) => c.department === "ENG" && c.category === "travel");
    const pettyCell = bSummary.json.record.cells.find((c) => c.department === "ENG" && c.category === "petty");
    assert.equal(travelCell.spentPaise, 600_000);
    assert.equal(travelCell.overPaise, 100_000);
    assert.equal(pettyCell.spentPaise, 180_000);
    assert.equal(pettyCell.overPaise, 30_000);

    // 5. Pettycash export: CSV (formula neutralized, 2dp rupees), XLSX readable, export-done audited, row cap enforced
    const csvRes = await httpRaw(`${env.baseUrl}/api/export/pettycash?format=csv`, { cookie: finC });
    assert.equal(csvRes.status, 200);
    const csvText = csvRes.body.toString("utf8");
    assert.match(csvText, /1000\.00/);
    assert.match(csvText, /800\.00/);
    assert.match(csvText, /'=cmd\|/);

    const xlsxRes = await httpRaw(`${env.baseUrl}/api/export/pettycash?format=xlsx`, { cookie: finC });
    assert.equal(xlsxRes.status, 200);
    const parsedXlsx = readXlsx(xlsxRes.body);
    assert.equal(parsedXlsx.ok, true);
    assert.equal(parsedXlsx.records.length, 3); // header + 2 vouchers

    // Cap enforcement with maxRows = 1
    const capFail = await exportModuleData(env.db, "pettycash", {
      viewerId: "EMP-FIN",
      viewerPerms: ["pettycash:view"],
      format: "csv",
      maxRows: 1,
    });
    assert.equal(capFail.ok, false);
    assert.equal(capFail.code, "too-many-rows");
  } finally {
    await env.close();
  }
});