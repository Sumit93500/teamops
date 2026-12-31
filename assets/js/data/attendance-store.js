// data/attendance-store.js
// Attendance records and regularization requests, kept in localStorage through
// data/collection.js. Only what happened is stored: who, which day, the punch
// times, office or home, where the record came from, any times a correction
// replaced, and the history. Status, hours and lateness are worked out on every
// read from the rules below plus weekends, holidays, approved leave and the
// user list, so adding a holiday or approving leave changes a day without
// rewriting any record.
//
// The sample data is stored once, for the days before it was made (the seed
// anchor, below). From that day on, every working day is worked out on each read
// for the sample people, the way data/payroll-store.js works out a run: an
// ordinary day unless something real (a punch, a correction, the seed's own
// check-ins that day) was stored for it. So the data never goes stale, however
// long a browser keeps it.
//
// Dates are local calendar dates ("2026-09-28") and times are local "HH:MM",
// the same way the leave module treats "today".
//
// The older data/attendance.js (fixed demo constants) is not used by this file.
// POLISH-1 (F19): the record shapes (data/types.js); comments only
/** @typedef {import("./types.js").AttendanceRecord} AttendanceRecord */
/** @typedef {import("./types.js").Result} Result */

import { createCollection, fail } from "./collection.js";
import { save, load, remove as removeKey } from "../core/storage.js";
import { getUser, getAllUsers, joiningDate, leavingDate, awayOn } from "./store.js";
import { dayNumber, isoFromDayNumber, isValidDate, isWeekend, getAllHolidays, dayOffChecker } from "./holidays.js";
import { allRequests, managerFor, PAST_DAY_WINDOW } from "./leave-store.js";
import { joinedOn } from "./employment-period.js";   // F2b
import { createChain, skippedEntry, CHAIN_STAGES } from "./approval-chain.js";
import { approverFor, noteEscalatedDecision } from "./approvers.js";   // MG1
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent
import { nightCheckOutJudge } from "./night-fix.js";   // CV1
import { shiftOverOn } from "./punch-window.js";   // RD2-D (it reads no record: no load cycle)
import { oldDayWithVisit } from "./visit-days.js";   // CV1b
import { sessionsOf, openSessionOf, gapMinutes, daySummary, newSession, closeSession } from "./day-sessions.js";   // CI2
import { maxSessions } from "./place-settings.js";   // CI2
import { visitOnDate } from "./visits-store.js";   // CI2
import { auditRequest, stepWords, stageWord } from "./request-audit.js";
import { dayText } from "./day-text.js";   // QA-FIX 41   // QA-FIX 41: each step on the audit trail

// The General shift, the only one for now.
export const ATTENDANCE_RULES = {
  shiftStart: "09:30",
  shiftEnd: "18:30",
  earliestCheckIn: "08:30",   // check-in opens; it closes at the day's own end (checkInWindow, round 14F)
  graceMinutes: 15,           // late = checking in after 09:45
  halfSplit: "14:00",         // where a half-day leave splits the shift
  fullDayMinutes: 8 * 60,
  halfDayMinutes: 4 * 60,     // under this = absent for the day
  penaltyEvery: 3,            // every 3rd late mark in a month = a half-day penalty, deducted from pay (data/payroll-store.js)
  requestWindowDays: PAST_DAY_WINDOW,   // the same window leave requests have (leave-store.js)
};

export const MODES = ["office", "wfh"];
export const ISSUES = ["late-arrival", "missed-check-in", "missed-check-out"];
export const STATUSES = ["present", "late", "half-day", "absent", "on-leave", "holiday", "weekend", "not-yet", "no-data", "not-joined", "left"];

// ---------- small helpers ----------

const pad = (n) => String(n).padStart(2, "0");

