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
import { hashPassword } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { DEFAULT_FILES_DIR, resolveFilesDir } from "../src/storage.js";
import { cleanupUnreferencedFiles, MAX_FILE_BYTES } from "../src/files.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const TEST_KEY_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

function makeTempFilesDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "officeos-files-"));
}

function makePdf(tag = "ok") {
  return Buffer.from(`%PDF-1.4\n%${tag}\n1 0 obj << /Type /Catalog >> endobj\n%%EOF`, "latin1");
}

function makeActivePdf() {
  return Buffer.from(`%PDF-1.4\n1 0 obj << /S /JavaScript /JS (app.alert(1)) >> endobj\n%%EOF`, "latin1");
}

function makePng(extraTail = Buffer.alloc(0)) {
  const header = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52]);
  const iend = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
  return Buffer.concat([header, iend, extraTail]);
}

function makeJpg(body = "clean-jpg-data") {
  return Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(body, "latin1"), Buffer.from([0xff, 0xd9])]);
}

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0), extraOpts = {}) {
  const filesDir = extraOpts.filesDir ?? makeTempFilesDir();
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-s10-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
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
    filesDir,
    ...extraOpts,
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const close = async () => {
    await new Promise((resolve) => server.close(resolve));
    await db.close();
    if (!extraOpts.filesDir) fs.rmSync(filesDir, { recursive: true, force: true });
  };
  return { db, baseUrl, filesDir, close, getNow: () => clock, setNow: (ms) => { clock = ms; } };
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
  await db.query(
    `INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
    [id]
  );
  await db.query(
    `INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_at, updated_at)
     VALUES ($1, $2, NULL, 'full-time', NOW(), NOW())`,
    [id, joiningDate]
  );
  await db.query(
    `INSERT INTO credentials (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, FALSE, 0, 'test', NOW())`,
    [id, cred.salt, cred.hash, cred.algo, cred.iterations, status === "inactive" ? "disabled" : "active"]
  );
}

async function loginAgent(baseUrl, email, password = "UserStrongPass#2026") {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200, `Login failed for ${email}`);
  const cookie = res.headers.get("set-cookie")?.split(";")[0] ?? "";
  return async (method, urlPath, body = undefined) => {
    const r = await fetch(`${baseUrl}${urlPath}`, {
      method,
      headers: {
        cookie,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const text = await r.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { status: r.status, data, headers: r.headers };
  };
}

async function uploadAgentFile(
  baseUrl,
  cookie,
  { fields = {}, filename = "doc.pdf", mimeType = "application/pdf", bytes }
) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined && v !== null) form.set(k, String(v));
  }
  const blob = new Blob([bytes], { type: mimeType });
  form.set("file", blob, filename);

  const r = await fetch(`${baseUrl}/api/files`, {
    method: "POST",
    headers: { cookie },
    body: form,
  });
  const data = await r.json().catch(() => null);
  return { status: r.status, data };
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

// ---------- 0. Public POST /auth/unlock-request zero-leak + rate limit ----------

test("Fix 0: public POST /auth/unlock-request returns identical 202 across all 4 states, ignores userId, rate-limits", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0), {
    rateLimit: { ipMaxAttempts: 50, emailMaxAttempts: 4, windowMs: 60_000 },
  });
  try {
    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-ACT", name: "Active User", email: "active@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-LOCK", name: "Locked User", email: "locked@co.com", role: "emp" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");

    // Lock E-LOCK in DB cleanly (5 attempts + 15min future locked_until).
    const lockUntilIso = new Date(env.getNow() + 15 * 60_000).toISOString();
    await env.db.query("UPDATE credentials SET failed_count = 5, locked_until = $1 WHERE user_id = 'E-LOCK'", [lockUntilIso]);

    const expectedBody = { ok: true, message: "If this account is locked, IT has been told." };

    const callPublic = (payload) =>
      fetch(`${env.baseUrl}/auth/unlock-request`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

    // Case 1: unknown email -> 202, no DB row, no audit row.
    const rUnknown = await callPublic({ email: "ghost@co.com", reason: "Help" });
    assert.equal(rUnknown.status, 202);
    assert.deepEqual(await rUnknown.json(), expectedBody);

    // Case 2: active unlocked user -> identical 202, no DB row, no audit row.
    const rNotLocked = await callPublic({ email: "active@co.com", reason: "Help" });
    assert.equal(rNotLocked.status, 202);
    assert.deepEqual(await rNotLocked.json(), expectedBody);

    // Passing userId of locked account WITHOUT matching email is ignored -> NO unlock request created!
    const rUserIdSpoof = await callPublic({ userId: "E-LOCK", email: "active@co.com", reason: "Bypass" });
    assert.equal(rUserIdSpoof.status, 202);
    assert.deepEqual(await rUserIdSpoof.json(), expectedBody);
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM unlock_requests")).rows[0].c, 0);

    // Also userId alone (no email) is ignored!
    const rUserIdOnly = await callPublic({ userId: "E-LOCK", reason: "Direct ID" });
    assert.equal(rUserIdOnly.status, 202);
    assert.deepEqual(await rUserIdOnly.json(), expectedBody);
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM unlock_requests")).rows[0].c, 0);

    // Verify 0 audit rows written for those non-created calls.
    assert.equal(
      (await env.db.query("SELECT COUNT(*)::int AS c FROM audit_log WHERE kind = 'unlock-request-opened'")).rows[0].c,
      0
    );

    // Case 3: locked account by email -> identical 202, creates strictly 1 row + 1 audit row.
    const rLocked = await callPublic({ email: "locked@co.com", reason: "Forgot pass" });
    assert.equal(rLocked.status, 202);
    assert.deepEqual(await rLocked.json(), expectedBody);
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM unlock_requests")).rows[0].c, 1);
    assert.equal(
      (await env.db.query("SELECT COUNT(*)::int AS c FROM audit_log WHERE kind = 'unlock-request-opened'")).rows[0].c,
      1
    );

    // Case 4: already open -> identical 202, one-open rule keeps count = 1, still 1 audit row!
    const rAlready = await callPublic({ email: "locked@co.com", reason: "Second ask" });
    assert.equal(rAlready.status, 202);
    assert.deepEqual(await rAlready.json(), expectedBody);
    assert.equal((await env.db.query("SELECT COUNT(*)::int AS c FROM unlock_requests")).rows[0].c, 1);
    assert.equal(
      (await env.db.query("SELECT COUNT(*)::int AS c FROM audit_log WHERE kind = 'unlock-request-opened'")).rows[0].c,
      1
    );

    // Email rate limit hit on locked@co.com (emailMaxAttempts = 4; we already did 2 calls on locked@co.com).
    assert.equal((await callPublic({ email: "locked@co.com", reason: "3rd" })).status, 202);
    assert.equal((await callPublic({ email: "locked@co.com", reason: "4th" })).status, 202);
    const rEmailLimited = await callPublic({ email: "locked@co.com", reason: "5th -> 429" });
    assert.equal(rEmailLimited.status, 429);
    assert.ok(Number(rEmailLimited.headers.get("retry-after")) >= 1);

    // Signed-in /api/it/unlock-requests keeps its own explicit errors (e.g. 400 not locked / 409 already open).
    const signedDup = await admReq("POST", "/api/it/unlock-requests", { userId: "E-LOCK" });
    assert.equal(signedDup.status, 409);
    const signedUnlocked = await admReq("POST", "/api/it/unlock-requests", { userId: "E-ACT" });
    assert.equal(signedUnlocked.status, 400);
  } finally {
    await env.close();
  }
});

// ---------- 1. File validation, sha256 dedupe, access control, headers, soft delete & cleanup ----------

test("Files: size cap, magic-byte check, SVG/HTML/active-PDF/double-ext refusal, server mime, access 404, headers, dedupe & cleanup", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    // Verify default FILES_DIR resolves to backend/.data/files when env is unset.
    assert.equal(resolveFilesDir(""), DEFAULT_FILES_DIR);
    assert.ok(DEFAULT_FILES_DIR.endsWith(path.join("backend", ".data", "files")));

    await seedUser(env.db, { id: "E-ADM", name: "Admin", email: "adm@co.com", role: "admin" });
    await seedUser(env.db, { id: "E-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "E-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "E-MGR", name: "Mgr", email: "mgr@co.com", role: "emp" });
    await seedUser(env.db, { id: "E-1", name: "Emp 1", email: "e1@co.com", role: "emp", managerId: "E-MGR" });
    await seedUser(env.db, { id: "E-2", name: "Emp 2", email: "e2@co.com", role: "emp" });

    const admReq = await loginAgent(env.baseUrl, "adm@co.com");
    const e1Req = await loginAgent(env.baseUrl, "e1@co.com");
    const e1Cookie = await getCookie(env.baseUrl, "e1@co.com");
    const e2Cookie = await getCookie(env.baseUrl, "e2@co.com");
    const hrCookie = await getCookie(env.baseUrl, "hr@co.com");
    const finCookie = await getCookie(env.baseUrl, "fin@co.com");
    const mgrCookie = await getCookie(env.baseUrl, "mgr@co.com");
    const admCookie = await getCookie(env.baseUrl, "adm@co.com");

    // E-1 creates two expense claims (without inline receipt yet, plus one with legacy sha256 metadata).
    const c1 = (await e1Req("POST", "/api/expenses", {
      category: "travel",
      date: "2026-12-07",
      reason: "Flight",
      amountPaise: 250_000,
    })).data.record;
    const c2 = (await e1Req("POST", "/api/expenses", {
      category: "meals",
      date: "2026-12-07",
      reason: "Dinner",
      amountPaise: 80_000,
    })).data.record;

    // Legacy sha256-only metadata on submitExpense continues to work seamlessly!
    const validPdf = makePdf("flight-receipt");
    const validPdfSha = crypto.createHash("sha256").update(validPdf).digest("hex");
    const legacyClaim = await e1Req("POST", "/api/expenses", {
      category: "other",
      date: "2026-12-07",
      reason: "Supplies",
      amountPaise: 60_000,
      receipt: { name: "old-bill.pdf", mime: "application/pdf", size: validPdf.length, sha256: validPdfSha },
    });
    assert.equal(legacyClaim.status, 200);
    assert.equal(legacyClaim.data.record.receipt.sha256, validPdfSha);

    // Refusals:
    // 1. Over 5 MB size cap (streamed limit).
    const overLimit = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(MAX_FILE_BYTES + 100, 0x20)]);
    const rTooBig = await uploadAgentFile(env.baseUrl, e1Cookie, {
      fields: { ownerKind: "expense", ownerId: c1.id },
      filename: "huge.pdf",
      bytes: overLimit,
    });
    assert.equal(rTooBig.status, 400);

    // 2. Wrong magic bytes / mismatched extension (PDF bytes named .png, PNG with trailing bytes).
    const rMismatch = await uploadAgentFile(env.baseUrl, e1Cookie, {
      fields: { ownerKind: "expense", ownerId: c1.id },
      filename: "fake.png",
      mimeType: "image/png",
      bytes: validPdf,
    });
    assert.equal(rMismatch.status, 400);

    const rTrailingPng = await uploadAgentFile(env.baseUrl, e1Cookie, {
      fields: { ownerKind: "expense", ownerId: c1.id },
      filename: "poly.png",
      mimeType: "image/png",
      bytes: makePng(Buffer.from("<script>alert(1)</script>")),
    });
    assert.equal(rTrailingPng.status, 400);

    // 3. SVG, HTML, active PDF, and double extensions refused.
    assert.equal(
      (await uploadAgentFile(env.baseUrl, e1Cookie, {
        fields: { ownerKind: "expense", ownerId: c1.id },
        filename: "pic.svg",
        mimeType: "image/svg+xml",
        bytes: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>"),
      })).status,
      400
    );
    assert.equal(
      (await uploadAgentFile(env.baseUrl, e1Cookie, {
        fields: { ownerKind: "expense", ownerId: c1.id },
        filename: "page.html",
        mimeType: "text/html",
        bytes: Buffer.from("<!doctype html><html><body>hi</body></html>"),
      })).status,
      400
    );
    assert.equal(
      (await uploadAgentFile(env.baseUrl, e1Cookie, {
        fields: { ownerKind: "expense", ownerId: c1.id },
        filename: "active.pdf",
        bytes: makeActivePdf(),
      })).status,
      400
    );
    assert.equal(
      (await uploadAgentFile(env.baseUrl, e1Cookie, {
        fields: { ownerKind: "expense", ownerId: c1.id },
        filename: "bill.pdf.png",
        mimeType: "image/png",
        bytes: makePng(),
      })).status,
      400
    );
    assert.equal(
      (await uploadAgentFile(env.baseUrl, e1Cookie, {
        fields: { ownerKind: "expense", ownerId: c1.id },
        filename: "shell.exe.pdf",
        bytes: validPdf,
      })).status,
      400
    );

    // Write permission check: E-2 cannot upload onto E-1's expense claim or E-1's documents.
    assert.equal(
      (await uploadAgentFile(env.baseUrl, e2Cookie, {
        fields: { ownerKind: "expense", ownerId: c1.id },
        filename: "receipt.pdf",
        bytes: validPdf,
      })).status,
      404
    );
    assert.equal(
      (await uploadAgentFile(env.baseUrl, e2Cookie, {
        fields: { ownerKind: "employee-document", ownerId: "E-1", docType: "PAN Card" },
        filename: "pan.pdf",
        bytes: validPdf,
      })).status,
      403
    );

    // Upload valid PDF with spoofed client Content-Type "text/html" -> server overrides mime to "application/pdf"!
    const up1 = await uploadAgentFile(env.baseUrl, e1Cookie, {
      fields: { ownerKind: "expense-line", ownerId: `${c1.id}:1` },
      filename: "C:\\fakepath\\Flight Bill (Dec).pdf",
      mimeType: "text/html",
      bytes: validPdf,
    });
    assert.equal(up1.status, 200);
    const f1 = up1.data.record;
    assert.equal(f1.mime, "application/pdf");
    assert.equal(f1.type, "pdf");
    assert.equal(f1.sha256, validPdfSha);
    assert.equal(f1.originalName, "Flight Bill (Dec).pdf");
    assert.equal(f1.ownerKind, "expense-line");

    // Verify expense claim receipt metadata now points to fileId + sha256!
    const gotC1 = await e1Req("GET", `/api/expenses/${c1.id}`);
    assert.equal(gotC1.data.record.receipt.fileId, f1.id);
    assert.equal(gotC1.data.record.receipt.sha256, validPdfSha);

    // Upload EXACT same file onto c2 -> succeeds, 2 rows in DB, ONLY 1 blob on disk (sha256 dedupe)!
    const up2 = await uploadAgentFile(env.baseUrl, e1Cookie, {
      fields: { ownerKind: "expense", ownerId: c2.id },
      filename: "same-bill.pdf",
      bytes: validPdf,
    });
    assert.equal(up2.status, 200);
    const f2 = up2.data.record;
    assert.notEqual(f1.id, f2.id);
    assert.equal(fs.readdirSync(env.filesDir).length, 1);

    // Employee documents scoping: upload Bank Proof + Degree Certificate for E-1.
    const bankBytes = makeJpg("bank-passbook");
    const degBytes = makePng();
    const docBank = (
      await uploadAgentFile(env.baseUrl, hrCookie, {
        fields: { ownerKind: "employee-document", ownerId: "E-1", docType: "Bank Passbook", slot: "0" },
        filename: "passbook.jpg",
        bytes: bankBytes,
      })
    ).data.record;
    const docDeg = (
      await uploadAgentFile(env.baseUrl, hrCookie, {
        fields: { ownerKind: "employee-document", ownerId: "E-1", docType: "Degree Certificate", slot: "1" },
        filename: "degree.png",
        bytes: degBytes,
      })
    ).data.record;

    // Verify employee record shows fileIds inside documents!
    const empView = (await e1Req("GET", "/api/employees/E-1")).data.record;
    assert.equal(empView.documents.some((d) => d.fileId === docBank.id && d.sha256 === docBank.sha256), true);

    // Download authorization + security headers:
    // Allowed: claimant (E-1), direct manager (E-MGR), Finance (files:view-expense), HR (files:view-expense).
    for (const cookie of [e1Cookie, mgrCookie, finCookie, hrCookie]) {
      const dl = await fetch(`${env.baseUrl}/api/files/${f1.id}`, { headers: { cookie } });
      assert.equal(dl.status, 200);
      assert.equal(dl.headers.get("content-type"), "application/pdf");
      assert.match(dl.headers.get("content-disposition") ?? "", /^attachment;\s*filename=/);
      assert.equal(dl.headers.get("x-content-type-options"), "nosniff");
      assert.equal(Buffer.from(await dl.arrayBuffer()).equals(validPdf), true);
    }

    // Outsider E-2 and Admin (neither HR/Finance/manager) get 404 on receipt AND employee documents!
    assert.equal((await fetch(`${env.baseUrl}/api/files/${f1.id}`, { headers: { cookie: e2Cookie } })).status, 404);
    assert.equal((await fetch(`${env.baseUrl}/api/files/${f1.id}`, { headers: { cookie: admCookie } })).status, 404);
    assert.equal((await fetch(`${env.baseUrl}/api/files/${docBank.id}`, { headers: { cookie: admCookie } })).status, 404);

    // Finance CAN read Bank Passbook (BANK_OR_TAX) -> 200, but CANNOT read Degree Certificate -> 404! HR reads both -> 200!
    assert.equal((await fetch(`${env.baseUrl}/api/files/${docBank.id}`, { headers: { cookie: finCookie } })).status, 200);
    assert.equal((await fetch(`${env.baseUrl}/api/files/${docDeg.id}`, { headers: { cookie: finCookie } })).status, 404);
    assert.equal((await fetch(`${env.baseUrl}/api/files/${docDeg.id}`, { headers: { cookie: hrCookie } })).status, 200);

    // Audit recorded for upload and sensitive download!
    const auditDl = (await env.db.query("SELECT COUNT(*)::int AS c FROM audit_log WHERE kind = 'file-downloaded'")).rows[0].c;
    assert.ok(auditDl >= 4);

    // Soft delete f1 -> sets deleted_at, audited, download becomes 404, blob STAYS on disk!
    const del1 = await fetch(`${env.baseUrl}/api/files/${f1.id}`, { method: "DELETE", headers: { cookie: e1Cookie } });
    assert.equal(del1.status, 200);
    assert.ok((await del1.json()).record.deletedAt);
    assert.equal((await fetch(`${env.baseUrl}/api/files/${f1.id}`, { headers: { cookie: e1Cookie } })).status, 404);
    assert.equal(fs.existsSync(path.join(env.filesDir, validPdfSha)), true);

    // Cleanup while f2 still points at validPdfSha MUST keep validPdfSha on disk!
    const cKeep = await admReq("POST", "/api/files/cleanup");
    assert.equal(cKeep.status, 200);
    assert.equal(fs.existsSync(path.join(env.filesDir, validPdfSha)), true);

    // Soft delete f2 -> now 0 live rows point at validPdfSha -> cleanup removes ONLY validPdfSha (docBank/docDeg kept)!
    assert.equal((await fetch(`${env.baseUrl}/api/files/${f2.id}`, { method: "DELETE", headers: { cookie: e1Cookie } })).status, 200);
    const cPurge = await cleanupUnreferencedFiles(env.db, (await import("../src/storage.js")).createLocalStorage({ dir: env.filesDir }), {
      actorId: "E-ADM",
      now: env.getNow(),
    });
    assert.deepEqual(cPurge.record.removed, [validPdfSha]);
    assert.equal(fs.existsSync(path.join(env.filesDir, validPdfSha)), false);
    assert.equal(fs.existsSync(path.join(env.filesDir, docBank.sha256)), true);
  } finally {
    await env.close();
  }
});

// ---------- 2. 10 parallel uploads of the same file -> 1 stored blob (PGlite + real Postgres) ----------

test("10 parallel uploads of the same file store strictly one blob on disk (PGlite + real Postgres via DATABASE_URL)", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "E-EMP", name: "Emp", email: "emp@co.com", role: "emp" });
    const cookie = await getCookie(env.baseUrl, "emp@co.com");
    const samePdf = makePdf("concurrent-10x");
    const expectedSha = crypto.createHash("sha256").update(samePdf).digest("hex");

    const uploads = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        uploadAgentFile(env.baseUrl, cookie, {
          fields: { ownerKind: "employee-document", ownerId: "E-EMP", slot: String(idx), docType: `Doc ${idx}` },
          filename: `parallel-${idx}.pdf`,
          bytes: samePdf,
        })
      )
    );
    assert.equal(uploads.every((r) => r.status === 200), true, `All 10 parallel uploads should succeed on ${env.db.dialect}`);

    const dbRows = (await env.db.query("SELECT * FROM files WHERE sha256 = $1 AND deleted_at IS NULL", [expectedSha])).rows;
    assert.equal(dbRows.length, 10);

    const diskEntries = fs.readdirSync(env.filesDir);
    assert.deepEqual(diskEntries, [expectedSha], `Expected strictly 1 stored blob on disk on ${env.db.dialect}`);
  } finally {
    await env.close();
  }
});