import { recomputeDay } from "./attendance.js";
import { writeAudit } from "./audit.js";
import {
  approverFor,
  decidesRoute,
  isFallbackAllowed,
  recordEscalatedDecision,
  routeFor,
} from "./approvers.js";
import { getEmploymentState } from "./employees.js";
import { DAY_MINUTES, dayNo, OFFICE_OFFSET_MIN, officeNow, toMin } from "./geo.js";
import { isWeekend, PAST_DAY_WINDOW } from "./leave.js";
import { can } from "./rbac.js";

export const CORRECTION_KINDS = [
  "late-arrival",
  "wrong-in",
  "wrong-out",
  "missed-check-in",
  "missed-check-out",
  "missed-both",
];

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

// Converts office calendar date (YYYY-MM-DD) + IST HH:MM into a UTC Date ISO string.
function officeHhmmToUtcIso(dateIso, hhmm) {
  const mins = toMin(hhmm);
  const utcDayMs = Date.parse(`${dateIso}T00:00:00Z`);
  return new Date(utcDayMs + (mins - OFFICE_OFFSET_MIN) * 60_000).toISOString();
}

function formatCorrectionRow(r) {
  return {
    id: r.id,
    userId: r.user_id,
    dayId: r.day_id !== null && r.day_id !== undefined ? Number(r.day_id) : null,
    date: r.work_date,
    sessionSeq: Number(r.session_seq),
    kind: r.kind,
    requestedIn: r.requested_in ?? null,
    requestedOut: r.requested_out ?? null,
    oldIn: r.old_in ?? null,
    oldOut: r.old_out ?? null,
    reason: r.reason,
    status: r.status,
    stage: r.stage,
    managerId: r.manager_id ?? null,
    approverId: r.approver_id ?? null,
    appliedOn: r.applied_on,
    note: r.note ?? "",
    history: r.history ?? [],
    version: r.version,
  };
}

function validateCorrectedTiming({
  workDate,
  now,
  targetSeq,
  newIn,
  newOut,
  otherSessions,
  overlapField = "checkIn",
}) {
  const office = officeNow(now);
  if (workDate === office.date) {
    if (newIn !== null && toMin(newIn) > office.minutes) {
      return fail("Check-in time cannot be later than the current time today.", "checkIn", 400);
    }
    if (newOut !== null && toMin(newOut) > office.minutes) {
      return fail("Check-out time cannot be later than the current time today.", "checkOut", 400);
    }
  }

  const inMin = toMin(newIn);
  const outMin = newOut !== null && newOut !== undefined ? toMin(newOut) : null;
  if (inMin === null) return fail("Enter the check-in time as HH:MM, like 09:30.", "checkIn", 400);
  if (outMin !== null && outMin <= inMin) {
    return fail("Check-out time must be after check-in time.", "checkOut", 400);
  }

  const endMin = outMin ?? DAY_MINUTES;
  for (const o of otherSessions) {
    if (Number(o.seq) === Number(targetSeq)) continue;
    const oIn = toMin(o.in_hhmm);
    const oOut = o.out_hhmm ? toMin(o.out_hhmm) : null;
    if (oIn === null) continue;
    const oEnd = oOut ?? DAY_MINUTES;
    if (inMin < oEnd && oIn < endMin) {
      return fail(
        `Corrected times overlap session ${o.seq} (${o.in_hhmm}-${o.out_hhmm ?? "open"}).`,
        overlapField,
        400
      );
    }
  }
  return null;
}

async function resolveManagerId(tx, user) {
  if (!user?.reporting_manager_id || user.reporting_manager_id === user.id) return null;
  const mgr = (await tx.query("SELECT id, status FROM users WHERE id = $1", [user.reporting_manager_id])).rows[0];
  return mgr && mgr.status !== "inactive" ? mgr.id : null;
}

