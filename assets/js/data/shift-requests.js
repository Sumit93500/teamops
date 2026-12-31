// data/shift-requests.js (AT1, 2026-11-29): a person asks to work another shift on one date, or to swap shifts with a teammate on one date.
// Additive: nothing older reads it. The result is written through data/shift-assignments.js swapShift (one date, one person), so the shift
// engine, the day, lateness and late marks follow it like any other swap.
//
// Stored under "officeos:shift-requests" as { version: 1, seq, requests }:
//   { id "SC-n", seq, type "change" | "swap", userId, date, shiftId (the shift asked for), fromShiftId, colleagueId, colleagueShiftId,
//     reason, status, managerId, swapIds, history: [{ at, by, action, note }] }
//   status  consent (a swap waiting for the teammate) -> pending (waiting for the decision) -> approved | rejected;
//           declined (the teammate said no); cancelled (by the person who asked, before the decision)
// The rules (at the request, and again at the decision):
//   from the shift rules' start date (1 Dec 2026 by default) and not in the past; not in an approved payroll month; no leave (approved or
//   waiting, work from home aside) and no visit that day, for either person; a swap is with a teammate (the same manager) on another shift;
//   the shift-assignment layer's own checks (an active shift, not the shift they are on, no overlap with the day before or after);
//   one open request per person and date (as the asker or the teammate).
// Who: the teammate agrees first (nobody can skip that, HR included); then the person's manager (data/reporting.js, read when deciding)
// approves or rejects; HR or an Admin (shifts:assign) may decide any, an override when a manager could decide (with a note). Nobody decides
// their own. Every step is in the audit trail (shift-change-*, shift-swap-*).
//
//   requestShiftChange  answerSwap  decideShiftChange  cancelShiftChange  shiftChangeRole  shiftRequestsVisibleTo
//   pendingShiftDecisionsFor  pendingSwapConsentsFor  getShiftRequest  shiftChangeProblem  teammatesOf  resetShiftRequests
import { remove } from "../core/storage.js";
import { getUser, getAllUsers, approvedMonthCovering } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { pureBox } from "./places.js";
import { managerOf } from "./reporting.js";
import { allRequests } from "./leave-store.js";
import { visitsFor, LIVE } from "./visits-store.js";
import { getShift } from "./shifts-store.js";
import { shiftIdOn, swapProblem, swapShift, cancelSwap, REASON_MIN, REASON_MAX } from "./shift-assignments.js";
import { shiftRulesFrom } from "./shift-settings.js";
import { officeNow, dayNo } from "./shift-engine.js";
import { logEvent } from "./audit-trail.js";
import { routeFor, decidesRoute, noteEscalatedDecision, localDay } from "./approvers.js";   // MG1
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent

const KEY = "shift-requests";
const store = pureBox(KEY, 1, () => ({ seq: 1, requests: [] }), (b) => Number.isInteger(b.seq) && Array.isArray(b.requests));
const copy = (v) => JSON.parse(JSON.stringify(v));
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayWords = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
export const OPEN = ["consent", "pending"];
export const STATUS_WORDS = { consent: "Waiting for your teammate", pending: "Waiting for a decision", approved: "Approved", rejected: "Rejected", declined: "Declined by your teammate", cancelled: "Cancelled" };

// Teammates: the active people with the same manager (none for someone nobody manages: HR arranges those).
export function teammatesOf(userId) {
  const m = managerOf(userId);
  if (!m) return [];
  return getAllUsers().filter((u) => u.id !== userId && u.status !== "inactive" && managerOf(u.id) === m).sort((a, b) => a.name.localeCompare(b.name));
}
// The person who would decide: their manager, else an active HR / Admin holder of shifts:assign (not them).
function deciderFor(userId) {
  return managerOf(userId) ?? getAllUsers().find((u) => u.id !== userId && u.status !== "inactive" && hasPermission(u, "shifts:assign"))?.id ?? null;
}
const leaveOn = (userId, date) => allRequests().find((r) => r.userId === userId && r.type !== "wfh" && (r.status === "approved" || r.status === "pending") && r.from <= date && date <= r.to);
const visitOn = (userId, date) => visitsFor(userId).find((v) => LIVE.includes(v.status) && v.dates.includes(date));
const openOn = (box, userId, date, exceptId = null) => box.requests.find((r) => r.id !== exceptId && OPEN.includes(r.status) && r.date === date && (r.userId === userId || r.colleagueId === userId));

