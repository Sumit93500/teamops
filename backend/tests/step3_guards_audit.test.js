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
import { createApp, ROUTE_RULES } from "../src/app.js";
import { syncPermissions } from "../src/rbac.js";
import { escapeCsvCell, writeAudit } from "../src/audit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

async function setupEnv(initialNowMs = Date.UTC(2026, 11, 8, 9, 30, 0)) {
  // 2026-12-08 15:00 IST
  const db = await createTestDb();
  await seedDemo(db, { nodeEnv: "test" });
  const tmpOut = path.join(os.tmpdir(), `perms-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  const snapshot = await exportPermissions(tmpOut, REPO_ROOT);
  fs.rmSync(tmpOut, { force: true });
  await syncPermissions(db, snapshot);

  let clock = initialNowMs;
  const { app, routeTable } = createApp({
    db,
    now: () => clock,
    cookieSecure: false,
    rateLimit: { ipMaxAttempts: 500, emailMaxAttempts: 500, windowMs: 60_000 },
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
    app,
    routeTable,
    snapshot,
    baseUrl,
    close,
    getNow: () => clock,
    setNow: (ms) => { clock = ms; },
  };
}

async function seedUser(
  db,
  { id, name, email, role, department = "ENG", managerId = null, password = "UserStrongPass#2026" }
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

function collectExpressRoutes(app) {
  const mounted = [];
  const stack = app.router?.stack ?? app._router?.stack ?? [];
  for (const layer of stack) {
    if (!layer.route) continue;
    const p = layer.route.path;
    for (const [m, enabled] of Object.entries(layer.route.methods)) {
      if (enabled) mounted.push(`${m.toUpperCase()} ${p}`);
    }
  }
  return mounted.sort();
}

function fillPathParams(routePath) {
  return routePath
    .replace(":date", "2026-12-08")
    .replace(":year", "2025")
    .replace(":userId", "EMP-NONE")
    .replace(":id", "ID-NONE");
}

test("corrections: session overlap refused (out->next, in->prev, missed-check-in inside, stale session change on approve) + touching ends + future time today", async () => {
  // 2026-12-08 15:00 IST
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1029", name: "Sneha", email: "sneha@co.com", role: "emp" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp", managerId: "EMP-1029" });

    const snehaCookie = await loginAs(env.baseUrl, "sneha@co.com");
    const arjunCookie = await loginAs(env.baseUrl, "arjun@co.com");

    // Seed yesterday 2026-12-07 with two sessions:
    // s1: 09:30 - 13:00, s2: 14:00 - 18:30
    await env.db.query(
      `INSERT INTO attendance_days (id, user_id, work_date, first_in, last_out, worked_minutes, late_minutes, early_minutes, created_at, updated_at)
       VALUES (500, 'EMP-1105', '2026-12-07', '09:30', '18:30', 480, 0, 0, NOW(), NOW())`
    );
    await env.db.query(
      `INSERT INTO attendance_sessions (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, in_source, out_source, created_at)
       VALUES
         (500, 'EMP-1105', 1, '2026-12-07T04:00:00Z', '2026-12-07T07:30:00Z', '09:30', '13:00', 'manual', 'manual', NOW()),
         (500, 'EMP-1105', 2, '2026-12-07T08:30:00Z', '2026-12-07T13:00:00Z', '14:00', '18:30', 'manual', 'manual', NOW())`
    );

    // 1. Out moved into next session (s1 out 13:00 -> 14:30 overlaps s2 14:00-18:30) -> 400 naming session 2
    const outOverlap = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-07", kind: "wrong-out", sessionSeq: 1, checkOut: "14:30", reason: "Move out forward" },
    });
    assert.equal(outOverlap.status, 400);
    assert.match(outOverlap.json.error, /session 2/i);

    // 2. In moved into previous session (s2 in 14:00 -> 12:30 overlaps s1 09:30-13:00) -> 400 naming session 1
    const inOverlap = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-07", kind: "wrong-in", sessionSeq: 2, checkIn: "12:30", reason: "Move in earlier" },
    });
    assert.equal(inOverlap.status, 400);
    assert.match(inOverlap.json.error, /session 1/i);

    // 3. Missed check-in inside an existing session (s3 missed-check-in at 11:00 inside s1 09:30-13:00) -> 400 naming session 1
    const missedInInside = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-07", kind: "missed-check-in", sessionSeq: 3, checkIn: "11:00", reason: "Missed punch inside" },
    });
    assert.equal(missedInInside.status, 400);
    assert.match(missedInInside.json.error, /session 1/i);

    // 4. Touching ends ARE allowed: missed-both s3 13:00 - 14:00 touches s1 end (13:00) and s2 start (14:00)
    const touching = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-07", kind: "missed-both", sessionSeq: 3, checkIn: "13:00", checkOut: "14:00", reason: "No gap bridge" },
    });
    assert.equal(touching.status, 200);

    // 5. Approval refused if another session changed after the request:
    // Request s1 out -> 13:30 (valid now while s2 starts at 14:00), then move s2.in to 13:15 in DB before manager approves!
    const validForNow = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-07", kind: "wrong-out", sessionSeq: 1, checkOut: "13:30", reason: "Lunch started later" },
    });
    assert.equal(validForNow.status, 200);

    await env.db.query(
      "UPDATE attendance_sessions SET in_hhmm = '13:15', in_at = '2026-12-07T07:45:00Z' WHERE day_id = 500 AND seq = 2"
    );

    const appAfterRace = await httpJson(`${env.baseUrl}/api/attendance/corrections/${validForNow.json.record.id}/decide`, {
      method: "POST",
      cookie: snehaCookie,
      body: { decision: "approve", version: validForNow.json.record.version },
    });
    assert.equal(appAfterRace.status, 400);
    assert.match(appAfterRace.json.error, /session 2/i);

    // 6. Future time today (current IST time is 15:00): requesting check-in/out after 15:00 refused (400)
    await env.db.query(
      `INSERT INTO attendance_days (id, user_id, work_date, first_in, last_out, worked_minutes, late_minutes, early_minutes, created_at, updated_at)
       VALUES (501, 'EMP-1105', '2026-12-08', '10:00', NULL, 0, 30, 0, NOW(), NOW())`
    );
    await env.db.query(
      `INSERT INTO attendance_sessions (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, in_source, out_source, created_at)
       VALUES (501, 'EMP-1105', 1, '2026-12-08T04:30:00Z', NULL, '10:00', NULL, 'manual', NULL, NOW())`
    );

    const futureOut = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-08", kind: "missed-check-out", sessionSeq: 1, checkOut: "18:30", reason: "Future out" },
    });
    assert.equal(futureOut.status, 400);

    // Request missed-both s2 on today with 14:30-15:00 when now is 15:00 works; 15:30 out fails
    const futureInToday = await httpJson(`${env.baseUrl}/api/attendance/corrections`, {
      method: "POST",
      cookie: arjunCookie,
      body: { date: "2026-12-08", kind: "missed-both", sessionSeq: 2, checkIn: "15:10", checkOut: "16:00", reason: "Future session" },
    });
    assert.equal(futureInToday.status, 400);
  } finally {
    await env.close();
  }
});

test("route table: every mounted route is declared, unauthenticated -> 401, and lacking role -> 403", async () => {
  const env = await setupEnv(Date.UTC(2026, 11, 8, 9, 30, 0));
  try {
    // Seed one independent user per role (none with reporting_manager_id)
    const roles = ["admin", "hr", "fin", "emp", "it"];
    const cookies = {};
    for (const r of roles) {
      await seedUser(env.db, {
        id: `EMP-ROLE-${r.toUpperCase()}`,
        name: `User ${r}`,
        email: `${r}@co.com`,
        role: r,
        department: r.toUpperCase(),
      });
      cookies[r] = await loginAs(env.baseUrl, `${r}@co.com`);
    }

    // 1. Compare mounted Express routes against ROUTE_RULES (bidirectional exact match)
    const mounted = collectExpressRoutes(env.app);
    const declared = ROUTE_RULES.map((r) => `${r.method} ${r.path}`).sort();
    assert.deepEqual(mounted, declared, "Mounted Express routes must match ROUTE_RULES exactly");

    // 2. Every /api/* and /admin/* route must not be public
    for (const rule of ROUTE_RULES) {
      if (rule.path.startsWith("/api/") || rule.path.startsWith("/admin/")) {
        assert.notEqual(rule.access, "public", `${rule.method} ${rule.path} cannot be public`);
      }
    }

    // 3. Walk table: non-public unauthenticated -> 401; permissioned -> lacking role gets 403
    for (const rule of ROUTE_RULES) {
      const targetUrl = `${env.baseUrl}${fillPathParams(rule.path)}`;
      const reqBody = rule.method === "GET" || rule.method === "DELETE" ? undefined : {};

      if (rule.access !== "public") {
        const unauth = await httpJson(targetUrl, { method: rule.method, body: reqBody });
        assert.equal(unauth.status, 401, `Expected 401 unauthenticated for ${rule.method} ${rule.path}, got ${unauth.status}`);
      }

      if (rule.access === "permission") {
        const accepted = new Set([rule.permission, ...(rule.extraPermissions ?? [])]);
        const lackingRole = roles.find((rk) => {
          const rolePerms = new Set(env.snapshot.roles[rk].permissions);
          return ![...accepted].some((p) => rolePerms.has(p));
        });
        if (lackingRole) {
          const denied = await httpJson(targetUrl, {
            method: rule.method,
            cookie: cookies[lackingRole],
            body: reqBody,
          });
          assert.equal(
            denied.status,
            403,
            `Expected 403 for role ${lackingRole} on ${rule.method} ${rule.path} (${rule.permission}), got ${denied.status}`
          );
        }
      }
    }
  } finally {
    await env.close();
  }
});

test("audit log read filters + keyset paging (max 200) and CSV streamed export with injection neutralization & export audit row", async () => {
  // 2026-12-08 10:00 IST
  const env = await setupEnv(Date.UTC(2026, 11, 8, 4, 30, 0));
  try {
    await seedUser(env.db, { id: "EMP-1001", name: "Admin", email: "admin@co.com", role: "admin" });
    await seedUser(env.db, { id: "EMP-1003", name: "HR", email: "hr@co.com", role: "hr", department: "HR" });
    await seedUser(env.db, { id: "EMP-1105", name: "Arjun", email: "arjun@co.com", role: "emp" });

    const adminCookie = await loginAs(env.baseUrl, "admin@co.com");
    const hrCookie = await loginAs(env.baseUrl, "hr@co.com");

    // Seed audit entries across two days and test dangerous CSV formula prefixes
    await writeAudit(env.db, {
      actorId: "EMP-1105",
      userId: "EMP-1105",
      kind: "custom-past",
      detail: "=CMD('calc')",
      meta: { note: "past entry" },
      now: new Date(Date.UTC(2026, 11, 6, 5, 0, 0)), // 2026-12-06 IST
    });
    await writeAudit(env.db, {
      actorId: "EMP-1003",
      userId: "EMP-1105",
      kind: "custom-inj",
      detail: "+1+1",
      meta: {},
      now: new Date(Date.UTC(2026, 11, 8, 4, 0, 0)), // 2026-12-08 IST
    });
    await writeAudit(env.db, {
      actorId: "EMP-1105",
      userId: "EMP-1105",
      kind: "custom-inj",
      detail: "-evil",
      meta: {},
      now: new Date(Date.UTC(2026, 11, 8, 4, 1, 0)),
    });
    await writeAudit(env.db, {
      actorId: "EMP-1105",
      userId: "EMP-1105",
      kind: "custom-inj",
      detail: "@SUM(A1:A2)",
      meta: {},
      now: new Date(Date.UTC(2026, 11, 8, 4, 2, 0)),
    });

    // HR can read /api/audit (audit:view) with filters and keyset paging, but cannot export (audit:export -> 403)
    const hrExportDenied = await fetch(`${env.baseUrl}/api/audit/export`, { headers: { cookie: hrCookie } });
    assert.equal(hrExportDenied.status, 403);

    // Filter by user, kind, and date range + keyset pagination limit=2
    const page1 = await httpJson(
      `${env.baseUrl}/api/audit?user=EMP-1105&kind=custom-inj&from=2026-12-08&to=2026-12-08&limit=2`,
      { cookie: hrCookie }
    );
    assert.equal(page1.status, 200);
    assert.equal(page1.json.record.entries.length, 2);
    assert.equal(page1.json.record.hasMore, true);
    assert.ok(page1.json.record.nextCursor);

    const page2 = await httpJson(
      `${env.baseUrl}/api/audit?user=EMP-1105&kind=custom-inj&from=2026-12-08&to=2026-12-08&limit=2&cursor=${page1.json.record.nextCursor}`,
      { cookie: hrCookie }
    );
    assert.equal(page2.status, 200);
    assert.equal(page2.json.record.entries.length, 1);
    assert.equal(page2.json.record.hasMore, false);
    assert.ok(page2.json.record.entries[0].id < page1.json.record.nextCursor);

    // Max 200 per page enforced even when asking for limit=500
    for (let i = 0; i < 205; i += 1) {
      await writeAudit(env.db, {
        actorId: "EMP-1001",
        userId: null,
        kind: "bulk-test",
        detail: `bulk ${i}`,
        now: new Date(Date.UTC(2026, 11, 8, 4, 10, 0)),
      });
    }
    const maxCap = await httpJson(`${env.baseUrl}/api/audit?kind=bulk-test&limit=500`, { cookie: hrCookie });
    assert.equal(maxCap.status, 200);
    assert.equal(maxCap.json.record.entries.length, 200);
    assert.equal(maxCap.json.record.hasMore, true);

    // Export CSV streamed as Admin with filter: neutralizes = + - @ cells and writes audit-exported row
    const expRes = await fetch(
      `${env.baseUrl}/api/audit/export?user=EMP-1105&from=2026-12-06&to=2026-12-08`,
      { headers: { cookie: adminCookie } }
    );
    assert.equal(expRes.status, 200);
    assert.match(expRes.headers.get("content-type"), /text\/csv/);
    const csvText = await expRes.text();
    const lines = csvText.trim().split("\r\n");
    assert.equal(lines[0], "id,at,actor_id,user_id,kind,detail,meta");
    assert.equal(lines.length, 5); // header + 4 rows for EMP-1105
    assert.ok(lines.some((l) => l.includes("'@SUM(A1:A2)")));
    assert.ok(lines.some((l) => l.includes("'-evil")));
    assert.ok(lines.some((l) => l.includes("'+1+1")));
    assert.ok(lines.some((l) => l.includes("'=CMD('calc')")));

    // Unit check escapeCsvCell directly
    assert.equal(escapeCsvCell("=1+1"), "'=1+1");
    assert.equal(escapeCsvCell("+cmd"), "'+cmd");
    assert.equal(escapeCsvCell("-cmd"), "'-cmd");
    assert.equal(escapeCsvCell("@A1"), "'@A1");

    // Export wrote an audit-exported row
    const expAudits = (await env.db.query("SELECT * FROM audit_log WHERE kind = 'audit-exported'")).rows;
    assert.equal(expAudits.length, 1);
    assert.equal(expAudits[0].actor_id, "EMP-1001");
    assert.equal(expAudits[0].meta.count, 4);
  } finally {
    await env.close();
  }
});