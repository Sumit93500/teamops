// RD1: the Admin home's live attendance, as pure functions (no store, no clock, no DOM): rhythmData.js reads the real days and
// passes them in; tests/live/react/rd1.mjs U checks every rule here in node.
//
// A person-day (rhythmData.js personDay()):
//   { userId, name, status, inAt, start, grace, end, opens, crossesMidnight, halfDayLeave, officeId, department, shiftName }
//   status   the day's status under the person's shift (data/shift-days.js): present, late, not-yet, absent, on-leave, holiday,
//            weekly-off, weekend, no-data, not-joined, left, half-day, short-leave, on-site, visit-planned
//   inAt     the first check-in in minutes from the day's midnight on the day's own axis (a night shift's early-morning check-in
//            belongs to the next day: shift-engine's rule), or null
//   start    the shift's start in minutes; grace: the shift's grace minutes (shift rules graceMin: late after start + grace)
//   end      the shift's end in minutes from the day's midnight (past 1440 for a night shift)
//
//   expectedAt(p)                     start + grace (a first-half leave starts at the shift's middle): when p is due in
//   scheduled(p)                      expected to work today: a check-in always counts; never on a holiday, weekly off, leave, no data
//   arrivals(days, { now, from, to }) the step lines: expected(t), actual(t), the axis, the lanes, behind, the night shifts that continue
//   notInYet(days, now)               F2: scheduled, not on leave, no check-in by now; most overdue first
//   chips(days, now)                  F8: present (on time), late, on leave, not in yet, overdue, all as at minute `now`
//   trend(series, { downIsGood })     F8: today against the day before and the 7-day sparkline (null = a gap, never 0)
//   weekBars(perDay)                  F5: Mon to Sun bars: on time, late, leave (null for a day still to come)
//   filterDays(days, { office, dept }) F5: the Office and Department filters
//   payrollSteps(state)               F7: the payroll run's 4 steps from its real state
//   lateWords(min) / clockOf(min)     "6h 14m late", "22:00"
export const DAY = 1440;
export const AXIS = { from: 360, to: DAY };   // 06:00 to 24:00
const OFF = new Set(["holiday", "weekly-off", "weekend", "no-data", "not-joined", "left"]);
const pad = (n) => String(n).padStart(2, "0");
export const clockOf = (min) => { const m = ((Math.round(min) % DAY) + DAY) % DAY; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
export function lateWords(min) {
  const m = Math.max(0, Math.round(min)), h = Math.floor(m / 60), r = m % 60;
  return h ? `${h}h ${r}m late` : `${r}m late`;
}

export const expectedAt = (p) => (p.halfDayLeave === "first-half" ? p.start + Math.floor((p.end - p.start) / 2) : p.start) + (p.grace || 0);
export function scheduled(p) {
  if (p.inAt !== null && p.inAt !== undefined) return true;
  return !OFF.has(p.status) && p.status !== "on-leave";
}
const inBy = (p, t) => p.inAt !== null && p.inAt !== undefined && p.inAt <= t;
const lateArrival = (p) => p.inAt > expectedAt(p);

// expected(t) and actual(t) as step points [{ t, n }], from the axis start to its end; the axis starts earlier when a shift needs it
export function arrivals(days, { now, from = AXIS.from, to = AXIS.to } = {}) {
  const due = days.filter(scheduled);
  const earliest = Math.min(from, ...due.map((p) => Math.floor(Math.min(p.start, p.inAt ?? p.start) / 60) * 60).filter((x) => x >= 0));
  const axis = { from: Math.max(0, earliest), to };
  const clamp = (t) => Math.min(axis.to, Math.max(axis.from, t));
  const expTimes = due.map((p) => clamp(expectedAt(p))).sort((a, b) => a - b);
  const actTimes = days.filter((p) => p.inAt !== null && p.inAt !== undefined && p.inAt <= axis.to).map((p) => clamp(p.inAt)).sort((a, b) => a - b);
  const steps = (times) => {
    const out = [{ t: axis.from, n: times.filter((x) => x <= axis.from).length }];
    for (const t of [...new Set(times)].filter((x) => x > axis.from)) out.push({ t, n: times.filter((x) => x <= t).length });
    return out;
  };
  const countAt = (times, t) => times.filter((x) => x <= t).length;
  const lanes = laneRows(due);
  return {
    axis, expected: steps(expTimes), actual: steps(actTimes), total: due.length,
    expectedNow: now === undefined ? null : countAt(expTimes, now), actualNow: now === undefined ? null : countAt(actTimes, now),
    behind: now === undefined ? null : Math.max(0, countAt(expTimes, now) - countAt(actTimes, now)),
    continues: due.filter((p) => p.end > axis.to).map((p) => p.userId),
    lanes, empty: due.length === 0,
  };
}
// the shifts as lanes: each shift's span on the axis (clamped; a night shift is marked as continuing), who is in of who is due
function laneRows(due) {
  const by = new Map();
  for (const p of due) {
    const k = p.shiftName || "Shift";
    if (!by.has(k)) by.set(k, { name: k, start: p.start, end: p.end, people: [] });
    by.get(k).people.push(p);
  }
  return [...by.values()].sort((a, b) => a.start - b.start || a.name.localeCompare(b.name))
    .map((l) => ({ name: l.name, start: l.start, end: Math.min(l.end, DAY), continues: l.end > DAY, due: l.people.length, in: l.people.filter((p) => p.inAt !== null && p.inAt !== undefined).length,
      people: l.people.map((p) => ({ userId: p.userId, name: p.name, inAt: p.inAt ?? null, late: p.inAt !== null && p.inAt !== undefined && lateArrival(p) })) }));
}

// F2: who is not in yet: expected today (their shift has started or starts later today), no check-in by now, not on leave
export function notInYet(days, now) {
  return days.filter((p) => scheduled(p) && p.status !== "on-leave" && !inBy(p, now))
    .map((p) => {
      const overdue = now > expectedAt(p);
      return { ...p, overdue, lateBy: overdue ? now - p.start : 0, words: overdue ? lateWords(now - p.start) : `starts ${clockOf(p.start)}` };
    })
    .sort((a, b) => (b.overdue - a.overdue) || (b.lateBy - a.lateBy) || (a.start - b.start) || a.name.localeCompare(b.name));
}

// F8: the four chips as at minute `now` of the day (a past day is read as at the same minute, so days compare like for like)
export function chips(days, now) {
  const c = { present: 0, late: 0, onLeave: 0, notInYet: 0, overdue: 0, due: 0 };
  for (const p of days) {
    if (inBy(p, now)) { c[lateArrival(p) ? "late" : "present"] += 1; c.due += 1; continue; }
    if (p.status === "on-leave") { c.onLeave += 1; continue; }
    if (!scheduled(p)) continue;
    c.due += 1; c.notInYet += 1;
    if (now > expectedAt(p)) c.overdue += 1;
  }
  return c;
}
// a day with nobody due and nobody on leave is a gap (null), never a zero
export const chipsOrGap = (days, now) => { const c = chips(days, now); return c.due === 0 && c.onLeave === 0 ? null : c; };

// F8: series = the last 7 days' values, oldest first, today last (null = a gap). diff against the day before; good: the change is
// the wanted way (up for Present and On leave is neutral: downIsGood false; down for Late and Not in yet)
export function trend(series, { downIsGood = false } = {}) {
  const today = series[series.length - 1], before = series[series.length - 2];
  if (today === null || today === undefined || before === null || before === undefined) return { diff: null, words: "no day before to compare", good: null, series };
  const diff = today - before;
  const words = diff === 0 ? "same as yesterday" : `${diff > 0 ? "▲" : "▼"} ${Math.abs(diff)} vs yesterday`;
  return { diff, words, good: diff === 0 ? null : downIsGood ? diff < 0 : diff > 0, series };
}

// F5: the week's bars from each day's chips (null for a day to come or a gap)
export const weekBars = (perDay) => perDay.map((d) => (d.chips ? { date: d.date, label: d.label, onTime: d.chips.present, late: d.chips.late, leave: d.chips.onLeave, future: false } : { date: d.date, label: d.label, onTime: 0, late: 0, leave: 0, future: Boolean(d.future), gap: !d.future }));

// F5: office ("" = all) and department ("" = all)
export const filterDays = (days, { office = "", dept = "" } = {}) => days.filter((p) => (!office || p.officeId === office) && (!dept || p.department === dept));

// F7: the payroll run's real state -> 4 steps. state: { stored: null | "prepared" | "approved", paid: boolean, monthEnded: boolean }
// Attendance: the month is still being recorded (no run stored, the month not over); Inputs: the month is over, the run not prepared
// (the payroll inputs are still open); Review: prepared, waiting for an approver; Pay: approved, payments not all done; done: paid.
export const PAY_STEPS = ["Attendance", "Inputs", "Review", "Pay"];
export function payrollSteps({ stored = null, paid = false, monthEnded = false } = {}) {
  const current = stored === "approved" ? (paid ? 4 : 3) : stored === "prepared" ? 2 : monthEnded ? 1 : 0;
  const status = stored === "approved" ? (paid ? "Paid" : "Approved, paying") : stored === "prepared" ? "Prepared, waiting for approval" : "Not started";
  return { current, status, started: Boolean(stored), steps: PAY_STEPS.map((name, i) => ({ name, state: i < current ? "done" : i === current ? "current" : "todo" })) };
}