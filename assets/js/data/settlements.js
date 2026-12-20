// data/settlements.js (PY2, 2026-12-16): the final settlement of a person who is leaving (docs/payroll-payment-settlement.md). The exit and its settlement RECORD (notice served, HR's
// note) are data/exits.js's; this works the money out from it and the payroll records.
//   draft -> waiting-hr -> waiting-finance -> approved -> paid        waiting-hr, waiting-finance -> rejected (then a new one can be built)        store: data/pay-payment-store.js
// THE STATEMENT { month, lastDay, joinedOn, workingDays, monthlyGross, paysMonth, lines [{ key, side, name, amount, source, how, short? }], earnings, deductions, net, kind "payable" |
// "recoverable", toRecover, commit { items, advances, overtimeMinutes } }: whole rupees, each line rounded once, half up; every line says where it comes from and how it was worked out.
//   Earnings: the last month's pay (data/pay-engine.js payFor as for a leaver: days after the last one are loss of pay; 0 when that month's run is already approved with them in it),
//     approved overtime, approved one-time items of that month or later, leave of the types HR marked encashable (balance on the last day x gross / working days of the month), gratuity
//     (data/statutory.js gratuityPayoutFor).
//   Deductions, in this order, each at most what is left: PF, ESI, professional tax, labour welfare fund, TDS (the engine's, for a final month), one-time deductions, notice days not
//     served x the same daily rate, every advance still out (all of it: the percent limit of data/advance-recovery.js is not used here). What doesn't fit is toRecover: the net is never below 0.
// WHO: HR (exit:manage) or Finance (payroll:create) builds and sends it; HR decides, then Finance (kind "settlement" in data/approvers.js, fixed). Never whoever built or sent it, never the
// person, and not one person for both steps unless nobody else can (the audit row then says "single-holder"). Each step works the statement out again: if it moved, it can only be rejected.
// Approving closes the advances ("settlement"), marks the items and the overtime paid, once, and fixes the statement. Payment is data/payroll-payments.js's.
//   reads   settlementsFor(viewerId)  settlementsDue(viewerId)  settlementFor(viewerId, id)  settlementOfPlan(viewerId, planId)  settlementOfRequest(userId, requestId)
//           settlementsWaitingFor(viewerId)  settlementsDecidedBy(viewerId)  encashableTypes()  gratuityYearsRule()  statementProblems(...)
//   writes  buildSettlement  waiveNotice  confirmNotice  sendSettlement  decideSettlement  setEncashable  setGratuityYears
// RT3 (2026-12-20, the two PY2 rulings): NOTICE: the days short are the request's notice days less the days served, less what HR waived or
// bought out on the exit (data/exit-notice.js); ONE rate a day for the shortfall and the buyout: the monthly gross / the calendar days of the
// last working day's month. The notice lines are PROPOSED until HR confirms them (noticeConfirmed on the draft, for that amount): it can't be
// sent before. They never take the net below 0: what doesn't fit is a note on the line, not recovered. GRATUITY: the years paid for are the
// Act rule's (completed years, plus one when the rest is more than six months) unless HR chose "Completed years only"; who qualifies (5
// completed years) and the formula are unchanged. Saved settlements are never worked out again: a sent statement is stored.
import { logEvent } from "./audit-trail.js";
import { load } from "../core/storage.js";
import { getAllUsers, getUser, withLeaving, leavingPeriods } from "./store.js";
import { hrRoute, todayLocal, localDay } from "./approvers.js";
import { getExitRequest, exitPlanRecord, mayManageExits } from "./exits.js";
import { allRequests } from "./leave-store.js";
import { monthFor, allRegularizations } from "./attendance-store.js";
import { leaveAccount } from "./leave-policy.js";
import { employmentOf } from "./employment.js";
import { addDays } from "./shift-engine.js";
import { storedRun, payrollRunFor, pendingSalaryProposal } from "./payroll-store.js";
import { statutoryFrom } from "./pay-settings.js";
import { snapshotMonth } from "./pay-snapshots.js";
import { payFor } from "./pay-engine.js";
import { payTemplate, componentsFor, structureOf } from "./pay-structure.js";
import { gratuityPayoutFor, statutoryWages, monthStart } from "./statutory.js";
import { inputsFor } from "./pay-inputs.js";
import { itemsFromMonth, itemsWaitingOf, markItemsPaid } from "./pay-items.js";
import { overtimeSettings, overtimeEligible, markOvertimePaid } from "./pay-overtime.js";
import { overtimeDays } from "./overtime-store.js";
import { openAdvancesOf, settlementOf } from "./advances.js";
import { recordSettlementRecoveries, advanceSource } from "./advance-recovery.js";
import { isPayFinance, maySetPay, nameOf, badReason, clean, copy, iso, fail, monthWords, SAVE_FAILED } from "./pay-inputs-store.js";
import { noticeActions } from "./exit-notice.js";   // RT3: HR's waiver or buyout on the exit
import { GRATUITY_YEARS } from "./statutory.js";   // RT3: who qualifies stays 5 completed years
import { payBox, keepPay } from "./pay-payment-store.js";