// "09:45" -> 585. Anything that isn't a real 24-hour "HH:MM" -> null.
export function toMinutes(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm ?? ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}
const fromMinutes = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
export const isValidTime = (hhmm) => toMinutes(hhmm) !== null;

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
// Minutes since local midnight, now.
export function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}
// 1110 -> "6:30 PM", as the check-in refusals state a time.
function clockLabel(minutes) {
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${pad(minutes % 60)} ${h < 12 ? "AM" : "PM"}`;
}
// The moment a local date and time happened, as a stored ISO timestamp.
function stampOf(date, hhmm) {
  const [y, m, d] = date.split("-").map(Number);
  const minutes = toMinutes(hhmm);
  return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60).toISOString();
}

// Who may decide which stage: the two-step chain shared with leave requests (data/approval-chain.js).
const chain = createChain("attendance:approve", "attendance");   // MG1: the manager stage through data/approvers.js
const isTracked = (user) => Boolean(user) && user.status !== "inactive";   // "on-leave" is a profile label, not a leave
const byName = (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id);

// ---------- seed (generated around the seed anchor: the first time it's read) ----------

// The nine active demo employees (Divya, EMP-1061, is inactive and gets nothing).
const SEED_USERS = ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1017", "EMP-1023", "EMP-1029", "EMP-1042", "EMP-1088", "EMP-1105"];
// The four demo sign-in identities check in themselves; nobody checks in for them today.
const SIGN_IN_IDS = ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1105"];
const MIN_SEED_DAYS = 14;

// A fixed number from a text, so the same person and day always get the same times.
function hash(text) {
  let h = 5381;
  for (const ch of text) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return h;
}
const vary = (key, range) => hash(key) % range;

// Working days before today (weekends and national/company holidays skipped),
// newest first: at least 14, and back to the 1st of this month.
function seedDays(today) {
  const isOff = dayOffChecker();
  const monthStart = `${today.slice(0, 8)}01`;
  const days = [];
  for (let n = dayNumber(today) - 1; days.length < 60; n--) {
    const iso = isoFromDayNumber(n);
    if (days.length >= MIN_SEED_DAYS && iso < monthStart) break;
    if (!isOff(iso)) days.push(iso);
  }
  return days;
}

// Covered by an approved leave? { full, wfh } for one person and date.
function seedLeaveOn(approved, userId, date) {
  const mine = approved.filter((r) => r.userId === userId && r.from <= date && date <= r.to);
  return {
    full: mine.some((r) => r.type !== "wfh" && r.duration === "full"),
    wfh: mine.some((r) => r.type === "wfh"),
  };
}

// Everything special in the sample data, by position in seedDays() (0 = the
// last working day before today). Everyone else has an ordinary on-time day.
//   day: { in, out }              the punch times (out null = forgot to check out)
//   mode                          "wfh" (default office)
//   originalIn                    the time a regularization replaced
//   absent: true                  no record at all that day
const SPECIAL = {
  "EMP-1105": {   // Arjun: a regularized late day and a plain late day, as the pages show
    1: { in: "09:30", out: "18:30", originalIn: "10:12" },
    3: { in: "10:05", out: "18:20" },
  },
  "EMP-1088": {   // Vikram: two late days (one waiting for a correction) and an absence
    2: { in: "10:24", out: "18:40" },
    6: { in: "09:58", out: "18:35" },
    10: { absent: true },
  },
  "EMP-1029": { 4: { in: "10:02", out: "18:45" } },                          // Sneha: late, correction pending
  "EMP-1017": { 5: { in: "09:31", out: null }, 9: { in: "09:20", out: "13:40" } },   // Ananya: forgot to check out; a half day
  "EMP-1042": { 8: { in: "09:58", out: "18:40" } },                          // Rohan: late, correction rejected
  "EMP-1008": { 7: { in: "09:15", out: "18:20", mode: "wfh" } },             // Kabir: worked from home (free choice)
};
// Today's check-ins for the people who don't sign in to the demo; only the ones
// already past when the data is first created. Their check-outs are added once
// they've passed (completedSeedDay(), below).
const TODAY_IN = { "EMP-1042": "09:12", "EMP-1017": "09:31", "EMP-1029": "09:20", "EMP-1088": "10:24" };

// The seeded corrections, one per SPECIAL day that has one.
//   decision: "approved" / "rejected" (the requester's manager approves first, if there is one, then
//             Priya Nair, HR, decides; both on the next working day) or pending
const SEED_REQUESTS = [
  { id: "RG-101", userId: "EMP-1105", day: 1, issue: "late-arrival", time: "09:30", recordedTime: "10:12",
    reason: "Client call ran over before I left home; Sneha knew in the morning", decision: "approved" },
  { id: "RG-102", userId: "EMP-1088", day: 2, issue: "late-arrival", time: "09:30", recordedTime: "10:24",
    reason: "Bus breakdown, informed the manager by phone" },
  { id: "RG-103", userId: "EMP-1029", day: 4, issue: "late-arrival", time: "09:30", recordedTime: "10:02",
    reason: "Client call from home before commuting" },
  { id: "RG-104", userId: "EMP-1017", day: 5, issue: "missed-check-out", time: "18:00", recordedTime: null,
    reason: "Forgot to check out before leaving" },
  { id: "RG-105", userId: "EMP-1042", day: 8, issue: "late-arrival", time: "09:30", recordedTime: "09:58",
    reason: "Heavy traffic on the expressway", decision: "rejected", note: "Traffic delays aren't corrected; the late mark stays." },
];
const HR_DECIDER = "EMP-1003";   // Priya Nair

// anchor: { date, minutes }, the local day and time the sample data is made for.
function generateSeed({ date: today, minutes: now }) {
  const days = seedDays(today);
  const approved = allRequests().filter((r) => r.status === "approved");
  const people = SEED_USERS.map((id) => getUser(id)).filter(isTracked);

  const records = [];
  const entry = (at, byUserId, action, extra = {}) => ({ at, byUserId, action, note: "", ...extra });

  people.forEach((user) => {
    // Oldest first, so ids run in date order.
    [...days].reverse().forEach((date) => {
      const index = days.indexOf(date);
      const leaveDay = seedLeaveOn(approved, user.id, date);
      if (leaveDay.full) return;
      const special = SPECIAL[user.id]?.[index];
      if (special?.absent) return;
      const checkIn = special?.in ?? fromMinutes(9 * 60 + 5 + vary(`${user.id}|${date}|in`, 26));      // 09:05-09:30
      const checkOut = special ? special.out : fromMinutes(18 * 60 + vary(`${user.id}|${date}|out`, 46));   // 18:00-18:45
      const mode = special?.mode ?? (leaveDay.wfh ? "wfh" : "office");
      const history = [entry(stampOf(date, special?.originalIn ?? checkIn), user.id, "checked-in")];
      if (checkOut) history.push(entry(stampOf(date, checkOut), user.id, "checked-out"));
      const request = SEED_REQUESTS.find((r) => r.userId === user.id && r.day === index && r.decision === "approved");
      if (request) history.push(entry(stampOf(days[index - 1] ?? today, "11:00"), HR_DECIDER, "regularized", { regularizationId: request.id }));
      records.push({
        userId: user.id, date, checkIn, checkOut, mode, source: "seed",
        originalCheckIn: special?.originalIn ?? null, originalCheckOut: null, history,
      });
    });

    // Today, if it's a working day for them and the check-in time has passed.
    const time = TODAY_IN[user.id];
    const todayLeave = seedLeaveOn(approved, user.id, today);
    if (time && !SIGN_IN_IDS.includes(user.id) && !dayOffChecker()(today) && !todayLeave.full && toMinutes(time) <= now) {
      records.push({
        userId: user.id, date: today, checkIn: time, checkOut: null, mode: todayLeave.wfh ? "wfh" : "office", source: "seed",
        originalCheckIn: null, originalCheckOut: null, history: [entry(stampOf(today, time), user.id, "checked-in")],
      });
    }
  });

  const requests = SEED_REQUESTS
    .filter((r) => days[r.day] && people.some((u) => u.id === r.userId))
    .map((r) => {
      const date = days[r.day];
      const sentOn = days[r.day - 1] ?? today;   // sent the next working day
      const managerId = managerFor(r.userId);
      const stage = managerId ? "manager" : "hr";
      const history = [{ stage, byUserId: r.userId, decision: "applied", at: stampOf(r.day === 1 ? date : sentOn, r.day === 1 ? "18:40" : "09:40"), note: "" }];
      if (r.decision && managerId) history.push({ stage: "manager", byUserId: managerId, decision: "approved", at: stampOf(sentOn, "10:30"), note: "" });
      if (r.decision) history.push({ stage: "hr", byUserId: HR_DECIDER, decision: r.decision, at: stampOf(sentOn, "11:00"), note: r.note ?? "" });
      return {
        id: r.id, userId: r.userId, date, issue: r.issue, time: r.time, recordedTime: r.recordedTime, reason: r.reason,
        status: r.decision ?? "pending", stage: r.decision ? "done" : stage, managerId,
        appliedOn: r.day === 1 ? date : sentOn, history,
      };
    });

  return { records, requests };
}

// When the sample data was made: { date, minutes } (local). Saved the first time
// either collection seeds and read by both, so the records and the correction
// requests always describe the same days, whichever is read first (an approver's
// sidebar count reads only the requests). Data seeded before the anchor existed
// gets one from its own last seeded date, as if made at the end of that day.
const ANCHOR_KEY = "attendance-seed";
function seedAnchor() {
  const saved = load(ANCHOR_KEY);
  if (saved && isValidDate(saved.date) && Number.isInteger(saved.minutes)) return saved;
  const seeded = (load("attendance")?.records ?? []).filter((r) => r.source === "seed").map((r) => r.date).sort();
  const anchor = seeded.length ? { date: seeded.at(-1), minutes: 24 * 60 - 1 } : { date: todayIso(), minutes: nowMinutes() };
  save(ANCHOR_KEY, anchor);
  return anchor;
}

const attendance = createCollection({ key: "attendance", version: 1, seed: () => generateSeed(seedAnchor()).records, idPrefix: "AT-" });
const regularizations = createCollection({ key: "regularizations", version: 1, seed: () => generateSeed(seedAnchor()).requests, idPrefix: "RG-" });

// ---------- the seed day on (worked out on every read, never stored) ----------

// The day the seed would have stored for a sample person on a working day from
// the seed day to today, when nothing is stored for it: in 09:05-09:30 and out
// 18:00-18:45 (the seed's own times, so a day always reads the same), at home on
// an approved work-from-home day, nothing on a full day of approved leave. Today
// only for the people who don't sign in (the others check in themselves), and
// only times already past; once a day is over, everyone's. While the seed day is
// still today, the seed itself says who is in (TODAY_IN), so nothing is added.
// null when none applies.
function generatedRecord(ctx, user, date) {
  if (!SEED_USERS.includes(user.id) || date < ctx.anchor.date || date > ctx.today || ctx.isOff(date)) return null;
  if (date === ctx.today && (SIGN_IN_IDS.includes(user.id) || date === ctx.anchor.date)) return null;
  const leaveDay = seedLeaveOn(ctx.approvedLeave, user.id, date);
  if (leaveDay.full) return null;
  const checkIn = fromMinutes(9 * 60 + 5 + vary(`${user.id}|${date}|in`, 26));
  const checkOut = fromMinutes(18 * 60 + vary(`${user.id}|${date}|out`, 46));
  if (date === ctx.today && toMinutes(checkIn) > ctx.now) return null;
  return {
    id: null, userId: user.id, date, checkIn, checkOut: date < ctx.today || toMinutes(checkOut) <= ctx.now ? checkOut : null,
    mode: leaveDay.wfh ? "wfh" : "office", source: "generated", originalCheckIn: null, originalCheckOut: null, history: [],
  };
}

// The seed day's "checked in today" records (TODAY_IN) were stored before anyone
// left: each gets its check-out once that has passed. It's the seed's out time,
// but never less than a full day after the check-in, so completing a day never
// changes what it was (Vikram's 10:24 stays a late mark, not a half day). Any
// other record is returned as it is.
function completedSeedDay(ctx, record) {
  if (record.source !== "seed" || record.checkOut || record.date !== ctx.anchor.date || !(record.userId in TODAY_IN)) return record;
  const checkOut = fromMinutes(Math.max(18 * 60 + vary(`${record.userId}|${record.date}|out`, 46), toMinutes(record.checkIn) + ATTENDANCE_RULES.fullDayMinutes));
  return record.date < ctx.today || toMinutes(checkOut) <= ctx.now ? { ...record, checkOut } : record;
}

// The record a person's day is worked out from: the stored one, else one
// generated for the seed day or later, else null.
function recordOn(ctx, user, date) {
  const stored = ctx.records.find((r) => r.userId === user.id && r.date === date);
  return stored ? completedSeedDay(ctx, stored) : generatedRecord(ctx, user, date);
}

// ---------- deriving a day ----------

// Everything a day needs, read once so a month or a whole team doesn't re-read storage per day.
function context() {
  const records = attendance.getAll();
  return {
    anchor: seedAnchor(),
    records,
    requests: regularizations.getAll(),
    approvedLeave: allRequests().filter((r) => r.status === "approved"),
    isOff: dayOffChecker(),
    holidays: new Map(getAllHolidays().map((h) => [h.date, h])),
    trackingStart: records.reduce((min, r) => (r.date < min ? r.date : min), "9999-12-31"),
    today: todayIso(),
    now: nowMinutes(),
  };
}

// What approved leave covers this person's date:
//   full: a whole day off (a full-day leave, or both halves); half: the half they're off
//   wfh:  an approved work-from-home day; leave: the leave to show ({ id, type, duration })
function leaveCover(approvedLeave, userId, date) {
  const mine = approvedLeave.filter((r) => r.userId === userId && r.from <= date && date <= r.to);
  const away = mine.filter((r) => r.type !== "wfh");
  const halves = new Set(away.filter((r) => r.duration !== "full").map((r) => r.duration));
  const full = away.some((r) => r.duration === "full") || halves.size === 2;
  const shown = away[0] ?? mine[0] ?? null;
  return {
    full,
    half: !full && halves.size === 1 ? [...halves][0] : null,
    wfh: mine.some((r) => r.type === "wfh"),
    leave: shown ? { id: shown.id, type: shown.type, duration: shown.duration } : null,
  };
}

// The request to show for a day: a pending one if any, otherwise the latest.
function requestOn(requests, userId, date) {
  const mine = requests.filter((r) => r.userId === userId && r.date === date);
  const chosen = mine.find((r) => r.status === "pending") ?? mine.sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }))[0];
  return chosen ? { id: chosen.id, status: chosen.status, issue: chosen.issue } : null;
}

function deriveDay(ctx, user, date) {
  const R = ATTENDANCE_RULES;
  const joined = joinedOn(user);
  const holiday = ctx.holidays.get(date) ?? null;
  // A working day away (round 11Y; a past period, round 12H) carries no record
  // (round 12K; round-12j-notes.md J12): it isn't counted whatever is on record,
  // so its times (the sample data's, or a stored day's) aren't shown either. Nor
  // does a working day before the joining date (round 12L; round-12k-notes.md
  // K7.1), when the date was set after the sample data or a stored day.
  const away = awayOn(user, date) && !isWeekend(date) && !(holiday && holiday.kind !== "optional");
  const notJoined = Boolean(joined && date < joined) && !isWeekend(date) && !(holiday && holiday.kind !== "optional");
  const record = away || notJoined ? null : recordOn(ctx, user, date);
  const cover = leaveCover(ctx.approvedLeave, user.id, date);

  // The part of the shift they're expected for: all of it, or the half not on leave.
  let start = toMinutes(R.shiftStart);
  let end = toMinutes(R.shiftEnd);
  let needed = R.fullDayMinutes;
  if (cover.half === "first-half") { start = toMinutes(R.halfSplit); needed = R.halfDayMinutes; }
  if (cover.half === "second-half") { end = toMinutes(R.halfSplit); needed = R.halfDayMinutes; }

  const day = {
    userId: user.id,
    date,
    status: null,
    expected: false,              // was attendance expected (a working day, not a full day of leave)
    recordId: record?.id ?? null,
    checkIn: record?.checkIn ?? null,
    checkOut: record?.checkOut ?? null,
    originalCheckIn: record?.originalCheckIn ?? null,
    originalCheckOut: record?.originalCheckOut ?? null,
    mode: record?.mode ?? null,
    suggestedMode: cover.wfh ? "wfh" : "office",
    minutesWorked: null,
    hours: null,
    minutesLate: 0,               // minutes after the (half-)shift start, only when past the grace period
    inProgress: false,            // today, checked in, not out yet
    overdue: false,               // today, not in yet, and past the time to check in (start + grace)
    incomplete: false,            // an earlier day with a check-in but no check-out
    conflict: false,              // checked in, but a full day of approved leave covers it
    regularized: Boolean(record?.history.some((h) => h.action === "regularized")),
    holiday: holiday ? { name: holiday.name, kind: holiday.kind } : null,
    leave: cover.leave,
    halfDayLeave: cover.half,
    regularization: requestOn(ctx.requests, user.id, date),
  };

  if (away) {
    // A working day after a leaver's last one (round 11Y), or in a period away
    // before they were reactivated (round 12H): not expected, not an absence,
    // and not paid, whatever is on record for it (the sample data works out the
    // people who never sign in day by day).
    day.status = "left";
  } else if (notJoined) {
    // A working day before the joining date (round 12D, the mirror of "left"):
    // not expected, not an absence, and not paid, whatever is on record for it
    // (no joining date that can be read: not checked).
    day.status = "not-joined";
  } else if (record?.checkIn) {
    // A check-in always counts, even on a day that later became a holiday or leave.
    const inAt = toMinutes(record.checkIn);
    const late = inAt > start + R.graceMinutes;
    day.expected = true;
    day.conflict = cover.full;
    day.minutesLate = late ? inAt - start : 0;
    if (record.checkOut) {
      day.minutesWorked = Math.max(0, toMinutes(record.checkOut) - inAt - gapMinutes(record));   // CI2: the sum of the sessions
      if (day.minutesWorked < R.halfDayMinutes) day.status = "absent";
      else if (day.minutesWorked < needed) day.status = "half-day";
      else day.status = late ? "late" : "present";
    } else {
      if (date === ctx.today) {
        day.inProgress = true;
        day.minutesWorked = Math.max(0, ctx.now - inAt - gapMinutes(record));   // CI2
      } else {
        day.incomplete = true;
      }
      day.status = late ? "late" : "present";
    }
  } else if (holiday && holiday.kind !== "optional") {
    day.status = "holiday";
  } else if (isWeekend(date)) {
    day.status = "weekend";
  } else if (cover.full) {
    day.status = "on-leave";
  } else if (date < ctx.trackingStart) {
    day.status = "no-data";       // before attendance was recorded at all
  } else {
    day.expected = true;
    const stillOpen = date > ctx.today || (date === ctx.today && ctx.now < end);
    day.status = stillOpen ? "not-yet" : "absent";
    // Checking in now would already be late: after 09:45, or 14:15 with first-half leave.
    day.overdue = stillOpen && date === ctx.today && ctx.now > start + R.graceMinutes;
  }

  if (day.minutesWorked !== null) day.hours = Math.round(day.minutesWorked / 6) / 10;   // one decimal
  if (record?.sessions) day.sessions = daySummary(record, { nowMin: date === ctx.today ? ctx.now : null }).sessions;   // CI2: only a record that has them
  return oldDayWithVisit(day, ctx.today, ctx.now);   // CV1b: a day with an approved visit and a check-in reads present; any other day comes back as it is
}

// ---------- reads ----------

// One person's day, or null (unknown or inactive person, or not a real date).
/**
 * One person's day.
 * @param {string} userId
 * @param {string} date
 * @returns {AttendanceRecord}
 */
export function dayFor(userId, date) {
  const user = getUser(userId);
  if (!isTracked(user) || !isValidDate(date)) return null;
  return deriveDay(context(), user, date);
}

// One person's month (month 1-12): every day, counts per status, and the late-mark penalty.
// A leaver's months are readable up to the one with their last working day
// (round 11Y), for payroll and payslips; the attendance pages list active
// people only.
/**
 * One person's days in a month.
 * @returns {AttendanceRecord[]}
 */
export function monthFor(userId, year, month) {
  const user = getUser(userId);
  const y = Number(year);
  const m = Number(month);
  if (!user || !Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) return null;
  if (!isTracked(user) && !(leavingDate(user) >= `${y}-${pad(m)}-01`)) return null;
  const ctx = context();
  const first = dayNumber(`${y}-${pad(m)}-01`);
  const next = m === 12 ? dayNumber(`${y + 1}-01-01`) : dayNumber(`${y}-${pad(m + 1)}-01`);
  const days = [];
  for (let n = first; n < next; n++) days.push(deriveDay(ctx, user, isoFromDayNumber(n)));

  const count = (status) => days.filter((d) => d.status === status).length;
  const counts = {
    present: count("present"), late: count("late"), halfDay: count("half-day"), absent: count("absent"),
    onLeave: count("on-leave"), holiday: count("holiday"), weekend: count("weekend"), notYet: count("not-yet"), noData: count("no-data"),
    notJoined: count("not-joined"),
  };
  const finished = days.filter((d) => d.checkOut && d.minutesWorked !== null);
  const lateMarks = counts.late;
  return {
    userId: user.id,
    year: y,
    month: m,
    days,
    counts,
    workingDays: days.filter((d) => !ctx.isOff(d.date)).length,
    workingDaysLeft: days.filter((d) => !ctx.isOff(d.date) && d.date > ctx.today).length,
    daysWorked: counts.present + counts.late + counts.halfDay,
    lateMarks,
    penaltyHalfDays: Math.floor(lateMarks / ATTENDANCE_RULES.penaltyEvery),
    averageMinutes: finished.length ? Math.round(finished.reduce((sum, d) => sum + d.minutesWorked, 0) / finished.length) : null,
    conflicts: days.filter((d) => d.conflict).length,
    regularized: days.filter((d) => d.regularized).length,
  };
}

// Every active person's day, by name.
export function teamFor(date) {
  if (!isValidDate(date)) return [];
  const ctx = context();
  return getAllUsers().filter(isTracked).sort(byName).map((user) => deriveDay(ctx, user, date));
}

// Monday to Friday of the week (Monday to Sunday) that holds the date.
function weekDates(date) {
  const n = dayNumber(date);
  const monday = n - (((n + 3) % 7) + 7) % 7;   // day 0, 1 Jan 1970, was a Thursday
  return [0, 1, 2, 3, 4].map((i) => isoFromDayNumber(monday + i));
}

// One person's Monday to Friday around the date, or null (unknown or inactive
// person, or not a real date).
export function weekFor(userId, date) {
  const user = getUser(userId);
  if (!isTracked(user) || !isValidDate(date)) return null;
  const ctx = context();
  return weekDates(date).map((d) => deriveDay(ctx, user, d));
}

// One person's days from one date to another (both included, oldest first),
// reading storage once; at most a year. null for an unknown or inactive person
// or a date that isn't real; [] when to is before from.
/**
 * One person's days from `from` to `to`.
 * @param {string} userId
 * @param {string} from
 * @param {string} to
 * @returns {AttendanceRecord[]}
 */
export function rangeFor(userId, from, to) {
  const user = getUser(userId);
  if (!isTracked(user) || !isValidDate(from) || !isValidDate(to)) return null;
  const ctx = context();
  const days = [];
  const last = Math.min(dayNumber(to), dayNumber(from) + 365);
  for (let n = dayNumber(from); n <= last; n++) days.push(deriveDay(ctx, user, isoFromDayNumber(n)));
  return days;
}

// The first day attendance was recorded ("YYYY-MM-DD"): any day before it is
// "no-data" for everyone (the same date deriveDay() compares with). null
// when nothing is on record (round Empty ranges: the earliest day a range can
// have data; team attendance's date input starts there).
export function recordsStart() {
  const start = attendance.getAll().reduce((min, r) => (r.date < min ? r.date : min), "9999-12-31");   // context()'s trackingStart
  return start === "9999-12-31" ? null : start;
}

// teamFor() with each person's Monday to Friday, reading storage once:
// [{ day, week: [Mon..Fri days] }], by name.
export function teamWeekFor(date) {
  if (!isValidDate(date)) return [];
  const ctx = context();
  const dates = weekDates(date);
  return getAllUsers().filter(isTracked).sort(byName).map((user) => ({
    day: deriveDay(ctx, user, date),
    week: dates.map((d) => deriveDay(ctx, user, d)),
  }));
}

// Totals for one date across active people. present counts everyone who came
// in (on time, late or a half day); late and halfDay are part of it. expected
// is who should have worked (everyone but weekends, holidays and full leave).
// overdue is the part of notYet already past the time to check in. only: a Set
// of ids to count (a manager's direct reports, team-attendance.js); null for all.
export function summaryFor(date, only = null) {
  const days = teamFor(date);
  return summarize(date, only ? days.filter((d) => only.has(d.userId)) : days);
}

// summaryFor() for every date from one to another (both included, oldest
// first), reading storage once; at most a year. null for a date that isn't
// real; [] when to is before from.
export function summaryRange(from, to) {
  if (!isValidDate(from) || !isValidDate(to)) return null;
  const ctx = context();
  const people = getAllUsers().filter(isTracked).sort(byName);
  const out = [];
  const last = Math.min(dayNumber(to), dayNumber(from) + 365);
  for (let n = dayNumber(from); n <= last; n++) {
    const date = isoFromDayNumber(n);
    out.push(summarize(date, people.map((user) => deriveDay(ctx, user, date))));
  }
  return out;
}

// summarize() for a page's own list of one date's derived days (data/chart-data.js:
// a department's people on team attendance, counted as summaryFor() counts them).
export const summaryOfDays = (date, days) => summarize(date, days);

// The totals for one date's derived days (shared by summaryFor and summaryRange).
function summarize(date, days) {
  const count = (...statuses) => days.filter((d) => statuses.includes(d.status)).length;
  return {
    date,
    total: days.length,
    expected: days.filter((d) => d.expected).length,
    present: count("present", "late", "half-day"),
    late: count("late"),
    halfDay: count("half-day"),
    wfh: days.filter((d) => d.checkIn && d.mode === "wfh").length,
    onLeave: count("on-leave"),
    absent: count("absent"),
    notYet: count("not-yet"),
    overdue: days.filter((d) => d.overdue).length,
    off: count("holiday", "weekend"),
    conflicts: days.filter((d) => d.conflict).length,
  };
}

export function allRegularizations() {
  return regularizations.getAll();
}

export function getRegularization(id) {
  return regularizations.get(id);
}

export function regularizationsFor(userId) {
  return regularizations.getAll().filter((r) => r.userId === userId);
}

// Pending requests at a stage this person may decide: as the requester's
// manager, or as HR / an Admin. Never their own. [] for an unknown or inactive
// person, or a roleKey that isn't theirs.
export function pendingRegularizations(deciderUserId, roleKey) {
  const decider = getUser(deciderUserId);
  if (!isTracked(decider) || decider.role !== roleKey) return [];
  return regularizations.getAll().filter((r) => r.status === "pending" && chain.holds(r, r.stage, decider));
}

// ---------- check in / check out (always today, at the current time) ----------

// When check-in is open on a day, in minutes since midnight (round 14F): from
// the earliest check-in time up to, not including, the day's own end: the
// shift's end, or the half-day split with second-half leave. At that end the
// day already reads absent. The same for every role; check-out isn't limited.
export function checkInWindow(day) {
  const R = ATTENDANCE_RULES;
  return { opens: toMinutes(R.earliestCheckIn), closes: toMinutes(day?.halfDayLeave === "second-half" ? R.halfSplit : R.shiftEnd) };
}

// Round 14: where a check-in or check-out came from, as optional fields on the record. Only written when a stamp
// { place, distanceM, deviceId, flagReasons? } is given (data/locations-store.js checkInAt / checkOutAt make it after
// the place and device checks); without one, checkIn() and checkOut() write exactly what they wrote before.
//   check-in:  checkInPlace, checkInDistanceM, checkInDeviceId, flagged, flagReasons
//   check-out: checkOutPlace, checkOutDistanceM, checkOutDeviceId, flagged, flagReasons; flagged when the check-out's
//              place or device differs from the check-in's ("place-changed", "device-changed"), or a stamp says so
//              (e.g. "shared-device"). Compared only when the check-in had a stamp too.
function stampFields(side, stamp, record = null) {
  if (!stamp) return {};
  const reasons = [...(record?.flagReasons ?? []), ...(Array.isArray(stamp.flagReasons) ? stamp.flagReasons : [])];
  if (side === "checkOut" && record?.checkInPlace) {
    if (stamp.place !== record.checkInPlace) reasons.push("place-changed");
    if (stamp.deviceId !== record.checkInDeviceId) reasons.push("device-changed");
  }
  const flagReasons = [...new Set(reasons)];
  const more = {};   // CI1: the punch's source and the (rounded) location, only when the stamp has them
  if (stamp.source) more[`${side}Source`] = stamp.source;
  if (stamp.location) Object.assign(more, { [`${side}Lat`]: stamp.location.lat ?? null, [`${side}Lng`]: stamp.location.lng ?? null, [`${side}AccuracyM`]: stamp.location.accuracyM ?? null, [`${side}LocationNote`]: stamp.location.note ?? null });
  return { [`${side}Place`]: stamp.place ?? null, [`${side}DistanceM`]: stamp.distanceM ?? null, [`${side}DeviceId`]: stamp.deviceId ?? null, flagged: flagReasons.length > 0, flagReasons, ...more };
}

// ---------- CI2: sessions ----------
// A punch made with a stamp (the app) keeps sessions[]; a stamp-less first check-in (the old site) writes what it always did and
// reads as one session. The record's checkIn stays the first in, its checkOut the last out (null while one is open).
// A second check-in of a day: null when another session may start, else why not. shownIn: the day's check-in as it reads.
export function anotherSessionProblem(userId, date, stored, shownIn) {
  const visit = visitOnDate(userId, date)?.day ?? null;
  if (visit?.in && !visit.out) return fail(`You already checked in today at ${visit.in.time}.`);
  if (!stored?.checkIn) return visit?.in && visit.out ? null : fail(`You already checked in today at ${shownIn}.`);
  const open = openSessionOf(stored);
  if (open) return fail(`You already checked in today at ${open.in}.`);
  const count = sessionsOf(stored).length;
  return count >= maxSessions() ? fail(`You have checked in ${count} ${count === 1 ? "time" : "times"} today, the most a day allows.`) : null;
}
// The changes that open one more session on a stored record.
function openMore(record, time, mode, stamp, byUserId) {
  const reasons = [...new Set([...(record.flagReasons ?? []), ...(stamp?.flagReasons ?? [])])];
  const cleared = Object.fromEntries(["Place", "DistanceM", "DeviceId", "Source", "Lat", "Lng", "AccuracyM", "LocationNote"].map((k) => `checkOut${k}`).filter((k) => k in record).map((k) => [k, null]));
  return {
    sessions: [...sessionsOf(record), newSession(time, mode, stamp)], checkOut: null, ...cleared,
    ...(reasons.length || "flagged" in record ? { flagged: reasons.length > 0, flagReasons: reasons } : {}),
    history: [...record.history, { at: new Date().toISOString(), byUserId, action: "checked-in", note: "" }],
  };
}
// The changes that close the open session at a time (nothing more for a record without sessions).
function closeOpen(record, time, stamp) {
  if (!record.sessions) return {};
  const list = sessionsOf(record);
  const i = list.findIndex((s) => !s.out);
  if (i >= 0) list[i] = closeSession(list[i], time, stamp);
  return { sessions: list };
}
// A check-out is compared with the place and device of the session it closes.
const asOpened = (record) => {
  const open = record.sessions ? openSessionOf(record) : null;
  return open ? { ...record, checkInPlace: open.placeRef, checkInDeviceId: open.deviceId ?? record.checkInDeviceId } : record;
};
const firstSessions = (time, mode, stamp) => (stamp ? { sessions: [newSession(time, mode, stamp)] } : {});

// mode: "office" | "wfh"; left out, it's "wfh" on an approved work-from-home day, else "office".
// checkIn()'s checks, in its order with its words (round 14 moved them here unchanged, so checkInRefusal() can ask
// without writing): a refusal, or { ok: true, user, ctx, chosen }.
function checkInPlan(userId, mode, more = false) {   // CI2: more = another session of the day may start (the app's punch)
  const user = getUser(userId);
  if (!user) return fail(`No employee with id ${userId}.`);
  if (!isTracked(user)) return fail(`${user.name} is inactive and can't check in.`);
  const ctx = context();
  const day = deriveDay(ctx, user, ctx.today);
  const chosen = mode ?? day.suggestedMode;
  if (!MODES.includes(chosen)) return fail("Choose Office or Work from home.", "mode");
  if (day.checkIn) {
    // CI2: one more session, once the last is closed (the app's punch only: more); the check-in window is the first one's
    if (!more) return fail(`You already checked in today at ${day.checkIn}.`);
    const stored = ctx.records.find((r) => r.userId === user.id && r.date === ctx.today) ?? null;
    const again = anotherSessionProblem(user.id, ctx.today, stored, day.checkIn);
    return again ?? { ok: true, user, ctx, chosen, stored };
  }
  const joined = joinedOn(user);
  if (joined && ctx.today < joined) return fail(`You can't check in before your joining date (${joined}).`);
  if (day.status === "holiday") return fail("Today is a holiday, so no attendance is needed.");
  if (day.status === "weekend") return fail("Today is a weekend, so no attendance is needed.");
  if (day.status === "on-leave") return fail("You're on approved leave today, so check-in is closed.");
  const { opens, closes } = checkInWindow(day);
  if (ctx.now < opens) return fail(`Check-in opens at ${clockLabel(opens)}.`);
  if (ctx.now >= closes) return fail(`Check-in closed at ${clockLabel(closes)}.`);
  return { ok: true, user, ctx, chosen };
}
// Round 14: why checkIn() would refuse right now (its fail()), or null. Writes nothing.
export function checkInRefusal(userId, mode, more = false) {   // CI2: more
  const plan = checkInPlan(userId, mode, more);
  return plan.ok ? null : plan;
}

