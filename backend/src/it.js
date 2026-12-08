import { writeAudit } from "./audit.js";
import { dayNo, isoOfDay, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const IT_TYPES = [
  "new-account",
  "password-reset",
  "account-unlock",
  "access-request",
  "asset-request",
  "asset-return",
  "software-request",
  "offboarding",
  "it-issue",
  "place-change",
];
export const IT_STATES = ["open", "in-progress", "awaiting-approval", "approved", "rejected", "done", "cancelled"];
export const OPEN_STATES = ["open", "in-progress", "awaiting-approval", "approved", "rejected"];
export const PRIORITIES = ["low", "normal", "high", "urgent"];
export const SLA_MAX_HOURS = 720;
export const ALWAYS_SENSITIVE = new Set(["new-account", "access-request", "offboarding"]);
export const PRIVILEGED_ROLES = new Set(["admin", "hr", "fin"]);

export const IT_TRANSITIONS = {
  open: ["in-progress", "cancelled"],
  "in-progress": ["awaiting-approval", "done", "cancelled"],
  "awaiting-approval": ["approved", "rejected", "cancelled"],
  approved: ["done", "cancelled"],
  rejected: ["in-progress", "cancelled"],
  done: [],
  cancelled: [],
};

export const CHECKLIST_ITEMS = [
  { key: "return-assets", label: "Return assets and stock", sensitive: false },
  { key: "revoke-licences", label: "Revoke licence seats", sensitive: false },
  { key: "remove-overrides", label: "Remove access overrides", sensitive: false },
  { key: "clear-devices", label: "Clear registered devices", sensitive: false },
  { key: "disable-signin", label: "Disable sign-in on exit date", sensitive: true },
];
export const CHECKLIST_KEYS = CHECKLIST_ITEMS.map((c) => c.key);

const PERSONAL_TYPES = new Set([
  "password-reset",
  "account-unlock",
  "access-request",
  "asset-request",
  "asset-return",
  "software-request",
]);
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const BREAK_GLASS_MIN = 20;

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

function checkVersion(expected, actual) {
  if (expected === undefined || expected === null) return null;
  if (Number(expected) !== Number(actual)) {
    return fail("This record was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

function cleanText(value, label, { min = 0, max = 500, required = false } = {}) {
  const s = String(value ?? "").trim();
  if (!s) return required ? { error: `${label} is required.` } : { value: "" };
  if (/[<>]/.test(s)) return { error: `${label} can't contain < or >.` };
  if (s.length < min) return { error: `${label} needs at least ${min} characters.` };
  if (s.length > max) return { error: `${label} can be at most ${max} characters.` };
  return { value: s };
}

export function isSensitiveType(type, subjectRole = null) {
  if (ALWAYS_SENSITIVE.has(type)) return true;
  return (type === "password-reset" || type === "account-unlock") && PRIVILEGED_ROLES.has(subjectRole);
}

const isItHandler = (role, perms) => can(perms, "it:requests-handle") && role === "it";
const isItApprover = (role, perms) => can(perms, "it:approve") && role !== "it";

function canViewerSeeRequest(row, viewerId, viewerRole, viewerPerms) {
  if (!viewerId) return false;
  if (row.requester_id === viewerId) return true;
  if (can(viewerPerms, "it:requests-handle") || can(viewerPerms, "it:approve")) return true;
  return isItHandler(viewerRole, viewerPerms) || isItApprover(viewerRole, viewerPerms);
}

function isoOf(v) {
  if (!v) return null;
  return v instanceof Date ? v.toISOString() : String(v);
}

function formatComment(c) {
  return {
    id: Number(c.id),
    requestId: c.request_id,
    actorId: c.actor_id ?? null,
    kind: c.entry_kind,
    note: c.body ?? "",
    at: isoOf(c.created_at),
  };
}

function formatItem(i) {
  return {
    key: i.item_key,
    label: i.label,
    sensitive: Boolean(i.sensitive),
    status: i.status,
    doneBy: i.done_by ?? null,
    doneAt: isoOf(i.done_at),
    waiveReason: i.waive_reason ?? "",
    version: Number(i.version),
  };
}

function formatRequest(row, nowMs, { items = undefined, timeline = undefined, holdings = undefined } = {}) {
  const dueIso = isoOf(row.due_at);
  const open = OPEN_STATES.includes(row.state);
  const overdue = Boolean(dueIso) && open && row.state !== "awaiting-approval" && Date.parse(dueIso) < nowMs;
  return {
    id: row.id,
    type: row.type,
    requesterId: row.requester_id,
    subjectPersonId: row.subject_person_id ?? null,
    title: row.title,
    details: row.details ?? "",
    priority: row.priority,
    state: row.state,
    assignedTo: row.assigned_to ?? null,
    dueAt: dueIso,
    overdue,
    payload: row.payload ?? {},
    prepared: row.prepared ?? null,
    preparedBy: row.prepared_by ?? null,
    approvedBy: row.approved_by ?? null,
    workedBy: row.worked_by ?? [],
    placeChangeId: row.place_change_id ?? null,
    closedNote: row.closed_note ?? "",
    version: Number(row.version),
    createdAt: isoOf(row.created_at),
    updatedAt: isoOf(row.updated_at),
    ...(items !== undefined ? { items: items.map(formatItem) } : {}),
    ...(timeline !== undefined ? { timeline: timeline.map(formatComment) } : {}),
    ...(holdings !== undefined ? { holdings } : {}),
  };
}

function formatActivity(a) {
  return {
    id: a.id,
    requestId: a.request_id ?? null,
    actorId: a.actor_id,
    personId: a.person_id ?? null,
    kind: a.kind,
    override: Boolean(a.override),
    breakGlass: Boolean(a.break_glass),
    summary: a.summary,
    reviewedBy: a.reviewed_by ?? null,
    reviewedAt: isoOf(a.reviewed_at),
    version: Number(a.version),
    at: isoOf(a.created_at),
  };
}

function formatUnlock(row, nowMs) {
  const lockedUntilMs = new Date(row.locked_until).getTime();
  const expired = row.status === "open" && lockedUntilMs <= nowMs;
  return {
    id: row.id,
    userId: row.user_id,
    lockedAt: isoOf(row.locked_at),
    lockedUntil: isoOf(row.locked_until),
    attempts: Number(row.attempts),
    reason: row.reason ?? "",
    status: row.status,
    effectiveStatus: expired ? "expired" : row.status,
    decidedBy: row.decided_by ?? null,
    decidedAt: isoOf(row.decided_at),
    version: Number(row.version),
    createdAt: isoOf(row.created_at),
  };
}

async function getSlaHoursTx(tx) {
  const row = (await tx.query("SELECT * FROM it_sla_settings WHERE id = 1")).rows[0];
  return {
    low: row?.low_hours ?? 72,
    normal: row?.normal_hours ?? 24,
    high: row?.high_hours ?? 8,
    urgent: row?.urgent_hours ?? 4,
    version: Number(row?.version ?? 1),
  };
}

async function activeAdminCount(tx) {
  return (await tx.query("SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'admin' AND status <> 'inactive'")).rows[0].cnt;
}

async function loadOffboardingHoldings(dbOrTx, personId) {
  const assets = (
    await dbOrTx.query(
      `SELECT aa.id AS assignment_id, a.id AS asset_id, a.tag, a.name, a.category, aa.assigned_from
       FROM asset_assignments aa
       JOIN assets a ON a.id = aa.asset_id
       WHERE aa.person_id = $1 AND aa.assigned_to IS NULL
       ORDER BY aa.assigned_from ASC, a.tag ASC`,
      [personId]
    )
  ).rows.map((r) => ({
    assignmentId: Number(r.assignment_id),
    assetId: r.asset_id,
    tag: r.tag,
    name: r.name,
    category: r.category,
    since: r.assigned_from,
  }));

  const stock = (
    await dbOrTx.query(
      `SELECT l.item_id, i.name, i.category, i.item_kind, i.unit,
              SUM(CASE WHEN l.kind = 'issue' THEN l.qty_hundredths
                       WHEN l.kind = 'return' THEN -l.qty_hundredths
                       ELSE 0 END) AS net_hundredths
       FROM stock_ledger l
       JOIN stock_items i ON i.id = l.item_id
       WHERE l.to_person_id = $1 AND l.kind IN ('issue', 'return')
       GROUP BY l.item_id, i.name, i.category, i.item_kind, i.unit
       HAVING SUM(CASE WHEN l.kind = 'issue' THEN l.qty_hundredths
                       WHEN l.kind = 'return' THEN -l.qty_hundredths
                       ELSE 0 END) > 0
       ORDER BY i.name ASC`,
      [personId]
    )
  ).rows.map((r) => ({
    itemId: r.item_id,
    name: r.name,
    category: r.category,
    itemKind: r.item_kind,
    unit: r.unit,
    qty: Number(r.net_hundredths) / 100,
  }));

  const licences = (
    await dbOrTx.query(
      `SELECT la.id AS seat_id, la.licence_id, l.software, la.assigned_at
       FROM licence_assignments la
       JOIN licences l ON l.id = la.licence_id
       WHERE la.person_id = $1 AND la.revoked_at IS NULL
       ORDER BY l.software ASC`,
      [personId]
    )
  ).rows.map((r) => ({
    seatId: r.seat_id,
    licenceId: r.licence_id,
    software: r.software,
    assignedAt: r.assigned_at,
  }));

  const devices = (
    await dbOrTx.query(
      `SELECT id, label, registered_at, last_used_at
       FROM user_devices
       WHERE user_id = $1
       ORDER BY registered_at ASC, id ASC`,
      [personId]
    )
  ).rows.map((r) => ({
    id: r.id,
    label: r.label,
    registeredAt: isoOf(r.registered_at),
    lastUsedAt: isoOf(r.last_used_at),
  }));

  return { assets, stock, licences, devices };
}

async function addTimelineTx(tx, { requestId, actorId = null, kind, body = "", nowIso }) {
  await tx.query(
    `INSERT INTO it_request_comments (request_id, actor_id, entry_kind, body, created_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [requestId, actorId, kind, String(body ?? ""), nowIso]
  );
}

async function addActivityTx(
  tx,
  { requestId = null, actorId, personId = null, kind, override = false, breakGlass = false, summary, nowIso }
) {
  const seq = (await tx.query("SELECT nextval('it_activity_seq') AS n")).rows[0].n;
  const id = `IA-${seq}`;
  await tx.query(
    `INSERT INTO it_activity
       (id, request_id, actor_id, person_id, kind, override, break_glass, summary, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [id, requestId, actorId, personId, kind, Boolean(override), Boolean(breakGlass), summary, nowIso]
  );
  return id;
}

// ---------- Cross-module transactional hooks (places.js & employees.js) ----------

export async function openPlaceChangeItRequestTx(
  tx,
  { requesterId, changeId, title, details = "", now = Date.now() }
) {
  const existing = (await tx.query("SELECT * FROM it_requests WHERE place_change_id = $1 FOR UPDATE", [changeId])).rows[0];
  if (existing) {
    return formatRequest(existing, now);
  }
  const sla = await getSlaHoursTx(tx);
  const dueAtIso = new Date(now + sla.normal * 3600_000).toISOString();
  const nowIso = new Date(now).toISOString();
  const seq = (await tx.query("SELECT nextval('it_requests_seq') AS n")).rows[0].n;
  const id = `ITR-${seq}`;

  await tx.query(
    `INSERT INTO it_requests
       (id, type, requester_id, subject_person_id, title, details, priority, state, due_at, payload, place_change_id, version, created_at, updated_at)
     VALUES ($1, 'place-change', $2, $2, $3, $4, 'normal', 'open', $5, $6::jsonb, $7, 1, $8, $8)`,
    [id, requesterId, String(title).slice(0, 120), String(details ?? ""), dueAtIso, JSON.stringify({ changeId }), changeId, nowIso]
  );
  await addTimelineTx(tx, { requestId: id, actorId: requesterId, kind: "created", body: title, nowIso });
  await writeAudit(tx, {
    actorId: requesterId,
    userId: requesterId,
    kind: "it-request-created",
    detail: `${id} (place-change): ${changeId}`,
    meta: { requestId: id, changeId },
    now,
  });

  const saved = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [id])).rows[0];
  return formatRequest(saved, now);
}

export async function syncPlaceChangeFromPlacesTx(
  tx,
  { actorId, requestId, note = "", cancel = false, now = Date.now() }
) {
  if (!requestId) return null;
  const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
  if (!row || row.type !== "place-change" || !OPEN_STATES.includes(row.state)) return null;

  const nowIso = new Date(now).toISOString();
  const targetState = cancel ? "cancelled" : "done";
  if (!cancel && row.state === "open") {
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "status", body: "open -> in-progress", nowIso });
  }
  await addTimelineTx(tx, {
    requestId: row.id,
    actorId,
    kind: cancel ? "cancelled" : "executed",
    body: String(note ?? ""),
    nowIso,
  });

  const worked = [...new Set([...(row.worked_by ?? []), actorId])];
  await tx.query(
    `UPDATE it_requests
     SET state = $1, closed_note = $2, worked_by = $3::jsonb, version = version + 1, updated_at = $4
     WHERE id = $5`,
    [targetState, String(note ?? ""), JSON.stringify(worked), nowIso, row.id]
  );

  if (!cancel) {
    await addActivityTx(tx, {
      requestId: row.id,
      actorId,
      personId: row.subject_person_id,
      kind: "executed",
      summary: `Completed place-change ${row.id}: ${String(note ?? "")}`.slice(0, 200),
      nowIso,
    });
  }

  await writeAudit(tx, {
    actorId,
    userId: row.requester_id,
    kind: cancel ? "it-request-cancelled" : "it-request-executed",
    detail: `${row.id} (place-change): ${note || targetState}`,
    meta: { requestId: row.id, changeId: row.place_change_id },
    now,
  });
  return targetState;
}

export async function openOffboardingTx(
  tx,
  { actorId, subjectPersonId, lastWorkingDay = null, now = Date.now() }
) {
  const existing = (
    await tx.query(
      `SELECT * FROM it_requests
       WHERE type = 'offboarding' AND subject_person_id = $1
         AND state IN ('open', 'in-progress', 'awaiting-approval', 'approved', 'rejected')
       FOR UPDATE`,
      [subjectPersonId]
    )
  ).rows[0];
  if (existing) {
    const items = (await tx.query("SELECT * FROM it_request_items WHERE request_id = $1 ORDER BY id ASC", [existing.id])).rows;
    const holdings = await loadOffboardingHoldings(tx, subjectPersonId);
    return { created: false, record: formatRequest(existing, now, { items, holdings }) };
  }

  const person = (await tx.query("SELECT id, name, date_of_leaving FROM users WHERE id = $1", [subjectPersonId])).rows[0];
  if (!person) return fail("Employee not found.", "subjectPersonId", 404);

  const sla = await getSlaHoursTx(tx);
  const dueAtIso = new Date(now + sla.high * 3600_000).toISOString();
  const nowIso = new Date(now).toISOString();
  const seq = (await tx.query("SELECT nextval('it_requests_seq') AS n")).rows[0].n;
  const id = `ITR-${seq}`;
  const exitDay = lastWorkingDay ?? person.date_of_leaving ?? null;

  await tx.query(
    `INSERT INTO it_requests
       (id, type, requester_id, subject_person_id, title, details, priority, state, due_at, payload, version, created_at, updated_at)
     VALUES ($1, 'offboarding', $2, $3, $4, $5, 'high', 'open', $6, '{}'::jsonb, 1, $7, $7)`,
    [id, actorId, subjectPersonId, `Offboarding: ${person.name}`, exitDay ? `Last working day ${exitDay}` : "", dueAtIso, nowIso]
  );

  for (const item of CHECKLIST_ITEMS) {
    await tx.query(
      `INSERT INTO it_request_items (request_id, item_key, label, sensitive, status)
       VALUES ($1, $2, $3, $4, 'open')`,
      [id, item.key, item.label, item.sensitive]
    );
  }

  await addTimelineTx(tx, { requestId: id, actorId, kind: "created", body: `Offboarding: ${person.name}`, nowIso });
  await writeAudit(tx, {
    actorId,
    userId: subjectPersonId,
    kind: "it-request-created",
    detail: `${id} (offboarding): ${person.id}`,
    meta: { requestId: id, personId: person.id },
    now,
  });

  const saved = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [id])).rows[0];
  const items = (await tx.query("SELECT * FROM it_request_items WHERE request_id = $1 ORDER BY id ASC", [id])).rows;
  const holdings = await loadOffboardingHoldings(tx, subjectPersonId);
  return { created: true, record: formatRequest(saved, now, { items, holdings }) };
}

