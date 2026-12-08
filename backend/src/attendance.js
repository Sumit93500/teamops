import { writeAudit } from "./audit.js";
import { sha256hex } from "./crypto.js";
import { getEmploymentState } from "./employees.js";
import { DAY_MINUTES, formatHhmm, officeNow, toMin } from "./geo.js";
import { getPlaceSettings, judgeAndPreparePunch, saveFirstCapture } from "./places.js";

export const PUNCH_SOURCES = ["manual", "mobile", "biometric", "integration"];
export const TAP_GAP_MS = 60_000;
export const MAX_DEVICES = 2;

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

function afterMinutes(from, to) {
  let d = to - from;
  while (d < 0) d += DAY_MINUTES;
  return d;
}

// Recomputes firstIn, lastOut, workedMinutes (sum of sessions; gap already taken counts as shift break),
// lateMinutes (first in), and earlyMinutes (last out).
export function computeDaySummary(
  sessions,
  { startMin = 570, endMin = 1110, graceMin = 15, breakMin = 0 } = {}
) {
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return {
      firstIn: null,
      lastOut: null,
      workedMinutes: null,
      lateMinutes: 0,
      earlyMinutes: 0,
      open: null,
      flags: [],
    };
  }

  const firstIn = sessions[0].in_hhmm ?? sessions[0].in ?? null;
  const open = sessions.find((s) => !(s.out_hhmm ?? s.out)) ?? null;
  const lastOut = open ? null : sessions[sessions.length - 1].out_hhmm ?? sessions[sessions.length - 1].out ?? null;

  let sessionSum = 0;
  let gapSum = 0;
  for (let i = 0; i < sessions.length; i += 1) {
    const s = sessions[i];
    const inM = toMin(s.in_hhmm ?? s.in);
    const outM = toMin(s.out_hhmm ?? s.out);
    if (inM !== null && outM !== null) {
      sessionSum += afterMinutes(inM, outM);
    }
    if (i > 0) {
      const prevOutM = toMin(sessions[i - 1].out_hhmm ?? sessions[i - 1].out);
      if (prevOutM !== null && inM !== null) {
        gapSum += afterMinutes(prevOutM, inM);
      }
    }
  }

  const workedMinutes = open ? sessionSum : Math.max(0, sessionSum - Math.max(0, breakMin - gapSum));

  const firstInM = toMin(firstIn);
  const late = firstInM !== null && firstInM > startMin + graceMin;
  const lateMinutes = late ? firstInM - startMin : 0;

  let outAt = toMin(lastOut);
  if (outAt !== null && firstInM !== null && endMin > DAY_MINUTES) {
    while (outAt < firstInM) outAt += DAY_MINUTES;
  }
  const earlyMinutes = outAt !== null && outAt < endMin ? endMin - outAt : 0;

  const flags = [...new Set(sessions.flatMap((s) => s.flags ?? []))];
  return { firstIn, lastOut, workedMinutes, lateMinutes, earlyMinutes, open, flags };
}

function formatSessionRow(row) {
  return {
    seq: row.seq,
    in: row.in_hhmm,
    out: row.out_hhmm ?? null,
    inAt: row.in_at ? new Date(row.in_at).toISOString() : null,
    outAt: row.out_at ? new Date(row.out_at).toISOString() : null,
    placeType: row.place_type ?? null,
    placeRef: row.place_ref ?? null,
    placeName: row.place_name ?? null,
    checkInSource: row.in_source,
    checkOutSource: row.out_source ?? null,
    lat: row.lat3 ?? null,
    lng: row.lng3 ?? null,
    accuracyM: row.accuracy_m ?? null,
    distanceM: row.distance_m ?? null,
    outLat: row.out_lat3 ?? null,
    outLng: row.out_lng3 ?? null,
    outAccuracyM: row.out_accuracy_m ?? null,
    outDistanceM: row.out_distance_m ?? null,
    radiusM: row.radius_m ?? null,
    outsideByM: row.outside_by_m ?? null,
    deviceId: row.device_id ?? null,
    flags: row.flags ?? [],
  };
}

