// data/pay-items.js (PY1, 2026-12-16): one-time items, an earning or a deduction for one person and one month (docs/payroll-inputs.md).
//   waiting -> approved -> paid (its month's run was approved; runMonth)     waiting -> rejected     waiting, approved -> cancelled
// Added by Finance (payroll:create) or HR (payroll:settings), never for themselves. Decided by Finance: never by whoever added it, never by the person it is for (kind
// "payitem" in data/approvers.js: fixed, 2 working days, then it reads late). An approved one is taken into its month's run once. The month can't be a prepared one, when it
// is added or when it is approved. Amounts are whole rupees. A reimbursement isn't taxed; every other earning is. None of them counts for PF, ESI, professional tax or the
// labour welfare fund. A deduction needs a reason and falls under the limit in data/advance-recovery.js.
// A REFERRAL BONUS (data/rec-referrals.js) that is due is listed for Finance; adding it makes an item with the source "referral:RF-n" and the bonus's own amount. One live
// item per referral; a bonus that isn't due is refused here and left out of a run.
// PY2: items made from something else carry its source ("arrears:SP-n" from data/pay-arrears.js, "recommendation:RC-n" from data/pay-increments.js: addLinkedItem) and are decided and
// paid like any other. A final settlement (data/settlements.js) takes the approved items of its month and later (itemsFromMonth); after it is approved nothing more can be added.
//   reads  payItems(viewerId, { month })  payItemsWaitingFor(viewerId)  payItemFor(viewerId, id)  itemsForRun(userId, month)  referralsDue(viewerId)
//   writes addPayItem  decidePayItem  cancelPayItem  addReferralBonus  markItemsPaid (data/pay-inputs.js, at approval)
import { logEvent } from "./audit-trail.js";
import { hrRoute, todayLocal, localDay } from "./approvers.js";
import { rowsOf, rowOf } from "./rec-store.js";
import { bonusEarned } from "./rec-referrals.js";
import { load } from "../core/storage.js";
import { boxOf, keep, itemOfSource, firstOpenMonth, monthProblem, maySetPay, isPayFinance, active, nameOf, badReason, clean, copy, iso, fail, SAVE_FAILED } from "./pay-inputs-store.js";
import { settledOf } from "./pay-payment-store.js";   // PY2

const KEY = "payitems";
export const ITEM_MAX = 10000000;
// side null: whoever adds it says which; taxable counts in the month's TDS
export const ITEM_KINDS = {
  bonus: { name: "Bonus", side: "earning", taxable: true }, arrears: { name: "Arrears", side: "earning", taxable: true }, reimbursement: { name: "Reimbursement", side: "earning", taxable: false },
  referral: { name: "Referral bonus", side: "earning", taxable: true }, fine: { name: "Fine", side: "deduction", taxable: false }, other: { name: "Other", side: null, taxable: true },
};
export const ADDABLE_KINDS = Object.keys(ITEM_KINDS).filter((k) => k !== "referral");
export const ITEM_STATUS = { waiting: "Waiting for Finance", approved: "Approved", paid: "In an approved run", rejected: "Not approved", cancelled: "Cancelled" };
export const itemName = (i) => (i.kind === "other" ? `Other ${i.side}` : ITEM_KINDS[i.kind].name);
export const mayAddItems = (id) => isPayFinance(id) || maySetPay(id);
export const itemSource = (i) => (i.source?.startsWith("referral:") ? i.source : `item:${i.id}`);
const referralOf = (source) => (source?.startsWith("referral:") ? rowOf("referrals", source.slice(9)) : null);
const stillDue = (i) => { const f = referralOf(i.source); return !i.source?.startsWith("referral:") || bonusEarned(f)?.state === "due"; };
// in the figures of its month's prepared run (data/pay-snapshots.js)
const inRun = (i) => Boolean(load("pay-snapshots")?.months?.[i.month]?.rows?.[i.userId]?.inputs?.items?.some((x) => x.id === i.id));

const mayDecide = (viewerId, i) => i.status === "waiting" && isPayFinance(viewerId) && viewerId !== i.addedBy && viewerId !== i.userId;
const mayCancel = (viewerId, i) => (i.status === "waiting" && viewerId === i.addedBy && mayAddItems(viewerId)) || (["waiting", "approved"].includes(i.status) && isPayFinance(viewerId) && viewerId !== i.userId);
const view = (viewerId, i) => ({ ...copy(i), name: nameOf(i.userId), label: itemName(i), addedByName: nameOf(i.addedBy), decidedByName: i.decidedBy ? nameOf(i.decidedBy) : null, late: i.status === "waiting" && hrRoute({ kind: "payitem", sentOn: localDay(i.addedAt) }).late,
  missed: ["waiting", "approved"].includes(i.status) && i.month < firstOpenMonth() && !inRun(i), mayDecide: mayDecide(viewerId, i), mayCancel: mayCancel(viewerId, i) });

