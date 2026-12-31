// RD2-A: what the role homes (ui/RoleHome.jsx) read, in one place. Reads only: every number comes from the stores' own functions, which
// decide who sees what (a reader that needs a permission returns null or [] without it, and the widget is then left out). Nothing here
// writes, and nothing is new data: a widget whose source does not exist is not drawn (docs/redesign-inventory.md lists the omissions).
import { leaveBalances } from "../../../assets/js/data/leave-balance.js";
import { getAllHolidays } from "../../../assets/js/data/holidays.js";
import { typeLabel } from "../../../assets/js/ui/leave-view.js";
import { openMyRequests } from "./myRequests.js";
import { oneOnOnesOf, oneOnOnesDue } from "../../../assets/js/data/one-on-ones.js";
import { cycleFor, openCycles, phaseOn, PHASES, mayManagePerformance } from "../../../assets/js/data/perf-cycles.js";
import { onboardingPlans, joiningThisWeek, mayManageOnboarding } from "../../../assets/js/data/onboarding.js";
import { exitRequests, exitPlans, mayManageExits } from "../../../assets/js/data/exits.js";
import { listAssets, assetsNotReturned } from "../../../assets/js/data/asset-register.js";
import { lowStock } from "../../../assets/js/data/stock-ledger.js";
import { allExpenses, pendingFor, payableFor, expenseTotals } from "../../../assets/js/data/expenses-store.js";
import { can } from "../../../assets/js/core/rbac.js";
import { currentApproverName } from "../../../assets/js/data/leave-store.js";
import { waitingOn as assetWaitingOn } from "../../../assets/js/data/asset-requests-store.js";
import { getUser } from "../../../assets/js/data/store.js";
import { peopleNow } from "./rhythmData.js";

const OPTIONAL = "optional";
export const REQUEST_WORDS = { leave: "Leave", attendance: "Attendance fix", expense: "Expense claim", asset: "Asset request", it: "IT request" };

// Leave balances: the types with an allowance (unpaid and the like have none), in the policy's order: [{ type, label, left, allowance, per }]
export function myBalances(userId, today) {
  const { types } = leaveBalances(userId, today);
  return Object.entries(types ?? {}).filter(([, t]) => t && t.allowance !== null && t.allowance !== undefined && t.left !== null)
    .map(([type, t]) => ({ type, label: typeLabel(type), left: t.left, allowance: t.allowance, pending: t.pending ?? 0, per: t.per }));
}

// The next holidays from today (the company's calendar): [{ date, name, optional }], at most `n`
export function nextHolidays(today, n = 3) {
  return getAllHolidays().filter((h) => h.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, n)
    .map((h) => ({ date: h.date, name: h.name, optional: h.kind === OPTIONAL }));
}

// My requests still waiting (the Pending tab of My requests: data/myRequests.js), newest first
// (POLISH-2 H2: with who it waits for, as the page's own second My requests card said)
const waitsFor = (x) => (["leave", "attendance"].includes(x.kind) ? currentApproverName(x.r) : x.kind === "asset" ? assetWaitingOn(x.r).map((id) => getUser(id)?.name ?? id).join(", ") : "") || "";
export function myPending(userId, n = 4) {
  const all = openMyRequests(userId);
  return { total: all.length, rows: all.slice(0, n).map((x) => ({ key: `${x.kind}-${x.id}`, kind: x.kind, words: REQUEST_WORDS[x.kind] ?? x.kind, sent: x.sent ?? null, waits: waitsFor(x),
    detail: x.kind === "leave" ? typeLabel(x.r?.type) : x.kind === "it" ? x.r?.title ?? "" : x.kind === "expense" ? x.r?.description ?? "" : "" })) };
}

// A manager's 1:1s: the planned ones from today (soonest first) and the reports whose 1:1 is overdue by its cadence
export function managerOneOnOnes(userId, today) {
  const planned = oneOnOnesOf(userId, today).filter((x) => x.iLead && x.status === "planned" && x.on >= today).sort((a, b) => a.on.localeCompare(b.on));
  return { planned: planned.slice(0, 3).map((x) => ({ id: x.id, withName: x.withName, on: x.on })), plannedCount: planned.length, due: oneOnOnesDue(userId, today) };
}

// The review cycle a person works in today, as steps (PHASES): done before today's phase, current, to do; null when there is none.
// HR (performance:manage) also gets the number of open cycles.
export function reviewCycle(userId, today) {
  const c = cycleFor(userId, today);
  const manage = mayManagePerformance(userId);
  const open = manage ? openCycles().length : null;
  if (!c) return open ? { cycle: null, open } : null;
  const now = phaseOn(c, today);
  const order = PHASES.map(([k]) => k);
  const at = now ? order.indexOf(now) : today > c.end ? order.length : -1;
  return { cycle: { id: c.id, name: c.name, status: c.status, end: c.end }, phase: now, open,
    steps: PHASES.map(([k, name], i) => ({ name, state: i < at ? "done" : i === at ? "current" : "todo" })) };
}

// HR: who joins and leaves this month, onboarding and offboarding in progress (each only with its permission: null without)
export function peopleMoves(userId, today) {
  const month = today.slice(0, 7);
  const exits = mayManageExits(userId) ? exitRequests(userId) ?? [] : null;
  const plans = mayManageOnboarding(userId) ? onboardingPlans(userId) ?? [] : null;
  const outPlans = mayManageExits(userId) ? exitPlans(userId) ?? [] : null;
  return {
    joined: peopleNow(today).joinedThisMonth,
    leaving: exits ? exits.filter((r) => r.status === "approved" && String(r.lastDay ?? "").startsWith(month)).length : null,
    resignations: exits ? exits.filter((r) => r.status === "waiting-manager" || r.status === "waiting-hr").length : null,
    onboarding: plans ? plans.filter((p) => p.status === "open").length : null,
    joiningWeek: plans ? joiningThisWeek(userId, today).length : null,
    offboarding: outPlans ? outPlans.filter((p) => p.status === "open" || p.status === "scheduled").length : null,
  };
}

// IT: the register by state (in store, assigned), assets still held by people who have left ("due back": no due-back date is stored),
// stock at or under its reorder level. null without assets:view-all.
export function assetCounts(userId) {
  if (!can("assets:view-all")) return null;
  const all = listAssets(userId);
  return { inStore: all.filter((a) => a.status === "in-store").length, assigned: all.filter((a) => a.status === "assigned").length,
    dueBack: assetsNotReturned(userId).length, low: (lowStock(userId) ?? []).length };
}

// Finance: claims to decide, approved claims to pay, and what is outstanding (sent, not decided yet) across the company
export function claimMoney(userId, roleKey) {
  const toDecide = pendingFor(userId, roleKey) ?? [];
  const toPay = can("expenses:pay") ? payableFor(userId) : null;
  const t = can("expenses:view") ? expenseTotals(allExpenses()).byStatus : null;
  return { toDecide: toDecide.length, toPay: toPay ? { count: toPay.length, amount: toPay.reduce((s, c) => s + (Number(c.amount) || 0), 0) } : null,
    outstanding: t ? { count: t.pending?.count ?? 0, amount: t.pending?.amount ?? 0 } : null };
}
