// data/petty-cash.js (TE1, 2026-12-08): petty cash funds, vouchers, top-ups and the monthly count (docs/travel-expenses.md).
//   "officeos:petty-cash"  { version: 1, next: { fund, voucher, top, count }, funds: [fund], vouchers: [voucher], topups: [topup], counts: [count] }
//   fund:    { id "PF-n", name, scope "office" | "department", code, float, opening, custodianId, lowPct, active, setBy, setAt }
//   voucher: { id "PV-n", fundId, date, category, amount, note, receipt, status "recorded" | "waiting-finance" | "rejected", by, at,
//              decidedBy, decidedAt, decisionNote }
//   topup:   { id "PT-n", fundId, status "pending" | "approved" | "rejected", why "low" | "asked", askedBy, askedAt, decidedBy, decidedAt,
//              amount (what was added: up to the float, when approved), note }
//   count:   { id "PC-n", fundId, month "YYYY-MM", date, counted, book, difference, note, by, at }
// The book balance: the opening amount, plus the top-ups approved, less the vouchers recorded. Funds are set by Finance (pettycash:manage);
// the custodian named on a fund keeps it (a relationship: no permission needed) and records vouchers, asks for a top-up and counts the cash.
// A voucher above the settings' pettyCap needs Finance's approval first (it waits, and is taken from the book only when approved). A voucher
// can't take the book below zero. When the book falls to the fund's low mark (lowPct % of the float) a top-up is asked for by itself (one
// open at a time). Finance approves a top-up and the fund goes back to its float. Every change is audited; Finance (pettycash:view) sees
// every fund, a custodian their own. A read never writes.
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, getDepartment } from "./store.js";
import { getOffices } from "./offices-store.js";
import { hasPermission } from "../config/roles.js";
import { todayLocal } from "./approvers.js";
import { isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";
import { expenseSettings } from "./expense-settings.js";

const KEY = "petty-cash";
export const VOUCHER_CATEGORIES = { stationery: "Stationery", travel: "Local travel", food: "Food and refreshments", courier: "Courier and postage", repairs: "Repairs", other: "Other" };
export const FLOAT_MAX = 1000000;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field, code) => ({ ok: false, error, ...(field ? { field } : {}), ...(code ? { code } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const iso = () => new Date().toISOString();
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const EMPTY = () => ({ version: 1, next: { fund: 1, voucher: 1, top: 1, count: 1 }, funds: [], vouchers: [], topups: [], counts: [] });
const box = () => { const b = load(KEY); return b && b.version === 1 && b.next && ["funds", "vouchers", "topups", "counts"].every((k) => Array.isArray(b[k])) ? b : EMPTY(); };

// ---------- reading ----------
export const allFunds = () => copy(box().funds);
export const getFund = (id) => { const f = box().funds.find((x) => x.id === id); return f ? copy(f) : null; };
export const vouchersOf = (fundId) => copy(box().vouchers.filter((v) => v.fundId === fundId));
export const allVouchers = () => copy(box().vouchers);
export const topupsOf = (fundId) => copy(box().topups.filter((t) => t.fundId === fundId));
export const countsOf = (fundId) => copy(box().counts.filter((c) => c.fundId === fundId));
function bookOf(b, fundId) {
  const f = b.funds.find((x) => x.id === fundId);
  if (!f) return 0;
  const added = b.topups.filter((t) => t.fundId === fundId && t.status === "approved").reduce((s, t) => s + t.amount, 0);
  const spent = b.vouchers.filter((v) => v.fundId === fundId && v.status === "recorded").reduce((s, v) => s + v.amount, 0);
  return f.opening + added - spent;
}
export const balanceOf = (fundId) => bookOf(box(), fundId);
export const lowMarkOf = (f) => Math.floor(f.float * f.lowPct / 100);
export const isLow = (fundId) => { const f = getFund(fundId); return Boolean(f) && balanceOf(fundId) <= lowMarkOf(f); };
// the department a fund's spending counts against (data/budgets.js): its own, or for an office fund, the custodian's department
export function fundDepartment(f) {
  if (!f) return null;
  return f.scope === "department" ? f.code : getUser(f.custodianId)?.department ?? null;
}
export const fundScopeWords = (f) => (f.scope === "department" ? `${getDepartment(f.code)?.name ?? f.code} department` : `${getOffices({ includeInactive: true }).find((o) => o.id === f.code)?.name ?? f.code} office`);

// ---------- who may do what ----------
export const mayManagePetty = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "pettycash:manage"); };
export const isCustodian = (actorId, f) => Boolean(f) && f.active && f.custodianId === actorId && Boolean(active(actorId));
export const mayViewAllPetty = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "pettycash:view"); };
// the Petty cash page: pettycash:view, or being the custodian of an active fund
export const mayOpenPetty = (actorId) => mayViewAllPetty(actorId) || box().funds.some((f) => isCustodian(actorId, f));
export const fundsVisibleTo = (actorId) => copy(box().funds.filter((f) => mayViewAllPetty(actorId) || isCustodian(actorId, f)));
export const mayKeepFund = (actorId, f) => isCustodian(actorId, f) || mayManagePetty(actorId);

