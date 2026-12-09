import crypto from "node:crypto";
import { writeAudit } from "./audit.js";
import { recomputeDay } from "./attendance.js";
import { sha256hex } from "./crypto.js";
import { getEmploymentState } from "./employees.js";
import { formatHhmm, officeNow } from "./geo.js";
import { getPlaceSettings } from "./places.js";

export const SOURCE_KINDS = Object.freeze(["biometric", "integration", "mobile", "manual"]);
export const INGEST_MAX_BATCH = 500;
export const DEFAULT_MAX_LATE_DAYS = 7;
export const FUTURE_LEEWAY_MS = 5 * 60_000;
export const LATE_FLAG_THRESHOLD_MS = 15 * 60_000;
export const TAP_GAP_MS = 60_000;

// Closest attendance/devices admin permission from generated/permissions.json (Admin only).
export const INGEST_ADMIN_PERMISSION = "devices:reset";

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

function checkVersion(expected, actual) {
  if (expected === undefined || expected === null || expected === "") {
    return fail("Version is required.", "version", 400);
  }
  const n = Number(expected);
  if (!Number.isInteger(n) || n < 1) return fail("Version must be a positive integer.", "version", 400);
  if (n !== Number(actual)) {
    return fail("Attendance source was modified by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

function formatSourceRow(row, keys = []) {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    officeId: row.office_id ?? null,
    maxLateDays: Number(row.max_late_days),
    active: Boolean(row.active),
    version: Number(row.version),
    createdBy: row.created_by ?? null,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
    keys: keys.map(formatKeyMeta),
  };
}

function formatKeyMeta(k) {
  return {
    id: k.id,
    sourceId: k.source_id,
    label: k.label ?? "",
    createdBy: k.created_by ?? null,
    createdAt: k.created_at ? new Date(k.created_at).toISOString() : null,
    lastUsedAt: k.last_used_at ? new Date(k.last_used_at).toISOString() : null,
    revokedAt: k.revoked_at ? new Date(k.revoked_at).toISOString() : null,
    active: !k.revoked_at,
  };
}

function generateRawKey() {
  return crypto.randomBytes(32).toString("hex");
}

function parseAuthorizationKey(authHeader) {
  const raw = String(authHeader ?? "").trim();
  if (!raw) return "";
  const m = /^(?:Bearer|ApiKey)\s+(.+)$/i.exec(raw);
  return (m ? m[1] : raw).trim();
}

function constantTimeHashMatch(aHex, bHex) {
  const bufA = Buffer.from(String(aHex ?? "").padEnd(64, "0").slice(0, 64), "utf8");
  const bufB = Buffer.from(String(bHex ?? "").padEnd(64, "0").slice(0, 64), "utf8");
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function createAttendanceSource(
  db,
  { actorId, name, kind = "biometric", officeId = null, maxLateDays = DEFAULT_MAX_LATE_DAYS, keyLabel = "default", now = Date.now() }
) {
  const cleanName = clean(name);
  const cleanKind = String(kind ?? "").trim();
  const cleanOfficeId = officeId ? String(officeId).trim() : null;
  const cleanLabel = clean(keyLabel).slice(0, 60) || "default";
  const lateDays = Number(maxLateDays);

  if (cleanName.length < 2 || cleanName.length > 80 || /[<>]/.test(cleanName)) {
    return fail("Name the source in 2 to 80 characters.", "name");
  }
  if (!SOURCE_KINDS.includes(cleanKind)) {
    return fail("Choose biometric, integration, mobile, or manual.", "kind");
  }
  if (!Number.isInteger(lateDays) || lateDays < 1 || lateDays > 90) {
    return fail("Late sync limit must be 1 to 90 days.", "maxLateDays");
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    if (cleanOfficeId) {
      const off = (await tx.query(`SELECT id FROM offices WHERE id = $1`, [cleanOfficeId])).rows[0];
      if (!off) return fail("Choose a valid office.", "officeId");
    }

    const dup = (await tx.query(`SELECT id FROM attendance_sources WHERE LOWER(name) = LOWER($1)`, [cleanName])).rows[0];
    if (dup) return fail("An attendance source with this name already exists.", "name", 409);

    const sSeq = (await tx.query(`SELECT nextval('attendance_sources_seq') AS n`)).rows[0].n;
    const sourceId = `SRC-${sSeq}`;
    await tx.query(
      `INSERT INTO attendance_sources (id, name, kind, office_id, max_late_days, active, version, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, TRUE, 1, $6, $7::timestamptz, $7::timestamptz)`,
      [sourceId, cleanName, cleanKind, cleanOfficeId, lateDays, actorId, nowIso]
    );

    const kSeq = (await tx.query(`SELECT nextval('source_api_keys_seq') AS n`)).rows[0].n;
    const keyId = `KEY-${kSeq}`;
    const rawKey = generateRawKey();
    const keyHash = sha256hex(rawKey);
    await tx.query(
      `INSERT INTO source_api_keys (id, source_id, key_hash, label, created_by, created_at)
       VALUES ($1, $2, $3, $4, $5, $6::timestamptz)`,
      [keyId, sourceId, keyHash, cleanLabel, actorId, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "attendance-source-created",
      detail: `Created source ${sourceId} (${cleanName}, ${cleanKind}) with key ${keyId}`,
      meta: { sourceId, name: cleanName, kind: cleanKind, officeId: cleanOfficeId, maxLateDays: lateDays, keyId },
      now,
    });

    const sourceRow = (await tx.query(`SELECT * FROM attendance_sources WHERE id = $1`, [sourceId])).rows[0];
    const keyRow = (await tx.query(`SELECT * FROM source_api_keys WHERE id = $1`, [keyId])).rows[0];
    return {
      ok: true,
      httpStatus: 201,
      record: {
        ...formatSourceRow(sourceRow, [keyRow]),
        issuedKey: { ...formatKeyMeta(keyRow), key: rawKey },
      },
    };
  });
}

export async function listAttendanceSources(db) {
  const sources = (await db.query(`SELECT * FROM attendance_sources ORDER BY created_at ASC, id ASC`)).rows;
  const keys = (await db.query(`SELECT * FROM source_api_keys ORDER BY created_at DESC, id DESC`)).rows;
  const bySource = new Map();
  for (const k of keys) {
    if (!bySource.has(k.source_id)) bySource.set(k.source_id, []);
    bySource.get(k.source_id).push(k);
  }
  return {
    ok: true,
    record: {
      sources: sources.map((s) => formatSourceRow(s, bySource.get(s.id) ?? [])),
    },
  };
}

export async function updateAttendanceSource(
  db,
  { actorId, sourceId, fields = {}, expectedVersion = undefined, now = Date.now() }
) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const cur = (await tx.query(`SELECT * FROM attendance_sources WHERE id = $1 FOR UPDATE`, [sourceId])).rows[0];
    if (!cur) return fail("Attendance source not found.", null, 404);
    const vErr = checkVersion(expectedVersion, cur.version);
    if (vErr) return vErr;

    const nextName = fields.name !== undefined ? clean(fields.name) : cur.name;
    const nextKind = fields.kind !== undefined ? String(fields.kind ?? "").trim() : cur.kind;
    const nextOffice =
      fields.officeId === undefined ? cur.office_id : fields.officeId ? String(fields.officeId).trim() : null;
    const nextLateDays = fields.maxLateDays !== undefined ? Number(fields.maxLateDays) : Number(cur.max_late_days);
    const nextActive = fields.active !== undefined ? Boolean(fields.active) : Boolean(cur.active);

    if (nextName.length < 2 || nextName.length > 80 || /[<>]/.test(nextName)) {
      return fail("Name the source in 2 to 80 characters.", "name");
    }
    if (!SOURCE_KINDS.includes(nextKind)) return fail("Choose a valid source kind.", "kind");
    if (!Number.isInteger(nextLateDays) || nextLateDays < 1 || nextLateDays > 90) {
      return fail("Late sync limit must be 1 to 90 days.", "maxLateDays");
    }
    if (nextOffice) {
      const off = (await tx.query(`SELECT id FROM offices WHERE id = $1`, [nextOffice])).rows[0];
      if (!off) return fail("Choose a valid office.", "officeId");
    }

    await tx.query(
      `UPDATE attendance_sources
       SET name = $1, kind = $2, office_id = $3, max_late_days = $4, active = $5, version = version + 1, updated_at = $6::timestamptz
       WHERE id = $7`,
      [nextName, nextKind, nextOffice, nextLateDays, nextActive, nowIso, cur.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "attendance-source-updated",
      detail: `Updated source ${cur.id} (${nextName})`,
      meta: { sourceId: cur.id, name: nextName, kind: nextKind, officeId: nextOffice, maxLateDays: nextLateDays, active: nextActive },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM attendance_sources WHERE id = $1`, [cur.id])).rows[0];
    const keys = (await tx.query(`SELECT * FROM source_api_keys WHERE source_id = $1 ORDER BY created_at DESC`, [cur.id])).rows;
    return { ok: true, record: formatSourceRow(updated, keys) };
  });
}

export async function rotateSourceKey(db, { actorId, sourceId, label = "rotated", now = Date.now() }) {
  const cleanLabel = clean(label).slice(0, 60) || "rotated";
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const src = (await tx.query(`SELECT * FROM attendance_sources WHERE id = $1 FOR UPDATE`, [sourceId])).rows[0];
    if (!src) return fail("Attendance source not found.", null, 404);

    // Revoke existing active keys immediately upon rotation (no grace period specified in source).
    await tx.query(
      `UPDATE source_api_keys
       SET revoked_at = $1::timestamptz, revoked_by = $2
       WHERE source_id = $3 AND revoked_at IS NULL`,
      [nowIso, actorId, src.id]
    );

    const kSeq = (await tx.query(`SELECT nextval('source_api_keys_seq') AS n`)).rows[0].n;
    const keyId = `KEY-${kSeq}`;
    const rawKey = generateRawKey();
    const keyHash = sha256hex(rawKey);
    await tx.query(
      `INSERT INTO source_api_keys (id, source_id, key_hash, label, created_by, created_at)
       VALUES ($1, $2, $3, $4, $5, $6::timestamptz)`,
      [keyId, src.id, keyHash, cleanLabel, actorId, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "source-key-rotated",
      detail: `Rotated API key for ${src.id} -> ${keyId}`,
      meta: { sourceId: src.id, keyId, label: cleanLabel },
      now,
    });

    const keyRow = (await tx.query(`SELECT * FROM source_api_keys WHERE id = $1`, [keyId])).rows[0];
    return { ok: true, httpStatus: 201, record: { ...formatKeyMeta(keyRow), key: rawKey } };
  });
}

export async function revokeSourceKey(db, { actorId, sourceId, keyId, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const src = (await tx.query(`SELECT id FROM attendance_sources WHERE id = $1 FOR UPDATE`, [sourceId])).rows[0];
    if (!src) return fail("Attendance source not found.", null, 404);
    const key = (
      await tx.query(`SELECT * FROM source_api_keys WHERE id = $1 AND source_id = $2 FOR UPDATE`, [keyId, sourceId])
    ).rows[0];
    if (!key) return fail("API key not found.", null, 404);

    if (key.revoked_at) {
      return { ok: true, idempotent: true, record: formatKeyMeta(key) };
    }

    await tx.query(
      `UPDATE source_api_keys SET revoked_at = $1::timestamptz, revoked_by = $2 WHERE id = $3`,
      [nowIso, actorId, key.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "source-key-revoked",
      detail: `Revoked API key ${key.id} for ${sourceId}`,
      meta: { sourceId, keyId: key.id },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM source_api_keys WHERE id = $1`, [key.id])).rows[0];
    return { ok: true, record: formatKeyMeta(updated) };
  });
}

