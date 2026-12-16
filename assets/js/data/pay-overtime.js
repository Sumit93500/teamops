// data/pay-overtime.js (PY1, 2026-12-16): overtime in pay (docs/payroll-inputs.md). The minutes, the kind of day and the rate are RS1's (data/overtime.js): only the
// minutes of an APPROVED overtime decision (approvedMin) are ever paid.
//   pay = the full monthly gross / the month's scheduled minutes x the paid minutes x the rate of that kind of day
//   scheduled minutes = the month's working days (the figure the loss of pay uses) x the length of the person's shift on each, start to end
// All in whole paise with integers; every kind of day is added before the ONE rounding, half up to the rupee (data/statutory.js rupees, the engine's rule).
// The company switch is off until Finance turns it on, and then counts from a month that isn't prepared. The optional cap counts minutes in date order. A month is paid
// once: "payroll-ot-paid" holds "<userId>:<month>" from the approval on.
//   reads  overtimeSettings()  overtimeEligible(userId, month)  overtimePay(numbers)  overtimeLineFor(userId, year, month, gross)  eligibilityList(viewerId)
//   writes setOvertimeSwitch(actorId, on)  setOvertimeCap(actorId, hours)  setOvertimeEligible(actorId, userId, { eligible, reason, from })  markOvertimePaid(month, rows)
import { getAllUsers } from "./store.js";
import { logEvent } from "./audit-trail.js";
import { shiftRangeFor } from "./shift-days.js";
import { shiftShape, officeNow } from "./shift-engine.js";
import { dayOffChecker, dayNumber, isoFromDayNumber } from "./holidays.js";
import { overtimeForRange, minutesText } from "./overtime.js";
import { boxOf, keep, lastEntry, firstOpenMonth, addMonth, monthKey, monthProblem, maySetPay, isPayFinance, active, nameOf, badReason, clean, copy, iso, fail, SAVE_FAILED } from "./pay-inputs-store.js";

const KEY = "payroll-ot-settings", PAID = "payroll-ot-paid";
export const CAP_MAX = 200;
export const OT_KIND = { weekday: "Weekday", weeklyOff: "Weekly off", holiday: "Holiday" };
export const maySeeOvertimePay = (viewerId) => maySetPay(viewerId) || isPayFinance(viewerId);

export const overtimeSettings = () => { const b = boxOf(KEY); return { enabled: b.enabled === true, from: b.from ?? null, capHours: b.capHours ?? null }; };
const entriesOf = (userId) => boxOf(KEY).byUser[userId]?.history ?? [];
export const overtimeEligible = (userId, month) => lastEntry(entriesOf(userId), month)?.eligible !== false;
export const overtimePaidMinutes = (userId, month) => boxOf(PAID).paid[`${userId}:${month}`] ?? null;

// The money rule, from numbers alone: gross (whole rupees), scheduledMin, lines [{ minutes, rate }] -> whole rupees. Exact integers, one rounding.
export function overtimePay({ gross, scheduledMin, lines }) {
  if (!(gross > 0) || !(scheduledMin > 0)) return 0;
  const weighted = lines.reduce((s, l) => s + BigInt(l.minutes) * BigInt(Math.round(l.rate * 100)), 0n);   // minutes x rate, in hundredths
  const paise = BigInt(gross) * 100n * weighted, whole = BigInt(scheduledMin) * 100n * 100n;   // rupees = paise / whole
  return Number((2n * paise + whole) / (2n * whole));
}
export const scheduledMinutes = (days, isOff) => days.filter((d) => !isOff(d.date)).reduce((s, d) => s + shiftShape({ start: d.shiftStart, end: d.shiftEnd }).length, 0);
const hours = (min) => { const h = min / 60; return Number.isInteger(h) ? String(h) : h.toFixed(2).replace(/0$/, ""); };
export const overtimeHow = (gross, scheduledMin, lines) => `₹${gross.toLocaleString("en-IN")} a month over ${hours(scheduledMin)} scheduled hours; ${lines.map((l) => `${minutesText(l.minutes)} ${OT_KIND[l.kind].toLowerCase()} at ${l.rate}x`).join(", ")}`;

