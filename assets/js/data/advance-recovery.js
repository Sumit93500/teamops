// data/advance-recovery.js (PY1, 2026-12-16): paying an advance back out of pay (docs/payroll-inputs.md, docs/travel-expenses.md). Nothing is taken until Finance
// (advances:manage) sets a plan on a paid-out advance with money still out: a number of months (3 unless they choose) or a fixed amount a month, from a month that isn't
// prepared. An instalment is never more than what is still out, less what another prepared run is already going to take. Finance can skip a month with a reason.
// THE LIMIT: one-time deductions and advances together take at most limitPct (50 unless Finance changes it) of what is left after PF, ESI, professional tax, labour
// welfare fund and TDS, and never take the pay below zero (data/pay-engine.js payMonth). What it leaves out stays on the advance.
// A recovery is RECORDED WHEN THE RUN IS APPROVED, once per run; preparing a run changes nothing here. data/advances.js settlementOf counts it.
//   reads  recoveryView(viewerId, advanceId)  recoveryTable(viewerId)  instalmentFor(advance, month)  recoverySettings()
//   writes setRecoveryPlan  stopRecovery  skipMonth  setRecoveryLimit  recordRunRecoveries (data/pay-inputs.js, at approval)
import { logEvent } from "./audit-trail.js";
import { load } from "../core/storage.js";
import { allAdvances, getAdvance, settlementOf, mayManageAdvances } from "./advances.js";
import { boxOf, keep, recoveriesOf, firstOpenMonth, addMonth, monthProblem, monthWords, badReason, clean, nameOf, copy, iso, fail, SAVE_FAILED, LIMIT_DEFAULT, LIMIT_MIN, LIMIT_MAX } from "./pay-inputs-store.js";

const KEY = "advance-recoveries";
export const PLAN_MONTHS_DEFAULT = 3, PLAN_MONTHS_MAX = 24;
export const recoverySettings = () => { const n = boxOf(KEY).limitPct; return { limitPct: Number.isInteger(n) && n >= LIMIT_MIN && n <= LIMIT_MAX ? n : LIMIT_DEFAULT }; };
export const advanceSource = (id) => `advance:${id}`;
const NOT_YOU = "Only Finance can set how an advance is paid back.";

// what the prepared runs not approved yet are going to take for this advance, other than `month`'s
function heldFor(advanceId, month) {
  const months = load("pay-snapshots")?.months ?? {};
  return Object.entries(months).reduce((s, [m, snap]) => (m === month || snap.status === "approved" ? s : s + Object.values(snap.rows).reduce((t, r) => t + (r?.otherDeductions ?? []).filter((l) => l.source === advanceSource(advanceId)).reduce((u, l) => u + l.amount, 0), 0)), 0);
}
const skipOf = (r, month) => (r?.skipped ?? []).find((s) => s.month === month) ?? null;
// { amount, balance } a run of `month` should ask for, or null
export function instalmentFor(advance, month) {
  const r = recoveriesOf(advance.id), plan = r?.plan;
  if (!plan || advance.status !== "paid" || month < plan.from || skipOf(r, month) || r.instalments.some((i) => i.runMonth === month)) return null;
  const balance = settlementOf(advance).balance - heldFor(advance.id, month);
  return balance > 0 ? { amount: Math.min(plan.amount, balance), balance } : null;
}
// next: the month after this one that isn't skipped
const monthAfter = (r, month) => { let m = addMonth(month); while (skipOf(r, m)) m = addMonth(m); return m; };
export const instalmentsFor = (userId, month) => allAdvances().filter((a) => a.userId === userId).map((a) => ({ advance: a, due: instalmentFor(a, month) })).filter((x) => x.due).map((x) => ({ advanceId: x.advance.id, ...x.due, plan: recoveriesOf(x.advance.id).plan, done: recoveriesOf(x.advance.id).instalments.length, next: monthAfter(recoveriesOf(x.advance.id), month) }));

function nextDue(advance, r) {
  if (!r?.plan || settlementOf(advance).balance === 0) return null;
  let m = firstOpenMonth() > r.plan.from ? firstOpenMonth() : r.plan.from;
  while (skipOf(r, m)) m = addMonth(m);
  const due = instalmentFor(advance, m);
  return due ? { month: m, amount: due.amount } : null;
}
const viewOf = (a) => {
  const r = recoveriesOf(a.id), s = settlementOf(a);
  return { advanceId: a.id, userId: a.userId, name: nameOf(a.userId), amount: a.amount, balance: s.balance, plan: copy(r?.plan ?? null), instalments: copy(r?.instalments ?? []), recovered: (r?.instalments ?? []).reduce((t, i) => t + i.amount, 0),
    skipped: copy(r?.skipped ?? []), next: nextDue(a, r), held: heldFor(a.id, "") };
};
// Finance, and the person the advance is for (no reason of a skipped month for them)
export function recoveryView(viewerId, advanceId) {
  const a = getAdvance(advanceId);
  if (!a || a.status !== "paid") return null;
  if (mayManageAdvances(viewerId)) return { ...viewOf(a), mayChange: viewerId !== a.userId };
  if (viewerId !== a.userId) return null;
  const v = viewOf(a);
  return { ...v, skipped: v.skipped.map((s) => ({ month: s.month })), mayChange: false };
}
// every paid-out advance with money still out, or that pay has paid back
export const recoveryTable = (viewerId) => (mayManageAdvances(viewerId) ? allAdvances().filter((a) => a.status === "paid").map((a) => ({ ...viewOf(a), mayChange: a.userId !== viewerId })).filter((v) => v.balance > 0 || v.instalments.length).reverse() : null);