// ---------- reads ----------
// Finance and HR, newest first; somebody's own items are not in their list (they read them on the payslip)
export const payItems = (viewerId, { month = null } = {}) => (mayAddItems(viewerId) ? boxOf(KEY).list.filter((i) => i.userId !== viewerId && (!month || i.month === month)).map((i) => view(viewerId, i)).reverse() : null);
export const payItemsWaitingFor = (viewerId) => boxOf(KEY).list.filter((i) => mayDecide(viewerId, i)).map((i) => ({ ...view(viewerId, i), requestedAt: i.addedAt }));
export const payItemsDecidedBy = (viewerId) => (isPayFinance(viewerId) ? boxOf(KEY).list.filter((i) => i.decidedBy === viewerId && i.userId !== viewerId).map((i) => view(viewerId, i)).reverse() : []);
export function payItemFor(viewerId, id) { const i = boxOf(KEY).list.find((x) => x.id === id); return i && i.userId !== viewerId && mayAddItems(viewerId) ? view(viewerId, i) : null; }
// what a run of the month takes for this person: approved, not in another run, and a referral bonus only while it is due
export const itemsForRun = (userId, month) => itemsFromMonth(userId, month).filter((i) => i.month === month).map(({ month: _month, ...i }) => i);
// PY2: the same from a month on, for a final settlement; and whether one of the person's is still waiting for a decision
export const itemsWaitingOf = (userId) => boxOf(KEY).list.some((i) => i.userId === userId && i.status === "waiting");
export const linkedItems = (ids) => copy(boxOf(KEY).list.filter((i) => ids.includes(i.id)));
export const itemsFromMonth = (userId, month) => boxOf(KEY).list.filter((i) => i.userId === userId && i.month >= month && i.status === "approved" && !i.runMonth && stillDue(i)).map((i) => ({ month: i.month, id: i.id, side: i.side, kind: i.kind, name: itemName(i), amount: i.amount, taxable: ITEM_KINDS[i.kind].taxable && i.side === "earning", reason: i.reason, source: itemSource(i) }));
// is it still one that a run may take? (asked again at approval)
export const itemStillGood = (id) => { const i = boxOf(KEY).list.find((x) => x.id === id); return Boolean(i && i.status === "approved" && !i.runMonth && stillDue(i)); };

// Finance: every referral bonus that is due and not in an item yet. The candidate by number only.
export function referralsDue(viewerId) {
  if (!isPayFinance(viewerId)) return null;
  return rowsOf("referrals").map((f) => ({ f, b: bonusEarned(f) })).filter((x) => x.b.state === "due" && !itemOfSource(`referral:${x.f.id}`))
    .map(({ f, b }) => ({ id: f.id, userId: f.referredBy, name: nameOf(f.referredBy), candidateId: f.candidateId, amount: b.amount, dueOn: b.dueOn, canAdd: f.referredBy !== viewerId && Boolean(active(f.referredBy)) }));
}

