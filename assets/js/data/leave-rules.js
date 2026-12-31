// data/leave-rules.js (FIN, 2026-12-29): the leave rules an Admin sets on the Leave policy page (leave-policy:edit; HR reads them), and
// short leave. P3's tenure policy (data/leave-policy.js, its own key) is never touched here: these rules have a key of their own.
//
//   "officeos:leave-rules"  { version: 1, halfDay, shortLeave: { perMonth, hours }, claimBackDays }
//     halfDay        false: the leave form offers full days only (half-day requests already saved still show as they are)
//     shortLeave     perMonth short leaves a person may take in a calendar month (0: none), each `hours` long, at the start or the end of
//                    the shift; no pay is deducted and no balance is used
//     claimBackDays  an expense claim may be for spending up to this many days back (data/expenses-store.js submitExpense's third
//                    argument); one older than the usual window (EXPENSE_POLICY.claimWithinDays) is marked late for the approver
//   A missing key, or a missing field in it, is the default below. A read never writes.
//
//   "officeos:short-leave"  { version: 1, next, records: [{ id "SL-n", userId, date, part "start" | "end", hours, reason, status "taken" |
//     "cancelled", at, cancelledAt? }] }: written only by takeShortLeave and cancelShortLeave.
//
//   LEAVE_RULE_DEFAULTS  leaveRules()  saveLeaveRules(actorId, rules)  mayEditLeaveRules(userId)
//   shortLeavesFor(userId)  allShortLeaves()  shortLeavesInMonth(userId, "YYYY-MM")  shortLeaveLeft(userId, month)
//   takeShortLeave(userId, { date, part, reason }, today?)  cancelShortLeave(id, userId, today?)  resetLeaveRules()
import { load, save, remove } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { dayNumber, dayOffChecker } from "./holidays.js";
import { requestsFor, PAST_DAY_WINDOW } from "./leave-store.js";
import { todayLocal } from "./approvers.js";
import { dayText, rangeText, monthText, daysText as dayList } from "./day-text.js";   // QA-FIX 37: dates in messages as the pages write them

const KEY = "leave-rules";
const SL_KEY = "short-leave";
export const LEAVE_RULE_DEFAULTS = Object.freeze({ version: 1, halfDay: false, shortLeave: Object.freeze({ perMonth: 1, hours: 2 }), claimBackDays: 60 });
export const SHORT_PARTS = { start: "Start of the shift", end: "End of the shift" };
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const intIn = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

// The rules in force: what an Admin saved, field by field, else the default (a value of the wrong kind counts as missing).
export function leaveRules() {
  const saved = load(KEY);
  const s = saved && typeof saved === "object" ? saved : {};
  const sl = s.shortLeave && typeof s.shortLeave === "object" ? s.shortLeave : {};
  return {
    version: 1,
    halfDay: typeof s.halfDay === "boolean" ? s.halfDay : LEAVE_RULE_DEFAULTS.halfDay,
    shortLeave: {
      perMonth: intIn(sl.perMonth, 0, 4) ? sl.perMonth : LEAVE_RULE_DEFAULTS.shortLeave.perMonth,
      hours: intIn(sl.hours, 1, 4) ? sl.hours : LEAVE_RULE_DEFAULTS.shortLeave.hours,
    },
    claimBackDays: intIn(s.claimBackDays, 1, 365) ? s.claimBackDays : LEAVE_RULE_DEFAULTS.claimBackDays,
  };
}

const activeWith = (userId, permission) => { const u = getUser(String(userId ?? "")); return u && u.status !== "inactive" && hasPermission(u, permission) ? u : null; };
export const mayEditLeaveRules = (userId) => Boolean(activeWith(userId, "leave-policy:edit"));

// rules: { halfDay, shortLeave: { perMonth, hours }, claimBackDays }; a field left out keeps its value in force.
export function saveLeaveRules(actorId, rules = {}) {
  const actor = activeWith(actorId, "leave-policy:edit");
  if (!actor) return fail("Only an Admin can change the leave rules.");
  const now = leaveRules();
  const next = { version: 1, halfDay: now.halfDay, shortLeave: { ...now.shortLeave }, claimBackDays: now.claimBackDays };
  if (rules.halfDay !== undefined) {
    if (typeof rules.halfDay !== "boolean") return fail("Half days are either on or off.", "halfDay");
    next.halfDay = rules.halfDay;
  }
  if (rules.shortLeave?.perMonth !== undefined) {
    const n = Number(rules.shortLeave.perMonth);
    if (!intIn(n, 0, 4)) return fail("Short leaves a month: a whole number from 0 to 4.", "perMonth");
    next.shortLeave.perMonth = n;
  }
  if (rules.shortLeave?.hours !== undefined) {
    const n = Number(rules.shortLeave.hours);
    if (!intIn(n, 1, 4)) return fail("Hours of a short leave: a whole number from 1 to 4.", "hours");
    next.shortLeave.hours = n;
  }
  if (rules.claimBackDays !== undefined) {
    const n = Number(rules.claimBackDays);
    if (!intIn(n, 1, 365)) return fail("Claims back: a whole number of days from 1 to 365.", "claimBackDays");
    next.claimBackDays = n;
  }
  const changed = ["halfDay", "claimBackDays"].filter((k) => next[k] !== now[k])
    .concat(["perMonth", "hours"].filter((k) => next.shortLeave[k] !== now.shortLeave[k]).map((k) => `shortLeave.${k}`));
  if (!changed.length) return { ok: true, record: next, changed };
  if (!save(KEY, next)) return fail("The rules couldn't be saved in this browser.");
  logEvent({ actorId: actor.id, kind: "leave-rules-changed", detail: `Changed: ${changed.join(", ")}` });
  return { ok: true, record: next, changed };
}

