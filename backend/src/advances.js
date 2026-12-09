import {
  decidesRoute,
  isFallbackAllowed,
  recordEscalatedDecision,
  routeFor,
} from "./approvers.js";
import { writeAudit } from "./audit.js";
import { getEmploymentState } from "./employees.js";
import { getExpenseSettings } from "./expense-settings.js";
import { dayNo, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const ADVANCE_MAX_PAISE = 50_000_000; // ₹5,00,000
export const PAY_MODES = Object.freeze({ cash: "Cash", bank: "Bank transfer" });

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
    return fail("This advance was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

function formatRecovery(r) {
  return {
    id: r.id,
    advanceId: r.advance_id,
    amountPaise: Number(r.amount_paise),
    date: r.recovered_date,
    mode: r.mode,
    reference: r.reference ?? "",
    by: r.recorded_by,
    at: r.recorded_at ? new Date(r.recorded_at).toISOString() : null,
  };
}

export async function computeAdvanceSettlement(dbOrTx, advRow, recoveries, { today, settings }) {
  const { rows: [sums] } = await dbOrTx.query(
    `SELECT
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status IN ('pending', 'approved', 'paid')), 0)::bigint AS claimed_paise,
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status IN ('approved', 'paid')), 0)::bigint AS approved_paise
     FROM claim_links cl
     JOIN expense_claims ec ON ec.id = cl.claim_id
     WHERE cl.advance_id = $1`,
    [advRow.id]
  );

  const claimedPaise = Number(sums?.claimed_paise ?? 0);
  const approvedPaise = Number(sums?.approved_paise ?? 0);
  const recoveredPaise = recoveries.reduce((acc, r) => acc + Number(r.amount_paise), 0);
  const advAmount = Number(advRow.amount_paise);

  if (advRow.status !== "paid" || !advRow.payout?.date) {
    return {
      issuedPaise: 0,
      claimedPaise,
      approvedPaise,
      settledPaise: 0,
      recoveredPaise: 0,
      balancePaise: 0,
      payOutPaise: 0,
      toRecoverPaise: 0,
      state: "not-paid",
      old: false,
      daysOut: 0,
    };
  }

  const settledPaise = Math.min(approvedPaise, advAmount);
  const balancePaise = Math.max(0, advAmount - settledPaise - recoveredPaise);
  const payOutPaise = Math.max(0, approvedPaise - advAmount);
  const toRecoverPaise = approvedPaise > 0 ? balancePaise : 0;
  const daysOut = dayNo(today) - dayNo(advRow.payout.date);
  const old = balancePaise > 0 && daysOut > settings.advanceOldDays;
  const state = balancePaise === 0 ? "settled" : toRecoverPaise > 0 ? "to-recover" : "open";

  return {
    issuedPaise: advAmount,
    claimedPaise,
    approvedPaise,
    settledPaise,
    recoveredPaise,
    balancePaise,
    payOutPaise,
    toRecoverPaise,
    state,
    old,
    daysOut,
  };
}

async function formatAdvanceWithSettlement(dbOrTx, row, { today, settings }) {
  const recoveries = (
    await dbOrTx.query(
      `SELECT * FROM advance_recoveries WHERE advance_id = $1 ORDER BY recorded_at ASC, id ASC`,
      [row.id]
    )
  ).rows;
  const settlement = await computeAdvanceSettlement(dbOrTx, row, recoveries, { today, settings });
  return {
    id: row.id,
    userId: row.user_id,
    amountPaise: Number(row.amount_paise),
    reason: row.reason,
    tripId: row.trip_id ?? null,
    status: row.status,
    appliedOn: row.applied_on,
    requestedAt: row.requested_at ? new Date(row.requested_at).toISOString() : null,
    viaTrip: Boolean(row.via_trip),
    payout: row.payout ?? null,
    recoveries: recoveries.map(formatRecovery),
    history: row.history ?? [],
    settlement,
    version: Number(row.version),
  };
}

export async function addTripAdvanceTx(
  tx,
  { userId, tripId, amountPaise, reason, deciderId, today, now }
) {
  const nowIso = new Date(now).toISOString();
  const seq = (await tx.query(`SELECT nextval('advances_seq') AS n`)).rows[0].n;
  const id = `AD-${seq}`;
  const cleanReason = clean(reason) || `Advance for ${tripId}`;
  const history = [{ at: nowIso, by: deciderId, what: "approved", note: `Approved with trip ${tripId}` }];

  await tx.query(
    `INSERT INTO advances
       (id, user_id, amount_paise, reason, trip_id, status, applied_on, requested_at, via_trip, history, version, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'approved', $6, $7::timestamptz, TRUE, $8::jsonb, 1, $7::timestamptz, $7::timestamptz)`,
    [id, userId, amountPaise, cleanReason, tripId, today, nowIso, JSON.stringify(history)]
  );

  await writeAudit(tx, {
    actorId: deciderId,
    userId,
    kind: "advance-approved",
    detail: `${id} ₹${Math.round(amountPaise / 100)} with trip ${tripId}`,
    meta: { advanceId: id, tripId, amountPaise, viaTrip: true },
    now,
  });

  return (await tx.query(`SELECT * FROM advances WHERE id = $1`, [id])).rows[0];
}

export async function requestAdvance(
  db,
  { userId, amountPaise, reason = "", tripId = null, now = Date.now() }
) {
  const amt = Number(amountPaise);
  if (!Number.isSafeInteger(amt) || amt <= 0 || amt > ADVANCE_MAX_PAISE) {
    return fail(`Enter advance amount in integer paise up to ${ADVANCE_MAX_PAISE}.`, "amountPaise");
  }
  const cleanReason = clean(reason);
  if (cleanReason.length < 3 || cleanReason.length > 200) {
    return fail("Give a reason of 3 to 200 characters.", "reason");
  }
  if (/[<>]/.test(cleanReason)) return fail("The reason can't contain < or >.", "reason");

  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const cleanTripId = tripId ? String(tripId).trim() : null;

  return db.transaction(async (tx) => {
    const user = (await tx.query(`SELECT id, status FROM users WHERE id = $1 FOR UPDATE`, [userId])).rows[0];
    if (!user || user.status === "inactive") return fail("Active employees only.", null, 403);
    const empState = await getEmploymentState(tx, userId, today);
    if (empState !== "during") {
      return fail("You can't request an advance outside your employment dates.", "date", 400);
    }

    if (cleanTripId) {
      const t = (await tx.query(`SELECT id, user_id, status FROM trips WHERE id = $1`, [cleanTripId])).rows[0];
      if (!t || t.user_id !== userId || ["rejected", "cancelled"].includes(t.status)) {
        return fail("Choose one of your active or approved trips.", "tripId", 400);
      }
    }

    const seq = (await tx.query(`SELECT nextval('advances_seq') AS n`)).rows[0].n;
    const id = `AD-${seq}`;
    const history = [{ at: nowIso, by: userId, what: "requested", note: cleanReason }];

    await tx.query(
      `INSERT INTO advances
         (id, user_id, amount_paise, reason, trip_id, status, applied_on, requested_at, via_trip, history, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'waiting-manager', $6, $7::timestamptz, FALSE, $8::jsonb, 1, $7::timestamptz, $7::timestamptz)`,
      [id, userId, amt, cleanReason, cleanTripId, today, nowIso, JSON.stringify(history)]
    );

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: "advance-requested",
      detail: `${id} amount=${amt} paise${cleanTripId ? ` for ${cleanTripId}` : ""}`,
      meta: { advanceId: id, amountPaise: amt, tripId: cleanTripId },
      now,
    });

    const settings = await getExpenseSettings(tx);
    const row = (await tx.query(`SELECT * FROM advances WHERE id = $1`, [id])).rows[0];
    return {
      ok: true,
      httpStatus: 201,
      record: await formatAdvanceWithSettlement(tx, row, { today, settings }),
    };
  });
}