// ---------- writes ----------
const SETTLED = "Their final settlement is approved, so nothing more can be added.";   // PY2
function addAll(actorId, rows) {
  const b = boxOf(KEY), items = rows.map((row) => ({ id: `PI-${b.next++}`, ...row, status: "waiting", addedBy: actorId, addedAt: iso(), decidedBy: null, decidedAt: null, note: "", runMonth: null }));
  b.list.push(...items);
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  for (const item of items) logEvent({ actorId, userId: item.userId, kind: "payitem-added", detail: `${item.id}: ${item.kind} for ${item.month}` });
  return { ok: true, records: copy(items) };
}
function add(actorId, row) { const r = addAll(actorId, [row]); return r.ok ? { ok: true, record: r.records[0] } : r; }
// PY2: Finance's items from a source that worked the amount out: rows [{ userId, month, kind, amount, reason, source }], all earnings, all or none
export function addLinkedItem(actorId, rows) {
  for (const r of rows) {
    const bad = monthProblem(r.month);
    if (!isPayFinance(actorId)) return fail("Only Finance can add this.");
    if (r.userId === actorId) return fail("Someone else in Finance adds your own.");
    if (!active(r.userId)) return fail("They have left, so no run will pay it.");
    if (settledOf(r.userId)) return fail(SETTLED);
    if (bad) return bad;
    if (!Number.isSafeInteger(r.amount) || r.amount < 1 || r.amount > ITEM_MAX) return fail("Enter whole rupees, more than 0.", "amount");
  }
  return addAll(actorId, rows.map((r) => ({ userId: r.userId, month: r.month, side: "earning", kind: r.kind, amount: r.amount, reason: r.reason, source: r.source })));
}
// fields { userId, month, kind, side ("other" only), amount, reason }
export function addPayItem(actorId, f = {}) {
  if (!mayAddItems(actorId)) return fail("Only Finance or HR can add a one-time item.");
  if (!active(f.userId)) return fail("Choose a person.", "userId");
  if (f.userId === actorId) return fail("Someone else adds an item for you.", "userId");
  if (settledOf(f.userId)) return fail(SETTLED, "userId");   // PY2
  if (!ADDABLE_KINDS.includes(f.kind)) return fail("Choose what it is.", "kind");
  const side = ITEM_KINDS[f.kind].side ?? f.side, amount = Number(f.amount), reason = clean(f.reason), bad = monthProblem(f.month);
  if (!["earning", "deduction"].includes(side)) return fail("Choose an earning or a deduction.", "side");
  if (bad) return bad;
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > ITEM_MAX) return fail("Enter whole rupees, more than 0.", "amount");
  if ((side === "deduction" || reason) && badReason(reason)) return fail(side === "deduction" && !reason ? "A deduction needs a reason." : badReason(reason), "reason");
  return add(actorId, { userId: f.userId, month: f.month, side, kind: f.kind, amount, reason, source: null });
}
export function addReferralBonus(actorId, referralId, month = firstOpenMonth()) {
  if (!isPayFinance(actorId)) return fail("Only Finance can add a referral bonus.");
  const f = rowOf("referrals", referralId), bonus = f ? bonusEarned(f) : null, bad = monthProblem(month);
  if (!f) return fail("That referral wasn't found.");
  if (itemOfSource(`referral:${f.id}`)) return fail("This bonus is added already.");
  if (bonus.state !== "due") return fail("This bonus isn't due.");
  if (f.referredBy === actorId) return fail("Someone else adds your own bonus.");
  if (!active(f.referredBy)) return fail("They have left, so no run will pay it.");
  if (settledOf(f.referredBy)) return fail(SETTLED);   // PY2
  if (bad) return bad;
  return add(actorId, { userId: f.referredBy, month, side: "earning", kind: "referral", amount: bonus.amount, reason: "", source: `referral:${f.id}` });
}
function change(id, f) {
  const b = boxOf(KEY), i = b.list.find((x) => x.id === id);
  if (!i) return fail("That item wasn't found.");
  const answer = f(i);
  if (answer.error) return answer;
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: answer.by, userId: i.userId, kind: `payitem-${i.status}`, detail: `${i.id}: ${i.status}` });
  return { ok: true, record: copy(i) };
}
// decision "approve" | "reject" (a rejection says why)
export const decidePayItem = (actorId, id, decision, noteText = "") => change(id, (i) => {
  const note = clean(noteText);
  if (i.status !== "waiting") return fail("It isn't waiting any more.");
  if (!isPayFinance(actorId)) return fail("Only Finance can decide this.");
  if (actorId === i.addedBy) return fail("You added it, so someone else in Finance has to decide it.");
  if (actorId === i.userId) return fail("It is for you, so someone else in Finance has to decide it.");
  if (!["approve", "reject"].includes(decision)) return fail("Approve or reject it.");
  if (decision === "reject" && badReason(note)) return fail(badReason(note), "note");
  if (decision === "approve") {
    const bad = monthProblem(i.month);
    if (bad) return fail(`${bad.error.split(":")[0]}: reject it and add it again for a later month.`);
    if (!stillDue(i)) return fail("This bonus isn't due any more: reject it.");
    if (settledOf(i.userId)) return fail("Their final settlement is approved, so no run will pay it: reject it.");   // PY2
  }
  Object.assign(i, { status: decision === "approve" ? "approved" : "rejected", decidedBy: actorId, decidedAt: iso(), note });
  return { by: actorId };
});
export const cancelPayItem = (actorId, id) => change(id, (i) => {
  if (!mayCancel(actorId, i)) return fail(["waiting", "approved"].includes(i.status) ? "You can't cancel this item." : "It can't be cancelled any more.");
  i.status = "cancelled";
  return { by: actorId };
});
// rows [{ id, taken }]: taken is what the limit let a deduction take. PY2: settlement "FS-n" when a final settlement paid them
export function markItemsPaid(actorId, month, rows, settlement = null) {
  const b = boxOf(KEY), done = [];
  for (const x of rows) {
    const i = b.list.find((y) => y.id === x.id);
    if (!i || i.status !== "approved" || i.runMonth) continue;
    Object.assign(i, { status: "paid", runMonth: month }, settlement ? { settlement } : {}, x.taken < i.amount ? { taken: x.taken } : {});
    done.push(i);
  }
  if (!done.length) return true;
  if (!keep(KEY, b)) return false;
  for (const i of done) logEvent({ actorId, userId: i.userId, kind: "payitem-paid", detail: `${i.id}: ${settlement ?? month}` });
  return true;
}