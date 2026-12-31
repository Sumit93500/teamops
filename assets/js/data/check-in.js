// data/check-in.js (CI1, 2026-12-07; CI2 sessions and places): the dashboard's one Check in / Check out button. The attendance store, direct-punch.js
// (QF1) and the visits (CV1) are what write; this module chooses between them, adds the punch's SOURCE and the (optional) location, and says where
// the day stands.
//
// SOURCE. Every punch has one of PUNCH_SOURCES: "manual" (typed or pressed in the web app), "mobile", "biometric", "integration". A web
// check-in is "manual". It is written as checkInSource / checkOutSource on the attendance record (and on its session). A record with no such
// field (every record made before CI1) reads as "manual": punchSourceOf() derives it at read time, so no stored record changes.
//
// LOCATION. The browser's position is read ONCE, by the page, when the button is pressed (never in the background). What arrives here is
// that reading or nothing. RD2-D (R2): a punch with no usable reading (denied, unavailable or timed out) is REFUSED, check-in and check-out,
// office, home, temporary place and client visit alike (code "no-location"), and so is one outside the place's radius ("outside"), in every
// place mode: judgePunch(..., strict). Nothing is stored on a refusal. (Before RD2-D only "block" refused, and only a check-in; a
// reading that was missing was stored as "location not captured".) A reading is rounded to LOCATION_DECIMALS
// (3 decimals, about 110 m) before it is stored, with its accuracy rounded to 10 m; with no reading the punch is stored with
// "location not captured". CI2: the distance to the place is worked out from the FULL reading (data/saved-places.js judgePunch) and only
// the distance and the rounded point are stored.
//
// CI2, SESSIONS. A day may hold several check-ins (data/day-sessions.js): Check in again after a Check out. Not while one is open, not more
// than the day's maximum (an HR setting), and a second press within TAP_GAP_MS of the last punch is ignored with a plain message.
//
// CI2, PLACES. Five types: Head office, Branch office (the person's own office, plus the offices HR added for them), Client visit (CV1),
// Home (only when HR turned it on for the person) and a Temporary place (requested by the person, approved by the manager, only inside its
// dates). The first check-in at a Home or Temporary place with no saved location saves it (data/saved-places.js) for HR to check.
//
//   punchSourceOf(record, side?)                 -> one of PUNCH_SOURCES
//   roundCoord(n)  locationFields(reading)       -> the rounded numbers, or the "not captured" note
//   checkInChoices(userId, date?)                -> [{ key, kind: "place" | "client", place?, type, label, hint, disabled }]
//   punchStatus(userId, now?)                    -> where the day stands (see below)
//   todaySessions(userId, now?)                  -> the hero's "Today" timeline: daySummary() with each session's place in words
//   checkInFrom(userId, choice, reading?, ...)   -> the punch's answer (ok + record) or a refusal
//   checkOutNow(userId, reading?, ...)           -> the same for a check-out
//   placeCheck(userId, choice, reading, now?)    -> RT4a: "Check where I am": where a reading is against the chosen place (saved-places.js placeWhere)
// RT4a: in "block" mode a check-in with no usable location is refused (code "no-location"); a check-out is never refused, only flagged.
// RD2-D (R3, R4): THE PUNCH WINDOW (data/punch-window.js). Every punch, any session, any role, is allowed only from the shift's early check-in
// allowance to the shift's END (a night shift's is the next morning): before it "Check-in opens at HH:MM." (code "too-early"), after it
// "Your shift ended at HH:MM. If you missed a check-out, ask for a fix." (code "shift-over"). A session still open at the end is NOT closed:
// punchStatus says "closed" and the day is fixed by a regularization. A day off, holiday, leave, and the old rules (no shift) keep their own
// checks (R6). Daily figures still come from the sessions (R5: late = the first check-in, worked = the sessions' sum; data/shift-engine.js).
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { placesFor } from "./locations-store.js";
import { getOffice } from "./offices-store.js";
import { storedRecord, checkOutRefusal, checkInRefusal, putVisitSession } from "./attendance-store.js";
import { checkInDirect, checkOutDirect } from "./direct-punch.js";
import { shiftCheckInRefusal, shiftCheckOutRefusal } from "./shift-punch.js";
import { shiftRulesApply } from "./shift-settings.js";
import { visitsFor, visitOnDate, COUNTING } from "./visits-store.js";
import { requestVisit, visitCheckIn, visitCheckOut, SITE_MIN, SITE_MAX } from "./visits.js";
import { clientsList, addProvisionalClient, findClient } from "./clients.js";
import { officeNow, addDays, dayNo, toMin, hhmm, DAY } from "./shift-engine.js";
import { sessionsOf, openSessionOf, daySummary } from "./day-sessions.js";
import { savedChoices, judgePunch, saveCapture, placeByRef, placeWhere, NO_LOCATION_REFUSAL, NO_LOCATION_OUT } from "./saved-places.js";
import { placeSettings, maxSessions } from "./place-settings.js";
import { shiftDayFor } from "./shift-days.js";   // RD2-D
import { shiftWindowOn, phaseOf, OPENS_AT, SHIFT_OVER } from "./punch-window.js";   // RD2-D

