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
// QF1: My to-do is ALWAYS in Do next, on every role's dashboard (count: open tasks; the overdue ones in red), and never steps aside: it
// is outside the 8-tile limit (no other tile is pushed out) and its page is taken before Needs you. The overdue and due-today rows in
// Needs you each open THAT task (My to-do with ?task=<id>, a different destination than the list), at most TASK_ROWS of them.
// RT4a: at most TILE_MAX (6) tiles a dashboard, My to-do counted among them (it still never steps aside: it is placed first); a tile may
// carry a live state in words instead of a number (Payroll run: this month's run, draft / prepared / approved).
import { openable } from "../shell/appNav.js";
import { can } from "../../../assets/js/core/rbac.js";
import { waitingCount } from "../data/waiting.js";
import { taskSummary, personalTasks, workTasksFor } from "../../../assets/js/data/tasks-store.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";   // QF1
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { itSummary, itNoticesFor, exitsWithoutOffboarding } from "../../../assets/js/data/it-desk.js";
import { expiringRenewals } from "../../../assets/js/data/licences.js";
import { openMyRequests } from "../data/myRequests.js";   // QA-FIX 36
import { pendingFor as leavePending } from "../../../assets/js/data/leave-store.js";
import { payableFor } from "../../../assets/js/data/expenses-store.js";
import { announcementNoticesFor } from "../../../assets/js/data/announcements.js";
import { isManager } from "../../../assets/js/data/reporting.js";
import { MY_TODO, TEAM_TASKS, IT_DASHBOARD, IT_REQUESTS, IT_NEW, IT_MINE, IT_LICENCES, IT_OFFBOARDING, ANNOUNCEMENTS, EXPORT_DATA, IMPORT_EMPLOYEES, HELP, ATT_REQUESTS, ROSTER, BULK_ATTENDANCE } from "../routes.js";
import { dayFixesVisibleTo } from "../../../assets/js/data/attendance-requests.js";   // AT1
import { shiftRequestsVisibleTo, OPEN as SHIFT_OPEN } from "../../../assets/js/data/shift-requests.js";
import { runMonth, storedRun } from "../../../assets/js/data/payroll-store.js";   // RT4a: the Payroll run tile's state

