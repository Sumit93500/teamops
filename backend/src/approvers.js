import { writeAudit } from "./audit.js";
import { dayNo, isoOfDay, officeNow } from "./geo.js";
import { isWeekend } from "./leave.js";
import { can } from "./rbac.js";

export const MAX_DEPTH = 10;
export const ESCALATION_FROM = "2026-12-08";
export const SLA_MIN = 1;
export const SLA_MAX = 20;
export const DELEGATION_DAYS_DEFAULT = 60;
export const DELEGATION_DAYS_MIN = 1;
export const DELEGATION_DAYS_MAX = 90;
export const NOTE_MIN = 3;
export const NOTE_MAX = 200;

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

export const SLA_DEFAULTS = Object.freeze({
  leave: 2,
  attendance: 2,
  expenses: 3,
  visits: 1,
  shifts: 2,
  places: 2,
  travel: 2,
  advance: 1,
});

export const FALLBACK_ROLES = Object.freeze(["hr", "admin"]);

function fail(error, field = null, httpStatus = 400) {
  return { ok: false, error, field, httpStatus };
}

const cleanText = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const coversKind = (kinds, kind) => kinds === "all" || (Array.isArray(kinds) && kinds.includes(kind));

function formatDelegationRow(row, today) {
  if (!row) return null;
  const endedAt = row.ended_at ? new Date(row.ended_at).toISOString() : null;
  let state = "live";
  if (endedAt || row.to_date < today) state = "ended";
  else if (row.from_date > today) state = "upcoming";

  return {
    id: row.id,
    fromId: row.from_id,
    toId: row.to_id,
    from: row.from_date,
    to: row.to_date,
    kinds: row.kinds === "all" || Array.isArray(row.kinds) ? row.kinds : "all",
    note: row.note ?? "",
    setBy: row.set_by,
    setAt: row.set_at ? new Date(row.set_at).toISOString() : null,
    endedAt,
    endedBy: row.ended_by ?? null,
    state,
    version: Number(row.version),
  };
}

// ---------- people-manager flags ----------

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

// ---------- approval settings ----------

function normalizeSla(raw) {
  const out = { ...SLA_DEFAULTS };
  if (raw && typeof raw === "object") {
    for (const k of APPROVAL_KINDS) {
      if (Number.isInteger(raw[k]) && raw[k] >= SLA_MIN && raw[k] <= SLA_MAX) {
        out[k] = raw[k];
      }
    }
  }
  return out;
}

export async function getApprovalSettings(dbOrTx) {
  const { rows: [row] } = await dbOrTx.query(`SELECT * FROM approval_settings WHERE id = 1`);
  return {
    sla: normalizeSla(row?.sla),
    maxDelegationDays:
      Number.isInteger(row?.max_delegation_days) &&
      row.max_delegation_days >= DELEGATION_DAYS_MIN &&
      row.max_delegation_days <= DELEGATION_DAYS_MAX
        ? row.max_delegation_days
        : DELEGATION_DAYS_DEFAULT,
    fallbackRole: FALLBACK_ROLES.includes(row?.fallback_role) ? row.fallback_role : "hr",
    version: row ? Number(row.version) : 1,
    updatedBy: row?.updated_by ?? null,
    updatedAt: row?.updated_at ? new Date(row.updated_at).toISOString() : null,
  };
}