function formatDayRecord(dayRow, sessionRows) {
  let sessions = sessionRows.map(formatSessionRow);
  // A day with no sessions reads as one session from first_in / last_out.
  if (sessions.length === 0 && dayRow.first_in) {
    sessions = [
      {
        seq: 1,
        in: dayRow.first_in,
        out: dayRow.last_out ?? null,
        inAt: null,
        outAt: null,
        placeType: null,
        placeRef: null,
        placeName: null,
        checkInSource: "manual",
        checkOutSource: dayRow.last_out ? "manual" : null,
        lat: null,
        lng: null,
        accuracyM: null,
        distanceM: null,
        outLat: null,
        outLng: null,
        outAccuracyM: null,
        outDistanceM: null,
        radiusM: null,
        outsideByM: null,
        deviceId: null,
        flags: dayRow.flags ?? [],
      },
    ];
  }
  return {
    id: Number(dayRow.id),
    userId: dayRow.user_id,
    date: dayRow.work_date,
    firstIn: dayRow.first_in ?? null,
    lastOut: dayRow.last_out ?? null,
    workedMinutes: dayRow.worked_minutes ?? null,
    lateMinutes: dayRow.late_minutes ?? 0,
    earlyMinutes: dayRow.early_minutes ?? 0,
    flags: dayRow.flags ?? [],
    version: dayRow.version,
    sessions,
  };
}

async function resolveDevice(tx, { userId, deviceToken, deviceLabel = "", nowIso }) {
  const cleanToken = typeof deviceToken === "string" ? deviceToken.trim() : "";
  if (!cleanToken) {
    return fail("Device token is required.", "deviceToken", 400, "no-token");
  }
  const tokenHash = sha256hex(cleanToken);

  const existing = (
    await tx.query("SELECT id FROM user_devices WHERE user_id = $1 AND token_hash = $2 FOR UPDATE", [userId, tokenHash])
  ).rows[0];

  let deviceId;
  if (existing) {
    deviceId = existing.id;
    await tx.query("UPDATE user_devices SET last_used_at = $1 WHERE id = $2", [nowIso, deviceId]);
  } else {
    const count = Number((await tx.query("SELECT COUNT(*) AS c FROM user_devices WHERE user_id = $1", [userId])).rows[0].c);
    if (count >= MAX_DEVICES) {
      return fail(`You already use ${MAX_DEVICES} devices. Ask an Admin to reset your devices to use this one.`, "deviceToken", 403, "device-limit");
    }
    const seq = (await tx.query("SELECT nextval('devices_seq') AS n")).rows[0].n;
    deviceId = `DEV-${seq}`;
    await tx.query(
      `INSERT INTO user_devices (id, user_id, token_hash, label, registered_at, last_used_at)
       VALUES ($1, $2, $3, $4, $5, $5)`,
      [deviceId, userId, tokenHash, String(deviceLabel ?? "").slice(0, 40), nowIso]
    );
  }

  const shared = (
    await tx.query("SELECT 1 FROM user_devices WHERE token_hash = $1 AND user_id <> $2 LIMIT 1", [tokenHash, userId])
  ).rows.length > 0;

  return { ok: true, deviceId, shared };
}

