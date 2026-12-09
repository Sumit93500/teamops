import { writeAudit } from "./audit.js";
import { officeNow } from "./geo.js";

export const MAX_DEPTH = 10;
export const APPROVAL_KINDS = Object.freeze([
  "leave",
  "attendance",
  "expenses",
  "visits",
  "shifts",
  "places",
  "travel",
  "advance",
]);

function fail(error, field = null, httpStatus = 400) {
  return { ok: false, error, field, httpStatus };
}

/**
 * Default people-manager value when no explicit flag is stored:
 * true iff at least one active/on-leave user has reporting_manager_id = userId.
 */
export async function hasActiveReports(dbOrTx, userId) {
  if (!userId) return false;
  const { rows } = await dbOrTx.query(
    `SELECT 1 FROM users
     WHERE reporting_manager_id = $1 AND id <> $1 AND status <> 'inactive'
     LIMIT 1`,
    [userId]
  );
  return rows.length > 0;
}

export async function storedManagerFlag(dbOrTx, userId) {
  if (!userId) return null;
  const { rows: [row] } = await dbOrTx.query(
    `SELECT user_id, value, set_by, set_at, version
     FROM manager_flags
     WHERE user_id = $1`,
    [userId]
  );
  return row ?? null;
}

export async function isPeopleManager(dbOrTx, userId) {
  if (!userId) return false;
  const flag = await storedManagerFlag(dbOrTx, userId);
  if (flag !== null) return Boolean(flag.value);
  return hasActiveReports(dbOrTx, userId);
}

export async function getPeopleManagerFlag(dbOrTx, targetUserId) {
  const { rows: [user] } = await dbOrTx.query(
    `SELECT id, name, status FROM users WHERE id = $1`,
    [targetUserId]
  );
  if (!user) return fail(`No employee with id ${targetUserId}.`, "userId", 404);
  const flag = await storedManagerFlag(dbOrTx, targetUserId);
  const defaultValue = await hasActiveReports(dbOrTx, targetUserId);
  const value = flag !== null ? Boolean(flag.value) : defaultValue;
  return {
    ok: true,
    record: {
      userId: user.id,
      value,
      stored: flag !== null,
      defaultValue,
      setBy: flag?.set_by ?? null,
      setAt: flag?.set_at ? new Date(flag.set_at).toISOString() : null,
      version: flag ? Number(flag.version) : 0,
    },
  };
}

/**
 * HR or Admin (users:edit) explicitly toggles a user's people-manager flag.
 * Never allowed by the person themselves; guarded by optimistic version lock (409).
 */
export async function setPeopleManager(
  db,
  { actorId, targetUserId, value, expectedVersion, now = Date.now() }
) {
  if (actorId === targetUserId) {
    return fail("You can't change your own people-manager setting.", null, 403);
  }
  if (typeof value !== "boolean") {
    return fail("Choose on or off.", "value", 400);
  }
  if (expectedVersion === undefined || expectedVersion === null || expectedVersion === "") {
    return fail("Version is required.", "version", 400);
  }
  const expVer = Number(expectedVersion);
  if (!Number.isInteger(expVer) || expVer < 0) {
    return fail("Version must be a non-negative integer.", "version", 400);
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const { rows: [target] } = await tx.query(
      `SELECT id, name, status FROM users WHERE id = $1 FOR UPDATE`,
      [targetUserId]
    );
    if (!target) return fail(`No employee with id ${targetUserId}.`, "userId", 404);

    const { rows: [existing] } = await tx.query(
      `SELECT user_id, value, set_by, set_at, version
       FROM manager_flags
       WHERE user_id = $1
       FOR UPDATE`,
      [targetUserId]
    );
    const currentVersion = existing ? Number(existing.version) : 0;
    if (expVer !== currentVersion) {
      return fail(
        "People-manager setting was modified by someone else. Refresh and try again.",
        "version",
        409
      );
    }

    const nextVersion = currentVersion + 1;
    await tx.query(
      `INSERT INTO manager_flags (user_id, value, set_by, set_at, version)
       VALUES ($1, $2, $3, $4::timestamptz, $5)
       ON CONFLICT (user_id) DO UPDATE
       SET value = EXCLUDED.value,
           set_by = EXCLUDED.set_by,
           set_at = EXCLUDED.set_at,
           version = EXCLUDED.version`,
      [targetUserId, value, actorId, nowIso, nextVersion]
    );

    await writeAudit(tx, {
      actorId,
      userId: targetUserId,
      kind: "people-manager-set",
      detail: `${target.name}: people manager ${value ? "on" : "off"}`,
      meta: { userId: targetUserId, value, version: nextVersion },
      now,
    });

    const defaultValue = await hasActiveReports(tx, targetUserId);
    return {
      ok: true,
      record: {
        userId: targetUserId,
        value,
        stored: true,
        defaultValue,
        setBy: actorId,
        setAt: nowIso,
        version: nextVersion,
      },
    };
  });
}

/**
 * Matches assets/js/data/approvers.js awayCheck(day):
 * status 'on-leave', OR an approved non-WFH leave covering `day`.
 */
export async function isAwayOnDay(dbOrTx, userRowOrId, day) {
  const user =
    typeof userRowOrId === "string"
      ? (await dbOrTx.query(`SELECT id, status FROM users WHERE id = $1`, [userRowOrId])).rows[0]
      : userRowOrId;
  if (!user) return false;
  if (user.status === "on-leave") return true;

  const { rows } = await dbOrTx.query(
    `SELECT 1 FROM leave_requests
     WHERE user_id = $1
       AND status = 'approved'
       AND leave_type <> 'wfh'
       AND from_date <= $2
       AND to_date >= $2
     LIMIT 1`,
    [user.id, day]
  );
  return rows.length > 0;
}

/**
 * Resolve who decides the manager stage for `requesterId` (read-time, never stored).
 * Walks reporting_manager_id up to 10 hops, cycle-safe, skipping unflagged/inactive/requester/away.
 * Nobody left -> { approverId: null, via: 'hr', chain }.
 */
export async function approverFor(dbOrTx, requesterId, kind = "leave", day = officeNow().date) {
  const chain = [];
  if (!requesterId) {
    return { approverId: null, via: "hr", chain };
  }

  const { rows: [requester] } = await dbOrTx.query(
    `SELECT id, reporting_manager_id FROM users WHERE id = $1`,
    [requesterId]
  );
  if (!requester || !requester.reporting_manager_id) {
    return { approverId: null, via: "hr", chain };
  }

  const seen = new Set();
  let currentId = requester.reporting_manager_id;
  let via = "manager";
  let steps = 0;

  while (currentId && steps < MAX_DEPTH && !seen.has(currentId)) {
    seen.add(currentId);
    steps += 1;

    const { rows: [candidate] } = await dbOrTx.query(
      `SELECT id, status, reporting_manager_id FROM users WHERE id = $1`,
      [currentId]
    );

    if (!candidate || candidate.status === "inactive") {
      chain.push({ id: currentId, step: "inactive" });
    } else if (candidate.id === requesterId) {
      chain.push({ id: currentId, step: "requester" });
    } else if (!(await isPeopleManager(dbOrTx, candidate.id))) {
      chain.push({ id: currentId, step: "not-flagged" });
    } else if (await isAwayOnDay(dbOrTx, candidate, day)) {
      chain.push({ id: currentId, step: "away" });
    } else {
      chain.push({ id: currentId, step: "approver" });
      return { approverId: candidate.id, via, chain };
    }

    currentId = candidate?.reporting_manager_id ?? null;
    via = "skip-level";
  }

  return { approverId: null, via: "hr", chain };
}