export async function updateApprovalSettings(
  db,
  { actorId, sla = undefined, maxDelegationDays = undefined, fallbackRole = undefined, expectedVersion = undefined, now = Date.now() }
) {
  if (expectedVersion === undefined || expectedVersion === null || expectedVersion === "") {
    return fail("Version is required.", "version", 400);
  }
  const expVer = Number(expectedVersion);
  if (!Number.isInteger(expVer) || expVer < 1) {
    return fail("Version must be a positive integer.", "version", 400);
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const curRow = (await tx.query(`SELECT * FROM approval_settings WHERE id = 1 FOR UPDATE`)).rows[0];
    if (Number(curRow.version) !== expVer) {
      return fail("Approval settings were modified by someone else. Refresh and try again.", "version", 409);
    }

    const nextSla = normalizeSla(curRow.sla);
    if (sla !== undefined) {
      if (!sla || typeof sla !== "object" || Array.isArray(sla)) {
        return fail("Invalid SLA object.", "sla", 400);
      }
      for (const k of APPROVAL_KINDS) {
        if (sla[k] === undefined) continue;
        const n = Number(sla[k]);
        if (!Number.isInteger(n) || n < SLA_MIN || n > SLA_MAX) {
          return fail(`${k}: enter a whole number of working days from ${SLA_MIN} to ${SLA_MAX}.`, `sla.${k}`, 400);
        }
        nextSla[k] = n;
      }
    }

    let nextMaxDays = Number(curRow.max_delegation_days);
    if (maxDelegationDays !== undefined) {
      const n = Number(maxDelegationDays);
      if (!Number.isInteger(n) || n < DELEGATION_DAYS_MIN || n > DELEGATION_DAYS_MAX) {
        return fail(`Enter a whole number of days from ${DELEGATION_DAYS_MIN} to ${DELEGATION_DAYS_MAX}.`, "maxDelegationDays", 400);
      }
      nextMaxDays = n;
    }

    let nextFallback = curRow.fallback_role;
    if (fallbackRole !== undefined) {
      const cleanRole = String(fallbackRole).trim().toLowerCase();
      if (!FALLBACK_ROLES.includes(cleanRole)) {
        return fail("Fallback must be 'hr' or 'admin'.", "fallbackRole", 400);
      }
      nextFallback = cleanRole;
    }

    await tx.query(
      `UPDATE approval_settings
       SET sla = $1::jsonb,
           max_delegation_days = $2,
           fallback_role = $3,
           version = version + 1,
           updated_by = $4,
           updated_at = $5::timestamptz
       WHERE id = 1`,
      [JSON.stringify(nextSla), nextMaxDays, nextFallback, actorId, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "approval-rules-changed",
      detail: `Updated approval rules: delegation up to ${nextMaxDays}d, fallback ${nextFallback}`,
      meta: { sla: nextSla, maxDelegationDays: nextMaxDays, fallbackRole: nextFallback },
      now,
    });

    return { ok: true, record: await getApprovalSettings(tx) };
  });
}

// ---------- delegations ----------

export async function listDelegations(db, { viewerId, viewerPerms, now = Date.now() }) {
  const today = officeNow(now).date;
  const viewAll = can(viewerPerms, "approvals:settings");
  const { rows } = viewAll
    ? await db.query(`SELECT * FROM delegations ORDER BY set_at DESC, id DESC`)
    : await db.query(
        `SELECT * FROM delegations
         WHERE from_id = $1 OR to_id = $1
         ORDER BY set_at DESC, id DESC`,
        [viewerId]
      );
  return { ok: true, record: { delegations: rows.map((r) => formatDelegationRow(r, today)) } };
}