// stamp (round 14, optional): see stampFields().
// Success: { ok: true, record, day }.
/**
 * Checks a person in now (office time); refused outside the shift's window or a second time.
 * @returns {Result}
 */
export function checkIn(userId, mode, stamp, more = false) {   // CI2: more
  const plan = checkInPlan(userId, mode, more);
  if (!plan.ok) return plan;
  const { user, ctx, chosen } = plan;

  const checkInAt = fromMinutes(ctx.now);
  if (plan.stored) {   // CI2
    const more = attendance.update(plan.stored.id, openMore(plan.stored, checkInAt, chosen, stamp, user.id));
    return more.ok ? { ...more, day: dayFor(user.id, ctx.today) } : more;
  }
  const result = attendance.add({
    userId: user.id, date: ctx.today, checkIn: checkInAt, checkOut: null, mode: chosen, source: "punch",
    originalCheckIn: null, originalCheckOut: null,
    history: [{ at: new Date().toISOString(), byUserId: user.id, action: "checked-in", note: "" }],
    ...stampFields("checkIn", stamp), ...firstSessions(checkInAt, chosen, stamp),
  });
  return result.ok ? { ...result, day: dayFor(user.id, ctx.today) } : result;
}

// checkOut()'s checks, unchanged (round 14 moved them here): a refusal, or { ok: true, user, ctx, record }.
function checkOutPlan(userId) {
  const user = getUser(userId);
  if (!user) return fail(`No employee with id ${userId}.`);
  if (!isTracked(user)) return fail(`${user.name} is inactive and can't check out.`);
  const ctx = context();
  const record = ctx.records.find((r) => r.userId === user.id && r.date === ctx.today);
  if (!record?.checkIn) return fail("Check in first.");
  if (record.checkOut) return fail(`You already checked out today at ${record.checkOut}.`);
  if (ctx.now < toMinutes(openSessionOf(record)?.in ?? record.checkIn)) return fail("Check-out can't be earlier than your check-in.");
  return { ok: true, user, ctx, record };
}
// Round 14: why checkOut() would refuse right now, or null. Writes nothing.
export function checkOutRefusal(userId) {
  const plan = checkOutPlan(userId);
  return plan.ok ? null : plan;
}