// The checks for the whole request as it stands (actor: who would write it). null when it could go through.
function check(box, v, actorId, today, exceptId = null) {
  const user = active(v.userId);
  if (!user) return fail("Sign in again.");
  if (dayNo(v.date) === null) return fail("Pick a date.", "date");
  const from = shiftRulesFrom();
  if (v.date < from) return fail(`Shift changes can be asked for from ${dayWords(from)}, when the shift rules start.`, "date");
  if (v.date < today) return fail("That day has already passed.", "date");
  if (approvedMonthCovering(v.date)) return fail("That day is in a payroll month that is already approved: its pay can't change.", "date");
  const r = String(v.reason ?? "").trim();
  if (r.length < REASON_MIN || r.length > REASON_MAX) return fail(`Give a reason of ${REASON_MIN} to ${REASON_MAX} characters.`, "reason");
  if (/[<>]/.test(r)) return fail("The reason can't contain < or >.", "reason");
  const people = [user];
  if (v.type === "swap") {
    const mate = active(v.colleagueId);
    if (!mate || mate.id === user.id) return fail("Choose the teammate to swap with.", "colleagueId");
    if (!teammatesOf(user.id).some((u) => u.id === mate.id)) return fail(`You can swap only with a teammate (someone with the same manager); ${mate.name} isn't one.`, "colleagueId");
    people.push(mate);
  } else if (v.type !== "change") return fail("Choose a change or a swap.", "type");
  for (const p of people) {
    const own = p.id === user.id;
    if (leaveOn(p.id, v.date)) return fail(own ? "You have leave on that day: a shift change can't overlap it." : `${p.name} has leave on that day.`, "date");
    if (visitOn(p.id, v.date)) return fail(own ? "You have a visit on that day: a shift change can't overlap it." : `${p.name} has a visit on that day.`, "date");
    if (openOn(box, p.id, v.date, exceptId)) return fail(own ? "You already have a shift request open for that day." : `${p.name} already has a shift request open for that day.`, "date");
  }
  if (!actorId) return fail("Nobody can decide this request: ask HR.");
  if (v.type === "swap") {
    const mine = shiftIdOn(user.id, v.date), theirs = shiftIdOn(v.colleagueId, v.date);
    if (mine === theirs) return fail(`You and ${getUser(v.colleagueId).name} are on the same shift that day.`, "colleagueId");
    const a = swapProblem(actorId, user.id, v.date, theirs, r, today);
    if (a) return a.field === "shiftId" ? fail(`You can't take ${getShift(theirs)?.name ?? "that shift"}: ${a.error}`, "colleagueId") : a;
    const b = swapProblem(actorId, v.colleagueId, v.date, mine, r, today);
    if (b) return b.field === "shiftId" ? fail(`${getUser(v.colleagueId).name} can't take ${getShift(mine)?.name ?? "your shift"}: ${b.error}`, "colleagueId") : b;
    return null;
  }
  const s = getShift(v.shiftId);
  if (!s) return fail("Choose a shift.", "shiftId");
  if (shiftIdOn(user.id, v.date) === v.shiftId) return fail(`You're already on ${s.name} that day.`, "shiftId");
  const p = swapProblem(actorId, user.id, v.date, v.shiftId, r, today);
  return p ? (p.field === "shiftId" ? fail(p.error.replace(`${user.name} is`, "You're"), "shiftId") : p) : null;
}

// Why this person can't ask for this now, or null. fields: { type, date, shiftId | colleagueId, reason }; fields.userId, when given, must be them.
export function shiftChangeProblem(userId, fields = {}, now = officeNow()) {
  if (!active(userId)) return fail("Sign in again.");
  if (fields.userId != null && fields.userId !== userId) return fail("You can ask only for your own shift: their manager or HR changes someone else's.");
  const v = { type: String(fields.type ?? ""), userId, date: String(fields.date ?? "").trim(), shiftId: fields.shiftId ?? null, colleagueId: fields.colleagueId ?? null, reason: fields.reason };
  return check(store.read(), v, deciderFor(userId), now.date);
}