export async function createDelegation(
  db,
  { actorId, actorPerms, fromId = null, toId, from, to, kinds = "all", note = "", now = Date.now() }
) {
  const effectiveFromId = String(fromId || actorId).trim();
  const effectiveToId = String(toId ?? "").trim();
  const own = effectiveFromId === actorId;
  const cleanFrom = String(from ?? "").trim();
  const cleanTo = String(to ?? "").trim();
  const cleanNote = cleanText(note);
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  if (own ? !can(actorPerms, "approvals:delegate") : !can(actorPerms, "approvals:settings")) {
    return fail(
      own
        ? "You don't have permission to hand on your approvals."
        : "Only HR or an Admin can set a delegation for someone else.",
      null,
      403
    );
  }
  if (!effectiveToId) return fail("Choose who covers the approvals.", "toId");
  if (effectiveToId === effectiveFromId) return fail("Choose someone else to cover.", "toId");
  if (dayNo(cleanFrom) === null) return fail("Choose the first day.", "from");
  if (dayNo(cleanTo) === null) return fail("Choose the last day.", "to");
  if (cleanFrom < today) return fail("The first day can't be in the past.", "from");
  if (cleanTo < cleanFrom) return fail("The last day can't be before the first.", "to");

  let normKinds = "all";
  if (kinds !== undefined && kinds !== "all") {
    if (!Array.isArray(kinds) || kinds.length === 0 || kinds.some((k) => !APPROVAL_KINDS.includes(k))) {
      return fail("Choose valid approval kinds.", "kinds");
    }
    normKinds = [...new Set(kinds)];
  }

  if (!own && cleanNote.length < NOTE_MIN) {
    return fail(`Say why (${NOTE_MIN} to ${NOTE_MAX} characters).`, "note");
  }
  if (cleanNote.length > NOTE_MAX) {
    return fail(`Keep the note to ${NOTE_MAX} characters.`, "note");
  }

  return db.transaction(async (tx) => {
    const settings = await getApprovalSettings(tx);
    const maxDays = Math.min(DELEGATION_DAYS_DEFAULT, settings.maxDelegationDays);
    if (dayNo(cleanTo) - dayNo(cleanFrom) + 1 > maxDays) {
      return fail(`A delegation can cover at most ${maxDays} days.`, "to");
    }

    const pair = [effectiveFromId, effectiveToId].sort();
    const { rows: userRows } = await tx.query(
      `SELECT id, name, status FROM users WHERE id = ANY($1::text[]) ORDER BY id FOR UPDATE`,
      [pair]
    );
    const byId = new Map(userRows.map((u) => [u.id, u]));
    const fromUser = byId.get(effectiveFromId);
    const toUser = byId.get(effectiveToId);

    if (!fromUser || fromUser.status === "inactive") {
      return fail("Choose an active person whose approvals are handed on.", "fromId", 400);
    }
    if (!(await isPeopleManager(tx, fromUser.id))) {
      if (own) return fail("Only a people manager can hand on their approvals.", null, 403);
      return fail(`${fromUser.name} is not a people manager.`, "fromId", 400);
    }
    if (!toUser || toUser.status === "inactive") {
      return fail("Choose an active person to cover the approvals.", "toId", 400);
    }
    if (!(await isPeopleManager(tx, toUser.id))) {
      return fail(`${toUser.name} is not a people manager: choose a people manager to cover.`, "toId", 400);
    }

    // Lock relevant delegations for overlap & re-delegation checks
    const { rows: existing } = await tx.query(
      `SELECT * FROM delegations
       WHERE ended_at IS NULL
         AND from_date <= $2 AND to_date >= $1
         AND (from_id = ANY($3::text[]) OR to_id = ANY($3::text[]))
       FOR UPDATE`,
      [cleanFrom, cleanTo, pair]
    );

    const ownOverlap = existing.find((d) => d.from_id === effectiveFromId);
    if (ownOverlap) {
      return fail("Approvals are already handed on for some of those days.", "from");
    }
    const coveringAnother = existing.find((d) => d.to_id === effectiveFromId);
    if (coveringAnother) {
      return fail(
        "A delegate cannot hand approvals on while covering for someone else.",
        "toId"
      );
    }
    const targetAway = existing.find((d) => d.from_id === effectiveToId);
    if (targetAway) {
      return fail(`${toUser.name} has handed on their own approvals for some of those days.`, "toId");
    }

    const seq = (await tx.query(`SELECT nextval('delegations_seq') AS n`)).rows[0].n;
    const id = `DG-${seq}`;
    await tx.query(
      `INSERT INTO delegations
         (id, from_id, to_id, from_date, to_date, kinds, note, set_by, set_at, version)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9::timestamptz, 1)`,
      [id, effectiveFromId, effectiveToId, cleanFrom, cleanTo, JSON.stringify(normKinds), cleanNote, actorId, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: effectiveFromId,
      kind: "delegation-set",
      detail: `${id}: ${fromUser.name} to ${toUser.name}, ${cleanFrom} to ${cleanTo}`,
      meta: { delegationId: id, fromId: effectiveFromId, toId: effectiveToId, from: cleanFrom, to: cleanTo, kinds: normKinds },
      now,
    });

    const row = (await tx.query(`SELECT * FROM delegations WHERE id = $1`, [id])).rows[0];
    return { ok: true, httpStatus: 201, record: formatDelegationRow(row, today) };
  });
}

