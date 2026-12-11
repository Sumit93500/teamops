// data/overtime.js (RS1, 2026-12-11): regular and overtime minutes of a shift-day, by the region pack of the person's office
// (data/region-settings.js), and the day's read-time flags (docs/regional-shifts.md). Nothing here writes, and nothing changes in pay:
// the payroll round will read overtimeFor(). SH1's overtime (data/shift-engine.js overtimeOf, the approval card) is unchanged.
//
// overtimeOfDay(input) is the rule, PURE (no storage, no clock: everything is passed in). overtimeFor / overtimeForWeek /
// overtimeForRange gather its inputs (read-only): the day's sessions (data/shift-days.js, read on the shift-day: a night shift is the
// date it starts on), the person's shift on that date, the pack of their office on that date (employmentOn, data/region-settings.js),
// the company holidays (closed ones), the pack's weekly off, and the approved SH1 overtime decisions. `now` (office time,
// { date, minutes }) is a parameter, used only for an open session ("Forgot to check out") and for which sample times have happened.
//
// The rule:
//   worked     the sum of the shift-day's CLOSED sessions (the gaps between them are not worked; an open session isn't counted yet)
//   kind       "holiday" (a closed company holiday), else "weeklyOff" (the pack's weekly off), else "weekday"
//   weekday    overtime above dailyOtAfterMin; with no daily threshold, above the shift's own length (start to end), unless the pack
//              has a WEEKLY threshold (US): then the week's (Monday to Sunday) weekday minutes above weeklyOtAfterMin, on the day that
//              passes it (no daily overtime at all)
//   weeklyOff, holiday   every worked minute is overtime
//   minOtMin   overtime counts only when it is at least this much; else 0 (all of it stays regular)
//   rate       pack.otRate[kind]; regularMin = worked - overtimeMin
//   approvedMin   the part covered by an approved overtime decision for that date (SH1's request path): min(overtime, its minutes)
//   flags      (read time, NEVER blocking) [{ key, label, tone }]: rest "Less than 11 h rest" (a pack with dailyRestMin: the previous
//              shift-day's last check-out to this one's first check-in), break "Break not taken" (a pack with a break rule: worked more
//              than breakAfterMin with no gap of breakMin and no scheduled break that long), daily-max "Over the daily maximum",
//              weekly-max "Over the weekly maximum" (the week's worked minutes so far), forgot "Forgot to check out" (a session still
//              open maxSessionMin or more after its check-in)
//
//   overtimeOfDay(input) -> day      overtimeFor(userId, date, { now }?) -> day | null
//   overtimeForRange(userId, from, to, { now }?) -> [day]      overtimeForWeek(userId, weekStart, { now }?) -> week | null
//   weekStartOf(date)   FLAG_LABELS   minutesText(n)
import { getUser } from "./store.js";
import { shiftRangeFor } from "./shift-days.js";
import { shiftReader, GENERAL_ID } from "./shifts-store.js";
import { shiftRulesApply } from "./shift-settings.js";
import { shiftShape, officeNow, addDays, dayNo, weekdayOf, DAY } from "./shift-engine.js";
import { shiftDaySummary } from "./day-sessions.js";
import { packOn, maxSessionMin } from "./region-settings.js";
import { overtimeDecisionsFor } from "./overtime-store.js";