// stamp (round 14, optional): see stampFields().
// Success: { ok: true, record, day }.
/**
 * Checks a person out now.
 * @returns {Result}
 */
export function checkOut(userId, stamp) {
  const plan = checkOutPlan(userId);
  if (!plan.ok) return plan;
  const { user, ctx, record } = plan;
  const result = attendance.update(record.id, {
    checkOut: fromMinutes(ctx.now),
    history: [...record.history, { at: new Date().toISOString(), byUserId: user.id, action: "checked-out", note: "" }],
    ...stampFields("checkOut", stamp, asOpened(record)), ...closeOpen(record, fromMinutes(ctx.now), stamp),
  });
  return result.ok ? { ...result, day: dayFor(user.id, ctx.today) } : result;
}

// ---------- regularization ----------

// Is the day itself still one a correction can be for? Checked when the request
// is sent and again when it's finally approved: a holiday or approved leave may
// have been added in between. null if yes, else "off" (a holiday or weekend with
// no check-in: no attendance needed), "leave" (approved leave covers it) or
// "left" (a day away, round 12I: whatever the record says; refused when it's
// sent, the approval acts on the other two only).
function dayRefusal(day) {
  if (day.status === "left") return "left";
  if (!day.checkIn && (day.status === "holiday" || day.status === "weekend")) return "off";
  if (!day.checkIn && day.status === "on-leave") return "leave";
  return null;
}

