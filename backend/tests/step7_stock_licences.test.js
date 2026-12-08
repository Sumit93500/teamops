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
import { assignAsset, createAsset, openMaintenance } from "../src/assets.js";
import { recordMovement as stockRecordMovement, recordOpeningBalance } from "../src/stock.js";
import { assignSeat } from "../src/licences.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s7-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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

// ---------- Fix 0: Migration 010 ON DELETE RESTRICT on asset history ----------

test("Fix 0 (migration 010): asset history FKs are ON DELETE RESTRICT and block deleting assets with history", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it" });
    await seedUser(env.db, { id: "E-1", name: "Emp", email: "e1@co.com", role: "emp" });

    // Inspect pg_constraint deltype ('r' = RESTRICT) for history tables referencing assets.
    const fkRows = (
      await env.db.query(
        `SELECT cl.relname AS tbl, c.confdeltype
         FROM pg_constraint c
         JOIN pg_class cl ON cl.oid = c.conrelid
         JOIN pg_class cr ON cr.oid = c.confrelid
         WHERE c.contype = 'f'
           AND pg_table_is_visible(cl.oid)
           AND pg_table_is_visible(cr.oid)
           AND cr.relname = 'assets'
           AND cl.relname IN ('asset_assignments', 'asset_maintenance', 'asset_disposals', 'asset_events', 'asset_requests')
         ORDER BY cl.relname`
      )
    ).rows;
    assert.ok(fkRows.length >= 4);
    for (const row of fkRows) {
      assert.equal(row.confdeltype, "r", `Expected ON DELETE RESTRICT on ${row.tbl}`);
    }

    const created = await createAsset(env.db, {
      actorId: "E-IT",
      actorPerms: ["assets:manage"],
      fields: { category: "laptop", name: "Audit Guard Laptop" },
      now: env.getNow(),
    });
    assert.equal(created.ok, true);
    const assetId = created.record.id;

    // Assign & open maintenance checks that deleting from assets fails cleanly without wiping history.
    const asg = await assignAsset(env.db, {
      actorId: "E-IT",
      actorPerms: ["assets:issue"],
      assetId,
      personId: "E-1",
      now: env.getNow(),
    });
    assert.equal(asg.ok, true);

    await assert.rejects(
      () => env.db.query("DELETE FROM assets WHERE id = $1", [assetId]),
      (err) => err?.code === "23503"
    );
    const evCount = (await env.db.query("SELECT COUNT(*)::int AS cnt FROM asset_events WHERE asset_id = $1", [assetId])).rows[0].cnt;
    assert.ok(evCount >= 2);

    // Also test asset_maintenance FK restrict on a separate asset.
    const c2 = await createAsset(env.db, {
      actorId: "E-IT",
      actorPerms: ["assets:manage"],
      fields: { category: "printer", name: "Maint Guard Printer" },
      now: env.getNow(),
    });
    assert.equal(c2.ok, true);
    await openMaintenance(env.db, {
      actorId: "E-IT",
      actorPerms: ["assets:maintain"],
      assetId: c2.record.id,
      issue: "Roller jam",
      now: env.getNow(),
    });
    await assert.rejects(
      () => env.db.query("DELETE FROM assets WHERE id = $1", [c2.record.id]),
      (err) => err?.code === "23503"
    );
  } finally {
    await env.close();
  }
});

// ---------- 1. Stock ledger append-only, access cards, negative prevention & 10 parallel issues ----------

