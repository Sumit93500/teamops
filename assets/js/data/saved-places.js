// data/saved-places.js (CI2): the places a person checks in from besides the offices (their permanent Home and approved Temporary
// places), the review of a newly saved location, and the requests that change one. Docs: docs/check-in.md.
//
// "officeos:saved-places" { version: 1, nextPlace, nextChange, places: [...], changes: [...] }, read through pureBox.
//   place   { id "PL-n", userId, type "home" | "temporary", name, lat, lng (5 decimals; null until captured), accuracyM,
//             state "pending" (a temporary place waiting for the manager) | "approved" (nothing saved yet) | "saved" | "voided"
//             (HR rejected the point) | "declined" | "cancelled", from, to, reason, managerId, stage, capturedAt,
//             review null | { how "first-capture" | "pinned", status "waiting" | "confirmed" | "rejected", at, by, note }, history }
//   change  { id "PC-n", userId, placeId (a place id, or "home" for a Home saved before CI2), placeType, placeName, reason,
//             status "waiting-manager" | "waiting-it" | "armed" | "done" | "rejected" | "cancelled", managerId, stage, itRequestId,
//             armedUntil, from { lat, lng } | null, to { lat, lng } | null, note, createdAt, history }
// A session's placeRef is "home" or "temp:PL-n".
//
// NOBODY EDITS A SAVED PLACE DIRECTLY. A point is written only by (1) the first capture at a check-in, when none is saved (or a change
// request armed a new capture), (2) completing an approved change request, (3) an edit by someone who may manage places, never their own.
import { pureBox, distanceM, coordsProblem } from "./places.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf } from "./reporting.js";
import { createChain } from "./approval-chain.js";
import { approverFor, noteEscalatedDecision, localDay } from "./approvers.js";   // MG1
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent
import { homeOf, isHomeEligible, placesFor } from "./locations-store.js";
import { placeSettings, mayManagePlaces, temporaryMaxDays } from "./place-settings.js";
import { flagSessions } from "./attendance-store.js";
import { openPlaceChangeRequest, closePlaceChangeRequest } from "./it-desk.js";
import { logEvent } from "./audit-trail.js";
import { officeNow, addDays, dayNo } from "./shift-engine.js";
import { remove } from "../core/storage.js";
import { dayText, rangeText, monthText, daysText as dayList } from "./day-text.js";   // QA-FIX 37: dates in messages as the pages write them

export const CAPTURE_ACCURACY_M = 50;    // the first capture needs a reading this good or better
export const ARM_DAYS = 7;
export const TEMP_MAX_DAYS = 180;
export const SAVE_DECIMALS = 5;
export const OPEN_CHANGE = ["waiting-manager", "waiting-it", "armed"];
// RT4a: a check-in refused in "block" mode for want of a location (the card adds the link to the regularisation request)
export const NO_LOCATION_REFUSAL = "Turn on location to check in here, or ask for a regularisation.";
export const NO_LOCATION_OUT = "Turn on location to check out, or ask for a regularisation.";   // RD2-D: a check-out needs it too

const KEY = "saved-places";
const store = pureBox(KEY, 1, () => ({ nextPlace: 1, nextChange: 1, places: [], changes: [] }), (b) => Array.isArray(b.places) && Array.isArray(b.changes));
const copy = (v) => JSON.parse(JSON.stringify(v));
/** @returns {import("./types.js").Fail} */
const fail = (error, field, code) => ({ ok: false, error, ...(field ? { field } : {}), ...(code ? { code } : {}) });
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const iso = () => new Date().toISOString();
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const round5 = (n) => Math.round(Number(n) * 10 ** SAVE_DECIMALS) / 10 ** SAVE_DECIMALS;
const pointWords = (p) => (p && p.lat !== null && p.lat !== undefined ? `${p.lat}, ${p.lng}` : "none");
const note = (row, by, action, text = "", extra = {}) => { row.history.push({ at: iso(), byUserId: by, action, note: text, ...extra }); };
const chain = createChain("users:edit", "places");   // the manager (MG1: the live route, data/approvers.js), else HR / an Admin
const asRequest = (row) => ({ userId: row.userId, managerId: row.managerId, sentOn: localDay(row.requestedAt ?? row.createdAt ?? null), workflow: row.workflow });
export const placeRoute = (row) => chain.routeOf(asRequest(row));   // MG1

// ---------- reading places ----------
export const allSavedPlaces = () => copy(store.read().places);
export const refOf = (place) => (place.type === "home" ? "home" : `temp:${place.id}`);

