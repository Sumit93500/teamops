import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createTestDb } from "./helpers/db.js";
import { seedDemo } from "../db/seed-demo.js";
import { exportPermissions } from "../tools/export-permissions.js";
import { hashPassword, sha256hex } from "../src/crypto.js";
import { createApp } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function setupEnv({
  initialNowMs = Date.UTC(2026, 11, 10, 12, 30, 0), // 2026-12-10 18:00 IST
  ingestRateLimit = { maxAttempts: 500, windowMs: 60_000 },
  novaProvider = null,
  novaDailyLimit = 50,
} = {}) {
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
    ingestRateLimit,
    novaProvider,
    novaDailyLimit,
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
  {
    id,
    employeeCode = null,
    name,
    email,
    role,
    department = "ENG",
    joinedOn = null,
    leftOn = null,
    password = "UserStrongPass#2026",
  }
) {
  const cred = await hashPassword(password);
  const nowIso = new Date().toISOString();
  await db.query(
    `INSERT INTO users (id, employee_code, name, email, department, designation, role, status, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $6, 'active', $7, $7)`,
    [id, employeeCode, name, email, department, role, nowIso]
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

async function httpJson(url, { method = "GET", body, cookie, headers = {} } = {}) {
  const h = { "content-type": "application/json", ...headers };
  if (cookie) h.cookie = cookie;
  const res = await fetch(url, { method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined });
  return {
    status: res.status,
    headers: res.headers,
    json: await res.json(),
    setCookie: res.headers.get("set-cookie"),
  };
}

async function loginAs(baseUrl, email, password = "UserStrongPass#2026") {
  const res = await httpJson(`${baseUrl}/auth/login`, { method: "POST", body: { email, password } });
  assert.equal(res.status, 200);
  return res.setCookie.split(";")[0];
}

test("step 18: attendance source admin permissions, hash-only API key storage, rotate/revoke, identical 401 & rate limit", async () => {
  const env = await setupEnv({
    ingestRateLimit: { maxAttempts: 4, windowMs: 60_000 },
  });
  try {
    await seedUser(env.db, { id: "EMP-ADM", name: "Admin", email: "adm@co.com", role: "admin", department: "OPS" });
    await seedUser(env.db, { id: "EMP-HR", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-FIN", name: "Fin", email: "fin@co.com", role: "fin", department: "FIN" });
    await seedUser(env.db, { id: "EMP-IT", name: "IT", email: "it@co.com", role: "it", department: "IT" });
    await seedUser(env.db, { id: "EMP-E1", name: "Emp1", email: "e1@co.com", role: "emp", employeeCode: "EC-001" });

    const admC = await loginAs(env.baseUrl, "adm@co.com");
    const hrC = await loginAs(env.baseUrl, "hr@co.com");
    const finC = await loginAs(env.baseUrl, "fin@co.com");
    const itC = await loginAs(env.baseUrl, "it@co.com");
    const e1C = await loginAs(env.baseUrl, "e1@co.com");

    // 1. Role denials on /api/attendance-sources* (only Admin with devices:reset succeeds)
    for (const c of [hrC, finC, itC, e1C]) {
      assert.equal(
        (
          await httpJson(`${env.baseUrl}/api/attendance-sources`, {
            method: "POST",
            cookie: c,
            body: { name: "Gate 1", kind: "biometric" },
          })
        ).status,
        403
      );
      assert.equal((await httpJson(`${env.baseUrl}/api/attendance-sources`, { cookie: c })).status, 403);
    }

    // 2. Admin creates source -> 32-byte hex key returned once, DB stores ONLY SHA-256 hash
    const createRes = await httpJson(`${env.baseUrl}/api/attendance-sources`, {
      method: "POST",
      cookie: admC,
      body: { name: "HQ Gate ZKTeco", kind: "biometric", officeId: "OFF-1", maxLateDays: 7 },
    });
    assert.equal(createRes.status, 201);
    const src = createRes.json.record;
    const rawKey1 = src.issuedKey.key;
    assert.match(rawKey1, /^[0-9a-f]{64}$/);

    const dbKeyRow = (await env.db.query(`SELECT * FROM source_api_keys WHERE id = $1`, [src.issuedKey.id])).rows[0];
    assert.equal(dbKeyRow.key_hash, sha256hex(rawKey1));
    assert.notEqual(dbKeyRow.key_hash, rawKey1);

    // List endpoint never reveals raw key or key_hash
    const listRes = await httpJson(`${env.baseUrl}/api/attendance-sources`, { cookie: admC });
    assert.equal(listRes.status, 200);
    const listStr = JSON.stringify(listRes.json);
    assert.equal(listStr.includes(rawKey1), false);
    assert.equal(listStr.includes(dbKeyRow.key_hash), false);

    // Stale version update -> 409
    assert.equal(
      (
        await httpJson(`${env.baseUrl}/api/attendance-sources/${src.id}`, {
          method: "PUT",
          cookie: admC,
          body: { name: "Gate Updated", version: 99 },
        })
      ).status,
      409
    );

    // 3. Rotate key revokes key1; verify unknown key and revoked key produce IDENTICAL 401 status & body
    const rotRes = await httpJson(`${env.baseUrl}/api/attendance-sources/${src.id}/rotate-key`, {
      method: "POST",
      cookie: admC,
      body: { label: "rot-1" },
    });
    assert.equal(rotRes.status, 201);
    const rawKey2 = rotRes.json.record.key;
    const key2Id = rotRes.json.record.id;
    assert.match(rawKey2, /^[0-9a-f]{64}$/);
    assert.notEqual(rawKey2, rawKey1);

    const unknownKey = "f".repeat(64);
    const unauthUnknown = await httpJson(`${env.baseUrl}/api/ingest/punches`, {
      method: "POST",
      headers: { authorization: `Bearer ${unknownKey}` },
      body: { punches: [{ externalId: "X1", employeeCode: "EC-001", at: new Date(env.getNow()).toISOString(), direction: "in" }] },
    });
    const unauthRevoked = await httpJson(`${env.baseUrl}/api/ingest/punches`, {
      method: "POST",
      headers: { authorization: `Bearer ${rawKey1}` },
      body: { punches: [{ externalId: "X1", employeeCode: "EC-001", at: new Date(env.getNow()).toISOString(), direction: "in" }] },
    });
    assert.equal(unauthUnknown.status, 401);
    assert.equal(unauthRevoked.status, 401);
    assert.deepEqual(unauthUnknown.json, unauthRevoked.json);

    // Failed audit rows NEVER store plaintext keys!
    const failAudits = (await env.db.query(`SELECT * FROM audit_log WHERE kind = 'ingest-auth-failed'`)).rows;
    assert.equal(failAudits.length, 2);
    const auditBlob = JSON.stringify(failAudits);
    assert.equal(auditBlob.includes(unknownKey), false);
    assert.equal(auditBlob.includes(rawKey1), false);

    // 4. Rate limit on rawKey2 (maxAttempts = 4): first 4 calls succeed (200), 5th hits 429 + Retry-After + audited!
    for (let i = 1; i <= 4; i += 1) {
      const ok = await httpJson(`${env.baseUrl}/api/ingest/punches`, {
        method: "POST",
        headers: { authorization: `Bearer ${rawKey2}` },
        body: {
          punches: [
            {
              externalId: `RL-${i}`,
              employeeCode: "EC-999", // refused row still returns 200 batch response
              at: new Date(env.getNow()).toISOString(),
              direction: "in",
            },
          ],
        },
      });
      assert.equal(ok.status, 200);
    }
    const rlRes = await httpJson(`${env.baseUrl}/api/ingest/punches`, {
      method: "POST",
      headers: { authorization: `Bearer ${rawKey2}` },
      body: { punches: [{ externalId: "RL-5", employeeCode: "EC-999", at: new Date(env.getNow()).toISOString(), direction: "in" }] },
    });
    assert.equal(rlRes.status, 429);
    assert.ok(rlRes.headers.get("retry-after"));
    assert.equal((await env.db.query(`SELECT id FROM audit_log WHERE kind = 'ingest-rate-limited'`)).rows.length, 1);

    // 5. Explicit key revocation also returns identical 401
    env.setNow(env.getNow() + 61_000); // reset rate-limit window
    const revRes = await httpJson(`${env.baseUrl}/api/attendance-sources/${src.id}/keys/${key2Id}/revoke`, {
      method: "POST",
      cookie: admC,
    });
    assert.equal(revRes.status, 200);
    const afterRev = await httpJson(`${env.baseUrl}/api/ingest/punches`, {
      method: "POST",
      headers: { authorization: `Bearer ${rawKey2}` },
      body: { punches: [{ externalId: "X2", employeeCode: "EC-001", at: new Date(env.getNow()).toISOString(), direction: "in" }] },
    });
    assert.equal(afterRev.status, 401);
    assert.deepEqual(afterRev.json, unauthUnknown.json);
  } finally {
    await env.close();
  }
});

test("step 18: ingest 10 parallel batches dedupe, late sync order & limits, overlap/max-sessions/60s/employment bounds, day recompute", async () => {
  const env = await setupEnv({
    initialNowMs: Date.UTC(2026, 11, 10, 12, 30, 0), // 2026-12-10 18:00 IST
  });
  try {
    await seedUser(env.db, { id: "EMP-ADM", name: "Admin", email: "adm@co.com", role: "admin", department: "OPS" });
    await seedUser(env.db, {
      id: "EMP-E1",
      employeeCode: "EC-101",
      name: "Arjun",
      email: "e1@co.com",
      role: "emp",
      joinedOn: "2026-12-06",
      leftOn: "2026-12-15",
    });

    const admC = await loginAs(env.baseUrl, "adm@co.com");
    const e1C = await loginAs(env.baseUrl, "e1@co.com");

    const srcCreate = await httpJson(`${env.baseUrl}/api/attendance-sources`, {
      method: "POST",
      cookie: admC,
      body: { name: "Turnstile Main", kind: "biometric", officeId: "OFF-1", maxLateDays: 7 },
    });
    assert.equal(srcCreate.status, 201);
    const srcId = srcCreate.json.record.id;
    const apiKey = srcCreate.json.record.issuedKey.key;

    // 1. 10 parallel identical batches containing a pair of punches (in + out) from 2026-12-08 (late sync!)
    // Sent in reverse order inside payload (out first, in second) to prove chronological sorting + dedupe!
    const dec8In = "2026-12-08T09:00:00+05:30";
    const dec8Out = "2026-12-08T13:00:00+05:30";
    const batchPayload = {
      punches: [
        { externalId: "P-DEC8-OUT", employeeCode: "EC-101", at: dec8Out, direction: "out", deviceRef: "ZK-2" },
        { externalId: "P-DEC8-IN", employeeCode: "EC-101", at: dec8In, direction: "in", deviceRef: "ZK-1" },
      ],
    };

    const parResults = await Promise.all(
      Array.from({ length: 10 }, () =>
        httpJson(`${env.baseUrl}/api/ingest/punches`, {
          method: "POST",
          headers: { authorization: `Bearer ${apiKey}` },
          body: batchPayload,
        })
      )
    );
    let totalApplied = 0;
    let totalDuplicate = 0;
    for (const r of parResults) {
      assert.equal(r.status, 200);
      totalApplied += r.json.record.summary.applied;
      totalDuplicate += r.json.record.summary.duplicate;
    }
    assert.equal(totalApplied, 2); // each punch applied ONCE across all 10 parallel batches
    assert.equal(totalDuplicate, 18);

    // Check 2026-12-08 day record: source name stored, late-sync flag, summary recomputed (240 min)
    const dayDec8 = (
      await httpJson(`${env.baseUrl}/api/attendance/days/2026-12-08`, { cookie: e1C })
    ).json.record;
    assert.equal(dayDec8.firstIn, "09:00");
    assert.equal(dayDec8.lastOut, "13:00");
    assert.equal(dayDec8.workedMinutes, 240);
    assert.equal(dayDec8.sessions.length, 1);
    assert.equal(dayDec8.sessions[0].checkInSource, "Turnstile Main");
    assert.equal(dayDec8.sessions[0].checkOutSource, "Turnstile Main");
    assert.equal(dayDec8.sessions[0].flags.includes("late-sync"), true);

    // 2. Mixed batch with late-sync earlier session (07:30-08:30), 60s repeat, overlap, too old (>7d), future (>5m), unknown code, pre-joining date!
    // One bad row NEVER fails the batch!
    const mixedBatch = await httpJson(`${env.baseUrl}/api/ingest/punches`, {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}` },
      body: {
        punches: [
          { externalId: "P-EARLY-IN", employeeCode: "EC-101", at: "2026-12-08T07:30:00+05:30", direction: "auto" },
          { externalId: "P-EARLY-OUT", employeeCode: "EC-101", at: "2026-12-08T08:30:00+05:30", direction: "auto" },
          { externalId: "P-60S-TAP", employeeCode: "EC-101", at: "2026-12-08T08:30:30+05:30", direction: "in" }, // 60s debounce -> duplicate
          { externalId: "P-OVERLAP", employeeCode: "EC-101", at: "2026-12-08T11:00:00+05:30", direction: "in" }, // overlaps 09:00-13:00 -> refused
          { externalId: "P-TOO-OLD", employeeCode: "EC-101", at: "2026-12-01T09:00:00+05:30", direction: "in" }, // 9d old > 7d -> refused
          { externalId: "P-FUTURE", employeeCode: "EC-101", at: "2026-12-10T18:10:00+05:30", direction: "in" }, // 10m ahead > 5m -> refused
          { externalId: "P-NO-EMP", employeeCode: "EC-NONE", at: "2026-12-09T09:00:00+05:30", direction: "in" }, // unknown -> refused
          { externalId: "P-PREJOIN", employeeCode: "EC-101", at: "2026-12-05T09:00:00+05:30", direction: "in" }, // before 2026-12-06 -> refused
        ],
      },
    });
    assert.equal(mixedBatch.status, 200);
    const byExt = Object.fromEntries(mixedBatch.json.record.results.map((r) => [r.externalId, r]));
    assert.equal(byExt["P-EARLY-IN"].status, "applied");
    assert.equal(byExt["P-EARLY-OUT"].status, "applied");
    assert.equal(byExt["P-60S-TAP"].status, "duplicate");
    assert.equal(byExt["P-OVERLAP"].status, "refused");
    assert.equal(byExt["P-TOO-OLD"].status, "refused");
    assert.equal(byExt["P-FUTURE"].status, "refused");
    assert.equal(byExt["P-NO-EMP"].status, "refused");
    assert.equal(byExt["P-PREJOIN"].status, "refused");

    // Chronological session ordering & day summary updated cleanly (07:30-08:30 + 09:00-13:00 = 60 + 240 = 300 min!)
    const dayDec8After = (
      await httpJson(`${env.baseUrl}/api/attendance/days/2026-12-08`, { cookie: e1C })
    ).json.record;
    assert.equal(dayDec8After.firstIn, "07:30");
    assert.equal(dayDec8After.lastOut, "13:00");
    assert.equal(dayDec8After.workedMinutes, 300);
    assert.equal(dayDec8After.sessions.length, 2);
    assert.equal(dayDec8After.sessions[0].seq, 1);
    assert.equal(dayDec8After.sessions[0].in, "07:30");
    assert.equal(dayDec8After.sessions[1].seq, 2);
    assert.equal(dayDec8After.sessions[1].in, "09:00");

    // 3. Enforce max_sessions via ingest (set maxSessions = 2 for test and try 3rd session on Dec 8)
    await env.db.query(`UPDATE place_settings SET max_sessions = 2 WHERE id = 1`);
    const maxBatch = await httpJson(`${env.baseUrl}/api/ingest/punches`, {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}` },
      body: {
        punches: [{ externalId: "P-MAX3", employeeCode: "EC-101", at: "2026-12-08T15:00:00+05:30", direction: "in" }],
      },
    });
    assert.equal(maxBatch.json.record.results[0].status, "refused");
    assert.match(maxBatch.json.record.results[0].reason, /2 sessions.*max 2 allowed/i);

    // 4. Batch history endpoint lists batches accurately
    const hist = await httpJson(`${env.baseUrl}/api/attendance-sources/${srcId}/batches`, { cookie: admC });
    assert.equal(hist.status, 200);
    assert.equal(hist.json.record.batches.length, 12);
  } finally {
    await env.close();
  }
});

test("step 18: Nova disabled provider, pluggable redacted provider, daily usage limits & audit without content", async () => {
  // 1. Default disabled provider + daily limit = 2 + audit checks
  const envDisabled = await setupEnv({
    initialNowMs: Date.UTC(2026, 11, 10, 5, 0, 0),
    novaDailyLimit: 2,
  });
  try {
    await seedUser(envDisabled.db, { id: "EMP-E1", name: "Ananya", email: "a@co.com", role: "emp" });
    const cookie = await loginAs(envDisabled.db ? envDisabled.baseUrl : "", "a@co.com");

    const st = await httpJson(`${envDisabled.baseUrl}/api/nova/status`, { cookie });
    assert.equal(st.status, 200);
    assert.equal(st.json.record.provider, "disabled");
    assert.equal(st.json.record.configured, false);
    assert.equal(st.json.record.usage.limit, 2);

    const secretMarker = "MY_SECRET_PROMPT_PHRASE_XYZ";
    const r1 = await httpJson(`${envDisabled.baseUrl}/api/nova/ask`, {
      method: "POST",
      cookie,
      body: { prompt: `Hello Nova: ${secretMarker}` },
    });
    assert.equal(r1.status, 200);
    assert.equal(r1.json.record.provider, "disabled");
    assert.equal(r1.json.record.configured, false);
    assert.equal(r1.json.record.intent, "disabled");
    assert.match(r1.json.record.text, /not configured/i);
    assert.equal(r1.json.record.usage.used, 1);
    assert.equal(r1.json.record.usage.remaining, 1);

    const r2 = await httpJson(`${envDisabled.baseUrl}/api/nova/ask`, {
      method: "POST",
      cookie,
      body: { prompt: "Second query" },
    });
    assert.equal(r2.status, 200);
    assert.equal(r2.json.record.usage.remaining, 0);

    // 3rd query hits daily limit -> 429
    const r3 = await httpJson(`${envDisabled.baseUrl}/api/nova/ask`, {
      method: "POST",
      cookie,
      body: { prompt: "Third query" },
    });
    assert.equal(r3.status, 429);

    // Next office day resets quota (re-login after 24h TTL)!
    envDisabled.setNow(envDisabled.getNow() + 86_400_000);
    const cookie2 = await loginAs(envDisabled.baseUrl, "a@co.com");
    const rNextDay = await httpJson(`${envDisabled.baseUrl}/api/nova/ask`, {
      method: "POST",
      cookie: cookie2,
      body: { prompt: "Tomorrow query" },
    });
    assert.equal(rNextDay.status, 200);
    assert.equal(rNextDay.json.record.usage.used, 1);

    // Audit rows contain byte counts ONLY and NEVER prompt/reply content!
    const audits = (
      await envDisabled.db.query(`SELECT kind, detail, meta FROM audit_log WHERE kind IN ('nova-asked', 'nova-rate-limited')`)
    ).rows;
    assert.equal(audits.length, 4);
    const serialized = JSON.stringify(audits);
    assert.equal(serialized.includes(secretMarker), false);
    assert.equal(serialized.includes("Second query"), false);
    assert.equal(serialized.includes("Third query"), false);
    assert.ok(audits[0].meta.promptBytes > 0);
    assert.ok(audits[0].meta.responseBytes > 0);
  } finally {
    await envDisabled.close();
  }

  // 2. Pluggable provider receives scrubbed text and strictly caller-scoped metadata
  let capturedInput = null;
  const envCustom = await setupEnv({
    novaProvider: {
      name: "mock-provider",
      configured: true,
      async ask(input) {
        capturedInput = input;
        return { intent: "answer", text: `Hi ${input.scope.firstName}` };
      },
    },
  });
  try {
    await seedUser(envCustom.db, { id: "EMP-E2", name: "Rohan Verma", email: "r@co.com", role: "emp" });
    const cookie = await loginAs(envCustom.baseUrl, "r@co.com");
    const res = await httpJson(`${envCustom.baseUrl}/api/nova/ask`, {
      method: "POST",
      cookie,
      body: { prompt: "Check PAN ABCDE1234F with Bearer super_secret_token_12345" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.record.text, "Hi Rohan");
    assert.equal(capturedInput.scope.userId, "EMP-E2");
    assert.equal(capturedInput.prompt.includes("ABCDE1234F"), false);
    assert.equal(capturedInput.prompt.includes("super_secret_token_12345"), false);
    assert.match(capturedInput.prompt, /\[redacted-pan\]/);
    assert.match(capturedInput.prompt, /Bearer \[redacted\]/);
  } finally {
    await envCustom.close();
  }
});