export const FLAG_TONES = { forgot: "danger", rest: "warning", break: "info", "daily-max": "warning", "weekly-max": "warning" };
export const minutesText = (n) => { const h = Math.floor(n / 60), m = n % 60; return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`; };
export const FLAG_LABELS = {
  forgot: () => "Forgot to check out", rest: (p) => `Less than ${minutesText(p.dailyRestMin)} rest`, break: () => "Break not taken",
  "daily-max": () => "Over the daily maximum", "weekly-max": () => "Over the weekly maximum",
};
const flag = (key, pack) => ({ key, label: FLAG_LABELS[key](pack), tone: FLAG_TONES[key] });

export const weekStartOf = (date) => addDays(date, -((weekdayOf(date) + 6) % 7));   // the Monday on or before the date

// input: { date, record: { checkIn, checkOut, sessions? }, shift: { start, end, breakMin }, pack, holiday (bool), approvedMinutes (number|null),
//          weekRegularBefore, weekWorkedBefore (this week's weekday minutes and worked minutes before this day), prevLastOutAbs (null|minutes
//          since 1970's midnight), nowAbs (null|the same), maxSessionMin }
export function overtimeOfDay(input) {
  const { date, record, shift, pack, holiday = false, approvedMinutes = null, weekRegularBefore = 0, weekWorkedBefore = 0, prevLastOutAbs = null, nowAbs = null, maxSessionMin = 960 } = input;
  const shape = shiftShape(shift);
  const s = shiftDaySummary(record, shape);
  const base = dayNo(date) * DAY;
  const worked = s.workedMinutes;
  const kind = holiday ? "holiday" : (pack.weeklyOff ?? []).includes(weekdayOf(date)) ? "weeklyOff" : "weekday";
  const weekly = pack.weeklyOtAfterMin != null && pack.dailyOtAfterMin == null;
  let over = 0, weekRegularAfter = weekRegularBefore;
  if (kind !== "weekday") over = worked;
  else if (weekly) {
    weekRegularAfter = weekRegularBefore + worked;
    const t = pack.weeklyOtAfterMin;
    over = Math.max(0, weekRegularAfter - t) - Math.max(0, weekRegularBefore - t);
  } else {
    const t = pack.dailyOtAfterMin ?? shape.length;
    over = Math.max(0, worked - t);
  }
  if (over < (pack.minOtMin ?? 0)) over = 0;
  const weekWorkedAfter = weekWorkedBefore + worked;
  const flags = [];
  const firstInAbs = s.firstInRel === null ? null : base + s.firstInRel;
  const lastOutAbs = s.lastOutRel === null ? null : base + s.lastOutRel;
  if (s.open && nowAbs !== null && nowAbs - (base + s.open.inRel) >= maxSessionMin) flags.push(flag("forgot", pack));
  if (pack.dailyRestMin != null && prevLastOutAbs !== null && firstInAbs !== null && firstInAbs - prevLastOutAbs < pack.dailyRestMin) flags.push(flag("rest", pack));
  if (pack.breakAfterMin != null && pack.breakMin != null && worked > pack.breakAfterMin && s.longestGap < pack.breakMin && (shift.breakMin ?? 0) < pack.breakMin) flags.push(flag("break", pack));
  if (pack.maxDailyMin != null && worked > pack.maxDailyMin) flags.push(flag("daily-max", pack));
  if (pack.weeklyMaxMin != null && worked > 0 && weekWorkedAfter > pack.weeklyMaxMin) flags.push(flag("weekly-max", pack));
  return {
    date, kind, workedMin: worked, regularMin: worked - over, overtimeMin: over, rate: pack.otRate[kind],
    approvedMin: approvedMinutes === null ? 0 : Math.min(over, Math.max(0, approvedMinutes)),
    flags, night: Boolean(shape.crossesMidnight && s.count), sessions: s.count, open: Boolean(s.open),
    firstInAbs, lastOutAbs, weekRegularAfter, weekWorkedAfter, packId: pack.id ?? null, packName: pack.name,
  };
}

// The approved SH1 decisions' minutes by date (a rejected one, or none, approves nothing).
const approvedBy = (userId) => new Map(overtimeDecisionsFor(userId).filter((d) => d.status === "approved").map((d) => [d.date, d.minutes]));

export function overtimeForRange(userId, from, to, { now = officeNow() } = {}) {
  if (!getUser(userId) || dayNo(from) === null || dayNo(to) === null || from > to) return null;
  const start = weekStartOf(from);
  const days = shiftRangeFor(userId, addDays(start, -1), to, now) ?? [];
  const read = shiftReader();
  const approved = approvedBy(userId);
  const nowAbs = now ? dayNo(now.date) * DAY + now.minutes : null;
  const maxMin = maxSessionMin();
  const out = [];
  let weekRegular = 0, weekWorked = 0, prevLastOutAbs = null;
  for (const d of days) {
    if (d.date >= start && weekdayOf(d.date) === 1) { weekRegular = 0; weekWorked = 0; }
    const rules = read(shiftRulesApply(d.date) ? d.shiftId ?? GENERAL_ID : GENERAL_ID, d.date) ?? read(GENERAL_ID, d.date);
    const pack = { ...packOn(userId, d.date) };
    const record = { checkIn: d.checkIn ?? null, checkOut: d.incomplete ? null : d.checkOut ?? null, sessions: Array.isArray(d.sessions) ? d.sessions.map((x) => ({ in: x.in, out: x.out })) : null };
    const day = overtimeOfDay({
      date: d.date, record, shift: { start: rules.start, end: rules.end, breakMin: rules.breakMin ?? 0 }, pack,
      holiday: Boolean(d.holiday && d.holiday.kind !== "optional"), approvedMinutes: approved.get(d.date) ?? null,
      weekRegularBefore: weekRegular, weekWorkedBefore: weekWorked, prevLastOutAbs, nowAbs, maxSessionMin: maxMin,
    });
    weekRegular = day.weekRegularAfter; weekWorked = day.weekWorkedAfter;
    if (day.lastOutAbs !== null) prevLastOutAbs = day.lastOutAbs;
    else if (day.firstInAbs !== null) prevLastOutAbs = null;   // an open day: no rest is measured from it
    if (d.date >= from) out.push({ ...day, userId, shiftName: rules.name, officeId: pack.officeId });
  }
  return out;
}
export function overtimeFor(userId, date, opts = {}) {
  return overtimeForRange(userId, date, date, opts)?.[0] ?? null;
}
export function overtimeForWeek(userId, weekStart, opts = {}) {
  if (dayNo(weekStart) === null) return null;
  const from = weekStartOf(weekStart), to = addDays(from, 6);
  const days = overtimeForRange(userId, from, to, opts);
  if (!days) return null;
  const sum = (k) => days.reduce((n, d) => n + d[k], 0);
  return {
    userId, weekStart: from, weekEnd: to, days, workedMin: sum("workedMin"), regularMin: sum("regularMin"), overtimeMin: sum("overtimeMin"), approvedMin: sum("approvedMin"),
    flags: [...new Map(days.flatMap((d) => d.flags).map((f) => [f.key, f])).values()],
  };
}