const KEY = "settlements";
export const SETTLEMENT_STATUS = { draft: "Draft", "waiting-hr": "Waiting for HR", "waiting-finance": "Waiting for Finance", approved: "Approved", paid: "Paid", rejected: "Not approved" };
export const ENCASHABLE_TYPES = { casual: "Casual leave", sick: "Sick leave", earned: "Earned leave" };
const LIVE = ["draft", "waiting-hr", "waiting-finance", "approved", "paid"];
const OWN = "Someone else handles your own settlement.", MOVED = "The figures have changed since this was sent. Reject it, then build it again.";
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const days = (n) => `${n} ${n === 1 ? "day" : "days"}`;
const note = (row, by, what, text = "") => row.history.push({ at: iso(), by, what, note: text });
const byId = (id, b = payBox(KEY)) => b.list.find((s) => s.id === id) ?? null;
const runs = (viewerId, userId) => viewerId !== userId && (mayManageExits(viewerId) || isPayFinance(viewerId));

// ---------- the encashment setting (HR) ----------
export const encashableTypes = () => (payBox(KEY).encashable ?? []).filter((t) => Object.hasOwn(ENCASHABLE_TYPES, t));
export const maySetEncashable = maySetPay;
export function setEncashable(actorId, types = []) {
  if (!maySetPay(actorId)) return fail("Only HR or an Admin can change which leave is paid out.");
  if (!Array.isArray(types) || types.some((t) => !Object.hasOwn(ENCASHABLE_TYPES, t))) return fail("Choose from the leave types.");
  const next = Object.keys(ENCASHABLE_TYPES).filter((t) => types.includes(t)), b = payBox(KEY);
  if (JSON.stringify(next) === JSON.stringify(encashableTypes())) return { ok: true, changed: false };
  Object.assign(b, { encashable: next, setBy: actorId, setAt: iso() });
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "settlement-setting-changed", detail: `Leave paid out when someone leaves: ${next.length ? next.join(", ") : "none"}` });
  return { ok: true, changed: true };
}

// ---------- RT3: the gratuity years setting (HR) ----------
export const GRATUITY_YEARS_RULES = { act: "Act rule (default)", completed: "Completed years only" };
export const gratuityYearsRule = () => (Object.hasOwn(GRATUITY_YEARS_RULES, payBox(KEY).gratuityYears) ? payBox(KEY).gratuityYears : "act");
export function setGratuityYears(actorId, rule) {
  if (!maySetPay(actorId)) return fail("Only HR or an Admin can change how gratuity years are counted.");
  if (!Object.hasOwn(GRATUITY_YEARS_RULES, rule)) return fail("Choose one of the two rules.");
  if (rule === gratuityYearsRule()) return { ok: true, changed: false };
  const b = payBox(KEY);
  b.gratuityYears = rule;
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "settlement-setting-changed", detail: `Gratuity years: ${GRATUITY_YEARS_RULES[rule]}` });
  return { ok: true, changed: true };
}

