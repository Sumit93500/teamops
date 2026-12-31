// data/budgets.js (TE1, 2026-12-08): monthly budgets per department and category, and what was spent against them (docs/travel-expenses.md).
//   "officeos:budgets"  { version: 1, months: { "YYYY-MM": { [department code]: { travel, fuel, petty, other } } } }   (whole rupees)
// Set by Finance or an Admin (budgets:manage), audited (budget-set). Spending is worked out when read, by the month of its date:
//   claims    approved or paid expense claims (data/expenses-store.js, untouched), by the claimant's department: a mileage or fuel claim
//             (data/mileage.js) and a "fuel" claim count as fuel and mileage, a "travel" claim as travel, any other as other
//   trips     an approved, on or closed trip's estimate (data/travel.js), by its start month, as travel, until a claim linked to it is
//             approved (then the claims count instead)
//   vouchers  petty cash vouchers recorded (data/petty-cash.js), as petty cash, by the fund's department (an office fund: its custodian's)
// Items are taken in date order; each one that takes its department over the budget (or comes after it is over) is flagged "Over budget"
// with the figures. A flag never stops anything: nothing is ever refused for being over budget. No budget set: nothing is flagged.
import { load, save } from "../core/storage.js";
import { getUser, getAllDepartments, getDepartment } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { allExpenses } from "./expenses-store.js";
import { CATEGORIES as EXPENSE_CATEGORIES } from "./expenses.js";
import { allTrips, estimateOf } from "./travel.js";
import { allMileage } from "./mileage.js";
import { allFunds, allVouchers, fundDepartment } from "./petty-cash.js";
import { allLinks, DONE_CLAIM } from "./claim-links.js";

const KEY = "budgets";
export const BUDGET_CATEGORIES = { travel: "Travel", fuel: "Fuel and mileage", petty: "Petty cash", other: "Other" };
export const BUDGET_KEYS = Object.keys(BUDGET_CATEGORIES);
export const BUDGET_MAX = 100000000;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const box = () => { const b = load(KEY); return b && b.version === 1 && b.months && typeof b.months === "object" && !Array.isArray(b.months) ? b : { version: 1, months: {} }; };
const isMonth = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m ?? ""));

export const mayManageBudgets = (actorId) => { const a = actorId ? getUser(actorId) : null; return Boolean(a) && a.status !== "inactive" && hasPermission(a, "budgets:manage"); };
// { [dept]: { [category]: amount } } for a month (only what was set)
export const budgetsOf = (month) => copy(box().months[month] ?? {});
export const budgetFor = (month, dept, category) => box().months[month]?.[dept]?.[category] ?? null;

// amount: whole rupees, or null / "" to clear it
export function setBudget(actorId, month, dept, category, amount) {
  if (!mayManageBudgets(actorId)) return fail("Only Finance or an Admin can set budgets.");
  if (!isMonth(month)) return fail("Pick the month.", "month");
  if (!getDepartment(dept)) return fail("Choose the department.", "dept");
  if (!BUDGET_KEYS.includes(category)) return fail("Choose the category.", "category");
  const clear = amount === null || amount === "" || amount === undefined;
  const n = clear ? null : Number(amount);
  if (!clear && (!Number.isSafeInteger(n) || n < 0 || n > BUDGET_MAX)) return fail("Enter the budget in whole rupees.", "amount");
  const b = box();
  const before = b.months[month]?.[dept]?.[category] ?? null;
  if (before === n) return { ok: true, changed: false };
  b.months[month] = b.months[month] ?? {};
  b.months[month][dept] = b.months[month][dept] ?? {};
  if (clear) delete b.months[month][dept][category]; else b.months[month][dept][category] = n;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "budget-set", detail: `${month} ${dept} ${BUDGET_CATEGORIES[category]}: ${before === null ? "none" : money(before)} to ${clear ? "none" : money(n)}` });
  return { ok: true, changed: true };
}