// ---------- funds (Finance) ----------
// fields: { id? (to change one), name, scope, code, float, custodianId, lowPct, active }
export function setFund(actorId, fields = {}) {
  if (!mayManagePetty(actorId)) return fail("Only Finance can set up petty cash funds.");
  const b = box();
  const old = fields.id ? b.funds.find((f) => f.id === fields.id) : null;
  if (fields.id && !old) return fail("That fund wasn't found.");
  const name = clean(fields.name), scope = fields.scope, code = String(fields.code ?? ""), float = Number(fields.float), custodianId = fields.custodianId;
  const lowPct = fields.lowPct === undefined || fields.lowPct === "" ? (old?.lowPct ?? expenseSettings().pettyLowPct) : Number(fields.lowPct);
  if (name.length < 2 || name.length > 60 || /[<>]/.test(name)) return fail("Name the fund in 2 to 60 characters.", "name");
  if (scope !== "office" && scope !== "department") return fail("Choose an office or a department.", "scope");
  if (scope === "department" && !getDepartment(code)) return fail("Choose the department.", "code");
  if (scope === "office" && !getOffices({ includeInactive: true }).some((o) => o.id === code)) return fail("Choose the office.", "code");
  if (!Number.isSafeInteger(float) || float <= 0 || float > FLOAT_MAX) return fail(`The float is whole rupees, up to ${money(FLOAT_MAX)}.`, "float");
  if (!active(custodianId)) return fail("Choose the custodian.", "custodianId");
  if (!Number.isInteger(lowPct) || lowPct < 1 || lowPct > 90) return fail("The low mark is a whole % from 1 to 90.", "lowPct");
  const isActive = fields.active === undefined ? (old?.active ?? true) : Boolean(fields.active);
  let row;
  if (old) { Object.assign(old, { name, scope, code, float, custodianId, lowPct, active: isActive, setBy: actorId, setAt: iso() }); row = old; }
  else { row = { id: `PF-${b.next.fund}`, name, scope, code, float, opening: float, custodianId, lowPct, active: isActive, setBy: actorId, setAt: iso() }; b.next.fund += 1; b.funds.push(row); }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: custodianId, kind: "petty-fund-set", detail: `${row.id} ${name}: float ${money(float)}, low mark ${lowPct}%, custodian ${getUser(custodianId)?.name ?? custodianId}${old ? "" : ", opened"}${isActive ? "" : ", closed"}` });
  return { ok: true, record: copy(row) };
}