// Is this correction still possible for the record as it is now? null if yes, else a fail().
function checkAgainstRecord(record, issue, time, today, date) {
  const t = toMinutes(time);
  if (issue === "late-arrival") {
    if (!record?.checkIn) return fail("There's no check-in that day to correct. Choose Missed check-in instead.", "issue");
    if (t >= toMinutes(record.checkIn)) return fail(`The corrected time must be earlier than the recorded check-in (${record.checkIn}).`, "time");
    return null;
  }
  if (issue === "missed-check-in") {
    if (record?.checkIn) return fail(`You checked in at ${record.checkIn} that day. Choose Late arrival to correct it.`, "issue");
    return null;
  }
  // missed-check-out
  if (!record?.checkIn) return fail("There's no check-in that day, so there's no check-out to add. Choose Missed check-in first.", "issue");
  if (record.checkOut) return fail(`A check-out at ${record.checkOut} is already recorded for that day.`, "issue");
  if (date === today && !shiftOverOn(record.userId, date)) return fail("You can still check out today from Mark attendance.", "date");   // RD2-D (R4): after the shift's end only a fix closes it
  // CV1: a night shift's check-out is the next morning, judged against the shift day (data/night-fix.js); day shifts fall through to the rule below
  const night = nightCheckOutJudge(record.userId, date, record, time);
  if (night) return night.ok ? null : fail(night.error, "time");
  if (t <= toMinutes(record.checkIn)) return fail(`The check-out time must be later than the check-in (${record.checkIn}).`, "time");
  return null;
}
// CI2: checkAgainstRecord() on a day of several sessions (it is kept as it was): a later session's check-in (session: 1 is the second),
// or the open session's missed check-out, judged against that session's own check-in. One session: checkAgainstRecord() itself.
function checkSessions(record, issue, time, today, date, session = 0) {
  if (issue === "late-arrival" && session > 0) return laterSessionProblem(record, session, time);
  const open = issue !== "late-arrival" && record?.checkIn && sessionsOf(record).length > 1 ? openSessionOf(record) : null;
  return checkAgainstRecord(open ? { ...record, checkIn: open.in } : record, issue, time, today, date);
}
// CI2: a later session's check-in time (session: 1 is the second): earlier than recorded, not before the one before it ended.
function laterSessionProblem(record, session, time) {
  const list = sessionsOf(record);
  const s = list[session];
  if (!s) return fail("That session doesn't exist on that day.", "issue");
  if (toMinutes(time) >= toMinutes(s.in)) return fail(`The corrected time must be earlier than the recorded check-in (${s.in}).`, "time");
  if (toMinutes(time) < toMinutes(list[session - 1].out)) return fail(`The corrected time can't be before the check-out before it (${list[session - 1].out}).`, "time");
  return null;
}