test("Stock: append-only ledger, computed on-hand, opening once, transfer/reverse, and 10 parallel issues of last 3", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-IT", name: "IT Ops", email: "it@co.com", role: "it" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr" });
    await seedUser(env.db, { id: "E-1", name: "Emp One", email: "e1@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-2", name: "Emp Two", email: "e2@co.com", role: "emp" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const e1Req = await loginAgent(env.baseUrl, "e1@co.com");

    // Verify stock_items has no stored on_hand column.
    const cols = (
      await env.db.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'stock_items' AND table_schema = current_schema()"
      )
    ).rows.map((r) => r.column_name);
    assert.equal(cols.includes("on_hand"), false);
    assert.equal(cols.includes("on_hand_hundredths"), false);

    // Create stock locations.
    const locA = await itReq("POST", "/api/stock/locations", { id: "store-a", name: "Store Room A", officeId: "OFF-1" });
    const locB = await itReq("POST", "/api/stock/locations", { id: "store-b", name: "Store Room B", officeId: "OFF-1" });
    assert.equal(locA.status, 200);
    assert.equal(locB.status, 200);

    // Create an access-card stock item and a consumable item.
    const cardRes = await itReq("POST", "/api/stock/items", {
      name: "Office Access Card",
      sku: "IT-1080",
      category: "it",
      itemKind: "access-card",
      unit: "card",
      reorderLevel: 5,
      unitPrice: 250,
      defaultLocationId: "store-a",
    });
    assert.equal(cardRes.status, 200);
    const card = cardRes.data.record;
    assert.equal(card.itemKind, "access-card");
    assert.equal(card.onHand, 0);

    // Opening balance recorded once per (item, location); 2nd attempt rejected (409).
    const op1 = await itReq("POST", "/api/stock/opening", {
      itemId: card.id,
      locationId: "store-a",
      qty: 5,
      date: "2026-06-01",
      reason: "Initial card count",
    });
    assert.equal(op1.status, 200);
    assert.equal(op1.data.record.item.onHand, 5);

    const opDup = await itReq("POST", "/api/stock/opening", {
      itemId: card.id,
      locationId: "store-a",
      qty: 10,
      date: "2026-06-02",
    });
    assert.equal(opDup.status, 409);

    // Parallel opening race on store-b -> only 1 succeeds!
    const parOpen = await Promise.all(
      Array.from({ length: 5 }, () =>
        recordOpeningBalance(env.db, {
          actorId: "E-IT",
          itemId: card.id,
          locationId: "store-b",
          qty: 2,
          date: "2026-06-01",
          now: env.getNow(),
        })
      )
    );
    assert.equal(parOpen.filter((r) => r.ok).length, 1);
    assert.equal(parOpen.filter((r) => !r.ok).length, 4);

    // Ledger append-only trigger check: UPDATE, DELETE, TRUNCATE must fail.
    const moveId = op1.data.record.movement.id;
    await assert.rejects(() => env.db.query("UPDATE stock_ledger SET qty_hundredths = 999 WHERE id = $1", [moveId]), /append-only/);
    await assert.rejects(() => env.db.query("DELETE FROM stock_ledger WHERE id = $1", [moveId]), /append-only/);
    await assert.rejects(() => env.db.query("TRUNCATE stock_ledger"), /append-only/);

    // Transfer 2 cards from store-b to store-a -> store-b = 0, store-a = 7.
    const xfer = await itReq("POST", "/api/stock/movements", {
      itemId: card.id,
      kind: "transfer",
      qty: 2,
      fromLocationId: "store-b",
      toLocationId: "store-a",
      date: "2026-06-02",
      reason: "Consolidate cards in Store A",
    });
    assert.equal(xfer.status, 200);
    assert.equal(xfer.data.record.item.byLocation["store-a"], 7);
    assert.equal(xfer.data.record.item.byLocation["store-b"], 0);

    // Adjust -2 with reason -> 5 in store-a.
    const adj = await itReq("POST", "/api/stock/movements", {
      itemId: card.id,
      kind: "adjust",
      qty: -2,
      locationId: "store-a",
      date: "2026-06-03",
      reason: "2 damaged cards",
    });
    assert.equal(adj.status, 200);
    assert.equal(adj.data.record.item.onHand, 5);

    // Issue 2 cards to E-1 -> 3 remaining; E-1 sees in /api/stock/my; over-return refused.
    const iss1 = await itReq("POST", "/api/stock/movements", {
      itemId: card.id,
      kind: "issue",
      qty: 2,
      locationId: "store-a",
      toPersonId: "E-1",
      date: "2026-06-04",
      reason: "Badge & backup badge",
    });
    assert.equal(iss1.status, 200);
    assert.equal(iss1.data.record.item.onHand, 3);

    const myStock = await e1Req("GET", "/api/stock/my");
    assert.equal(myStock.status, 200);
    assert.equal(myStock.data.record.holdings.length, 1);
    assert.equal(myStock.data.record.holdings[0].qty, 2);

    const overRet = await itReq("POST", "/api/stock/movements", {
      itemId: card.id,
      kind: "return",
      qty: 3,
      locationId: "store-a",
      toPersonId: "E-1",
      date: "2026-06-05",
      reason: "Over-return test",
    });
    assert.equal(overRet.status, 400);

    // Concurrency test: 10 parallel issues of 1 unit each on the last 3 units -> exactly 3 succeed, 7 fail, final balance === 0!
    const parIssues = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        stockRecordMovement(env.db, {
          actorId: "E-IT",
          fields: {
            itemId: card.id,
            kind: "issue",
            qty: 1,
            locationId: "store-a",
            toPersonId: idx % 2 === 0 ? "E-1" : "E-2",
            date: "2026-06-06",
            reason: `Parallel issue #${idx}`,
          },
          now: env.getNow(),
        })
      )
    );
    assert.equal(parIssues.filter((r) => r.ok).length, 3);
    assert.equal(parIssues.filter((r) => !r.ok).length, 7);

    const afterItem = await hrReq("GET", `/api/stock/items/${card.id}`);
    assert.equal(afterItem.status, 200);
    assert.equal(afterItem.data.record.onHand, 0);
    assert.equal(afterItem.data.record.status, "out");

    // Negative stock check on manual issue when 0 on hand -> 400.
    const negIssue = await itReq("POST", "/api/stock/movements", {
      itemId: card.id,
      kind: "issue",
      qty: 1,
      locationId: "store-a",
      toPersonId: "E-2",
      date: "2026-06-07",
      reason: "Should fail",
    });
    assert.equal(negIssue.status, 400);

    // Reverse adj (-2 damaged) restores 2 cards; repeat reverse -> 409; audit_log recorded writes.
    const rev1 = await itReq("POST", `/api/stock/movements/${adj.data.record.movement.id}/reverse`, {
      reason: "Found intact",
      date: "2026-06-08",
    });
    assert.equal(rev1.status, 200);
    assert.equal(rev1.data.record.item.onHand, 2);

    const rev2 = await itReq("POST", `/api/stock/movements/${adj.data.record.movement.id}/reverse`, {
      reason: "Second attempt",
    });
    assert.equal(rev2.status, 409);

    // /api/inventory permissions check (admin holds inventory:*, IT & HR do not).
    assert.equal((await admReq("GET", "/api/inventory")).status, 200);
    assert.equal((await itReq("GET", "/api/inventory")).status, 403);
    assert.equal((await hrReq("GET", "/api/inventory")).status, 403);
  } finally {
    await env.close();
  }
});