// ---------- IT reads ----------

export async function listItRequests(
  db,
  { viewerId, viewerRole, viewerPerms, state = null, type = null, mine = false, assignedToMe = false, queue = false, now = Date.now() }
) {
  const rows = (
    await db.query(
      `SELECT * FROM it_requests
       ORDER BY ${queue ? "due_at ASC, id ASC" : "created_at DESC, id DESC"}`
    )
  ).rows;

  const out = [];
  for (const r of rows) {
    if (!canViewerSeeRequest(r, viewerId, viewerRole, viewerPerms)) continue;
    if (state && r.state !== state) continue;
    if (type && r.type !== type) continue;
    if (mine && r.requester_id !== viewerId) continue;
    if (assignedToMe && r.assigned_to !== viewerId) continue;
    if (queue && !OPEN_STATES.includes(r.state)) continue;
    out.push(formatRequest(r, now));
  }
  const sla = await getSlaHoursTx(db);
  return { ok: true, record: { requests: out, sla } };
}

export async function getItRequest(db, { viewerId, viewerRole, viewerPerms, requestId, now = Date.now() }) {
  const row = (await db.query("SELECT * FROM it_requests WHERE id = $1", [requestId])).rows[0];
  if (!row || !canViewerSeeRequest(row, viewerId, viewerRole, viewerPerms)) {
    return fail("IT request not found.", null, 404);
  }
  const timeline = (await db.query("SELECT * FROM it_request_comments WHERE request_id = $1 ORDER BY id ASC", [row.id])).rows;
  const items = (await db.query("SELECT * FROM it_request_items WHERE request_id = $1 ORDER BY id ASC", [row.id])).rows;
  const holdings = row.type === "offboarding" && row.subject_person_id
    ? await loadOffboardingHoldings(db, row.subject_person_id)
    : undefined;
  return { ok: true, record: formatRequest(row, now, { timeline, items, holdings }) };
}

