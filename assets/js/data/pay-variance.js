// data/pay-variance.js (PY1, 2026-12-16): what to look at in a run before approving it (docs/payroll-inputs.md). Information only: nothing here blocks a run (what blocks one
// is data/payroll-store.js runProblems), and nothing is written. Finance only (payroll:create); anybody else gets null.
//   runFlags(viewerId, year, month) -> null | { against "YYYY-MM" | null, rows: [{ userId, name, net, before | null, flags: [{ key, label, source }] }] }   only people with a flag
// net is compared with the newest approved month before this one. With no approved month yet nobody is "new" and no net has changed.
import { storedRun, payrollRun } from "./payroll-store.js";
import { payForFinal } from "./pay-runs.js";
import { usesNewRules } from "./pay-settings.js";
import { load } from "../core/storage.js";
import { leavingDate, getUser } from "./store.js";
import { minutesText } from "./overtime.js";
import { isPayFinance, monthKey, monthWords, nameOf } from "./pay-inputs-store.js";

export const CHANGE_PCT = 20;
export const FLAG_WORDS = { net: "Net pay changed", new: "New in the run", leaving: "Leaving this month", overtime: "Overtime paid", advance: "Advance paid back", item: "One-time item", short: "Deduction cut by the limit", pf: "PF and ESI" };
const netOf = (userId, y, m, row) => (usesNewRules(monthKey(y, m)) ? payForFinal(userId, y, m)?.pay ?? row : row);
function newestApproved(before) {
  const box = load("payroll-runs");
  return (Array.isArray(box?.records) ? box.records : []).filter((r) => r.status === "approved" && r.month < before).map((r) => r.month).sort().at(-1) ?? null;
}
export function runFlags(viewerId, year, month) {
  if (!isPayFinance(viewerId)) return null;
  const y = Number(year), m = Number(month), key = monthKey(y, m), run = storedRun(y, m) ?? payrollRun(y, m), against = newestApproved(key);
  if (!run) return null;
  const [py, pm] = against ? against.split("-").map(Number) : [], old = against ? new Map(storedRun(py, pm).rows.map((r) => [r.userId, r])) : null;
  const rows = run.rows.map((r) => {
    const pay = netOf(r.userId, y, m, r), was = old?.get(r.userId), before = was ? netOf(r.userId, py, pm, was).net : null, flags = [];
    const add = (k, source, label = FLAG_WORDS[k]) => flags.push({ key: k, label, source });
    if (before !== null && Math.abs(pay.net - before) * 100 > before * CHANGE_PCT) add("net", `Compared with ${monthWords(against)}`);
    if (old && !was) add("new", `Not in ${monthWords(against)}'s run`);
    if (leavingDate(getUser(r.userId))?.slice(0, 7) === key) add("leaving", "Last working day");
    const i = pay.inputs ?? {};
    if (i.overtime) add("overtime", `${minutesText(i.overtime.minutes)} approved`);
    for (const l of pay.otherDeductions ?? []) if (l.source.startsWith("advance:") && l.amount > 0) add("advance", l.source.slice(8));
    for (const x of i.items ?? []) add("item", `${x.id}, ${x.name}`);
    for (const l of pay.otherDeductions ?? []) if (l.short > 0) add("short", `${l.name}, ${l.source.slice(l.source.indexOf(":") + 1)}`);
    if (i.pf) add("pf", "Set by HR", i.pf === "none" ? "PF not applicable" : "PF voluntary");
    return { userId: r.userId, name: nameOf(r.userId), net: pay.net, before, flags };
  });
  return { against, rows: rows.filter((r) => r.flags.length) };
}