// ---------- 2. Licences: 10 parallel assigns vs seat cap, expiry, cost hiding & permission denials ----------

test("Licences: seat cap concurrency (10 parallel -> 2), cost hiding, expiry/renewal, idempotent revoke & stale 409", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-FIN", name: "Finance", email: "fin@co.com", role: "fin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr" });
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it" });
    for (let i = 1; i <= 10; i += 1) {
      await seedUser(env.db, { id: `E-${i}`, name: `User ${i}`, email: `u${i}@co.com`, role: "emp" });
    }

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const finReq = await loginAgent(env.baseUrl, "fin@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const u1Req = await loginAgent(env.baseUrl, "u1@co.com");

    // IT adds Microsoft 365 with 2 seats and costPerYear 129600 (12,960,000 paise); IT cannot read cost back!
    const cr = await itReq("POST", "/api/licences", {
      software: "Microsoft 365 Business",
      seats: 2,
      costPerYear: 129600,
      renewalDate: "2026-06-30",
    });
    assert.equal(cr.status, 200);
    const lic = cr.data.record;
    assert.equal("costPerYearPaise" in lic, false);

    // Permission checks: IT cannot modify costs or read /costs; Finance can read costs (12960000 paise) & /costs; HR/Emp refused.
    assert.equal(
      (await itReq("PUT", `/api/licences/${lic.id}`, { costPerYear: 1000, version: lic.version })).status,
      403
    );
    assert.equal((await itReq("GET", "/api/licences/costs")).status, 403);
    assert.equal((await hrReq("GET", "/api/licences")).status, 403);
    assert.equal((await u1Req("GET", "/api/licences")).status, 403);

    const finView = await finReq("GET", `/api/licences/${lic.id}`);
    assert.equal(finView.status, 200);
    assert.equal(finView.data.record.costPerYearPaise, 12960000);
    const finCosts = await finReq("GET", "/api/licences/costs");
    assert.equal(finCosts.status, 200);
    assert.equal(finCosts.data.record.totalCostPerYearPaise, 12960000);

    // Expiry listing checks (today 2026-06-15, renewal 2026-06-30 is within 30 days, not within 5 days).
    assert.equal((await itReq("GET", "/api/licences/expiring?days=30")).data.record.licences.length, 1);
    assert.equal((await itReq("GET", "/api/licences/expiring?days=5")).data.record.licences.length, 0);

    // Concurrency test: 10 parallel assignSeat calls on 2-seat licence -> exactly 2 succeed, 8 fail, used === 2!
    const parSeats = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        assignSeat(env.db, {
          actorId: "E-IT",
          licenceId: lic.id,
          personId: `E-${idx + 1}`,
          now: env.getNow(),
        })
      )
    );
    assert.equal(parSeats.filter((r) => r.ok).length, 2);
    assert.equal(parSeats.filter((r) => !r.ok).length, 8);

    const licDetail = await admReq("GET", `/api/licences/${lic.id}`);
    assert.equal(licDetail.status, 200);
    assert.equal(licDetail.data.record.used, 2);
    assert.equal(licDetail.data.record.free, 0);

    // Lowering seats below active used count (2 -> 1) refused (409).
    const lowerErr = await itReq("PUT", `/api/licences/${lic.id}`, { seats: 1, version: lic.version });
    assert.equal(lowerErr.status, 409);

    // Stale version check on update/renew (409).
    const staleUpd = await itReq("PUT", `/api/licences/${lic.id}`, { seats: 5, version: 99 });
    assert.equal(staleUpd.status, 409);

    // Renew licence extends renewalDate + seats (by Admin changing cost too).
    const renewed = await admReq("POST", `/api/licences/${lic.id}/renew`, {
      renewalDate: "2027-06-30",
      seats: 4,
      costPerYear: 200000,
      version: lic.version,
    });
    assert.equal(renewed.status, 200);
    assert.equal(renewed.data.record.renewalDate, "2027-06-30");
    assert.equal(renewed.data.record.costPerYearPaise, 20000000);

    // Revoke one seat -> idempotent retry returns 200 { idempotent: true }, trigger prevents DELETE on licence_assignments.
    const winnerSeat = parSeats.find((r) => r.ok).record;
    const rev1 = await itReq("POST", `/api/licences/seats/${winnerSeat.id}/revoke`, { version: winnerSeat.version });
    assert.equal(rev1.status, 200);
    assert.ok(rev1.data.record.revokedAt);

    const revAgain = await itReq("POST", `/api/licences/seats/${winnerSeat.id}/revoke`, {
      version: rev1.data.record.version,
    });
    assert.equal(revAgain.status, 200);
    assert.equal(revAgain.data.record.version, rev1.data.record.version);
    assert.equal(revAgain.data.record.revokedAt, rev1.data.record.revokedAt);

    await assert.rejects(() => env.db.query("DELETE FROM licence_assignments WHERE id = $1", [winnerSeat.id]), /revoke/);
  } finally {
    await env.close();
  }
});

