// data/exit-notice.js (FT1, 2026-12-19): the notice period by grade, the countdown to the last working day, and HR's waiver or buyout of a shortfall
// (docs/onboarding-exit-documents.md, "Notice period").
//   "officeos:notice-by-grade"      { version: 1, map { "<grade id GR-n>": days }, history [{ at, by, gradeId, days | null }] }
//   "officeos:exit-notice-actions"  { version: 1, next, list: [{ id "NA-n", requestId, userId, kind "waiver" | "buyout", days, reason, by, at, cancelled: false | { by, at } }] }
// NOTICE DAYS: a person's grade is their designation's (MD1's md-designation-grades); when HR has set days for that grade they win, else the
// employment type's days as before (data/exits.js noticeSettings). Only a NEW resignation takes them: a sent one keeps the noticeDays it stored.
// THE COUNTDOWN is worked out when read: calendar days from today to the last working day. SHORTFALL: the notice days less the days from the
// resignation to the last working day (the same count PY2's settlement uses). A WAIVER (the shortfall is let go) or a BUYOUT (the person pays for
// it) is recorded by HR (exit:manage) with a reason, never on their own resignation, while the resignation is live; one at a time; audited (ids
// and days, never the reason's words). The money stays PY2's: the settlement statement charges the shortfall unless HR waives it there
// (data/settlements.js waiveNotice); its card shows this record so HR can do that. Payroll maths is not changed here.
// This module never imports exits.js (exits.js imports it).
import { load, save, remove } from "../core/storage.js";
import { getUser } from "./store.js";
import { dayNumber } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { mayManage } from "./checklists.js";
import { logEvent } from "./audit-trail.js";
import { seedGrades, seedDesignationGrades, seedNoticeByGrade } from "./grade-seed.js";