export async function recomputeDay(tx, dayId, nowIso) {
  const day = (await tx.query("SELECT * FROM attendance_days WHERE id = $1 FOR UPDATE", [dayId])).rows[0];
  const sessions = (await tx.query("SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC", [dayId])).rows;
  const summary = computeDaySummary(sessions, {
    startMin: toMin(day.shift_start) ?? 570,
    endMin: toMin(day.shift_end) ?? 1110,
    graceMin: day.grace_minutes ?? 15,
    breakMin: day.break_minutes ?? 0,
  });

  await tx.query(
    `UPDATE attendance_days
     SET first_in = $1,
         last_out = $2,
         worked_minutes = $3,
         late_minutes = $4,
         early_minutes = $5,
         flags = $6::jsonb,
         version = version + 1,
         updated_at = $7
     WHERE id = $8`,
    [
      summary.firstIn,
      summary.lastOut,
      summary.workedMinutes,
      summary.lateMinutes,
      summary.earlyMinutes,
      JSON.stringify(summary.flags),
      nowIso,
      dayId,
    ]
  );
  const updatedDay = (await tx.query("SELECT * FROM attendance_days WHERE id = $1", [dayId])).rows[0];
  return formatDayRecord(updatedDay, sessions);
}

async function latestPunchMsToday(tx, dayId) {
  const res = await tx.query(
    `SELECT MAX(GREATEST(EXTRACT(EPOCH FROM in_at) * 1000, COALESCE(EXTRACT(EPOCH FROM out_at) * 1000, 0))) AS last_ms
     FROM attendance_sessions
     WHERE day_id = $1`,
    [dayId]
  );
  const v = res.rows[0]?.last_ms;
  return v !== null && v !== undefined ? Number(v) : null;
}

function isTooSoon(nowMs, lastMs, office) {
  if (lastMs === null || lastMs === undefined) return false;
  const gap = nowMs - lastMs;
  if (gap < 0 || gap >= TAP_GAP_MS) return false;
  const lastOffice = officeNow(lastMs);
  if (lastOffice.date !== office.date) return false;
  const step = office.minutes - lastOffice.minutes;
  return step === 0 || step === 1;
}