export async function getSlaSettings(db) {
  return { ok: true, record: await getSlaHoursTx(db) };
}

export async function updateSlaSettings(db, { actorId, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  const allowed = ["low", "normal", "high", "urgent", "version"];
  const extra = Object.keys(changes ?? {}).find((k) => !allowed.includes(k));
  if (extra) return fail(`"${extra}" cannot be set here.`, extra);
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const cur = (await tx.query("SELECT * FROM it_sla_settings WHERE id = 1 FOR UPDATE")).rows[0];
    const vErr = checkVersion(expectedVersion, cur.version);
    if (vErr) return vErr;

    const next = {
      low: changes.low !== undefined ? Number(changes.low) : cur.low_hours,
      normal: changes.normal !== undefined ? Number(changes.normal) : cur.normal_hours,
      high: changes.high !== undefined ? Number(changes.high) : cur.high_hours,
      urgent: changes.urgent !== undefined ? Number(changes.urgent) : cur.urgent_hours,
    };
    for (const k of PRIORITIES) {
      if (!Number.isInteger(next[k]) || next[k] < 1 || next[k] > SLA_MAX_HOURS) {
        return fail(`${k}: whole hours from 1 to ${SLA_MAX_HOURS}.`, k);
      }
    }

    await tx.query(
      `UPDATE it_sla_settings
       SET low_hours = $1, normal_hours = $2, high_hours = $3, urgent_hours = $4, version = version + 1, updated_at = $5
       WHERE id = 1`,
      [next.low, next.normal, next.high, next.urgent, nowIso]
    );
    await addActivityTx(tx, {
      actorId,
      kind: "sla-changed",
      summary: `SLA hours updated (low=${next.low}, normal=${next.normal}, high=${next.high}, urgent=${next.urgent})`,
      nowIso,
    });
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "it-sla-changed",
      detail: `low=${next.low}, normal=${next.normal}, high=${next.high}, urgent=${next.urgent}`,
      meta: next,
      now,
    });
    return { ok: true, record: await getSlaHoursTx(tx) };
  });
}

export async function listItActivity(db, { kind = null, reviewed = null, override = null } = {}) {
  const clauses = [];
  const params = [];
  if (kind) {
    params.push(kind);
    clauses.push(`kind = $${params.length}`);
  }
  if (override !== null && override !== undefined) {
    params.push(Boolean(override));
    clauses.push(`override = $${params.length}`);
  }
  if (reviewed === true) clauses.push("reviewed_by IS NOT NULL");
  else if (reviewed === false) clauses.push("reviewed_by IS NULL");
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = (await db.query(`SELECT * FROM it_activity ${where} ORDER BY created_at DESC, id DESC`, params)).rows;
  return { ok: true, record: { activities: rows.map(formatActivity) } };
}