// ---------- top-ups ----------
const openTopup = (b, fundId) => b.topups.find((t) => t.fundId === fundId && t.status === "pending");
function askIfLow(b, fundId, byId) {
  const f = b.funds.find((x) => x.id === fundId);
  if (!f || openTopup(b, fundId) || bookOf(b, fundId) > lowMarkOf(f)) return null;
  const t = { id: `PT-${b.next.top}`, fundId, status: "pending", why: "low", askedBy: byId, askedAt: iso(), decidedBy: null, decidedAt: null, amount: null, note: "" };
  b.next.top += 1;
  b.topups.push(t);
  return t;
}
export function askTopup(actorId, fundId, noteText = "") {
  const b = box();
  const f = b.funds.find((x) => x.id === fundId);
  if (!f || !isCustodian(actorId, f)) return fail("Only the fund's custodian can ask for a top-up.");
  if (openTopup(b, fundId)) return fail("A top-up is already waiting for Finance.", null, "one-open");
  if (bookOf(b, fundId) >= f.float) return fail("The fund is already at its float.");
  const t = { id: `PT-${b.next.top}`, fundId, status: "pending", why: "asked", askedBy: actorId, askedAt: iso(), decidedBy: null, decidedAt: null, amount: null, note: clean(noteText).slice(0, 200) };
  b.next.top += 1;
  b.topups.push(t);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "petty-replenish-requested", detail: `${t.id} for ${f.id} ${f.name}: book ${money(bookOf(b, fundId))}, float ${money(f.float)}` });
  return { ok: true, record: copy(t) };
}
// Finance: approve tops the fund up to its float (what is added = float less the book now); reject needs a note
export function decideTopup(actorId, topupId, decision, noteText = "") {
  if (!mayManagePetty(actorId)) return fail("Only Finance can decide a top-up.");
  const b = box();
  const t = b.topups.find((x) => x.id === topupId);
  if (!t || t.status !== "pending") return fail("That top-up isn't waiting.");
  const f = b.funds.find((x) => x.id === t.fundId);
  const text = clean(noteText);
  if (decision === "reject" && text.length < 3) return fail("Say why it is refused (3 characters or more).", "note");
  if (decision !== "approve" && decision !== "reject") return fail("Approve or refuse it.");
  Object.assign(t, { status: decision === "approve" ? "approved" : "rejected", decidedBy: actorId, decidedAt: iso(), note: text || t.note });
  if (decision === "approve") t.amount = Math.max(0, f.float - bookOf(b, f.id));
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: decision === "approve" ? "petty-replenished" : "petty-replenish-rejected", detail: `${t.id} for ${f.id} ${f.name}${decision === "approve" ? `: added ${money(t.amount)}, book now ${money(bookOf(b, f.id))}` : `: ${text}`}` });
  return { ok: true, record: copy(t), balance: bookOf(b, f.id) };
}