export async function decideAdvance(
  db,
  { actorId, actorRole = null, actorPerms, advanceId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (decision !== "approve" && decision !== "reject") {
    return fail('Decision must be "approve" or "reject".', "decision");
  }
  const cleanNote = clean(note);
  if (decision === "reject" && (cleanNote.length < 3 || cleanNote.length > 200)) {
    return fail("Say why it is rejected (3 to 200 characters).", "note");
  }
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query(`SELECT * FROM advances WHERE id = $1 FOR UPDATE`, [advanceId])).rows[0];
    if (!row) return fail("Advance not found.", null, 404);
    if (row.user_id === actorId) return fail("You can't decide your own advance.", null, 403);

    const roleVal =
      actorRole ?? (await tx.query(`SELECT role FROM users WHERE id = $1`, [actorId])).rows[0]?.role ?? null;
    const route = await routeFor(tx, { userId: row.user_id, kind: "advance", sentOn: row.applied_on }, today);
    const mgrFallbackOk = await isFallbackAllowed(tx, {
      actorRole: roleVal,
      actorPerms,
      permission: "approvals:settings",
      fallbackRole: route.fallbackRole,
    });
    const resolvedMgrOk =
      can(actorPerms, "travel:approve") && (route.approverId ? decidesRoute(route, actorId) : mgrFallbackOk);
    const finOk = can(actorPerms, "advances:manage");
    const alreadyDecidedByMe = (row.history ?? []).some(
      (h) => h.by === actorId && (h.what === "approved-manager" || h.what === "approved" || h.what === "rejected")
    );

    if (row.status === "waiting-manager") {
      if (!resolvedMgrOk) return fail("You can't decide this advance.", null, 403);
    } else if (row.status === "waiting-finance") {
      if (!finOk && !(decision === "approve" && alreadyDecidedByMe)) {
        return fail("Only Finance can decide this advance at the Finance stage.", null, 403);
      }
    } else {
      if (!resolvedMgrOk && !finOk && !alreadyDecidedByMe) {
        return fail("You can't decide this advance.", null, 403);
      }
    }

    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const settings = await getExpenseSettings(tx);
    if (row.status === "approved" || row.status === "paid" || row.status === "rejected" || (row.status === "waiting-finance" && decision === "approve" && alreadyDecidedByMe && !finOk)) {
      if ((decision === "approve" && (row.status === "approved" || row.status === "paid" || row.status === "waiting-finance")) || (decision === "reject" && row.status === "rejected")) {
        return { ok: true, idempotent: true, record: await formatAdvanceWithSettlement(tx, row, { today, settings }) };
      }
      return fail(`This advance is already ${row.status}.`, null, 400);
    }
    if (row.status === "cancelled") {
      return fail("This advance was cancelled.", null, 400);
    }

    const prevStage = row.status;
    const nextStatus =
      decision === "reject" ? "rejected" : prevStage === "waiting-manager" ? "waiting-finance" : "approved";
    const what =
      decision === "reject" ? "rejected" : nextStatus === "waiting-finance" ? "approved-manager" : "approved";
    const history = [...(row.history ?? []), { at: nowIso, by: actorId, what, note: cleanNote }];

    await tx.query(
      `UPDATE advances
       SET status = $1, history = $2::jsonb, version = version + 1, updated_at = $3::timestamptz
       WHERE id = $4`,
      [nextStatus, JSON.stringify(history), nowIso, row.id]
    );

    if (prevStage === "waiting-manager") {
      await recordEscalatedDecision(tx, route, {
        deciderId: actorId,
        requesterId: row.user_id,
        detail: `Advance ${row.id} ${decision}d after escalation`,
        now,
      });
    }

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: decision === "reject" ? "advance-rejected" : "advance-approved",
      detail: `${row.id} (${prevStage} -> ${nextStatus})`,
      meta: { advanceId: row.id, stage: prevStage, nextStatus },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM advances WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: await formatAdvanceWithSettlement(tx, updated, { today, settings }) };
  });
}