export async function markActivityReviewed(db, { actorId, activityId, expectedVersion = undefined, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_activity WHERE id = $1 FOR UPDATE", [activityId])).rows[0];
    if (!row) return fail("Activity entry not found.", null, 404);
    if (row.reviewed_by) {
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;
      return { ok: true, idempotent: true, record: formatActivity(row) };
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.actor_id === actorId && (row.override || row.break_glass)) {
      return fail("Someone else must review your own override or break-glass approval.", null, 403);
    }

    await tx.query(
      "UPDATE it_activity SET reviewed_by = $1, reviewed_at = $2, version = version + 1 WHERE id = $3",
      [actorId, nowIso, row.id]
    );
    if (row.request_id) {
      await addTimelineTx(tx, { requestId: row.request_id, actorId, kind: "reviewed", body: row.id, nowIso });
    }
    await writeAudit(tx, {
      actorId,
      userId: row.person_id ?? null,
      kind: "it-reviewed",
      detail: row.id,
      meta: { activityId: row.id, requestId: row.request_id ?? null },
      now,
    });
    const updated = (await tx.query("SELECT * FROM it_activity WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatActivity(updated) };
  });
}

export async function listExitsWithoutOffboarding(db) {
  const rows = (
    await db.query(
      `SELECT u.id, u.name, u.date_of_leaving
       FROM users u
       WHERE u.status = 'inactive'
         AND NOT EXISTS (
           SELECT 1 FROM it_requests r WHERE r.type = 'offboarding' AND r.subject_person_id = u.id
         )
       ORDER BY u.name ASC`
    )
  ).rows;
  return {
    ok: true,
    record: { exits: rows.map((r) => ({ personId: r.id, name: r.name, lastDay: r.date_of_leaving ?? null })) },
  };
}

// ---------- IT request creation & lifecycle ----------

export async function createItRequest(db, { actorId, actorRole, actorPerms, fields = {}, now = Date.now() }) {
  const type = String(fields.type ?? "").trim();
  if (!IT_TYPES.includes(type)) return fail("Choose a valid IT request type.", "type");
  if (type === "new-account") return fail("Use the new-account request endpoint.", "type");
  if (type === "offboarding") return fail("Use offboarding or employee deactivation.", "type");
  if (type === "place-change") return fail("Place-change requests originate from My locations.", "type");

  const titleRes = cleanText(fields.title, "Title", { min: 3, max: 120, required: true });
  if (titleRes.error) return fail(titleRes.error, "title");
  const detailsRes = cleanText(fields.details ?? "", "Details", { max: 2000 });
  if (detailsRes.error) return fail(detailsRes.error, "details");
  const priority = fields.priority ?? "normal";
  if (!PRIORITIES.includes(priority)) return fail("Choose low, normal, high, or urgent.", "priority");

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    let subjectId = null;
    if (PERSONAL_TYPES.has(type)) {
      const targetId = String(fields.subjectPersonId ?? actorId).trim();
      const subject = (await tx.query("SELECT id, name, status, reporting_manager_id, role FROM users WHERE id = $1", [targetId])).rows[0];
      if (!subject) return fail("Choose a person from the list.", "subjectPersonId", 404);
      const isMgr = subject.reporting_manager_id === actorId;
      const canOther = isMgr || isItHandler(actorRole, actorPerms) || can(actorPerms, "users:edit");
      if (subject.id !== actorId && !canOther) {
        return fail("You can raise this only for yourself or your direct reports.", "subjectPersonId", 403);
      }
      if (type !== "asset-return" && subject.status === "inactive") {
        return fail(`${subject.name} has left: no request can be raised for them.`, "subjectPersonId");
      }
      subjectId = subject.id;
    }

    const payload = fields.payload && typeof fields.payload === "object" ? fields.payload : {};
    if (type === "asset-request" && String(payload.category ?? "").toLowerCase() === "access-card") {
      return fail("Access cards are stock items, not fixed assets.", "payload");
    }

    const sla = await getSlaHoursTx(tx);
    const dueAtIso = new Date(now + sla[priority] * 3600_000).toISOString();
    const seq = (await tx.query("SELECT nextval('it_requests_seq') AS n")).rows[0].n;
    const id = `ITR-${seq}`;

    await tx.query(
      `INSERT INTO it_requests
         (id, type, requester_id, subject_person_id, title, details, priority, state, due_at, payload, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'open', $8, $9::jsonb, 1, $10, $10)`,
      [id, type, actorId, subjectId, titleRes.value, detailsRes.value, priority, dueAtIso, JSON.stringify(payload), nowIso]
    );
    await addTimelineTx(tx, { requestId: id, actorId, kind: "created", body: titleRes.value, nowIso });
    await writeAudit(tx, {
      actorId,
      userId: subjectId,
      kind: "it-request-created",
      detail: `${id} (${type})`,
      meta: { requestId: id, type },
      now,
    });

    const saved = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [id])).rows[0];
    return { ok: true, record: formatRequest(saved, now) };
  });
}

export async function openNewAccountRequest(db, { actorId, subjectPersonId, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  try {
    return await db.transaction(async (tx) => {
      const person = (await tx.query("SELECT id, name, status FROM users WHERE id = $1", [subjectPersonId])).rows[0];
      if (!person) return fail("Employee not found.", "subjectPersonId", 404);
      if (person.status === "inactive") return fail(`${person.name} has left.`, "subjectPersonId");
      const cred = (await tx.query("SELECT status FROM credentials WHERE user_id = $1", [person.id])).rows[0];
      if (cred) return fail(`${person.name} already has a sign-in.`, "subjectPersonId", 409);

      const sla = await getSlaHoursTx(tx);
      const dueAtIso = new Date(now + sla.high * 3600_000).toISOString();
      const seq = (await tx.query("SELECT nextval('it_requests_seq') AS n")).rows[0].n;
      const id = `ITR-${seq}`;

      await tx.query(
        `INSERT INTO it_requests
           (id, type, requester_id, subject_person_id, title, details, priority, state, due_at, payload, version, created_at, updated_at)
         VALUES ($1, 'new-account', $2, $3, $4, '', 'high', 'open', $5, '{}'::jsonb, 1, $6, $6)`,
        [id, actorId, person.id, `Sign-in for ${person.name}`, dueAtIso, nowIso]
      );
      await addTimelineTx(tx, { requestId: id, actorId, kind: "created", body: `Sign-in for ${person.name}`, nowIso });
      await writeAudit(tx, {
        actorId,
        userId: person.id,
        kind: "it-request-created",
        detail: `${id} (new-account)`,
        meta: { requestId: id, personId: person.id },
        now,
      });

      const saved = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [id])).rows[0];
      return { ok: true, record: formatRequest(saved, now) };
    });
  } catch (err) {
    if (err?.code === "23505" && String(err?.constraint ?? err?.message ?? "").includes("idx_it_one_open_new_account")) {
      return fail("There is already an open sign-in request for this employee.", "subjectPersonId", 409);
    }
    throw err;
  }
}

export async function openOffboardingRequest(db, { actorId, subjectPersonId, now = Date.now() }) {
  if (actorId === subjectPersonId) return fail("You can't open your own offboarding.", "subjectPersonId", 403);
  return db.transaction(async (tx) => {
    const res = await openOffboardingTx(tx, { actorId, subjectPersonId, now });
    if (res.ok === false) return res;
    return { ok: true, idempotent: !res.created, record: res.record };
  });
}

export async function assignItRequest(
  db,
  { actorId, actorRole, actorPerms, requestId, assigneeId, expectedVersion = undefined, now = Date.now() }
) {
  if (!(isItHandler(actorRole, actorPerms) || isItApprover(actorRole, actorPerms))) {
    return fail("Only IT or an Admin can assign IT requests.", null, 403);
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("IT request not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    if (!["open", "in-progress", "rejected", "approved"].includes(row.state)) {
      return fail(`Request is ${row.state} and cannot be assigned.`, "state", 409);
    }

    const target = (await tx.query("SELECT id, role, status FROM users WHERE id = $1", [assigneeId])).rows[0];
    if (!target || target.status === "inactive" || target.role !== "it") {
      return fail("Assign it to an active IT staff member.", "assignedTo");
    }
    if (row.requester_id === target.id || row.subject_person_id === target.id) {
      return fail("Cannot assign to the requester or subject.", "assignedTo");
    }

    const nextState = row.state === "open" ? "in-progress" : row.state;
    await tx.query(
      "UPDATE it_requests SET assigned_to = $1, state = $2, version = version + 1, updated_at = $3 WHERE id = $4",
      [target.id, nextState, nowIso, row.id]
    );
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "assigned", body: target.id, nowIso });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id ?? null,
      kind: "it-request-assigned",
      detail: `${row.id} assigned to ${target.id}`,
      meta: { requestId: row.id, assigneeId: target.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now) };
  });
}