// Writes an approved correction into the attendance record (creating one for a
// missed check-in) and notes it in the record's history.
function applyCorrection(request, byUserId) {
  const user = getUser(request.userId);
  const refusal = user ? dayRefusal(deriveDay(context(), user, request.date)) : null;
  if (refusal === "off") return fail("This request no longer matches the attendance record: no attendance is needed that day (a holiday or weekend).");
  if (refusal === "leave") return fail("This request no longer matches the attendance record: approved leave now covers that day.");
  const record = attendance.getAll().find((r) => r.userId === request.userId && r.date === request.date) ?? null;
  const problem = checkSessions(record, request.issue, request.time, todayIso(), request.date, request.session ?? 0);   // CI2
  if (problem) return fail(`This request no longer matches the attendance record: ${problem.error}`);
  const entry = { at: new Date().toISOString(), byUserId, action: "regularized", note: "", regularizationId: request.id };
  if (request.issue === "missed-check-in") {
    return attendance.add({
      userId: request.userId, date: request.date, checkIn: request.time, checkOut: null, mode: "office", source: "regularization",
      originalCheckIn: null, originalCheckOut: null, history: [entry],
    });
  }
  if (request.issue === "late-arrival" && (request.session ?? 0) > 0) {   // CI2: a later session's check-in
    const list = sessionsOf(record);
    list[request.session] = { ...list[request.session], in: request.time };
    return attendance.update(record.id, { sessions: list, history: [...record.history, entry] });
  }
  if (request.issue === "late-arrival") {
    const first = record.sessions ? { sessions: sessionsOf(record).map((s, i) => (i === 0 ? { ...s, in: request.time } : s)) } : {};
    return attendance.update(record.id, { checkIn: request.time, originalCheckIn: record.originalCheckIn ?? record.checkIn, history: [...record.history, entry], ...first });
  }
  return attendance.update(record.id, { checkOut: request.time, history: [...record.history, entry], ...closeOpen(record, request.time, null) });
}

// fields: { date, issue, time, reason }. Success: { ok: true, record }.
// An Admin's own request is approved straight away, as with leave.
/**
 * Asks for a day's times to be corrected.
 * @returns {Result}
 */
export function requestRegularization(userId, fields = {}) {
  const user = getUser(userId);
  if (!user) return fail(`No employee with id ${userId}.`);
  if (!isTracked(user)) return fail(`${user.name} is inactive and can't ask for corrections.`);

  const date = String(fields.date ?? "").trim();
  const issue = String(fields.issue ?? "").trim();
  const time = String(fields.time ?? "").trim();
  const reason = String(fields.reason ?? "").trim();

  if (!ISSUES.includes(issue)) return fail("Choose what went wrong.", "issue");
  if (!isValidDate(date)) return fail("Pick a valid date.", "date");
  const ctx = context();
  const age = dayNumber(ctx.today) - dayNumber(date);
  if (age < 0) return fail("You can't ask to correct a day that hasn't happened yet.", "date");
  if (age > ATTENDANCE_RULES.requestWindowDays) return fail(`Corrections must be asked for within ${ATTENDANCE_RULES.requestWindowDays} days of the date.`, "date");
  const joined = joinedOn(user);
  if (joined && date < joined) return fail(`You can't ask to correct a day before your joining date (${joined}).`, "date");
  if (!isValidTime(time)) return fail("Enter the correct time as HH:MM.", "time");
  if (!reason) return fail("Reason is required.", "reason");

  const day = deriveDay(ctx, user, date);
  const refusal = dayRefusal(day);
  if (refusal === "off") return fail("No attendance is needed on that day.", "date");
  if (refusal === "leave") return fail("You were on approved leave that day.", "date");
  if (refusal === "left") return fail("You weren't working here that day.", "date");
  const record = recordOn(ctx, user, date);
  const problem = checkSessions(record, issue, time, ctx.today, date);   // CI2
  if (problem) return problem;
  // A corrected check-in has to be before the day's own end (round 14F): check-in closes then, the end itself included.
  const { closes } = checkInWindow(day);
  if (issue !== "missed-check-out" && toMinutes(time) >= closes) return fail(`The corrected check-in has to be before ${clockLabel(closes)}.`, "time");
  if (issue === "late-arrival" && day.minutesLate === 0) return fail("You weren't marked late that day.", "issue");
  if (ctx.requests.some((r) => r.userId === user.id && r.date === date && r.status === "pending")) {
    return fail("You already have a correction waiting for that date.", "date");
  }

  const managerId = managerFor(user.id);
  const stage = managerId || approverFor(user.id, "attendance").approverId ? "manager" : "hr";   // MG1: or a manager further up
  const now = new Date().toISOString();
  const history = [{ stage, byUserId: user.id, decision: "applied", at: now, note: "" }];
  const recordedTime = issue === "late-arrival" ? record.checkIn : null;
  const autoApprove = user.role === "admin";
  if (autoApprove) CHAIN_STAGES.forEach((s) => history.push({ stage: s, byUserId: user.id, decision: "auto-approved", at: now, note: "Auto-approved (Admin)" }));

  const added = regularizations.add({
    userId: user.id, date, issue, time, recordedTime, reason,
    status: autoApprove ? "approved" : "pending", stage: autoApprove ? "done" : stage, managerId,
    appliedOn: ctx.today, history, ...workflowStamp("attendance"),
  });
  if (!added.ok || !autoApprove) return auditRequest(added, { kind: "correction-requested", actorId: user.id, step: `${issue}, ${dayText(date)}` });
  const applied = applyCorrection(added.record, user.id);
  if (applied.ok) return auditRequest(added, { kind: "correction-requested", actorId: user.id, step: `${issue}, ${dayText(date)}; approved automatically (Admin)` });
  regularizations.remove(added.record.id);
  return applied;
}

// decision: "approve" | "reject", for the request's current stage only, as
// with leave: the requester's manager (or HR / an Admin if the manager can no
// longer decide), then HR or an Admin (attendance:approve). Never on your own
// request, only while pending. Rejecting at either stage needs a note.
// Approving at the manager stage moves it to HR and changes no attendance.
// The final approval writes the corrected time into the attendance record
// first; if the record or the day has changed so the correction no longer fits
// (a holiday or approved leave added since it was sent), nothing is decided: it
// stays pending until the approver rejects it.
/**
 * Approves or rejects a correction.
 * @returns {Result}
 */
