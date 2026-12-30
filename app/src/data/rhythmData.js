// RD1: reads the real days, people and runs for the Admin home's widgets and hands them to the pure rules in data/rhythm.js.
// Nothing here writes. Scope: the same rule as Team attendance (data/reporting.js teamScope: everyone with attendance:view-all,
// else the person's direct reports).
//   personDays(date, scope, now)      -> person-days (rhythm.js shape) for everyone tracked that day, in scope
//   rhythmToday(viewerId, filters)    -> { date, now, days, arrivals, chips, notIn, trends, week, offices, departments, scopeAll }
//   payrollState(today)               -> F7: { year, month, label, opensOn, steps } from payroll-store's run and payroll-payments
//   peopleNow(today)                  -> F8: { active, joinedThisMonth, faces }
//   offToday(date, scope)             -> who is on leave today, and the next leave to start
import { shiftTeamFor } from "../../../assets/js/data/shift-days.js";
import { officeNow, toMin, addDays, weekdayOf } from "../../../assets/js/data/shift-engine.js";
import { getAllUsers, getAllDepartments, activeHeadcount, joiningDate } from "../../../assets/js/data/store.js";
import { getOffices, officeIdOf } from "../../../assets/js/data/offices-store.js";
import { teamScope } from "../../../assets/js/data/reporting.js";
import { storedRun } from "../../../assets/js/data/payroll-store.js";
import { runPaid } from "../../../assets/js/data/payroll-payments.js";
import { allRequests } from "../../../assets/js/data/leave-store.js";
import { can } from "../../../assets/js/core/rbac.js";
import { arrivals, chips, chipsOrGap, notInYet, trend, weekBars, filterDays, payrollSteps } from "./rhythm.js";

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// one shift-day -> the rhythm.js person-day
function personDay(day, person) {
  const start = toMin(day.shiftStart) ?? 0;
  let end = toMin(day.shiftEnd) ?? start;
  if (day.crossesMidnight || end < start) end += 1440;
  const lateAfter = toMin(day.lateAfter);
  const grace = lateAfter === null || lateAfter === undefined ? 0 : (lateAfter - start + 1440) % 1440;
  const opens = day.window?.opens ?? start - 120;
  let inAt = day.checkIn ? toMin(day.checkIn) : null;
  if (inAt !== null && (day.crossesMidnight || end > 1440) && inAt < opens) inAt += 1440;   // a night shift's early-morning check-in is the next day's
  return {
    userId: day.userId, name: person?.name ?? day.userId, status: day.status, inAt, start, grace, end, opens,
    crossesMidnight: Boolean(day.crossesMidnight || end > 1440), halfDayLeave: day.halfDayLeave ?? null,
    officeId: officeIdOf(day.userId) ?? "", department: person?.department ?? "", shiftName: day.shiftName ?? "",
  };
}
export function personDays(date, scope, now) {
  const people = new Map(getAllUsers().map((u) => [u.id, u]));
  return shiftTeamFor(date, now).filter((d) => scope === null || scope.has(d.userId)).map((d) => personDay(d, people.get(d.userId)));
}
const viewerScope = (viewerId) => teamScope(viewerId, can("attendance:view-all"));

// Monday of the week `date` is in
const mondayOf = (date) => addDays(date, -((weekdayOf(date) + 6) % 7));

export function rhythmToday(viewerId, { office = "", dept = "" } = {}, nowMs = Date.now()) {
  const now = officeNow(nowMs);
  const scope = viewerScope(viewerId);
  const days = filterDays(personDays(now.date, scope, now), { office, dept });
  // F8: the last 7 days at the same minute of the day (a day nobody was due on is a gap)
  const past = [];
  for (let k = 6; k >= 1; k -= 1) {
    const date = addDays(now.date, -k);
    past.push({ date, days: filterDays(personDays(date, scope, now), { office, dept }) });
  }
  const series = (key) => [...past.map((p) => chipsOrGap(p.days, now.minutes)?.[key] ?? null), chipsOrGap(days, now.minutes)?.[key] ?? null];
  const today = chips(days, now.minutes);
  const trends = {
    present: trend(series("present")), late: trend(series("late"), { downIsGood: true }),
    onLeave: trend(series("onLeave")), notInYet: trend(series("notInYet"), { downIsGood: true }),
  };
  // F5: the week, Mon to Sun: a past day's whole day, today so far, a day to come empty
  const monday = mondayOf(now.date);
  const perDay = [];
  for (let k = 0; k < 7; k += 1) {
    const date = addDays(monday, k);
    const future = date > now.date;
    const list = future ? [] : date === now.date ? days : filterDays(personDays(date, scope, now), { office, dept });
    perDay.push({ date, label: WEEKDAY[weekdayOf(date)], future, chips: future ? null : chipsOrGap(list, date === now.date ? now.minutes : 1440) });
  }
  const officeIds = new Set(personDays(now.date, scope, now).map((p) => p.officeId));
  const deptCodes = new Set(personDays(now.date, scope, now).map((p) => p.department));
  return {
    date: now.date, now: now.minutes, days, scopeAll: scope === null,
    arrivals: arrivals(days, { now: now.minutes }), chips: today, notIn: notInYet(days, now.minutes), trends, week: weekBars(perDay),
    offices: getOffices().filter((o) => officeIds.has(o.id)).map((o) => ({ value: o.id, label: o.name })),
    departments: getAllDepartments().filter((d) => deptCodes.has(d.code)).map((d) => ({ value: d.code, label: d.name })),
  };
}

// F7: the current month's run. Opens: the first day the month can be prepared (its last day + 8: corrections and leave stay open 7 days
// back, payroll-store runProblems); shown while nothing is prepared.
export function payrollState(today) {
  const year = Number(today.slice(0, 4)), month = Number(today.slice(5, 7));
  const run = storedRun(year, month);
  const key = `${year}-${String(month).padStart(2, "0")}`;
  const last = addDays(month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`, -1);
  const opensOn = addDays(last, 8);
  const steps = payrollSteps({ stored: run?.status ?? null, paid: run?.status === "approved" ? runPaid(key) : false, monthEnded: today > last });
  return { year, month, label: MONTHS[month - 1], opensOn, steps };
}

// F8: the People tile: active headcount, who joined this month (by their joining date, up to today), the first few faces
export function peopleNow(today) {
  const users = getAllUsers().filter((u) => u.status !== "inactive");
  const month = today.slice(0, 7);
  const joined = users.filter((u) => { const j = joiningDate(u.dateOfJoining); return j && j.slice(0, 7) === month && j <= today; });
  return { active: activeHeadcount(), joinedThisMonth: joined.length, faces: users.slice(0, 4).map((u) => ({ id: u.id, name: u.name })), more: Math.max(0, users.length - 4) };
}

// Off today: approved leave covering today (not work from home), in scope; and the next approved leave to start after today
export function offToday(viewerId, today) {
  const scope = viewerScope(viewerId);
  const people = new Map(getAllUsers().map((u) => [u.id, u]));
  const approved = allRequests().filter((r) => r.status === "approved" && r.type !== "wfh" && (scope === null || scope.has(r.userId)));
  const off = approved.filter((r) => r.from <= today && today <= r.to).map((r) => ({ id: r.userId, name: people.get(r.userId)?.name ?? r.userId }));
  const next = approved.filter((r) => r.from > today).sort((a, b) => a.from.localeCompare(b.from))[0] ?? null;
  return { off, next: next ? { name: people.get(next.userId)?.name ?? next.userId, from: next.from } : null };
}