// A Home set before CI2 (data/locations-store.js, typed on My locations) is the person's saved Home until it is changed here.
function legacyHome(userId) {
  const h = homeOf(userId).permanent;
  return h ? { id: "home", userId, type: "home", name: "Home", lat: h.lat, lng: h.lng, accuracyM: null, state: "saved", from: null, to: null, reason: "", managerId: null, stage: null, capturedAt: h.setAt, review: null, history: [] } : null;
}
export function homePlaceOf(userId) {
  const row = store.read().places.find((p) => p.userId === userId && p.type === "home");
  return row ? copy(row) : legacyHome(userId);
}
export const temporaryPlacesOf = (userId) => copy(store.read().places.filter((p) => p.userId === userId && p.type === "temporary"));
const inDate = (p, date) => p.from <= date && date <= p.to;
// The temporary places offered on a date: approved by the manager and inside their dates (they stop by themselves after the end date).
export const usableTemporary = (userId, date = officeNow().date) => temporaryPlacesOf(userId).filter((p) => ["approved", "saved", "voided"].includes(p.state) && inDate(p, date));

export function placeById(userId, id) {
  if (id === "home") return homePlaceOf(userId);
  const row = store.read().places.find((p) => p.id === id && p.userId === userId);
  return row ? copy(row) : null;
}
export function placeByRef(userId, ref) {
  if (ref === "home" || ref === "homePermanent") return homePlaceOf(userId);
  const m = /^temp:(.+)$/.exec(String(ref ?? ""));
  return m ? placeById(userId, m[1]) : null;
}

// ---------- changes, as they read now (an armed capture lapses after ARM_DAYS; reading writes nothing) ----------
const lapsed = (c, date) => c.status === "armed" && c.armedUntil < date;
const readChange = (c, date) => (lapsed(c, date) ? { ...c, status: "expired" } : c);
export const allPlaceChanges = (date = officeNow().date) => copy(store.read().changes.map((c) => readChange(c, date)));
export const placeChangesOf = (userId, date) => allPlaceChanges(date).filter((c) => c.userId === userId);
export const openChangeFor = (userId, placeId, date) => placeChangesOf(userId, date).find((c) => c.placeId === placeId && OPEN_CHANGE.includes(c.status)) ?? null;
const armedFor = (userId, placeId, date) => placeChangesOf(userId, date).find((c) => c.placeId === placeId && c.status === "armed") ?? null;

export const CHANGE_WORDS = {
  "waiting-manager": "Waiting for your manager",
  "waiting-it": "Approved: waiting for IT to set the new location",
  armed: "Check in there within 7 days to capture the new location",
  done: "Done: the new location is set",
  rejected: "Not approved",
  cancelled: "Cancelled",
  expired: "The 7 days passed without a check-in: ask again",
};

// ---------- the picker's saved places ----------
// -> [{ ref, id, type, name, hint, disabled, reason }] : Home (only when HR enabled it), then today's temporary places
export function savedChoices(userId, date = officeNow().date) {
  const settings = placeSettings();
  const out = [];
  const entry = (p, ref, name, id) => {
    const radius = settings.radius[p ? p.type : "home"];
    const armed = id ? armedFor(userId, id, date) : null;
    const open = id ? openChangeFor(userId, id, date) : null;
    let hint = `Saved, ${radius} m radius`, disabled = false;
    if (armed) hint = "A new location will be captured";
    else if (!p || p.state === "approved") hint = "Not saved yet, will be captured";
    else if (p.state === "voided") { hint = open ? "Waiting for approval" : "Location rejected: ask for a change"; disabled = true; }
    else if (open) hint = `Saved, ${radius} m radius. Change waiting for approval`;
    else if (p.review?.status === "waiting") hint = `Saved, ${radius} m radius. Waiting for HR's check`;
    out.push({ ref, id, type: p ? p.type : "home", name, hint, disabled });
  };
  if (isHomeEligible(userId)) { const h = homePlaceOf(userId); entry(h, "home", "Home", h?.id ?? null); }
  for (const p of usableTemporary(userId, date)) if (p.origin !== "self" || isHomeEligible(userId)) entry(p, refOf(p), p.name, p.id);   // TE1: a self-set one needs the switch
  return out;
}

