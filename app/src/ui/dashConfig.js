// SD1: what each role's dashboard offers, in one place: the "Do next" tiles (that role's main pages, one click each, each shown only when the
// person may open it, some with a count) and the attention list (what is waiting on the person, in words, each with its page). The
// dashboards draw them with ui/DashFrame.jsx; the numbers and charts stay each page's own.
//   kinds  admin, hr, fin, emp (the employee dashboard: everyone's landing who isn't Admin, HR or Finance; it adds the manager's tiles when
//          people report to the person, and the IT desk's when they hold it:requests-handle)
// Counts read the stores (they decide who sees what); a tile with nothing to count shows no number.
// SD2: every item carries its domain (the colour it is drawn in: attendance, leave, tasks, money, approvals, alert, IT), and
// dashPlan() puts the hero, the attention list, the cards' links and the tiles together with ONE ACTION, ONE PLACE: a destination
// appears once on a dashboard. The hero's Mark attendance comes first, then what waits (Needs you), then the cards' own links, and a
// tile whose page is already offered above is left out. planDuplicates() is the check (tests/live/react/sd2.mjs C).
import { openable } from "../shell/appNav.js";
import { can } from "../../../assets/js/core/rbac.js";
import { waitingCount } from "../data/waiting.js";
import { taskSummary } from "../../../assets/js/data/tasks-store.js";
import { itSummary, itNoticesFor, exitsWithoutOffboarding } from "../../../assets/js/data/it-desk.js";
import { expiringRenewals } from "../../../assets/js/data/licences.js";
import { openRequests } from "../../../assets/js/data/own-requests.js";
import { pendingFor as leavePending } from "../../../assets/js/data/leave-store.js";
import { payableFor } from "../../../assets/js/data/expenses-store.js";
import { announcementNoticesFor } from "../../../assets/js/data/announcements.js";
import { isManager } from "../../../assets/js/data/reporting.js";
import { MY_TODO, TEAM_TASKS, IT_DASHBOARD, IT_REQUESTS, IT_NEW, IT_MINE, IT_LICENCES, IT_OFFBOARDING, ANNOUNCEMENTS, EXPORT_DATA, IMPORT_EMPLOYEES, HELP, ATT_REQUESTS, ROSTER, BULK_ATTENDANCE } from "../routes.js";
import { dayFixesVisibleTo } from "../../../assets/js/data/attendance-requests.js";   // AT1
import { shiftRequestsVisibleTo, OPEN as SHIFT_OPEN } from "../../../assets/js/data/shift-requests.js";