// ---------- spending ----------
// every item that counts, of every month: [{ kind "claim" | "trip" | "voucher", id, date, month, dept, category, amount, words }]
export function spendItems() {
  const items = [];
  const links = allLinks();
  const mileage = new Map(allMileage().map((m) => [m.claimId, m]));
  const approvedTrips = new Set();
  for (const c of allExpenses()) {
    if (!DONE_CLAIM.includes(c.status)) continue;
    const dept = getUser(c.userId)?.department ?? null;
    if (links[c.id]?.tripId) approvedTrips.add(links[c.id].tripId);
    const category = mileage.has(c.id) || c.category === "fuel" ? "fuel" : c.category === "travel" ? "travel" : "other";
    items.push({ kind: "claim", id: c.id, date: c.date, month: c.date.slice(0, 7), dept, category, amount: c.amount, words: `${EXPENSE_CATEGORIES[c.category]?.label ?? c.category} claim` });
  }
  for (const t of allTrips()) {
    if (!["approved", "closed"].includes(t.status) || approvedTrips.has(t.id)) continue;
    items.push({ kind: "trip", id: t.id, date: t.start, month: t.start.slice(0, 7), dept: getUser(t.userId)?.department ?? null, category: "travel", amount: estimateOf(t), words: `Trip estimate, ${t.from} to ${t.to}` });
  }
  const funds = new Map(allFunds().map((f) => [f.id, f]));
  for (const v of allVouchers()) {
    if (v.status !== "recorded") continue;
    items.push({ kind: "voucher", id: v.id, date: v.date, month: v.date.slice(0, 7), dept: fundDepartment(funds.get(v.fundId)), category: "petty", amount: v.amount, words: `Petty cash voucher, ${funds.get(v.fundId)?.name ?? v.fundId}` });
  }
  const no = (id) => Number(String(id).replace(/\D/g, "")) || 0;
  return items.filter((i) => i.dept).sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind) || no(a.id) - no(b.id));
}
// a month's budget against spending: [{ dept, category, budget | null, spent, over }] for every cell with a budget or spending
export function budgetAndSpent(month) {
  const set = box().months[month] ?? {};
  const cells = new Map();
  const cell = (dept, category) => { const k = `${dept}|${category}`; if (!cells.has(k)) cells.set(k, { dept, category, budget: set[dept]?.[category] ?? null, spent: 0 }); return cells.get(k); };
  for (const [dept, cats] of Object.entries(set)) for (const c of Object.keys(cats)) cell(dept, c);
  for (const i of spendItems()) if (i.month === month) cell(i.dept, i.category).spent += i.amount;
  const order = new Map(getAllDepartments().map((d, n) => [d.code, n]));
  return [...cells.values()].map((c) => ({ ...c, over: c.budget !== null && c.spent > c.budget ? c.spent - c.budget : 0 }))
    .sort((a, b) => (order.get(a.dept) ?? 99) - (order.get(b.dept) ?? 99) || BUDGET_KEYS.indexOf(a.category) - BUDGET_KEYS.indexOf(b.category));
}
// the items that take a department over its budget, with the figures: [{ ...item, budget, spentBefore, spentAfter, over }]
export function overBudgetItems(month) {
  const set = box().months[month] ?? {};
  const running = new Map();
  const out = [];
  for (const i of spendItems()) {
    if (i.month !== month) continue;
    const k = `${i.dept}|${i.category}`;
    const before = running.get(k) ?? 0, after = before + i.amount;
    running.set(k, after);
    const budget = set[i.dept]?.[i.category];
    if (Number.isInteger(budget) && after > budget) out.push({ ...i, budget, spentBefore: before, spentAfter: after, over: after - budget });
  }
  return out;
}
// the flag for one item (a claim, trip or voucher), or null: { budget, spentAfter, over, dept, category, month, words }
export function budgetFlagFor(kind, id) {
  const months = new Set(spendItems().filter((i) => i.kind === kind && i.id === id).map((i) => i.month));
  for (const m of months) { const f = overBudgetItems(m).find((i) => i.kind === kind && i.id === id); if (f) return { ...f, words: `Over budget: ${BUDGET_CATEGORIES[f.category]} for ${f.dept} in ${m} is ${money(f.spentAfter)} against ${money(f.budget)}` }; }
  return null;
}