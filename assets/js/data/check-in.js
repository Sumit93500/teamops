// data/check-in.js (CI1, 2026-12-07): the dashboard's one Check in / Check out button. Additive: direct-punch.js (QF1), the visits (CV1) and
// the attendance store are what write; this module chooses between them, adds the punch's SOURCE and the (optional) location, and says
// where the day stands.
//
// SOURCE. Every punch has one of PUNCH_SOURCES: "manual" (typed or pressed in the web app), "mobile", "biometric", "integration". A web
// check-in is "manual". It is written as checkInSource / checkOutSource on the attendance record (the record's own `source` field already
// means something else: "punch", "seed" ...). A record with no such field (every record made before CI1) reads as "manual": punchSourceOf()
// derives it at read time, so no stored record changes.
//
// LOCATION. The browser's position is read ONCE, by the page, when the button is pressed (never in the background). What arrives here is
// that reading or nothing: a denied, unavailable or timed-out reading never blocks the punch. A reading is rounded to LOCATION_DECIMALS
// (3 decimals, about 110 m) before it is stored, with its accuracy rounded to 10 m; with no reading the punch is stored with
// "location not captured". Stored as checkInLat / checkInLng / checkInAccuracyM / checkInLocationNote (and checkOut...).
//
// CLIENT VISIT. A client visit is the CV1 visit: a same-day visit named for the client (a today's own visit is used if there is one).
// A client typed by hand is saved as a provisional client (data/clients.js) and flagged for review by the manager or HR.
//
//   punchSourceOf(record, side?)                 -> one of PUNCH_SOURCES
//   roundCoord(n)  locationFields(reading)       -> the rounded numbers, or the "not captured" note
//   checkInChoices(userId)                       -> [{ key, kind: "place" | "client", place?, label }]
//   punchStatus(userId, now?)                    -> where the day stands (see below)
//   checkInFrom(userId, choice, reading?, ...)   -> the punch's answer (ok + record) or a refusal
//   checkOutNow(userId, reading?, ...)           -> the same for a check-out
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { placesFor } from "./locations-store.js";
import { storedRecord, checkInRefusal, checkOutRefusal } from "./attendance-store.js";
import { checkInDirect, checkOutDirect } from "./direct-punch.js";
import { shiftCheckInRefusal, shiftCheckOutRefusal } from "./shift-punch.js";
import { shiftRulesApply } from "./shift-settings.js";
import { visitsFor, COUNTING } from "./visits-store.js";
import { requestVisit, visitCheckIn, visitCheckOut, SITE_MIN, SITE_MAX } from "./visits.js";
import { clientsList, addProvisionalClient, findClient } from "./clients.js";
import { officeNow, addDays, dayNo, toMin, DAY } from "./shift-engine.js";

export const PUNCH_SOURCES = ["manual", "mobile", "biometric", "integration"];
export const LOCATION_DECIMALS = 3;
export const NOT_CAPTURED = "location not captured";
export const NOTICE = "Your location is read once to record where you checked in.";
export const MISSED_DAYS = 7;   // how far back a missing check-out is looked for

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
const extraFor = (reading) => { const l = locationFields(reading); return { source: "manual", location: { lat: l.lat, lng: l.lng, accuracyM: l.accuracyM, note: l.note } }; };

const fail = (error, code) => ({ ok: false, error, code });
const isHome = (place) => place === "homePermanent" || place === "homeTemporary";
const HOME_LABEL = { homePermanent: "Permanent home", homeTemporary: "Temporary home" };

export function checkInChoices(userId) {
  const user = getUser(userId);
  if (!user) return [];
  const list = placesFor(userId).map((p) => ({ key: `place:${p.place}`, kind: "place", place: p.place, label: HOME_LABEL[p.place] ?? p.name.charAt(0).toUpperCase() + p.name.slice(1) }));
  if (hasPermission(user, "visits:request")) list.push({ key: "client", kind: "client", label: "Client visit" });
  return list;
}

const todayVisit = (userId, date) => visitsFor(userId).find((v) => v.dates.includes(date) && COUNTING.includes(v.status)) ?? null;

// the office check-in still open: today's, or yesterday's (a night shift); { date, record } or null
function openRecord(userId, now) {
  for (const date of [now.date, addDays(now.date, -1)]) {
    const r = storedRecord(userId, date);
    if (r?.checkIn && !r.checkOut) return { date, record: r };
  }
  return null;
}
const minutesSince = (date, time, now) => dayNo(now.date) * DAY + now.minutes - (dayNo(date) * DAY + toMin(time));

// The most recent day (before today, within MISSED_DAYS) with a check-in and no check-out that isn't still open: { date, checkIn } or null.
export function missedCheckOut(userId, now = officeNow(), liveDate = null) {   // liveDate: the day whose open check-in is the one being checked out of (not missed)
  for (let k = 1; k <= MISSED_DAYS; k += 1) {
    const date = addDays(now.date, -k);
    if (liveDate === date) continue;
    const r = storedRecord(userId, date);
    if (r?.checkIn && !r.checkOut) return { date, checkIn: r.checkIn };
  }
  return null;
}