// ---------- the punch ----------
// What a punch from a place means. ref: "home", "temp:PL-n", or an office's placesFor() id ("head", "branch", "office:OFF-n").
// reading: the browser's FULL-precision { lat, lng, accuracyM } or null. side: "checkIn" | "checkOut".
// -> { ok, extra: { placeType, placeName, radiusM, distanceM, outsideByM, flagReasons }, capture: null | { lat, lng, accuracyM } }
//    or a refusal. The reading itself is never stored.
// RD2-D (R2): strict (the app's punch, data/check-in.js): every mode refuses a punch, check-in AND check-out, with no usable location or outside
//    the place's radius; nothing is let through with a flag. Without strict (older callers) the modes work as before.
export function judgePunch(userId, ref, reading, side = "checkIn", date = officeNow().date, strict = false) {
  const settings = placeSettings();
  const lat = Number(reading?.lat), lng = Number(reading?.lng), acc = Number(reading?.accuracyM ?? reading?.accuracy);
  const read = Boolean(reading) && !coordsProblem(lat, lng);
  const extra = { placeType: null, placeName: null, radiusM: null, distanceM: null, outsideByM: null, flagReasons: [] };
  let point = null, type = null, name = null, radius = null;
  if (ref === "home" || ref === "homePermanent" || String(ref ?? "").startsWith("temp:")) {
    const place = placeByRef(userId, ref);
    type = String(ref).startsWith("temp:") ? "temporary" : "home";
    if (type === "home" && !isHomeEligible(userId)) return fail("Checking in from home isn't on for you: ask HR.", null, "not-allowed");
    if (type === "temporary") {
      if (!place || !["approved", "saved", "voided"].includes(place.state)) return fail("That place isn't one you may check in from. Choose one of your places.", null, "not-allowed");
      if (place.origin === "self" && !isHomeEligible(userId)) return fail("Working from home isn't allowed for you any more: ask HR.", null, "not-allowed");   // TE1 (CI3)
      if (side === "checkIn" && !inDate(place, date)) return fail(`${place.name} is approved from ${dayText(place.from)} to ${dayText(place.to)} only.`, null, "expired");
    }
    name = type === "home" ? "Home" : place.name;
    radius = settings.radius[type];
    const armed = place ? armedFor(userId, place.id, date) : null;
    if (side === "checkIn" && place?.state === "voided" && !armed) return fail(`The saved location of ${name} was rejected. Ask for a location change first.`, null, "voided");
    const needsCapture = side === "checkIn" && (!place || place.state === "approved" || Boolean(armed));
    Object.assign(extra, { placeType: type, placeName: name, radiusM: radius });
    if (needsCapture) {
      if (!read && (strict || (side === "checkIn" && settings.mode[type] === "block"))) return fail(NO_LOCATION_REFUSAL, null, "no-location");   // RT4a; RD2-D strict
      if (!read) { extra.flagReasons.push("no-location"); return { ok: true, extra, capture: null }; }
      if (!Number.isFinite(acc) || acc > CAPTURE_ACCURACY_M) return fail(`Your location is only accurate to about ${Number.isFinite(acc) ? Math.round(acc) : "?"} m. Saving this place needs ${CAPTURE_ACCURACY_M} m or better: try again outdoors or near a window.`, null, "inaccurate");
      extra.distanceM = 0;
      return { ok: true, extra, capture: { lat: round5(lat), lng: round5(lng), accuracyM: Math.round(acc) } };
    }
    point = place && place.lat !== null ? place : null;
  } else {
    const office = placesFor(userId).find((p) => p.place === ref) ?? null;
    if (!office) return { ok: true, extra: { ...extra, placeName: null }, capture: null };
    type = "office";
    name = office.name;
    radius = settings.radius.office ?? office.radiusM;
    Object.assign(extra, { placeName: name, radiusM: radius });
    point = office;
  }
  const mode = settings.mode[type];
  if (!read && (strict || (mode === "block" && side === "checkIn"))) return fail(side === "checkOut" ? NO_LOCATION_OUT : NO_LOCATION_REFUSAL, null, "no-location");   // RT4a: block refuses a check-in with no usable location; RD2-D strict: any punch
  if (!read) { if (mode !== "record") extra.flagReasons.push("no-location"); return { ok: true, extra, capture: null }; }
  if (!point) return { ok: true, extra, capture: null };
  extra.distanceM = Math.round(distanceM({ lat, lng }, point));
  if (extra.distanceM > radius) {
    const by = extra.distanceM - radius;
    if (strict && side === "checkOut") return fail(`You are ${by} m outside ${name}. Check out from inside it, or ask for a fix.`, null, "outside");   // RD2-D
    if (strict || (mode === "block" && side === "checkIn")) return fail(`You are ${by} m outside ${name}. Check in from inside it, or choose another place.`, null, "outside");
    if (mode !== "record") { extra.outsideByM = by; extra.flagReasons.push("outside-place"); }
  }
  return { ok: true, extra, capture: null };
}

// RT4a: "Check where I am" (the check-in card): where a reading is against one of the person's places, before any punch. Reads only; nothing
// is stored or flagged. -> { state, name, mode, radiusM, distanceM?, outsideByM?, accuracyM? }
//   state  "inside" | "outside" | "off" (no usable reading: location off, denied or not available) | "unsaved" (a home or temporary place with
//          no saved point yet: the first check-in saves it) | "unknown" (not one of the person's places)
export function placeWhere(userId, ref, reading, date = officeNow().date) {
  const settings = placeSettings();
  const lat = Number(reading?.lat), lng = Number(reading?.lng), acc = Number(reading?.accuracyM ?? reading?.accuracy);
  const read = Boolean(reading) && !coordsProblem(lat, lng);
  const accuracyM = read && Number.isFinite(acc) ? Math.round(acc) : null;
  let point = null, name = null, radius = null, type = null;
  if (ref === "home" || ref === "homePermanent" || String(ref ?? "").startsWith("temp:")) {
    const place = placeByRef(userId, ref);
    type = String(ref).startsWith("temp:") ? "temporary" : "home";
    name = type === "home" ? "Home" : place?.name ?? "Temporary place";
    radius = settings.radius[type];
    point = place && place.state !== "approved" && Number.isFinite(Number(place.lat)) && place.lat !== null ? place : null;
  } else {
    const office = placesFor(userId).find((p) => p.place === ref) ?? null;
    if (!office) return { state: "unknown", name: null, mode: null, radiusM: null };
    type = "office";
    name = office.name.charAt(0).toUpperCase() + office.name.slice(1);
    radius = settings.radius.office ?? office.radiusM;
    point = office.lat !== null && Number.isFinite(Number(office.lat)) ? office : null;
  }
  const mode = settings.mode[type];
  if (!read) return { state: "off", name, mode, radiusM: radius };
  if (!point) return { state: "unsaved", name, mode, radiusM: radius, accuracyM };
  const d = Math.round(distanceM({ lat, lng }, point));
  return d > radius ? { state: "outside", name, mode, radiusM: radius, distanceM: d, outsideByM: d - radius, accuracyM } : { state: "inside", name, mode, radiusM: radius, distanceM: d, accuracyM };
}

