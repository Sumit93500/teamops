import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDb } from "./helpers/db.js";
import { runMigrations } from "../db/migrate.js";
import { seedDemo } from "../db/seed-demo.js";
import { exportPermissions } from "../tools/export-permissions.js";
import {
  decryptSecret,
  encryptSecret,
  hashPassword,
  resolveEncryptionKey,
} from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { payExpense } from "../src/expenses.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const KEY_1_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
const KEY_2_HEX = "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210";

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
    encryptionKey: KEY_1_HEX,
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

test("crypto key rules: dev fallback scope, strict 64-hex requirement, key-id rotation, and legacy enc:v1: compatibility", () => {
  // 1. PGlite (no DATABASE_URL): fallback allowed even outside NODE_ENV=test
  assert.doesNotThrow(() => resolveEncryptionKey(null, { NODE_ENV: "production" }));

  // 2. DATABASE_URL + NODE_ENV=test: fallback allowed
  assert.doesNotThrow(() => resolveEncryptionKey(null, { DATABASE_URL: "postgres://x", NODE_ENV: "test" }));

  // 3. DATABASE_URL + non-test with missing APP_ENCRYPTION_KEY: throws cleanly
  assert.throws(
    () => resolveEncryptionKey(null, { DATABASE_URL: "postgres://x", NODE_ENV: "production" }),
    /APP_ENCRYPTION_KEY is required/
  );
  assert.throws(
    () => resolveEncryptionKey(null, { DATABASE_URL: "postgres://x" }),
    /APP_ENCRYPTION_KEY is required/
  );

  // 4. Non-64-hex or passphrase is ALWAYS rejected (no passphrase hashing)
  assert.throws(
    () => resolveEncryptionKey("my-secret-passphrase", { NODE_ENV: "test" }),
    /64 hexadecimal/
  );
  assert.throws(
    () => resolveEncryptionKey("abcd", { NODE_ENV: "development" }),
    /64 hexadecimal/
  );

  // 5. Key ID stored in enc:v1:<kid>:... and rotation keyring reads both old & new keys + legacy 3-part enc:v1:
  const encK1 = encryptSecret("ABCPE1234F", { kid: "k1", keys: { k1: KEY_1_HEX } });
  assert.ok(encK1.startsWith("enc:v1:k1:"));
  const encK2 = encryptSecret("9988776655", { kid: "k2", keys: { k1: KEY_1_HEX, k2: KEY_2_HEX } });
  assert.ok(encK2.startsWith("enc:v1:k2:"));

  const ring = { kid: "k2", keys: { k1: KEY_1_HEX, k2: KEY_2_HEX } };
  assert.equal(decryptSecret(encK1, ring), "ABCPE1234F");
  assert.equal(decryptSecret(encK2, ring), "9988776655");

  // Simulate legacy Step 4 format (enc:v1:<iv>:<tag>:<ct> with no kid) using k1
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(KEY_1_HEX, "hex"), iv);
  const ct = Buffer.concat([cipher.update("LEGACY_PAN", "utf8"), cipher.final()]);
  const legacyEnc = `enc:v1:${iv.toString("base64")}:${cipher.getAuthTag().toString("base64")}:${ct.toString("base64")}`;
  assert.equal(decryptSecret(legacyEnc, KEY_1_HEX), "LEGACY_PAN");
});

test("demo seeds removed on fresh migrated DB, preserved on existing DB, and seed-demo refuses production", async () => {
  const db = await createTestDb({ migrate: false });
  try {
    await runMigrations(db);

    // Fresh DB after migrations has 0 company, department, or office rows
    assert.equal(Number((await db.query("SELECT COUNT(*) AS c FROM company_settings")).rows[0].c), 0);
    assert.equal(Number((await db.query("SELECT COUNT(*) AS c FROM departments")).rows[0].c), 0);
    assert.equal(Number((await db.query("SELECT COUNT(*) AS c FROM offices")).rows[0].c), 0);

    // Refused when NODE_ENV=production
    await assert.rejects(() => seedDemo(db, { nodeEnv: "production" }), /production/i);

    // Explicit seedDemo populates sample company, 7 departments, and OFF-1
    await seedDemo(db, { nodeEnv: "test" });
    assert.equal(Number((await db.query("SELECT COUNT(*) AS c FROM company_settings")).rows[0].c), 1);
    assert.equal(Number((await db.query("SELECT COUNT(*) AS c FROM departments")).rows[0].c), 7);
    assert.equal(Number((await db.query("SELECT COUNT(*) AS c FROM offices")).rows[0].c), 1);
  } finally {
    await db.close();
  }
});