// What the month would pay: null when nothing is (switched off, not eligible, nothing approved, already paid)
export function overtimeLineFor(userId, year, month, gross) {
  const set = overtimeSettings(), key = monthKey(year, month);
  if (!set.enabled || !set.from || key < set.from || !overtimeEligible(userId, key) || overtimePaidMinutes(userId, key) !== null) return null;
  const first = `${key}-01`, last = isoFromDayNumber(dayNumber(`${addMonth(key)}-01`) - 1), now = officeNow();
  let left = set.capHours === null ? Infinity : set.capHours * 60, approvedMin = 0;
  const lines = [];
  for (const d of overtimeForRange(userId, first, last, { now }) ?? []) {
    approvedMin += d.approvedMin;
    const minutes = Math.min(left, d.approvedMin);
    if (!(minutes > 0)) continue;
    left -= minutes;
    const same = lines.find((l) => l.kind === d.kind && l.rate === d.rate);
    if (same) same.minutes += minutes; else lines.push({ kind: d.kind, minutes, rate: d.rate });
  }
  if (!lines.length) return null;
  const scheduledMin = scheduledMinutes(shiftRangeFor(userId, first, last, now) ?? [], dayOffChecker()), amount = overtimePay({ gross, scheduledMin, lines });
  if (!(amount > 0)) return null;
  const minutes = lines.reduce((s, l) => s + l.minutes, 0);
  return { amount, minutes, gross, scheduledMin, lines, ...(approvedMin > minutes ? { approvedMin, capHours: set.capHours } : {}) };
}

export function eligibilityList(viewerId) {
  if (!maySeeOvertimePay(viewerId)) return null;
  const open = firstOpenMonth();
  return getAllUsers().filter((u) => u.status !== "inactive").map((u) => {
    const list = entriesOf(u.id), now = lastEntry(list, open), newest = list.at(-1), next = newest && newest.from > open ? newest : null;
    return { userId: u.id, name: u.name, department: u.department, eligible: now?.eligible !== false, reason: now?.reason ?? "", from: now?.from ?? null, next: copy(next), history: copy(list).reverse().map((e) => ({ ...e, byName: nameOf(e.setBy) })), mayChange: viewerId !== u.id };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

export function setOvertimeSwitch(actorId, on) {
  if (!isPayFinance(actorId)) return fail("Only Finance can turn this on or off.");
  if (typeof on !== "boolean") return fail("Choose on or off.");
  const b = boxOf(KEY);
  if (b.enabled === on) return { ok: true, changed: false, record: overtimeSettings() };
  Object.assign(b, { enabled: on, from: on ? firstOpenMonth() : null });
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "payroll-ot-switched", detail: on ? `on from ${b.from}` : "off" });
  return { ok: true, changed: true, record: overtimeSettings() };
}
export function setOvertimeCap(actorId, value) {
  if (!maySetPay(actorId)) return fail("Only HR can change the limit.");
  const none = value === null || value === undefined || String(value).trim() === "", n = none ? null : Number(value);
  if (!none && (!Number.isInteger(n) || n < 1 || n > CAP_MAX)) return fail(`Enter whole hours from 1 to ${CAP_MAX}, or leave it empty for no limit.`, "capHours");
  const b = boxOf(KEY);
  if ((b.capHours ?? null) === n) return { ok: true, changed: false, record: overtimeSettings() };
  b.capHours = n;
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "payroll-ot-cap-changed", detail: n === null ? "no limit" : `${n} hours a month` });
  return { ok: true, changed: true, record: overtimeSettings() };
}
export function setOvertimeEligible(actorId, userId, f = {}) {
  if (!maySeeOvertimePay(actorId)) return fail("Only HR or Finance can change this.");
  if (actorId === userId) return fail("Someone else changes your own.");
  if (!active(userId)) return fail("That person wasn't found.");
  if (typeof f.eligible !== "boolean") return fail("Choose yes or no.", "eligible");
  const reason = clean(f.reason), from = f.from ?? firstOpenMonth(), bad = monthProblem(from, "from");
  if (!f.eligible && badReason(reason)) return fail(badReason(reason), "reason");
  if (bad) return bad;
  if (overtimeEligible(userId, from) === f.eligible && !entriesOf(userId).some((e) => e.from > from)) return fail("That is how it is set already.", "eligible");
  const b = boxOf(KEY), entry = { eligible: f.eligible, reason: f.eligible ? "" : reason, from, setBy: actorId, setAt: iso() };
  b.byUser[userId] = { ...entry, history: [...(b.byUser[userId]?.history ?? []), entry] };
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId, kind: "payroll-ot-eligible-set", detail: `${f.eligible ? "eligible" : "not eligible"} from ${from}` });
  return { ok: true, record: copy(entry) };
}

// data/pay-inputs.js, when a run is approved: rows [{ userId, minutes }]; a month already marked is left as it is
export function markOvertimePaid(actorId, month, rows) {
  const b = boxOf(PAID), fresh = rows.filter((r) => b.paid[`${r.userId}:${month}`] === undefined);
  if (!fresh.length) return true;
  for (const r of fresh) b.paid[`${r.userId}:${month}`] = r.minutes;
  if (!keep(PAID, b)) return false;
  for (const r of fresh) logEvent({ actorId, userId: r.userId, kind: "payroll-ot-paid", detail: month });
  return true;
}