// ---------- the sums ----------
// gross / workingDays for `n` days (hundredths of a day are exact), one rounding, half up
export function perDayAmount(gross, n, workingDays) {
  if (!(gross > 0) || !(n > 0) || !(workingDays > 0)) return 0;
  const top = BigInt(gross) * BigInt(Math.round(n * 100)), whole = BigInt(workingDays) * 100n;
  return Number((2n * top + whole) / (2n * whole));
}
// whole years from the start to the last working day, that day included
export function yearsOfService(from, lastDay) {
  if (!from || from > lastDay) return 0;
  const end = addDays(lastDay, 1);
  return Number(end.slice(0, 4)) - Number(from.slice(0, 4)) - (end.slice(5) < from.slice(5) ? 1 : 0);
}
// RT3: the calendar days of a month "YYYY-MM"
export const calendarDays = (month) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
// RT3: the service from the start to the last working day (that day included): { completed, months, days, paid }. months and days are what
// is left after the completed years; paid is the years gratuity pays for: under the Act rule one more when what is left is MORE than six months
// (exactly six months is not more). A date's day past the month's end moves to that month's last day (31 Aug + 6 months = 28 Feb).
const addMonths = (d, n) => {
  const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7)) - 1 + n, ty = y + Math.floor(m / 12), tm = ((m % 12) + 12) % 12;
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate(), day = Math.min(Number(d.slice(8, 10)), last);
  return `${ty}-${String(tm + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};
export function serviceOf(from, lastDay, rule = gratuityYearsRule()) {
  const completed = yearsOfService(from, lastDay);
  if (!from || from > lastDay) return { completed: 0, months: 0, days: 0, paid: 0 };
  const end = addDays(lastDay, 1), anniversary = addMonths(from, 12 * completed);
  let months = 0;
  while (months < 12 && addMonths(anniversary, months + 1) <= end) months += 1;
  const days = Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${addMonths(anniversary, months)}T00:00:00Z`)) / 86400000);
  const more = end > addMonths(anniversary, 6);
  return { completed, months, days, paid: rule === "act" && more ? completed + 1 : completed };
}
// service starts again for someone who left and came back
const serviceFrom = (userId) => leavingPeriods(getUser(userId)).map((p) => p.back).sort().at(-1) ?? employmentOf(userId)?.joiningDate ?? null;
const split = (month) => [Number(month.slice(0, 4)), Number(month.slice(5, 7))];
const runPays = (userId, month) => { const r = storedRun(...split(month)); return r?.status === "approved" && Boolean(snapshotMonth(month)?.rows?.[userId]); };