export async function cancelAdvance(db, { actorId, advanceId, expectedVersion = undefined, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query(`SELECT * FROM advances WHERE id = $1 FOR UPDATE`, [advanceId])).rows[0];
    if (!row || row.user_id !== actorId) return fail("Advance not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!["waiting-manager", "waiting-finance"].includes(row.status)) {
      return fail("Only an advance still waiting can be cancelled.", null, 400);
    }

    const history = [...(row.history ?? []), { at: nowIso, by: actorId, what: "cancelled", note: "" }];
    await tx.query(
      `UPDATE advances SET status = 'cancelled', history = $1::jsonb, version = version + 1, updated_at = $2::timestamptz WHERE id = $3`,
      [JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: actorId,
      kind: "advance-cancelled",
      detail: `${row.id} cancelled`,
      meta: { advanceId: row.id },
      now,
    });

    const settings = await getExpenseSettings(tx);
    const updated = (await tx.query(`SELECT * FROM advances WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: await formatAdvanceWithSettlement(tx, updated, { today, settings }) };
  });
}

export async function payAdvance(
  db,
  { actorId, actorPerms, advanceId, date = null, mode, reference = "", expectedVersion = undefined, now = Date.now() }
) {
  if (!can(actorPerms, "advances:manage")) {
    return fail("Only Finance can record a payout.", null, 403);
  }
  const today = officeNow(now).date;
  const cleanDate = date ? String(date).trim() : today;
  const cleanMode = String(mode ?? "").trim();
  const cleanRef = clean(reference);

  if (dayNo(cleanDate) === null || cleanDate > today) {
    return fail("Pick the payout date (today or earlier).", "date");
  }
  if (!Object.hasOwn(PAY_MODES, cleanMode)) return fail("Choose cash or bank.", "mode");
  if (cleanRef.length > 60 || /[<>]/.test(cleanRef) || (cleanMode === "bank" && cleanRef.length < 3)) {
    return fail(
      cleanMode === "bank" ? "Give the bank reference (3 to 60 characters)." : "Reference up to 60 characters.",
      "reference"
    );
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query(`SELECT * FROM advances WHERE id = $1 FOR UPDATE`, [advanceId])).rows[0];
    if (!row) return fail("Advance not found.", null, 404);
    if (row.user_id === actorId) return fail("You can't pay out your own advance.", null, 403);

    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const settings = await getExpenseSettings(tx);
    if (row.status === "paid") {
      return { ok: true, idempotent: true, record: await formatAdvanceWithSettlement(tx, row, { today, settings }) };
    }
    if (row.status !== "approved") {
      return fail("Only an approved advance can be paid out.", null, 400);
    }

    const payout = { date: cleanDate, mode: cleanMode, reference: cleanRef, by: actorId, at: nowIso };
    const history = [
      ...(row.history ?? []),
      { at: nowIso, by: actorId, what: "paid", note: `${PAY_MODES[cleanMode]}${cleanRef ? ` ${cleanRef}` : ""}` },
    ];

    await tx.query(
      `UPDATE advances
       SET status = 'paid', payout = $1::jsonb, history = $2::jsonb, version = version + 1, updated_at = $3::timestamptz
       WHERE id = $4`,
      [JSON.stringify(payout), JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "advance-paid",
      detail: `${row.id} paid ${row.amount_paise} paise on ${cleanDate} via ${cleanMode}`,
      meta: { advanceId: row.id, amountPaise: Number(row.amount_paise), mode: cleanMode, reference: cleanRef },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM advances WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: await formatAdvanceWithSettlement(tx, updated, { today, settings }) };
  });
}

export async function recordAdvanceRecovery(
  db,
  { actorId, actorPerms, advanceId, amountPaise, date = null, mode, reference = "", expectedVersion = undefined, now = Date.now() }
) {
  if (!can(actorPerms, "advances:manage")) {
    return fail("Only Finance can record a recovery.", null, 403);
  }
  const today = officeNow(now).date;
  const cleanDate = date ? String(date).trim() : today;
  const cleanMode = String(mode ?? "").trim();
  const cleanRef = clean(reference);

  if (!Object.hasOwn(PAY_MODES, cleanMode)) return fail("Choose cash or bank.", "mode");
  if (cleanRef.length > 60 || /[<>]/.test(cleanRef)) {
    return fail("Reference up to 60 characters without < or >.", "reference");
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query(`SELECT * FROM advances WHERE id = $1 FOR UPDATE`, [advanceId])).rows[0];
    if (!row) return fail("Advance not found.", null, 404);
    if (expectedVersion !== undefined && expectedVersion !== null && expectedVersion !== "") {
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;
    }
    if (row.status !== "paid" || !row.payout?.date) {
      return fail("Only a paid-out advance can have a recovery.", null, 400);
    }
    if (dayNo(cleanDate) === null || cleanDate > today || cleanDate < row.payout.date) {
      return fail("Pick the recovery date between payout and today.", "date");
    }

    const recoveries = (
      await tx.query(`SELECT * FROM advance_recoveries WHERE advance_id = $1 FOR UPDATE`, [row.id])
    ).rows;
    const settings = await getExpenseSettings(tx);
    const settlement = await computeAdvanceSettlement(tx, row, recoveries, { today, settings });

    if (settlement.balancePaise <= 0) {
      return fail("Nothing is left to recover on this advance.", "amountPaise", 400);
    }
    const amt = Number(amountPaise);
    if (!Number.isSafeInteger(amt) || amt <= 0 || amt > settlement.balancePaise) {
      return fail(`Enter integer paise up to ${settlement.balancePaise}.`, "amountPaise", 400);
    }

    const seq = (await tx.query(`SELECT nextval('advance_recoveries_seq') AS n`)).rows[0].n;
    const recId = `AR-${seq}`;
    await tx.query(
      `INSERT INTO advance_recoveries
         (id, advance_id, amount_paise, recovered_date, mode, reference, recorded_by, recorded_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz)`,
      [recId, row.id, amt, cleanDate, cleanMode, cleanRef, actorId, nowIso]
    );

    const history = [
      ...(row.history ?? []),
      { at: nowIso, by: actorId, what: "recovered", note: `${amt} paise ${PAY_MODES[cleanMode]}${cleanRef ? ` ${cleanRef}` : ""}` },
    ];
    await tx.query(
      `UPDATE advances SET history = $1::jsonb, version = version + 1, updated_at = $2::timestamptz WHERE id = $3`,
      [JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "advance-recovered",
      detail: `${row.id} ${recId}: recovered ${amt} paise via ${cleanMode} (record only, no payroll deduction)`,
      meta: { advanceId: row.id, recoveryId: recId, amountPaise: amt, mode: cleanMode, reference: cleanRef },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM advances WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: await formatAdvanceWithSettlement(tx, updated, { today, settings }) };
  });
}

async function canViewerSeeAdvance(db, viewerId, viewerPerms, row, today) {
  if (
    row.user_id === viewerId ||
    can(viewerPerms, "advances:manage") ||
    can(viewerPerms, "expenses:view") ||
    can(viewerPerms, "approvals:settings") ||
    can(viewerPerms, "users:view")
  ) {
    return true;
  }
  const sub = (await db.query(`SELECT reporting_manager_id FROM users WHERE id = $1`, [row.user_id])).rows[0];
  if (sub?.reporting_manager_id === viewerId) return true;
  const route = await routeFor(db, { userId: row.user_id, kind: "advance", sentOn: row.applied_on }, today);
  return decidesRoute(route, viewerId);
}

export async function listAdvances(db, { viewerId, viewerPerms, status = null, userId = null, now = Date.now() }) {
  const today = officeNow(now).date;
  const settings = await getExpenseSettings(db);
  const rows = (await db.query(`SELECT * FROM advances ORDER BY created_at DESC, id DESC`)).rows;
  const out = [];
  for (const r of rows) {
    if (userId && r.user_id !== userId) continue;
    if (status && r.status !== status) continue;
    if (!(await canViewerSeeAdvance(db, viewerId, viewerPerms, r, today))) continue;
    out.push(await formatAdvanceWithSettlement(db, r, { today, settings }));
  }
  return { ok: true, record: { advances: out } };
}

export async function getAdvance(db, { viewerId, viewerPerms, advanceId, now = Date.now() }) {
  const row = (await db.query(`SELECT * FROM advances WHERE id = $1`, [advanceId])).rows[0];
  if (!row) return fail("Advance not found.", null, 404);
  const today = officeNow(now).date;
  if (!(await canViewerSeeAdvance(db, viewerId, viewerPerms, row, today))) {
    return fail("Advance not found.", null, 404);
  }
  const settings = await getExpenseSettings(db);
  return { ok: true, record: await formatAdvanceWithSettlement(db, row, { today, settings }) };
}

export async function listOldAdvances(db, { now = Date.now() } = {}) {
  const today = officeNow(now).date;
  const settings = await getExpenseSettings(db);
  const rows = (await db.query(`SELECT * FROM advances WHERE status = 'paid' ORDER BY requested_at ASC`)).rows;
  const out = [];
  for (const r of rows) {
    const formatted = await formatAdvanceWithSettlement(db, r, { today, settings });
    if (formatted.settlement.old) out.push(formatted);
  }
  return { ok: true, record: { advances: out } };
}

export async function getAdvanceLedger(db, { userId, now = Date.now() }) {
  const today = officeNow(now).date;
  const settings = await getExpenseSettings(db);
  const rows = (await db.query(`SELECT * FROM advances WHERE user_id = $1 AND status = 'paid'`, [userId])).rows;
  let issuedPaise = 0;
  let settledPaise = 0;
  let hasOld = false;
  for (const r of rows) {
    const recoveries = (
      await db.query(`SELECT * FROM advance_recoveries WHERE advance_id = $1`, [r.id])
    ).rows;
    const s = await computeAdvanceSettlement(db, r, recoveries, { today, settings });
    issuedPaise += s.issuedPaise;
    settledPaise += s.settledPaise + s.recoveredPaise;
    if (s.old) hasOld = true;
  }
  return {
    ok: true,
    record: {
      userId,
      issuedPaise,
      settledPaise,
      balancePaise: issuedPaise - settledPaise,
      old: hasOld,
    },
  };
}