export async function addItComment(
  db,
  { actorId, actorRole, actorPerms, requestId, note, now = Date.now() }
) {
  const noteRes = cleanText(note, "Comment", { min: 1, max: 500, required: true });
  if (noteRes.error) return fail(noteRes.error, "note");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row || !canViewerSeeRequest(row, actorId, actorRole, actorPerms)) {
      return fail("IT request not found.", null, 404);
    }
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "comment", body: noteRes.value, nowIso });
    await tx.query("UPDATE it_requests SET version = version + 1, updated_at = $1 WHERE id = $2", [nowIso, row.id]);
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id ?? null,
      kind: "it-request-comment",
      detail: `${row.id} comment`,
      meta: { requestId: row.id },
      now,
    });

    const timeline = (await tx.query("SELECT * FROM it_request_comments WHERE request_id = $1 ORDER BY id ASC", [row.id])).rows;
    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now, { timeline }) };
  });
}

export async function prepareNewAccount(
  db,
  { actorId, actorRole, actorPerms, requestId, fields = {}, expectedVersion = undefined, now = Date.now() }
) {
  if (!isItHandler(actorRole, actorPerms) || !can(actorPerms, "it:account-prepare")) {
    return fail("Only assigned IT staff with account-prepare permission can prepare accounts.", null, 403);
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row || row.type !== "new-account") return fail("New-account request not found.", null, 404);
    if (row.assigned_to !== actorId) return fail("Only the assigned IT person can prepare this account.", null, 403);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.state !== "in-progress") return fail("Prepare the account while the request is in progress.", "state", 409);

    const role = String(fields.role ?? "").trim();
    const roleRow = (await tx.query("SELECT key FROM roles WHERE key = $1", [role])).rows[0];
    if (!roleRow) return fail("Choose a valid role.", "role");
    const requester = (await tx.query("SELECT role FROM users WHERE id = $1", [row.requester_id])).rows[0];
    if (role === "admin" && requester?.role !== "admin") {
      return fail("IT cannot prepare an Admin account unless an Admin raised the request.", "role", 403);
    }

    const email = String(fields.email ?? "").trim();
    if (!EMAIL_RE.test(email) || email.length > 120) return fail("Enter a valid work email.", "email");
    const dup = (await tx.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id <> $2", [email, row.subject_person_id])).rows[0];
    if (dup) return fail(`${email} is already used by another employee.`, "email", 409);

    const deptCode = String(fields.department ?? "").trim().toUpperCase();
    const dRow = (await tx.query("SELECT code FROM departments WHERE code = $1", [deptCode])).rows[0];
    if (!dRow) return fail("Choose a valid department.", "department");

    const managerId = fields.managerId ? String(fields.managerId).trim() : null;
    if (managerId) {
      const m = (await tx.query("SELECT id, status FROM users WHERE id = $1", [managerId])).rows[0];
      if (!m || m.status === "inactive" || m.id === row.subject_person_id) {
        return fail("Choose an active manager other than the employee.", "managerId");
      }
    }

    const startDate = String(fields.startDate ?? "").trim();
    if (dayNo(startDate) === null) return fail("Choose a valid start date.", "startDate");

    const prepared = { role, email, department: deptCode, managerId, startDate };
    const worked = [...new Set([...(row.worked_by ?? []), actorId])];
    await tx.query(
      `UPDATE it_requests
       SET prepared = $1::jsonb, prepared_by = $2, worked_by = $3::jsonb, version = version + 1, updated_at = $4
       WHERE id = $5`,
      [JSON.stringify(prepared), actorId, JSON.stringify(worked), nowIso, row.id]
    );
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "comment", body: `Prepared: ${role}, ${deptCode}`, nowIso });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id,
      kind: "it-account-prepared",
      detail: `${row.id} prepared (${role}, ${deptCode})`,
      meta: { requestId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now) };
  });
}

export async function submitItForApproval(
  db,
  { actorId, actorRole, actorPerms, requestId, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (!isItHandler(actorRole, actorPerms)) return fail("Only assigned IT staff can submit for approval.", null, 403);
  const noteRes = cleanText(note, "Note", { max: 500 });
  if (noteRes.error) return fail(noteRes.error, "note");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("IT request not found.", null, 404);
    if (row.assigned_to !== actorId) return fail("Only the assigned IT person can submit this.", null, 403);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const subject = row.subject_person_id
      ? (await tx.query("SELECT role FROM users WHERE id = $1", [row.subject_person_id])).rows[0]
      : null;
    if (!isSensitiveType(row.type, subject?.role)) {
      return fail("Non-sensitive requests do not require approval: resolve directly.");
    }
    if (row.type === "new-account" && !row.prepared) {
      return fail("Prepare the new account details before submitting for approval.", "prepared");
    }
    if (!IT_TRANSITIONS[row.state].includes("awaiting-approval")) {
      return fail(`Request cannot move from ${row.state} to awaiting-approval.`, "state", 409);
    }

    const worked = [...new Set([...(row.worked_by ?? []), actorId])];
    await tx.query(
      `UPDATE it_requests
       SET state = 'awaiting-approval', worked_by = $1::jsonb, version = version + 1, updated_at = $2
       WHERE id = $3`,
      [JSON.stringify(worked), nowIso, row.id]
    );
    await addTimelineTx(tx, {
      requestId: row.id,
      actorId,
      kind: "status",
      body: `${row.state} -> awaiting-approval${noteRes.value ? `: ${noteRes.value}` : ""}`,
      nowIso,
    });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id ?? null,
      kind: "it-request-submitted",
      detail: `${row.id} submitted for approval`,
      meta: { requestId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now) };
  });
}

