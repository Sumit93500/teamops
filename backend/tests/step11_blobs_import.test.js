import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDb } from "./helpers/db.js";
import { seedDemo } from "../db/seed-demo.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { importDiskFiles } from "../tools/import-disk-files.js";
import { hashPassword } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { verhoeffValid } from "../src/employees.js";
import { createPostgresStorage } from "../src/storage.js";
import { cleanupUnreferencedFiles, uploadFile } from "../src/files.js";
import { writeXlsx } from "../src/xlsx.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

function makePdf(tag = "blob") {
  return Buffer.from(`%PDF-1.4\n%${tag}\n1 0 obj << /Type /Catalog >> endobj\n%%EOF`, "latin1");
}

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s11-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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

async function seedUser(db, { id, name, email, role, department = "ENG", managerId = null, status = "active", password = "UserStrongPass#2026" }) {
  const cred = await hashPassword(password);
  await db.query(
    `INSERT INTO users (id, name, email, department, designation, role, reporting_manager_id, joining_date, employment_type, status, version, created_at, updated_at)
     VALUES ($1, $2, $3, $4, 'Staff', $5, $6, '2020-01-01', 'full-time', $7, 1, NOW(), NOW())`,
    [id, name, email, department, role, managerId, status]
  );
  await db.query("INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [id]);
  await db.query(
    "INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at) VALUES ($1, '2020-01-01', NULL, 'full-time', NOW(), NOW())",
    [id]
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

async function apiJson(baseUrl, cookie, method, urlPath, body = undefined) {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: {
      cookie,
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data, headers: res.headers };
}

async function dryRunMultipart(baseUrl, cookie, { filename = "employees.csv", mime = "text/csv", bytes }) {
  const form = new FormData();
  form.set("file", new Blob([bytes], { type: mime }), filename);
  const res = await fetch(`${baseUrl}/api/import/employees/dry-run`, {
    method: "POST",
    headers: { cookie },
    body: form,
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

// ---------- 0. Postgres file_blobs atomic tx + cleanup/upload race + disk import script ----------

test("Fix 0: Postgres file_blobs tx rollback on failure, ON DELETE RESTRICT, 20x (10 upload + cleanup) race, import-disk-files", async () => {
  const env = await setupEnv();
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-1", name: "Emp 1", email: "e1@co.com", role: "emp" });
    const e1Cookie = await getCookie(env.baseUrl, "e1@co.com");
    const storage = createPostgresStorage(env.db);

    // 1. Failure inside upload transaction AFTER blob write leaves ZERO file_blobs and ZERO files rows!
    const failBytes = makePdf("tx-abort-check");
    const failSha = crypto.createHash("sha256").update(failBytes).digest("hex");
    await assert.rejects(
      () =>
        uploadFile(env.db, storage, {
          actorId: "E-1",
          actorPerms: ["files:manage-documents"],
          ownerKind: "employee-document",
          ownerId: "E-1",
          docType: "ID Proof",
          originalName: "abort.pdf",
          bytes: failBytes,
          now: env.getNow(),
          encryptionKey: TEST_KEY_HEX,
          _afterBlobPut: async () => {
            throw new Error("Simulated DB crash after blob write");
          },
        }),
      /Simulated DB crash/
    );
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM file_blobs WHERE sha256 = $1", [failSha])).rows[0].c, 0);
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM files WHERE sha256 = $1", [failSha])).rows[0].c, 0);

    // 2. Upload 1 file cleanly; direct DELETE FROM file_blobs is blocked by ON DELETE RESTRICT!
    const racePdf = makePdf("shared-race-blob");
    const raceSha = crypto.createHash("sha256").update(racePdf).digest("hex");
    const initUp = await uploadFile(env.db, storage, {
      actorId: "E-1",
      actorPerms: ["files:manage-documents"],
      ownerKind: "employee-document",
      ownerId: "E-1",
      slot: "seed",
      docType: "ID",
      originalName: "seed.pdf",
      bytes: racePdf,
      now: env.getNow(),
      encryptionKey: TEST_KEY_HEX,
    });
    assert.equal(initUp.ok, true);
    await assert.rejects(
      () => env.db.query("DELETE FROM file_blobs WHERE sha256 = $1", [raceSha]),
      (err) => err?.code === "23503"
    );

    // Soft delete seed file so subsequent loops toggle between empty/populated blobs + concurrent cleanup!
    await apiJson(env.baseUrl, e1Cookie, "DELETE", `/api/files/${initUp.record.id}`);

    // 3. Loop 20x: 10 parallel (upload same file + cleanup) NEVER leave a live files row missing its blob!
    for (let round = 0; round < 20; round += 1) {
      const ops = [
        ...Array.from({ length: 5 }, (_, k) =>
          uploadFile(env.db, storage, {
            actorId: "E-1",
            actorPerms: ["files:manage-documents"],
            ownerKind: "employee-document",
            ownerId: "E-1",
            slot: `r${round}-${k}`,
            docType: "Proof",
            originalName: `r${round}-${k}.pdf`,
            bytes: racePdf,
            now: env.getNow(),
            encryptionKey: TEST_KEY_HEX,
          })
        ),
        cleanupUnreferencedFiles(env.db, storage, { actorId: "E-ADM", now: env.getNow() }),
        cleanupUnreferencedFiles(env.db, storage, { actorId: "E-ADM", now: env.getNow() }),
        ...Array.from({ length: 3 }, (_, k) =>
          uploadFile(env.db, storage, {
            actorId: "E-1",
            actorPerms: ["files:manage-documents"],
            ownerKind: "employee-document",
            ownerId: "E-1",
            slot: `b${round}-${k}`,
            docType: "Proof",
            originalName: `b${round}-${k}.pdf`,
            bytes: racePdf,
            now: env.getNow(),
            encryptionKey: TEST_KEY_HEX,
          })
        ),
      ];
      const settled = await Promise.all(ops);
      assert.equal(settled.every((x) => x.ok === true), true, `Round ${round} failed`);

      // Verify invariant: 0 live files rows without a backing row in file_blobs!
      const orphanLive = (
        await env.db.query(
          `SELECT f.id FROM files f
           LEFT JOIN file_blobs b ON b.sha256 = f.sha256
           WHERE f.deleted_at IS NULL AND b.sha256 IS NULL`
        )
      ).rows;
      assert.equal(orphanLive.length, 0, `Round ${round} left missing blob for live file`);
    }

    // Verify HTTP download reads bytes from Postgres file_blobs cleanly.
    const latestLive = (await env.db.query("SELECT id FROM files WHERE deleted_at IS NULL LIMIT 1")).rows[0];
    const dl = await fetch(`${env.baseUrl}/api/files/${latestLive.id}`, {
      headers: { cookie: e1Cookie, connection: "close" },
    });
    assert.equal(dl.status, 200);
    assert.equal(Buffer.from(await dl.arrayBuffer()).equals(racePdf), true);

    // 4. import-disk-files script verifies sha256 and imports valid blobs cleanly without deleting disk files.
    const tmpDisk = fs.mkdtempSync(path.join(os.tmpdir(), "imp-disk-"));
    try {
      const diskPdf = makePdf("legacy-disk-blob");
      const diskSha = crypto.createHash("sha256").update(diskPdf).digest("hex");
      fs.writeFileSync(path.join(tmpDisk, diskSha), diskPdf);

      const res1 = await importDiskFiles(env.db, tmpDisk);
      assert.deepEqual(res1, { scanned: 1, imported: 1, skipped: 0 });
      assert.equal(fs.existsSync(path.join(tmpDisk, diskSha)), true);

      const res2 = await importDiskFiles(env.db, tmpDisk);
      assert.deepEqual(res2, { scanned: 1, imported: 0, skipped: 1 });
    } finally {
      fs.rmSync(tmpDisk, { recursive: true, force: true });
    }
  } finally {
    await env.close();
  }
});

// ---------- 1. Two-phase Employee Import: dry-run, commit, stale DB rollback, tokens, cycles, CSV injection, XLSX, history ----------

test("Import: dry run writes nothing, commit atomic, changed DB fails commit, token expiry/single-use/wrong-user, cycles, injection & XLSX", async () => {
  const env = await setupEnv();
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR Mgr", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-EMP", name: "Emp", email: "emp@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });

    const admCookie = await getCookie(env.baseUrl, "adm@co.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@co.com");
    const empCookie = await getCookie(env.baseUrl, "emp@co.com");
    const finCookie = await getCookie(env.baseUrl, "fin@co.com");

    // Templates download + XLSX round-trip works!
    const tplCsv = await fetch(`${env.baseUrl}/api/import/employees/template?format=csv`, { headers: { cookie: hrCookie } });
    assert.equal(tplCsv.status, 200);
    const tplXlsx = await fetch(`${env.baseUrl}/api/import/employees/template?format=xlsx`, { headers: { cookie: hrCookie } });
    assert.equal(tplXlsx.status, 200);
    assert.equal(Buffer.from(await tplXlsx.arrayBuffer())[0], 0x50); // PK zip

    // Permission denials per role: Employee and Finance denied 403 on import and history.
    assert.equal((await apiJson(env.baseUrl, empCookie, "GET", "/api/import/history")).status, 403);
    assert.equal((await apiJson(env.baseUrl, finCookie, "GET", "/api/import/history")).status, 403);
    assert.equal((await dryRunMultipart(env.baseUrl, empCookie, { bytes: Buffer.from("Full name\nTest") })).status, 403);

    // Scenario A: Manager cycle inside file, Admin role refused for HR, CSV injection flagged/treated as text!
    const validAadhaar = Array.from({ length: 10 }, (_, d) => `23456789012${d}`).find((s) => verhoeffValid(s));
    const badCsv = [
      "Employee code,Full name,Work email,Mobile,Department,Designation,Manager's work email,Office,Employment type,Joining date,Bank account,IFSC,Bank name,PAN,Aadhaar",
      "EXAMPLE,Asha,asha@co.com,+91 98765 43210,Engineering,Software Engineer,hr@co.com,Head office,full-time,2026-12-10,,,,,",
      "# Note row ignored",
      "CYC1,Cycle One,cyc1@co.com,+91 98765 43211,Engineering,Software Engineer,cyc2@co.com,Head office,full-time,2026-12-10,,,,,",
      "CYC2,Cycle Two,cyc2@co.com,+91 98765 43212,Engineering,Software Engineer,cyc1@co.com,Head office,full-time,2026-12-10,,,,,",
      "ADM1,New Admin,newadm@co.com,+91 98765 43213,Engineering,Administrator,hr@co.com,Head office,full-time,2026-12-10,,,,,",
      "INJ1,=1+1 Hacker,inj1@co.com,+91 98765 43214,Engineering,Software Engineer,hr@co.com,Head office,full-time,2026-12-10,,,,,",
      `OK1,Neha Verma,neha.verma@co.com,+91 98765 43215,Engineering,Software Engineer,hr@co.com,Head office,full-time,10-12-2026,1234567890,HDFC0001234,,ABCPE1234F,${validAadhaar}`,
    ].join("\r\n");

    const usersBefore = (await env.db.query("SELECT COUNT(*)::int AS c FROM users")).rows[0].c;
    const dr1 = await dryRunMultipart(env.baseUrl, hrCookie, { filename: "batch1.csv", bytes: Buffer.from(badCsv, "utf8") });
    assert.equal(dr1.status, 200);
    assert.equal(dr1.data.record.summary.read, 5);
    assert.equal(dr1.data.record.summary.errors, 4);
    assert.equal(dr1.data.record.summary.ok, 1);

    // Dry run writes ZERO users!
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM users")).rows[0].c, usersBefore);

    const injRow = dr1.data.record.rows.find((r) => r.warnings.some((w) => w.flag === "csv-injection"));
    assert.ok(injRow, "Expected CSV injection cell to be flagged");
    assert.equal(dr1.data.record.rows.filter((r) => r.problems.some((p) => p.reason === "manager cycle")).length, 2);
    assert.equal(dr1.data.record.rows.some((r) => r.problems.some((p) => p.reason === "admin designation")), true);

    // Scenario B: DB changes between dry run and commit -> commit rolls back 100% cleanly ("nothing applied")!
    const drStale = await dryRunMultipart(env.baseUrl, hrCookie, {
      filename: "stale.csv",
      bytes: Buffer.from(
        [
          "Work email,Full name,Mobile,Department,Designation,Manager's work email,Office,Employment type,Joining date",
          "good1@co.com,Good One,+91 98765 00001,ENG,Software Engineer,hr@co.com,Head office,full-time,2026-12-10",
          "race.taken@co.com,Race Two,+91 98765 00002,ENG,Software Engineer,hr@co.com,Head office,full-time,2026-12-10",
        ].join("\n"),
        "utf8"
      ),
    });
    assert.equal(drStale.status, 200);
    assert.equal(drStale.data.record.summary.ready, 2);

    // Someone claims race.taken@co.com before commit!
    await seedUser(env.db, { id: "E-RACE", name: "Existing", email: "race.taken@co.com", role: "emp" });
    const countBeforeFailedCommit = (await env.db.query("SELECT COUNT(*)::int AS c FROM users")).rows[0].c;

    const failedCommit = await apiJson(env.baseUrl, hrCookie, "POST", "/api/import/employees/commit", {
      token: drStale.data.record.token,
    });
    assert.equal(failedCommit.status, 409);
    // NOT even good1@co.com was created! Zero partial inserts!
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM users")).rows[0].c, countBeforeFailedCommit);
    assert.equal((await env.db.query("SELECT status FROM import_runs WHERE id = $1", [drStale.data.record.runId])).rows[0].status, "failed");

    // Scenario C: Token checks (wrong user, wrong sha256, expired > 30 min, valid commit, single-use replay).
    // 1. Wrong user on dr1 token -> 403
    assert.equal(
      (await apiJson(env.baseUrl, admCookie, "POST", "/api/import/employees/commit", { token: dr1.data.record.token })).status,
      403
    );
    // 2. Wrong fileSha256 -> 400
    assert.equal(
      (
        await apiJson(env.baseUrl, hrCookie, "POST", "/api/import/employees/commit", {
          token: dr1.data.record.token,
          fileSha256: "0".repeat(64),
        })
      ).status,
      400
    );
    // 3. Advance clock 31 minutes -> expired!
    const savedNow = env.getNow();
    env.setNow(savedNow + 31 * 60_000);
    assert.equal(
      (await apiJson(env.baseUrl, hrCookie, "POST", "/api/import/employees/commit", { token: dr1.data.record.token })).status,
      400
    );
    env.setNow(savedNow);

    // 4. Fresh XLSX import (including an internal manager-child link + sensitive IFSC/bank/PAN encryption + CSV injection warning in optional Bank name)!
    const xlsxBytes = writeXlsx([
      ["Employee code", "Full name", "Work email", "Mobile", "Department", "Designation", "Manager's work email", "Office", "Employment type", "Joining date", "Bank account", "IFSC", "PAN"],
      ["M10", "Parent Lead", "parent.lead@co.com", "+91 98765 11111", "Engineering", "Team Lead", "hr@co.com", "Head office", "full-time", "2026-12-11", "98765432101", "HDFC0001234", "ABCPE1234F"],
      ["R10", "Child Dev", "child.dev@co.com", "+91 98765 22222", "Engineering", "Software Engineer", "parent.lead@co.com", "Head office", "full-time", "2026-12-12", "", "", ""],
    ]);

    const drXlsx = await dryRunMultipart(env.baseUrl, hrCookie, {
      filename: "team.xlsx",
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      bytes: xlsxBytes,
    });
    assert.equal(drXlsx.status, 200);
    assert.equal(drXlsx.data.record.kind, "xlsx");
    assert.equal(drXlsx.data.record.summary.ok, 2);

    const commitRes = await apiJson(env.baseUrl, hrCookie, "POST", "/api/import/employees/commit", {
      token: drXlsx.data.record.token,
      fileSha256: drXlsx.data.record.fileSha256,
    });
    assert.equal(commitRes.status, 200);
    assert.equal(commitRes.data.record.imported, 2);

    // Verify encrypted PII + bankName filled from IFSC + reporting link + IT new-account request (zero credentials!).
    const parentRow = (await env.db.query("SELECT * FROM users WHERE email = 'parent.lead@co.com'")).rows[0];
    const childRow = (await env.db.query("SELECT * FROM users WHERE email = 'child.dev@co.com'")).rows[0];
    assert.equal(childRow.reporting_manager_id, parentRow.id);
    const parentProf = (await env.db.query("SELECT * FROM employee_profiles WHERE user_id = $1", [parentRow.id])).rows[0];
    assert.equal(parentProf.bank_name, "HDFC Bank");
    assert.ok(parentProf.bank_account_enc.startsWith("enc:"));
    assert.ok(parentProf.pan_enc.startsWith("enc:"));
    assert.equal((await env.db.query("SELECT * FROM credentials WHERE user_id = $1", [parentRow.id])).rows.length, 0);
    assert.equal(
      (await env.db.query("SELECT type, state FROM it_requests WHERE subject_person_id = $1", [parentRow.id])).rows[0].type,
      "new-account"
    );

    // Single-use token replay refused -> 409!
    assert.equal(
      (await apiJson(env.baseUrl, hrCookie, "POST", "/api/import/employees/commit", { token: drXlsx.data.record.token })).status,
      409
    );

    // Import history endpoint & audit log contain full record without PII!
    const hist = await apiJson(env.baseUrl, admCookie, "GET", `/api/import/history/${drXlsx.data.record.runId}`);
    assert.equal(hist.status, 200);
    assert.equal(hist.data.record.importedCount, 2);
    assert.equal(JSON.stringify(hist.data.record).includes("98765432101"), false);
  } finally {
    await env.close();
  }
});

// ---------- 2. 500-row performance test (< 5s on PGlite, also runs on DATABASE_URL) ----------

test("500-row employee import dry-run + atomic commit finishes under 5 seconds (PGlite + DATABASE_URL)", async () => {
  const env = await setupEnv();
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    const admCookie = await getCookie(env.baseUrl, "adm@co.com");

    const lines = [
      "Employee code,Full name,Work email,Mobile,Department,Designation,Manager's work email,Office,Employment type,Joining date",
    ];
    for (let i = 1; i <= 500; i += 1) {
      lines.push(
        `EMP${1000 + i},Worker ${i},worker.${i}@co.com,+91 98765 ${String(10000 + i).slice(-5)},ENG,Software Engineer,adm@co.com,Head office,full-time,2026-12-15`
      );
    }
    const csvBuf = Buffer.from(lines.join("\r\n"), "utf8");

    const t0 = Date.now();
    const dr = await dryRunMultipart(env.baseUrl, admCookie, { filename: "bulk500.csv", bytes: csvBuf });
    assert.equal(dr.status, 200);
    assert.equal(dr.data.record.summary.ready, 500);

    const cm = await apiJson(env.baseUrl, admCookie, "POST", "/api/import/employees/commit", {
      token: dr.data.record.token,
    });
    const elapsedMs = Date.now() - t0;

    assert.equal(cm.status, 200);
    assert.equal(cm.data.record.imported, 500);
    assert.ok(elapsedMs < 5000, `Expected 500-row dry-run + commit < 5000ms on ${env.db.dialect}, took ${elapsedMs}ms`);
  } finally {
    await env.close();
  }
});