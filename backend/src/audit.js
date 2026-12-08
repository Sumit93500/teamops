import { addDays, dayNo, OFFICE_OFFSET_MIN } from "./geo.js";

export const MAX_AUDIT_EMAIL_LENGTH = 254;
export const MAX_AUDIT_PAGE_SIZE = 200;
export const DEFAULT_AUDIT_PAGE_SIZE = 50;

export function capEmail(email) {
  return typeof email === "string" ? email.slice(0, MAX_AUDIT_EMAIL_LENGTH) : email;
}

function sanitizeMeta(meta) {
  if (!meta || typeof meta !== "object") return {};
  const out = { ...meta };
  if (typeof out.email === "string") out.email = capEmail(out.email);
  if (typeof out.key === "string" && out.key.startsWith("email:")) {
    out.key = `email:${capEmail(out.key.slice(6))}`;
  }
  return out;
}

export async function writeAudit(
  dbOrTx,
  { actorId = null, userId = null, kind, detail = "", meta = {}, now = new Date() }
) {
  const at = now instanceof Date ? now : new Date(now);
  await dbOrTx.query(
    `INSERT INTO audit_log (at, actor_id, user_id, kind, detail, meta)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [at.toISOString(), actorId, userId, kind, detail, JSON.stringify(sanitizeMeta(meta))]
  );
}

// Throttles access-denied audit inserts to at most 1 per (actor, method, routePattern) per minute.
// Repeats inside the minute are counted in memory (never UPDATE audit_log) and attached to the next row after the window.
export function createAccessDeniedRecorder({ windowMs = 60_000 } = {}) {
  const buckets = new Map();

  return async function recordAccessDenied(
    dbOrTx,
    { actorId = null, userId = null, permission = null, method = "", routePattern = "", path = "", detail = "", now = Date.now() }
  ) {
    const nowMs = now instanceof Date ? now.getTime() : Number(now);
    const key = `${actorId ?? "anon"}|${String(method).toUpperCase()}|${routePattern || path}`;
    const existing = buckets.get(key);

    if (existing && nowMs - existing.startedAt < windowMs) {
      existing.suppressedCount += 1;
      return { recorded: false, suppressedCount: existing.suppressedCount };
    }

    const previousSuppressed = existing ? existing.suppressedCount : 0;
    buckets.set(key, { startedAt: nowMs, suppressedCount: 0 });

    await writeAudit(dbOrTx, {
      actorId,
      userId: userId ?? actorId,
      kind: "access-denied",
      detail: detail || `Denied permission: ${permission ?? routePattern}`,
      meta: {
        ...(permission ? { permission } : {}),
        method: String(method).toUpperCase(),
        routePattern: routePattern || path,
        path,
        ...(previousSuppressed > 0 ? { suppressedCount: previousSuppressed } : {}),
      },
      now: new Date(nowMs),
    });

    return { recorded: true, suppressedCount: previousSuppressed };
  };
}

// Neutralizes leading CSV formula characters (=, +, -, @) and applies RFC 4180 quoting.
export function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  let s = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function parseBoundaryDate(raw, isEnd) {
  const clean = String(raw ?? "").trim();
  if (!clean) return { ok: true, iso: null, exclusiveEnd: false };
  if (dayNo(clean) !== null) {
    const targetDay = isEnd ? addDays(clean, 1) : clean;
    const ms = Date.parse(`${targetDay}T00:00:00Z`) - OFFICE_OFFSET_MIN * 60_000;
    return { ok: true, iso: new Date(ms).toISOString(), exclusiveEnd: isEnd };
  }
  const ms = Date.parse(clean);
  if (!Number.isNaN(ms)) {
    return { ok: true, iso: new Date(ms).toISOString(), exclusiveEnd: false };
  }
  return { ok: false, error: `Invalid ${isEnd ? "to" : "from"} date filter.` };
}

export function buildAuditFilterQuery(query = {}) {
  const conditions = [];
  const params = [];
  const applied = {};

  if (query.user !== undefined && String(query.user).trim() !== "") {
    const u = String(query.user).trim();
    params.push(u);
    conditions.push(`(user_id = $${params.length} OR actor_id = $${params.length})`);
    applied.user = u;
  }
  if (query.userId !== undefined && String(query.userId).trim() !== "") {
    const u = String(query.userId).trim();
    params.push(u);
    conditions.push(`user_id = $${params.length}`);
    applied.userId = u;
  }
  if (query.actorId !== undefined && String(query.actorId).trim() !== "") {
    const a = String(query.actorId).trim();
    params.push(a);
    conditions.push(`actor_id = $${params.length}`);
    applied.actorId = a;
  }
  if (query.kind !== undefined && String(query.kind).trim() !== "") {
    const k = String(query.kind).trim();
    params.push(k);
    conditions.push(`kind = $${params.length}`);
    applied.kind = k;
  }

  if (query.from !== undefined && String(query.from).trim() !== "") {
    const p = parseBoundaryDate(query.from, false);
    if (!p.ok) return { ok: false, error: p.error, field: "from", httpStatus: 400 };
    params.push(p.iso);
    conditions.push(`at >= $${params.length}`);
    applied.from = String(query.from).trim();
  }
  if (query.to !== undefined && String(query.to).trim() !== "") {
    const p = parseBoundaryDate(query.to, true);
    if (!p.ok) return { ok: false, error: p.error, field: "to", httpStatus: 400 };
    params.push(p.iso);
    conditions.push(p.exclusiveEnd ? `at < $${params.length}` : `at <= $${params.length}`);
    applied.to = String(query.to).trim();
  }

  return { ok: true, conditions, params, applied };
}

// Keyset pagination on audit_log.id DESC (max 200 per page).
export async function listAuditEntries(db, query = {}) {
  const parsed = buildAuditFilterQuery(query);
  if (!parsed.ok) return parsed;

  let limit = DEFAULT_AUDIT_PAGE_SIZE;
  if (query.limit !== undefined && String(query.limit).trim() !== "") {
    const rawLimit = Number(query.limit);
    if (!Number.isInteger(rawLimit) || rawLimit < 1) {
      return { ok: false, error: "limit must be a positive integer.", field: "limit", httpStatus: 400 };
    }
    limit = Math.min(rawLimit, MAX_AUDIT_PAGE_SIZE);
  }

  const rawCursor = query.cursor ?? query.beforeId;
  const conditions = [...parsed.conditions];
  const params = [...parsed.params];
  if (rawCursor !== undefined && String(rawCursor).trim() !== "") {
    const cursorId = Number(rawCursor);
    if (!Number.isInteger(cursorId) || cursorId < 1) {
      return { ok: false, error: "cursor must be a positive integer.", field: "cursor", httpStatus: 400 };
    }
    params.push(cursorId);
    conditions.push(`id < $${params.length}`);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  params.push(limit + 1);
  const res = await db.query(
    `SELECT id, at, actor_id, user_id, kind, detail, meta
     FROM audit_log
     ${whereSql}
     ORDER BY id DESC
     LIMIT $${params.length}`,
    params
  );

  const hasMore = res.rows.length > limit;
  const entries = (hasMore ? res.rows.slice(0, limit) : res.rows).map((r) => ({
    ...r,
    id: Number(r.id),
    at: r.at instanceof Date ? r.at.toISOString() : new Date(r.at).toISOString(),
  }));
  const nextCursor = hasMore && entries.length > 0 ? entries[entries.length - 1].id : null;

  return {
    ok: true,
    record: {
      entries,
      nextCursor,
      hasMore,
    },
  };
}

// Streams filtered audit rows as CSV in keyset batches and logs the export event.
export async function streamAuditCsv(db, res, { actorId, query = {}, now = Date.now() }) {
  const parsed = buildAuditFilterQuery(query);
  if (!parsed.ok) return parsed;

  // Freeze upper id bound so the audit row written for this export isn't echoed inside the stream.
  const maxIdRes = await db.query("SELECT COALESCE(MAX(id), 0) AS max_id FROM audit_log");
  const maxId = Number(maxIdRes.rows[0]?.max_id ?? 0);

  res.status(200);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="audit-log.csv"');
  res.write("id,at,actor_id,user_id,kind,detail,meta\r\n");

  let beforeId = maxId + 1;
  let exportedCount = 0;

  while (true) {
    const conditions = [...parsed.conditions, `id < $${parsed.params.length + 1}`];
    const params = [...parsed.params, beforeId, MAX_AUDIT_PAGE_SIZE];
    const batch = (
      await db.query(
        `SELECT id, at, actor_id, user_id, kind, detail, meta
         FROM audit_log
         WHERE ${conditions.join(" AND ")}
         ORDER BY id DESC
         LIMIT $${params.length}`,
        params
      )
    ).rows;

    if (batch.length === 0) break;

    let chunk = "";
    for (const r of batch) {
      const atIso = r.at instanceof Date ? r.at.toISOString() : new Date(r.at).toISOString();
      const row = [
        escapeCsvCell(r.id),
        escapeCsvCell(atIso),
        escapeCsvCell(r.actor_id),
        escapeCsvCell(r.user_id),
        escapeCsvCell(r.kind),
        escapeCsvCell(r.detail),
        escapeCsvCell(r.meta),
      ].join(",");
      chunk += `${row}\r\n`;
      exportedCount += 1;
      beforeId = Number(r.id);
    }
    res.write(chunk);

    if (batch.length < MAX_AUDIT_PAGE_SIZE) break;
  }

  await writeAudit(db, {
    actorId,
    userId: null,
    kind: "audit-exported",
    detail: `Exported ${exportedCount} audit log row(s) as CSV`,
    meta: { filters: parsed.applied, count: exportedCount },
    now: new Date(now),
  });

  res.end();
  return { ok: true };
}