const INBOX = "requests/approvals-inbox.html";
export const MARK = "attendance/mark-attendance.html";
export const TEAM_ATTENDANCE = "attendance/team-attendance.html";
// The tile catalogue: label, page, icon (assets/js/ui/icons.js names), domain and, where one helps, what it counts.
const TILES = {
  applyLeave: { label: "Apply for leave", href: "leave/apply-leave.html", icon: "calendar", dom: "leave" },
  todo: { label: "My to-do", href: MY_TODO, icon: "tick", dom: "tasks", count: (c) => c.tasks?.open },
  myRequests: { label: "My requests", href: "requests/my-requests.html", icon: "chat", dom: "approvals", count: (c) => c.myPending },
  claim: { label: "Claim an expense", href: "requests/claim-expense.html", icon: "cash", dom: "money" },
  payslips: { label: "My payslips", href: "payroll/payslips.html", icon: "wallet", dom: "money" },
  myAttendance: { label: "My attendance", href: "attendance/my-attendance.html", icon: "calendar", dom: "attendance" },
  raiseIt: { label: "Ask IT for help", href: IT_NEW, icon: "laptop", dom: "it" },
  myIt: { label: "My IT requests", href: IT_MINE, icon: "laptop", dom: "it", count: (c) => c.itUpdates },
  approvals: { label: "Approvals", href: INBOX, icon: "check", dom: "approvals", count: (c) => c.waiting },
  teamAttendance: { label: "Team attendance", href: TEAM_ATTENDANCE, icon: "users", dom: "attendance" },
  teamLeave: { label: "Team leave", href: "leave/team-leave.html", icon: "calendar", dom: "leave" },
  teamTasks: { label: "Team tasks", href: TEAM_TASKS, icon: "list", dom: "tasks", count: (c) => c.tasks?.team?.overdue },
  leaveApprovals: { label: "Leave approvals", href: "leave/leave-approvals.html", icon: "calendar", dom: "leave", count: (c) => c.leaveToDecide },
  users: { label: "Employees", href: "users/users-list.html", icon: "users", dom: "neutral" },
  shifts: { label: "Shifts", href: "attendance/shifts.html", icon: "sun", dom: "attendance" },
  importPeople: { label: "Import employees", href: IMPORT_EMPLOYEES, icon: "doc", dom: "neutral" },
  announcements: { label: "Announcements", href: ANNOUNCEMENTS, icon: "megaphone", dom: "neutral", count: (c) => c.newPosts },
  exportData: { label: "Export data", href: EXPORT_DATA, icon: "doc", dom: "neutral" },
  payrollRun: { label: "Payroll run", href: "payroll/payroll-run.html", icon: "wallet", dom: "money" },
  expenses: { label: "Expenses", href: "finance/expenses.html", icon: "cash", dom: "money", count: (c) => c.toPay },
  salary: { label: "Salary structure", href: "payroll/salary-structure.html", icon: "bars", dom: "money" },
  tax: { label: "Tax and deductions", href: "finance/tax-deductions.html", icon: "percent", dom: "money" },
  roles: { label: "Roles and access", href: "access/roles-list.html", icon: "lock", dom: "neutral" },
  settings: { label: "Settings", href: "system/settings.html", icon: "gear", dom: "neutral" },
  inventory: { label: "Inventory", href: "inventory/items.html", icon: "box", dom: "it" },
  itDesk: { label: "IT desk", href: IT_DASHBOARD, icon: "laptop", dom: "it", count: (c) => c.it?.awaiting },
  itRequests: { label: "Open IT requests", href: `${IT_REQUESTS}?view=open`, page: IT_REQUESTS, icon: "list", dom: "it", count: (c) => c.it?.open },
  itQueue: { label: "My queue", href: `${IT_REQUESTS}?view=mine`, page: IT_REQUESTS, icon: "tick", dom: "it", count: (c) => c.it?.mine },
  licences: { label: "Licences", href: IT_LICENCES, icon: "tag", dom: "it", count: (c) => c.expiring },
  offboarding: { label: "Offboarding", href: IT_OFFBOARDING, icon: "swap", dom: "it", count: (c) => c.exits },
  help: { label: "Help", href: HELP, icon: "chat", dom: "neutral" },
  // AT1: attendance requests (the count: your own fixes and shift requests still open), the roster, bulk attendance
  attRequests: { label: "Attendance requests", href: ATT_REQUESTS, icon: "clock", dom: "attendance", count: (c) => c.myAttOpen },
  roster: { label: "Roster", href: ROSTER, icon: "calendar", dom: "attendance" },
  bulkAttendance: { label: "Bulk attendance", href: BULK_ATTENDANCE, icon: "users", dom: "attendance" },
};
// SD2: Mark attendance is the hero's (never a tile); announcements are the card's (its "View all")
const LISTS = {
  admin: ["approvals", "users", "roles", "itDesk", "payrollRun", "inventory", "settings", "roster"],   // AT1: roster
  hr: ["approvals", "leaveApprovals", "users", "teamAttendance", "roster", "bulkAttendance", "shifts", "importPeople", "exportData"],   // AT1: roster, bulk attendance
  fin: ["approvals", "payrollRun", "expenses", "salary", "tax", "exportData"],
  emp: ["applyLeave", "todo", "myRequests", "claim", "payslips", "myAttendance", "attRequests", "raiseIt"],   // AT1: attendance requests
  manager: ["approvals", "teamAttendance", "teamLeave", "teamTasks", "roster"],   // AT1: roster
  itdesk: ["itRequests", "itQueue", "licences", "offboarding"],
};

// The numbers the tiles and the attention list read, once per draw.
export function dashCounts(userId, roleKey, now = Date.now()) {
  const it = itSummary(userId, now);
  return {
    waiting: waitingCount(userId, roleKey),
    tasks: taskSummary(userId, now),
    it,
    itUpdates: itNoticesFor(userId, { unreadOnly: true }).length,
    expiring: expiringRenewals(userId, 30, now).length,
    exits: it ? exitsWithoutOffboarding(userId).length : 0,
    myPending: openRequests(userId).length,
    leaveToDecide: can("leave:approve") ? leavePending(userId, roleKey).length : 0,
    toPay: can("expenses:pay") ? payableFor(userId).length : 0,
    newPosts: announcementNoticesFor(userId, { unreadOnly: true }, now).length,
    manager: isManager(userId),
    // AT1: your own day fixes and shift requests still open
    myAttOpen: dayFixesVisibleTo(userId).filter((r) => r.userId === userId && r.status === "pending").length + shiftRequestsVisibleTo(userId).filter((r) => r.userId === userId && SHIFT_OPEN.includes(r.status)).length,
  };
}

