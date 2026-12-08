import { writeAudit } from "./audit.js";
import { dayNo, isoOfDay, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const ANNOUNCEMENT_LIMITS = Object.freeze({ title: 120, body: 2000, maxExpiryDays: 366 });
export const AUDIENCE_TYPES = ["all", "department", "role"];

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

function cleanText(value, min, max, label) {
  const s = String(value ?? "").trim().replace(/[ \t]+/g, " ");
  if (s.length < min) return { error: `${label} needs at least ${min} characters.` };
  if (s.length > max) return { error: `${label} can be at most ${max} characters.` };
  if (/[<>]/.test(s)) return { error: `${label} can't contain < or >.` };
  return { value: s };
}

function addDaysIso(iso, days) {
  return isoOfDay(dayNo(iso) + days);
}

function computeState(row, today) {
  if (row.status === "ended" || row.ended_at) return "ended";
  if (row.status === "draft") return "draft";
  if (row.expires_on && row.expires_on < today) return "expired";
  return "live";
}

function matchesAudience(row, user) {
  if (row.audience_type === "all") return true;
  if (row.audience_type === "department") return row.audience_value === user.department;
  if (row.audience_type === "role") return row.audience_value === user.role;
  return false;
}

function formatAnnouncement(row, today, readAt = null) {
  const state = computeState(row, today);
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    audienceType: row.audience_type,
    audienceValue: row.audience_value ?? null,
    pinned: Boolean(row.pinned),
    status: row.status,
    state,
    live: state === "live",
    expiresOn: row.expires_on ?? null,
    postedBy: row.posted_by,
    postedAt: row.posted_at ? (row.posted_at instanceof Date ? row.posted_at.toISOString() : String(row.posted_at)) : null,
    editedBy: row.edited_by ?? null,
    editedAt: row.edited_at ? (row.edited_at instanceof Date ? row.edited_at.toISOString() : String(row.edited_at)) : null,
    endedBy: row.ended_by ?? null,
    endedAt: row.ended_at ? (row.ended_at instanceof Date ? row.ended_at.toISOString() : String(row.ended_at)) : null,
    read: Boolean(readAt),
    readAt: readAt ? (readAt instanceof Date ? readAt.toISOString() : String(readAt)) : null,
    version: Number(row.version),
  };
}

async function resolveAudience(tx, input = {}) {
  let type = input.audienceType;
  let val = input.audienceValue;

  if (type === undefined && "audience" in input) {
    const a = String(input.audience ?? "all").trim();
    if (!a || a === "all" || a === "everyone") {
      type = "all";
      val = null;
    } else if (a.startsWith("role:")) {
      type = "role";
      val = a.slice(5).trim();
    } else {
      type = "department";
      val = a;
    }
  }

  const rawType = String(type ?? "all").trim().toLowerCase();
  const cleanType = rawType === "everyone" ? "all" : rawType;
  if (!AUDIENCE_TYPES.includes(cleanType)) {
    return { error: "Audience type must be all, department, or role." };
  }
  if (cleanType === "all") return { audienceType: "all", audienceValue: null };

  const cleanVal = String(val ?? "").trim();
  if (!cleanVal) return { error: `Choose a ${cleanType} for this audience.` };

  if (cleanType === "department") {
    const dept = (await tx.query("SELECT code FROM departments WHERE code = $1", [cleanVal.toUpperCase()])).rows[0];
    if (!dept) return { error: `Unknown department "${cleanVal}".` };
    return { audienceType: "department", audienceValue: dept.code };
  }

  const role = (await tx.query("SELECT key FROM roles WHERE key = $1", [cleanVal.toLowerCase()])).rows[0];
  if (!role) return { error: `Unknown role "${cleanVal}".` };
  return { audienceType: "role", audienceValue: role.key };
}

function parseExpiresOn(raw, today) {
  if (raw === undefined || raw === null || raw === "") return { value: null };
  const s = String(raw).trim();
  if (dayNo(s) === null) return { error: "Pick a valid expiry date." };
  if (s < today) return { error: "Expiry date cannot be in the past." };
  if (s > addDaysIso(today, ANNOUNCEMENT_LIMITS.maxExpiryDays)) {
    return { error: "Expiry date can be at most one year away." };
  }
  return { value: s };
}