export async function checkIn(
  db,
  { userId, userPerms, placeRef = null, reading = null, source = "manual", deviceToken = null, deviceLabel = "", now = Date.now(), shift = null }
) {
  if (!PUNCH_SOURCES.includes(source)) {
    return fail("Invalid punch source.", "source", 400);
  }
  const cleanToken = typeof deviceToken === "string" ? deviceToken.trim() : "";
  if (!cleanToken) {
    return fail("Device token is required.", "deviceToken", 400, "no-token");
  }
  const office = officeNow(now);
  const workDate = office.date;
  const hhmm = formatHhmm(office.minutes);
  const nowIso = new Date(now).toISOString();

  try {
    return await db.transaction(async (tx) => {
      const empState = await getEmploymentState(tx, userId, workDate);
      if (empState === "before") {
        return fail("You can't check in before your joining date.", "date", 403, "not-joined");
      }
      if (empState === "after") {
        return fail("You can't check in after your leaving date.", "date", 403, "left");
      }

      // Ensure day row exists and lock it for serialization of today's punches.
      await tx.query(
        `INSERT INTO attendance_days (user_id, work_date, shift_start, shift_end, grace_minutes, break_minutes, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
         ON CONFLICT (user_id, work_date) DO NOTHING`,
        [
          userId,
          workDate,
          shift?.start ?? "09:30",
          shift?.end ?? "18:30",
          shift?.graceMin ?? 15,
          shift?.breakMin ?? 0,
          nowIso,
        ]
      );
      const dayRow = (
        await tx.query("SELECT * FROM attendance_days WHERE user_id = $1 AND work_date = $2 FOR UPDATE", [userId, workDate])
      ).rows[0];

      // 60s double-tap check BEFORE open-session check: ignores accidental second tap on either side.
      const lastMs = await latestPunchMsToday(tx, dayRow.id);
      if (isTooSoon(now, lastMs, office)) {
        const existingSessions = (await tx.query("SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC", [dayRow.id])).rows;
        return {
          ok: true,
          record: {
            alreadyRecorded: true,
            message: "Already recorded less than a minute ago.",
            day: formatDayRecord(dayRow, existingSessions),
          },
        };
      }

      const openSession = (
        await tx.query("SELECT id, in_hhmm FROM attendance_sessions WHERE user_id = $1 AND out_at IS NULL FOR UPDATE", [userId])
      ).rows[0];
      if (openSession) {
        return fail(`You already checked in at ${openSession.in_hhmm}: check out first.`, null, 409, "open-session");
      }

      const settings = await getPlaceSettings(tx);
      const existingCount = Number(
        (await tx.query("SELECT COUNT(*) AS c FROM attendance_sessions WHERE day_id = $1", [dayRow.id])).rows[0].c
      );
      if (existingCount >= settings.maxSessions) {
        return fail(`You have checked in ${existingCount} times today, the most a day allows.`, null, 400, "max-sessions");
      }

      const dev = await resolveDevice(tx, { userId, deviceToken, deviceLabel, nowIso });
      if (!dev.ok) return dev;

      const judged = await judgeAndPreparePunch(tx, { userId, userPerms, placeRef, reading, side: "checkIn", date: workDate });
      if (!judged.ok) return judged;

      const flags = [...judged.flags];
      if (dev.shared) flags.push("shared-device");
      const uniqueFlags = [...new Set(flags)];

      const nextSeq = existingCount + 1;
      const effectiveRef = judged.placeRef ?? placeRef;
      const r3 = judged.reading3;

      await tx.query(
        `INSERT INTO attendance_sessions
           (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, place_type, place_ref, place_name,
            in_source, lat3, lng3, accuracy_m, distance_m, radius_m, outside_by_m, device_id, flags, created_at)
         VALUES ($1, $2, $3, $4, NULL, $5, NULL, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17::jsonb, $4)`,
        [
          dayRow.id,
          userId,
          nextSeq,
          nowIso,
          hhmm,
          judged.placeType,
          effectiveRef,
          judged.placeName,
          source,
          r3.valid ? r3.lat3 : null,
          r3.valid ? r3.lng3 : null,
          r3.valid ? r3.accuracyM : null,
          judged.distanceM,
          judged.radiusM,
          judged.outsideByM,
          dev.deviceId,
          JSON.stringify(uniqueFlags),
        ]
      );

      let capturedPlace = null;
      if (judged.capture) {
        capturedPlace = await saveFirstCapture(tx, { userId, placeRef: effectiveRef, capture: judged.capture, now });
      }

      const day = await recomputeDay(tx, dayRow.id, nowIso);

      await writeAudit(tx, {
        actorId: userId,
        userId,
        kind: "checked-in",
        detail: `Checked in at ${hhmm} (${judged.placeName ?? effectiveRef ?? "office"})`,
        meta: { date: workDate, seq: nextSeq, placeRef: effectiveRef, source, flags: uniqueFlags },
        now,
      });

      return {
        ok: true,
        record: {
          day,
          session: day.sessions[day.sessions.length - 1],
          capturedPlace,
        },
      };
    });
  } catch (err) {
    if (err?.code === "23505" && String(err?.constraint ?? err?.message ?? "").includes("idx_one_open_session_per_user")) {
      return fail("You already checked in: check out first.", null, 409, "open-session");
    }
    throw err;
  }
}