export async function decideItRequest(
  db,
  { actorId, actorRole, actorPerms, requestId, decision, note = "", breakGlass = "", expectedVersion = undefined, now = Date.now() }
) {
  if (decision !== "approve" && decision !== "reject") {
    return fail('Decision must be "approve" or "reject".', "decision");
  }
  if (!isItApprover(actorRole, actorPerms)) return fail("Only an Admin with it:approve decides IT approvals.", null, 403);
  const noteRes = cleanText(note, decision === "reject" ? "Reason" : "Note", { min: decision === "reject" ? 3 : 0, max: 500, required: decision === "reject" });
  if (noteRes.error) return fail(noteRes.error, decision === "reject" ? "reason" : "note");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("IT request not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    // Idempotent decision if already decided in the same direction.
    if (
      (decision === "approve" && (row.state === "approved" || row.state === "done") && row.approved_by) ||
      (decision === "reject" && row.state === "rejected")
    ) {
      return { ok: true, idempotent: true, record: formatRequest(row, now) };
    }

    if (row.state !== "awaiting-approval") {
      return fail(`Request is ${row.state}, not awaiting approval.`, "state", 409);
    }

    const own = row.requester_id === actorId || row.subject_person_id === actorId;
    const worked = (row.worked_by ?? []).includes(actorId);
    if (worked) return fail("You cannot approve a request you worked on.", null, 403);

    let isBreakGlass = false;
    if (own) {
      const nAdmins = await activeAdminCount(tx);
      if (nAdmins !== 1) return fail("You cannot decide your own IT request.", null, 403);
      if (decision === "reject") return fail("Cannot reject own break-glass request.", null, 403);
      const bgRes = cleanText(breakGlass, "Break-glass reason", { min: BREAK_GLASS_MIN, max: 500, required: true });
      if (bgRes.error) return fail(bgRes.error, "breakGlass");
      isBreakGlass = true;
    }

    if (decision === "reject") {
      await tx.query("UPDATE it_requests SET state = 'rejected', version = version + 1, updated_at = $1 WHERE id = $2", [nowIso, row.id]);
      if (row.place_change_id) {
        await tx.query(
          "UPDATE place_change_requests SET status = 'rejected', note = $1, version = version + 1, updated_at = $2 WHERE id = $3",
          [noteRes.value, nowIso, row.place_change_id]
        );
      }
      await addTimelineTx(tx, { requestId: row.id, actorId, kind: "rejected", body: noteRes.value, nowIso });
      await addActivityTx(tx, {
        requestId: row.id,
        actorId,
        personId: row.subject_person_id ?? null,
        kind: "rejected",
        summary: `Rejected ${row.type} ${row.id}`,
        nowIso,
      });
      await writeAudit(tx, {
        actorId,
        userId: row.subject_person_id ?? null,
        kind: "it-request-rejected",
        detail: `${row.id} rejected`,
        meta: { requestId: row.id },
        now,
      });
      return { ok: true, record: formatRequest((await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0], now) };
    }

    // Approval side-effects per request type:
    let appliedNote = "";
    let nextState = "approved";
    if (row.type === "new-account") {
      if (!row.prepared) return fail("This request was never prepared.");
      const p = row.prepared;
      await tx.query(
        `UPDATE users SET role = $1, email = $2, department = $3, reporting_manager_id = $4, joining_date = $5, version = version + 1, updated_at = $6 WHERE id = $7`,
        [p.role, p.email, p.department, p.managerId ?? null, p.startDate, nowIso, row.subject_person_id]
      );
      appliedNote = `applied: ${p.role}, ${p.department}`;
    } else if (row.type === "access-request") {
      const pl = row.payload ?? {};
      if (pl.permission) {
        await tx.query(
          `INSERT INTO user_permission_overrides (user_id, permission_id, effect, granted_by, created_at)
           VALUES ($1, $2, 'grant', $3, $4)
           ON CONFLICT (user_id, permission_id) DO UPDATE SET effect = 'grant', granted_by = EXCLUDED.granted_by`,
          [row.subject_person_id, pl.permission, actorId, nowIso]
        );
        appliedNote = `granted ${pl.permission}`;
      } else if (pl.role) {
        await tx.query(
          "UPDATE users SET role = $1, version = version + 1, updated_at = $2 WHERE id = $3",
          [pl.role, nowIso, row.subject_person_id]
        );
        appliedNote = `role ${pl.role}`;
      }
      nextState = "done";
    } else if (row.type === "offboarding") {
      await tx.query("DELETE FROM user_permission_overrides WHERE user_id = $1", [row.subject_person_id]);
      appliedNote = "access overrides removed";
    }

    await tx.query(
      "UPDATE it_requests SET state = $1, approved_by = $2, version = version + 1, updated_at = $3 WHERE id = $4",
      [nextState, actorId, nowIso, row.id]
    );
    await addTimelineTx(tx, {
      requestId: row.id,
      actorId,
      kind: "approved",
      body: isBreakGlass ? `Break-glass: ${breakGlass}` : noteRes.value || appliedNote,
      nowIso,
    });
    if (nextState === "done") {
      await addTimelineTx(tx, { requestId: row.id, actorId, kind: "executed", body: appliedNote, nowIso });
    }
    await addActivityTx(tx, {
      requestId: row.id,
      actorId,
      personId: row.subject_person_id ?? null,
      kind: "approved",
      breakGlass: isBreakGlass,
      summary: `Approved ${row.type} ${row.id}${appliedNote ? ` (${appliedNote})` : ""}`,
      nowIso,
    });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id ?? null,
      kind: "it-request-approved",
      detail: `${row.id} approved${appliedNote ? ` (${appliedNote})` : ""}`,
      meta: { requestId: row.id, breakGlass: isBreakGlass },
      now,
    });

    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now) };
  });
}

export async function resumeItRequest(
  db,
  { actorId, actorRole, actorPerms, requestId, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (!isItHandler(actorRole, actorPerms)) return fail("Only IT can resume rejected requests.", null, 403);
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("IT request not found.", null, 404);
    if (row.assigned_to !== actorId) return fail("Only the assigned IT person can resume this.", null, 403);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.state !== "rejected") return fail("Only rejected requests can be resumed.", "state", 409);

    await tx.query("UPDATE it_requests SET state = 'in-progress', version = version + 1, updated_at = $1 WHERE id = $2", [nowIso, row.id]);
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "status", body: `rejected -> in-progress: ${String(note ?? "")}`, nowIso });
    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now) };
  });
}

export async function cancelItRequest(
  db,
  { actorId, actorRole, actorPerms, requestId, reason, expectedVersion = undefined, now = Date.now() }
) {
  const reasonRes = cleanText(reason, "Reason", { min: 3, max: 500, required: true });
  if (reasonRes.error) return fail(reasonRes.error, "reason");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row || !canViewerSeeRequest(row, actorId, actorRole, actorPerms)) {
      return fail("IT request not found.", null, 404);
    }
    if (row.requester_id !== actorId && !isItHandler(actorRole, actorPerms)) {
      return fail("Only the requester or IT can cancel this request.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.state === "cancelled") {
      return { ok: true, idempotent: true, record: formatRequest(row, now) };
    }
    if (!OPEN_STATES.includes(row.state)) {
      return fail("Completed requests cannot be cancelled.", "state", 409);
    }

    await tx.query(
      "UPDATE it_requests SET state = 'cancelled', closed_note = $1, version = version + 1, updated_at = $2 WHERE id = $3",
      [reasonRes.value, nowIso, row.id]
    );
    if (row.place_change_id) {
      await tx.query(
        "UPDATE place_change_requests SET status = 'cancelled', note = $1, version = version + 1, updated_at = $2 WHERE id = $3",
        [reasonRes.value, nowIso, row.place_change_id]
      );
    }
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "cancelled", body: reasonRes.value, nowIso });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id ?? null,
      kind: "it-request-cancelled",
      detail: `${row.id} cancelled`,
      meta: { requestId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now) };
  });
}

export async function resolveItRequest(
  db,
  { actorId, actorRole, actorPerms, requestId, note = "", override = null, expectedVersion = undefined, now = Date.now() }
) {
  const noteRes = cleanText(note, "Resolution", { min: 3, max: 500, required: true });
  if (noteRes.error) return fail(noteRes.error, "note");
  const cleanOverride = override ? String(override).trim() : null;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("IT request not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.state === "done") return { ok: true, idempotent: true, record: formatRequest(row, now) };

    const isAdmin = isItApprover(actorRole, actorPerms);
    if (isAdmin) {
      if (!cleanOverride || cleanOverride.length < 3) {
        return fail("Admin execution requires an override reason (3+ chars).", "override", 403);
      }
      if (row.approved_by === actorId) {
        return fail("You approved this request, so you cannot also carry it out.", null, 403);
      }
    } else if (!isItHandler(actorRole, actorPerms) || row.assigned_to !== actorId) {
      return fail("Only the assigned IT person can resolve this request.", null, 403);
    }

    const subject = row.subject_person_id
      ? (await tx.query("SELECT role FROM users WHERE id = $1", [row.subject_person_id])).rows[0]
      : null;
    const sens = isSensitiveType(row.type, subject?.role);
    if (sens && row.state !== "approved") {
      return fail("This sensitive request needs Admin approval first.", "state", 409);
    }
    if (!sens && row.state !== "in-progress") {
      return fail(`Request must be in progress (currently ${row.state}).`, "state", 409);
    }

    if (row.type === "offboarding") {
      const openItems = (
        await tx.query("SELECT item_key FROM it_request_items WHERE request_id = $1 AND status = 'open'", [row.id])
      ).rows;
      if (openItems.length > 0) {
        return fail(`Offboarding checklist items still open: ${openItems.map((i) => i.item_key).join(", ")}.`, "items");
      }
    }

    if (row.place_change_id) {
      const pc = (await tx.query("SELECT * FROM place_change_requests WHERE id = $1 FOR UPDATE", [row.place_change_id])).rows[0];
      if (pc && ["waiting-it", "armed"].includes(pc.status)) {
        const pcHist = [...(pc.history ?? []), { at: nowIso, byUserId: actorId, action: "done", note: noteRes.value }];
        await tx.query(
          "UPDATE place_change_requests SET status = 'done', note = $1, history = $2::jsonb, version = version + 1, updated_at = $3 WHERE id = $4",
          [noteRes.value, JSON.stringify(pcHist), nowIso, pc.id]
        );
      }
    }

    const worked = [...new Set([...(row.worked_by ?? []), actorId])];
    await tx.query(
      `UPDATE it_requests SET state = 'done', closed_note = $1, worked_by = $2::jsonb, version = version + 1, updated_at = $3 WHERE id = $4`,
      [noteRes.value, JSON.stringify(worked), nowIso, row.id]
    );
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "executed", body: noteRes.value, nowIso });
    await addActivityTx(tx, {
      requestId: row.id,
      actorId,
      personId: row.subject_person_id ?? null,
      kind: "executed",
      override: Boolean(cleanOverride),
      summary: `Resolved ${row.id}: ${noteRes.value}${cleanOverride ? " (admin override)" : ""}`.slice(0, 200),
      nowIso,
    });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id ?? null,
      kind: cleanOverride ? "it-override" : "it-request-executed",
      detail: `${row.id}: ${noteRes.value}`,
      meta: { requestId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM it_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatRequest(updated, now) };
  });
}