export async function endDelegation(
  db,
  { actorId, actorPerms, delegationId, expectedVersion = undefined, now = Date.now() }
) {
  if (expectedVersion === undefined || expectedVersion === null || expectedVersion === "") {
    return fail("Version is required.", "version", 400);
  }
  const expVer = Number(expectedVersion);
  if (!Number.isInteger(expVer) || expVer < 1) {
    return fail("Version must be a positive integer.", "version", 400);
  }
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query(`SELECT * FROM delegations WHERE id = $1 FOR UPDATE`, [delegationId])).rows[0];
    if (!row) return fail("That delegation doesn't exist.", null, 404);

    const canManage = row.from_id === actorId || can(actorPerms, "approvals:settings");
    if (!canManage) {
      if (row.to_id !== actorId) return fail("That delegation doesn't exist.", null, 404);
      return fail("Only the person who handed on their approvals, HR or an Admin can end this.", null, 403);
    }

    if (Number(row.version) !== expVer) {
      return fail("This delegation was changed by someone else. Refresh and try again.", "version", 409);
    }

    if (row.ended_at !== null || row.to_date < today) {
      return fail("That delegation has already ended.", null, 400);
    }

    await tx.query(
      `UPDATE delegations
       SET ended_at = $2::timestamptz,
           ended_by = $3,
           version = version + 1
       WHERE id = $1`,
      [row.id, nowIso, actorId]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.from_id,
      kind: "delegation-ended",
      detail: `${row.id}: ended early by ${actorId}`,
      meta: { delegationId: row.id, fromId: row.from_id, toId: row.to_id },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM delegations WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: formatDelegationRow(updated, today) };
  });
}

// ---------- resolver + escalation ----------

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

async function liveDelegationOf(dbOrTx, fromId, kind, day) {
  const { rows } = await dbOrTx.query(
    `SELECT * FROM delegations
     WHERE from_id = $1
       AND ended_at IS NULL
       AND from_date <= $2
       AND to_date >= $2
     ORDER BY set_at ASC, id ASC`,
    [fromId, day]
  );
  return rows.find((d) => coversKind(d.kinds, kind)) ?? null;
}

async function walkChain(dbOrTx, { startId, requesterId, kind, day, chain, seen, firstVia }) {
  let currentId = startId;
  let via = firstVia;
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
    } else {
      const d = await liveDelegationOf(dbOrTx, candidate.id, kind, day);
      if (d) {
        const { rows: [delUser] } = await dbOrTx.query(
          `SELECT id, status FROM users WHERE id = $1`,
          [d.to_id]
        );
        if (delUser && delUser.id === requesterId) {
          chain.push({ id: candidate.id, step: "delegate-is-requester" });
        } else if (
          !delUser ||
          delUser.status === "inactive" ||
          !(await isPeopleManager(dbOrTx, delUser.id)) ||
          (await isAwayOnDay(dbOrTx, delUser, day))
        ) {
          if (await isAwayOnDay(dbOrTx, candidate, day)) {
            chain.push({ id: candidate.id, step: "delegate-cannot-act" });
          } else {
            chain.push({ id: candidate.id, step: "approver" });
            return { approverId: candidate.id, via, chain };
          }
        } else {
          chain.push({ id: candidate.id, step: "delegated" });
          return {
            approverId: delUser.id,
            via: "delegate",
            delegatorId: candidate.id,
            delegationId: d.id,
            chain,
          };
        }
      } else if (await isAwayOnDay(dbOrTx, candidate, day)) {
        chain.push({ id: candidate.id, step: "away" });
      } else {
        chain.push({ id: candidate.id, step: "approver" });
        return { approverId: candidate.id, via, chain };
      }
    }

    currentId = candidate?.reporting_manager_id ?? null;
    via = "skip-level";
  }

  return null;
}