// Saves the point of a first capture (or of an armed new capture) after its check-in was written.
export function saveCapture(userId, ref, capture, date = officeNow().date) {
  if (!capture) return { ok: true };
  const box = store.read();
  const isHome = ref === "home" || ref === "homePermanent";
  let row = isHome ? box.places.find((p) => p.userId === userId && p.type === "home") : box.places.find((p) => p.userId === userId && refOf(p) === ref);
  if (!row && !isHome) return fail("That place doesn't exist.");
  const armed = box.changes.find((c) => c.userId === userId && c.status === "armed" && !lapsed(c, date) && (c.placeId === (row?.id ?? "home")));
  if (!row) {
    const old = legacyHome(userId);
    row = { id: `PL-${box.nextPlace}`, userId, type: "home", name: "Home", lat: old?.lat ?? null, lng: old?.lng ?? null, accuracyM: null, state: old ? "saved" : "approved", from: null, to: null, reason: "", managerId: managerOf(userId), stage: null, capturedAt: null, review: null, history: [] };
    box.nextPlace += 1;
    box.places.push(row);
  }
  if (row.state === "saved" && !armed) return fail("That place is already saved: it changes only through a location change request.");
  const from = { lat: row.lat, lng: row.lng };
  const at = iso();
  Object.assign(row, { lat: round5(capture.lat), lng: round5(capture.lng), accuracyM: capture.accuracyM, state: "saved", capturedAt: at, review: { how: "first-capture", status: "waiting", at, by: null, note: "" } });
  note(row, userId, "captured", armed ? `New location captured (${armed.id})` : "First capture", { from, to: { lat: row.lat, lng: row.lng } });
  if (armed) {
    Object.assign(armed, { status: "done", placeId: row.id, to: { lat: row.lat, lng: row.lng } });
    note(armed, userId, "done", "Captured at the check-in");
  }
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "place-captured", detail: `${row.id} ${row.name}: ${pointWords(from)} -> ${pointWords(row)} (first capture${armed ? `, ${armed.id}: ${armed.reason}` : ""})` });
  if (armed?.itRequestId) closePlaceChangeRequest(userId, armed.itRequestId, "The new location was captured at the check-in.");
  return { ok: true, place: copy(row) };
}

// ---------- the review of a new location ----------
export const mayDecideReview = (viewerId, userId) => { const v = active(viewerId); return Boolean(v) && v.id !== userId && hasPermission(v, "users:edit"); };
// The places waiting for a check that this person sees: HR and Admins everyone's (they decide), a manager their direct reports'.
export function placesToReview(viewerId) {
  const v = active(viewerId);
  if (!v) return [];
  return copy(store.read().places.filter((p) => p.review?.status === "waiting" && p.userId !== v.id && (mayDecideReview(v.id, p.userId) || managerOf(p.userId) === v.id)))
    .map((p) => ({ ...p, personName: getUser(p.userId)?.name ?? p.userId, canDecide: mayDecideReview(v.id, p.userId) }));
}

export function decideReview(viewerId, placeId, decision, text = "") {
  const box = store.read();
  const row = box.places.find((p) => p.id === placeId);
  if (!row || row.review?.status !== "waiting") return fail("That place isn't waiting for a check.");
  if (!mayDecideReview(viewerId, row.userId)) return fail("Only HR or an Admin confirms or rejects a saved location, and never their own.");
  if (decision !== "confirm" && decision !== "reject") return fail("Confirm or reject.");
  const why = clean(text);
  if (decision === "reject" && (why.length < 3 || why.length > 200)) return fail("Give a reason of 3 to 200 characters.", "note");
  const at = iso();
  const from = { lat: row.lat, lng: row.lng };
  row.review = { ...row.review, status: decision === "confirm" ? "confirmed" : "rejected", at, by: viewerId, note: why };
  if (decision === "reject") Object.assign(row, { state: "voided", lat: null, lng: null, accuracyM: null });
  note(row, viewerId, decision === "confirm" ? "confirmed" : "rejected", why, decision === "reject" ? { from, to: null } : {});
  if (!store.write(box)) return fail(SAVE_FAILED);
  // the sessions that used the rejected point, from the day it was saved
  const flagged = decision === "reject" ? flagSessions(row.userId, refOf(row), "place-rejected", officeNow(Date.parse(row.capturedAt ?? at)).date) : 0;
  logEvent({ actorId: viewerId, userId: row.userId, kind: decision === "confirm" ? "place-confirmed" : "place-rejected", detail: `${row.id} ${row.name}: ${pointWords(from)}${decision === "reject" ? ` voided: ${why}; ${flagged} session${flagged === 1 ? "" : "s"} flagged` : " confirmed"}` });
  return { ok: true, record: copy(row), flagged };
}