test("expenses: integer paise totals, category limits, receipt rules, full chain, self/pay/role refusals, reject+resubmit", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0)); // 2026-12-08
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1008", name: "Fin1", email: "fin1@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-1009", name: "Fin2", email: "fin2@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029", joiningDate: "2026-12-01" });

    const admCookie = await loginAs(env.baseUrl, "adm@co.com");
    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");
    const fin1Cookie = await loginAs(env.baseUrl, "fin1@co.com");
    const fin2Cookie = await loginAs(env.baseUrl, "fin2@co.com");
    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // 1. Float drift check (0.1 + 0.2 = 30 paise exact) & client total ignored
    const floatProof = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: arjunCookie,
      body: {
        reason: "Tea and snacks",
        totalPaise: 999999,
        lines: [
          { category: "meals", description: "Line 1", date: "2026-12-07", amountRupees: 0.1 },
          { category: "meals", description: "Line 2", date: "2026-12-07", amountRupees: "0.2" },
        ],
      },
    });
    assert.equal(floatProof.status, 200);
    assert.equal(floatProof.json.record.totalPaise, 30);

    // 2. Category limit check (meals > ₹25,000 = 2_500_000 paise refused)
    const overMeals = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: arjunCookie,
      body: {
        reason: "Giant banquet",
        lines: [{ category: "meals", description: "Banquet", date: "2026-12-07", amountPaise: 2_600_000 }],
      },
    });
    assert.equal(overMeals.status, 400);
    assert.match(overMeals.json.error, /Meals/i);

    // 3. Before joining date (2026-11-30 < 2026-12-01) refused
    const beforeJoin = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: arjunCookie,
      body: {
        reason: "Pre-join cab",
        lines: [{ category: "travel", description: "Cab", date: "2026-11-30", amountPaise: 10000 }],
      },
    });
    assert.equal(beforeJoin.status, 400);

    // 4. Invalid receipt rules refused (double extension / bad MIME / active PDF)
    const badReceipt = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: arjunCookie,
      body: {
        reason: "Dinner with bad file",
        receipt: { name: "bill.pdf.exe", mime: "application/pdf", size: 1200, sha256: "a".repeat(64) },
        lines: [{ category: "meals", description: "Dinner", date: "2026-12-07", amountPaise: 100000 }],
      },
    });
    assert.equal(badReceipt.status, 400);

    // Valid PDF bytes -> server checks magic header and computes sha256, stores metadata only
    const pdfBytes = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF", "utf8");
    const bigTravel = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: arjunCookie,
      body: {
        reason: "Client trip > 50k",
        receipt: { name: "../../bills.pdf", contentBase64: pdfBytes.toString("base64") },
        lines: [{ category: "travel", description: "Flight + hotel", date: "2026-12-06", amountPaise: 6_200_000 }],
      },
    });
    assert.equal(bigTravel.status, 200);
    const claimId = bigTravel.json.record.id;
    assert.equal(bigTravel.json.record.stage, "manager");
    assert.equal(bigTravel.json.record.receipt.name, "bills.pdf");
    assert.equal(bigTravel.json.record.receipt.sha256, crypto.createHash("sha256").update(pdfBytes).digest("hex"));

    // Permission & self denials
    assert.equal((await httpJson(`${env.baseUrl}/api/expenses/${claimId}/decide`, {
      method: "POST", cookie: arjunCookie, body: { decision: "approve", version: 1 },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/expenses/${claimId}/decide`, {
      method: "POST", cookie: hrCookie, body: { decision: "approve", version: 1 },
    })).status, 403);
    // Pay before full approval refused
    assert.equal((await httpJson(`${env.baseUrl}/api/expenses/${claimId}/pay`, {
      method: "POST", cookie: fin1Cookie, body: { version: 1 },
    })).status, 400);
    // Unrelated viewer (HR doesn't hold expenses:view) gets 404 on by-id read
    assert.equal((await httpJson(`${env.baseUrl}/api/expenses/${claimId}`, { cookie: hrCookie })).status, 404);

    // Full chain for > ₹50,000: manager (Sneha) -> Finance (Fin1) -> Admin
    const s1 = await httpJson(`${env.baseUrl}/api/expenses/${claimId}/decide`, {
      method: "POST", cookie: snehaCookie, body: { decision: "approve", version: 1 },
    });
    assert.equal(s1.status, 200);
    assert.equal(s1.json.record.stage, "finance");

    const s2 = await httpJson(`${env.baseUrl}/api/expenses/${claimId}/decide`, {
      method: "POST", cookie: fin1Cookie, body: { decision: "approve", version: s1.json.record.version },
    });
    assert.equal(s2.status, 200);
    assert.equal(s2.json.record.stage, "admin");

    // Admin rejects with note -> claimant resubmits -> manager approves -> finance approves -> payment
    const rej = await httpJson(`${env.baseUrl}/api/expenses/${claimId}/decide`, {
      method: "POST", cookie: admCookie, body: { decision: "reject", note: "Split hotel bill", version: s2.json.record.version },
    });
    assert.equal(rej.status, 200);
    assert.equal(rej.json.record.status, "rejected");

    const res1 = await httpJson(`${env.baseUrl}/api/expenses/${claimId}/resubmit`, {
      method: "POST",
      cookie: arjunCookie,
      body: {
        version: rej.json.record.version,
        reason: "Client trip <= 50k",
        receipt: { name: "hotel.png", mime: "image/png", size: 2048, sha256: "b".repeat(64) },
        lines: [{ category: "travel", description: "Revised flight", date: "2026-12-06", amountPaise: 4_500_000 }],
      },
    });
    assert.equal(res1.status, 200);
    const id2 = res1.json.record.id;
    assert.equal(res1.json.record.parentClaimId, claimId);

    const a1 = await httpJson(`${env.baseUrl}/api/expenses/${id2}/decide`, {
      method: "POST", cookie: snehaCookie, body: { decision: "approve", version: 1 },
    });
    const a2 = await httpJson(`${env.baseUrl}/api/expenses/${id2}/decide`, {
      method: "POST", cookie: fin1Cookie, body: { decision: "approve", version: a1.json.record.version },
    });
    assert.equal(a2.json.record.status, "approved");
    assert.equal(a2.json.record.stage, "payment");

    // Fin1 gave final approval -> Fin1 cannot pay while Fin2 / Admin can; Fin2 pays
    assert.equal((await httpJson(`${env.baseUrl}/api/expenses/${id2}/pay`, {
      method: "POST", cookie: fin1Cookie, body: { version: a2.json.record.version },
    })).status, 403);
    assert.equal((await httpJson(`${env.baseUrl}/api/expenses/${id2}/pay`, {
      method: "POST", cookie: hrCookie, body: { version: a2.json.record.version },
    })).status, 403);

    const paid = await httpJson(`${env.baseUrl}/api/expenses/${id2}/pay`, {
      method: "POST", cookie: fin2Cookie, body: { reference: "UTR-001", version: a2.json.record.version },
    });
    assert.equal(paid.status, 200);
    assert.equal(paid.json.record.status, "paid");
    assert.equal(paid.json.record.payment.amountPaise, 4_500_000);

    // Stale version on pay -> 409
    assert.equal((await httpJson(`${env.baseUrl}/api/expenses/${id2}/pay`, {
      method: "POST", cookie: fin2Cookie, body: { version: a2.json.record.version },
    })).status, 409);

    // Double pay with current version -> 200 idempotent, still 1 payment row in DB
    const idemPay = await httpJson(`${env.baseUrl}/api/expenses/${id2}/pay`, {
      method: "POST", cookie: fin2Cookie, body: { version: paid.json.record.version },
    });
    assert.equal(idemPay.status, 200);
    assert.equal(idemPay.json.record.payment.id, paid.json.record.payment.id);
    assert.equal((await env.db.query("SELECT id FROM expense_payments WHERE claim_id = $1", [id2])).rows.length, 1);
  } finally {
    await env.close();
  }
});

test("10 parallel pay calls on an approved expense claim produce exactly one payment (PGlite + real Postgres via DATABASE_URL)", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1008", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-1042", name: "Rohan", email: "rohan@co.com", role: "emp", managerId: null });

    const rohanCookie = await loginAs(env.baseUrl, "rohan@co.com");
    const finCookie = await loginAs(env.baseUrl, "fin@co.com");

    const claim = await httpJson(`${env.baseUrl}/api/expenses`, {
      method: "POST",
      cookie: rohanCookie,
      body: {
        reason: "Parallel pay claim",
        lines: [{ category: "software", description: "IDE license", date: "2026-12-08", amountPaise: 50000 }],
      },
    });
    const app = await httpJson(`${env.baseUrl}/api/expenses/${claim.json.record.id}/decide`, {
      method: "POST", cookie: finCookie, body: { decision: "approve", version: claim.json.record.version },
    });
    assert.equal(app.json.record.status, "approved");

    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        payExpense(env.db, {
          actorId: "EMP-1001",
          actorPerms: ["expenses:pay"],
          claimId: claim.json.record.id,
          expectedVersion: app.json.record.version,
          now: env.getNow(),
        })
      )
    );
    assert.equal(results.filter((r) => r.ok).length, 1);
    assert.equal(results.filter((r) => !r.ok && r.httpStatus === 409).length, 9);

    const pays = (await env.db.query("SELECT id FROM expense_payments WHERE claim_id = $1", [claim.json.record.id])).rows;
    assert.equal(pays.length, 1);
  } finally {
    await env.close();
  }
});