// ---------- Offboarding item-by-item ----------

export async function tickOffboardingItem(
  db,
  { actorId, actorRole, actorPerms, requestId, itemKey, override = null, expectedVersion = undefined, now = Date.now() }
) {
  if (!CHECKLIST_KEYS.includes(itemKey)) return fail("Unknown checklist item.", "itemKey");
  const cleanOverride = override ? String(override).trim() : null;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row || row.type !== "offboarding") return fail("Offboarding request not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const isAdmin = isItApprover(actorRole, actorPerms);
    if (isAdmin) {
      if (!cleanOverride || cleanOverride.length < 3) return fail("Admin override requires a reason.", "override", 403);
    } else if (!isItHandler(actorRole, actorPerms) || !can(actorPerms, "it:offboard") || row.assigned_to !== actorId) {
      return fail("Only assigned IT staff with it:offboard can close checklist items.", null, 403);
    }

    const item = (
      await tx.query("SELECT * FROM it_request_items WHERE request_id = $1 AND item_key = $2 FOR UPDATE", [row.id, itemKey])
    ).rows[0];
    if (!item) return fail("Checklist item missing.", null, 404);
    if (item.status !== "open") {
      return { ok: true, idempotent: true, record: formatItem(item) };
    }

    if (itemKey === "disable-signin") {
      if (row.state !== "approved") {
        return fail("Disabling sign-in requires Admin approval on the offboarding request first.", "state", 409);
      }
      await tx.query("UPDATE credentials SET status = 'disabled', updated_at = $1 WHERE user_id = $2", [nowIso, row.subject_person_id]);
      await tx.query("DELETE FROM sessions WHERE user_id = $1", [row.subject_person_id]);
    } else {
      if (!["in-progress", "approved"].includes(row.state)) {
        return fail("Offboarding must be in progress or approved.", "state", 409);
      }
      const holdings = await loadOffboardingHoldings(tx, row.subject_person_id);
      if (itemKey === "return-assets" && (holdings.assets.length > 0 || holdings.stock.length > 0)) {
        return fail("Unreturned assets or stock remain: take them back first or ask an Admin to waive.", "itemKey", 409);
      }
      if (itemKey === "revoke-licences" && holdings.licences.length > 0) {
        return fail("Active licence seats remain: revoke them first.", "itemKey", 409);
      }
      if (itemKey === "remove-overrides") {
        const ov = (await tx.query("SELECT 1 FROM user_permission_overrides WHERE user_id = $1 LIMIT 1", [row.subject_person_id])).rows[0];
        if (ov) return fail("Access overrides remain: Admin approval removes them.", "itemKey", 409);
      }
      if (itemKey === "clear-devices") {
        await tx.query("DELETE FROM user_devices WHERE user_id = $1", [row.subject_person_id]);
      }
    }

    await tx.query(
      "UPDATE it_request_items SET status = 'done', done_by = $1, done_at = $2, version = version + 1 WHERE id = $3",
      [actorId, nowIso, item.id]
    );
    const worked = [...new Set([...(row.worked_by ?? []), actorId])];
    await tx.query(
      "UPDATE it_requests SET worked_by = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3",
      [JSON.stringify(worked), nowIso, row.id]
    );
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "comment", body: `Checklist done: ${itemKey}`, nowIso });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id,
      kind: "it-checklist-ticked",
      detail: `${row.id}: ${itemKey}`,
      meta: { requestId: row.id, itemKey },
      now,
    });

    const updatedItem = (await tx.query("SELECT * FROM it_request_items WHERE id = $1", [item.id])).rows[0];
    return { ok: true, record: formatItem(updatedItem) };
  });
}

export async function waiveOffboardingItem(
  db,
  { actorId, actorRole, actorPerms, requestId, itemKey, reason, expectedVersion = undefined, now = Date.now() }
) {
  if (!isItApprover(actorRole, actorPerms)) return fail("Only an Admin can waive checklist items.", null, 403);
  if (itemKey !== "return-assets") return fail("Only return-assets can be waived.", "itemKey");
  const reasonRes = cleanText(reason, "Reason", { min: 3, max: 500, required: true });
  if (reasonRes.error) return fail(reasonRes.error, "reason");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM it_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row || row.type !== "offboarding") return fail("Offboarding request not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const item = (
      await tx.query("SELECT * FROM it_request_items WHERE request_id = $1 AND item_key = $2 FOR UPDATE", [row.id, itemKey])
    ).rows[0];
    if (item.status !== "open") return { ok: true, idempotent: true, record: formatItem(item) };

    await tx.query(
      "UPDATE it_request_items SET status = 'waived', done_by = $1, done_at = $2, waive_reason = $3, version = version + 1 WHERE id = $4",
      [actorId, nowIso, reasonRes.value, item.id]
    );
    await tx.query("UPDATE it_requests SET version = version + 1, updated_at = $1 WHERE id = $2", [nowIso, row.id]);
    await addTimelineTx(tx, { requestId: row.id, actorId, kind: "comment", body: `Checklist waived (${itemKey}): ${reasonRes.value}`, nowIso });
    await addActivityTx(tx, {
      requestId: row.id,
      actorId,
      personId: row.subject_person_id,
      kind: "override",
      override: true,
      summary: `Waived ${itemKey} for ${row.subject_person_id}`,
      nowIso,
    });
    await writeAudit(tx, {
      actorId,
      userId: row.subject_person_id,
      kind: "it-override",
      detail: `${row.id}: waived ${itemKey}`,
      meta: { requestId: row.id, itemKey },
      now,
    });

    const updatedItem = (await tx.query("SELECT * FROM it_request_items WHERE id = $1", [item.id])).rows[0];
    return { ok: true, record: formatItem(updatedItem) };
  });
}

// ---------- Unlock requests ----------

export const PUBLIC_UNLOCK_MESSAGE = "If this account is locked, IT has been told.";