// ---------- an edit by IT or an Admin ----------
export function editPlace(actorId, userId, placeId, { lat, lng, note: text } = {}) {
  if (!mayManagePlaces(actorId) || actorId === userId) return fail("Only IT or an Admin changes a saved place, and never their own.");
  const box = store.read();
  const row = box.places.find((p) => p.id === placeId && p.userId === userId);
  if (!row) return fail("That place doesn't exist.");
  const problem = coordsProblem(Number(lat), Number(lng));
  if (problem) return fail(problem, "lat");
  const why = clean(text);
  if (why.length < 3 || why.length > 200) return fail("Give a note of 3 to 200 characters.", "note");
  const from = { lat: row.lat, lng: row.lng };
  const at = iso();
  Object.assign(row, { lat: round5(lat), lng: round5(lng), accuracyM: null, state: "saved", capturedAt: at, review: { how: "pinned", status: "waiting", at, by: null, note: "" } });
  note(row, actorId, "edited", why, { from, to: { lat: row.lat, lng: row.lng } });
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId, kind: "place-changed", detail: `${row.id} ${row.name}: ${pointWords(from)} -> ${pointWords(row)}: ${why}` });
  return { ok: true, record: copy(row) };
}

// ---------- temporary places ----------
export function requestTemporaryPlace(userId, fields = {}, today = officeNow().date) {
  const user = active(userId);
  if (!user || !hasPermission(user, "places:request")) return fail("You can't ask for a temporary place.");
  const name = clean(fields.name), from = String(fields.from ?? "").trim(), to = String(fields.to ?? "").trim(), reason = clean(fields.reason);
  if (name.length < 2 || name.length > 60) return fail("Name the place in 2 to 60 characters.", "name");
  if (/[<>]/.test(name) || /[<>]/.test(reason)) return fail("The name and the reason can't contain < or >.", /[<>]/.test(name) ? "name" : "reason");
  if (dayNo(from) === null) return fail("Pick the first day.", "from");
  if (dayNo(to) === null) return fail("Pick the last day.", "to");
  if (from < today) return fail("The first day can't be in the past.", "from");
  if (to < from) return fail("The last day can't be before the first.", "to");
  if (dayNo(to) - dayNo(from) + 1 > TEMP_MAX_DAYS) return fail(`A temporary place lasts ${TEMP_MAX_DAYS} days at most.`, "to");
  if (reason.length < 3 || reason.length > 300) return fail("Give a reason of 3 to 300 characters.", "reason");
  const box = store.read();
  const clash = box.places.find((p) => p.userId === userId && p.type === "temporary" && ["pending", "approved", "saved", "voided"].includes(p.state) && p.name.toLowerCase() === name.toLowerCase() && p.from <= to && from <= p.to);
  if (clash) return fail(clash.state === "pending" ? "You already asked for this place for those days." : "You already have this place for those days.", "name");
  const managerId = managerOf(userId);
  const row = { id: `PL-${box.nextPlace}`, userId, type: "temporary", name, lat: null, lng: null, accuracyM: null, state: "pending", from, to, reason, managerId, stage: managerId || approverFor(userId, "places").approverId ? "manager" : "hr", capturedAt: null, review: null, requestedAt: iso(), history: [] };
  note(row, userId, "requested", reason);
  box.nextPlace += 1;
  box.places.push(row);
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "place-requested", detail: `${row.id} ${name}, ${dayText(from)} to ${dayText(to)}: ${reason}` });
  return { ok: true, record: copy(row) };
}

const mayDecideRow = (viewer, row) => Boolean(viewer) && hasPermission(viewer, "places:approve") && chain.holds(asRequest(row), row.stage, viewer);

export function decideTemporaryPlace(viewerId, placeId, decision, text = "") {
  const box = store.read();
  const row = box.places.find((p) => p.id === placeId && p.type === "temporary");
  if (!row) return fail("That request doesn't exist.");
  if (row.state !== "pending") return fail("That request is already decided.");
  if (!mayDecideRow(active(viewerId), row)) return fail("You can't decide this request.");
  const route = row.stage === "manager" ? placeRoute(row) : null;   // MG1
  const why = clean(text);
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject.");
  if (decision === "reject" && (why.length < 3 || why.length > 200)) return fail("Give a reason of 3 to 200 characters.", "note");
  row.state = decision === "approve" ? "approved" : "declined";
  note(row, viewerId, decision === "approve" ? "approved" : "declined", why);
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: viewerId, userId: row.userId, kind: decision === "approve" ? "place-approved" : "place-declined", detail: `${row.id} ${row.name}, ${dayText(row.from)} to ${dayText(row.to)}${why ? `: ${why}` : ""}` });
  noteEscalatedDecision(route, viewerId, row.userId, `Temporary place ${row.id}`);   // MG1
  return { ok: true, record: copy(row) };
}