export function requestShiftChange(userId, fields = {}, now = officeNow()) {
  const problem = shiftChangeProblem(userId, fields, now);
  if (problem) return problem;
  const box = store.read();
  const type = String(fields.type), date = String(fields.date).trim();
  const swap = type === "swap";
  const row = {
    id: `SC-${box.seq}`, seq: box.seq, type, userId, date, fromShiftId: shiftIdOn(userId, date),
    shiftId: swap ? shiftIdOn(fields.colleagueId, date) : fields.shiftId,
    colleagueId: swap ? fields.colleagueId : null, colleagueShiftId: swap ? shiftIdOn(fields.colleagueId, date) : null,
    reason: String(fields.reason).trim(), status: swap ? "consent" : "pending", managerId: managerOf(userId), swapIds: [],
    history: [{ at: new Date().toISOString(), by: userId, action: "requested", note: "" }], ...workflowStamp("shifts"),
  };
  box.seq += 1;
  box.requests.push(row);
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "shift-change-requested", detail: `${row.id}, ${dayWords(date)}: ${swap ? `swap with ${getUser(row.colleagueId).name}` : `to ${getShift(row.shiftId)?.name}`}` });
  return { ok: true, record: copy(row) };
}

// The teammate's answer to a swap: agree (it then waits for the decision) or decline (it ends). Only them, only while it waits for them.
export function answerSwap(colleagueId, requestId, agree, note = "", now = officeNow()) {
  const box = store.read();
  const r = box.requests.find((x) => x.id === requestId);
  if (!r) return fail(`No shift request ${requestId}.`);
  if (r.type !== "swap" || r.colleagueId !== colleagueId || !active(colleagueId)) return fail("Only the teammate asked can answer this swap.");
  if (r.status !== "consent") return fail(`This request is already ${STATUS_WORDS[r.status]?.toLowerCase() ?? r.status}.`);
  const text = String(note ?? "").trim().slice(0, REASON_MAX);
  if (agree) {
    const p = check(box, r, deciderFor(r.userId), now.date, r.id);
    if (p) return p;
  }
  r.status = agree ? "pending" : "declined";
  r.history.push({ at: new Date().toISOString(), by: colleagueId, action: agree ? "agreed" : "declined", note: text });
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: colleagueId, userId: r.userId, kind: agree ? "shift-swap-agreed" : "shift-swap-declined", detail: `${r.id}, ${dayWords(r.date)}` });
  return { ok: true, record: copy(r) };
}

// "manager", "hr" (shifts:assign; nobody manages them), "override" (shifts:assign while a manager could decide), or null. Never the asker
// or the teammate.
// MG1: the manager is the live route (data/approvers.js), counted from when the request started waiting for a decision
export const shiftRoute = (r) => routeFor({ userId: r.userId, kind: "shifts", sentOn: r.status === "pending" ? localDay(r.history.at(-1)?.at ?? null) : null, workflow: r.workflow });
export function shiftChangeRole(viewerId, r) {
  const viewer = active(viewerId);
  if (!viewer || !r || viewer.id === r.userId || viewer.id === r.colleagueId) return null;
  const route = shiftRoute(r);
  if (decidesRoute(route, viewer.id)) return "manager";
  if (hasPermission(viewer, "shifts:assign")) return route.approverId ? "override" : "hr";
  return null;
}