// The statement as the records are now, or null when the month has no pay to work out. exit: { userId, requestId, lastDay, noticeDays, noticeServed }
// RT3: confirmed: the draft's noticeConfirmed ({ amount, days }), or null; the notice lines are proposed unless it matches what they ask now
function statementOf(exit, waiver, confirmed = null) {
  const { userId, lastDay } = exit, month = lastDay.slice(0, 7), [y, m] = split(month);
  if (month < statutoryFrom()) return null;
  monthFor(userId, y, m);   // the attendance sample is written from the real record, before the what-if below
  return withLeaving(userId, lastDay, () => {
    const gross = payrollRunFor(userId, y, m)?.monthlyGross;
    if (!gross) return null;
    const base = inputsFor(userId, y, m, gross) ?? {}, items = itemsFromMonth(userId, month), paysMonth = !runPays(userId, month), from = serviceFrom(userId);
    const workingDays = payFor(userId, y, m)?.workingDays ?? 0, structure = structureOf(userId), full = componentsFor(payTemplate(structure.templateId), gross, { lta: structure.lta });
    const account = leaveAccount(userId, lastDay), extras = [];
    for (const t of encashableTypes()) {
      const left = account?.types?.[t]?.left ?? 0;
      if (left > 0) extras.push({ id: `encashment:${t}`, name: `${ENCASHABLE_TYPES[t]} paid out`, amount: perDayAmount(gross, left, workingDays), source: `leave:${t}`, how: `${days(left)} left on the last day × ${inr(gross)} a month / ${workingDays} working days` });
    }
    // RT3: who qualifies is read on the completed years (5, unchanged); the amount on the years the rule pays for
    const service = serviceOf(from, lastDay), rule = gratuityYearsRule();
    const wages = statutoryWages({ gross, basic: full.wages }, monthStart(y, m)).wages, gratuity = gratuityPayoutFor({ wages, years: service.completed >= GRATUITY_YEARS ? service.paid : service.completed, employmentType: employmentOf(userId)?.employmentType }, monthStart(y, m));
    const yearsWords = service.paid > service.completed ? `${gratuity.years} years (${service.completed} completed years, ${service.months} months${service.days ? ` and ${days(service.days)}` : ""}: more than six months counts as a year, the Act rule)` : `${gratuity.years} completed years${rule === "completed" ? " (completed years only)" : ""}`;
    if (gratuity.applies) extras.push({ id: "gratuity", name: "Gratuity", amount: gratuity.amount, source: "gratuity",
      how: `${gratuity.daysPerYear} days' wages for each of ${yearsWords}: ${inr(wages)} × ${gratuity.daysPerYear} / ${gratuity.monthDays} × ${gratuity.years}${gratuity.capped ? `, at most ${inr(gratuity.ceiling)}` : ""}${gratuity.unverified ? " (unverified rates)" : ""}` });
    const paid = extras.filter((x) => x.amount > 0);
    const pay = payFor(userId, y, m, { settle: { inputs: { ...(base.pf ? { pf: base.pf } : {}), ...(paysMonth && base.overtime ? { overtime: base.overtime } : {}),
      items: [...items.filter((i) => i.side === "earning"), ...paid.map((x) => ({ id: x.id, side: "earning", kind: "other", name: x.name, amount: x.amount, taxable: true, reason: "", source: x.source }))] } } });
    if (!pay) return null;
    const lines = [], line = (key, side, name, amount, source, how, more = {}) => lines.push({ key, side, name, amount, source, how, ...more });
    const lop = pay.lop, own = paysMonth ? gross - lop.amount : 0;
    line("pay", "earning", `Pay for ${monthWords(month)}`, own, "payroll", paysMonth ? `${inr(gross)} a month${lop.days ? `, less ${days(lop.days)} not paid out of ${workingDays} working days (${inr(lop.amount)})${lop.leftDays ? `: ${days(lop.leftDays)} after the last one` : ""}` : `, all ${workingDays} working days`}` : `Paid in the approved ${monthWords(month)} run`);
    for (const e of pay.earnings ?? []) { const x = paid.find((z) => z.id === e.key); line(e.key, "earning", e.name, e.amount, e.source, x?.how ?? e.how); }
    let left = lines.reduce((s, l) => s + l.amount, 0), toRecover = 0;
    const earnings = left;
    const take = (key, name, asked, source, how, more = {}) => {
      const amount = Math.min(left, asked), short = asked - amount;
      left -= amount; toRecover += short;
      line(key, "deduction", name, amount, source, `${how}${short ? `. ${inr(asked)} is due, ${inr(short)} is to be recovered from the person` : ""}`, { ...more, ...(short ? { short } : {}) });
      return amount;
    };
    const s = pay.statutory, d = pay.deductions;
    if (d.pf) take("pf", "Provident fund", d.pf, "statutory", `The employee's share on ${inr(s.pf.wageBase)} of wages`);
    if (d.esi) take("esi", "ESI", d.esi, "statutory", "The employee's share on this month's pay");
    if (d.pt) take("pt", "Professional tax", d.pt, "statutory", `${pay.state}, for the month's pay`);
    if (d.lwf) take("lwf", "Labour welfare fund", d.lwf, "statutory", `${pay.state}, for the month`);
    if (d.tds) take("tds", "TDS", d.tds, "tax", `What is left of the year's tax: ${inr(Math.round(pay.tax.taxable))} taxable, the ${pay.regime} regime`);
    const commitItems = items.filter((i) => i.side === "earning").map((i) => ({ id: i.id, taken: i.amount }));
    for (const i of items.filter((x) => x.side === "deduction")) commitItems.push({ id: i.id, taken: take(i.id, i.name, i.amount, i.source, `One-time${i.reason ? `: ${i.reason}` : ""}`) });
    const short = Math.max(0, (exit.noticeDays ?? 0) - exit.noticeServed);
    if (short && waiver) line("notice", "deduction", "Notice not served", 0, "notice", `${days(short)} short of ${days(exit.noticeDays)}, waived by HR`);
    else if (short) {
      // RT3: one rate a day (the monthly gross / the calendar days of the month), for what is short and what is bought out
      const act = noticeActions().filter((a) => a.requestId === exit.requestId).at(-1) ?? null, cal = calendarDays(month);
      const waived = act?.kind === "waiver" ? Math.min(act.days, short) : 0, bought = act?.kind === "buyout" ? Math.min(act.days, short) : 0, rest = short - waived - bought;
      const rate = `${inr(gross)} a month / ${cal} calendar days of ${monthWords(month)}`;
      const parts = [bought && ["notice-buyout", "Notice bought out", bought, `${days(bought)} bought out on the exit`], rest && ["notice", "Notice not served", rest, `${days(rest)} short of ${days(exit.noticeDays)}${waived ? `, after ${days(waived)} waived on the exit` : ""}`]].filter(Boolean);
      const asked = parts.reduce((s, p) => s + perDayAmount(gross, p[2], cal), 0), proposed = !(confirmed && confirmed.amount === asked && confirmed.days === rest + bought);
      if (!parts.length) line("notice", "deduction", "Notice not served", 0, "notice", `${days(short)} short of ${days(exit.noticeDays)}, waived on the exit by HR`);
      for (const [key, name, n, words] of parts) {
        const want = perDayAmount(gross, n, cal), amount = Math.min(left, want), unpaid = want - amount;
        left -= amount;
        line(key, "deduction", name, amount, "notice", `${words} × ${rate}${unpaid ? `. ${inr(want)} is due; ${inr(unpaid)} more would take the net below 0, so it is left as a note and not recovered` : ""}`,
          { ...(unpaid ? { unpaid } : {}), ...(proposed ? { proposed: true } : {}) });
      }
    }
    const advances = openAdvancesOf(userId).map((a) => ({ advanceId: a.id, amount: take(a.id, `Advance ${a.id}`, settlementOf(a).balance, advanceSource(a.id), "All that is still out") }));
    return { month, lastDay, joinedOn: from, workingDays, monthlyGross: gross, paysMonth, lines, earnings, deductions: earnings - left, net: left, kind: toRecover > 0 ? "recoverable" : "payable", toRecover,
      unverified: Boolean(pay.unverified), commit: { items: commitItems, advances, overtimeMinutes: paysMonth ? base.overtime?.minutes ?? 0 : 0 } };
  });
}