export function cancelTemporaryPlace(userId, placeId) {
  const box = store.read();
  const row = box.places.find((p) => p.id === placeId && p.userId === userId && p.type === "temporary");
  if (!row || row.state !== "pending") return fail("Only a request that is still waiting can be cancelled.");
  row.state = "cancelled";
  note(row, userId, "cancelled");
  return store.write(box) ? { ok: true, record: copy(row) } : fail(SAVE_FAILED);
}

// ---------- TE1 (CI3): a temporary home the person sets themself ----------
// Only someone HR allows to work from home (the one switch: isHomeEligible). No approval: it is made ready ("approved": nothing saved
// yet), offered in Check in from between its dates, captured at the first check-in there (50 m or better, 5 decimals) and checked by HR
// like Home. One active or upcoming at a time (an older request still waiting counts); it can be ended early, never edited. Moving a saved
// one is a location change request, as for Home. The row keeps CI2's shape, with origin "self" (and endedAt / endedBy when ended).
const LIVE_TEMP = ["approved", "saved", "voided"];
export const maySetTemporaryHome = (userId) => Boolean(active(userId)) && isHomeEligible(userId);
// the person's temporary place that is on or still to come on this date (a request still waiting counts as to come), or null
export function currentTemporaryHome(userId, date = officeNow().date) {
  const rows = store.read().places.filter((p) => p.userId === userId && p.type === "temporary" && (LIVE_TEMP.includes(p.state) || p.state === "pending") && p.to >= date);
  rows.sort((a, b) => a.from.localeCompare(b.from) || a.id.localeCompare(b.id, "en", { numeric: true }));
  return rows.length ? copy(rows[0]) : null;
}
export function setTemporaryHome(userId, fields = {}, today = officeNow().date) {
  if (!active(userId)) return fail("Your account wasn't found.");
  if (!isHomeEligible(userId)) return fail("Working from home isn't allowed for you. Ask HR to turn it on.", null, "not-allowed");
  const name = clean(fields.name), from = String(fields.from ?? "").trim(), to = String(fields.to ?? "").trim(), reason = clean(fields.reason);
  const most = temporaryMaxDays();
  if (name.length < 2 || name.length > 60) return fail("Name the place in 2 to 60 characters, for example PG.", "name");
  if (/[<>]/.test(name) || /[<>]/.test(reason)) return fail("The name and the reason can't contain < or >.", /[<>]/.test(name) ? "name" : "reason");
  if (dayNo(from) === null) return fail("Pick the start date.", "from");
  if (dayNo(to) === null) return fail("Pick the end date.", "to");
  if (from < today) return fail("The start date can't be in the past.", "from");
  if (to < from) return fail("The end date can't be before the start date.", "to");
  if (dayNo(to) - dayNo(from) > most) return fail(`The end date can be at most ${most} days after the start date.`, "to");
  if (reason.length < 3 || reason.length > 200) return fail("Give a short reason of 3 to 200 characters.", "reason");
  const now = currentTemporaryHome(userId, today);
  if (now) return fail(now.state === "pending" ? `Your request for ${now.name} is still waiting. Cancel it first, or wait for the answer.` : `You already have a temporary home, ${now.name}, until ${dayText(now.to)}. End it before setting another.`, "name", "one-at-a-time");
  const box = store.read();
  const row = { id: `PL-${box.nextPlace}`, userId, type: "temporary", name, lat: null, lng: null, accuracyM: null, state: "approved", from, to, reason, managerId: null, stage: null, capturedAt: null, review: null, requestedAt: iso(), origin: "self", history: [] };
  note(row, userId, "set", reason);
  box.nextPlace += 1;
  box.places.push(row);
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "place-temporary-set", detail: `${row.id} ${name}, ${dayText(from)} to ${dayText(to)}: ${reason}` });
  return { ok: true, record: copy(row) };
}
// Ends one early: today becomes its last day (a check-in there today can still be checked out; from tomorrow it isn't offered); one that
// hasn't started is cancelled. Never edited otherwise.
export function endTemporaryHome(userId, placeId, today = officeNow().date) {
  const box = store.read();
  const row = box.places.find((p) => p.id === placeId && p.userId === userId && p.type === "temporary");
  if (!row || !LIVE_TEMP.includes(row.state) || row.to < today) return fail("Only a temporary home that is on or still to come can be ended.");
  if (row.from <= today && row.to === today) return fail("It already ends today.");
  const was = `${dayText(row.from)} to ${dayText(row.to)}`;
  if (row.from > today) row.state = "cancelled"; else row.to = today;
  Object.assign(row, { endedAt: iso(), endedBy: userId });
  note(row, userId, "ended", row.state === "cancelled" ? "Ended before it started" : `Ended early: last day ${dayText(row.to)}`);
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "place-temporary-ended", detail: `${row.id} ${row.name}, was ${was}: ${row.state === "cancelled" ? "cancelled before its start" : `last day ${dayText(row.to)}`}` });
  return { ok: true, record: copy(row) };
}