export async function approverFor(dbOrTx, requesterId, kind = "leave", day = officeNow().date) {
  const chain = [];
  if (!requesterId) return { approverId: null, via: "hr", chain };

  const { rows: [requester] } = await dbOrTx.query(
    `SELECT id, reporting_manager_id FROM users WHERE id = $1`,
    [requesterId]
  );
  if (!requester || !requester.reporting_manager_id) {
    return { approverId: null, via: "hr", chain };
  }

  const found = await walkChain(dbOrTx, {
    startId: requester.reporting_manager_id,
    requesterId,
    kind,
    day,
    chain,
    seen: new Set(),
    firstVia: "manager",
  });
  return found ?? { approverId: null, via: "hr", chain };
}

export async function workingDaysAfter(dbOrTx, start, end) {
  const a = dayNo(start);
  const b = dayNo(end);
  if (a === null || b === null || b <= a) return 0;

  const { rows } = await dbOrTx.query(
    `SELECT holiday_date FROM holidays
     WHERE kind IN ('national', 'company')
       AND holiday_date > $1 AND holiday_date <= $2`,
    [start, end]
  );
  const closed = new Set(rows.map((r) => r.holiday_date));

  let n = 0;
  for (let d = a + 1; d <= b && d - a <= 800; d += 1) {
    const iso = isoOfDay(d);
    if (!isWeekend(iso) && !closed.has(iso)) n += 1;
  }
  return n;
}

export async function routeFor(dbOrTx, { userId, kind, sentOn }, day = officeNow().date) {
  const base = await approverFor(dbOrTx, userId, kind, day);
  const settings = await getApprovalSettings(dbOrTx);
  const plain = {
    ...base,
    escalated: null,
    previousId: null,
    fallbackRole: settings.fallbackRole,
  };
  if (!base.approverId || !sentOn) return plain;

  const start = sentOn > ESCALATION_FROM ? sentOn : ESCALATION_FROM;
  const waited = await workingDaysAfter(dbOrTx, start, day);
  const sla = settings.sla[kind] ?? SLA_DEFAULTS[kind] ?? 2;
  if (waited <= sla) return plain;

  const fromId = base.delegatorId ?? base.approverId;
  const fromRow = (await dbOrTx.query(`SELECT reporting_manager_id FROM users WHERE id = $1`, [fromId])).rows[0];
  const chain = [...base.chain];
  const seen = new Set(chain.map((c) => c.id));
  seen.add(base.approverId);

  const up = await walkChain(dbOrTx, {
    startId: fromRow?.reporting_manager_id ?? null,
    requesterId: userId,
    kind,
    day,
    chain,
    seen,
    firstVia: "skip-level",
  });

  const target = up ?? { approverId: null, via: "hr", chain };
  return {
    ...target,
    escalated: { fromId: base.approverId, days: sla, waited },
    previousId: base.approverId,
    fallbackRole: settings.fallbackRole,
  };
}

export function decidesRoute(route, userId) {
  if (!userId || !route) return false;
  return userId === route.approverId || (Boolean(route.previousId) && userId === route.previousId);
}

export async function recordEscalatedDecision(tx, route, { deciderId, requesterId, detail, now }) {
  if (!route?.escalated || deciderId === route.previousId) return;
  await writeAudit(tx, {
    actorId: deciderId,
    userId: requesterId,
    kind: "approval-escalated",
    detail,
    meta: {
      previousApproverId: route.previousId,
      fromId: route.escalated.fromId,
      days: route.escalated.days,
      waited: route.escalated.waited,
    },
    now,
  });
}

export async function isFallbackAllowed(dbOrTx, { actorRole, actorPerms, permission, fallbackRole = null }) {
  if (!can(actorPerms, permission)) return false;
  const fb = fallbackRole ?? (await getApprovalSettings(dbOrTx)).fallbackRole;
  if (fb === "admin") return actorRole === "admin";
  return true;
}

export async function hasActiveDelegationTo(dbOrTx, userId, day = officeNow().date) {
  if (!userId) return false;
  const { rows } = await dbOrTx.query(
    `SELECT 1 FROM delegations
     WHERE to_id = $1 AND ended_at IS NULL AND from_date <= $2 AND to_date >= $2
     LIMIT 1`,
    [userId, day]
  );
  return rows.length > 0;
}