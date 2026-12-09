import { addTripAdvanceTx } from "./advances.js";
import {
  decidesRoute,
  isFallbackAllowed,
  recordEscalatedDecision,
  routeFor,
} from "./approvers.js";
import { writeAudit } from "./audit.js";
import { budgetFlagFor } from "./budgets.js";
import { getEmploymentState } from "./employees.js";
import { cityTier, getExpenseSettings, TRAVEL_MODES } from "./expense-settings.js";
import { dayNo, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const LINE_KEYS = Object.freeze(["travel", "stay", "allowance", "other"]);
export const TRIP_DAYS_MAX = 90;
export const LINE_MAX_PAISE = 100_000_000;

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
    return fail("This trip was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

export function computeTripPolicyFlags(row, settings) {
  const tier = cityTier(row.to_city, settings);
  const days = dayNo(row.end_date) - dayNo(row.start_date) + 1;
  const nights = Math.max(0, days - 1);
  const flags = [];

  if (!settings.modes.includes(row.mode)) {
    flags.push({
      code: "mode",
      line: "travel",
      words: `${row.mode} isn't an allowed way to travel`,
    });
  }
  const allowanceCap = settings.tiers[tier].dailyPaise * days;
  if (Number(row.allowance_paise) > allowanceCap) {
    flags.push({
      code: "allowance",
      line: "allowance",
      words: `Daily allowance exceeds Tier ${tier} cap (${days}d)`,
    });
  }
  const stayCap = settings.tiers[tier].hotelPaise * nights;
  if (Number(row.stay_paise) > stayCap) {
    flags.push({
      code: "stay",
      line: "stay",
      words: `Stay exceeds Tier ${tier} cap (${nights}n)`,
    });
  }
  return { tier, days, nights, flags, abovePolicy: flags.length > 0 };
}

export async function computeTripClaimMetrics(dbOrTx, row, settings) {
  const { rows: [sums] } = await dbOrTx.query(
    `SELECT
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status IN ('pending', 'approved', 'paid')), 0)::bigint AS claimed_paise,
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status IN ('approved', 'paid')), 0)::bigint AS approved_paise
     FROM claim_links cl
     JOIN expense_claims ec ON ec.id = cl.claim_id
     WHERE cl.trip_id = $1`,
    [row.id]
  );

  const estimatePaise = Number(row.estimate_paise);
  const claimedPaise = Number(sums?.claimed_paise ?? 0);
  const approvedPaise = Number(sums?.approved_paise ?? 0);
  const pct = Number(settings.overEstimatePct);
  const limitPaise = Number((BigInt(estimatePaise) * BigInt(100 + pct)) / 100n);

  return {
    estimatePaise,
    claimedPaise,
    approvedPaise,
    overByPaise: Math.max(0, claimedPaise - estimatePaise),
    overEstimate: claimedPaise > limitPaise,
    overEstimatePct: pct,
    limitPaise,
  };
}

function derivedTripStatus(row, today) {
  return row.status === "approved" && row.start_date <= today && today <= row.end_date
    ? "in-trip"
    : row.status;
}

async function formatTripRow(dbOrTx, row, { today, settings }) {
  const policy = computeTripPolicyFlags(row, settings);
  const claims = await computeTripClaimMetrics(dbOrTx, row, settings);
  const budgetFlag = ["approved", "closed"].includes(row.status)
    ? await budgetFlagFor(dbOrTx, "trip", row.id, row.start_date.slice(0, 7))
    : null;
  return {
    id: row.id,
    userId: row.user_id,
    purpose: row.purpose,
    from: row.from_city,
    to: row.to_city,
    start: row.start_date,
    end: row.end_date,
    mode: row.mode,
    lines: {
      travelPaise: Number(row.travel_paise),
      stayPaise: Number(row.stay_paise),
      allowancePaise: Number(row.allowance_paise),
      otherPaise: Number(row.other_paise),
    },
    estimatePaise: Number(row.estimate_paise),
    advancePaise: Number(row.advance_paise),
    status: derivedTripStatus(row, today),
    storedStatus: row.status,
    appliedOn: row.applied_on,
    requestedAt: row.requested_at ? new Date(row.requested_at).toISOString() : null,
    advanceId: row.advance_id ?? null,
    closedAt: row.closed_at ? new Date(row.closed_at).toISOString() : null,
    closedBy: row.closed_by ?? null,
    history: row.history ?? [],
    policyFlags: policy.flags,
    abovePolicy: policy.abovePolicy,
    cityTier: policy.tier,
    overEstimate: claims.overEstimate,
    claimsSummary: claims,
    overBudget: Boolean(budgetFlag),
    budgetFlag,
    version: Number(row.version),
  };
}

export const needsFinanceStage = (row, settings) =>
  Number(row.advance_paise) > 0 || Number(row.estimate_paise) > settings.financeLimitPaise;

export async function requestTrip(db, { userId, fields = {}, now = Date.now() }) {
  const purpose = clean(fields.purpose);
  const fromCity = clean(fields.from);
  const toCity = clean(fields.to);
  const start = String(fields.start ?? "").trim();
  const end = String(fields.end ?? "").trim();
  const mode = String(fields.mode ?? "").trim();
  const today = officeNow(now).date;

  if (purpose.length < 3 || purpose.length > 120) {
    return fail("Give the purpose in 3 to 120 characters.", "purpose");
  }
  if (fromCity.length < 2 || fromCity.length > 40) return fail("Name the departure city.", "from");
  if (toCity.length < 2 || toCity.length > 40) return fail("Name the destination city.", "to");
  if ([purpose, fromCity, toCity].some((s) => /[<>]/.test(s))) {
    return fail("Purpose and city names cannot contain < or >.", "purpose");
  }
  if (dayNo(start) === null) return fail("Pick the start date.", "start");
  if (dayNo(end) === null) return fail("Pick the end date.", "end");
  if (start < today) return fail("The trip can't start in the past.", "start");
  if (end < start) return fail("The end date can't be before the start date.", "end");
  if (dayNo(end) - dayNo(start) + 1 > TRIP_DAYS_MAX) {
    return fail(`A trip lasts at most ${TRIP_DAYS_MAX} days.`, "end");
  }
  if (!TRAVEL_MODES.includes(mode)) return fail("Choose a valid travel mode.", "mode");

  const lines = fields.lines ?? {};
  const parsedLines = {};
  for (const k of LINE_KEYS) {
    const raw = lines[`${k}Paise`] !== undefined ? lines[`${k}Paise`] : lines[k];
    const n = raw === undefined || raw === null || raw === "" ? 0 : Number(raw);
    if (!Number.isSafeInteger(n) || n < 0 || n > LINE_MAX_PAISE) {
      return fail("Enter non-negative integer paise.", `lines.${k}`, 400);
    }
    parsedLines[k] = n;
  }
  const estimatePaise =
    parsedLines.travel + parsedLines.stay + parsedLines.allowance + parsedLines.other;
  if (estimatePaise <= 0) {
    return fail("Give at least one positive estimate line.", "lines");
  }

  const advRaw = fields.advancePaise !== undefined ? fields.advancePaise : fields.advance;
  const advancePaise = advRaw === undefined || advRaw === null || advRaw === "" ? 0 : Number(advRaw);
  if (!Number.isSafeInteger(advancePaise) || advancePaise < 0 || advancePaise > estimatePaise) {
    return fail("Advance must be integer paise between 0 and the estimate.", "advancePaise");
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const user = (await tx.query(`SELECT id, status FROM users WHERE id = $1 FOR UPDATE`, [userId])).rows[0];
    if (!user || user.status === "inactive") return fail("Active employees only.", null, 403);
    if ((await getEmploymentState(tx, userId, start)) !== "during" || (await getEmploymentState(tx, userId, end)) !== "during") {
      return fail("Trip dates must fall within active employment dates.", "start", 400);
    }

    const seq = (await tx.query(`SELECT nextval('trips_seq') AS n`)).rows[0].n;
    const id = `TR-${seq}`;
    const history = [{ at: nowIso, by: userId, what: "requested", note: purpose }];

    await tx.query(
      `INSERT INTO trips
         (id, user_id, purpose, from_city, to_city, start_date, end_date, mode,
          travel_paise, stay_paise, allowance_paise, other_paise, estimate_paise, advance_paise,
          status, applied_on, requested_at, history, version, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'waiting-manager',$15,$16::timestamptz,$17::jsonb,1,$16::timestamptz,$16::timestamptz)`,
      [
        id, userId, purpose, fromCity, toCity, start, end, mode,
        parsedLines.travel, parsedLines.stay, parsedLines.allowance, parsedLines.other,
        estimatePaise, advancePaise, today, nowIso, JSON.stringify(history),
      ]
    );

    const settings = await getExpenseSettings(tx);
    const row = (await tx.query(`SELECT * FROM trips WHERE id = $1`, [id])).rows[0];
    const policy = computeTripPolicyFlags(row, settings);

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: "travel-requested",
      detail: `${id} ${fromCity} -> ${toCity}, ${start}..${end}, estimate=${estimatePaise} paise`,
      meta: { tripId: id, estimatePaise, advancePaise, policyFlags: policy.flags.map((f) => f.code) },
      now,
    });

    return {
      ok: true,
      httpStatus: 201,
      record: await formatTripRow(tx, row, { today, settings }),
    };
  });
}