// ---------- location change requests ----------
export function requestPlaceChange(userId, placeId, reasonText) {
  const user = active(userId);
  if (!user || !hasPermission(user, "places:request")) return fail("You can't ask for a location change.");
  const place = placeById(userId, placeId);
  if (!place || !["saved", "voided"].includes(place.state)) return fail("Only a saved place can be changed. A place with no location is saved at your first check-in there.", "placeId");
  if (place.type === "home" && !isHomeEligible(userId)) return fail("Checking in from home isn't on for you: ask HR.", "placeId");
  const reason = clean(reasonText);
  if (reason.length < 3 || reason.length > 300) return fail("Give a reason of 3 to 300 characters.", "reason");
  if (/[<>]/.test(reason)) return fail("The reason can't contain < or >.", "reason");
  if (openChangeFor(userId, place.id)) return fail("A change for this place is already waiting.", "placeId");
  const box = store.read();
  const managerId = managerOf(userId);
  const row = { id: `PC-${box.nextChange}`, userId, placeId: place.id, placeType: place.type, placeName: place.name, reason, status: "waiting-manager", managerId, stage: managerId || approverFor(userId, "places").approverId ? "manager" : "hr", itRequestId: null, armedUntil: null,
    from: place.lat === null ? null : { lat: place.lat, lng: place.lng }, to: null, note: "", createdAt: iso(), history: [], ...workflowStamp("places") };
  note(row, userId, "requested", reason);
  box.nextChange += 1;
  box.changes.push(row);
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "place-change-requested", detail: `${row.id}: ${row.placeName}, from ${pointWords(row.from)}: ${reason}` });
  return { ok: true, record: copy(row) };
}

export function decidePlaceChange(viewerId, changeId, decision, text = "") {
  const box = store.read();
  const row = box.changes.find((c) => c.id === changeId);
  if (!row) return fail("That request doesn't exist.");
  if (row.status !== "waiting-manager") return fail("That request is already decided.");
  if (!mayDecideRow(active(viewerId), row)) return fail("You can't decide this request.");
  const route = row.stage === "manager" ? placeRoute(row) : null;   // MG1
  const why = clean(text);
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject.");
  if (decision === "reject" && (why || needsRejectNote(row)) && (why.length < 3 || why.length > 200)) return fail("Give a reason of 3 to 200 characters.", "note");
  if (decision === "approve") {
    const it = openPlaceChangeRequest(row.userId, row.id, `Location change: ${row.placeName} (${getUser(row.userId)?.name ?? row.userId})`, row.reason);
    if (!it.ok) return it;
    Object.assign(row, { status: "waiting-it", itRequestId: it.record.id });
  } else Object.assign(row, { status: "rejected", note: why });
  note(row, viewerId, decision === "approve" ? "approved" : "rejected", why);
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: viewerId, userId: row.userId, kind: decision === "approve" ? "place-change-approved" : "place-change-rejected", detail: `${row.id}: ${row.placeName}, from ${pointWords(row.from)}${why ? `: ${why}` : `: ${row.reason}`}` });
  noteEscalatedDecision(route, viewerId, row.userId, `Location change ${row.id}`);   // MG1
  return { ok: true, record: copy(row) };
}

// IT (or the chosen department) completes an approved change: pin the new point, or arm a capture at the next check-in (7 days).
export function completePlaceChange(actorId, changeId, { how, lat, lng, note: text } = {}, today = officeNow().date) {
  const box = store.read();
  const row = box.changes.find((c) => c.id === changeId);
  if (!row) return fail("That request doesn't exist.");
  if (!mayManagePlaces(actorId)) return fail("You can't set locations.");
  if (actorId === row.userId) return fail("You can't complete your own location change.");
  if (row.status !== "waiting-it") return fail("That request isn't waiting for the new location.");
  if (how !== "pin" && how !== "capture") return fail("Pin the new location, or ask for a capture at the next check-in.", "how");
  const why = clean(text);
  if (why.length < 3 || why.length > 200) return fail("Give a note of 3 to 200 characters.", "note");
  const at = iso();
  let place = box.places.find((p) => p.id === row.placeId && p.userId === row.userId) ?? null;
  if (!place && row.placeType === "home") {   // a Home saved before CI2 becomes a record here
    const old = legacyHome(row.userId);
    place = { ...old, id: `PL-${box.nextPlace}`, managerId: row.managerId, history: [] };
    box.nextPlace += 1;
    box.places.push(place);
    row.placeId = place.id;
  }
  if (!place) return fail("That place doesn't exist any more.");
  if (how === "pin") {
    const problem = coordsProblem(Number(lat), Number(lng));
    if (problem) return fail(problem, "lat");
    const from = { lat: place.lat, lng: place.lng };
    Object.assign(place, { lat: round5(lat), lng: round5(lng), accuracyM: null, state: "saved", capturedAt: at, review: { how: "pinned", status: "waiting", at, by: null, note: "" } });
    note(place, actorId, "pinned", `${row.id}: ${why}`, { from, to: { lat: place.lat, lng: place.lng } });
    Object.assign(row, { status: "done", to: { lat: place.lat, lng: place.lng }, note: why });
    note(row, actorId, "done", why);
  } else {
    Object.assign(row, { status: "armed", armedUntil: addDays(today, ARM_DAYS), note: why });
    note(row, actorId, "armed", why);
  }
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: row.userId, kind: how === "pin" ? "place-changed" : "place-change-armed", detail: `${row.id}: ${row.placeName}, ${pointWords(row.from)} -> ${how === "pin" ? pointWords(row.to) : `capture by ${row.armedUntil}`}: ${row.reason} (${why})` });
  if (how === "pin" && row.itRequestId) closePlaceChangeRequest(actorId, row.itRequestId, `New location set: ${why}`);
  return { ok: true, record: copy(row) };
}

