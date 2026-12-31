// data/advances.js (TE1, 2026-12-08): cash advances and their settlement (docs/travel-expenses.md).
//   "officeos:advances"  { version: 1, next, list: [advance] }
//   advance: { id "AD-n", userId, amount (whole rupees), reason, tripId | null, status, appliedOn, requestedAt, viaTrip, payout | null,
//              recoveries: [{ id "AR-n", amount, date, mode, reference, by, at }], history: [{ at, by, what, note }] }
//   status: "waiting-manager" | "waiting-finance" | "approved" (to be paid out) | "paid" | "rejected" | "cancelled"
//   payout: { date, mode "cash" | "bank", reference, by, at }
// Asked for on its own (advances:request): the approver comes from data/approvers.js approverFor(requester, "advance") (nobody on the
// route: HR or an Admin, approvals:settings), then Finance (advances:manage), who records the payout. A trip's advance is made by
// data/travel.js when the trip is approved (the trip's own approval covered it): it starts "approved", waiting for the payout.
// Settlement is worked out when read, from the expense claims linked to the advance (data/claim-links.js): once a linked claim is
// approved, the advance is set against it. The claim minus the advance is what is paid out; an advance larger than the approved claims
// leaves the rest "to recover". Finance records a recovery (cash or bank, with a reference). PY1: Finance may also set a plan to take it out of pay
// (data/advance-recovery.js); what an approved run took counts as recovered here (`inPay`), and nothing in this file changes pay.
// Money still out longer than the settings' advanceOldDays after the payout is flagged for Finance. A read never writes.
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { routeFor, decidesRoute, noteEscalatedDecision, todayLocal } from "./approvers.js";
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent
import { dayNumber, isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";
import { expenseSettings } from "./expense-settings.js";
import { claimsLinkedTo, approvedOf, claimedOf } from "./claim-links.js";
import { recoveredInPay } from "./pay-inputs-store.js";   // PY1

const KEY = "advances";
export const ADVANCE_MAX = 500000;
export const PAY_MODES = { cash: "Cash", bank: "Bank transfer" };
export const ADVANCE_STATUS = { "waiting-manager": "Waiting for manager", "waiting-finance": "Waiting for Finance", approved: "Approved, to pay out", paid: "Paid out", rejected: "Rejected", cancelled: "Cancelled" };
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const nameOf = (id) => getUser(id)?.name ?? id;
const iso = () => new Date().toISOString();
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const note = (row, by, what, text = "") => row.history.push({ at: iso(), by, what, note: text });
const idNo = (id) => Number(String(id).replace(/\D/g, "")) || 0;
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export const allAdvances = () => copy(box().list);
export const getAdvance = (id) => { const a = box().list.find((x) => x.id === id); return a ? copy(a) : null; };
export const advancesFor = (userId) => copy(box().list.filter((a) => a.userId === userId));
export const advanceRoute = (a) => routeFor({ userId: a.userId, kind: "advance", sentOn: a.appliedOn ?? null, workflow: a.workflow });

export const mayRequestAdvance = (userId) => { const u = active(userId); return Boolean(u) && hasPermission(u, "advances:request"); };
export const mayManageAdvances = (userId) => { const u = active(userId); return Boolean(u) && hasPermission(u, "advances:manage"); };
// May this person decide the advance at its stage? Never their own. Manager stage: the resolver's approver (or the one before an escalation);
// nobody on the route: HR or an Admin. Finance stage: advances:manage.
export function mayDecideAdvance(deciderId, a) {
  const d = active(deciderId);
  if (!d || !a || d.id === a.userId) return false;
  if (a.status === "waiting-finance") return hasPermission(d, "advances:manage");
  if (a.status !== "waiting-manager" || !hasPermission(d, "travel:approve")) return false;
  const route = advanceRoute(a);
  return route.approverId ? decidesRoute(route, d.id) : hasPermission(d, "approvals:settings");
}
export const advancesWaitingFor = (viewerId) => copy(box().list.filter((a) => mayDecideAdvance(viewerId, a)));

function add(row) {
  const b = box();
  row.id = `AD-${b.next}`;
  b.next += 1;
  b.list.push(row);
  return save(KEY, b) ? row : null;
}
export function requestAdvance(userId, fields = {}, today = todayLocal()) {
  if (!mayRequestAdvance(userId)) return fail("You can't ask for an advance.");
  const amount = Number(fields.amount), reason = clean(fields.reason), tripId = fields.tripId || null;
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > ADVANCE_MAX) return fail(`Enter the amount in whole rupees, up to ${money(ADVANCE_MAX)}.`, "amount");
  if (reason.length < 3 || reason.length > 200) return fail("Give a reason of 3 to 200 characters.", "reason");
  if (/[<>]/.test(reason)) return fail("The reason can't contain < or >.", "reason");
  const row = add({ id: null, userId, amount, reason, tripId, status: "waiting-manager", appliedOn: today, requestedAt: iso(), viaTrip: false, payout: null, recoveries: [],
    history: [{ at: iso(), by: userId, what: "requested", note: reason }], ...workflowStamp("advance") });
  if (!row) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "advance-requested", detail: `${row.id} ${money(amount)}${tripId ? ` for ${tripId}` : ""}: ${reason}` });
  return { ok: true, record: copy(row) };
}
// data/travel.js: the advance of a trip that has just been approved (its approval covered the advance)
export function addTripAdvance(userId, tripId, amount, reason, deciderId, today = todayLocal()) {
  const row = add({ id: null, userId, amount, reason: clean(reason) || `Advance for ${tripId}`, tripId, status: "approved", appliedOn: today, requestedAt: iso(), viaTrip: true, payout: null, recoveries: [],
    history: [{ at: iso(), by: deciderId, what: "approved", note: `Approved with trip ${tripId}` }] });
  if (!row) return null;
  logEvent({ actorId: deciderId, userId, kind: "advance-approved", detail: `${row.id} ${money(amount)} with trip ${tripId}` });
  return copy(row);
}
// decision "approve" | "reject" (a rejection needs a note)
export function decideAdvance(advanceId, deciderId, decision, noteText = "") {
  const b = box();
  const row = b.list.find((x) => x.id === advanceId);
  if (!row) return fail("That advance wasn't found.");
  if (!mayDecideAdvance(deciderId, row)) return fail("You can't decide this advance.");
  const text = clean(noteText);
  if (decision === "reject" && text.length < 3 && (text || needsRejectNote(row))) return fail("Say why it is rejected (3 characters or more).", "note");
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject it.");
  const route = row.status === "waiting-manager" ? advanceRoute(row) : null;
  const stage = row.status;
  row.status = decision === "reject" ? "rejected" : stage === "waiting-manager" ? "waiting-finance" : "approved";
  note(row, deciderId, decision === "reject" ? "rejected" : stage === "waiting-manager" ? "approved-manager" : "approved", text);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  if (route?.escalated) noteEscalatedDecision(route, deciderId, row.userId, `Advance ${row.id}`);
  logEvent({ actorId: deciderId, userId: row.userId, kind: decision === "reject" ? "advance-rejected" : "advance-approved", detail: `${row.id} ${money(row.amount)}: ${stage === "waiting-manager" ? "manager" : "Finance"}${text ? `: ${text}` : ""}` });
  return { ok: true, record: copy(row) };
}
export function cancelAdvance(advanceId, userId) {
  const b = box();
  const row = b.list.find((x) => x.id === advanceId && x.userId === userId);
  if (!row || !["waiting-manager", "waiting-finance"].includes(row.status)) return fail("Only an advance still waiting can be cancelled.");
  row.status = "cancelled";
  note(row, userId, "cancelled");
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "advance-cancelled", detail: `${row.id} ${money(row.amount)}` });
  return { ok: true, record: copy(row) };
}
// Finance records the payout of an approved advance: { date, mode, reference }
export function payAdvance(advanceId, payerId, fields = {}, today = todayLocal()) {
  if (!mayManageAdvances(payerId)) return fail("Only Finance can record a payout.");
  const b = box();
  const row = b.list.find((x) => x.id === advanceId);
  if (!row || row.status !== "approved") return fail("Only an approved advance can be paid out.");
  if (row.userId === payerId) return fail("You can't pay out your own advance.");
  const date = String(fields.date ?? "").trim(), mode = String(fields.mode ?? ""), reference = clean(fields.reference);
  if (!isValidDate(date) || date > today) return fail("Pick the payout date (today or earlier).", "date");
  if (!Object.hasOwn(PAY_MODES, mode)) return fail("Choose cash or bank transfer.", "mode");
  if (reference.length > 60 || /[<>]/.test(reference) || (mode === "bank" && reference.length < 3)) return fail(mode === "bank" ? "Give the bank reference (3 to 60 characters)." : "The reference can be up to 60 characters.", "reference");
  row.status = "paid";
  row.payout = { date, mode, reference, by: payerId, at: iso() };
  note(row, payerId, "paid", `${PAY_MODES[mode]}${reference ? ` ${reference}` : ""}`);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: payerId, userId: row.userId, kind: "advance-paid", detail: `${row.id} ${money(row.amount)} on ${dayText(date)} by ${PAY_MODES[mode]}${reference ? ` (${reference})` : ""}` });
  return { ok: true, record: copy(row) };
}