// ---------- vouchers ----------
// fields: { date, category, amount, note, receipt }. The custodian records it; above the cap it waits for Finance.
export function recordVoucher(actorId, fundId, fields = {}, today = todayLocal(), settings = expenseSettings()) {
  const b = box();
  const f = b.funds.find((x) => x.id === fundId);
  if (!f || !isCustodian(actorId, f)) return fail("Only the fund's custodian can record a voucher.");
  const date = String(fields.date ?? "").trim(), category = fields.category, amount = Number(fields.amount), noteText = clean(fields.note), receipt = clean(fields.receipt) || null;
  if (!isValidDate(date) || date > today) return fail("Pick the date (today or earlier).", "date");
  if (!Object.hasOwn(VOUCHER_CATEGORIES, category)) return fail("Choose a category.", "category");
  if (!Number.isSafeInteger(amount) || amount <= 0) return fail("Enter the amount in whole rupees.", "amount");
  if (noteText.length < 3 || noteText.length > 200 || /[<>]/.test(noteText)) return fail("Say what it was for (3 to 200 characters).", "note");
  if (amount > bookOf(b, fundId)) return fail(`The fund holds ${money(bookOf(b, fundId))}: ask for a top-up first.`, "amount", "short");
  const waits = amount > settings.pettyCap;
  const v = { id: `PV-${b.next.voucher}`, fundId, date, category, amount, note: noteText, receipt, status: waits ? "waiting-finance" : "recorded", by: actorId, at: iso(), decidedBy: null, decidedAt: null, decisionNote: "" };
  b.next.voucher += 1;
  b.vouchers.push(v);
  const asked = waits ? null : askIfLow(b, fundId, actorId);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "petty-voucher", detail: `${v.id} ${f.name}: ${money(amount)} ${VOUCHER_CATEGORIES[category]} on ${dayText(date)}${waits ? `, above the ${money(settings.pettyCap)} cap: waiting for Finance` : ""}` });
  if (asked) logEvent({ actorId, userId: null, kind: "petty-replenish-requested", detail: `${asked.id} for ${f.id} ${f.name}: at its low mark (${f.lowPct}%), book ${money(bookOf(b, fundId))}` });
  return { ok: true, record: copy(v), topup: asked ? copy(asked) : null };
}
export function decideVoucher(actorId, voucherId, decision, noteText = "") {
  if (!mayManagePetty(actorId)) return fail("Only Finance can approve a voucher above the cap.");
  const b = box();
  const v = b.vouchers.find((x) => x.id === voucherId);
  if (!v || v.status !== "waiting-finance") return fail("That voucher isn't waiting for Finance.");
  if (v.by === actorId) return fail("You can't approve your own voucher.");
  const text = clean(noteText);
  if (decision === "reject" && text.length < 3) return fail("Say why it is rejected (3 characters or more).", "note");
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject it.");
  if (decision === "approve" && v.amount > bookOf(b, v.fundId)) return fail(`The fund holds ${money(bookOf(b, v.fundId))}: top it up first.`, null, "short");
  Object.assign(v, { status: decision === "approve" ? "recorded" : "rejected", decidedBy: actorId, decidedAt: iso(), decisionNote: text });
  const asked = decision === "approve" ? askIfLow(b, v.fundId, actorId) : null;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  const f = b.funds.find((x) => x.id === v.fundId);
  logEvent({ actorId, userId: v.by, kind: decision === "approve" ? "petty-voucher-approved" : "petty-voucher-rejected", detail: `${v.id} ${f.name}: ${money(v.amount)}${text ? `: ${text}` : ""}` });
  if (asked) logEvent({ actorId, userId: null, kind: "petty-replenish-requested", detail: `${asked.id} for ${f.id} ${f.name}: at its low mark (${f.lowPct}%), book ${money(bookOf(b, f.id))}` });
  return { ok: true, record: copy(v) };
}
export const vouchersWaiting = () => copy(box().vouchers.filter((v) => v.status === "waiting-finance"));
export const topupsWaiting = () => copy(box().topups.filter((t) => t.status === "pending"));

// ---------- the monthly count ----------
// fields: { date, counted, note }: the custodian (or Finance) counts the cash; the difference from the book needs a note
export function reconcile(actorId, fundId, fields = {}, today = todayLocal()) {
  const b = box();
  const f = b.funds.find((x) => x.id === fundId);
  if (!f || !mayKeepFund(actorId, f)) return fail("Only the fund's custodian or Finance can count it.");
  const date = String(fields.date ?? "").trim(), counted = Number(fields.counted), noteText = clean(fields.note);
  if (!isValidDate(date) || date > today) return fail("Pick the date of the count (today or earlier).", "date");
  if (!Number.isSafeInteger(counted) || counted < 0) return fail("Enter the cash counted, in whole rupees.", "counted");
  const book = bookOf(b, fundId), difference = counted - book;
  if (difference !== 0 && noteText.length < 3) return fail(`The count is ${money(Math.abs(difference))} ${difference < 0 ? "short of" : "over"} the book: say why (3 characters or more).`, "note");
  if (noteText.length > 200 || /[<>]/.test(noteText)) return fail("The note can be up to 200 characters.", "note");
  const c = { id: `PC-${b.next.count}`, fundId, month: date.slice(0, 7), date, counted, book, difference, note: noteText, by: actorId, at: iso() };
  b.next.count += 1;
  b.counts.push(c);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "petty-reconciled", detail: `${c.id} ${f.name}, ${dayText(date)}: counted ${money(counted)}, book ${money(book)}, difference ${difference < 0 ? "-" : ""}${money(Math.abs(difference))}${noteText ? `: ${noteText}` : ""}` });
  return { ok: true, record: copy(c) };
}
// has the fund been counted in this month?
export const countedIn = (fundId, month) => box().counts.some((c) => c.fundId === fundId && c.month === month);
export const custodianChoices = () => getAllUsers().filter((u) => u.status !== "inactive").sort((a, b) => a.name.localeCompare(b.name));