export function cancelPlaceChange(userId, changeId) {
  const box = store.read();
  const row = box.changes.find((c) => c.id === changeId && c.userId === userId);
  if (!row || !OPEN_CHANGE.includes(row.status)) return fail("Only a request that is still open can be cancelled.");
  row.status = "cancelled";
  note(row, userId, "cancelled");
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "place-change-cancelled", detail: `${row.id}: ${row.placeName}` });
  if (row.itRequestId) closePlaceChangeRequest(userId, row.itRequestId, "Cancelled by the employee.", Date.now(), { cancel: true });
  return { ok: true, record: copy(row) };
}

// ---------- who sees one request ----------
export function placeChangeFor(viewerId, changeId, date = officeNow().date) {
  const v = active(viewerId);
  const c = allPlaceChanges(date).find((x) => x.id === changeId);
  if (!v || !c) return null;
  const canDecide = c.status === "waiting-manager" && c.userId !== v.id && mayDecideRow(v, c);
  const canComplete = c.status === "waiting-it" && c.userId !== v.id && mayManagePlaces(v.id);
  const sees = c.userId === v.id || canDecide || mayManagePlaces(v.id) || hasPermission(v, "users:edit") || managerOf(c.userId) === v.id;
  return sees ? { ...c, personName: getUser(c.userId)?.name ?? c.userId, canDecide, canComplete, canCancel: c.userId === v.id && OPEN_CHANGE.includes(c.status), words: CHANGE_WORDS[c.status] } : null;
}

// ---------- the approvals inbox ----------
// What waits for this person's decision: temporary places and location changes, as the manager (HR for someone nobody manages).
export function placeDecisionsFor(viewerId) {
  const v = active(viewerId);
  if (!v) return [];
  const box = store.read();
  const temps = box.places.filter((p) => p.type === "temporary" && p.state === "pending" && mayDecideRow(v, p))
    .map((p) => ({ id: p.id, kind: "temporary", userId: p.userId, name: p.name, from: p.from, to: p.to, reason: p.reason, requestedAt: p.requestedAt }));
  const changes = box.changes.filter((c) => c.status === "waiting-manager" && mayDecideRow(v, c))
    .map((c) => ({ id: c.id, kind: "change", userId: c.userId, name: c.placeName, reason: c.reason, requestedAt: c.createdAt }));
  return copy([...temps, ...changes].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt) || a.id.localeCompare(b.id, "en", { numeric: true })));
}
// Approved changes waiting for the new location, for people of the department HR chose (IT works them on its own desk).
export function placeWorkFor(viewerId) {
  const v = active(viewerId);
  const dept = placeSettings().manageDepartment;
  if (!v || !dept || v.department !== dept) return [];
  return copy(store.read().changes.filter((c) => c.status === "waiting-it" && c.userId !== v.id)
    .map((c) => ({ id: c.id, kind: "work", userId: c.userId, name: c.placeName, reason: c.reason, requestedAt: c.createdAt })));
}
export const decidePlaceItem = (viewerId, id, decision, text) => (String(id).startsWith("PC-") ? decidePlaceChange(viewerId, id, decision, text) : decideTemporaryPlace(viewerId, id, decision, text));
export function placeItem(id) {
  const box = store.read();
  if (String(id).startsWith("PC-")) {
    const c = box.changes.find((x) => x.id === id);
    return c ? { id, kind: "change", userId: c.userId, name: c.placeName, reason: c.reason, requestedAt: c.createdAt, status: c.status === "waiting-manager" ? "pending" : c.status === "rejected" ? "rejected" : "approved" } : null;
  }
  const p = box.places.find((x) => x.id === id && x.type === "temporary");
  return p ? { id, kind: "temporary", userId: p.userId, name: p.name, from: p.from, to: p.to, reason: p.reason, requestedAt: p.requestedAt, status: p.state === "pending" ? "pending" : p.state === "declined" ? "rejected" : "approved" } : null;
}

export function resetSavedPlaces() {
  remove(KEY);
}