// What still has to be settled before the statement can be sent or approved, in words ([] when nothing)
export function statementProblems(exit, today = todayLocal()) {
  const { userId, lastDay } = exit, month = lastDay.slice(0, 7), [y, m] = split(month), out = [];
  if (month < statutoryFrom()) return [`${monthWords(month)} is before the new pay rules start`];
  if (exit.status !== "approved" && exit.status !== "completed") return ["the resignation isn't approved any more"];
  if (exit.withdrawal) out.push("they asked to withdraw the resignation");
  if (today < lastDay) out.push(`the last working day is ${lastDay}`);
  monthFor(userId, y, m);
  if (!runPays(userId, month)) withLeaving(userId, lastDay, () => {
    const row = payrollRunFor(userId, y, m), pay = payFor(userId, y, m);
    if (!row || !pay || !row.monthlyGross) { out.push("there is no salary on file"); return; }
    const open = pay.lop.shift ? pay.lop.shift.open.length : row.attendance.openAbsences.length;
    if (row.attendance.notYet) out.push(`${days(row.attendance.notYet)} of work ${row.attendance.notYet === 1 ? "isn't" : "aren't"} recorded yet`);
    if (row.attendance.noData) out.push(`${days(row.attendance.noData)} came before attendance records began`);
    if (open) out.push(`${open} ${open === 1 ? "absence" : "absences"} can still be corrected`);
  });
  if (allRequests().some((r) => r.userId === userId && r.status === "pending" && r.type !== "wfh" && r.from <= lastDay)) out.push("a leave request is waiting for a decision");
  if (allRegularizations().some((r) => r.userId === userId && r.status === "pending" && r.date.slice(0, 7) === month && r.date <= lastDay)) out.push("an attendance correction is waiting for a decision");
  if ((pendingSalaryProposal(userId)?.effectiveFrom ?? "9999") <= lastDay) out.push("a salary change is waiting for a decision");
  if (itemsWaitingOf(userId)) out.push("a one-time item is waiting for a decision");
  const ot = overtimeSettings();
  if (ot.enabled && ot.from && ot.from <= month && overtimeEligible(userId, month) && overtimeDays(userId, `${month}-01`, lastDay).some((d) => d.status === "pending")) out.push("overtime is waiting for a decision");
  if (openAdvancesOf(userId).some((a) => settlementOf(a).claimed > settlementOf(a).approved)) out.push("an expense claim against an advance is waiting for a decision");
  return out;
}

