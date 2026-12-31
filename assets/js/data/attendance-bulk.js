// data/attendance-bulk.js (AT1, 2026-11-29): HR or an Admin (attendance:bulk-mark) marks many people present, absent or on leave for one date.
// Additive: nothing older reads it. Two steps, always: bulkPreview() says, person by person, what the day reads now and what marking would
// do (or why it can't), and gives a token; bulkMark() writes only with that token AND confirmed: true, and only if the preview, worked out
// again, is still the same (nothing changed in between). One audit entry for the batch (attendance-bulk-marked); the batch is kept.
//
//   present  the shift's start and end as the check-in and check-out (today: the check-in only), through the I2 corrections engine
//            (data/attendance-store.js applyDayFix: correctionProblem, then applyCorrection), recorded as approved by the marker, so every
//            refusal an imported correction meets applies: your own attendance, a visit day, a holiday / weekly off / leave day with no
//            check-in, sample times, a correction waiting, the future, an approved payroll month. A day already checked in is left as it is.
//   absent   an absence is never stored: a day with no check-in reads absent once it is over. So this confirms the days that already read
//            absent (nothing is written for them) and refuses a day with a check-in (a recorded punch is never removed here), a leave day,
//            a day off and today (it isn't over).
//   leave    an approved leave of the chosen type (casual, sick, earned, unpaid) for that date, made through the leave store with every check
//            a person's own request meets (data/leave-policy.js applyLeaveUnderPolicy), then approved by the marker (leave-store.js
//            approveRecordedLeave). Days beyond the balance are refused (no loss of pay is accepted for someone).
// Who: attendance:bulk-mark (HR, Admin); nobody marks their own day (their row is refused).
//
//   BULK_MARKS  bulkPeople(actorId, filters)  bulkPreview(actorId, input)  bulkMark(actorId, input, { token, confirmed })  bulkBatches()
import { remove } from "../core/storage.js";
import { getUser, getAllUsers, approvedMonthCovering } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { pureBox } from "./places.js";
import { dayFor, storedRecord, openCorrectionFor, dayFixApplyProblem, applyDayFix, addDayFix, updateDayFix, ATTENDANCE_RULES } from "./attendance-store.js";
import { allRequests, approveRecordedLeave, LEAVE_POLICY, balanceFor, cancelLeave } from "./leave-store.js";
import { applyLeaveUnderPolicy, requestOutcome } from "./leave-policy.js";
import { leavePolicyActive } from "./pay-settings.js";
import { isAppCreated } from "./employment-period.js";
import { shiftDayFor } from "./shift-days.js";
import { shiftRulesApply } from "./shift-settings.js";
import { visitOnDate } from "./visits-store.js";
import { officeIdOf } from "./offices-store.js";
import { isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";

export const BULK_MARKS = ["present", "absent", "leave"];
export const BULK_LEAVE_TYPES = ["casual", "sick", "earned", "unpaid"];
const KEY = "attendance-bulk";
const store = pureBox(KEY, 1, () => ({ seq: 1, batches: [] }), (b) => Number.isInteger(b.seq) && Array.isArray(b.batches));
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const pad = (n) => String(n).padStart(2, "0");
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayWords = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const clock = (hm) => { const [h, m] = String(hm).split(":").map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`; };
const lowerFirst = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const STATUS_WORDS = { present: "Present", late: "Late", "half-day": "Half day", "short-leave": "Short leave", absent: "Absent", "on-leave": "On leave", holiday: "Holiday",
  weekend: "Weekend", "weekly-off": "Weekly off", "not-yet": "Not checked in yet", "no-data": "No record", "not-joined": "Not joined yet", left: "Left", "on-site": "On a visit", "visit-planned": "Visit, not started" };

// The people a filter picks: { userIds } (a list), else department and / or office; active only, by name.
export function bulkPeople(actorId, { userIds = null, department = "", office = "" } = {}) {
  if (!mayBulk(actorId)) return [];
  const list = Array.isArray(userIds) && userIds.length ? new Set(userIds) : null;
  return getAllUsers().filter((u) => u.status !== "inactive" && (!list || list.has(u.id)) && (list || ((!department || u.department === department) && (!office || officeIdOf(u.id) === office))))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}
const mayBulk = (actorId) => Boolean(active(actorId) && hasPermission(active(actorId), "attendance:bulk-mark"));

function inputOf(input) {
  return { date: String(input.date ?? "").trim(), mark: String(input.mark ?? ""), leaveType: String(input.leaveType ?? ""), reason: String(input.reason ?? "").trim(),
    userIds: Array.isArray(input.userIds) ? [...input.userIds] : null, department: String(input.department ?? ""), office: String(input.office ?? "") };
}
const shiftDayOf = (userId, date) => (shiftRulesApply(date) ? shiftDayFor(userId, date) : null);

// One person's row: { userId, name, now (the day in words), outcome "mark" | "same" | "refused", text, plan }
function rowFor(actor, u, v, today) {
  const base = { userId: u.id, name: u.name, department: u.department };
  const refuse = (text) => ({ ...base, now: base.now, outcome: "refused", text });
  if (u.id === actor.id) return { ...base, now: "", outcome: "refused", text: "Your own attendance: someone else in HR marks it" };
  const day = dayFor(u.id, v.date);
  const judged = shiftDayOf(u.id, v.date) ?? day;
  base.now = !day ? "" : day.checkIn ? `${STATUS_WORDS[judged.status] ?? judged.status}, in at ${clock(day.checkIn)}${day.checkOut ? `, out at ${clock(day.checkOut)}` : ""}` : STATUS_WORDS[judged.status] ?? judged.status;
  if (!day || judged.status === "not-joined" || judged.status === "left") return refuse(judged?.status === "left" ? `${u.name} wasn't working here that day` : `${u.name} hadn't joined yet`);
  if (visitOnDate(u.id, v.date)) return refuse("A visit day: the visit's own check-in and check-out count");
  if (openCorrectionFor(u.id, v.date)) return refuse("A correction is waiting for that day: decide it first");
  const off = ["holiday", "weekend", "weekly-off"].includes(judged.status) && !day.checkIn;
  if (v.mark === "present") {
    if (day.checkIn) return day.recordId === null ? refuse("That day's times are sample data, not a record") : { ...base, outcome: "same", text: "Already checked in: left as it is" };
    if (off) return refuse("A day off: no attendance is needed");
    if (judged.status === "on-leave") return refuse("On approved leave that day");
    const start = judged.shiftStart ?? ATTENDANCE_RULES.shiftStart, end = judged.shiftEnd ?? ATTENDANCE_RULES.shiftEnd;
    const plan = v.date === today ? { issue: "missed-check-in", time: start } : { issue: "missed-check-in", time: start, checkOutTime: end };
    const p = dayFixApplyProblem(actor.id, { id: null, userId: u.id, date: v.date, reason: v.reason, ...plan }, { shiftDay: shiftDayOf(u.id, v.date) });
    if (p) return refuse(p.error.replace(/\.$/, ""));
    return { ...base, outcome: "mark", text: plan.checkOutTime ? `Present: in at ${clock(start)}, out at ${clock(end)}` : `Present: in at ${clock(start)} (check-out when the day ends)`, plan };
  }
  if (v.mark === "absent") {
    if (day.checkIn) return refuse(`Checked in at ${clock(day.checkIn)}: a recorded punch isn't removed here; correct it instead`);
    if (off) return refuse("A day off: no attendance is needed");
    if (judged.status === "on-leave") return refuse("On approved leave that day");
    if (v.date >= today) return refuse("The day isn't over: they can still check in");
    return { ...base, outcome: "same", text: "Already absent: no check-in that day" };
  }
  // leave
  if (day.checkIn) return refuse(`Checked in at ${clock(day.checkIn)} that day`);
  if (off) return refuse("A day off: no leave is needed");
  if (judged.status === "on-leave" || allRequests().some((r) => r.userId === u.id && (r.status === "pending" || r.status === "approved") && r.from <= v.date && v.date <= r.to)) return refuse("Already has leave asked for or approved that day");
  const policy = LEAVE_POLICY[v.leaveType];
  if (policy?.allowance != null) {
    if (leavePolicyActive(v.date) || isAppCreated(u.id)) {
      const o = requestOutcome(u.id, v.leaveType, 1, v.date > today ? v.date : today);
      if (o?.lop > 0) return refuse(`No ${policy.label.toLowerCase()} left: the day would be loss of pay`);
    } else {
      const b = balanceFor(u.id, Number(v.date.slice(0, 4)), Number(v.date.slice(5, 7)))[v.leaveType];
      if (b && b.approved + b.pending + 1 > policy.allowance) return refuse(`No ${policy.label.toLowerCase()} left (${policy.allowance} a ${policy.per})`);
    }
  }
  return { ...base, outcome: "mark", text: `${policy.label}, full day` };
}