// ---------- short leave ----------
function readSl() {
  const b = load(SL_KEY);
  return b && b.version === 1 && Array.isArray(b.records) && Number.isInteger(b.next) ? b : { version: 1, next: 1, records: [] };
}
const copy = (v) => JSON.parse(JSON.stringify(v));
export const allShortLeaves = () => copy(readSl().records);
export const shortLeavesFor = (userId) => allShortLeaves().filter((r) => r.userId === userId).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
export const shortLeavesInMonth = (userId, month) => shortLeavesFor(userId).filter((r) => r.status === "taken" && r.date.slice(0, 7) === month);
export const shortLeaveLeft = (userId, month) => Math.max(0, leaveRules().shortLeave.perMonth - shortLeavesInMonth(userId, month).length);

// A short leave is taken by the person themself: a working day, at most PAST_DAY_WINDOW days back and within the year ahead, not a day of
// leave already asked for, at most perMonth in its calendar month. It is recorded at once (it uses no balance and deducts no pay).
export function takeShortLeave(userId, fields = {}, today = todayLocal()) {
  const user = getUser(String(userId ?? ""));
  if (!user || user.status === "inactive") return fail("Only an active employee can take a short leave.");
  const rules = leaveRules();
  if (rules.shortLeave.perMonth < 1) return fail("Short leave is turned off in the leave rules.");
  const date = String(fields.date ?? "").trim();
  if (dayNumber(date) === null) return fail("Pick a valid date.", "date");
  if (dayNumber(date) < dayNumber(today) - PAST_DAY_WINDOW) return fail(`A short leave can be dated at most ${PAST_DAY_WINDOW} days back.`, "date");
  if (dayNumber(date) > dayNumber(today) + 365) return fail("Pick a date within the next year.", "date");
  if (dayOffChecker()(date)) return fail("That day is a weekend or a holiday, so there is no shift to leave early or start late.", "date");
  const part = String(fields.part ?? "");
  if (!Object.hasOwn(SHORT_PARTS, part)) return fail("Choose the start or the end of the shift.", "part");
  const reason = String(fields.reason ?? "").trim();
  if (!reason) return fail("Reason is required.", "reason");
  if (reason.length > 300) return fail("Keep the reason under 300 characters.", "reason");
  const onLeave = requestsFor(user.id).find((r) => ["pending", "approved"].includes(r.status) && r.from <= date && r.to >= date && r.type !== "wfh");
  if (onLeave) return fail(`You have asked for leave on that day (${onLeave.id}).`, "date");
  const used = shortLeavesInMonth(user.id, date.slice(0, 7));
  if (used.length >= rules.shortLeave.perMonth) {
    return fail(`You have used your ${rules.shortLeave.perMonth === 1 ? "short leave" : `${rules.shortLeave.perMonth} short leaves`} for ${monthName(date)} (on ${dayList(used.map((r) => r.date))}).`, "date");
  }
  const box = readSl();
  const record = { id: `SL-${box.next}`, userId: user.id, date, part, hours: rules.shortLeave.hours, reason, status: "taken", at: new Date().toISOString() };
  box.records.push(record);
  box.next += 1;
  if (!save(SL_KEY, box)) return fail("The short leave couldn't be saved in this browser.");
  logEvent({ actorId: user.id, userId: user.id, kind: "short-leave-taken", detail: `${record.id}: ${dayText(date)}, ${part} of the shift, ${record.hours} hours` });
  return { ok: true, record: copy(record) };
}

// The person themself, before the day.
export function cancelShortLeave(id, userId, today = todayLocal()) {
  const box = readSl();
  const r = box.records.find((x) => x.id === id);
  if (!r) return fail(`No short leave ${id}.`);
  if (r.userId !== userId) return fail("Only the person who took this short leave can cancel it.");
  if (r.status !== "taken") return fail("This short leave is already cancelled.");
  if (r.date <= today) return fail("A short leave can be cancelled only before its day.");
  r.status = "cancelled";
  r.cancelledAt = new Date().toISOString();
  if (!save(SL_KEY, box)) return fail("The change couldn't be saved in this browser.");
  logEvent({ actorId: userId, userId, kind: "short-leave-cancelled", detail: `${r.id}: ${dayText(r.date)}` });
  return { ok: true, record: copy(r) };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthName = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

export function resetLeaveRules() { remove(KEY); remove(SL_KEY); }