export function decideShiftChange(deciderId, requestId, decision, note = "", now = officeNow()) {
  const box = store.read();
  const r = box.requests.find((x) => x.id === requestId);
  if (!r) return fail(`No shift request ${requestId}.`);
  const decider = active(deciderId);
  if (!decider) return fail("Sign in again.");
  if (decider.id === r.userId || decider.id === r.colleagueId) return fail("You can't decide a request you're part of.");
  if (r.status === "consent") return fail(`${getUser(r.colleagueId)?.name ?? "The teammate"} hasn't agreed to the swap yet.`);
  if (r.status !== "pending") return fail(`This request is already ${r.status}.`);
  const role = shiftChangeRole(deciderId, r);
  const route = shiftRoute(r);   // MG1
  if (!role) { const m = route.approverId; return fail(m ? `Only ${getUser(m)?.name ?? "their manager"}, the person's manager, or HR can decide this request.` : "Only HR or an Admin can decide this request."); }
  if (decision !== "approve" && decision !== "reject") return fail('Decision must be "approve" or "reject".');
  const text = String(note ?? "").trim();
  if (text.length > REASON_MAX) return fail(`Keep the note to ${REASON_MAX} characters.`, "note");
  if (decision === "reject" && !text && needsRejectNote(r)) return fail("Add a note saying why the request is rejected.", "note");
  if (role === "override" && text.length < REASON_MIN) return fail("Say why you're deciding in place of their manager (3 to 200 characters).", "note");
  if (decision === "approve") {
    const p = check(box, r, deciderId, now.date, r.id);
    if (p) return p;
    // a swap exchanges the shifts the two are on now (check() just judged those)
    const mine = shiftIdOn(r.userId, r.date), theirs = r.type === "swap" ? shiftIdOn(r.colleagueId, r.date) : null;
    const parts = r.type === "swap" ? [[r.userId, theirs], [r.colleagueId, mine]] : [[r.userId, r.shiftId]];
    const why = `Shift request ${r.id}: ${r.reason}`.slice(0, REASON_MAX);
    const made = [];
    for (const [who, shiftId] of parts) {
      const w = swapShift(deciderId, who, r.date, shiftId, why, now.date);
      if (!w.ok) { made.forEach((id) => cancelSwap(deciderId, id, now.date)); return w; }
      made.push(w.record.id);
    }
    r.swapIds = made;
  }
  r.status = decision === "approve" ? "approved" : "rejected";   // swapShift wrote the shift-assignments key, not this one
  r.history.push({ at: new Date().toISOString(), by: deciderId, action: r.status, note: text, ...(role === "override" ? { override: true } : {}) });
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: deciderId, userId: r.userId, kind: decision === "approve" ? "shift-change-approved" : "shift-change-rejected", detail: `${r.id}, ${dayWords(r.date)}${role === "override" ? " (HR override)" : ""}` });
  if (role === "manager" || role === "hr") noteEscalatedDecision(route, deciderId, r.userId, `Shift request ${r.id}`);   // MG1
  return { ok: true, record: copy(r) };
}

export function cancelShiftChange(userId, requestId) {
  const box = store.read();
  const r = box.requests.find((x) => x.id === requestId);
  if (!r) return fail(`No shift request ${requestId}.`);
  if (r.userId !== userId) return fail("Only the person who asked can cancel this request.");
  if (!OPEN.includes(r.status)) return fail(`This request is already ${r.status}, so it can't be cancelled.`);
  r.status = "cancelled";
  r.history.push({ at: new Date().toISOString(), by: userId, action: "cancelled", note: "" });
  if (!store.write(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "shift-change-cancelled", detail: `${r.id}, ${dayWords(r.date)}` });
  return { ok: true, record: copy(r) };
}

// The asker, the teammate, the asker's manager now, and HR / an Admin (shifts:assign) see a request.
function mayView(viewer, r) {
  return Boolean(viewer) && (r.userId === viewer.id || r.colleagueId === viewer.id || managerOf(r.userId) === viewer.id || hasPermission(viewer, "shifts:assign") || (r.status === "pending" && decidesRoute(shiftRoute(r), viewer.id)));   // MG1
}
export function getShiftRequest(viewerId, requestId) {
  const r = store.read().requests.find((x) => x.id === requestId);
  return r && mayView(active(viewerId), r) ? copy(r) : null;
}
// newest first
export function shiftRequestsVisibleTo(viewerId) {
  const viewer = active(viewerId);
  return viewer ? copy(store.read().requests.filter((r) => mayView(viewer, r))).sort((a, b) => b.seq - a.seq) : [];
}
// what waits for this person's decision: their reports' (a manager) and, for HR, those of people nobody manages (an override isn't waiting)
export function pendingShiftDecisionsFor(viewerId) {
  if (!active(viewerId)) return [];
  return copy(store.read().requests.filter((r) => r.status === "pending" && ["manager", "hr"].includes(shiftChangeRole(viewerId, r))));
}
// swaps waiting for this person's agreement
export function pendingSwapConsentsFor(viewerId) {
  if (!active(viewerId)) return [];
  return copy(store.read().requests.filter((r) => r.status === "consent" && r.colleagueId === viewerId));
}
export function resetShiftRequests() {
  remove(KEY);
}