export async function requestCorrection(
  db,
  { userId, date, kind, sessionSeq = 1, checkIn = null, checkOut = null, reason = "", now = Date.now() }
) {
  const cleanKind = String(kind ?? "").trim();
  const cleanDate = String(date ?? "").trim();
  const seq = Number(sessionSeq ?? 1);
  const cleanIn = checkIn !== null && checkIn !== undefined ? String(checkIn).trim() : null;
  const cleanOut = checkOut !== null && checkOut !== undefined ? String(checkOut).trim() : null;
  const cleanReason = String(reason ?? "").trim();

  if (!CORRECTION_KINDS.includes(cleanKind)) return fail("Choose what went wrong.", "kind");
  if (dayNo(cleanDate) === null) return fail("Pick a valid date (YYYY-MM-DD).", "date");
  if (!Number.isInteger(seq) || seq < 1) return fail("Session number must be a positive integer.", "sessionSeq");

  const today = officeNow(now).date;
  if (cleanDate > today) return fail("You can't fix a day that hasn't happened yet.", "date");
  if (dayNo(today) - dayNo(cleanDate) > PAST_DAY_WINDOW) {
    return fail(`A fix must be asked for within ${PAST_DAY_WINDOW} days of the date.`, "date");
  }

  const needsIn = ["late-arrival", "wrong-in", "missed-check-in", "missed-both"].includes(cleanKind);
  const needsOut = ["wrong-out", "missed-check-out", "missed-both"].includes(cleanKind);
  if (needsIn && toMin(cleanIn) === null) return fail("Enter the check-in time as HH:MM, like 09:30.", "checkIn");
  if (needsOut && toMin(cleanOut) === null) return fail("Enter the check-out time as HH:MM, like 18:30.", "checkOut");
  if (needsIn && needsOut && toMin(cleanOut) <= toMin(cleanIn)) {
    return fail("Check-out time must be after check-in time.", "checkOut");
  }
  if (cleanReason.length < 3 || cleanReason.length > 200) return fail("Give a reason of 3 to 200 characters.", "reason");
  if (/[<>]/.test(cleanReason)) return fail("The reason can't contain < or >.", "reason");

  const nowIso = new Date(now).toISOString();
  try {
    return await db.transaction(async (tx) => {
      const user = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [userId])).rows[0];
      if (!user) return fail(`No employee with id ${userId}.`, null, 404);
      const empState = await getEmploymentState(tx, userId, cleanDate);
      if (empState === "before") {
        return fail("You can't fix a day before your joining date.", "date");
      }
      if (empState === "after") {
        return fail("You can't fix a day after your leaving date.", "date");
      }

      // Check for an already-open request for this (user, date, sessionSeq).
      const open = (
        await tx.query(
          "SELECT id FROM attendance_corrections WHERE user_id = $1 AND work_date = $2 AND session_seq = $3 AND status = 'pending'",
          [userId, cleanDate, seq]
        )
      ).rows[0];
      if (open) {
        return fail("You already have a fix waiting for that session: wait for it, or cancel it first.", "date", 409);
      }

      const dayRow = (
        await tx.query("SELECT * FROM attendance_days WHERE user_id = $1 AND work_date = $2 FOR UPDATE", [userId, cleanDate])
      ).rows[0];
      const allSessions = dayRow
        ? (
            await tx.query("SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC FOR UPDATE", [dayRow.id])
          ).rows
        : [];
      const sessionRow = allSessions.find((s) => Number(s.seq) === seq) ?? null;

      // Off-day / approved leave check when no check-in exists.
      if (!dayRow || !dayRow.first_in) {
        const holiday = (
          await tx.query("SELECT 1 FROM holidays WHERE holiday_date = $1 AND kind IN ('national', 'company')", [cleanDate])
        ).rows[0];
        if (isWeekend(cleanDate) || holiday) {
          return fail("No attendance is needed that day (a holiday or weekend).", "date");
        }
        const onLeave = (
          await tx.query(
            `SELECT id FROM leave_requests
             WHERE user_id = $1 AND status = 'approved' AND leave_type <> 'wfh'
               AND from_date <= $2 AND to_date >= $2`,
            [userId, cleanDate]
          )
        ).rows[0];
        if (onLeave) return fail("You were on approved leave that day.", "date");
      }

      // Validate kind against current session state.
      if (cleanKind === "late-arrival" || cleanKind === "wrong-in") {
        if (!sessionRow) return fail(`Session ${seq} is not recorded on ${cleanDate}.`, "sessionSeq");
        if (cleanKind === "late-arrival" && toMin(cleanIn) >= toMin(sessionRow.in_hhmm)) {
          return fail(`The corrected time must be earlier than the recorded check-in (${sessionRow.in_hhmm}).`, "checkIn");
        }
        if (sessionRow.out_hhmm && toMin(cleanIn) >= toMin(sessionRow.out_hhmm)) {
          return fail(`Check-in time must be before check-out (${sessionRow.out_hhmm}).`, "checkIn");
        }
      } else if (cleanKind === "wrong-out") {
        if (!sessionRow || !sessionRow.out_hhmm) {
          return fail(`Session ${seq} does not have a check-out to edit on ${cleanDate}.`, "sessionSeq");
        }
        if (toMin(cleanOut) <= toMin(sessionRow.in_hhmm)) {
          return fail(`Check-out time must be after check-in (${sessionRow.in_hhmm}).`, "checkOut");
        }
      } else if (cleanKind === "missed-check-out") {
        if (!sessionRow) return fail(`Session ${seq} has no check-in on ${cleanDate}.`, "kind");
        if (sessionRow.out_hhmm) {
          return fail(`A check-out (${sessionRow.out_hhmm}) is already recorded on session ${seq}.`, "kind");
        }
        if (toMin(cleanOut) <= toMin(sessionRow.in_hhmm)) {
          return fail(`Check-out time must be after check-in (${sessionRow.in_hhmm}).`, "checkOut");
        }
      } else if (cleanKind === "missed-check-in" || cleanKind === "missed-both") {
        if (sessionRow) {
          return fail(`Session ${seq} already checked in at ${sessionRow.in_hhmm}.`, "kind");
        }
      }

      const effIn = needsIn ? cleanIn : sessionRow.in_hhmm;
      const effOut = needsOut ? cleanOut : (sessionRow?.out_hhmm ?? null);
      const timingErr = validateCorrectedTiming({
        workDate: cleanDate,
        now,
        targetSeq: seq,
        newIn: effIn,
        newOut: effOut,
        otherSessions: allSessions.filter((s) => Number(s.seq) !== seq),
        overlapField: !needsIn && needsOut ? "checkOut" : "checkIn",
      });
      if (timingErr) return timingErr;

      const managerId = await resolveManagerId(tx, user);
      const route = await approverFor(tx, userId, "attendance", today);
      const stage = route.approverId ? "manager" : "hr";
      const seqNum = (await tx.query("SELECT nextval('attendance_corrections_seq') AS n")).rows[0].n;
      const id = `COR-${seqNum}`;
      const history = [
        {
          stage,
          byUserId: userId,
          decision: "applied",
          at: nowIso,
          note: "",
          old: { in: sessionRow?.in_hhmm ?? null, out: sessionRow?.out_hhmm ?? null },
          requested: { in: needsIn ? cleanIn : null, out: needsOut ? cleanOut : null },
        },
      ];

      await tx.query(
        `INSERT INTO attendance_corrections
           (id, user_id, day_id, work_date, session_seq, kind, requested_in, requested_out, old_in, old_out,
            reason, status, stage, manager_id, applied_on, history, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
                 $11, 'pending', $12, $13, $14, $15::jsonb, 1, $16, $16)`,
        [
          id,
          userId,
          dayRow?.id ?? null,
          cleanDate,
          seq,
          cleanKind,
          needsIn ? cleanIn : null,
          needsOut ? cleanOut : null,
          sessionRow?.in_hhmm ?? null,
          sessionRow?.out_hhmm ?? null,
          cleanReason,
          stage,
          managerId,
          today,
          JSON.stringify(history),
          nowIso,
        ]
      );

      await writeAudit(tx, {
        actorId: userId,
        userId,
        kind: "day-fix-requested",
        detail: `${id}: ${cleanDate} s${seq} (${cleanKind})`,
        meta: { correctionId: id, date: cleanDate, sessionSeq: seq, kind: cleanKind },
        now,
      });

      const saved = (await tx.query("SELECT * FROM attendance_corrections WHERE id = $1", [id])).rows[0];
      return { ok: true, record: formatCorrectionRow(saved) };
    });
  } catch (err) {
    if (err?.code === "23505" && String(err?.constraint ?? err?.message ?? "").includes("idx_one_open_correction_per_session")) {
      return fail("You already have a fix waiting for that session: wait for it, or cancel it first.", "date", 409);
    }
    throw err;
  }
}

