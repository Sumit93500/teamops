// data/day-sessions.js (CI2): a day can hold several check-ins. Pure: no storage, no clock.
//
// A stored attendance record may carry sessions: [{ in "HH:MM", out "HH:MM" | null, placeType, placeRef, placeName, checkInSource,
// checkOutSource, lat, lng, accuracyM, distanceM, outLat, outLng, outAccuracyM, outDistanceM, radiusM, outsideByM, flags: [] }].
// The record's own checkIn stays the FIRST in and checkOut the LAST out (null while a session is open), so older readers keep working.
// A record without sessions (every record made before CI2) reads as ONE session and is never rewritten for that.
//
//   sessionsOf(record)                      the day's sessions, oldest first (copies)
//   openSessionOf(record)                   the session with no check-out, or null
//   gapMinutes(record)                      the minutes between the sessions (0 for one session): time not worked
//   daySummary(record, opts?)               { firstIn, lastOut, sessions: [... , minutes], count, workedMinutes, open, late, minutesLate,
//                                             earlyLeave, minutesEarly }
//       opts: { start, end (minutes from the date's midnight), graceMin, nowMin (for the open session) }
//   newSession(time, mode, stamp)           a session from a punch's stamp
//   closeSession(session, time, stamp)      the same session with its check-out
//
// RS1 (2026-12-11), THE SHIFT-DAY: a working day belongs to the date its shift STARTS. On a night shift (22:00 to 07:00) a check-in at
// 22:05 on the 10th and a check-out at 06:58 on the 11th are one day, the 10th (data/shift-punch.js writes both on the 10th's record).
// These read a record on its shift-day; they take the shift's shape { crossesMidnight, opens } (data/shift-engine.js shiftShape) and
// with none read the times as one calendar day. New exports only: nothing above changes.
//   sessionSpans(record, shape?)            the sessions with inRel / outRel: minutes from the shift-day's midnight (the next morning
//                                           is 1440 and on); a night shift's first check-in before its window opens is the next morning
//   shiftDaySummary(record, shape?)         { spans, count, workedMinutes (closed sessions only), gapMinutes, longestGap, firstInRel,
//                                           lastOutRel (null while one is open), open (the open span) }
//   forgotCheckOut(record, nowRel, maxMin?, shape?)   true when a session is still open maxMin (MAX_SESSION_MIN, 16 h) or more after
//                                           its check-in: "Forgot to check out", read at read time (nothing is closed or written)

const DAY = 1440;
const mins = (t) => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(t ?? "")); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
export const PLACE_TYPES = ["head", "branch", "client", "home", "temporary"];

export function placeTypeOf(placeRef, mode) {
  const r = String(placeRef ?? "");
  if (r === "head" || r === "branch") return r;
  if (r.startsWith("office:")) return "branch";
  if (r === "homePermanent" || r === "home") return "home";
  if (r === "homeTemporary" || r.startsWith("temp:")) return "temporary";
  if (r.startsWith("visit:")) return "client";
  return mode === "wfh" ? "home" : null;
}

const blankSession = () => ({
  in: null, out: null, placeType: null, placeRef: null, placeName: null, checkInSource: null, checkOutSource: null,
  lat: null, lng: null, accuracyM: null, distanceM: null, outLat: null, outLng: null, outAccuracyM: null, outDistanceM: null,
  radiusM: null, outsideByM: null, deviceId: null, flags: [],
});

// The one session a record made before CI2 stands for.
function oneFrom(r) {
  return {
    ...blankSession(), in: r.checkIn, out: r.checkOut ?? null,
    placeType: placeTypeOf(r.checkInPlace, r.mode), placeRef: r.checkInPlace ?? null,
    checkInSource: r.checkInSource ?? "manual", checkOutSource: r.checkOut ? r.checkOutSource ?? "manual" : null,
    lat: r.checkInLat ?? null, lng: r.checkInLng ?? null, accuracyM: r.checkInAccuracyM ?? null, distanceM: r.checkInDistanceM ?? null,
    outLat: r.checkOutLat ?? null, outLng: r.checkOutLng ?? null, outAccuracyM: r.checkOutAccuracyM ?? null, outDistanceM: r.checkOutDistanceM ?? null,
    deviceId: r.checkInDeviceId ?? null, flags: [...(r.flagReasons ?? [])],
  };
}

// A stored sessions list is used while it agrees with the record's first check-in; a correction rewrites both together
// (data/attendance-store.js). The record's own checkOut closes a last session left open by an older writer.
export function sessionsOf(record) {
  if (!record) return [];
  const list = Array.isArray(record.sessions) && record.sessions.length ? record.sessions.map((s) => ({ ...blankSession(), ...s, flags: [...(s.flags ?? [])] })) : null;
  if (!list) return record.checkIn ? [oneFrom(record)] : [];
  const last = list[list.length - 1];
  if (!last.out && record.checkOut) last.out = record.checkOut;
  return list;
}

export const openSessionOf = (record) => sessionsOf(record).find((s) => !s.out) ?? null;

// Minutes between two clock times that follow each other (a night shift's later time is the next morning).
const after = (from, to) => { let d = to - from; while (d < 0) d += DAY; return d; };
export const sessionMinutes = (s) => (mins(s?.in) === null || mins(s?.out) === null ? null : after(mins(s.in), mins(s.out)));