export async function listIngestBatches(db, { sourceId, limit = 50 }) {
  const src = (await db.query(`SELECT id FROM attendance_sources WHERE id = $1`, [sourceId])).rows[0];
  if (!src) return fail("Attendance source not found.", null, 404);
  const lim = Math.min(Math.max(1, Number(limit) || 50), 200);
  const batches = (
    await db.query(
      `SELECT * FROM ingest_batches WHERE source_id = $1 ORDER BY received_at DESC, id DESC LIMIT $2`,
      [sourceId, lim]
    )
  ).rows;
  return {
    ok: true,
    record: {
      batches: batches.map((b) => ({
        id: b.id,
        sourceId: b.source_id,
        keyId: b.key_id ?? null,
        totalCount: Number(b.total_count),
        appliedCount: Number(b.applied_count),
        duplicateCount: Number(b.duplicate_count),
        refusedCount: Number(b.refused_count),
        receivedAt: new Date(b.received_at).toISOString(),
      })),
    },
  };
}

/**
 * Authenticates an ingest request via Authorization header (SHA-256 hash lookup + timingSafeEqual).
 * Unknown, malformed, missing, and revoked keys return the exact same 401 and audit without the key.
 */
export async function authenticateSourceKey(db, authHeader, { rateLimiter = null, now = Date.now() } = {}) {
  const rawToken = parseAuthorizationKey(authHeader);
  const isHex64 = /^[0-9a-f]{64}$/i.test(rawToken);
  const presentedHash = sha256hex(rawToken ? rawToken.toLowerCase() : "missing-key");
  const rateKey = rawToken ? `key:${presentedHash}` : "key:missing";

  if (rateLimiter) {
    const check = rateLimiter.check(rateKey);
    if (!check.allowed) {
      if (check.shouldAudit) {
        await writeAudit(db, {
          actorId: null,
          userId: null,
          kind: "ingest-rate-limited",
          detail: "Ingest rate limit exceeded.",
          meta: { keyHashPrefix: presentedHash.slice(0, 12), retryAfterSec: check.retryAfterSec },
          now,
        });
      }
      return {
        ok: false,
        httpStatus: 429,
        retryAfterSec: check.retryAfterSec,
        error: "Too many requests. Try again shortly.",
        field: null,
      };
    }
  }

  let row = null;
  if (isHex64) {
    row = (
      await db.query(
        `SELECT k.*, s.id AS src_id, s.name AS src_name, s.kind AS src_kind,
                s.office_id AS src_office_id, s.max_late_days AS src_max_late_days, s.active AS src_active
         FROM source_api_keys k
         JOIN attendance_sources s ON s.id = k.source_id
         WHERE k.key_hash = $1`,
        [presentedHash]
      )
    ).rows[0];
  }

  // Constant-time comparison even on unknown/revoked key paths.
  const match = constantTimeHashMatch(row?.key_hash ?? "", isHex64 ? presentedHash : "");
  const valid = Boolean(row && isHex64 && match && !row.revoked_at && row.src_active);

  if (!valid) {
    await writeAudit(db, {
      actorId: null,
      userId: null,
      kind: "ingest-auth-failed",
      detail: "Ingest API key rejected.",
      meta: { keyHashPrefix: rawToken ? presentedHash.slice(0, 12) : "missing" },
      now,
    });
    return { ok: false, httpStatus: 401, error: "Unauthorized.", field: null };
  }

  await db.query(`UPDATE source_api_keys SET last_used_at = $1::timestamptz WHERE id = $2`, [
    new Date(now).toISOString(),
    row.id,
  ]);

  return {
    ok: true,
    source: {
      id: row.src_id,
      name: row.src_name,
      kind: row.src_kind,
      officeId: row.src_office_id ?? null,
      maxLateDays: Number(row.src_max_late_days),
      active: Boolean(row.src_active),
    },
    key: formatKeyMeta(row),
  };
}