const GKEY = "notice-by-grade", AKEY = "exit-notice-actions";
export const NOTICE_GRADE_MAX = 180, REASON_MIN = 5, REASON_MAX = 300;
export const NOTICE_ACTION = { waiver: "Waived", buyout: "Bought out" };
const LIVE = ["waiting-manager", "waiting-hr", "approved"];
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const iso = () => new Date().toISOString();
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const gBox = () => { const b = load(GKEY); return b && b.version === 1 && b.map && typeof b.map === "object" && Array.isArray(b.history) ? b : seedNoticeByGrade(); };
const aBox = () => { const b = load(AKEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const grades = () => (load("md-grades") ?? seedGrades()).list ?? [];
const requestOf = (id) => (load("exit-requests")?.list ?? []).find((r) => r.id === id) ?? null;
export const mayManageNotice = (id) => mayManage(id, "exit");

// ---------- notice days by grade ----------
// { gradeId, gradeLabel, days } for this person's grade when HR set days for it; else null (the employment type decides)
export function gradeNoticeFor(userId) {
  const u = getUser(userId);
  const gradeId = u ? (load("md-designation-grades") ?? seedDesignationGrades()).map?.[u.designation] ?? null : null;
  if (!gradeId) return null;
  const days = gBox().map[gradeId];
  if (!Number.isInteger(days)) return null;
  return { gradeId, gradeLabel: grades().find((g) => g.id === gradeId)?.label ?? gradeId, days };
}
// Every grade with its notice days (null = the employment type's), for the Exit page's settings; null without exit:manage.
export function gradeNoticeList(viewerId) {
  if (!mayManageNotice(viewerId)) return null;
  const m = gBox().map;
  return grades().map((g) => ({ gradeId: g.id, code: g.code, label: g.label, status: g.status, level: g.level ?? null, days: Number.isInteger(m[g.id]) ? m[g.id] : null }))
    .sort((a, b) => (a.level ?? 99) - (b.level ?? 99) || a.label.localeCompare(b.label));
}
// days: a whole number 0 to 180, or "" / null to go back to the employment type's
export function setGradeNotice(actorId, gradeId, days) {
  if (!mayManageNotice(actorId)) return fail("You can't change the notice period.");
  const g = grades().find((x) => x.id === gradeId);
  if (!g) return fail("That grade wasn't found.", "grade");
  const off = days === "" || days === null || days === undefined;
  const n = Number(days);
  if (!off && (!Number.isInteger(n) || n < 0 || n > NOTICE_GRADE_MAX)) return fail(`Enter whole days from 0 to ${NOTICE_GRADE_MAX}, or leave it empty.`, "days");
  const b = gBox();
  if ((b.map[gradeId] ?? null) === (off ? null : n)) return { ok: true, list: gradeNoticeList(actorId) };
  if (off) delete b.map[gradeId]; else b.map[gradeId] = n;
  b.history.push({ at: iso(), by: actorId, gradeId, days: off ? null : n });
  if (!save(GKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "exit-settings-changed", detail: `Notice period for grade ${g.code}: ${off ? "the employment type's" : `${n} days`}` });
  return { ok: true, list: gradeNoticeList(actorId) };
}

// ---------- the countdown and the shortfall ----------
const live = (requestId) => aBox().list.filter((a) => a.requestId === requestId && !a.cancelled).at(-1) ?? null;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
// The notice as it stands for a resignation: { noticeDays, lastDay, served, short, daysLeft, words, action }
export function noticeOf(r, today = todayLocal()) {
  if (!r) return null;
  const served = Math.max(0, dayNumber(r.lastDay) - dayNumber(r.appliedOn)), noticeDays = Number.isInteger(r.noticeDays) ? r.noticeDays : null;
  const short = noticeDays === null ? 0 : Math.max(0, noticeDays - served), left = dayNumber(r.lastDay) - dayNumber(today);
  const done = ["completed", "withdrawn", "rejected"].includes(r.status);
  const words = done ? "" : left > 0 ? `${plural(left, "day")} to the last working day` : left === 0 ? "The last working day is today" : `The last working day was ${plural(-left, "day")} ago`;
  const a = live(r.id);
  return { requestId: r.id, noticeDays, lastDay: r.lastDay, served, short, daysLeft: done ? null : left, words,
    action: a ? { id: a.id, kind: a.kind, label: NOTICE_ACTION[a.kind], days: a.days, by: a.by, byName: getUser(a.by)?.name ?? a.by, at: a.at, reason: a.reason } : null };
}
export const noticeFor = (requestId, today = todayLocal()) => noticeOf(requestOf(requestId), today);
// Every waiver and buyout (for the Exit pipeline report and the settlement card), live ones only
export const noticeActions = () => copy(aBox().list.filter((a) => !a.cancelled));

// kind "waiver" | "buyout"; days: of the shortfall it covers (1 to the shortfall); reason 5 to 300 characters
export function recordNoticeAction(actorId, requestId, kind, f = {}, today = todayLocal()) {
  const r = requestOf(requestId);
  if (!r) return fail("That resignation wasn't found.");
  if (!mayManageNotice(actorId)) return fail("Only HR can waive or buy out notice.");
  if (actorId === r.userId) return fail("You can't decide your own notice.");
  if (!LIVE.includes(r.status)) return fail("The resignation isn't live any more.");
  if (!Object.hasOwn(NOTICE_ACTION, kind)) return fail("Choose waive or buy out.", "kind");
  const n = noticeOf(r, today);
  if (!n.short) return fail("They serve their full notice: there is nothing to waive or buy out.");
  if (live(requestId)) return fail("Notice is already waived or bought out. Take that back first.");
  const days = f.days === undefined || f.days === "" ? n.short : Number(f.days);
  if (!Number.isInteger(days) || days < 1 || days > n.short) return fail(`Enter whole days from 1 to ${n.short}.`, "days");
  const reason = clean(f.reason);
  if (reason.length < REASON_MIN || reason.length > REASON_MAX || /[<>]/.test(reason)) return fail(`Say why (${REASON_MIN} to ${REASON_MAX} characters, without < or >).`, "reason");
  const b = aBox(), row = { id: `NA-${b.next}`, requestId, userId: r.userId, kind, days, reason, by: actorId, at: iso(), cancelled: false };
  b.list.push(row); b.next += 1;
  if (!save(AKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: r.userId, kind: kind === "waiver" ? "exit-notice-waived" : "exit-notice-bought-out", detail: `${requestId}: ${days} of ${n.short} days short, reason recorded` });
  return { ok: true, record: noticeFor(requestId, today) };
}
export function cancelNoticeAction(actorId, requestId, today = todayLocal()) {
  const r = requestOf(requestId);
  if (!r) return fail("That resignation wasn't found.");
  if (!mayManageNotice(actorId) || actorId === r.userId) return fail("Only HR can take this back.");
  if (!LIVE.includes(r.status)) return fail("The resignation isn't live any more.");
  const b = aBox(), a = b.list.filter((x) => x.requestId === requestId && !x.cancelled).at(-1);
  if (!a) return fail("Nothing is waived or bought out.");
  a.cancelled = { by: actorId, at: iso() };
  if (!save(AKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: r.userId, kind: "exit-notice-cleared", detail: `${requestId}: ${a.id} taken back` });
  return { ok: true, record: noticeFor(requestId, today) };
}
export function resetNotice() { remove(GKEY); remove(AKEY); }