const INBOX = "requests/approvals-inbox.html";
export const TEAM_ATTENDANCE = "attendance/team-attendance.html";
// The tile catalogue: label, page, icon (assets/js/ui/icons.js names), domain and, where one helps, what it counts.
const TILES = {
  applyLeave: { label: "Apply for leave", href: "leave/apply-leave.html", icon: "calendar", dom: "leave" },
  todo: { label: "My to-do", href: MY_TODO, icon: "tick", dom: "tasks", count: (c) => c.tasks?.open, late: (c) => c.tasks?.overdue, always: true },   // QF1
  myRequests: { label: "My requests", href: "requests/my-requests.html", icon: "chat", dom: "approvals", count: (c) => c.myPending },
  claim: { label: "Claim an expense", href: "requests/claim-expense.html", icon: "cash", dom: "money" },
  payslips: { label: "My payslips", href: "payroll/payslips.html", icon: "wallet", dom: "money" },
  myAttendance: { label: "My attendance", href: "attendance/my-attendance.html", icon: "calendar", dom: "attendance" },
  raiseIt: { label: "Ask IT for help", href: IT_NEW, icon: "laptop", dom: "desk" },   // RT2 review: desk, the IT & Assets colour (cyan sat by attendance)
  myIt: { label: "My IT requests", href: IT_MINE, icon: "laptop", dom: "desk", count: (c) => c.itUpdates },
  approvals: { label: "Approvals", href: INBOX, icon: "check", dom: "accent", count: (c) => c.waiting },
  teamAttendance: { label: "Team attendance", href: TEAM_ATTENDANCE, icon: "users", dom: "attendance" },
  teamLeave: { label: "Team leave", href: "leave/team-leave.html", icon: "calendar", dom: "leave" },
  teamTasks: { label: "Team tasks", href: TEAM_TASKS, icon: "list", dom: "tasks", count: (c) => c.tasks?.team?.overdue },
  leaveApprovals: { label: "Leave approvals", href: "leave/leave-approvals.html", icon: "calendar", dom: "leave", count: (c) => c.leaveToDecide },
  users: { label: "Employees", href: "users/users-list.html", icon: "users", dom: "people" },
  shifts: { label: "Shifts", href: "attendance/shifts.html", icon: "sun", dom: "roster" },
  importPeople: { label: "Import employees", href: IMPORT_EMPLOYEES, icon: "doc", dom: "people" },
  announcements: { label: "Announcements", href: ANNOUNCEMENTS, icon: "megaphone", dom: "neutral", count: (c) => c.newPosts },
  exportData: { label: "Export data", href: EXPORT_DATA, icon: "doc", dom: "system" },
  payrollRun: { label: "Payroll run", href: "payroll/payroll-run.html", icon: "wallet", dom: "money", status: (c) => c.payroll },   // RT4a
  expenses: { label: "Expenses", href: "finance/expenses.html", icon: "cash", dom: "money", count: (c) => c.toPay },
  salary: { label: "Salary structure", href: "payroll/salary-structure.html", icon: "bars", dom: "growth" },
  tax: { label: "Tax and deductions", href: "finance/tax-deductions.html", icon: "percent", dom: "system" },
  roles: { label: "Roles and access", href: "access/roles-list.html", icon: "lock", dom: "access" },
  settings: { label: "Settings", href: "system/settings.html", icon: "gear", dom: "system" },
  inventory: { label: "Inventory", href: "inventory/items.html", icon: "box", dom: "stock" },
  itDesk: { label: "IT desk", href: IT_DASHBOARD, icon: "laptop", dom: "desk", count: (c) => c.it?.awaiting },
  itRequests: { label: "Open IT requests", href: `${IT_REQUESTS}?view=open`, page: IT_REQUESTS, icon: "list", dom: "it", count: (c) => c.it?.open },
  itQueue: { label: "My queue", href: `${IT_REQUESTS}?view=mine`, page: IT_REQUESTS, icon: "tick", dom: "it", count: (c) => c.it?.mine },
  licences: { label: "Licences", href: IT_LICENCES, icon: "tag", dom: "it", count: (c) => c.expiring },
  offboarding: { label: "Offboarding", href: IT_OFFBOARDING, icon: "swap", dom: "it", count: (c) => c.exits },
  help: { label: "Help", href: HELP, icon: "chat", dom: "neutral" },
  // AT1: attendance requests (the count: your own fixes and shift requests still open), the roster, bulk attendance
  attRequests: { label: "Attendance requests", href: ATT_REQUESTS, icon: "clock", dom: "attendance", count: (c) => c.myAttOpen },
  roster: { label: "Roster", href: ROSTER, icon: "calendar", dom: "roster" },
  bulkAttendance: { label: "Bulk attendance", href: BULK_ATTENDANCE, icon: "users", dom: "attendance" },
};
// SD2: Mark attendance is the hero's (never a tile); announcements are the card's (its "View all")
const LISTS = {
  admin: ["approvals", "todo", "users", "roles", "itDesk", "payrollRun", "inventory", "settings", "roster"],   // AT1: roster; QF1: todo
  hr: ["approvals", "todo", "leaveApprovals", "users", "teamAttendance", "roster", "bulkAttendance", "shifts", "importPeople", "exportData"],   // AT1: roster, bulk attendance; QF1: todo
  fin: ["approvals", "todo", "payrollRun", "expenses", "salary", "tax", "exportData"],   // QF1: todo
  emp: ["applyLeave", "todo", "myRequests", "claim", "payslips", "myAttendance", "attRequests", "raiseIt"],   // AT1: attendance requests
  manager: ["approvals", "teamAttendance", "teamLeave", "teamTasks", "roster"],   // AT1: roster
  itdesk: ["itRequests", "itQueue", "licences", "offboarding"],
};

// RT2: the sidebar's default Pinned pages: the role's Do next pages in order (no counts needed), the caller keeps the ones in the sidebar
export function defaultPins(roleKey, manager = false) {
  const kind = LISTS[roleKey] ? roleKey : "emp";
  const keys = [...(kind === "emp" && manager ? LISTS.manager : []), ...LISTS[kind]];
  return keys.map((k) => TILES[k].page ?? TILES[k].href.split("?")[0]);
}

// The numbers the tiles and the attention list read, once per draw.
export function dashCounts(userId, roleKey, now = Date.now()) {
  const it = itSummary(userId, now);
  return {
    waiting: waitingCount(userId, roleKey),
    tasks: taskSummary(userId, now),
    taskRows: dueTasks(userId, now),   // QF1
    it,
    itUpdates: itNoticesFor(userId, { unreadOnly: true }).length,
    expiring: expiringRenewals(userId, 30, now).length,
    exits: it ? exitsWithoutOffboarding(userId).length : 0,
    myPending: openMyRequests(userId).length,   // QA-FIX 36: the Pending tab of My requests, as the Open requests card counts
    leaveToDecide: can("leave:approve") ? leavePending(userId, roleKey).length : 0,
    toPay: can("expenses:pay") ? payableFor(userId).length : 0,
    newPosts: announcementNoticesFor(userId, { unreadOnly: true }, now).length,
    manager: isManager(userId),
    // AT1: your own day fixes and shift requests still open
    payroll: payrollState(now),   // RT4a
    myAttOpen: dayFixesVisibleTo(userId).filter((r) => r.userId === userId && r.status === "pending").length + shiftRequestsVisibleTo(userId).filter((r) => r.userId === userId && SHIFT_OPEN.includes(r.status)).length,
  };
}

