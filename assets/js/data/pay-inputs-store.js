// data/pay-inputs-store.js (PY1, 2026-12-16): the stores of the payroll inputs and the plain reads over them (docs/payroll-inputs.md). No pay is worked out
// here, and nothing here imports the pay engine, the runs, the advances or the recruitment: those import this file.
//   "officeos:payroll-pf-settings"  { version: 1, list: [{ userId, mode "automatic" | "none" | "voluntary", reason null | { code, words }, from "YYYY-MM", setBy, setAt }] }
//        history by appending: the LAST entry with from <= the month counts
//   "officeos:payroll-ot-settings"  { version: 1, enabled, from "YYYY-MM" | null, capHours whole hours | null, byUser: { [userId]: { eligible, reason, from, setBy, setAt, history: [entry] } } }
//   "officeos:payroll-ot-paid"      { version: 1, paid: { "<userId>:<YYYY-MM>": minutes } }          written once, when the month's run is approved
//   "officeos:advance-recoveries"   { version: 1, limitPct, list: [{ advanceId, plan null | { mode "months" | "amount", months, amount, total, from, setBy, setAt },
//        instalments: [{ month, amount, runMonth, state "recovered" }], skipped: [{ month, reason, by, at }] }] }
//   "officeos:payitems"             { version: 1, next, list: [{ id "PI-n", userId, month, side "earning" | "deduction", kind, amount, reason, source, status, addedBy, addedAt,
//        decidedBy, decidedAt, note, runMonth, taken? }] }
//   "officeos:payroll-rec-links"    { version: 1, links: { [recommendation id]: salary proposal id } }
// WHO: payroll:settings (HR, the Admin), payroll:create (Finance, the Admin). firstOpenMonth() is the earliest month an input may be set for: the month after the
// newest prepared or approved run, never before the statutory rules start month, so no input reaches back into a prepared month.
import { load, save, remove } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { statutoryFrom } from "./pay-settings.js";

export const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
export const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
export const copy = (v) => JSON.parse(JSON.stringify(v));
export const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const iso = () => new Date().toISOString();
export const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const nameOf = (id) => getUser(id)?.name ?? id;
export const holds = (id, permission) => { const u = active(id); return Boolean(u && hasPermission(u, permission)); };
export const maySetPay = (id) => holds(id, "payroll:settings");
export const isPayFinance = (id) => holds(id, "payroll:create");
export const REASON_MIN = 3, REASON_MAX = 200;
// the words a person typed: null when they will do, else what is wrong
export const badReason = (t) => (t.length < REASON_MIN || t.length > REASON_MAX ? `Give a reason of ${REASON_MIN} to ${REASON_MAX} characters.` : /[<>]/.test(t) ? "The reason can't contain < or >." : null);

const isObj = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const BOXES = {
  "payroll-pf-settings": [() => ({ version: 1, list: [] }), (b) => Array.isArray(b.list)],
  "payroll-ot-settings": [() => ({ version: 1, enabled: false, from: null, capHours: null, byUser: {} }), (b) => isObj(b.byUser)],
  "payroll-ot-paid": [() => ({ version: 1, paid: {} }), (b) => isObj(b.paid)],
  "advance-recoveries": [() => ({ version: 1, limitPct: LIMIT_DEFAULT, list: [] }), (b) => Array.isArray(b.list)],
  payitems: [() => ({ version: 1, next: 1, list: [] }), (b) => Array.isArray(b.list) && Number.isInteger(b.next)],
  "payroll-rec-links": [() => ({ version: 1, links: {} }), (b) => isObj(b.links)],
};
export const LIMIT_DEFAULT = 50, LIMIT_MIN = 1, LIMIT_MAX = 100;
export function boxOf(key) {
  const b = load(key), [empty, valid] = BOXES[key];
  return b && b.version === 1 && valid(b) ? b : empty();
}
export const keep = (key, box) => save(key, box);

// ---------- months ----------
const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const isMonth = (m) => typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
export const monthKey = (year, month) => `${year}-${String(month).padStart(2, "0")}`;
export const monthWords = (m) => `${NAMES[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;
export function addMonth(m, n = 1) {
  const i = Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 + n;
  return monthKey(Math.floor(i / 12), (i % 12) + 1);
}
export function firstOpenMonth() {
  const box = load("payroll-runs"), snaps = load("pay-snapshots");
  const done = [...(box && Array.isArray(box.records) ? box.records.map((r) => r.month) : []), ...(snaps && isObj(snaps.months) ? Object.keys(snaps.months) : [])].filter(isMonth).sort().at(-1);
  const next = done ? addMonth(done) : null, start = statutoryFrom();
  return next && next > start ? next : start;
}
// null when the month may be used for a new input, else the answer to give
export function monthProblem(month, field = "month") {
  if (!isMonth(month)) return fail("Choose a month.", field);
  const first = firstOpenMonth();
  return month < first ? fail(`${monthWords(month)} can't be changed any more: choose ${monthWords(first)} or later.`, field) : null;
}
export const monthChoices = (n = 12) => Array.from({ length: n }, (_, i) => addMonth(firstOpenMonth(), i));

// ---------- plain reads ----------
export const lastEntry = (entries, month) => entries.filter((e) => e.from <= month).at(-1) ?? null;
export const recoveriesOf = (advanceId) => boxOf("advance-recoveries").list.find((r) => r.advanceId === advanceId) ?? null;
export const recoveredInPay = (advanceId) => (recoveriesOf(advanceId)?.instalments ?? []).reduce((s, i) => s + (i.state === "recovered" ? i.amount : 0), 0);
export const itemOfSource = (source) => boxOf("payitems").list.filter((i) => i.source === source && !["rejected", "cancelled"].includes(i.status)).at(-1) ?? null;
// with the payroll runs, when the demo data is reset
export const resetPayInputs = () => Object.keys(BOXES).forEach((k) => remove(k));