// Public unlock endpoint: email only, uniform DB lookup timing shape, always returns 202 with identical body, audits only on real creation.
export async function requestPublicUnlock(db, { email = "", reason = "", now = Date.now() }) {
  const cleanEmail = String(email ?? "").trim().toLowerCase();
  const cleanReasonRes = cleanText(reason, "Reason", { max: 300 });
  const reasonVal = cleanReasonRes.error ? "" : cleanReasonRes.value;
  const nowIso = new Date(now).toISOString();

  await db.transaction(async (tx) => {
    const user = (
      await tx.query("SELECT id, name, email, status FROM users WHERE LOWER(email) = LOWER($1)", [cleanEmail])
    ).rows[0] ?? null;

    const lookupId = user?.id ?? "__none__";
    const cred = (
      await tx.query("SELECT status, failed_count, locked_until FROM credentials WHERE user_id = $1 FOR UPDATE", [lookupId])
    ).rows[0] ?? null;

    const existingOpen = (
      await tx.query("SELECT id FROM unlock_requests WHERE user_id = $1 AND status = 'open' LIMIT 1", [lookupId])
    ).rows[0] ?? null;

    const isLocked = Boolean(
      cleanEmail &&
        user &&
        user.status !== "inactive" &&
        cred &&
        cred.locked_until &&
        new Date(cred.locked_until).getTime() > now
    );

    if (!isLocked || existingOpen) return;

    const seq = (await tx.query("SELECT nextval('unlock_requests_seq') AS n")).rows[0].n;
    const id = `UL-${seq}`;
    const lockedUntilIso = isoOf(cred.locked_until);

    try {
      await tx.query("SAVEPOINT public_unlock_sp");
      await tx.query(
        `INSERT INTO unlock_requests
           (id, user_id, locked_at, locked_until, attempts, reason, status, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'open', 1, $3, $3)`,
        [id, user.id, nowIso, lockedUntilIso, Math.max(1, Number(cred.failed_count || 5)), reasonVal]
      );
      await tx.query("RELEASE SAVEPOINT public_unlock_sp");
      await writeAudit(tx, {
        actorId: user.id,
        userId: user.id,
        kind: "unlock-request-opened",
        detail: `${id}: unlock requested for ${user.id}`,
        meta: { unlockRequestId: id },
        now,
      });
    } catch (err) {
      await tx.query("ROLLBACK TO SAVEPOINT public_unlock_sp");
      if (!(err?.code === "23505" && String(err?.constraint ?? err?.message ?? "").includes("idx_unlock_one_open_per_user"))) {
        throw err;
      }
    }
  });

  return { ok: true, httpStatus: 202, message: PUBLIC_UNLOCK_MESSAGE };
}

export async function requestUnlock(db, { userId = null, email = null, reason = "", now = Date.now() }) {
  const cleanReason = cleanText(reason, "Reason", { max: 300 });
  if (cleanReason.error) return fail(cleanReason.error, "reason");
  const nowIso = new Date(now).toISOString();

  try {
    return await db.transaction(async (tx) => {
      const user = userId
        ? (await tx.query("SELECT id, name, email, status FROM users WHERE id = $1", [userId])).rows[0]
        : email
          ? (await tx.query("SELECT id, name, email, status FROM users WHERE LOWER(email) = LOWER($1)", [String(email).trim()])).rows[0]
          : null;
      if (!user || user.status === "inactive") {
        return fail("Account is not eligible for unlock request.", null, 404);
      }

      const cred = (
        await tx.query("SELECT status, failed_count, locked_until FROM credentials WHERE user_id = $1 FOR UPDATE", [user.id])
      ).rows[0];
      if (!cred || !cred.locked_until || new Date(cred.locked_until).getTime() <= now) {
        return fail("This account is not currently locked.", null, 400);
      }

      const seq = (await tx.query("SELECT nextval('unlock_requests_seq') AS n")).rows[0].n;
      const id = `UL-${seq}`;
      const lockedUntilIso = isoOf(cred.locked_until);

      await tx.query(
        `INSERT INTO unlock_requests
           (id, user_id, locked_at, locked_until, attempts, reason, status, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'open', 1, $3, $3)`,
        [id, user.id, nowIso, lockedUntilIso, Math.max(1, Number(cred.failed_count || 5)), cleanReason.value]
      );
      await writeAudit(tx, {
        actorId: user.id,
        userId: user.id,
        kind: "unlock-request-opened",
        detail: `${id}: unlock requested for ${user.id}`,
        meta: { unlockRequestId: id },
        now,
      });

      const saved = (await tx.query("SELECT * FROM unlock_requests WHERE id = $1", [id])).rows[0];
      return { ok: true, record: formatUnlock(saved, now) };
    });
  } catch (err) {
    if (err?.code === "23505" && String(err?.constraint ?? err?.message ?? "").includes("idx_unlock_one_open_per_user")) {
      return fail("An unlock request is already open for this account.", null, 409);
    }
    throw err;
  }
}

export async function listUnlockRequests(db, { viewerId, viewerPerms, status = null, now = Date.now() }) {
  const canDecide = can(viewerPerms, "it:approve") || can(viewerPerms, "accounts:unlock") || can(viewerPerms, "users:edit");
  if (!canDecide) return fail("Not allowed.", null, 403);
  const params = [];
  const where = status ? ((params.push(status), "WHERE status = $1")) : "";
  const rows = (await db.query(`SELECT * FROM unlock_requests ${where} ORDER BY created_at DESC, id DESC`, params)).rows;
  return {
    ok: true,
    record: {
      requests: rows.filter((r) => r.user_id !== viewerId).map((r) => formatUnlock(r, now)),
    },
  };
}

export async function decideUnlockRequest(
  db,
  { actorId, actorRole, actorPerms, unlockId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  const approve = decision === "approve" || decision === "unlock";
  const dismiss = decision === "reject" || decision === "dismiss";
  if (!approve && !dismiss) return fail('Decision must be "approve" or "dismiss".', "decision");

  const canDecide = can(actorPerms, "it:approve") || can(actorPerms, "accounts:unlock") || can(actorPerms, "users:edit");
  if (!canDecide || actorRole === "it") return fail("You don't have permission to decide unlock requests.", null, 403);
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM unlock_requests WHERE id = $1 FOR UPDATE", [unlockId])).rows[0];
    if (!row) return fail("Unlock request not found.", null, 404);
    if (row.user_id === actorId) return fail("You cannot decide your own unlock request.", null, 403);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    if ((approve && row.status === "unlocked") || (dismiss && row.status === "dismissed")) {
      return { ok: true, idempotent: true, record: formatUnlock(row, now) };
    }
    if (row.status !== "open") {
      return fail(`This request was already ${row.status}.`, "status", 409);
    }

    if (approve) {
      await tx.query(
        "UPDATE credentials SET locked_until = NULL, failed_count = 0, updated_at = $1 WHERE user_id = $2",
        [nowIso, row.user_id]
      );
      await tx.query(
        "UPDATE unlock_requests SET status = 'unlocked', decided_by = $1, decided_at = $2, version = version + 1, updated_at = $2 WHERE id = $3",
        [actorId, nowIso, row.id]
      );
      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "account-unlocked",
        detail: `Unlocked ${row.user_id} via ${row.id}.`,
        meta: { unlockRequestId: row.id, note: String(note ?? "").trim() },
        now,
      });
    } else {
      await tx.query(
        "UPDATE unlock_requests SET status = 'dismissed', decided_by = $1, decided_at = $2, version = version + 1, updated_at = $2 WHERE id = $3",
        [actorId, nowIso, row.id]
      );
      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "unlock-request-dismissed",
        detail: `${row.id} dismissed.`,
        meta: { unlockRequestId: row.id, note: String(note ?? "").trim() },
        now,
      });
    }

    const updated = (await tx.query("SELECT * FROM unlock_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatUnlock(updated, now) };
  });
}