function parseTimestampMs(raw) {
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? Math.trunc(raw) : null;
  const ms = Date.parse(String(raw).trim());
  return Number.isFinite(ms) ? ms : null;
}

function isNearAnyPunch(daySessions, openSession, punchMs, workDate, punchMinutes) {
  const candidates = [];
  for (const s of daySessions) {
    if (s.in_at) candidates.push(new Date(s.in_at).getTime());
    if (s.out_at) candidates.push(new Date(s.out_at).getTime());
  }
  if (openSession?.in_at) candidates.push(new Date(openSession.in_at).getTime());
  for (const prevMs of candidates) {
    const gap = Math.abs(punchMs - prevMs);
    if (gap < TAP_GAP_MS) {
      const prevOffice = officeNow(prevMs);
      if (prevOffice.date === workDate && Math.abs(punchMinutes - prevOffice.minutes) <= 1) {
        return true;
      }
    }
  }
  return false;
}

async function processOnePunch(tx, { batchId, source, row, officeRow, now }) {
  const extId = row.externalId;
  const empCode = row.employeeCode;
  const dir = row.direction;
  const devRef = row.deviceRef;
  const punchMs = row.punchMs;

  if (!extId || extId.length > 120) {
    return { index: row.index, externalId: extId || null, status: "refused", reason: "externalId is required (up to 120 chars)." };
  }

  const punchIsoOrNull = punchMs !== null ? new Date(punchMs).toISOString() : null;
  const validDir = ["in", "out", "auto"].includes(dir) ? dir : "auto";

  // Atomic dedupe claim on (source_id, external_id); concurrent identical punches block until first commits, then see conflict.
  const claimRes = await tx.query(
    `INSERT INTO ingest_punches
       (batch_id, source_id, external_id, employee_code, punch_at, direction, device_ref, status)
     VALUES ($1, $2, $3, $4, $5::timestamptz, $6, $7, 'refused')
     ON CONFLICT (source_id, external_id) DO NOTHING
     RETURNING id`,
    [batchId, source.id, extId, empCode, punchIsoOrNull, validDir, devRef]
  );

  if (claimRes.rows.length === 0) {
    const existing = (
      await tx.query(`SELECT * FROM ingest_punches WHERE source_id = $1 AND external_id = $2`, [source.id, extId])
    ).rows[0];
    return {
      index: row.index,
      externalId: extId,
      status: "duplicate",
      originalStatus: existing?.status ?? "applied",
      reason: existing?.reason ?? "Already processed.",
    };
  }

  const claimId = claimRes.rows[0].id;
  const finalize = async ({ status, userId = null, workDate = null, resolvedDirection = null, reason = null, sessionSeq = null }) => {
    await tx.query(
      `UPDATE ingest_punches
       SET status = $1, user_id = $2, work_date = $3, resolved_direction = $4, reason = $5, session_seq = $6
       WHERE id = $7`,
      [status, userId, workDate, resolvedDirection, reason, sessionSeq, claimId]
    );
    return {
      index: row.index,
      externalId: extId,
      status,
      ...(userId ? { userId } : {}),
      ...(workDate ? { workDate } : {}),
      ...(resolvedDirection ? { direction: resolvedDirection } : {}),
      ...(sessionSeq ? { sessionSeq } : {}),
      ...(reason ? { reason } : {}),
    };
  };

  if (!["in", "out", "auto"].includes(dir)) {
    return finalize({ status: "refused", reason: "Direction must be in, out, or auto." });
  }
  if (!empCode) {
    return finalize({ status: "refused", reason: "employeeCode is required." });
  }
  if (punchMs === null) {
    return finalize({ status: "refused", reason: "Valid timestamp 'at' is required." });
  }
  if (punchMs > now + FUTURE_LEEWAY_MS) {
    return finalize({ status: "refused", reason: "Punch time cannot be more than 5 minutes in the future." });
  }
  const maxLateMs = source.maxLateDays * 86_400_000;
  if (now - punchMs > maxLateMs) {
    return finalize({ status: "refused", reason: `Punch is older than the ${source.maxLateDays}-day late sync window.` });
  }

  const user = (await tx.query(`SELECT * FROM users WHERE employee_code = $1 FOR UPDATE`, [empCode])).rows[0];
  if (!user) {
    return finalize({ status: "refused", reason: `No employee found with code ${empCode}.` });
  }
  if (user.status === "inactive") {
    return finalize({ status: "refused", userId: user.id, reason: `Employee ${empCode} is inactive.` });
  }

  const punchOffice = officeNow(punchMs);
  const workDate = punchOffice.date;
  const hhmm = formatHhmm(punchOffice.minutes);
  const punchIso = new Date(punchMs).toISOString();
  const nowIso = new Date(now).toISOString();

  const empState = await getEmploymentState(tx, user.id, workDate);
  if (empState === "before") {
    return finalize({ status: "refused", userId: user.id, workDate, reason: "Punch date is before joining date." });
  }
  if (empState === "after") {
    return finalize({ status: "refused", userId: user.id, workDate, reason: "Punch date is after leaving date." });
  }

  await tx.query(
    `INSERT INTO attendance_days (user_id, work_date, created_at, updated_at)
     VALUES ($1, $2, $3::timestamptz, $3::timestamptz)
     ON CONFLICT (user_id, work_date) DO NOTHING`,
    [user.id, workDate, nowIso]
  );
  const dayRow = (
    await tx.query(`SELECT * FROM attendance_days WHERE user_id = $1 AND work_date = $2 FOR UPDATE`, [user.id, workDate])
  ).rows[0];

  const daySessions = (
    await tx.query(`SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC FOR UPDATE`, [dayRow.id])
  ).rows;
  const openSession = (
    await tx.query(`SELECT * FROM attendance_sessions WHERE user_id = $1 AND out_at IS NULL FOR UPDATE`, [user.id])
  ).rows[0] ?? null;

  // 60s repeat rule: ignored cleanly without mutating sessions.
  if (isNearAnyPunch(daySessions, openSession, punchMs, workDate, punchOffice.minutes)) {
    return finalize({
      status: "duplicate",
      userId: user.id,
      workDate,
      reason: "Already recorded less than a minute ago.",
    });
  }

  let resolved = dir;
  if (resolved === "auto") {
    resolved = openSession && new Date(openSession.in_at).getTime() < punchMs ? "out" : "in";
  }

  const lateArrived = workDate < officeNow(now).date || now - punchMs > LATE_FLAG_THRESHOLD_MS;
  const sourceLabel = source.name;

  if (resolved === "in") {
    if (openSession) {
      return finalize({
        status: "refused",
        userId: user.id,
        workDate,
        resolvedDirection: "in",
        reason: `Already checked in at ${openSession.in_hhmm}: check out first.`,
      });
    }

    const settings = await getPlaceSettings(tx);
    if (daySessions.length >= settings.maxSessions) {
      return finalize({
        status: "refused",
        userId: user.id,
        workDate,
        resolvedDirection: "in",
        reason: `Already has ${daySessions.length} sessions on ${workDate}, max ${settings.maxSessions} allowed.`,
      });
    }

    for (const s of daySessions) {
      const sInMs = new Date(s.in_at).getTime();
      const sOutMs = s.out_at ? new Date(s.out_at).getTime() : Infinity;
      if (punchMs === sInMs || (sInMs <= punchMs && punchMs < sOutMs)) {
        return finalize({
          status: "refused",
          userId: user.id,
          workDate,
          resolvedDirection: "in",
          reason: `Overlaps session ${s.seq} (${s.in_hhmm}-${s.out_hhmm ?? "open"}).`,
        });
      }
    }

    const flags = lateArrived ? ["late-sync"] : [];
    const tempSeq = 1000 + daySessions.length + 1;
    const inserted = (
      await tx.query(
        `INSERT INTO attendance_sessions
           (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, place_type, place_ref, place_name,
            in_source, device_id, flags, created_at)
         VALUES ($1, $2, $3, $4::timestamptz, NULL, $5, NULL, $6, $7, $8, $9, $10, $11::jsonb, $12::timestamptz)
         RETURNING id`,
        [
          dayRow.id,
          user.id,
          tempSeq,
          punchIso,
          hhmm,
          officeRow ? "office" : null,
          officeRow ? officeRow.id : null,
          officeRow ? officeRow.name : null,
          sourceLabel,
          devRef || source.id,
          JSON.stringify(flags),
          nowIso,
        ]
      )
    ).rows[0];

    // Keep sessions ordered chronologically by in_at when late-sync punches insert before existing ones.
    const allOrdered = (
      await tx.query(`SELECT id FROM attendance_sessions WHERE day_id = $1 ORDER BY in_at ASC, id ASC`, [dayRow.id])
    ).rows;
    await tx.query(`UPDATE attendance_sessions SET seq = seq + 10000 WHERE day_id = $1`, [dayRow.id]);
    let assignedSeq = 1;
    for (let i = 0; i < allOrdered.length; i += 1) {
      const sNum = i + 1;
      await tx.query(`UPDATE attendance_sessions SET seq = $1 WHERE id = $2`, [sNum, allOrdered[i].id]);
      if (allOrdered[i].id === inserted.id) assignedSeq = sNum;
    }

    await recomputeDay(tx, dayRow.id, nowIso);
    await writeAudit(tx, {
      actorId: user.id,
      userId: user.id,
      kind: "checked-in",
      detail: `Ingested check-in at ${hhmm} on ${workDate} via ${sourceLabel}${lateArrived ? " (late sync)" : ""}`,
      meta: { date: workDate, seq: assignedSeq, source: sourceLabel, sourceId: source.id, externalId: extId, batchId, lateSync: lateArrived },
      now,
    });

    return finalize({
      status: "applied",
      userId: user.id,
      workDate,
      resolvedDirection: "in",
      sessionSeq: assignedSeq,
    });
  }

  // resolved === 'out'
  if (!openSession) {
    return finalize({
      status: "refused",
      userId: user.id,
      workDate,
      resolvedDirection: "out",
      reason: "There is no check-in to check out of.",
    });
  }
  const openInMs = new Date(openSession.in_at).getTime();
  if (punchMs <= openInMs) {
    return finalize({
      status: "refused",
      userId: user.id,
      workDate,
      resolvedDirection: "out",
      reason: `Check-out (${hhmm}) must be after check-in (${openSession.in_hhmm}).`,
    });
  }

  const targetDaySessions = (
    await tx.query(`SELECT * FROM attendance_sessions WHERE day_id = $1 AND id <> $2 ORDER BY seq ASC FOR UPDATE`, [
      openSession.day_id,
      openSession.id,
    ])
  ).rows;
  for (const s of targetDaySessions) {
    const sInMs = new Date(s.in_at).getTime();
    const sOutMs = s.out_at ? new Date(s.out_at).getTime() : Infinity;
    if (sInMs < punchMs && openInMs < sOutMs) {
      return finalize({
        status: "refused",
        userId: user.id,
        workDate,
        resolvedDirection: "out",
        reason: `Check-out overlaps session ${s.seq} (${s.in_hhmm}-${s.out_hhmm ?? "open"}).`,
      });
    }
  }

  const targetDayRow =
    dayRow.id === openSession.day_id
      ? dayRow
      : (await tx.query(`SELECT * FROM attendance_days WHERE id = $1 FOR UPDATE`, [openSession.day_id])).rows[0];
  const mergedFlags = [...new Set([...(openSession.flags ?? []), ...(lateArrived ? ["late-sync"] : [])])];

  await tx.query(
    `UPDATE attendance_sessions
     SET out_at = $1::timestamptz,
         out_hhmm = $2,
         out_source = $3,
         flags = $4::jsonb
     WHERE id = $5`,
    [punchIso, hhmm, sourceLabel, JSON.stringify(mergedFlags), openSession.id]
  );

  await recomputeDay(tx, targetDayRow.id, nowIso);
  await writeAudit(tx, {
    actorId: user.id,
    userId: user.id,
    kind: "checked-out",
    detail: `Ingested check-out at ${hhmm} on ${targetDayRow.work_date} via ${sourceLabel}${lateArrived ? " (late sync)" : ""}`,
    meta: {
      date: targetDayRow.work_date,
      seq: openSession.seq,
      source: sourceLabel,
      sourceId: source.id,
      externalId: extId,
      batchId,
      lateSync: lateArrived,
    },
    now,
  });

  return finalize({
    status: "applied",
    userId: user.id,
    workDate: targetDayRow.work_date,
    resolvedDirection: "out",
    sessionSeq: openSession.seq,
  });
}