// ---------- reads ----------
// the exit a settlement is for: { plan, request, userId, lastDay, status, noticeDays, noticeServed } or null
function exitOf(planId) {
  const plan = exitPlanRecord(planId), r = plan ? getExitRequest(plan.requestId) : null;
  return plan && r ? { planId, requestId: plan.requestId, userId: plan.userId, lastDay: plan.baseDate, status: plan.status === "cancelled" ? "withdrawn" : r.status, withdrawal: r.withdrawal, noticeDays: r.noticeDays, noticeServed: plan.settlement?.noticeServed ?? 0, recorded: Boolean(plan.settlement) } : null;
}
const fixed = (s) => ["approved", "paid"].includes(s.status);
const route = (s) => hrRoute({ kind: "settlement", sentOn: localDay(s.history.filter((h) => ["sent", "approved-hr"].includes(h.what)).at(-1)?.at) });
const decided = (s, what) => s.history.filter((h) => h.what === what).at(-1)?.by ?? null;
// may this person take the step the settlement is at? (the refusal in words, or null)
function refusal(id, s) {
  const stage = s.status === "waiting-hr" ? mayManageExits : s.status === "waiting-finance" ? isPayFinance : null;
  if (!stage) return "It isn't waiting any more.";
  if (!stage(id)) return s.status === "waiting-hr" ? "HR decides this step." : "Finance decides this step.";
  if (id === s.userId) return OWN;
  if ([s.preparedBy, s.submittedBy].includes(id)) return "You built it, so someone else has to decide it.";
  if (s.status === "waiting-finance" && decided(s, "approved-hr") === id && others(s, id)) return "You approved it for HR, so someone else in Finance has to decide it.";
  return null;
}
const others = (s, id) => getAllUsers().some((u) => u.id !== id && isPayFinance(u.id) && ![s.userId, s.preparedBy, s.submittedBy].includes(u.id));
function view(viewerId, s) {
  const exit = exitOf(s.exitPlanId), manages = runs(viewerId, s.userId);
  const names = { name: nameOf(s.userId), statusWords: SETTLEMENT_STATUS[s.status] };
  if (!manages) return { id: s.id, userId: s.userId, month: s.month, lastDay: s.lastDay, status: s.status, ...names, own: true, statement: withoutCommit(s.statement), decidedAt: s.decidedAt, paidOn: paidOn(s), history: [] };
  const statement = fixed(s) || s.status === "rejected" ? s.statement : s.status === "draft" ? exit && statementOf(exit, s.waiver, s.noticeConfirmed ?? null) : s.statement;
  return { ...copy(s), ...names, own: false, statement: withoutCommit(statement), history: s.history.map((h) => ({ ...h, byName: nameOf(h.by) })), preparedByName: nameOf(s.preparedBy), waiver: s.waiver ? { ...s.waiver, byName: nameOf(s.waiver.by) } : null, paidOn: paidOn(s),
    problems: exit && ["draft", "waiting-hr", "waiting-finance"].includes(s.status) ? statementProblems(exit) : [], late: ["waiting-hr", "waiting-finance"].includes(s.status) && route(s).late, mayDecide: !refusal(viewerId, s),
    maySend: s.status === "draft", mayWaive: s.status === "draft" && mayManageExits(viewerId) && Boolean(statement?.lines.some((l) => l.key === "notice")),
    // RT3: HR confirms the proposed notice lines (never on their own settlement: settlementFor already keeps it from them)
    mayConfirmNotice: s.status === "draft" && mayManageExits(viewerId) && Boolean(statement?.lines.some((l) => l.proposed)),
    noticeConfirmed: s.noticeConfirmed ? { ...s.noticeConfirmed, byName: nameOf(s.noticeConfirmed.by) } : null };
}
const withoutCommit = (st) => { if (!st) return null; const { commit: _commit, ...rest } = copy(st); return rest; };
const paidOn = (s) => payBox("payroll-payments").runs[s.month]?.people?.[s.id]?.paidOn ?? null;
// HR and Finance (never their own), or the person once it is approved; null for anyone else
export function settlementFor(viewerId, id) {
  const s = byId(id);
  if (!s) return null;
  return runs(viewerId, s.userId) || (viewerId === s.userId && fixed(s)) ? view(viewerId, s) : null;
}
const manager = (id) => mayManageExits(id) || isPayFinance(id);
export const settlementsFor = (viewerId) => (manager(viewerId) ? payBox(KEY).list.filter((s) => s.userId !== viewerId).map((s) => view(viewerId, s)).reverse() : null);
const ofPlan = (planId) => payBox(KEY).list.filter((s) => s.exitPlanId === planId);
export const settlementOfPlan = (viewerId, planId) => { const s = ofPlan(planId).at(-1); return s ? settlementFor(viewerId, s.id) : null; };
// the person's own, after approval, for the Resignation card
export const settlementOfRequest = (userId, requestId) => { const s = payBox(KEY).list.filter((x) => x.userId === userId && exitPlanRecord(x.exitPlanId)?.requestId === requestId && fixed(x)).at(-1); return s ? settlementFor(userId, s.id) : null; };
// exits that are ready for a statement: approved, the settlement record saved, nothing built yet
export const settlementsDue = (viewerId) => (manager(viewerId) ? (load("exit-plans")?.list ?? []).filter((p) => p.userId !== viewerId && !buildProblem(viewerId, p.id)).map((p) => ({ planId: p.id, userId: p.userId, name: nameOf(p.userId), lastDay: p.baseDate })).reverse() : null);
export const settlementsWaitingFor = (viewerId) => payBox(KEY).list.filter((s) => ["waiting-hr", "waiting-finance"].includes(s.status) && !refusal(viewerId, s)).map((s) => ({ ...view(viewerId, s), requestedAt: s.history.filter((h) => ["sent", "approved-hr"].includes(h.what)).at(-1)?.at ?? s.preparedAt }));
export const settlementsDecidedBy = (viewerId) => (manager(viewerId) ? payBox(KEY).list.filter((s) => s.userId !== viewerId && s.history.some((h) => h.by === viewerId && ["approved-hr", "approved", "rejected"].includes(h.what))).map((s) => view(viewerId, s)).reverse() : []);
// counts and totals by state, for the report: no names
export function settlementCounts() {
  const out = {};
  for (const s of payBox(KEY).list) { const c = (out[s.status] ??= { count: 0, total: 0, toRecover: 0 }); c.count += 1; c.total += s.statement?.net ?? 0; c.toRecover += s.statement?.toRecover ?? 0; }
  return out;
}

