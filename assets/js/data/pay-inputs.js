// data/pay-inputs.js (PY1, 2026-12-16): what the payroll inputs add to one person's month, and what approving a run writes (docs/payroll-inputs.md).
//   inputsFor(userId, year, month, monthlyGross) -> null, or only the parts there are:
//     { pf "none" | "voluntary", overtime { amount, minutes, gross, scheduledMin, lines }, items [{ id, side, kind, name, amount, taxable, reason, source }],
//       advances [{ advanceId, amount, balance, plan, done }], limitPct (with any deduction) }
// data/pay-engine.js payFor calls it for a month that isn't prepared; a prepared month's inputs are the ones its snapshot kept (row.inputs), so an input saved later never
// changes it. inputsProblem() asks again, before the approval, that nothing in them has been used or has gone since; commitInputs() writes the recoveries, the paid items and
// the overtime months, once per run (repeating it changes nothing).
import { pfModeOn } from "./pf-applicability.js";
import { overtimeLineFor, overtimePaidMinutes, markOvertimePaid } from "./pay-overtime.js";
import { instalmentsFor, recoverySettings, recordRunRecoveries, advanceSource } from "./advance-recovery.js";
import { itemsForRun, itemStillGood, markItemsPaid } from "./pay-items.js";
import { getAdvance, settlementOf } from "./advances.js";
import { monthKey } from "./pay-inputs-store.js";
import { settledOf } from "./pay-payment-store.js";   // PY2

export function inputsFor(userId, year, month, monthlyGross) {
  const key = monthKey(year, month), mode = pfModeOn(userId, key), overtime = overtimeLineFor(userId, year, month, monthlyGross), items = itemsForRun(userId, key), advances = instalmentsFor(userId, key);
  const out = { ...(mode === "automatic" ? {} : { pf: mode }), ...(overtime ? { overtime } : {}), ...(items.length ? { items } : {}), ...(advances.length ? { advances } : {}) };
  if (advances.length || items.some((i) => i.side === "deduction")) out.limitPct = recoverySettings().limitPct;
  return Object.keys(out).length ? out : null;
}
const taken = (row, source) => (row.otherDeductions ?? []).find((l) => l.source === source)?.amount ?? 0;
const GONE = "Something paid or deducted in this run has changed since it was prepared: prepare it again.";

// null when the prepared rows can still be approved as they are
export function inputsProblem(month, rows) {
  for (const [userId, row] of Object.entries(rows)) {
    const i = row?.inputs;
    if (!i) continue;
    if (i.overtime && overtimePaidMinutes(userId, month) !== null) return GONE;
    if ((i.items ?? []).some((x) => !itemStillGood(x.id))) return GONE;
    if ((i.advances ?? []).length && settledOf(userId)) return GONE;   // PY2: a final settlement took what was still out
    if ((i.advances ?? []).some((x) => { const a = getAdvance(x.advanceId); return !a || taken(row, advanceSource(x.advanceId)) > settlementOf(a).balance; })) return GONE;
  }
  return null;
}
export function commitInputs(actorId, month, rows) {
  const all = Object.entries(rows).filter(([, r]) => r?.inputs);
  const each = (f) => all.flatMap(([userId, row]) => f(userId, row));
  return recordRunRecoveries(actorId, month, each((userId, row) => (row.inputs.advances ?? []).map((a) => ({ advanceId: a.advanceId, userId, amount: taken(row, advanceSource(a.advanceId)) }))))
    && markItemsPaid(actorId, month, each((userId, row) => (row.inputs.items ?? []).map((i) => ({ id: i.id, taken: i.side === "deduction" ? taken(row, i.source) : i.amount }))))
    && markOvertimePaid(actorId, month, each((userId, row) => (row.inputs.overtime ? [{ userId, minutes: row.inputs.overtime.minutes }] : [])));
}