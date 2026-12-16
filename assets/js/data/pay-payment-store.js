// data/pay-payment-store.js (PY2, 2026-12-16): the stores of payment, final settlements and arrears, and the plain reads over them (docs/payroll-payment-settlement.md).
// Nothing here works pay out or imports the pay engine, the runs or the exits: those import this file.
//   "officeos:payroll-payments"  { version: 1, runs: { "<YYYY-MM>": { people: { "<employee id>" | "<FS-n>": { userId, kind "salary" | "settlement", state "in-file" | "paid" | "failed" | "held",
//        fileId, paidOn, reference, failedReason, heldReason, by, at } } } } }          nobody in it yet = "not-sent". A settlement's key is its number, a salary's the person's
//   "officeos:payroll-files"     { version: 1, next, list: [{ id "BF-n", run "YYYY-MM", count, total, hash, by, at, rows: [{ key, userId, amount, kind }] }] }       never an account number
//   "officeos:settlements"       { version: 1, next, encashable: [leave types], setBy, setAt, list: [{ id "FS-n", userId, exitPlanId, month, lastDay, status, statement | null, waiver | null,
//        preparedBy, preparedAt, submittedBy, sentAt, decidedBy, decidedAt, history: [{ at, by, what, note }] }] }       (data/settlements.js)
//   "officeos:payroll-arrears"   { version: 1, links: { "<SP-n>": [one-time item ids] } }       (data/pay-arrears.js)
//   "officeos:payroll-notices"   { version: 1, read: { "<employee id>": [keys] } }       what they opened in the bell (data/pay-notices.js)
import { load, save, remove } from "../core/storage.js";
import { getUser, leavingPeriods } from "./store.js";

const isObj = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const BOXES = {
  "payroll-payments": [() => ({ version: 1, runs: {} }), (b) => isObj(b.runs)],
  "payroll-files": [() => ({ version: 1, next: 1, list: [] }), (b) => Array.isArray(b.list) && Number.isInteger(b.next)],
  settlements: [() => ({ version: 1, next: 1, encashable: [], setBy: null, setAt: null, list: [] }), (b) => Array.isArray(b.list) && Number.isInteger(b.next)],
  "payroll-arrears": [() => ({ version: 1, links: {} }), (b) => isObj(b.links)],
  "payroll-notices": [() => ({ version: 1, read: {} }), (b) => isObj(b.read)],
};
export function payBox(key) {
  const b = load(key), [empty, valid] = BOXES[key];
  return b && b.version === 1 && valid(b) ? b : empty();
}
export const keepPay = (key, box) => save(key, box);

// ---------- plain reads ----------
export const peopleOf = (month) => payBox("payroll-payments").runs[month]?.people ?? {};
// The person's approved or paid settlement, until they come back (a later period of work starts afresh), or null
export const settledOf = (userId) => payBox("settlements").list.find((s) => s.userId === userId && ["approved", "paid"].includes(s.status) && !leavingPeriods(getUser(userId)).some((p) => p.lastDay >= s.lastDay)) ?? null;
// is there a settlement of this exit plan that nothing may change any more?
export const planSettled = (exitPlanId) => payBox("settlements").list.some((s) => s.exitPlanId === exitPlanId && ["approved", "paid"].includes(s.status));
// when that month's pay reached the person, or null: the day only, never the bank reference or the file
export const paidOnOf = (userId, month) => { const p = peopleOf(month)[userId]; return p?.state === "paid" ? p.paidOn : null; };
// the settlement a month's pay is in instead of the run, or null
export function coveredBy(userId, month) {
  const s = payBox("settlements").list.find((x) => x.userId === userId && ["approved", "paid"].includes(x.status) && (x.month === month ? x.statement?.paysMonth : x.month < month && settledOf(userId)?.id === x.id));
  return s?.id ?? null;
}
// with the payroll runs, when the demo data is reset
export const resetPayPayments = () => Object.keys(BOXES).forEach((k) => remove(k));