function previewOf(actorId, input) {
  const actor = active(actorId);
  if (!actor || !hasPermission(actor, "attendance:bulk-mark")) return fail("Only HR or an Admin can mark attendance in bulk.");
  const v = inputOf(input);
  if (!isValidDate(v.date)) return fail("Pick a date.", "date");
  const today = localToday();
  if (!BULK_MARKS.includes(v.mark)) return fail("Choose present, absent or leave.", "mark");
  if (v.mark !== "leave" && v.date > today) return fail("Attendance can't be marked for a day that hasn't happened yet.", "date");
  if (v.mark === "leave" && !BULK_LEAVE_TYPES.includes(v.leaveType)) return fail("Choose the leave type.", "leaveType");
  if (approvedMonthCovering(v.date)) return fail("That day is in a payroll month that is already approved: its pay can't change.", "date");
  if (v.reason.length < 3 || v.reason.length > 200) return fail("Give a reason of 3 to 200 characters.", "reason");
  if (/[<>]/.test(v.reason)) return fail("The reason can't contain < or >.", "reason");
  const people = bulkPeople(actorId, v);
  if (!people.length) return fail("Nobody matches: choose a department, an office or people.", "people");
  if (people.length > 500) return fail("Mark at most 500 people at once.", "people");
  const rows = people.map((u) => rowFor(actor, u, v, today));
  const counts = { mark: rows.filter((r) => r.outcome === "mark").length, same: rows.filter((r) => r.outcome === "same").length, refused: rows.filter((r) => r.outcome === "refused").length };
  // the token: what was shown, so a confirm after a change (a new check-in, someone added) is refused
  const token = hashText(JSON.stringify([v.date, v.mark, v.leaveType, v.reason, rows.map((r) => [r.userId, r.outcome, r.text])]));
  return { ok: true, input: v, rows, counts, token };
}
function hashText(text) {
  let h = 5381;
  for (const ch of text) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `P${h.toString(36)}`;
}