export async function decideTrip(
  db,
  { actorId, actorRole = null, actorPerms, tripId, decision, note = "", expectedVersion = undefined, now = Date.now() }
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
    const row = (await tx.query(`SELECT * FROM trips WHERE id = $1 FOR UPDATE`, [tripId])).rows[0];
    if (!row) return fail("Trip not found.", null, 404);
    if (row.user_id === actorId) return fail("You can't decide your own trip.", null, 403);

    const roleVal =
      actorRole ?? (await tx.query(`SELECT role FROM users WHERE id = $1`, [actorId])).rows[0]?.role ?? null;
    const route = await routeFor(tx, { userId: row.user_id, kind: "travel", sentOn: row.applied_on }, today);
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
      if (!resolvedMgrOk) return fail("You can't decide this trip.", null, 403);
    } else if (row.status === "waiting-finance") {
      if (!finOk && !(decision === "approve" && alreadyDecidedByMe)) {
        return fail("Only Finance can decide this trip at the Finance stage.", null, 403);
      }
    } else {
      if (!resolvedMgrOk && !finOk && !alreadyDecidedByMe) {
        return fail("You can't decide this trip.", null, 403);
      }
    }

    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const settings = await getExpenseSettings(tx);
    if (
      ["approved", "closed", "rejected"].includes(row.status) ||
      (row.status === "waiting-finance" && decision === "approve" && alreadyDecidedByMe && !finOk)
    ) {
      if (
        (decision === "approve" && ["approved", "closed", "waiting-finance"].includes(row.status)) ||
        (decision === "reject" && row.status === "rejected")
      ) {
        return { ok: true, idempotent: true, record: await formatTripRow(tx, row, { today, settings }) };
      }
      return fail(`This trip is already ${row.status}.`, null, 400);
    }
    if (row.status === "cancelled") return fail("This trip was cancelled.", null, 400);

    const prevStage = row.status;
    const toFinance = prevStage === "waiting-manager" && needsFinanceStage(row, settings);
    const nextStatus = decision === "reject" ? "rejected" : toFinance ? "waiting-finance" : "approved";
    const what = decision === "reject" ? "rejected" : nextStatus === "waiting-finance" ? "approved-manager" : "approved";
    const history = [...(row.history ?? []), { at: nowIso, by: actorId, what, note: cleanNote }];

    let advanceId = row.advance_id ?? null;
    if (nextStatus === "approved" && Number(row.advance_paise) > 0 && !advanceId) {
      const adv = await addTripAdvanceTx(tx, {
        userId: row.user_id,
        tripId: row.id,
        amountPaise: Number(row.advance_paise),
        reason: `Advance for ${row.purpose}`,
        deciderId: actorId,
        today,
        now,
      });
      advanceId = adv.id;
    }

    await tx.query(
      `UPDATE trips
       SET status = $1, advance_id = $2, history = $3::jsonb, version = version + 1, updated_at = $4::timestamptz
       WHERE id = $5`,
      [nextStatus, advanceId, JSON.stringify(history), nowIso, row.id]
    );

    if (prevStage === "waiting-manager") {
      await recordEscalatedDecision(tx, route, {
        deciderId: actorId,
        requesterId: row.user_id,
        detail: `Trip ${row.id} ${decision}d after escalation`,
        now,
      });
    }

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: decision === "reject" ? "travel-rejected" : "travel-approved",
      detail: `${row.id} (${prevStage} -> ${nextStatus})`,
      meta: { tripId: row.id, stage: prevStage, nextStatus, advanceId },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM trips WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: await formatTripRow(tx, updated, { today, settings }) };
  });
}

