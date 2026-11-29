// data/roster.js (AT1, 2026-11-29): the roster: people x days, read-only, from the shift layer (who is on which shift each day:
// data/shift-assignments.js, the rules on that date: data/shifts-store.js), with the closed holidays, approved leave and visits shown.
// Additive: nothing older reads it. Reads never write.
//
// Who sees whom (rosterScope):
//   HR / an Admin (attendance:view-all)  everyone active, filtered by department or office (branch)
//   anyone else                          themself, their team (their manager and the people with the same manager) and their own
//                                        direct reports (a manager): data/reporting.js, never anyone outside that
// One read for a page: the stores are read once, the cells are worked out only for the page's rows (25 a page), so 250 people cost one
// page's work.
//
//   rosterScope(viewerId)  rosterFor(viewerId, { from, days, department, office, query, page, pageSize })  weekStart(date)  monthDays(date)
import { getUser, getAllUsers, joiningDate, leavingDate } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf, directReportsOf } from "./reporting.js";
import { allRequests, LEAVE_POLICY } from "./leave-store.js";
import { allVisits, COUNTING, KIND_LABEL } from "./visits-store.js";
import { getAllHolidays } from "./holidays.js";
import { assignmentReader } from "./shift-assignments.js";
import { shiftReader } from "./shifts-store.js";
import { officeIdOf } from "./offices-store.js";
import { dayNo, addDays, shiftShape } from "./shift-engine.js";

export const PAGE_SIZE = 25;
const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const weekdayOf = (iso) => (dayNo(iso) + 4) % 7;   // 1970-01-01 was a Thursday
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };

// Monday of the week a date falls in
export const weekStart = (iso) => addDays(iso, -((weekdayOf(iso) + 6) % 7));
// the number of days in the date's month, and its first day
export function monthDays(iso) {
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7));
  return { from: `${iso.slice(0, 7)}-01`, days: new Date(Date.UTC(y, m, 0)).getUTCDate() };
}

// null: everyone; else the Set of ids this person may see
export function rosterScope(viewerId) {
  const viewer = active(viewerId);
  if (!viewer) return new Set();
  if (hasPermission(viewer, "attendance:view-all")) return null;
  const ids = new Set([viewer.id]);
  const mgr = managerOf(viewer.id);
  if (mgr) {
    ids.add(mgr);
    for (const u of getAllUsers()) if (u.id !== viewer.id && managerOf(u.id) === mgr) ids.add(u.id);
  }
  for (const u of directReportsOf(viewer.id)) ids.add(u.id);
  return ids;
}

// { ok, days: [{ date, weekday, day, holiday }], rows: [{ id, name, department, officeId, cells: [...] }], total, page, pages, all }
// a cell: { date, kind: "shift" | "off" | "holiday" | "leave" | "visit" | "none", label, shiftId?, start?, end?, night?, swapped?, half? }
export function rosterFor(viewerId, { from, days = 7, department = "", office = "", query = "", page = 1, pageSize = PAGE_SIZE } = {}) {
  const scope = rosterScope(viewerId);
  if (scope instanceof Set && scope.size === 0) return { ok: false, error: "Sign in again." };
  if (dayNo(from) === null) return { ok: false, error: "Pick a date." };
  const n = Math.max(1, Math.min(31, Number(days) || 7));
  const dates = Array.from({ length: n }, (_, i) => addDays(from, i));
  const last = dates.at(-1);
  const holidays = new Map(getAllHolidays().filter((h) => h.kind !== "optional").map((h) => [h.date, h]));
  const q = String(query ?? "").trim().toLowerCase();
  const people = getAllUsers()
    .filter((u) => u.status !== "inactive" && (scope === null || scope.has(u.id)))
    .filter((u) => !department || u.department === department)
    .filter((u) => !office || officeIdOf(u.id) === office)
    .filter((u) => !q || u.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const size = Math.max(1, Number(pageSize) || PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(people.length / size));
  const p = Math.min(Math.max(1, Number(page) || 1), pages);
  const shown = people.slice((p - 1) * size, p * size);
  const ids = new Set(shown.map((u) => u.id));
  const leave = allRequests().filter((r) => ids.has(r.userId) && r.status === "approved" && r.type !== "wfh" && r.from <= last && r.to >= from);
  const visits = allVisits().filter((v) => ids.has(v.personId) && COUNTING.includes(v.status));
  const assign = assignmentReader(), rules = shiftReader();
  const cell = (u, date) => {
    const joined = joiningDate(u.dateOfJoining), left = leavingDate(u);
    if ((joined && date < joined) || (left && date > left)) return { date, kind: "none", label: joined && date < joined ? "Not joined yet" : "Left" };
    const h = holidays.get(date);
    if (h) return { date, kind: "holiday", label: h.name };
    const lv = leave.find((r) => r.userId === u.id && r.from <= date && date <= r.to);
    if (lv && lv.duration === "full") return { date, kind: "leave", label: LEAVE_POLICY[lv.type]?.label ?? "Leave" };
    const vs = visits.find((v) => v.personId === u.id && v.dates.includes(date));
    if (vs) return { date, kind: "visit", label: `${KIND_LABEL[vs.kind] ?? "Visit"}: ${vs.siteName}` };
    const a = assign(u.id, date);
    const s = rules(a.shiftId, date);
    if (s.weeklyOffDays?.includes(weekdayOf(date))) return { date, kind: "off", label: "Weekly off" };
    const c = { date, kind: "shift", label: s.name, shiftId: a.shiftId, start: s.start, end: s.end, night: shiftShape(s).crossesMidnight, swapped: a.source === "swap" };
    return lv ? { ...c, half: lv.duration, halfLabel: `${LEAVE_POLICY[lv.type]?.label ?? "Leave"}, ${lv.duration === "first-half" ? "first half" : "second half"}` } : c;
  };
  return {
    ok: true, all: scope === null, total: people.length, page: p, pages, pageSize: size,
    days: dates.map((date) => ({ date, weekday: WEEKDAY[weekdayOf(date)], day: Number(date.slice(8, 10)), holiday: holidays.get(date)?.name ?? null })),
    rows: shown.map((u) => ({ id: u.id, name: u.name, department: u.department, officeId: officeIdOf(u.id), cells: dates.map((d) => cell(u, d)) })),
  };
}