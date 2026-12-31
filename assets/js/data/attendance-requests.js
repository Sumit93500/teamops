// data/attendance-requests.js (AT1, 2026-11-29): a day fix. A person asks to fix a day of their OWN attendance (a wrong check-in time, a
// missed check-in or check-out, or both) with a reason and the corrected times; their manager approves or rejects it with a note, and HR or
// an Admin may decide any (an override when the manager could decide, with a note). Additive: nothing older changed.
//
// Where it lives: in data/attendance-store.js's corrections list, marked at1 (addDayFix), so everything that already reads a waiting
// correction sees it: pay holds the day's settlement while it waits, a late mark waits, My attendance shows Pending, the search finds it.
// Approving it writes the day through the I2 path (applyDayFix: correctionProblem, then applyCorrection), so status, hours and the
// late-mark policy follow from the corrected time on the next read, as for any corrected day.
//
// The rules (the same at the request and again at the decision):
//   own only (never for someone else); not in the future; within the 7-day window a person's own correction has (pay settles a day once
//   it closes); not before joining; not in an approved payroll month; not a visit day (its own punches count); not a day whose times are
//   sample data (no stored record); not a day off or a leave day with no check-in; one open request per person per day (any correction).
//   From the shift rules' start date (data/shift-settings.js) the person's shift decides the day (its weekly off, lateness and end).
// Who decides (ONE step): the person's manager by the relation (data/reporting.js managerOf, read when deciding); HR or an Admin
// (attendance:approve) for anyone, an override when a manager could decide; nobody their own. A rejection and an override need a note.
// Every step is in the audit trail (day-fix-*).
//
//   DAY_FIX_KINDS  kindLabel(r)  timesText(r)  dayFixProblem(userId, fields)  requestDayFix(userId, fields)
//   dayFixRole(viewerId, r)  decideDayFix(deciderId, id, decision, note)  cancelDayFix(userId, id)
//   getDayFix(viewerId, id)  dayFixesVisibleTo(viewerId)  pendingDayFixesFor(viewerId)  isDayFix(r)
import { getUser, approvedMonthCovering } from "./store.js";
import { dayFor, storedRecord, openCorrectionFor, addDayFix, updateDayFix, dayFixApplyProblem, applyDayFix, getRegularization, allRegularizations, isValidTime, toMinutes, ATTENDANCE_RULES } from "./attendance-store.js";
import { isValidDate, dayNumber } from "./holidays.js";
import { shiftDayFor } from "./shift-days.js";
import { shiftRulesApply } from "./shift-settings.js";
import { visitOnDate } from "./visits-store.js";
import { managerOf } from "./reporting.js";
import { joinedOn } from "./employment-period.js";
import { sessionsOf } from "./day-sessions.js";   // CI2
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { approverFor, routeFor, decidesRoute, noteEscalatedDecision, localDay } from "./approvers.js";   // MG1
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent
import { ISSUE_LABEL } from "../ui/attendance-view.js";   // the three issues' words are written there only

export const DAY_FIX_KINDS = ["late-arrival", "missed-check-in", "missed-check-out", "missed-both"];
export const KIND_WORDS = {
  "late-arrival": "Wrong check-in time", "missed-check-in": ISSUE_LABEL["missed-check-in"], "missed-check-out": ISSUE_LABEL["missed-check-out"], "missed-both": `${ISSUE_LABEL["missed-check-in"]} and check-out`,
};
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const pad = (n) => String(n).padStart(2, "0");
// today on the local calendar, as data/attendance-store.js reads "today" (its final checks use the same)
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const dayWords = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
export const clockWords = (hm) => { const t = toMinutes(hm); if (t === null) return hm ?? ""; const h = Math.floor(t / 60); return `${h % 12 || 12}:${pad(t % 60)} ${h < 12 ? "AM" : "PM"}`; };

// a day fix asked for in the app (bulk attendance's present days share the list, marked bulkBy, and aren't requests)
export const isDayFix = (r) => Boolean(r?.at1) && !r.bulkBy;
// the kind as asked ("missed-both" is stored as a missed check-in with checkOutTime)
export const kindOf = (r) => (r.checkOutTime ? "missed-both" : r.issue);
export const kindLabel = (r) => KIND_WORDS[kindOf(r)] ?? r.issue;
// "in at 9:40 AM", "out at 6:35 PM", "in at 9:30 AM, out at 6:30 PM"
export function timesText(r) {
  const k = kindOf(r);
  if (k === "missed-both") return `in at ${clockWords(r.time)}, out at ${clockWords(r.checkOutTime)}`;
  return k === "missed-check-out" ? `out at ${clockWords(r.time)}` : `in at ${clockWords(r.time)}`;
}