export async function cancelTrip(db, { actorId, tripId, expectedVersion = undefined, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query(`SELECT * FROM trips WHERE id = $1 FOR UPDATE`, [tripId])).rows[0];
    if (!row || row.user_id !== actorId) return fail("Trip not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!["waiting-manager", "waiting-finance", "approved"].includes(row.status) || row.start_date <= today) {
      return fail("Only a trip that hasn't started can be cancelled.", null, 400);
    }
    if (row.advance_id) {
      const adv = (await tx.query(`SELECT status FROM advances WHERE id = $1`, [row.advance_id])).rows[0];
      if (adv?.status === "paid") {
        return fail("Its advance has been paid out: ask Finance to record recovery first, then close the trip.", null, 400);
      }
    }

    const history = [...(row.history ?? []), { at: nowIso, by: actorId, what: "cancelled", note: "" }];
    await tx.query(
      `UPDATE trips SET status = 'cancelled', history = $1::jsonb, version = version + 1, updated_at = $2::timestamptz WHERE id = $3`,
      [JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: actorId,
      kind: "travel-cancelled",
      detail: `${row.id} ${row.from_city} to ${row.to_city}`,
      meta: { tripId: row.id },
      now,
    });

    const settings = await getExpenseSettings(tx);
    const updated = (await tx.query(`SELECT * FROM trips WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: await formatTripRow(tx, updated, { today, settings }) };
  });
}

export async function closeTrip(db, { actorId, actorPerms, tripId, expectedVersion = undefined, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query(`SELECT * FROM trips WHERE id = $1 FOR UPDATE`, [tripId])).rows[0];
    if (!row) return fail("Trip not found.", null, 404);
    if (row.user_id !== actorId && !can(actorPerms, "advances:manage")) {
      return fail("Only the traveller or Finance can close a trip.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status !== "approved" || !(row.end_date < today)) {
      return fail("Only an approved trip that has ended can be closed.", null, 400);
    }

    const history = [...(row.history ?? []), { at: nowIso, by: actorId, what: "closed", note: "" }];
    await tx.query(
      `UPDATE trips
       SET status = 'closed', closed_at = $1::timestamptz, closed_by = $2, history = $3::jsonb, version = version + 1, updated_at = $1::timestamptz
       WHERE id = $4`,
      [nowIso, actorId, JSON.stringify(history), row.id]
    );

    const settings = await getExpenseSettings(tx);
    const updated = (await tx.query(`SELECT * FROM trips WHERE id = $1`, [row.id])).rows[0];
    const formatted = await formatTripRow(tx, updated, { today, settings });

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "travel-closed",
      detail: `${row.id}: estimate=${formatted.estimatePaise}, claimed=${formatted.claimsSummary.claimedPaise}`,
      meta: { tripId: row.id },
      now,
    });

    return { ok: true, record: formatted };
  });
}

async function canViewerSeeTrip(db, viewerId, viewerPerms, row, today) {
  if (
    row.user_id === viewerId ||
    can(viewerPerms, "advances:manage") ||
    can(viewerPerms, "travel:settings") ||
    can(viewerPerms, "expenses:view") ||
    can(viewerPerms, "approvals:settings") ||
    can(viewerPerms, "users:view")
  ) {
    return true;
  }
  const sub = (await db.query(`SELECT reporting_manager_id FROM users WHERE id = $1`, [row.user_id])).rows[0];
  if (sub?.reporting_manager_id === viewerId) return true;
  const route = await routeFor(db, { userId: row.user_id, kind: "travel", sentOn: row.applied_on }, today);
  return decidesRoute(route, viewerId);
}

export async function listTrips(db, { viewerId, viewerPerms, status = null, userId = null, now = Date.now() }) {
  const today = officeNow(now).date;
  const settings = await getExpenseSettings(db);
  const rows = (await db.query(`SELECT * FROM trips ORDER BY created_at DESC, id DESC`)).rows;
  const out = [];
  for (const r of rows) {
    if (userId && r.user_id !== userId) continue;
    if (!(await canViewerSeeTrip(db, viewerId, viewerPerms, r, today))) continue;
    const formatted = await formatTripRow(db, r, { today, settings });
    if (status && formatted.status !== status && formatted.storedStatus !== status) continue;
    out.push(formatted);
  }
  return { ok: true, record: { trips: out } };
}

export async function getTrip(db, { viewerId, viewerPerms, tripId, now = Date.now() }) {
  const row = (await db.query(`SELECT * FROM trips WHERE id = $1`, [tripId])).rows[0];
  if (!row) return fail("Trip not found.", null, 404);
  const today = officeNow(now).date;
  if (!(await canViewerSeeTrip(db, viewerId, viewerPerms, row, today))) {
    return fail("Trip not found.", null, 404);
  }
  const settings = await getExpenseSettings(db);
  return { ok: true, record: await formatTripRow(db, row, { today, settings }) };
}