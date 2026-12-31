// data/attendance-store/seed.js (POLISH-2, step B): the sample data: who, which days, the special days and their requests
// Part of data/attendance-store.js, which lists the whole and exports it: import from there, not from here.

import { getUser } from "../store.js";
import { dayOffChecker, dayNumber, isoFromDayNumber } from "../holidays.js";
import { allRequests, managerFor } from "../leave-store.js";
import { isTracked, fromMinutes, stampOf, toMinutes } from "./times.js";

// ---------- seed (generated around the seed anchor: the first time it's read) ----------

// The nine active demo employees (Divya, EMP-1061, is inactive and gets nothing).
export const SEED_USERS = ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1017", "EMP-1023", "EMP-1029", "EMP-1042", "EMP-1088", "EMP-1105"];

// The four demo sign-in identities check in themselves; nobody checks in for them today.
export const SIGN_IN_IDS = ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1105"];

const MIN_SEED_DAYS = 14;

// A fixed number from a text, so the same person and day always get the same times.
function hash(text) {
  let h = 5381;
  for (const ch of text) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return h;
}

export const vary = (key, range) => hash(key) % range;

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
export function seedLeaveOn(approved, userId, date) {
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
export const TODAY_IN = { "EMP-1042": "09:12", "EMP-1017": "09:31", "EMP-1029": "09:20", "EMP-1088": "10:24" };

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
export function generateSeed({ date: today, minutes: now }) {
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