// data/pay-arrears.js (PY2, 2026-12-16): pay owed for months already approved when a salary change reaches back (docs/payroll-payment-settlement.md).
// A salary record still starts after the newest approved month (data/payroll-store.js), so no approved run ever moves. A proposal may say "pay arrears from" an earlier month
// (arrearsFrom): once it is approved, every approved month from then up to the salary's own start is compared here, and Finance can add the total, or one amount per month, as one-time
// items of kind "arrears". They are approved and paid like any other item. Nothing is added by itself, and a proposal's arrears are added once.
//   one month:  (the new gross - the old one, each less the same loss-of-pay days) - what that adds to PF, ESI and professional tax by that month's rules, each never below 0
// The frozen month gives the old gross, the days, the template, the state and the PF setting; it is only read. TDS is taken when the item is paid.
//   arrearsFor(viewerId) -> [{ proposalId, userId, name, from, to, oldGross, newGross, months [{ month, status, days, oldPaid, newPaid, gross, pf, esi, pt, net, how }], totals, open, items, canAdd }]
//   arrearsCounts()   addArrears(actorId, proposalId, { each })
import { logEvent } from "./audit-trail.js";
import { salaryProposals } from "./payroll-store.js";
import { approvedRow } from "./pay-snapshots.js";
import { payMonth } from "./pay-engine.js";
import { payTemplate, structureOf } from "./pay-structure.js";
import { lossOfPayAmount } from "./payroll.js";
import { addLinkedItem, linkedItems } from "./pay-items.js";
import { isPayFinance, nameOf, firstOpenMonth, addMonth, monthWords, fail, SAVE_FAILED } from "./pay-inputs-store.js";
import { payBox, keepPay } from "./pay-payment-store.js";

const KEY = "payroll-arrears";
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const dayWords = (n) => `${n} ${n === 1 ? "day" : "days"}`;

// the gross a month would have paid at another monthly gross: the same days off it, rounded as the engine rounded them (attendance's and the leave policy's apart)
const paidAt = (gross, row) => gross - lossOfPayAmount(gross, row.lop.days - (row.lop.policyDays ?? 0), row.workingDays) - lossOfPayAmount(gross, row.lop.policyDays ?? 0, row.workingDays);
// One approved month at the new gross, from its frozen row alone (numbers in, numbers out, but for the month's rules)
export function arrearsMonth(row, newGross, { lta = false } = {}) {
  const [year, month] = row.month.split("-").map(Number), oldPaid = paidAt(row.monthlyGross, row), newPaid = paidAt(newGross, row);
  const inputs = { ...(row.inputs?.pf ? { pf: row.inputs.pf } : {}), ...(row.inputs?.overtime ? { overtime: row.inputs.overtime } : {}) };
  const at = (paid, monthlyGross) => payMonth({ gross: paid, monthlyGross, template: payTemplate(row.templateId), lta, state: row.state, year, month, onFullWages: row.statutory.pf.onFullWages, inputs: Object.keys(inputs).length ? inputs : null }).statutory;
  const was = at(oldPaid, row.monthlyGross), now = at(newPaid, newGross), gross = newPaid - oldPaid;
  const pf = Math.max(0, now.pf.employee - was.pf.employee), esi = Math.max(0, now.esi.employee - was.esi.employee), pt = Math.max(0, now.pt.amount - was.pt.amount);
  return { month: row.month, days: row.lop.days, workingDays: row.workingDays, oldPaid, newPaid, gross, pf, esi, pt, net: gross - pf - esi - pt,
    how: `${inr(newGross)} instead of ${inr(row.monthlyGross)} a month${row.lop.days ? `, with the same ${dayWords(row.lop.days)} not paid` : ""}` };
}
const SUMS = ["gross", "pf", "esi", "pt", "net"];
function arrearsOf(p) {
  const from = p.arrearsFrom.slice(0, 7), to = addMonth(p.effectiveFrom.slice(0, 7), -1), months = [], lta = structureOf(p.userId)?.lta ?? false;
  for (let m = from; m <= to; m = addMonth(m)) {
    const row = approvedRow(p.userId, m);
    months.push(row ? (row.salaryId ? { status: "approved", ...arrearsMonth(row, p.gross, { lta }) } : { status: "no-salary", month: m }) : { status: m < firstOpenMonth() ? "not-in-run" : "open", month: m });
  }
  const counted = months.filter((m) => m.status === "approved"), totals = Object.fromEntries(SUMS.map((k) => [k, counted.reduce((s, m) => s + m[k], 0)]));
  return { proposalId: p.id, userId: p.userId, from, to, newGross: p.gross, months, totals, open: months.filter((m) => m.status === "open").map((m) => m.month) };
}
const withArrears = () => salaryProposals().filter((p) => p.status === "approved" && p.arrearsFrom);
const liveItems = (proposalId) => linkedItems(payBox(KEY).links[proposalId] ?? []).filter((i) => !["rejected", "cancelled"].includes(i.status));

// Finance, never their own
export function arrearsFor(viewerId) {
  if (!isPayFinance(viewerId)) return null;
  return withArrears().filter((p) => p.userId !== viewerId).map((p) => { const a = arrearsOf(p), items = liveItems(p.id); return { ...a, name: nameOf(p.userId), items: items.map((i) => ({ id: i.id, month: i.month, amount: i.amount, status: i.status })), canAdd: !items.length && !a.open.length && a.totals.net > 0 }; });
}
// counts and totals only, for the report
export function arrearsCounts() {
  const out = { waiting: { count: 0, total: 0 }, ready: { count: 0, total: 0 }, added: { count: 0, total: 0 }, none: { count: 0, total: 0 } };
  for (const p of withArrears()) { const a = arrearsOf(p), k = liveItems(p.id).length ? "added" : a.open.length ? "waiting" : a.totals.net > 0 ? "ready" : "none"; out[k].count += 1; out[k].total += Math.max(0, a.totals.net); }
  return out;
}
// { each: true } one item per month, else one for the total
export function addArrears(actorId, proposalId, { each = false } = {}) {
  if (!isPayFinance(actorId)) return fail("Only Finance can add arrears.");
  const p = withArrears().find((x) => x.id === proposalId);
  if (!p) return fail("That salary change has no arrears.");
  if (p.userId === actorId) return fail("Someone else in Finance adds your own arrears.");
  if (liveItems(proposalId).length) return fail("These arrears are added already.");
  const a = arrearsOf(p);
  if (a.open.length) return fail(`${monthWords(a.open[0])}'s run isn't approved yet.`);
  if (a.totals.net <= 0) return fail("Nothing is owed for these months.");
  const span = a.from === a.to ? monthWords(a.from) : `${monthWords(a.from)} to ${monthWords(a.to)}`, less = (x) => (x.gross > x.net ? `, after ${inr(x.gross - x.net)} for PF, ESI and professional tax` : "");
  const wanted = each ? a.months.filter((m) => m.net > 0).map((m) => ({ amount: m.net, reason: `${monthWords(m.month)}${less(m)}` })) : [{ amount: a.totals.net, reason: `${span}${less(a.totals)}` }];
  const made = addLinkedItem(actorId, wanted.map((w) => ({ userId: p.userId, month: firstOpenMonth(), kind: "arrears", source: `arrears:${proposalId}`, ...w })));
  if (!made.ok) return made;
  const b = payBox(KEY);
  b.links[proposalId] = made.records.map((i) => i.id);
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: p.userId, kind: "payroll-arrears-added", detail: `${proposalId}: ${made.records.length} ${made.records.length === 1 ? "item" : "items"}, total ${wanted.reduce((s, w) => s + w.amount, 0)}` });
  return made;
}