// Where the day stands, for the button:
//   { action: "check-out", via: "office" | "visit", since: "HH:MM", date, minutes, place?, siteName? }   a check-in is open
//   { action: "done", checkIn, checkOut }                                                                  both punches made today
//   { action: "check-in", refusal: string | null, visitToday: visit | null }                               a check-in is next (refusal: why not now)
//   { action: "none" }                                                                                     no such person
// plus missed: missedCheckOut() and wrongTime: true once checked out (the correction flow is the answer).
export function punchStatus(userId, now = officeNow()) {
  if (!getUser(userId)) return { action: "none", missed: null };
  const visit = todayVisit(userId, now.date);
  const vday = visit?.days?.[now.date];
  const open = openRecord(userId, now);
  const shift = shiftRulesApply(now.date);
  const outRefusal = open ? (shift ? shiftCheckOutRefusal(userId, now) : checkOutRefusal(userId)) : null;
  const missed = missedCheckOut(userId, now, open && !outRefusal ? open.date : null);
  if (vday?.in && !vday.out) return { action: "check-out", via: "visit", since: vday.in.time, date: now.date, minutes: minutesSince(now.date, vday.in.time, now), siteName: visit.siteName, missed };
  if (open) {
    const refusal = outRefusal;
    if (!refusal) return { action: "check-out", via: "office", since: open.record.checkIn, date: open.date, minutes: minutesSince(open.date, open.record.checkIn, now), place: open.record.checkInPlace ?? null, missed };
  }
  const today = storedRecord(userId, now.date);
  if (today?.checkIn && today.checkOut) return { action: "done", checkIn: today.checkIn, checkOut: today.checkOut, missed };
  if (vday?.in && vday.out) return { action: "done", checkIn: vday.in.time, checkOut: vday.out.time, missed };
  const refusal = shift ? shiftCheckInRefusal(userId, "office", now) : checkInRefusal(userId, "office");
  return { action: "check-in", refusal: refusal ? refusal.error : null, visitToday: visit, missed };
}

// Why a check-in from this choice can't be made right now, or null. A place follows the attendance rules; a client visit is refused only
// when the day already has an office check-in (the visit can't start then).
export function choiceRefusal(userId, choice, now = officeNow()) {
  if (choice?.kind === "client") {
    if (!hasPermission(getUser(userId), "visits:request")) return "You can't ask for visits.";
    return storedRecord(userId, now.date)?.checkIn ? "You already checked in at the office today." : null;
  }
  const shift = shiftRulesApply(now.date);
  const r = shift ? shiftCheckInRefusal(userId, isHome(choice?.place) ? "wfh" : "office", now) : checkInRefusal(userId, isHome(choice?.place) ? "wfh" : "office");
  return r ? r.error : null;
}

// what a visit punch is given: a usable reading, or "unavailable" with the reason (a visit punch needs one or the other)
function visitReading(reading) {
  const l = locationFields(reading);
  if (l.lat === null || (Number(reading?.accuracyM ?? reading?.accuracy) > 200)) return { reading: null, opts: { unavailable: true, reason: NOT_CAPTURED } };
  return { reading: { lat: l.lat, lng: l.lng, accuracyM: Number(reading.accuracyM ?? reading.accuracy) }, opts: {} };
}

// choice: { kind: "place", place } | { kind: "client", clientId? , clientName? }
export function checkInFrom(userId, choice, reading = null, now = officeNow(), token) {
  const user = getUser(userId);
  if (!user) return fail("Your account wasn't found.", "no-employee");
  if (choice?.kind === "client") {
    const why = choiceRefusal(userId, choice, now);
    if (why) return fail(why, "refused");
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
    const v = visitReading(reading);
    const r = visitCheckIn(userId, v.reading, v.opts, now);
    return r.ok ? { ...r, via: "visit", siteName: name, newClient: created, located: v.reading !== null } : r;
  }
  const places = placesFor(userId);
  const place = places.find((p) => p.place === choice?.place) ?? null;
  if (choice?.place && !place) return fail("That place isn't one you may check in from. Choose one of your places.", "not-allowed");
  const r = checkInDirect(userId, isHome(place?.place) ? "wfh" : "office", place?.place, token, now, extraFor(reading));
  return r.ok ? { ...r, via: "office", located: locationFields(reading).lat !== null } : r;
}

export function checkOutNow(userId, reading = null, now = officeNow(), token) {
  const st = punchStatus(userId, now);
  if (st.action !== "check-out") return fail("There is no check-in to check out of.", "no-check-in");
  if (st.via === "visit") {
    const v = visitReading(reading);
    const r = visitCheckOut(userId, v.reading, v.opts, now);
    return r.ok ? { ...r, via: "visit", located: v.reading !== null } : r;
  }
  const r = checkOutDirect(userId, token, now, extraFor(reading));
  return r.ok ? { ...r, via: "office", located: locationFields(reading).lat !== null } : r;
}

// "7h 05m so far" / "45 min so far"
export function soFar(minutes) {
  const m = Math.max(0, Math.round(minutes));
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m} min`;
}