export function gapMinutes(record) {
  const list = record?.sessions;
  if (!Array.isArray(list) || list.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < list.length; i++) {
    const out = mins(list[i - 1].out), back = mins(list[i].in);
    if (out !== null && back !== null) total += after(out, back);
  }
  return total;
}

export function daySummary(record, opts = {}) {
  const sessions = sessionsOf(record);
  if (!sessions.length) return { firstIn: null, lastOut: null, sessions: [], count: 0, workedMinutes: null, open: null, late: false, minutesLate: 0, earlyLeave: false, minutesEarly: 0 };
  const { start = null, end = null, graceMin = 0, nowMin = null } = opts;
  const firstIn = sessions[0].in;
  const open = sessions.find((s) => !s.out) ?? null;
  const lastOut = open ? null : sessions[sessions.length - 1].out;
  const withMinutes = sessions.map((s) => ({
    ...s, minutes: s.out ? sessionMinutes(s) : nowMin === null || mins(s.in) === null ? null : Math.max(0, nowMin - mins(s.in)),
  }));
  const workedMinutes = withMinutes.reduce((sum, s) => sum + (s.minutes ?? 0), 0);
  const inAt = mins(firstIn);
  const late = start !== null && inAt !== null && inAt > start + graceMin;
  let outAt = mins(lastOut);
  if (outAt !== null && inAt !== null && end !== null && end > DAY) while (outAt < inAt) outAt += DAY;
  const earlyLeave = end !== null && outAt !== null && outAt < end;
  return {
    firstIn, lastOut, sessions: withMinutes, count: withMinutes.length, workedMinutes, open,
    late, minutesLate: late ? inAt - start : 0, earlyLeave, minutesEarly: earlyLeave ? end - outAt : 0,
  };
}

// stamp: what data/attendance-store.js stampFields() is given (place, distanceM, source, location, flagReasons) plus, from CI2,
// { placeType, placeName, radiusM, outsideByM }.
export function newSession(time, mode, stamp = null) {
  const l = stamp?.location ?? {};
  return {
    ...blankSession(), in: time,
    placeType: stamp?.placeType ?? placeTypeOf(stamp?.place, mode), placeRef: stamp?.place ?? null, placeName: stamp?.placeName ?? null,
    checkInSource: stamp?.source ?? "manual", lat: l.lat ?? null, lng: l.lng ?? null, accuracyM: l.accuracyM ?? null,
    distanceM: stamp?.distanceM ?? null, radiusM: stamp?.radiusM ?? null, outsideByM: stamp?.outsideByM ?? null, deviceId: stamp?.deviceId ?? null,
    flags: [...(stamp?.flagReasons ?? [])],
  };
}

export function closeSession(session, time, stamp = null) {
  const l = stamp?.location ?? {};
  return {
    ...session, out: time, checkOutSource: stamp?.source ?? "manual",
    outLat: l.lat ?? null, outLng: l.lng ?? null, outAccuracyM: l.accuracyM ?? null, outDistanceM: stamp?.distanceM ?? null,
    outsideByM: session.outsideByM ?? stamp?.outsideByM ?? null,
    flags: [...new Set([...(session.flags ?? []), ...(stamp?.flagReasons ?? [])])],
  };
}

// ---------- RS1: the shift-day ----------
export const MAX_SESSION_MIN = 960;   // 16 h: the default of HR's setting (data/region-settings.js maxSessionMin)
export function sessionSpans(record, shape = null) {
  const night = Boolean(shape?.crossesMidnight);
  let floor = null;
  return sessionsOf(record).map((s) => {
    let i = mins(s.in);
    const o = mins(s.out);
    if (i === null) return { ...s, inRel: null, outRel: null };
    if (night && floor === null && i < shape.opens) i += DAY;
    if (floor !== null) while (i < floor) i += DAY;
    let outRel = null;
    if (o !== null) { outRel = o; while (outRel < i) outRel += DAY; floor = outRel; } else floor = i;
    return { ...s, inRel: i, outRel };
  });
}
export function shiftDaySummary(record, shape = null) {
  const spans = sessionSpans(record, shape).filter((s) => s.inRel !== null);
  let worked = 0, gaps = 0, longest = 0;
  for (let k = 0; k < spans.length; k++) {
    if (spans[k].outRel !== null) worked += spans[k].outRel - spans[k].inRel;
    if (k > 0 && spans[k - 1].outRel !== null) { const g = spans[k].inRel - spans[k - 1].outRel; gaps += g; longest = Math.max(longest, g); }
  }
  const open = spans.find((s) => s.outRel === null) ?? null;
  return {
    spans, count: spans.length, workedMinutes: worked, gapMinutes: gaps, longestGap: longest,
    firstInRel: spans.length ? spans[0].inRel : null, lastOutRel: open || !spans.length ? null : spans[spans.length - 1].outRel, open,
  };
}
export function forgotCheckOut(record, nowRel, maxMin = MAX_SESSION_MIN, shape = null) {
  const open = shiftDaySummary(record, shape).open;
  return Boolean(open) && Number.isFinite(nowRel) && nowRel - open.inRel >= maxMin;
}