// RT4a: this month's payroll run in a word (the run page opens on this month): "draft" until it is prepared, then "prepared", "approved"
function payrollState(now) {
  try { const m = runMonth(officeNow(now).date); if (!m) return null; return storedRun(m.year, m.month)?.status ?? "draft"; } catch { return null; }
}
export const TILE_MAX = 6;   // RT4a

// QF1: the person's own open tasks that are overdue (oldest first) or due today, for the Needs you rows: [{ id, title, dueDate, overdue }]
export const TASK_ROWS = 3;
function dueTasks(userId, now) {
  const today = officeNow(now).date;
  let mine = [];
  try { mine = [...personalTasks(userId, {}, now), ...workTasksFor(userId, { scope: "mine" }, now)]; } catch { mine = []; }
  const seen = new Set();
  return mine.filter((t) => t.status !== "done" && t.status !== "cancelled" && t.dueDate && t.dueDate <= today && !seen.has(t.id) && seen.add(t.id))
    .map((t) => ({ id: t.id, title: t.title, dueDate: t.dueDate, overdue: t.dueDate < today }))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title));
}
const num = (n) => (Number.isFinite(n) && n > 0 ? n : null);
const tile = (key, c) => {
  const t = TILES[key];
  return { key, label: t.label, href: t.href, icon: t.icon, dom: t.dom, count: num(t.count ? t.count(c) : null), late: num(t.late ? t.late(c) : null), always: Boolean(t.always),
    status: t.status ? t.status(c) ?? null : null };   // RT4a
};
// The kind's tiles the person may open, in order, each once (at most 8, not counting an always-shown tile: QF1), before the one-place rule.
export function dashTiles(kind, c, limit = 8) {
  let keys = [...LISTS[kind]];
  if (kind === "emp" && c.manager) keys = [...LISTS.manager, ...keys];
  if (kind === "emp" && can("it:requests-handle")) keys = [...LISTS.itdesk, ...keys];
  const seen = new Set();
  let n = 0;
  return keys.filter((k) => !seen.has(k) && seen.add(k) && openable(TILES[k].page ?? TILES[k].href.split("?")[0])).filter((k) => TILES[k].always || n++ < limit).map((k) => tile(k, c));
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// What waits on the person, most pressing first: { id, text, href, tone, dom, count }. SD2: one line per destination (the tasks due
// today join the overdue ones; new announcements are the card's).
export function attentionItems(kind, c) {
  const out = [];
  const add = (id, cond, text, href, tone, dom, count) => { if (cond && openable(href.split("?")[0])) out.push({ id, text, href, tone, dom, count }); };
  add("approvals", c.waiting > 0, `${plural(c.waiting, "approval is", "approvals are")} waiting for you`, INBOX, "warning", "approvals", c.waiting);
  // QF1: a row per overdue / due-today task (most overdue first, at most TASK_ROWS), each opening THAT task; the My to-do pill counts them all
  if (openable(MY_TODO)) {
    for (const t of (c.taskRows ?? []).slice(0, TASK_ROWS)) {
      out.push({ id: `task-${t.id}`, kind: t.overdue ? "tasks-overdue" : "tasks-today", text: t.overdue ? `Overdue since ${formatDay(t.dueDate)}: ${t.title}` : `Due today: ${t.title}`,
        href: `${MY_TODO}?task=${encodeURIComponent(t.id)}`, tone: t.overdue ? "danger" : "info", dom: t.overdue ? "alert" : "tasks", count: null });
    }
  }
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
// QF1: an always-shown tile (My to-do) takes its page first, so it never steps aside; a Needs you row to that same destination would be
// left out (the task rows go to ?task=<id>, so none is). RT4a: TILE_MAX (6) counts every tile, the always-shown one too.
export function dashPlan(kind, c, { hero = [], cards = [] } = {}) {
  const all = dashTiles(kind, c, Infinity);
  const always = all.filter((t) => t.always && ![...hero, ...cards].includes(t.href));
  const taken = new Set([...hero, ...cards, ...always.map((t) => t.href)]);
  const items = attentionItems(kind, c).filter((a) => !taken.has(a.href) && taken.add(a.href));
  let n = always.length;   // RT4a: My to-do takes one of the six
  const tiles = all.filter((t) => (t.always ? always.includes(t) : !taken.has(t.href) && taken.add(t.href) && n++ < TILE_MAX));   // a page offered above frees its tile's place
  return { hero: [...hero], cards: [...cards], items, tiles };
}
// Every destination that appears more than once on a plan (none, by the rule above): [href]. A destination is the page AND its query:
// QF1: a Needs you task row (tasks/my-todo.html?task=<id>) and the My to-do pill (tasks/my-todo.html) are different destinations.
export function planDuplicates(plan) {
  const all = [...plan.hero, ...plan.cards, ...plan.items.map((a) => a.href), ...plan.tiles.map((t) => t.href)];
  return all.filter((h, i) => all.indexOf(h) !== i);
}
// The domain each attention / activity tone falls back to
export const TONE_DOM = { danger: "alert", warning: "leave", info: "approvals", success: "money", neutral: "neutral" };