// ---------- settlement (worked out when read) ----------
// { issued, claimed, approved, settled, recovered, balance, payOut, toRecover, state, old, daysOut }
//   claimed: linked claims not rejected or cancelled; approved: linked claims approved or paid; settled: the part of the advance set
//   against approved claims; payOut: what the approved claims come to beyond the advance (paid with the claim); toRecover: the advance
//   left over once a linked claim is approved; state "not-paid" | "open" | "to-recover" | "settled".
export function settlementOf(a, today = todayLocal(), settings = expenseSettings()) {
  const claims = claimsLinkedTo("advanceId", a.id);
  const claimed = claimedOf(claims), approved = approvedOf(claims);
  const inPay = recoveredInPay(a.id), recovered = (a.recoveries ?? []).reduce((s, r) => s + r.amount, 0) + inPay;   // PY1
  if (a.status !== "paid") return { issued: 0, claimed, approved, settled: 0, recovered: 0, balance: 0, payOut: 0, toRecover: 0, state: "not-paid", old: false, daysOut: 0 };
  const settled = Math.min(approved, a.amount);
  const balance = Math.max(0, a.amount - settled - recovered);
  const payOut = Math.max(0, approved - a.amount);
  const toRecover = approved > 0 ? balance : 0;
  const daysOut = dayNumber(today) - dayNumber(a.payout.date);
  const state = balance === 0 ? "settled" : toRecover > 0 ? "to-recover" : "open";
  return { issued: a.amount, claimed, approved, settled, recovered, balance, payOut, toRecover, state, old: balance > 0 && daysOut > settings.advanceOldDays, daysOut, ...(inPay ? { inPay } : {}) };
}
export const STATE_WORDS = { "not-paid": "Not paid out", open: "Open", "to-recover": "To recover", settled: "Settled" };
// what an approved claim linked to this advance comes to once the advance is set against it (for the claim's view)
export function netOfClaim(claim, advance) {
  if (!advance || advance.status !== "paid") return null;
  const others = claimsLinkedTo("advanceId", advance.id).filter((c) => c.id !== claim.id && ["approved", "paid"].includes(c.status) && idNo(c.id) < idNo(claim.id));
  const left = Math.max(0, advance.amount - others.reduce((s, c) => s + c.amount, 0));
  const used = Math.min(left, claim.amount);
  return { advanceUsed: used, payOut: claim.amount - used };
}
// one person's ledger: issued (paid out), settled (set against claims, plus recovered), balance (still out)
export function ledgerOf(userId, today = todayLocal()) {
  const rows = box().list.filter((a) => a.userId === userId && a.status === "paid").map((a) => settlementOf(a, today));
  const issued = rows.reduce((s, r) => s + r.issued, 0), settled = rows.reduce((s, r) => s + r.settled + r.recovered, 0);
  return { issued, settled, balance: issued - settled, old: rows.some((r) => r.old) };
}
// Finance: advances paid out with money still out past the settings' days
export const oldAdvances = (today = todayLocal()) => copy(box().list.filter((a) => a.status === "paid" && settlementOf(a, today).old));
// Finance records money given back: { amount, date, mode, reference }; only up to what is still out, and only once a linked claim is
// approved or the advance is older than the settings' days (nothing else to set it against). A record only: no payroll deduction.
export function recordRecovery(advanceId, actorId, fields = {}, today = todayLocal()) {
  if (!mayManageAdvances(actorId)) return fail("Only Finance can record a recovery.");
  const b = box();
  const row = b.list.find((x) => x.id === advanceId);
  if (!row || row.status !== "paid") return fail("Only a paid-out advance can have a recovery.");
  const s = settlementOf(row, today);
  const amount = Number(fields.amount), date = String(fields.date ?? "").trim(), mode = String(fields.mode ?? ""), reference = clean(fields.reference);
  if (s.balance === 0) return fail("Nothing is left to recover on this advance.");
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > s.balance) return fail(`Enter whole rupees, up to ${money(s.balance)}.`, "amount");
  if (!isValidDate(date) || date > today || date < row.payout.date) return fail("Pick the date it was given back (from the payout to today).", "date");
  if (!Object.hasOwn(PAY_MODES, mode)) return fail("Choose cash or bank transfer.", "mode");
  if (reference.length > 60 || /[<>]/.test(reference)) return fail("The reference can be up to 60 characters.", "reference");
  row.recoveries = [...(row.recoveries ?? []), { id: `AR-${(row.recoveries ?? []).length + 1}`, amount, date, mode, reference, by: actorId, at: iso() }];
  note(row, actorId, "recovered", `${money(amount)} ${PAY_MODES[mode]}${reference ? ` ${reference}` : ""}`);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: row.userId, kind: "advance-recovered", detail: `${row.id}: ${money(amount)} on ${dayText(date)} by ${PAY_MODES[mode]} (a record only, no payroll deduction)` });
  return { ok: true, record: copy(row) };
}
// the paid-out advances of a person that a new claim may be set against (money still out)
export const openAdvancesOf = (userId, today = todayLocal()) => copy(box().list.filter((a) => a.userId === userId && a.status === "paid" && settlementOf(a, today).balance > 0));
export const advanceWords = (a) => `${a.id}, ${money(a.amount)}${a.tripId ? ` (${a.tripId})` : ""}`;
export { nameOf as advancePersonName };