export async function cancelCorrection(db, { actorId, correctionId, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM attendance_corrections WHERE id = $1 FOR UPDATE", [correctionId])).rows[0];
    if (!row) return fail(`No correction request ${correctionId}.`, null, 404);
    if (row.user_id !== actorId) {
      return fail("Only the person who asked for this fix can cancel it.", null, 403);
    }
    if (row.status !== "pending") {
      return fail(`This request is already ${row.status}, so it can't be cancelled.`, null, 400);
    }

    const history = [
      ...(row.history ?? []),
      { stage: row.stage, byUserId: actorId, decision: "cancelled", at: nowIso, note: "" },
    ];
    await tx.query(
      `UPDATE attendance_corrections
       SET status = 'cancelled', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2
       WHERE id = $3`,
      [JSON.stringify(history), nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "day-fix-cancelled",
      detail: `${row.id}: ${row.work_date} s${row.session_seq}`,
      meta: { correctionId: row.id, date: row.work_date },
      now,
    });

    const updated = (await tx.query("SELECT * FROM attendance_corrections WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatCorrectionRow(updated) };
  });
}

// Single-step approval: active manager OR HR/Admin (attendance:approve). Never self.
// Rewrites the target session and recomputes attendance_days in the same transaction,
// preserving old values in old_in/old_out and history. Idempotent on matching version; 409 on stale version.
export async function decideCorrection(
  db,
  { actorId, actorRole = null, actorPerms, correctionId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (decision !== "approve" && decision !== "reject") {
    return fail('Decision must be "approve" or "reject".', "decision", 400);
  }
  const cleanNote = String(note ?? "").trim();
  if (cleanNote.length > 200) return fail("Keep the note to 200 characters.", "note", 400);
  const nowIso = new Date(now).toISOString();
  const today = officeNow(now).date;

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM attendance_corrections WHERE id = $1 FOR UPDATE", [correctionId])).rows[0];
    if (!row) return fail(`No correction request ${correctionId}.`, null, 404);
    if (row.user_id === actorId) return fail("You can't decide your own request.", null, 403);

    const effectiveRole =
      actorRole ?? (await tx.query("SELECT role FROM users WHERE id = $1", [actorId])).rows[0]?.role ?? null;
    const route = await routeFor(tx, { userId: row.user_id, kind: "attendance", sentOn: row.applied_on }, today);
    const isResolvedMgr = decidesRoute(route, actorId);
    const hasApprovePerm = can(actorPerms, "attendance:approve");
    const fallbackOk = await isFallbackAllowed(tx, {
      actorRole: effectiveRole,
      actorPerms,
      permission: "attendance:approve",
      fallbackRole: route.fallbackRole,
    });
    const role = isResolvedMgr
      ? "manager"
      : route.approverId
        ? (hasApprovePerm ? "override" : null)
        : (fallbackOk ? "hr" : null);

    if (!role) {
      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "access-denied",
        detail: `Denied correction decision on ${row.id}`,
        meta: { permission: "attendance:approve", correctionId: row.id },
        now,
      });
      return fail("Only the requester's manager, HR or an Admin can decide this request.", null, 403);
    }

    if (expectedVersion !== undefined && expectedVersion !== null && Number(expectedVersion) !== row.version) {
      return fail("This request was changed by someone else. Refresh and try again.", "version", 409, "stale-version");
    }

    if (row.status !== "pending") {
      if (row.status === "approved" || row.status === "rejected" || decision === "approve") {
        return { ok: true, record: formatCorrectionRow(row) };
      }
      return fail(`This request is already ${row.status}.`, null, 400);
    }

    if (decision === "reject" && !cleanNote) {
      return fail("Add a note saying why the request is rejected.", "note", 400);
    }
    if (role === "override" && cleanNote.length < 3) {
      return fail("Say why you're deciding in place of their manager (3 to 200 characters).", "note", 400);
    }

    let day = null;
    let oldSnapshot = { in: row.old_in ?? null, out: row.old_out ?? null };
    let nextSnapshot = { in: row.requested_in ?? row.old_in ?? null, out: row.requested_out ?? row.old_out ?? null };

    if (decision === "approve") {
      const empState = await getEmploymentState(tx, row.user_id, row.work_date);
      if (empState === "before") {
        return fail("You can't approve a fix for a day before the joining date.", "date");
      }
      if (empState === "after") {
        return fail("You can't approve a fix for a day after the leaving date.", "date");
      }

      await tx.query(
        `INSERT INTO attendance_days (user_id, work_date, shift_start, shift_end, grace_minutes, break_minutes, created_at, updated_at)
         VALUES ($1, $2, '09:30', '18:30', 15, 0, $3, $3)
         ON CONFLICT (user_id, work_date) DO NOTHING`,
        [row.user_id, row.work_date, nowIso]
      );
      const dayRow = (
        await tx.query("SELECT * FROM attendance_days WHERE user_id = $1 AND work_date = $2 FOR UPDATE", [row.user_id, row.work_date])
      ).rows[0];

      const allSessions = (
        await tx.query("SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC FOR UPDATE", [dayRow.id])
      ).rows;
      const sess = allSessions.find((s) => Number(s.seq) === Number(row.session_seq)) ?? null;
      const otherSessions = allSessions.filter((s) => Number(s.seq) !== Number(row.session_seq));

      const nextIn = row.requested_in ?? sess?.in_hhmm ?? null;
      const nextOut = row.requested_out ?? sess?.out_hhmm ?? null;
      const overlapField = !row.requested_in && row.requested_out ? "checkOut" : "checkIn";
      const timingErr = validateCorrectedTiming({
        workDate: row.work_date,
        now,
        targetSeq: row.session_seq,
        newIn: nextIn,
        newOut: nextOut,
        otherSessions,
        overlapField,
      });
      if (timingErr) return timingErr;

      if (sess) {
        oldSnapshot = { in: sess.in_hhmm, out: sess.out_hhmm ?? null };
        nextSnapshot = { in: nextIn, out: nextOut };

        const nextOutSource = sess.out_source ?? (nextOut ? "manual" : null);
        const flags = [...new Set([...(sess.flags ?? []), "corrected"])];
        await tx.query(
          `UPDATE attendance_sessions
           SET in_hhmm = $1,
               in_at = $2,
               out_hhmm = $3,
               out_at = $4,
               out_source = $5,
               flags = $6::jsonb
           WHERE id = $7`,
          [
            nextIn,
            officeHhmmToUtcIso(row.work_date, nextIn),
            nextOut,
            nextOut ? officeHhmmToUtcIso(row.work_date, nextOut) : null,
            nextOutSource,
            JSON.stringify(flags),
            sess.id,
          ]
        );
      } else {
        if (!nextIn) return fail("Cannot create a session without check-in time.", null, 400);
        nextSnapshot = { in: nextIn, out: nextOut };
        await tx.query(
          `INSERT INTO attendance_sessions
             (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, place_type, place_ref, place_name,
              in_source, out_source, flags, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'office', 'head', 'Regularized',
                   'manual', $8, '["corrected"]'::jsonb, $9)`,
          [
            dayRow.id,
            row.user_id,
            row.session_seq,
            officeHhmmToUtcIso(row.work_date, nextIn),
            nextOut ? officeHhmmToUtcIso(row.work_date, nextOut) : null,
            nextIn,
            nextOut,
            nextOut ? "manual" : null,
            nowIso,
          ]
        );
      }

      day = await recomputeDay(tx, dayRow.id, nowIso);
    }

    const entry = {
      stage: role === "manager" ? "manager" : "hr",
      byUserId: actorId,
      decision: decision === "approve" ? "approved" : "rejected",
      at: nowIso,
      note: cleanNote,
      ...(role === "override" ? { override: true } : {}),
      old: oldSnapshot,
      next: nextSnapshot,
    };
    const history = [...(row.history ?? []), entry];
    const nextStatus = decision === "approve" ? "approved" : "rejected";

    await tx.query(
      `UPDATE attendance_corrections
       SET status = $1, stage = 'done', approver_id = $2, note = $3,
           day_id = COALESCE($4, day_id), old_in = COALESCE($5, old_in), old_out = COALESCE($6, old_out),
           history = $7::jsonb, version = version + 1, updated_at = $8
       WHERE id = $9`,
      [
        nextStatus,
        actorId,
        cleanNote,
        day ? day.id : row.day_id,
        oldSnapshot.in,
        oldSnapshot.out,
        JSON.stringify(history),
        nowIso,
        row.id,
      ]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: decision === "approve" ? "day-fix-approved" : "day-fix-rejected",
      detail: `${row.id}: ${row.work_date} s${row.session_seq}${role === "override" ? " (HR override)" : ""}`,
      meta: { correctionId: row.id, date: row.work_date, sessionSeq: row.session_seq, old: oldSnapshot, next: nextSnapshot },
      now,
    });
    if (role === "manager") {
      await recordEscalatedDecision(tx, route, {
        deciderId: actorId,
        requesterId: row.user_id,
        detail: `Attendance correction ${row.id} ${decision}d after escalation`,
        now,
      });
    }

    const updated = (await tx.query("SELECT * FROM attendance_corrections WHERE id = $1", [row.id])).rows[0];
    return {
      ok: true,
      record: {
        ...formatCorrectionRow(updated),
        ...(day ? { day } : {}),
      },
    };
  });
}

