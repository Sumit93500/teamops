// data/punch-window.js (RD2-D, 2026-12-31): the punch window. A punch, check-in or check-out, any session of the day and any role (the Admin
// too), is allowed only from the shift's early check-in allowance before its start (the shift's earliestCheckInMin, else 60 minutes) up to the
// shift's END; a night shift ends the next morning. After the end a session still open is not closed: it is a missed check-out, fixed by a
// regularization. Days under the old rules (before the shift rules start date) have no window here and keep their old checks.
// Read only, nothing stored. It reads no attendance record, so data/attendance-store.js may ask it (shiftOverOn) without a load cycle.
//
//   shiftWindowOn(userId, date)        -> { date, opens, closes, start, crossesMidnight } in minutes from the date's midnight, or null
//   phaseOf(win, now?)                 -> "before" | "open" | "after"
//   shiftOverOn(userId, date, now?)    -> true once the window of that date's shift has closed (false under the old rules)
//   OPENS_AT(hhmm)  SHIFT_OVER(hhmm)   the two refusals in words
import { assignmentReader } from "./shift-assignments.js";
import { shiftReader } from "./shifts-store.js";
import { shiftRulesApply } from "./shift-settings.js";
import { shiftShape, officeNow, dayNo, DAY } from "./shift-engine.js";

export const EARLY_DEFAULT_MIN = 60;   // a shift without its own early check-in allowance opens an hour before its start
export const OPENS_AT = (opens) => `Check-in opens at ${opens}.`;
export const SHIFT_OVER = (end) => `Your shift ended at ${end}. If you missed a check-out, ask for a fix.`;

export function shiftWindowOn(userId, date) {
  if (!date || !shiftRulesApply(date)) return null;
  const a = assignmentReader()(userId, date);
  const rules = a ? shiftReader()(a.shiftId, date) : null;
  if (!rules) return null;
  const s = shiftShape(rules);
  if (s.start === null || Number.isNaN(s.end)) return null;
  const early = Number.isFinite(rules.earliestCheckInMin) ? rules.earliestCheckInMin : EARLY_DEFAULT_MIN;
  return { date, opens: s.start - early, closes: s.end, start: s.start, crossesMidnight: s.crossesMidnight };
}

// now, in minutes from the window's own date's midnight (a night shift's morning is past 1440)
const relOf = (date, now) => (dayNo(now.date) - dayNo(date)) * DAY + now.minutes;
export function phaseOf(win, now = officeNow()) {
  const t = relOf(win.date, now);
  return t < win.opens ? "before" : t >= win.closes ? "after" : "open";
}
export function shiftOverOn(userId, date, now = officeNow()) {
  const w = shiftWindowOn(userId, date);
  return Boolean(w) && phaseOf(w, now) === "after";
}