export function decideRegularization(requestId, deciderUserId, deciderRole, decision, note = "") {
  const request = regularizations.get(requestId);
  if (!request) return fail(`No correction request ${requestId}.`);
  const decider = getUser(deciderUserId);
  if (!isTracked(decider) || decider.role !== deciderRole) return fail("You can't decide attendance corrections.");
  if (deciderUserId === request.userId) return fail("You can't decide your own correction request.");
  if (request.status !== "pending") return fail(`This request is already ${request.status}.`);
  if (!chain.holds(request, request.stage, decider)) return fail(chain.refusal(request));
  if (decision !== "approve" && decision !== "reject") return fail('Decision must be "approve" or "reject".');
  const text = String(note ?? "").trim();
  if (decision === "reject" && !text && needsRejectNote(request)) return fail("Add a note saying why the request is rejected.", "note");
  // MG1: an escalated item decided by the new approver is recorded (approval-escalated)
  const route = request.stage === "manager" ? chain.routeOf(request) : null;
  const logged = (res) => {
    if (res.ok) noteEscalatedDecision(route, deciderUserId, request.userId, `Attendance correction ${request.id}`);
    const no = res.record?.status === "rejected";
    return auditRequest(res, { kind: no ? "correction-rejected" : "correction-approved", actorId: deciderUserId, step: no ? `${stageWord(request.stage)} step rejected` : stepWords(request.stage, res.record ?? {}) });
  };

  const now = new Date().toISOString();
  const entry = { stage: request.stage, byUserId: deciderUserId, decision: decision === "approve" ? "approved" : "rejected", at: now, note: text };
  if (decision === "reject") return logged(regularizations.update(requestId, { status: "rejected", stage: "done", history: [...request.history, entry] }));
  const next = chain.nextStage(request, request.stage);
  if (next.stage) return logged(regularizations.update(requestId, { status: "pending", stage: next.stage, history: [...request.history, entry] }));
  const applied = applyCorrection(request, deciderUserId);
  if (!applied.ok) return applied;
  return logged(regularizations.update(requestId, { status: "approved", stage: "done", history: [...request.history, entry, ...next.skipped.map((s) => skippedEntry(s, now))] }));
}

// Only the person who asked, only while it's pending.
export function cancelRegularization(requestId, userId) {
  const request = regularizations.get(requestId);
  if (!request) return fail(`No correction request ${requestId}.`);
  if (request.userId !== userId) return fail("Only the person who asked for this correction can cancel it.");
  if (request.status !== "pending") return fail(`This request is already ${request.status}, so it can't be cancelled.`);
  const entry = { stage: request.stage, byUserId: userId, decision: "cancelled", at: new Date().toISOString(), note: "" };
  return auditRequest(regularizations.update(requestId, { status: "cancelled", stage: "done", history: [...request.history, entry] }), { kind: "correction-cancelled", actorId: userId, step: `cancelled at the ${stageWord(request.stage)} step` });
}

// ---------- safety net ----------

// Throws away every attendance record and correction in this browser, and the
// seed anchor; the next read generates fresh sample data around that moment.
export function resetAttendanceData() {
  removeKey(ANCHOR_KEY);
  attendance.reset();
  regularizations.reset();
}

// ---------- SH1 (2026-11-15): the shift punch path's writers ----------
// Additive: checkIn() / checkOut() above are unchanged, and the old site keeps using them. From the shift rules start
// date the React Mark attendance punches through data/shift-punch.js, which works out the shift's day and the time in
// office time (India) and its checks, then writes here. The record is the shape checkIn() writes; a night shift's
// check-out goes on the record of the day the shift started. These writers check only that the record allows it.
const recordOf = (userId, date) => attendance.getAll().find((r) => r.userId === userId && r.date === date) ?? null;
// The stored record of a person's date (not a generated sample day), or null.
export function storedRecord(userId, date) {
  const r = recordOf(userId, date);
  return r ? JSON.parse(JSON.stringify(r)) : null;
}
// AD2: the stored records of one date (copies); a stamp may name who recorded it and why (byUserId, note: data/attendance-sources.js imports)
export const recordsOn = (date) => attendance.getAll().filter((r) => r.date === date).map((r) => ({ ...r }));
export function writeShiftCheckIn(userId, date, time, mode, stamp, more = false) {   // CI2: more
  if (!getUser(userId) || !isValidDate(date) || !isValidTime(time) || !MODES.includes(mode)) return fail("That check-in isn't valid.");
  const stored = recordOf(userId, date);
  if (stored?.checkIn && !more) return fail(`You already checked in at ${stored.checkIn}.`);
  if (stored?.checkIn) {   // CI2: one more session once the last is closed (the app's punch only)
    const again = anotherSessionProblem(userId, date, stored, stored.checkIn);
    return again ?? attendance.update(stored.id, openMore(stored, time, mode, stamp, userId));
  }
  return attendance.add({
    userId, date, checkIn: time, checkOut: null, mode, source: "punch",
    originalCheckIn: null, originalCheckOut: null,
    history: [{ at: new Date().toISOString(), byUserId: stamp?.byUserId ?? userId, action: "checked-in", note: stamp?.note ?? "" }],
    ...stampFields("checkIn", stamp), ...firstSessions(time, mode, stamp),
  });
}
export function writeShiftCheckOut(userId, date, time, stamp) {
  const record = recordOf(userId, date);
  if (!record?.checkIn) return fail("Check in first.");
  if (record.checkOut) return fail(`You already checked out at ${record.checkOut}.`);
  if (!isValidTime(time)) return fail("That check-out isn't valid.");
  return attendance.update(record.id, {
    checkOut: time,
    history: [...record.history, { at: new Date().toISOString(), byUserId: stamp?.byUserId ?? userId, action: "checked-out", note: stamp?.note ?? "" }],
    ...stampFields("checkOut", stamp, asOpened(record)), ...closeOpen(record, time, stamp),
  });
}
// HR completes a day left without a check-out (data/shift-punch.js completeShiftDay makes the checks).
export function writeCompletedDay(byUserId, userId, date, time, note) {
  const record = recordOf(userId, date);
  if (!record?.checkIn) return fail("There's no check-in that day.");
  if (record.checkOut) return fail(`The day already has a check-out (${record.checkOut}).`);
  if (!isValidTime(time)) return fail("Enter the check-out as HH:MM.", "time");
  return attendance.update(record.id, {
    checkOut: time,
    history: [...record.history, { at: new Date().toISOString(), byUserId, action: "regularized", note: `Check-out added: ${time}. ${note}`.trim() }],
    ...closeOpen(record, time, null),
  });
}