function change(actorId, advanceId, f) {
  if (!mayManageAdvances(actorId)) return fail(NOT_YOU);
  const a = getAdvance(advanceId);
  if (!a || a.status !== "paid") return fail("Only a paid-out advance can be paid back from pay.");
  if (a.userId === actorId) return fail("Someone else in Finance sets how your own advance is paid back.");
  const b = boxOf(KEY);
  let r = b.list.find((x) => x.advanceId === advanceId);
  if (!r) { r = { advanceId, plan: null, instalments: [], skipped: [] }; b.list.push(r); }
  const answer = f(r, a);
  if (answer.error) return answer;
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: a.userId, kind: answer.kind, detail: `${a.id}${answer.detail ? `: ${answer.detail}` : ""}` });
  return { ok: true, record: copy(r) };
}
// fields: { mode "months", months } or { mode "amount", amount }, from
export const setRecoveryPlan = (actorId, advanceId, f = {}) => change(actorId, advanceId, (r, a) => {
  const balance = settlementOf(a).balance, mode = f.mode ?? "months", from = f.from ?? firstOpenMonth();
  if (balance === 0) return fail("Nothing is left to pay back on this advance.");
  if (!["months", "amount"].includes(mode)) return fail("Choose months or a fixed amount.", "mode");
  const months = mode === "months" ? Number(f.months ?? PLAN_MONTHS_DEFAULT) : null, fixed = mode === "amount" ? Number(f.amount) : null;
  if (mode === "months" && (!Number.isInteger(months) || months < 1 || months > PLAN_MONTHS_MAX)) return fail(`Enter whole months from 1 to ${PLAN_MONTHS_MAX}.`, "months");
  if (mode === "amount" && (!Number.isSafeInteger(fixed) || fixed < 1 || fixed > balance)) return fail(`Enter whole rupees, up to ₹${balance.toLocaleString("en-IN")}.`, "amount");
  const bad = monthProblem(from, "from");
  if (bad) return bad;
  r.plan = { mode, months, amount: mode === "months" ? Math.ceil(balance / months) : fixed, total: balance, from, setBy: actorId, setAt: iso() };
  return { kind: "advance-plan-set", detail: `from ${from}` };
});
export const stopRecovery = (actorId, advanceId) => change(actorId, advanceId, (r) => {
  if (!r.plan) return fail("No plan is set on this advance.");
  r.plan = null;
  return { kind: "advance-plan-stopped" };
});
export const skipMonth = (actorId, advanceId, f = {}) => change(actorId, advanceId, (r) => {
  const reason = clean(f.reason), bad = monthProblem(f.month);
  if (!r.plan) return fail("No plan is set on this advance.");
  if (bad) return bad;
  if (f.month < r.plan.from) return fail(`It starts in ${monthWords(r.plan.from)}.`, "month");
  if (skipOf(r, f.month)) return fail(`${monthWords(f.month)} is skipped already.`, "month");
  if (badReason(reason)) return fail(badReason(reason), "reason");
  r.skipped.push({ month: f.month, reason, by: actorId, at: iso() });
  return { kind: "advance-month-skipped", detail: f.month };
});
export function setRecoveryLimit(actorId, value) {
  if (!mayManageAdvances(actorId)) return fail("Only Finance can change the limit.");
  const n = Number(value), b = boxOf(KEY);
  if (String(value ?? "").trim() === "" || !Number.isInteger(n) || n < LIMIT_MIN || n > LIMIT_MAX) return fail(`Enter a whole percent from ${LIMIT_MIN} to ${LIMIT_MAX}.`, "limitPct");
  if (recoverySettings().limitPct === n) return { ok: true, changed: false };
  b.limitPct = n;
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "payroll-limit-changed", detail: `${n}%` });
  return { ok: true, changed: true };
}
// PY2: a final settlement closes a leaver's advances (data/settlements.js), once: what it took is recovered ("settlement"), the plan ends, and what it could not take stays on the advance
// for Finance to record when the person pays it back. rows [{ advanceId, userId, amount }]
export function recordSettlementRecoveries(actorId, month, settlement, rows) {
  const b = boxOf(KEY), done = [];
  for (const x of rows) {
    const a = getAdvance(x.advanceId);
    let r = b.list.find((y) => y.advanceId === x.advanceId);
    if (!a || r?.instalments.some((i) => i.settlement === settlement) || x.amount > settlementOf(a).balance) continue;
    if (!r) { r = { advanceId: x.advanceId, plan: null, instalments: [], skipped: [] }; b.list.push(r); }
    r.plan = null;
    if (x.amount > 0) r.instalments.push({ month, amount: x.amount, runMonth: null, state: "recovered", settlement });
    done.push(x);
  }
  if (!done.length) return true;
  if (!keep(KEY, b)) return false;
  for (const x of done) logEvent({ actorId, userId: x.userId, kind: "advance-recovered-in-settlement", detail: `${x.advanceId}: ${settlement}` });
  return true;
}
// rows [{ advanceId, userId, amount }]: one instalment per advance and run, never more than the balance
export function recordRunRecoveries(actorId, month, rows) {
  const b = boxOf(KEY), done = [];
  for (const x of rows) {
    const r = b.list.find((y) => y.advanceId === x.advanceId), a = getAdvance(x.advanceId);
    if (!r || !a || r.instalments.some((i) => i.runMonth === month) || !(x.amount > 0) || x.amount > settlementOf(a).balance) continue;
    r.instalments.push({ month, amount: x.amount, runMonth: month, state: "recovered" });
    done.push(x);
  }
  if (!done.length) return true;
  if (!keep(KEY, b)) return false;
  for (const x of done) logEvent({ actorId, userId: x.userId, kind: "advance-recovered-in-pay", detail: `${x.advanceId}: ${month}` });
  return true;
}