// ---------- writes ----------
// null when a statement can be built for this exit plan
export function buildProblem(actorId, planId) {
  const exit = exitOf(planId);
  if (!manager(actorId)) return fail("Only HR or Finance can build a settlement.");
  if (!exit) return fail("That exit wasn't found.");
  if (exit.userId === actorId) return fail(OWN);
  if (!["approved", "completed"].includes(exit.status)) return fail("The resignation has to be approved first.");
  if (!exit.recorded) return fail("Save the final settlement record on the exit plan first.");
  if (ofPlan(planId).some((s) => LIVE.includes(s.status))) return fail("This exit has a settlement already.");
  return null;
}
export function buildSettlement(actorId, planId) {
  const problem = buildProblem(actorId, planId);
  if (problem) return problem;
  const exit = exitOf(planId), b = payBox(KEY), row = { id: `FS-${b.next}`, userId: exit.userId, exitPlanId: planId, month: exit.lastDay.slice(0, 7), lastDay: exit.lastDay, status: "draft", statement: null, waiver: null, preparedBy: actorId, preparedAt: iso(), submittedBy: null, sentAt: null, decidedBy: null, decidedAt: null, history: [] };
  if (!statementOf(exit, null)) return fail("There is no pay to work out for their last month.");
  note(row, actorId, "built");
  b.list.push(row);
  b.next += 1;
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: row.userId, kind: "settlement-built", detail: `${row.id}: ${row.month}` });
  return { ok: true, record: copy(row) };
}
// HR only, while it is a draft: the shortfall in notice isn't taken. An empty reason with on = false takes the waiver back.
export function waiveNotice(actorId, id, on, reasonText = "") {
  const b = payBox(KEY), s = byId(id, b), reason = clean(reasonText);
  if (!s || !mayManageExits(actorId)) return fail("Only HR can waive notice.");
  if (s.userId === actorId) return fail(OWN);
  if (s.status !== "draft") return fail("It has been sent, so it can't change.");
  if (on && badReason(reason)) return fail(badReason(reason), "reason");
  s.waiver = on ? { reason, by: actorId, at: iso() } : null;
  note(s, actorId, on ? "notice-waived" : "notice-charged", reason);
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: s.userId, kind: "settlement-notice-waived", detail: `${id}: ${on ? "waived" : "charged again"}` });
  return { ok: true, record: copy(s) };
}
// RT3: HR confirms the proposed notice lines of a draft as they stand (their total and days are kept with the confirmation: if either moves, the
// lines are proposed again). on = false takes the confirmation back.
export function confirmNotice(actorId, id, on = true) {
  const b = payBox(KEY), s = byId(id, b);
  if (!s || !mayManageExits(actorId)) return fail("Only HR can confirm the notice.");
  if (s.userId === actorId) return fail(OWN);
  if (s.status !== "draft") return fail("It has been sent, so it can't change.");
  const exit = exitOf(s.exitPlanId), st = exit && statementOf(exit, s.waiver, null);
  const lines = (st?.lines ?? []).filter((l) => l.source === "notice" && (l.amount > 0 || l.unpaid));
  if (on && !lines.length) return fail("There is no notice line to confirm.");
  const amount = lines.reduce((sum, l) => sum + l.amount + (l.unpaid ?? 0), 0), shortDays = Math.max(0, (exit?.noticeDays ?? 0) - (exit?.noticeServed ?? 0));
  const act = on ? noticeActions().filter((a) => a.requestId === exit.requestId).at(-1) ?? null : null, waived = act?.kind === "waiver" ? Math.min(act.days, shortDays) : 0;
  s.noticeConfirmed = on ? { by: actorId, at: iso(), amount, days: shortDays - waived } : null;
  note(s, actorId, on ? "notice-confirmed" : "notice-unconfirmed");
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: s.userId, kind: "settlement-notice-waived", detail: `${id}: ${on ? `notice line confirmed, ${shortDays - waived} days` : "notice confirmation taken back"}` });
  return { ok: true, record: copy(s) };
}
const blocked = (exit) => { const p = exit ? statementProblems(exit) : ["the exit plan is gone"]; return p.length ? fail(`It isn't ready: ${p.join("; ")}.`) : null; };
export function sendSettlement(actorId, id) {
  const b = payBox(KEY), s = byId(id, b);
  if (!s || !runs(actorId, s.userId)) return fail(s?.userId === actorId ? OWN : "Only HR or Finance can send a settlement.");
  if (s.status !== "draft") return fail("It has been sent already.");
  const exit = exitOf(s.exitPlanId), stop = blocked(exit);
  if (stop) return stop;
  const statement = statementOf(exit, s.waiver, s.noticeConfirmed ?? null), not = [s.userId, s.preparedBy, actorId], free = (holds) => getAllUsers().some((u) => holds(u.id) && !not.includes(u.id));
  if (!statement) return fail("There is no pay to work out for their last month.");
  if (statement.lines.some((l) => l.proposed)) return fail("The notice line is only proposed: HR confirms it or waives it first.");
  if (!free(mayManageExits)) return fail("Nobody else in HR could approve it.");
  if (!free(isPayFinance)) return fail("Nobody else in Finance could approve it.");
  Object.assign(s, { status: "waiting-hr", statement, month: statement.month, lastDay: statement.lastDay, submittedBy: actorId, sentAt: iso() });
  note(s, actorId, "sent");
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: s.userId, kind: "settlement-sent", detail: `${id}: ${s.month}, net ${statement.net}` });
  return { ok: true, record: copy(s) };
}
// decision "approve" | "reject" (a rejection says why)
export function decideSettlement(id, actorId, decision, noteText = "") {
  const b = payBox(KEY), s = byId(id, b), text = clean(noteText);
  if (!s) return fail("That settlement wasn't found.");
  const no = refusal(actorId, s);
  if (no) return fail(no);
  if (!["approve", "reject"].includes(decision)) return fail("Approve or reject it.");
  if (decision === "reject") {
    if (badReason(text)) return fail(badReason(text), "note");
    Object.assign(s, { status: "rejected", decidedBy: actorId, decidedAt: iso() });
    note(s, actorId, "rejected", text);
    if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
    logEvent({ actorId, userId: s.userId, kind: "settlement-rejected", detail: `${id}: ${s.month}` });
    return { ok: true, record: copy(s) };
  }
  const exit = exitOf(s.exitPlanId), stop = blocked(exit);
  if (stop) return stop;
  if (JSON.stringify(statementOf(exit, s.waiver, s.noticeConfirmed ?? null)) !== JSON.stringify(s.statement)) return fail(MOVED);
  const last = s.status === "waiting-finance", single = last && decided(s, "approved-hr") === actorId;
  Object.assign(s, last ? { status: "approved", decidedBy: actorId, decidedAt: iso() } : { status: "waiting-finance" });
  note(s, actorId, last ? "approved" : "approved-hr", text);
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: s.userId, kind: last ? "settlement-approved" : "settlement-approved-hr", detail: `${id}: ${s.month}, net ${s.statement.net}${s.statement.toRecover ? `, to recover ${s.statement.toRecover}` : ""}${single ? ", single-holder" : ""}` });
  if (last) {
    const c = s.statement.commit;
    const kept = recordSettlementRecoveries(actorId, s.month, id, c.advances.map((a) => ({ ...a, userId: s.userId }))) && markItemsPaid(actorId, s.month, c.items, id)
      && (!c.overtimeMinutes || markOvertimePaid(actorId, s.month, [{ userId: s.userId, minutes: c.overtimeMinutes }]));
    if (!kept) return fail("The settlement is approved, but what it paid back or paid once couldn't be recorded. Browser storage may be full or disabled.");
  }
  return { ok: true, record: copy(s) };
}