export const PUNCH_SOURCES = ["manual", "mobile", "biometric", "integration"];
export const LOCATION_DECIMALS = 3;
export const NOT_CAPTURED = "location not captured";
export const NOTICE = "Your location is read once to record where you checked in.";
// RT4a: the card's line now that "Check where I am" reads it too (NOTICE stays for the pages that show it)
export const NOTICE_WHERE = "Your location is read only on a press, to record your check-in.";
export const WHERE_FRESH_MS = 120000;   // RT4a: a Check where I am reading younger than this is used by the Check in press
export const MISSED_DAYS = 7;   // how far back a missing check-out is looked for
export const TAP_GAP_MS = 60000;   // CI2: a second press within a minute of the last punch is ignored
export const TYPE_LABEL = { head: "Head office", branch: "Branch office", client: "Client visit", home: "Home", temporary: "Temporary place" };
export const VISIT_ACCURACY_M = 200;   // a visit punch's reading must be this good (RD2-D: a worse one is refused, no longer kept for the manager's OK)

export function punchSourceOf(record, side = "checkIn") {
  const s = record?.[`${side}Source`];
  return PUNCH_SOURCES.includes(s) ? s : "manual";
}

export const roundCoord = (n) => Math.round(Number(n) * 10 ** LOCATION_DECIMALS) / 10 ** LOCATION_DECIMALS;
// reading: { lat, lng, accuracyM } from the browser, or null / anything unusable
export function locationFields(reading) {
  const lat = Number(reading?.lat), lng = Number(reading?.lng), acc = Number(reading?.accuracyM ?? reading?.accuracy);
  if (!reading || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return { lat: null, lng: null, accuracyM: null, note: NOT_CAPTURED };
  return { lat: roundCoord(lat), lng: roundCoord(lng), accuracyM: Number.isFinite(acc) ? Math.max(10, Math.round(acc / 10) * 10) : null, note: null };
}
const extraFor = (reading, judged = null) => {
  const l = locationFields(reading);
  return { source: "manual", location: { lat: l.lat, lng: l.lng, accuracyM: l.accuracyM, note: l.note }, ...(judged ? { ...judged, distanceM: judged.distanceM } : {}) };
};

/** @returns {import("./types.js").Fail} */
const fail = (error, code) => ({ ok: false, error, code });
const isHomeRef = (ref) => ref === "home" || ref === "homePermanent" || String(ref ?? "").startsWith("temp:");
const officeType = (p) => (p.place === "head" || p.place === "branch" ? p.place : getOffice(String(p.place).slice(7))?.type ?? "branch");

// The picker: the person's offices (own, the extra ones HR added, and for the Admin every active office), Home and today's temporary places
// (data/saved-places.js savedChoices), then Client visit. Each with its type (the icon and colour), a hint line and whether it can be used now.
export function checkInChoices(userId, date = officeNow().date) {
  const user = getUser(userId);
  if (!user) return [];
  const radius = placeSettings().radius.office;
  const list = placesFor(userId).filter((p) => !["homePermanent", "homeTemporary"].includes(p.place)).map((p) => {
    const type = officeType(p);
    const label = p.name.charAt(0).toUpperCase() + p.name.slice(1);
    return { key: `place:${p.place}`, kind: "place", place: p.place, type, label, hint: `${label === TYPE_LABEL[type] ? "" : `${TYPE_LABEL[type]}, `}${radius ?? p.radiusM} m radius`, disabled: false };
  });
  for (const s of savedChoices(userId, date)) list.push({ key: `place:${s.ref}`, kind: "place", place: s.ref, type: s.type, label: s.name, hint: s.hint, disabled: s.disabled });
  if (hasPermission(user, "visits:request")) list.push({ key: "client", kind: "client", type: "client", label: "Client visit", hint: "A visit your manager assigned, or a client you name", disabled: false });
  return list;
}

const todayVisit = (userId, date) => visitsFor(userId).find((v) => v.dates.includes(date) && COUNTING.includes(v.status)) ?? null;

// the office or place session still open: today's, or yesterday's (a night shift); { date, record, session } or null
function openRecord(userId, now) {
  for (const date of [now.date, addDays(now.date, -1)]) {
    const r = storedRecord(userId, date);
    const s = r?.checkIn ? openSessionOf(r) : null;
    if (s && !String(s.placeRef ?? "").startsWith("visit:")) return { date, record: r, session: s };
  }
  return null;
}
const minutesSince = (date, time, now) => dayNo(now.date) * DAY + now.minutes - (dayNo(date) * DAY + toMin(time));

// The most recent day (before today, within MISSED_DAYS) with a check-in and no check-out that isn't still open: { date, checkIn } or null.
// CI2: per session: the open session's own check-in.
export function missedCheckOut(userId, now = officeNow(), liveDate = null) {   // liveDate: the day whose open check-in is the one being checked out of (not missed)
  for (let k = 1; k <= MISSED_DAYS; k += 1) {
    const date = addDays(now.date, -k);
    if (liveDate === date) continue;
    const r = storedRecord(userId, date);
    if (r?.checkIn && !r.checkOut) return { date, checkIn: openSessionOf(r)?.in ?? r.checkIn };
  }
  return null;
}

// The day's timeline: every session of today's record (a client visit's own punches when the day has no record), with the place in words.
export function todaySessions(userId, now = officeNow()) {
  const record = storedRecord(userId, now.date);
  const v = visitOnDate(userId, now.date);
  let base = record;
  if (!record?.checkIn && v?.day?.in) base = { checkIn: v.day.in.time, checkOut: v.day.out?.time ?? null, sessions: [visitSession(v)] };
  const summary = daySummary(base, { nowMin: now.minutes });
  return { ...summary, sessions: summary.sessions.map((s) => ({ ...s, type: s.placeType ?? "head", name: nameOfSession(userId, s) })) };
}
function nameOfSession(userId, s) {
  if (s.placeName) return s.placeName;
  const ref = String(s.placeRef ?? "");
  if (ref === "head" || ref === "branch") return placesFor(userId).find((p) => p.place === ref)?.name ?? TYPE_LABEL[ref];
  if (ref.startsWith("office:")) return getOffice(ref.slice(7))?.name ?? "Office";
  if (isHomeRef(ref)) return placeByRef(userId, ref)?.name ?? "Home";
  return s.placeType ? TYPE_LABEL[s.placeType] : "Office";
}

// ---------- RD2-D: the punch window ----------
const OFF_STATUS = ["holiday", "weekly-off", "weekend", "on-leave", "left", "not-joined", "no-data"];
// a day with nothing to punch for (its own refusal speaks, as before: R6)
function offDay(userId, date, now) {
  const d = shiftDayFor(userId, date, now);
  return !d || (!d.checkIn && OFF_STATUS.includes(d.status));
}
// The window a check-in now falls under: yesterday's night shift while its window is open, else today's. null when none applies.
function inWindow(userId, now) {
  const y = shiftWindowOn(userId, addDays(now.date, -1));
  if (y?.crossesMidnight && phaseOf(y, now) === "open" && !offDay(userId, y.date, now)) return { win: y, phase: "open" };
  const t = shiftWindowOn(userId, now.date);
  if (!t || offDay(userId, t.date, now)) return null;
  return { win: t, phase: phaseOf(t, now) };
}
// Why a check-in (any session) can't be made now for the window, or null.
function windowRefusal(userId, now) {
  const w = inWindow(userId, now);
  if (!w || w.phase === "open") return null;
  return w.phase === "before" ? fail(OPENS_AT(hhmm(w.win.opens)), "too-early") : { ...fail(SHIFT_OVER(hhmm(w.win.closes)), "shift-over"), ended: hhmm(w.win.closes) };
}
// A check-out of a session opened on `date`: refused once that day's shift window has closed (R4: it is then a missed check-out).
function outWindowRefusal(userId, date, now) {
  const w = shiftWindowOn(userId, date);
  return w && phaseOf(w, now) === "after" ? { ...fail(SHIFT_OVER(hhmm(w.closes)), "shift-over"), ended: hhmm(w.closes) } : null;
}

// Where the day stands, for the button:
//   { action: "check-out", via: "office" | "visit", since: "HH:MM", date, minutes, place?, siteName? }   a session is open
//   { action: "check-in", refusal: string | null, visitToday: visit | null, again: boolean, lastOut }     a check-in is next (refusal: why not now;
//                                                                                                        again: the day already has sessions;
//                                                                                                        lastOut: the day's last check-out, or null)
//   { action: "done", checkIn, checkOut }                                                                  the day's last session is closed and no
//                                                                                                        other can start (the most a day allows)
//   { action: "none" }                                                                                     no such person
//   { action: "closed", reason, ended, open, date, since?, via?, placeName?, siteName?, again, lastOut }   RD2-D: the shift's window has closed
//                                                                                                        (open: a session is still open: a
//                                                                                                        missed check-out, fixed by a request)
// plus missed: missedCheckOut().
export function punchStatus(userId, now = officeNow()) {
  if (!getUser(userId)) return { action: "none", missed: null };
  const visit = todayVisit(userId, now.date);
  const vday = visit?.days?.[now.date];
  const open = openRecord(userId, now);
  const shift = shiftRulesApply(now.date);
  const outRefusal = open ? (shift ? shiftCheckOutRefusal(userId, now) : checkOutRefusal(userId)) : null;
  // RD2-D (R3, R4): a session still open when its shift's window closed stays open: a missed check-out, not a check-out
  const visitOver = vday?.in && !vday.out ? outWindowRefusal(userId, now.date, now) : null;
  const officeOver = !visitOver && open && !outRefusal ? outWindowRefusal(userId, open.date, now) : null;
  const missed = missedCheckOut(userId, now, open && !outRefusal && !officeOver ? open.date : null);
  if (visitOver) return { action: "closed", reason: visitOver.error, ended: visitOver.ended, open: true, date: now.date, since: vday.in.time, via: "visit", siteName: visit.siteName, again: false, lastOut: null, missed };
  if (officeOver) return { action: "closed", reason: officeOver.error, ended: officeOver.ended, open: true, date: open.date, since: open.session.in, via: "office", placeName: nameOfSession(userId, open.session), again: false, lastOut: null, missed };
  if (vday?.in && !vday.out) return { action: "check-out", via: "visit", since: vday.in.time, date: now.date, minutes: minutesSince(now.date, vday.in.time, now), siteName: visit.siteName, missed };
  if (open && !outRefusal) return { action: "check-out", via: "office", since: open.session.in, date: open.date, minutes: minutesSince(open.date, open.session.in, now), place: open.session.placeRef ?? open.record.checkInPlace ?? null, placeName: nameOfSession(userId, open.session), missed };
  const today = storedRecord(userId, now.date);
  const count = sessionsOf(today).length || (vday?.in ? 1 : 0);
  const refusal = shift ? shiftCheckInRefusal(userId, "office", now, true) : checkInRefusal(userId, "office", true);
  const lastOut = today?.checkOut ?? vday?.out?.time ?? null;
  if (count > 0 && count >= maxSessions() && lastOut) return { action: "done", checkIn: today?.checkIn ?? vday?.in?.time, checkOut: lastOut, missed };
  const win = windowRefusal(userId, now);   // RD2-D
  if (win?.code === "shift-over") return { action: "closed", reason: win.error, ended: win.ended, open: false, date: now.date, again: count > 0, lastOut: count > 0 ? lastOut : null, missed };
  if (win) return { action: "check-in", refusal: win.error, visitToday: count > 0 ? null : visit, again: count > 0, lastOut: count > 0 ? lastOut : null, missed };
  return { action: "check-in", refusal: refusal ? refusal.error : null, visitToday: count > 0 ? null : visit, again: count > 0, lastOut: count > 0 ? lastOut : null, missed };
}

// Why a check-in from this choice can't be made right now, or null. A place follows the attendance rules; a client visit can't start while
// another session is open, nor on a day whose visit is already over.
export function choiceRefusal(userId, choice, now = officeNow()) {
  if (choice?.kind === "client") {
    if (!hasPermission(getUser(userId), "visits:request")) return "You can't ask for visits.";
    const win = windowRefusal(userId, now);   // RD2-D
    if (win) return win.error;
    const open = openRecord(userId, now);
    if (open && open.date === now.date) return `You already checked in at ${["head", "branch"].includes(open.session.placeType) ? "the office" : nameOfSession(userId, open.session)} today: check out first.`;
    const v = todayVisit(userId, now.date);
    if (v?.days?.[now.date]?.out) return `Today's visit to ${v.siteName} is already checked out.`;
    if (sessionsOf(storedRecord(userId, now.date)).length >= maxSessions()) return "You have checked in the most times a day allows.";
    return null;
  }
  if (choice?.disabled) return choice.hint;
  const win = windowRefusal(userId, now);   // RD2-D
  if (win) return win.error;
  const shift = shiftRulesApply(now.date);
  const r = shift ? shiftCheckInRefusal(userId, isHomeRef(choice?.place) ? "wfh" : "office", now, true) : checkInRefusal(userId, isHomeRef(choice?.place) ? "wfh" : "office", true);
  return r ? r.error : null;
}

// CI2: the last punch of today (any session, the visit's too), as an instant: from the records' own history.
function lastPunchMs(userId, date) {
  const r = storedRecord(userId, date);
  const times = (r?.history ?? []).filter((h) => h.action === "checked-in" || h.action === "checked-out").map((h) => Date.parse(h.at));
  // a visit punch counts only while it stands (one the manager rejected was taken back: a new one may follow at once)
  const v = todayVisit(userId, date), vd = v?.days?.[date];
  for (const h of v?.history ?? []) if ((h.action === "check-in" && vd?.in) || (h.action === "check-out" && vd?.out)) times.push(Date.parse(h.at));
  const ok = times.filter(Number.isFinite);
  return ok.length ? Math.max(...ok) : null;
}
// A press counts as the same tap when it comes within TAP_GAP_MS of the last punch AND in the same or the next office minute (a punch made for
// another time, as a test clock does, is never taken for a repeat).
function tooSoon(userId, date, now) {
  const last = lastPunchMs(userId, date);
  if (last === null) return null;
  const at = officeNow(last), gap = Date.now() - last, step = now.minutes - at.minutes;
  return at.date === now.date && gap >= 0 && gap < TAP_GAP_MS && step >= 0 && step <= 1 ? fail("You punched less than a minute ago, so this press was ignored. Wait a moment and try again.", "too-soon") : null;
}

// what a visit punch is given: a usable reading. RD2-D (R2): with none, or one worse than VISIT_ACCURACY_M, the punch is refused (before RD2-D
// it went through as "unavailable", for the manager's OK).
function visitReading(reading, side = "checkIn") {
  const l = locationFields(reading);
  if (l.lat === null) return { refusal: fail(side === "checkOut" ? NO_LOCATION_OUT : NO_LOCATION_REFUSAL, "no-location") };
  const acc = Number(reading?.accuracyM ?? reading?.accuracy);
  if (acc > VISIT_ACCURACY_M) return { refusal: fail(`Your location is only accurate to about ${Math.round(acc)} m. A visit punch needs ${VISIT_ACCURACY_M} m or better: try again outdoors or near a window.`, "inaccurate") };
  return { reading: { lat: l.lat, lng: l.lng, accuracyM: Number.isFinite(acc) ? acc : null }, opts: {} };
}
// A client visit's punches as a session of the day (data/day-sessions.js).
function visitSession(v) {
  const pin = v.day.in, pout = v.day.out;
  return {
    in: pin.time, out: pout?.time ?? null, placeType: "client", placeRef: `visit:${v.id}`, placeName: v.siteName, checkInSource: "manual", checkOutSource: pout ? "manual" : null,
    lat: pin.lat === null ? null : roundCoord(pin.lat), lng: pin.lng === null ? null : roundCoord(pin.lng), accuracyM: pin.accuracy ?? null, distanceM: null,
    outLat: pout?.lat == null ? null : roundCoord(pout.lat), outLng: pout?.lng == null ? null : roundCoord(pout.lng), outAccuracyM: pout?.accuracy ?? null, outDistanceM: null,
    radiusM: null, outsideByM: null, deviceId: null, flags: [...new Set([...(pin.needsOk && !pin.okBy ? ["no-location"] : []), ...(pout?.needsOk && !pout.okBy ? ["no-location"] : [])])],
  };
}
// keeps today's visit as a session of the day's record, when the day has one (an office or place session too)
function mirrorVisit(userId, date) {
  const v = visitOnDate(userId, date);
  if (v?.day?.in) putVisitSession(userId, date, visitSession(v));
}

// choice: { kind: "place", place } | { kind: "client", clientId? , clientName? }
export function checkInFrom(userId, choice, reading = null, now = officeNow(), token) {
  const user = getUser(userId);
  if (!user) return fail("Your account wasn't found.", "no-employee");
  // a press while a session is open gets that refusal (below), not the one-minute rule
  const vNow = todayVisit(userId, now.date)?.days?.[now.date];
  const soon = openRecord(userId, now) || (vNow?.in && !vNow.out) ? null : tooSoon(userId, now.date, now);
  if (soon) return soon;
  const win = windowRefusal(userId, now);   // RD2-D (R3): every check-in, the day's later sessions too
  if (win) return win;
  if (choice?.kind === "client") {
    const why = choiceRefusal(userId, choice, now);
    if (why) return fail(why, "refused");
    const v = visitReading(reading);   // RD2-D (R2): before the visit or a new client is written
    if (v.refusal) return v.refusal;
    const mine = todayVisit(userId, now.date);
    let name = null, created = false;
    if (mine) name = mine.siteName;
    else {
      const picked = choice.clientId ? clientsList().find((c) => c.id === choice.clientId) : null;
      name = (picked?.name ?? String(choice.clientName ?? "")).replace(/\s+/g, " ").trim();
      if (name.length < SITE_MIN) return fail("Pick a client, or type the client's name.", "client");
      if (name.length > SITE_MAX) return fail(`The name can be ${SITE_MAX} characters at most.`, "client");
      if (!findClient(name)) { const added = addProvisionalClient(userId, name); if (!added.ok) return added; created = added.created; }
      const made = requestVisit(userId, { kind: "client", siteName: name, purpose: `Client visit: ${name}`, sameDay: true }, now);
      if (!made.ok) return made;
    }
    const r = visitCheckIn(userId, v.reading, v.opts, now);
    if (r.ok) mirrorVisit(userId, now.date);
    return r.ok ? { ...r, via: "visit", siteName: name, newClient: created, located: v.reading !== null } : r;
  }
  const options = checkInChoices(userId, now.date);
  const picked = options.find((c) => c.place === choice?.place) ?? null;
  if (choice?.place && !picked) return fail("That place isn't one you may check in from. Choose one of your places.", "not-allowed");
  if (picked?.disabled) return fail(picked.hint, "not-allowed");
  const ref = picked?.place ?? options.find((c) => c.kind === "place" && !c.disabled)?.place ?? null;
  if (locationFields(reading).lat === null) return fail(NO_LOCATION_REFUSAL, "no-location");   // RD2-D (R2)
  const judged = ref ? judgePunch(userId, ref, reading, "checkIn", now.date, true) : { ok: true, extra: {}, capture: null };
  if (!judged.ok) return judged;
  const r = checkInDirect(userId, isHomeRef(ref) ? "wfh" : "office", ref, token, now, extraFor(reading, judged.extra));
  if (!r.ok) return r;
  const saved = judged.capture ? saveCapture(userId, ref, judged.capture, now.date) : null;
  mirrorVisit(userId, now.date);
  return { ...r, via: "office", located: locationFields(reading).lat !== null, captured: Boolean(saved?.ok && judged.capture), outsideByM: judged.extra.outsideByM ?? null, flags: judged.extra.flagReasons ?? [] };
}

export function checkOutNow(userId, reading = null, now = officeNow(), token) {
  const st = punchStatus(userId, now);
  if (st.action === "closed" && st.open) return fail(st.reason, "shift-over");   // RD2-D (R3, R4)
  if (st.action !== "check-out") return fail("There is no check-in to check out of.", "no-check-in");
  const soon = tooSoon(userId, st.date, now);
  if (soon) return soon;
  if (st.via === "visit") {
    const v = visitReading(reading, "checkOut");   // RD2-D (R2)
    if (v.refusal) return v.refusal;
    const r = visitCheckOut(userId, v.reading, v.opts, now);
    if (r.ok) mirrorVisit(userId, now.date);
    return r.ok ? { ...r, via: "visit", located: v.reading !== null } : r;
  }
  if (locationFields(reading).lat === null) return fail(NO_LOCATION_OUT, "no-location");   // RD2-D (R2)
  const judged = st.place ? judgePunch(userId, st.place, reading, "checkOut", st.date, true) : { ok: true, extra: {} };
  if (!judged.ok) return judged;   // RD2-D: refused outside the place (before, a check-out always went on)
  const r = checkOutDirect(userId, token, now, extraFor(reading, judged.extra));
  return r.ok ? { ...r, via: "office", located: locationFields(reading).lat !== null } : r;
}

// RT4a: "Check where I am": the chosen place against a reading, nothing stored. A client visit has no fixed place.
export function placeCheck(userId, choice, reading, now = officeNow()) {
  if (!choice) return { state: "unknown", name: null };
  if (choice.kind === "client") return { state: "client", name: choice.label ?? TYPE_LABEL.client };
  return placeWhere(userId, choice.place, reading, now.date);
}

// "7h 05m so far" / "45 min so far"
export function soFar(minutes) {
  const m = Math.max(0, Math.round(minutes));
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m} min`;
}