export async function listCorrections(db, { viewerId, viewerPerms, status = null, date = null }) {
  const canAll = can(viewerPerms, "attendance:view-all") || can(viewerPerms, "attendance:approve");
  const rows = (await db.query("SELECT * FROM attendance_corrections ORDER BY created_at DESC, id DESC")).rows;
  let visible = rows;
  if (!canAll) {
    const reports = new Set(
      (await db.query("SELECT id FROM users WHERE reporting_manager_id = $1", [viewerId])).rows.map((r) => r.id)
    );
    visible = rows.filter((r) => r.user_id === viewerId || reports.has(r.user_id));
  }
  if (date) visible = visible.filter((r) => r.work_date === date);
  if (status) visible = visible.filter((r) => r.status === status);
  return { ok: true, record: { corrections: visible.map(formatCorrectionRow) } };
}

export async function getCorrection(db, { viewerId, viewerPerms, correctionId, now = Date.now() }) {
  const row = (await db.query("SELECT * FROM attendance_corrections WHERE id = $1", [correctionId])).rows[0];
  if (!row) return fail(`No correction request ${correctionId}.`, null, 404);
  const subject = (await db.query("SELECT reporting_manager_id FROM users WHERE id = $1", [row.user_id])).rows[0];
  const route = await routeFor(db, { userId: row.user_id, kind: "attendance", sentOn: row.applied_on }, officeNow(now).date);
  const allowed =
    row.user_id === viewerId ||
    subject?.reporting_manager_id === viewerId ||
    decidesRoute(route, viewerId) ||
    can(viewerPerms, "attendance:view-all") ||
    can(viewerPerms, "attendance:approve");
  if (!allowed) return fail("Not found.", null, 404);
  return { ok: true, record: formatCorrectionRow(row) };
}