export async function ingestPunchesBatch(db, { source, key, punches, now = Date.now() }) {
  if (!Array.isArray(punches) || punches.length === 0) {
    return fail("Provide a non-empty 'punches' array.", "punches", 400);
  }
  if (punches.length > INGEST_MAX_BATCH) {
    return fail(`Batch cannot exceed ${INGEST_MAX_BATCH} punches.`, "punches", 400);
  }

  const nowIso = new Date(now).toISOString();
  const officeRow = source.officeId
    ? (await db.query(`SELECT id, name FROM offices WHERE id = $1`, [source.officeId])).rows[0] ?? null
    : null;

  const batchSeq = (await db.query(`SELECT nextval('ingest_batches_seq') AS n`)).rows[0].n;
  const batchId = `BAT-${batchSeq}`;
  await db.query(
    `INSERT INTO ingest_batches (id, source_id, key_id, total_count, received_at)
     VALUES ($1, $2, $3, $4, $5::timestamptz)`,
    [batchId, source.id, key?.id ?? null, punches.length, nowIso]
  );

  const normalized = punches.map((raw, index) => ({
    index,
    externalId: typeof raw?.externalId === "string" || typeof raw?.externalId === "number" ? String(raw.externalId).trim() : "",
    employeeCode:
      typeof raw?.employeeCode === "string" || typeof raw?.employeeCode === "number" ? String(raw.employeeCode).trim() : "",
    direction: String(raw?.direction ?? "auto").trim().toLowerCase(),
    deviceRef: raw?.deviceRef ? String(raw.deviceRef).trim().slice(0, 60) : "",
    punchMs: parseTimestampMs(raw?.at),
  }));

  // Sort chronologically by punchMs ASC so out-of-order / late-arriving in+out pairs execute in true time order.
  const ordered = [...normalized].sort((a, b) => {
    const am = a.punchMs ?? Number.MAX_SAFE_INTEGER;
    const bm = b.punchMs ?? Number.MAX_SAFE_INTEGER;
    return am - bm || a.index - b.index;
  });

  const results = [];
  for (const row of ordered) {
    const res = await db.transaction((tx) => processOnePunch(tx, { batchId, source, row, officeRow, now }));
    results.push(res);
  }

  results.sort((a, b) => a.index - b.index);
  const summary = {
    total: results.length,
    applied: results.filter((r) => r.status === "applied").length,
    duplicate: results.filter((r) => r.status === "duplicate").length,
    refused: results.filter((r) => r.status === "refused").length,
  };

  await db.query(
    `UPDATE ingest_batches
     SET applied_count = $1, duplicate_count = $2, refused_count = $3
     WHERE id = $4`,
    [summary.applied, summary.duplicate, summary.refused, batchId]
  );

  await writeAudit(db, {
    actorId: null,
    userId: null,
    kind: "ingest-batch",
    detail: `${batchId} from ${source.name}: ${summary.applied} applied, ${summary.duplicate} duplicate, ${summary.refused} refused`,
    meta: { batchId, sourceId: source.id, sourceName: source.name, ...summary },
    now,
  });

  return {
    ok: true,
    record: {
      batchId,
      sourceId: source.id,
      sourceName: source.name,
      summary,
      results,
    },
  };
}