function fieldsOf(f) {
  const kind = String(f.kind ?? "").trim();
  const session = kind === "late-arrival" && Number.isInteger(Number(f.session)) && Number(f.session) > 0 ? Number(f.session) : 0;   // CI2
  return { kind, date: String(f.date ?? "").trim(), checkIn: String(f.checkIn ?? "").trim(), checkOut: String(f.checkOut ?? "").trim(), reason: String(f.reason ?? "").trim(), session };
}
// the request record's issue / times for a kind
function shape(v) {
  if (v.kind === "missed-both") return { issue: "missed-check-in", time: v.checkIn, checkOutTime: v.checkOut };
  return { issue: v.kind, time: v.kind === "missed-check-out" ? v.checkOut : v.checkIn, ...(v.session ? { session: v.session } : {}) };
}
const shiftDayOf = (userId, date) => (shiftRulesApply(date) ? shiftDayFor(userId, date) : null);

// The day's own refusals, in the person's words (asking) or HR's (deciding: who = their name). null when the day can take a fix.
function dayProblem(user, date, own) {
  const you = own ? "You" : user.name;
  if (approvedMonthCovering(date)) return fail("That day is in a payroll month that is already approved: its pay can't change.", "date");
  if (visitOnDate(user.id, date)) return fail(`${own ? "That was your" : `That was ${user.name}'s`} visit day: the visit's own check-in and check-out count.`, "date");
  const day = dayFor(user.id, date);
  if (!day) return fail("Pick a valid date.", "date");
  const judged = shiftDayOf(user.id, date) ?? day;
  if (day.status === "left" || judged.status === "left") return fail(`${own ? "You weren't" : `${user.name} wasn't`} working here that day.`, "date");
  if (!day.checkIn && ["holiday", "weekend", "weekly-off"].includes(judged.status)) return fail("No attendance is needed that day (a holiday, weekend or weekly off).", "date");
  if (!day.checkIn && judged.status === "on-leave") return fail(`${you} ${own ? "were" : "was"} on approved leave that day.`, "date");
  if (day.checkIn && day.recordId === null) return fail("That day's times are sample data, not a record: only a recorded day can be fixed.", "date");
  return null;
}

// Why this person can't ask for this fix now, or null. Writes nothing.
//   fields: { kind, date, checkIn, checkOut, reason }; fields.userId, when given, must be the person (no request for someone else).
export function dayFixProblem(userId, fields = {}) {
  const user = active(userId);
  if (!user) return fail("Sign in again.");
  if (fields.userId != null && fields.userId !== userId) return fail("You can ask to fix only your own attendance: their manager or HR fixes someone else's.");
  const v = fieldsOf(fields);
  if (!DAY_FIX_KINDS.includes(v.kind)) return fail("Choose what went wrong.", "kind");
  if (!isValidDate(v.date)) return fail("Pick a valid date.", "date");
  const today = localToday();
  if (v.date > today) return fail("You can't fix a day that hasn't happened yet.", "date");
  const window = ATTENDANCE_RULES.requestWindowDays;
  if (dayNumber(today) - dayNumber(v.date) > window) return fail(`A fix must be asked for within ${window} days of the date.`, "date");
  const joined = joinedOn(user);
  if (joined && v.date < joined) return fail(`You can't fix a day before your joining date (${dayWords(joined)}).`, "date");
  const needIn = v.kind !== "missed-check-out", needOut = v.kind === "missed-check-out" || v.kind === "missed-both";
  if (needIn && !isValidTime(v.checkIn)) return fail("Enter the check-in time as HH:MM, like 09:40.", "checkIn");
  if (needOut && !isValidTime(v.checkOut)) return fail("Enter the check-out time as HH:MM, like 18:35.", "checkOut");
  if (v.reason.length < 3 || v.reason.length > 200) return fail("Give a reason of 3 to 200 characters.", "reason");
  if (/[<>]/.test(v.reason)) return fail("The reason can't contain < or >.", "reason");
  if (openCorrectionFor(userId, v.date)) return fail("You already have a fix waiting for that day: wait for it, or cancel it first.", "date");
  const dp = dayProblem(user, v.date, true);
  if (dp) return dp;
  const record = storedRecord(userId, v.date);
  const judged = shiftDayOf(userId, v.date) ?? dayFor(userId, v.date);
  const later = v.session ? sessionsOf(record)[v.session] ?? null : null;   // CI2: a later check-in of the day
  if (v.kind === "late-arrival" && v.session) {
    if (!record?.checkIn || !later) return fail("That check-in isn't recorded that day.", "session");
    if (toMinutes(v.checkIn) >= toMinutes(later.in)) return fail(`The corrected time must be earlier than the recorded check-in (${clockWords(later.in)}).`, "checkIn");
  } else if (v.kind === "late-arrival") {
    if (!record?.checkIn) return fail("There's no check-in that day to fix: choose Missed check-in.", "kind");
    if (!(judged.minutesLate > 0)) return fail("You weren't marked late that day.", "kind");
    if (toMinutes(v.checkIn) >= toMinutes(record.checkIn)) return fail(`The corrected time must be earlier than the recorded check-in (${clockWords(record.checkIn)}).`, "checkIn");
  } else if (v.kind === "missed-check-in" || v.kind === "missed-both") {
    if (record?.checkIn) return fail(`You checked in at ${clockWords(record.checkIn)} that day: choose Wrong check-in time.`, "kind");
  } else {
    if (!record?.checkIn) return fail("There's no check-in that day, so there's no check-out to add: choose Missed check-in and check-out.", "kind");
    if (record.checkOut) return fail(`A check-out at ${clockWords(record.checkOut)} is already recorded that day.`, "kind");
  }
  // the engine's own checks, exactly as approving will meet them (an imported correction's, data/attendance-store.js)
  const p = dayFixApplyProblem(null, { id: null, userId, date: v.date, reason: v.reason, ...shape(v) }, { shiftDay: shiftDayOf(userId, v.date) });
  if (p) return fail(p.error, p.field === "time" ? (v.kind === "missed-check-out" ? "checkOut" : "checkIn") : p.field === "issue" ? "kind" : p.field === "checkOutTime" ? "checkOut" : p.field ?? "date");
  return null;
}

export function requestDayFix(userId, fields = {}) {
  const problem = dayFixProblem(userId, fields);
  if (problem) return problem;
  const v = fieldsOf(fields);
  const managerId = managerOf(userId);
  const stage = managerId || approverFor(userId, "attendance").approverId ? "manager" : "hr";   // MG1: or a manager further up
  const record = storedRecord(userId, v.date);
  const later = v.session ? sessionsOf(record)[v.session] ?? null : null;   // CI2
  const s = shape(v);
  const added = addDayFix({
    userId, date: v.date, ...s, recordedTime: v.kind === "late-arrival" ? (later ?? record).in ?? record.checkIn : null, reason: v.reason,
    status: "pending", stage, managerId, appliedOn: localToday(), history: [{ stage, byUserId: userId, decision: "applied", at: new Date().toISOString(), note: "" }], ...workflowStamp("attendance"),
  });
  if (!added.ok) return added;
  logEvent({ actorId: userId, userId, kind: "day-fix-requested", detail: `${added.record.id}, ${dayWords(v.date)}: ${KIND_WORDS[v.kind]}` });
  return added;
}

// How this person may decide this request: "manager" (the person's manager now), "hr" (attendance:approve, nobody manages them), "override"
// (attendance:approve while a manager could decide), or null. Never their own.
// MG1: "the person's manager" is the live route (data/approvers.js): the nearest flagged manager who can act, their delegate, or after
// the SLA the next one up (the previous one may still decide).
export const fixRoute = (r) => routeFor({ userId: r.userId, kind: "attendance", sentOn: r.appliedOn ?? localDay(r.history?.[0]?.at ?? null), workflow: r.workflow });
export function dayFixRole(viewerId, r) {
  const viewer = active(viewerId);
  if (!viewer || !r || viewer.id === r.userId) return null;
  const route = fixRoute(r);
  if (decidesRoute(route, viewer.id)) return "manager";
  if (hasPermission(viewer, "attendance:approve")) return route.approverId ? "override" : "hr";
  return null;
}

// decision "approve" | "reject". A rejection and an override need a note (3 to 200 characters for an override; up to 200 always).
export function decideDayFix(deciderId, requestId, decision, note = "") {
  const r = getRegularization(requestId);
  if (!isDayFix(r)) return fail(`No day fix request ${requestId}.`);
  const decider = active(deciderId);
  if (!decider) return fail("Sign in again.");
  if (decider.id === r.userId) return fail("You can't decide your own request.");
  if (r.status !== "pending") return fail(`This request is already ${r.status}.`);
  const role = dayFixRole(deciderId, r);
  const route = fixRoute(r);   // MG1
  if (!role) { const m = route.approverId; return fail(m ? `Only ${getUser(m)?.name ?? "their manager"}, the person's manager, or HR can decide this request.` : "Only HR or an Admin can decide this request."); }
  if (decision !== "approve" && decision !== "reject") return fail('Decision must be "approve" or "reject".');
  const text = String(note ?? "").trim();
  if (text.length > 200) return fail("Keep the note to 200 characters.", "note");
  if (decision === "reject" && !text && needsRejectNote(r)) return fail("Add a note saying why the request is rejected.", "note");
  if (role === "override" && text.length < 3) return fail("Say why you're deciding in place of their manager (3 to 200 characters).", "note");
  const user = getUser(r.userId);
  const at = new Date().toISOString();
  const entry = { stage: role === "manager" ? "manager" : "hr", byUserId: deciderId, decision: decision === "approve" ? "approved" : "rejected", at, note: text, ...(role === "override" ? { override: true } : {}) };
  if (decision === "approve") {
    const dp = dayProblem(user, r.date, false);
    if (dp) return dp;
    const applied = applyDayFix(deciderId, r, { shiftDay: shiftDayOf(r.userId, r.date) });
    if (!applied.ok) return applied;
  }
  const done = updateDayFix(requestId, { status: decision === "approve" ? "approved" : "rejected", stage: "done", history: [...r.history, entry] });
  if (!done.ok) return done;
  if (role === "manager" || role === "hr") noteEscalatedDecision(route, deciderId, r.userId, `Day fix ${r.id}`);   // MG1
  logEvent({ actorId: deciderId, userId: r.userId, kind: decision === "approve" ? "day-fix-approved" : "day-fix-rejected",
    detail: `${r.id}, ${dayWords(r.date)}${role === "override" ? " (HR override)" : ""}` });
  return done;
}

// Only the person who asked, only while it waits.
export function cancelDayFix(userId, requestId) {
  const r = getRegularization(requestId);
  if (!isDayFix(r)) return fail(`No day fix request ${requestId}.`);
  if (r.userId !== userId) return fail("Only the person who asked for this fix can cancel it.");
  if (r.status !== "pending") return fail(`This request is already ${r.status}, so it can't be cancelled.`);
  const done = updateDayFix(requestId, { status: "cancelled", stage: "done", history: [...r.history, { stage: r.stage, byUserId: userId, decision: "cancelled", at: new Date().toISOString(), note: "" }] });
  if (done.ok) logEvent({ actorId: userId, userId, kind: "day-fix-cancelled", detail: `${r.id}, ${dayWords(r.date)}` });
  return done;
}

// Who may see a request: the person, their manager now, and HR / an Admin (attendance:view-all).
function mayView(viewer, r) {
  if (!viewer || !r) return false;
  return r.userId === viewer.id || managerOf(r.userId) === viewer.id || hasPermission(viewer, "attendance:view-all") || (r.status === "pending" && decidesRoute(fixRoute(r), viewer.id));   // MG1
}
export function getDayFix(viewerId, requestId) {
  const r = getRegularization(requestId);
  return isDayFix(r) && mayView(active(viewerId), r) ? copy(r) : null;
}
// newest first
export function dayFixesVisibleTo(viewerId) {
  const viewer = active(viewerId);
  if (!viewer) return [];
  return allRegularizations().filter((r) => isDayFix(r) && mayView(viewer, r)).sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }));
}
// What waits for this person's decision (the inbox, the bell): their reports' (as manager) and, for HR, those of people nobody manages.
// An override isn't waiting for anyone: HR finds those on the Attendance requests page.
export function pendingDayFixesFor(viewerId) {
  if (!active(viewerId)) return [];
  return allRegularizations().filter((r) => isDayFix(r) && r.status === "pending" && ["manager", "hr"].includes(dayFixRole(viewerId, r)));
}