export async function checkOut(
  db,
  { userId, userPerms, reading = null, source = "manual", deviceToken = null, deviceLabel = "", now = Date.now() }
) {
  if (!PUNCH_SOURCES.includes(source)) {
    return fail("Invalid punch source.", "source", 400);
  }
  const cleanToken = typeof deviceToken === "string" ? deviceToken.trim() : "";
  if (!cleanToken) {
    return fail("Device token is required.", "deviceToken", 400, "no-token");
  }
  const office = officeNow(now);
  const hhmm = formatHhmm(office.minutes);
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const empState = await getEmploymentState(tx, userId, office.date);
    if (empState === "before") {
      return fail("You can't check out before your joining date.", "date", 403, "not-joined");
    }
    if (empState === "after") {
      return fail("You can't check out after your leaving date.", "date", 403, "left");
    }

    // 60s double-tap check BEFORE no-check-in check: ignores accidental second tap on either side.
    const todayRow = (
      await tx.query("SELECT * FROM attendance_days WHERE user_id = $1 AND work_date = $2 FOR UPDATE", [userId, office.date])
    ).rows[0];
    if (todayRow) {
      const lastMs = await latestPunchMsToday(tx, todayRow.id);
      if (isTooSoon(now, lastMs, office)) {
        const existingSessions = (await tx.query("SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC", [todayRow.id])).rows;
        return {
          ok: true,
          record: {
            alreadyRecorded: true,
            message: "Already recorded less than a minute ago.",
            day: formatDayRecord(todayRow, existingSessions),
          },
        };
      }
    }

    const openSession = (
      await tx.query("SELECT * FROM attendance_sessions WHERE user_id = $1 AND out_at IS NULL FOR UPDATE", [userId])
    ).rows[0];
    if (!openSession) {
      return fail("There is no check-in to check out of.", null, 400, "no-check-in");
    }

    const dayRow = todayRow && todayRow.id === openSession.day_id
      ? todayRow
      : (await tx.query("SELECT * FROM attendance_days WHERE id = $1 FOR UPDATE", [openSession.day_id])).rows[0];

    const dev = await resolveDevice(tx, { userId, deviceToken, deviceLabel, nowIso });
    if (!dev.ok) return dev;

    const judged = openSession.place_ref
      ? await judgeAndPreparePunch(tx, {
          userId,
          userPerms,
          placeRef: openSession.place_ref,
          reading,
          side: "checkOut",
          date: dayRow.work_date,
        })
      : { ok: true, distanceM: null, outsideByM: null, flags: [], reading3: { valid: false } };
    if (!judged.ok) return judged;

    const flags = [...(openSession.flags ?? []), ...judged.flags];
    if (dev.shared) flags.push("shared-device");
    if (openSession.device_id && dev.deviceId && openSession.device_id !== dev.deviceId) {
      flags.push("device-changed");
    }
    const uniqueFlags = [...new Set(flags)];
    const r3 = judged.reading3;

    await tx.query(
      `UPDATE attendance_sessions
       SET out_at = $1,
           out_hhmm = $2,
           out_source = $3,
           out_lat3 = $4,
           out_lng3 = $5,
           out_accuracy_m = $6,
           out_distance_m = $7,
           outside_by_m = COALESCE(outside_by_m, $8),
           flags = $9::jsonb
       WHERE id = $10`,
      [
        nowIso,
        hhmm,
        source,
        r3.valid ? r3.lat3 : null,
        r3.valid ? r3.lng3 : null,
        r3.valid ? r3.accuracyM : null,
        judged.distanceM,
        judged.outsideByM,
        JSON.stringify(uniqueFlags),
        openSession.id,
      ]
    );

    const day = await recomputeDay(tx, dayRow.id, nowIso);

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: "checked-out",
      detail: `Checked out at ${hhmm}`,
      meta: { date: dayRow.work_date, seq: openSession.seq, source, flags: uniqueFlags },
      now,
    });

    return {
      ok: true,
      record: {
        day,
        session: day.sessions.find((s) => s.seq === openSession.seq),
      },
    };
  });
}

export async function getAttendanceDay(db, { userId, date = officeNow().date }) {
  const dayRow = (
    await db.query("SELECT * FROM attendance_days WHERE user_id = $1 AND work_date = $2", [userId, date])
  ).rows[0];
  if (!dayRow) {
    return {
      userId,
      date,
      firstIn: null,
      lastOut: null,
      workedMinutes: null,
      lateMinutes: 0,
      earlyMinutes: 0,
      flags: [],
      version: 0,
      sessions: [],
    };
  }
  const sessions = (
    await db.query("SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC", [dayRow.id])
  ).rows;
  return formatDayRecord(dayRow, sessions);
}