// ---------- I2 (2026-11-28): attendance corrections imported from a file ----------
// HR (or an Admin) records a correction to someone else's past day, approved at once (data/import-attendance.js, import:attendance-corrections).
// The checks are a person's own request's, in HR's words, then the same write as a finally approved request (applyCorrection), and the
// request is kept, approved, so the day shows it was corrected and by whom. Not the 7-day window: HR corrects older days too (the form refuses
// a day in an approved payroll month). Under the shift rules (from their start date) the person's shift decides the day: the form passes
// that day (data/shift-days.js shiftDayFor) as `shiftDay`, and its weekly off, its lateness and its end are used. A day with sample times
// (generated, not stored) can't be corrected. Additive: nothing above changed.
//   correctionProblem(actorId, userId, { date, issue, time, reason }, { shiftDay })   null, or a fail() in plain words (writes nothing)
//   importCorrection(actorId, userId, fields, { shiftDay })                          { ok, record } (the approved request) or a fail()
// AT1: ignoreRequestId leaves one waiting request out of the "a correction is waiting" check (a day fix being approved is itself waiting).
export function correctionProblem(actorId, userId, fields = {}, { shiftDay = null, ignoreRequestId = null } = {}) {
  const user = getUser(userId);
  if (!user) return fail("No such employee.");
  if (!isTracked(user)) return fail(`${user.name} is inactive.`);
  if (user.id === actorId) return fail("You can't correct your own attendance: someone else in HR does.");
  const date = String(fields.date ?? "").trim();
  const issue = String(fields.issue ?? "").trim();
  const time = String(fields.time ?? "").trim();
  const reason = String(fields.reason ?? "").trim();
  if (!ISSUES.includes(issue)) return fail("Choose late arrival, missed check-in or missed check-out.", "issue");
  if (!isValidDate(date)) return fail("Pick a valid date.", "date");
  if (!isValidTime(time)) return fail("Enter the time as HH:MM, like 09:40.", "time");
  if (reason.length < 3 || reason.length > 200) return fail("Give a reason of 3 to 200 characters.", "reason");
  const ctx = context();
  if (date > ctx.today) return fail("The day hasn't happened yet.", "date");
  const joined = joinedOn(user);
  if (joined && date < joined) return fail(`That day is before ${user.name} joined.`, "date");
  const day = deriveDay(ctx, user, date);
  const judged = shiftDay ?? day;
  if (day.status === "left" || judged.status === "left") return fail(`${user.name} wasn't working here that day.`, "date");
  if (!day.checkIn && (judged.status === "holiday" || judged.status === "weekend" || judged.status === "weekly-off")) return fail("No attendance is needed that day (a holiday, weekend or weekly off).", "date");
  if (!day.checkIn && judged.status === "on-leave") return fail(`${user.name} was on approved leave that day.`, "date");
  const record = recordOn(ctx, user, date);
  if (record && !record.id) return fail("That day's times are sample data, not a record: only a recorded day can be corrected.", "date");
  const t = toMinutes(time);
  const session = Number(fields.session) || 0;   // CI2
  if (issue === "late-arrival" && session > 0) {
    const p = record ? laterSessionProblem(record, session, time) : fail("There's no check-in that day to correct: use Missed check-in.", "issue");
    if (p) return p;
  } else if (issue === "late-arrival") {
    if (!record?.checkIn) return fail("There's no check-in that day to correct: use Missed check-in.", "issue");
    if (!(judged.minutesLate > 0)) return fail("The day isn't marked late, so there's no late arrival to correct.", "issue");
    if (t >= toMinutes(record.checkIn)) return fail(`The corrected time must be earlier than the recorded check-in (${record.checkIn}).`, "time");
  } else if (issue === "missed-check-in") {
    if (record?.checkIn) return fail(`A check-in at ${record.checkIn} is already recorded: use Late arrival to correct it.`, "issue");
  } else {
    if (!record?.checkIn) return fail("There's no check-in that day, so there's no check-out to add: add the check-in first.", "issue");
    if (record.checkOut) return fail(`A check-out at ${record.checkOut} is already recorded that day.`, "issue");
    if (date === ctx.today) return fail("The day isn't over yet: the check-out can still be made from Mark attendance.", "date");
    const opened = openSessionOf(record)?.in ?? record.checkIn;   // CI2
    const night = nightCheckOutJudge(record.userId, date, { ...record, checkIn: opened }, time);
    if (night && !night.ok) return fail(night.error, "time");
    if (!night && t <= toMinutes(opened)) return fail(`The check-out must be later than the check-in (${opened}).`, "time");
  }
  if (issue !== "missed-check-out" && session === 0) {
    // a corrected check-in is before the day's own end: the shift's end under the shift rules (not a night shift), else the old rule's (round 14F)
    const closes = shiftDay ? (shiftDay.crossesMidnight || toMinutes(shiftDay.shiftEnd) === null ? null : toMinutes(shiftDay.shiftEnd)) : checkInWindow(day).closes;
    if (closes !== null && t >= closes) return fail(`The corrected check-in has to be before ${clockLabel(closes)}.`, "time");
  }
  if (ctx.requests.some((r) => r.userId === user.id && r.date === date && r.status === "pending" && r.id !== ignoreRequestId)) return fail(`${user.name} has a correction waiting for that day: decide it first.`, "date");
  return null;
}

export function importCorrection(actorId, userId, fields = {}, opts = {}) {
  const problem = correctionProblem(actorId, userId, fields, opts);
  if (problem) return problem;
  const ctx = context();
  const record = recordOn(ctx, getUser(userId), fields.date);
  const at = new Date().toISOString();
  const added = regularizations.add({
    userId, date: fields.date, issue: fields.issue, time: fields.time, recordedTime: fields.issue === "late-arrival" ? record.checkIn : null, reason: String(fields.reason).trim(),
    status: "approved", stage: "done", managerId: managerFor(userId), appliedOn: ctx.today, importedBy: actorId,
    history: [{ stage: "hr", byUserId: actorId, decision: "approved", at, note: "Recorded by HR from an imported file" }],
  });
  if (!added.ok) return added;
  const applied = applyCorrection(added.record, actorId);
  if (applied.ok) return added;
  regularizations.remove(added.record.id);
  return applied;
}

// ---------- AT1 (2026-11-29): a day fix asked for in the app (data/attendance-requests.js) ----------
// Additive. A day fix is a correction request in this same list, marked at1, so pay (a waiting correction holds a day's settlement), the
// late-mark wait, My attendance's Pending and the inbox's corrections see it as they see any other. Its checks and its one-step decision
// are data/attendance-requests.js's. Approving it writes the day exactly as an imported correction is (correctionProblem, then
// applyCorrection). "Missed both" is stored as a missed check-in with checkOutTime: the check-in, then the check-out, each through
// applyCorrection; nothing stays written unless both fit.
//   openCorrectionFor(userId, date)                      the waiting correction request of that day (any kind), or null
//   addDayFix(fields)  updateDayFix(id, changes)         the request record (a day fix only)
//   dayFixApplyProblem(actorId, request, { shiftDay })   null, or why writing it now would be refused (writes nothing)
//   applyDayFix(actorId, request, { shiftDay })          writes the corrected times: { ok } or a fail()
export function openCorrectionFor(userId, date) {
  const r = regularizations.getAll().find((x) => x.userId === userId && x.date === date && x.status === "pending");
  return r ? JSON.parse(JSON.stringify(r)) : null;
}
export function addDayFix(fields) {
  return regularizations.add({ ...fields, at1: true });
}
export function updateDayFix(id, changes) {
  const r = regularizations.get(id);
  return r?.at1 ? regularizations.update(id, changes) : fail(`No day fix request ${id}.`);
}
const dayFixParts = (r) => (r.checkOutTime ? [{ issue: "missed-check-in", time: r.time }, { issue: "missed-check-out", time: r.checkOutTime }] : [{ issue: r.issue, time: r.time }]);
export function dayFixApplyProblem(actorId, request, { shiftDay = null } = {}) {
  const [first, second] = dayFixParts(request);
  const p = correctionProblem(actorId, request.userId, { date: request.date, issue: first.issue, time: first.time, reason: request.reason, session: request.session }, { shiftDay, ignoreRequestId: request.id });
  if (p || !second) return p;
  if (request.date >= todayIso()) return fail("The day isn't over yet: the check-out can still be made from Mark attendance.", "date");
  const night = nightCheckOutJudge(request.userId, request.date, { userId: request.userId, date: request.date, checkIn: first.time }, second.time);
  if (night && !night.ok) return fail(night.error, "checkOutTime");
  if (!night && toMinutes(second.time) <= toMinutes(first.time)) return fail(`The check-out must be later than the check-in (${first.time}).`, "checkOutTime");
  return null;
}
// ---------- CI2: a client visit's session, and flags added later ----------
// A client visit's punches stay with the visit (data/visits.js). On a day that also has an office or place check-in they are
// kept as a session of the day too, so the day's hours count them. session: { in, out, placeRef "visit:<id>", ... }.
export function putVisitSession(userId, date, session) {
  const record = recordOf(userId, date);
  if (!record?.checkIn) return { ok: true, skipped: true };
  const list = sessionsOf(record).filter((s) => s.placeRef !== session.placeRef);
  list.push(session);
  list.sort((a, b) => toMinutes(a.in) - toMinutes(b.in));
  const open = list.some((s) => !s.out);
  return attendance.update(record.id, { sessions: list, checkIn: list[0].in, checkOut: open ? null : list[list.length - 1].out });
}
// Adds a flag to every session at a place from a date on; returns how many.
export function flagSessions(userId, placeRef, flag, from) {
  let count = 0;
  for (const record of attendance.getAll().filter((r) => r.userId === userId && r.date >= from && r.sessions)) {
    let hit = 0;
    const sessions = sessionsOf(record).map((s) => {
      if (s.placeRef !== placeRef) return s;
      hit += 1;
      return { ...s, flags: [...new Set([...s.flags, flag])] };
    });
    if (!hit) continue;
    attendance.update(record.id, { sessions, flagged: true, flagReasons: [...new Set([...(record.flagReasons ?? []), flag])] });
    count += hit;
  }
  return count;
}

export function applyDayFix(actorId, request, opts = {}) {
  const problem = dayFixApplyProblem(actorId, request, opts);
  if (problem) return problem;
  const [a, b] = dayFixParts(request);
  const first = applyCorrection({ ...request, ...a }, actorId);
  if (!first.ok || !b) return first;
  const second = applyCorrection({ ...request, ...b }, actorId);
  if (second.ok) return second;
  attendance.remove(first.record.id);
  return second;
}