// ---------- reads ----------

export async function listAnnouncements(
  db,
  { viewerUser, viewerPerms, includeAll = false, now = Date.now() }
) {
  const today = officeNow(now).date;
  const isCreator = can(viewerPerms, "announcements:create");
  const rows = (
    await db.query(
      `SELECT a.*, r.read_at
       FROM announcements a
       LEFT JOIN announcement_reads r ON r.announcement_id = a.id AND r.user_id = $1
       ORDER BY a.pinned DESC, a.posted_at DESC NULLS LAST, a.created_at DESC, a.id DESC`,
      [viewerUser.id]
    )
  ).rows;

  const list = [];
  for (const row of rows) {
    const state = computeState(row, today);
    if (includeAll && isCreator) {
      list.push(formatAnnouncement(row, today, row.read_at ?? null));
    } else if (state === "live" && matchesAudience(row, viewerUser)) {
      list.push(formatAnnouncement(row, today, row.read_at ?? null));
    }
  }
  return { ok: true, record: { announcements: list } };
}

export async function getAnnouncement(db, { viewerUser, viewerPerms, announcementId, now = Date.now() }) {
  const today = officeNow(now).date;
  const row = (
    await db.query(
      `SELECT a.*, r.read_at
       FROM announcements a
       LEFT JOIN announcement_reads r ON r.announcement_id = a.id AND r.user_id = $2
       WHERE a.id = $1`,
      [announcementId, viewerUser.id]
    )
  ).rows[0];
  if (!row) return fail("Announcement not found.", null, 404);

  const state = computeState(row, today);
  const canRead = can(viewerPerms, "announcements:create") || (state === "live" && matchesAudience(row, viewerUser));
  if (!canRead) return fail("Announcement not found.", null, 404);
  return { ok: true, record: formatAnnouncement(row, today, row.read_at ?? null) };
}

// ---------- writes ----------

export async function createAnnouncement(db, { actorId, fields = {}, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  const titleRes = cleanText(fields.title, 3, ANNOUNCEMENT_LIMITS.title, "The title");
  if (titleRes.error) return fail(titleRes.error, "title");
  const bodyRes = cleanText(fields.body, 3, ANNOUNCEMENT_LIMITS.body, "The message");
  if (bodyRes.error) return fail(bodyRes.error, "body");
  const expRes = parseExpiresOn(fields.expiresOn, today);
  if (expRes.error) return fail(expRes.error, "expiresOn");

  const status = fields.publish === false || fields.status === "draft" ? "draft" : "published";
  const pinned = Boolean(fields.pinned);

  return db.transaction(async (tx) => {
    const aud = await resolveAudience(tx, fields);
    if (aud.error) return fail(aud.error, "audience");

    const seq = (await tx.query("SELECT nextval('announcements_seq') AS n")).rows[0].n;
    const id = `AN-${seq}`;
    const postedAt = status === "published" ? nowIso : null;

    await tx.query(
      `INSERT INTO announcements
         (id, title, body, audience_type, audience_value, pinned, status, expires_on, posted_by, posted_at, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, $11, $11)`,
      [
        id,
        titleRes.value,
        bodyRes.value,
        aud.audienceType,
        aud.audienceValue,
        pinned,
        status,
        expRes.value,
        actorId,
        postedAt,
        nowIso,
      ]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: status === "published" ? "announcement-posted" : "announcement-drafted",
      detail: `${id} (${aud.audienceType}${aud.audienceValue ? `:${aud.audienceValue}` : ""})`,
      meta: { announcementId: id, audienceType: aud.audienceType, audienceValue: aud.audienceValue, status },
      now,
    });

    const saved = (await tx.query("SELECT * FROM announcements WHERE id = $1", [id])).rows[0];
    return { ok: true, record: formatAnnouncement(saved, today) };
  });
}