const tile = (key, c) => {
  const t = TILES[key];
  const n = t.count ? t.count(c) : null;
  return { key, label: t.label, href: t.href, icon: t.icon, dom: t.dom, count: Number.isFinite(n) && n > 0 ? n : null };
};
// The kind's tiles the person may open, in order, each once (at most 8), before the one-place rule.
export function dashTiles(kind, c, limit = 8) {
  let keys = [...LISTS[kind]];
  if (kind === "emp" && c.manager) keys = [...LISTS.manager, ...keys];
  if (kind === "emp" && can("it:requests-handle")) keys = [...LISTS.itdesk, ...keys];
  const seen = new Set();
  return keys.filter((k) => !seen.has(k) && seen.add(k) && openable(TILES[k].page ?? TILES[k].href.split("?")[0])).slice(0, limit).map((k) => tile(k, c));
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// What waits on the person, most pressing first: { id, text, href, tone, dom, count }. SD2: one line per destination (the tasks due
// today join the overdue ones; new announcements are the card's).
export function attentionItems(kind, c) {
  const out = [];
  const add = (id, cond, text, href, tone, dom, count) => { if (cond && openable(href.split("?")[0])) out.push({ id, text, href, tone, dom, count }); };
  add("approvals", c.waiting > 0, `${plural(c.waiting, "approval is", "approvals are")} waiting for you`, INBOX, "warning", "approvals", c.waiting);
  const od = c.tasks?.overdue ?? 0, td = c.tasks?.dueToday ?? 0;
  add(od > 0 ? "tasks-overdue" : "tasks-today", od > 0 || td > 0,
    od > 0 ? `${plural(od, "of your tasks is", "of your tasks are")} overdue${td > 0 ? `, ${td} due today` : ""}` : `${plural(td, "task is", "tasks are")} due today`,
    MY_TODO, od > 0 ? "danger" : "info", od > 0 ? "alert" : "tasks", od + td);
  add("team-overdue", c.tasks?.team?.overdue > 0, `${plural(c.tasks?.team?.overdue, "task in your team is", "tasks in your team are")} overdue`, TEAM_TASKS, "warning", "tasks", c.tasks?.team?.overdue);
  if (c.it && (kind === "it" || kind === "admin" || can("it:requests-handle"))) {
    add("it-awaiting", can("it:approve") && c.it.awaiting > 0, `${plural(c.it.awaiting, "IT request waits", "IT requests wait")} for your approval`, `${IT_REQUESTS}?view=awaiting`, "warning", "it", c.it.awaiting);
    add("it-overdue", c.it.overdue > 0, `${plural(c.it.overdue, "IT request is", "IT requests are")} overdue`, `${IT_REQUESTS}?view=overdue`, "danger", "alert", c.it.overdue);
    add("it-unassigned", can("it:requests-handle") && c.it.unassigned > 0, `${plural(c.it.unassigned, "IT request has", "IT requests have")} nobody on it yet`, `${IT_REQUESTS}?view=unassigned`, "info", "it", c.it.unassigned);
    add("exits", c.exits > 0, `${plural(c.exits, "person has", "people have")} left with no offboarding on record`, IT_OFFBOARDING, "warning", "it", c.exits);
  }
  add("licences", c.expiring > 0 && (kind === "it" || kind === "fin" || kind === "admin" || can("it:licences-manage")), `${plural(c.expiring, "licence renews", "licences renew")} in the next 30 days`, IT_LICENCES, "info", "it", c.expiring);
  add("it-updates", c.itUpdates > 0, `${plural(c.itUpdates, "update", "updates")} on your IT requests`, IT_MINE, "info", "it", c.itUpdates);
  add("my-pending", c.myPending > 0, `${plural(c.myPending, "of your requests waits", "of your requests wait")} for a decision`, "requests/my-requests.html", "info", "approvals", c.myPending);
  return out;
}

// SD2: the whole dashboard's places, ONE ACTION, ONE PLACE. hero: the destinations the hero offers (Mark attendance, the page's own
// buttons); cards: the cards' links (announcements' View all, the team card's). Attention items come next, then the tiles not
// already offered; a tile's page that is offered above isn't repeated.
export function dashPlan(kind, c, { hero = [], cards = [] } = {}) {
  const taken = new Set([...hero, ...cards]);
  const items = attentionItems(kind, c).filter((a) => !taken.has(a.href) && taken.add(a.href));
  const tiles = dashTiles(kind, c, Infinity).filter((t) => !taken.has(t.href) && taken.add(t.href)).slice(0, 8);   // a page offered above frees its tile's place
  return { hero: [...hero], cards: [...cards], items, tiles };
}
// Every destination that appears more than once on a plan (none, by the rule above): [href]
export function planDuplicates(plan) {
  const all = [...plan.hero, ...plan.cards, ...plan.items.map((a) => a.href), ...plan.tiles.map((t) => t.href)];
  return all.filter((h, i) => all.indexOf(h) !== i);
}
// The domain each attention / activity tone falls back to
export const TONE_DOM = { danger: "alert", warning: "leave", info: "approvals", success: "money", neutral: "neutral" };