// ---------- 3. Leaver unreturned stock/cards & licence seats + role permission denials ----------

test("Leavers: unreturned stock/access cards and licence seats stay active until manually returned/revoked + role checks", async () => {
  const env = await setupEnv(Date.UTC(2026, 5, 15, 9, 0, 0));
  try {
    await seedUser(env.db, { id: "E-IT", name: "IT", email: "it@co.com", role: "it" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr" });
    await seedUser(env.db, { id: "E-FIN", name: "Fin", email: "fin@co.com", role: "fin" });
    await seedUser(env.db, { id: "E-EMP", name: "Leaver User", email: "emp@co.com", role: "emp" });

    const itReq = await loginAgent(env.baseUrl, "it@co.com");
    const hrReq = await loginAgent(env.baseUrl, "hr@co.com");
    const finReq = await loginAgent(env.baseUrl, "fin@co.com");
    const empReq = await loginAgent(env.baseUrl, "emp@co.com");

    // Seed location, access card item, opening balance, issue to E-EMP, licence + seat to E-EMP.
    await itReq("POST", "/api/stock/locations", { id: "store-a", name: "Store A" });
    const card = (await itReq("POST", "/api/stock/items", { name: "Smart Badge", category: "it", itemKind: "access-card" })).data.record;
    await itReq("POST", "/api/stock/opening", { itemId: card.id, locationId: "store-a", qty: 10, date: "2026-06-01" });
    await itReq("POST", "/api/stock/movements", {
      itemId: card.id,
      kind: "issue",
      qty: 1,
      locationId: "store-a",
      toPersonId: "E-EMP",
      date: "2026-06-02",
      reason: "Onboarding card",
    });

    const lic = (await itReq("POST", "/api/licences", { software: "Slack Pro", seats: 5, renewalDate: "2027-01-01" })).data.record;
    const seat = (await itReq("POST", `/api/licences/${lic.id}/assign`, { personId: "E-EMP" })).data.record;

    // E-EMP sees own seat via /api/licences/my before leaving.
    const mySeats = await empReq("GET", "/api/licences/my");
    assert.equal(mySeats.status, 200);
    assert.equal(mySeats.data.record.seats.length, 1);

    // Role denials.
    assert.equal((await hrReq("POST", "/api/stock/items", { name: "Blocked", category: "pantry" })).status, 403);
    assert.equal((await finReq("POST", "/api/stock/opening", { itemId: card.id, locationId: "store-a", qty: 1 })).status, 403);
    assert.equal((await hrReq("POST", `/api/licences/${lic.id}/assign`, { personId: "E-EMP" })).status, 403);

    // Employee leaves -> NOT auto-returned or auto-revoked; listed in /not-returned endpoints.
    await env.db.query("UPDATE users SET status = 'inactive', date_of_leaving = '2026-06-10' WHERE id = 'E-EMP'");

    const unretStock = await hrReq("GET", "/api/stock/not-returned");
    assert.equal(unretStock.status, 200);
    assert.equal(unretStock.data.record.unreturned.length, 1);
    assert.equal(unretStock.data.record.unreturned[0].personId, "E-EMP");
    assert.equal(unretStock.data.record.unreturned[0].itemKind, "access-card");

    const unretLic = await itReq("GET", "/api/licences/not-returned");
    assert.equal(unretLic.status, 200);
    assert.equal(unretLic.data.record.unreturned.length, 1);
    assert.equal(unretLic.data.record.unreturned[0].personId, "E-EMP");
    assert.equal(unretLic.data.record.unreturned[0].id, seat.id);

    // Issuing new stock/seat to leaver refused.
    assert.equal(
      (
        await itReq("POST", "/api/stock/movements", {
          itemId: card.id,
          kind: "issue",
          qty: 1,
          locationId: "store-a",
          toPersonId: "E-EMP",
          reason: "Blocked leaver issue",
        })
      ).status,
      400
    );
    assert.equal((await itReq("POST", `/api/licences/${lic.id}/assign`, { personId: "E-EMP" })).status, 400);

    // Returning from leaver & revoking leaver seat clears both lists.
    const retCard = await itReq("POST", "/api/stock/movements", {
      itemId: card.id,
      kind: "return",
      qty: 1,
      locationId: "store-a",
      toPersonId: "E-EMP",
      reason: "Exit handover",
    });
    assert.equal(retCard.status, 200);
    assert.equal((await hrReq("GET", "/api/stock/not-returned")).data.record.unreturned.length, 0);

    const revSeat = await itReq("POST", `/api/licences/seats/${seat.id}/revoke`);
    assert.equal(revSeat.status, 200);
    assert.equal((await itReq("GET", "/api/licences/not-returned")).data.record.unreturned.length, 0);
  } finally {
    await env.close();
  }
});