export async function updateAnnouncement(
  db,
  { actorId, announcementId, changes = {}, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM announcements WHERE id = $1 FOR UPDATE", [announcementId])).rows[0];
    if (!row) return fail("Announcement not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status === "ended" || row.ended_at) {
      return fail("This announcement was taken down: post a new one instead.", "status", 409);
    }

    let nextTitle = row.title;
    if ("title" in changes) {
      const r = cleanText(changes.title, 3, ANNOUNCEMENT_LIMITS.title, "The title");
      if (r.error) return fail(r.error, "title");
      nextTitle = r.value;
    }
    let nextBody = row.body;
    if ("body" in changes) {
      const r = cleanText(changes.body, 3, ANNOUNCEMENT_LIMITS.body, "The message");
      if (r.error) return fail(r.error, "body");
      nextBody = r.value;
    }

    let audType = row.audience_type;
    let audVal = row.audience_value;
    if ("audienceType" in changes || "audienceValue" in changes || "audience" in changes) {
      const aud = await resolveAudience(tx, changes);
      if (aud.error) return fail(aud.error, "audience");
      audType = aud.audienceType;
      audVal = aud.audienceValue;
    }

    const nextPinned = "pinned" in changes ? Boolean(changes.pinned) : row.pinned;
    let nextExp = row.expires_on;
    if ("expiresOn" in changes) {
      const er = parseExpiresOn(changes.expiresOn, today);
      if (er.error) return fail(er.error, "expiresOn");
      nextExp = er.value;
    }

    await tx.query(
      `UPDATE announcements
       SET title = $1, body = $2, audience_type = $3, audience_value = $4, pinned = $5, expires_on = $6,
           edited_by = $7, edited_at = $8, version = version + 1, updated_at = $8
       WHERE id = $9`,
      [nextTitle, nextBody, audType, audVal, nextPinned, nextExp, actorId, nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "announcement-changed",
      detail: `${row.id} updated`,
      meta: { announcementId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM announcements WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatAnnouncement(updated, today) };
  });
}

export async function publishAnnouncement(
  db,
  { actorId, announcementId, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM announcements WHERE id = $1 FOR UPDATE", [announcementId])).rows[0];
    if (!row) return fail("Announcement not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status === "ended") return fail("Ended announcements cannot be republished.", "status", 409);
    if (row.status === "published") {
      return { ok: true, idempotent: true, record: formatAnnouncement(row, today) };
    }

    await tx.query(
      "UPDATE announcements SET status = 'published', posted_at = $1, version = version + 1, updated_at = $1 WHERE id = $2",
      [nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "announcement-posted",
      detail: `${row.id} published`,
      meta: { announcementId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM announcements WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatAnnouncement(updated, today) };
  });
}

export async function endAnnouncement(
  db,
  { actorId, announcementId, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM announcements WHERE id = $1 FOR UPDATE", [announcementId])).rows[0];
    if (!row) return fail("Announcement not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status === "ended") {
      return { ok: true, idempotent: true, record: formatAnnouncement(row, today) };
    }

    await tx.query(
      `UPDATE announcements
       SET status = 'ended', pinned = FALSE, ended_by = $1, ended_at = $2, version = version + 1, updated_at = $2
       WHERE id = $3`,
      [actorId, nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "announcement-ended",
      detail: `${row.id} ended`,
      meta: { announcementId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM announcements WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatAnnouncement(updated, today) };
  });
}

export async function markAnnouncementRead(
  db,
  { viewerUser, announcementId, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM announcements WHERE id = $1", [announcementId])).rows[0];
    if (!row) return fail("Announcement not found.", null, 404);
    if (computeState(row, today) !== "live" || !matchesAudience(row, viewerUser)) {
      return fail("Announcement not found.", null, 404);
    }

    const ins = (
      await tx.query(
        `INSERT INTO announcement_reads (announcement_id, user_id, read_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (announcement_id, user_id) DO NOTHING
         RETURNING read_at`,
        [row.id, viewerUser.id, nowIso]
      )
    ).rows[0];

    const receipt = ins
      ?? (
        await tx.query(
          "SELECT read_at FROM announcement_reads WHERE announcement_id = $1 AND user_id = $2",
          [row.id, viewerUser.id]
        )
      ).rows[0];

    return {
      ok: true,
      idempotent: !ins,
      record: {
        announcementId: row.id,
        userId: viewerUser.id,
        read: true,
        readAt: receipt.read_at instanceof Date ? receipt.read_at.toISOString() : String(receipt.read_at),
      },
    };
  });
}