// What marking would do, person by person; writes nothing. -> { ok, rows, counts, token } or a fail()
export function bulkPreview(actorId, input = {}) {
  const p = previewOf(actorId, input);
  return p.ok ? copy({ rows: p.rows, counts: p.counts, token: p.token, ok: true }) : p;
}

// Writes the preview's "mark" rows: only with { token } from bulkPreview() of the same input, and confirmed: true.
// -> { ok, batch: { id, marked, same, refused, failed: [{ userId, text }] } }
export function bulkMark(actorId, input = {}, { token = null, confirmed = false } = {}) {
  if (!token) return fail("Preview the list first: nothing is marked without a preview.", "preview");
  if (confirmed !== true) return fail("Confirm the preview to mark attendance.", "confirm");
  const p = previewOf(actorId, input);
  if (!p.ok) return p;
  if (p.token !== token) return fail("Something changed since the preview: preview the list again.", "preview");
  const v = p.input;
  const failed = [];
  let marked = 0;
  for (const r of p.rows.filter((x) => x.outcome === "mark")) {
    const res = v.mark === "present" ? markPresent(actorId, r, v) : markLeave(actorId, r, v);
    if (res.ok) marked += 1; else failed.push({ userId: r.userId, name: r.name, text: res.error });
  }
  const box = store.read();
  const batch = { id: `AB-${box.seq}`, at: new Date().toISOString(), by: actorId, date: v.date, mark: v.mark, leaveType: v.mark === "leave" ? v.leaveType : null, reason: v.reason,
    marked, same: p.counts.same, refused: p.counts.refused, failed,
    rows: p.rows.map((r) => ({ userId: r.userId, outcome: failed.some((f) => f.userId === r.userId) ? "failed" : r.outcome, text: r.text })) };
  box.seq += 1;
  box.batches.push(batch);
  store.write(box);
  const what = v.mark === "leave" ? `${LEAVE_POLICY[v.leaveType].label.toLowerCase()}` : v.mark;
  logEvent({ actorId, userId: null, kind: "attendance-bulk-marked", detail: `${batch.id}, ${dayWords(v.date)}: ${what}; ${marked} marked, ${p.counts.same} unchanged, ${p.counts.refused + failed.length} not marked` });
  return { ok: true, batch: copy(batch) };
}

// present: the same record an approved correction leaves (the corrections list keeps it, approved by the marker, with the batch named)
function markPresent(actorId, r, v) {
  const at = new Date().toISOString();
  const added = addDayFix({ userId: r.userId, date: v.date, ...r.plan, recordedTime: null, reason: v.reason, status: "approved", stage: "done", managerId: null,
    appliedOn: localToday(), bulkBy: actorId, history: [{ stage: "hr", byUserId: actorId, decision: "approved", at, note: "Marked present by HR (bulk attendance)" }] });
  if (!added.ok) return added;
  const applied = applyDayFix(actorId, added.record, { shiftDay: shiftDayOf(r.userId, v.date) });
  if (applied.ok) return applied;
  updateDayFix(added.record.id, { status: "cancelled", history: [...added.record.history, { stage: "hr", byUserId: actorId, decision: "cancelled", at, note: `Not applied: ${applied.error}` }] });
  return applied;
}
function markLeave(actorId, r, v) {
  const made = applyLeaveUnderPolicy(r.userId, { type: v.leaveType, from: v.date, to: v.date, duration: "full", reason: v.reason });
  if (!made.ok) return fail(lowerFirst(made.error).replace(/^you /, "they "));
  if (made.record.status === "approved") return made;
  const ok = approveRecordedLeave(actorId, made.record.id, `Marked on leave by HR (bulk attendance): ${v.reason}`);
  if (!ok.ok) cancelLeave(made.record.id, r.userId);
  return ok;
}

export const bulkBatches = () => copy(store.read().batches).reverse();
export function resetAttendanceBulk() {
  remove(KEY);
}