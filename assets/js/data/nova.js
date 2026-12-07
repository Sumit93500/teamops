// data/nova.js (NOVA, 2026-11-28): Nova, the in-app assistant's answers. No network, no language model: plain rules over the
// signed-in person's OWN records, read through the same functions and permission checks the pages use. Additive; nothing here writes
// except novaConfirm (after the person presses Confirm), which calls the store's own write and so is audited as the page's action is.
//   novaChips(ctx)            -> { role, chips: [label] }        the quick replies for the person's role (employee, manager, HR, Finance, IT, Admin)
//   novaGreeting(ctx)         -> { text }                        "Good morning, Arjun. ..."
//   novaAnswer(text, ctx)     -> { intent, text, items, links, chips, action? }
//   novaConfirm(action, ctx)  -> { ok, text, links }             runs an action Nova offered (only "add-task" today)
// ctx: { userId, now, pages, help, waiting }. The app supplies what only it knows: pages (the pages this person may open, from the
// menu search's index, already filtered by permission: [{ label, group, href }]), help (the Help page's answers for them: [{ q, a,
// links }]) and waiting (what waits for their decision, counted by kind, from the app's waitingFor). Everything else is read here,
// for ctx.userId only.
// PRIVACY: Nova answers about the person asking and nobody else. A question about someone else's pay, bank or PAN details, tasks,
// leave, attendance, documents or claims is refused in words, with what Nova can do instead (the page they may open, if any). Nova
// reads no stored file, so whoever may not open expense files or employee documents (the Admin) gets none through it either.
import { getUser, getAllUsers } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf, isManager } from "./reporting.js";
import { balanceFor, LEAVE_POLICY } from "./leave-store.js";
import { leaveAccount, POLICY_TYPES } from "./leave-policy.js";
import { leavePolicyActive } from "./pay-settings.js";
import { isAppCreated } from "./employment-period.js";
import { shiftDayFor } from "./shift-days.js";
import { officeNow } from "./shift-engine.js";
import { personalTasks, workTasksFor, taskSummary, createPersonalTask } from "./tasks-store.js";
import { payslipsFor } from "./payroll-store.js";
import { holidaysIn } from "./holidays.js";
import { requestsFor as itRequestsFor } from "./it-desk.js";
import { STATUSES as IT_STATUSES, TYPES as IT_TYPES } from "./it-rules.js";
import { announcementsFor } from "./announcements.js";
import { formatDay, monthName } from "../ui/leave-view.js";

export const NOVA_NAME = "Nova";
export const NOVA_NOTE = "Nova answers from your own office data in this browser. Nothing you type is sent anywhere.";
const P = {   // the pages Nova links to (each only when it is in ctx.pages, so only when the person may open it)
  applyLeave: "leave/apply-leave.html", myLeave: "leave/my-leave.html", mark: "attendance/mark-attendance.html", myAttendance: "attendance/my-attendance.html",
  todo: "tasks/my-todo.html", payslips: "payroll/payslips.html", holidays: "leave/holidays.html", inbox: "requests/approvals-inbox.html",
  itMine: "it/mine.html", itNew: "it/new.html", posts: "announcements/announcements.html", help: "help/help.html", profile: "account/my-profile.html",
  payrollRun: "payroll/payroll-run.html", expenses: "finance/expenses.html", users: "users/users-list.html", settings: "system/settings.html",
  leaveApprovals: "leave/leave-approvals.html", itRequests: "it/requests.html",
};
const active = (id) => { const u = id ? getUser(String(id)) : null; return u && u.status !== "inactive" ? u : null; };
const firstName = (name) => String(name ?? "").trim().split(/\s+/)[0] || "there";
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const day = (now) => officeNow(now).date;
const norm = (s) => String(s ?? "").toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' +/-]+/g, " ").replace(/\s+/g, " ").trim();
const pageOf = (ctx, href) => (ctx.pages ?? []).find((p) => p.href === href) ?? null;
const link = (ctx, href, label) => { const p = pageOf(ctx, href); return p ? [{ label: label ?? p.label, href: p.href }] : []; };
// SD2: card (optional): { kind: "bars", rows: [{ label, value, max }] } | { kind: "tasks", rows: [{ title, note, tone }] }
const reply = (intent, text, { items = [], links = [], chips = [], action = null, card = null } = {}) => ({ intent, text, items, links, chips, ...(action ? { action } : {}), ...(card ? { card } : {}) });

// ---------- the role's quick replies ----------
export function novaRole(userId) {
  const u = active(userId);
  if (!u) return null;
  if (u.role === "emp") return isManager(u.id) ? "manager" : "employee";
  return { admin: "admin", hr: "hr", fin: "finance", it: "it" }[u.role] ?? "employee";
}
const CHIPS = {
  employee: ["My leave balance", "Apply for leave", "Today's attendance", "My tasks", "My payslip", "Who is my manager?", "Upcoming holidays", "My IT requests", "Latest announcements"],
  manager: ["Approvals waiting for me", "My leave balance", "Apply for leave", "Today's attendance", "My tasks", "My payslip", "Upcoming holidays", "Latest announcements"],
  hr: ["Approvals waiting for me", "Take me to Leave approvals", "Latest announcements", "My leave balance", "Today's attendance", "My tasks", "Upcoming holidays"],
  finance: ["Approvals waiting for me", "Take me to Payroll run", "Take me to Expenses", "My payslip", "My leave balance", "Today's attendance", "My tasks"],
  it: ["Take me to IT requests", "My IT requests", "My tasks", "Today's attendance", "My leave balance", "Upcoming holidays", "Latest announcements"],
  admin: ["Approvals waiting for me", "Take me to Users", "Take me to Settings", "Latest announcements", "My tasks", "Upcoming holidays"],
};
const TAKE = { "Take me to Leave approvals": P.leaveApprovals, "Take me to Payroll run": P.payrollRun, "Take me to Expenses": P.expenses, "Take me to Users": P.users, "Take me to Settings": P.settings, "Take me to IT requests": P.itRequests };
export function novaChips(ctx) {
  const role = novaRole(ctx.userId);
  if (!role) return { role: null, chips: [] };
  // a "Take me to" chip only for a page this person may open
  return { role, chips: CHIPS[role].filter((c) => !TAKE[c] || pageOf(ctx, TAKE[c])) };
}

export function novaGreeting(ctx) {
  const u = active(ctx.userId);
  if (!u) return { text: "" };
  const m = officeNow(ctx.now ?? Date.now()).minutes;
  const part = m < 12 * 60 ? "Good morning" : m < 17 * 60 ? "Good afternoon" : "Good evening";
  return { text: `${part}, ${firstName(u.name)}. I'm ${NOVA_NAME}. Ask me about your leave, attendance, tasks, payslips or IT requests, or tell me a page to open.` };
}

// ---------- privacy: someone else named ----------
const SENSITIVE = [
  [/\b(salary|salaries|pay|paid|payslips?|ctc|wage|wages|bonus|net pay|gross)\b/, "pay"],
  [/\b(bank|account number|ifsc|pan|aadhaar|aadhar)\b/, "bank and tax details"],
  [/\b(tasks?|to-?do|todos?)\b/, "tasks"],
  [/\b(leave|leaves|balance|absent|absence)\b/, "leave"],
  [/\b(attendance|check-?in|checked in|late)\b/, "attendance"],
  [/\b(documents?|receipts?|files?|claims?|expenses?)\b/, "documents and claims"],
  [/\b(address|phone|mobile|email|birthday|date of birth)\b/, "personal details"],
];
function otherPerson(q, userId) {
  for (const u of getAllUsers()) {
    if (u.id === userId) continue;
    const full = norm(u.name), first = full.split(" ")[0];
    if (q.includes(full) || new RegExp(`\\b${first}('s)?\\b`).test(q) || q.includes(u.id.toLowerCase())) return u;
  }
  return null;
}
function refuseOther(u, topic, ctx) {
  const offer = [];
  if (topic === "pay" || topic === "bank and tax details") offer.push(...link(ctx, P.payrollRun));
  if (topic === "leave") offer.push(...link(ctx, P.leaveApprovals));
  return reply("privacy", `I can only tell you about your own records, so I can't share ${firstName(u.name)}'s ${topic}. ${offer.length ? "If your work needs it, the page you may open is below." : "I can help with your own leave, attendance, tasks or payslips."}`,
    { links: offer, chips: ["My leave balance", "My tasks", "My payslip"] });
}

// ---------- the answers (each for ctx.userId only) ----------
function leaveBalance(ctx) {
  const u = active(ctx.userId);
  const today = day(ctx.now);
  const lines = [], bars = [];
  if (leavePolicyActive(today) || isAppCreated(u.id)) {
    const acc = leaveAccount(u.id, today);
    if (acc) for (const t of POLICY_TYPES) { const a = acc.types[t]; if (a && t !== "unpaid") { lines.push(`${LEAVE_POLICY[t].label}: ${a.left} ${a.left === 1 ? "day" : "days"} left`); bars.push({ label: LEAVE_POLICY[t].label, value: a.left, max: Math.max(a.left, a.available ?? a.left) }); } }
  }
  if (!lines.length) {
    const b = balanceFor(u.id, Number(today.slice(0, 4)), Number(today.slice(5, 7)));
    for (const [t, v] of Object.entries(b)) if (v.left !== null) bars.push({ label: LEAVE_POLICY[t].label, value: v.left, max: Math.max(v.left, v.allowance ?? v.left) });
    for (const [t, v] of Object.entries(b)) if (v.left !== null) lines.push(`${LEAVE_POLICY[t].label}: ${v.left} ${v.left === 1 ? "day" : "days"} left${t === "wfh" ? " this month" : ""}${v.pending ? ` (${v.pending} waiting for a decision)` : ""}`);
  }
  return reply("leave-balance", lines.length ? "Here is your leave balance:" : "I couldn't find a leave balance for you yet.", { items: lines, links: [...link(ctx, P.myLeave), ...link(ctx, P.applyLeave)], chips: ["Apply for leave", "Upcoming holidays"], card: bars.length ? { kind: "bars", rows: bars } : null });
}
function applyLeave(ctx) {
  const l = link(ctx, P.applyLeave, "Open Apply for leave");
  return reply("apply-leave", l.length ? "I'll open the leave form for you. Pick the type and the days there; your balance is shown as you go." : "You can't apply for leave here.", { links: l, chips: ["My leave balance"] });
}
export function todayWords(d) {
  if (!d || ["no-data", "not-joined", "left"].includes(d.status)) return "There's nothing to mark today.";
  if (d.checkIn && d.checkOut) return `You're done for today: ${d.checkIn} to ${d.checkOut}.`;
  if (d.checkIn) return `You checked in at ${d.checkIn}.`;
  if (d.status === "on-leave") return "You're on leave today.";
  if (["holiday", "weekend", "weekly-off"].includes(d.status)) return d.holiday?.name ? `Today is a day off: ${d.holiday.name}.` : "Today is a day off.";
  if (d.status === "on-site" || d.status === "visit-planned") return "You're on a visit today.";
  return d.overdue ? "You haven't checked in yet, and it's past your start." : "You haven't checked in yet.";
}
function attendanceToday(ctx) {
  const u = active(ctx.userId);
  const text = todayWords(shiftDayFor(u.id, day(ctx.now)));
  const mark = hasPermission(u, "attendance:mark") ? link(ctx, P.mark, "Check in on your dashboard") : [];
  return reply("attendance", `${text}${mark.length && /haven't checked in/.test(text) ? " Check in with one press on the Mark attendance page." : ""}`,
    { links: [...mark, ...link(ctx, P.myAttendance)], chips: ["My leave balance", "My tasks"] });
}
function myTasks(ctx) {
  const now = ctx.now ?? Date.now();
  const s = taskSummary(ctx.userId, now);
  const today = day(now);
  const open = [...personalTasks(ctx.userId, {}, now), ...workTasksFor(ctx.userId, { scope: "mine" }, now)].filter((t) => t.status !== "done" && t.status !== "cancelled");
  const late = open.filter((t) => t.dueDate && t.dueDate < today).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const dueToday = open.filter((t) => t.dueDate === today);
  const items = [...late.slice(0, 3).map((t) => `${t.title}: overdue since ${formatDay(t.dueDate, true)}`), ...dueToday.slice(0, 3).map((t) => `${t.title}: due today`)];
  const text = !s || !s.open ? "You have no open tasks." : `You have ${plural(s.open, "open task")}: ${s.overdue} overdue, ${s.dueToday} due today.`;
  const card = items.length ? { kind: "tasks", rows: [...late.slice(0, 3).map((t) => ({ title: t.title, note: `Overdue since ${formatDay(t.dueDate, true)}`, tone: "alert" })), ...dueToday.slice(0, 3).map((t) => ({ title: t.title, note: "Due today", tone: "tasks" }))] } : null;
  return reply("tasks", text, { items, links: link(ctx, P.todo, "Open My to-do"), chips: ["Add a task", "Today's attendance"], card });
}
function payslip(ctx) {
  const u = active(ctx.userId);
  const today = day(ctx.now);
  const slips = payslipsFor(u.id, today);   // the person's own, as My payslips reads them
  const thisMonth = today.slice(0, 7);
  const last = slips.find((s) => s.month < thisMonth) ?? slips[0] ?? null;   // as My payslips picks its "latest"
  const rupees = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;
  const text = last ? `Your latest payslip is for ${monthName(Number(last.month.slice(5, 7)))} ${last.month.slice(0, 4)}: net pay ${rupees(last.net)}${last.runStatus === "approved" ? "" : " (not final yet: that month's payroll isn't approved)"}.` : "You have no payslip yet.";
  return reply("payslip", `${text} Your payslips, with every line of pay and deductions, are on My payslips.`, { links: link(ctx, P.payslips, "Open My payslips"), chips: ["My leave balance", "Who is my manager?"] });
}
function myManager(ctx) {
  const m = managerOf(ctx.userId);
  const mu = m ? getUser(m) : null;
  return reply("manager", mu ? `Your manager is ${mu.name}${mu.designation ? `, ${mu.designation}` : ""}. Your leave and other requests go to them first.` : "You have no manager on record, so your requests go to HR.",
    { links: link(ctx, P.profile, "Open My profile"), chips: ["Apply for leave", "My leave balance"] });
}
function holidays(ctx) {
  const today = day(ctx.now);
  const y = Number(today.slice(0, 4));
  const next = [...holidaysIn(y), ...holidaysIn(y + 1)].filter((h) => h.date >= today).slice(0, 4);
  return reply("holidays", next.length ? "The next holidays:" : "There are no more holidays on the calendar.",
    { items: next.map((h) => `${h.name}: ${formatDay(h.date, true)}${h.kind === "optional" ? " (optional)" : ""}`), links: link(ctx, P.holidays), chips: ["Apply for leave", "My leave balance"] });
}
const WAIT_WORDS = { leave: "leave request", corrections: "attendance correction", expenses: "expense claim", salary: "salary change", locations: "home location change", profile: "profile change",
  overtime: "overtime day", unlock: "locked account", visits: "visit", visitLocations: "visit check-in", itApprovals: "IT request", places: "check-in place request" };
function approvals(ctx) {
  const w = ctx.waiting ?? {};
  const parts = Object.entries(w).filter(([, n]) => n > 0).map(([k, n]) => plural(n, WAIT_WORDS[k] ?? "request"));
  const inbox = link(ctx, P.inbox, "Open Approvals");
  if (!inbox.length && !parts.length) return reply("approvals", "Nothing waits for your decision: you have no approvals to give.", { chips: ["My tasks", "My leave balance"] });
  return reply("approvals", parts.length ? `Waiting for your decision: ${parts.join(", ")}.` : "Nothing waits for your decision right now.", { links: inbox, chips: ["My tasks"] });
}
function itRequests(ctx) {
  const mine = itRequestsFor(ctx.userId, { mine: true });
  const open = mine.filter((r) => !["done", "cancelled", "rejected"].includes(r.status));
  return reply("it-requests", mine.length ? `You have ${plural(open.length, "open IT request")}${mine.length > open.length ? ` and ${mine.length - open.length} finished` : ""}.` : "You haven't raised an IT request.",
    { items: open.slice(0, 4).map((r) => `${r.title} (${IT_TYPES[r.type]?.label ?? "Request"}): ${IT_STATUSES[r.status]?.label ?? r.status}, raised ${formatDay(r.createdAt.slice(0, 10), true)}`),
      links: [...link(ctx, P.itMine, "Open My IT requests"), ...link(ctx, P.itNew, "Raise a request")], chips: ["My tasks"] });
}
function posts(ctx) {
  const list = announcementsFor(ctx.userId, ctx.now ?? Date.now()).slice(0, 3);
  return reply("announcements", list.length ? "The latest announcements:" : "There are no announcements right now.",
    { items: list.map((p) => `${p.pinned ? "Pinned: " : ""}${p.title} (${formatDay(p.postedAt.slice(0, 10), true)})`), links: link(ctx, P.posts, "Open Announcements"), chips: ["Upcoming holidays"] });
}
const STOP = new Set(["take", "me", "to", "the", "open", "go", "show", "page", "please", "a", "an", "my", "where", "is", "find", "navigate"]);
function pagesFor(q, ctx, limit = 4) {
  const words = q.split(" ").filter((w) => w.length > 1 && !STOP.has(w));
  if (!words.length) return [];
  const scored = (ctx.pages ?? []).map((p) => { const l = norm(p.label); const hit = words.filter((w) => l.includes(w)).length; return [p, hit + (words.every((w) => l.includes(w)) ? 2 : 0) + (l === words.join(" ") ? 3 : 0)]; })
    .filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].label.localeCompare(b[0].label));
  return scored.slice(0, limit).map(([p]) => ({ label: p.label, href: p.href }));
}
function takeMe(q, ctx) {
  const hits = pagesFor(q.replace(/^(please )?(take me to|go to|open|navigate to|show me|where is|find)( the)? /, ""), ctx);
  return hits.length ? reply("navigate", hits.length === 1 ? `Here is ${hits[0].label}.` : "These pages match:", { links: hits })
    : reply("navigate", "I couldn't find a page by that name that you can open.", { chips: ["Latest announcements", "My tasks"] });
}
function howTo(q, ctx) {
  const words = q.split(" ").filter((w) => w.length > 3 && !STOP.has(w) && !["how", "what", "when", "which", "does", "should"].includes(w));
  const best = (ctx.help ?? []).map((h) => [h, words.filter((w) => norm(h.q).includes(w) || norm(h.a).includes(w)).length]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1])[0];
  return best ? reply("how-to", best[0].a, { links: (best[0].links ?? []).filter((l) => pageOf(ctx, l.href)), chips: [] }) : null;
}
function addTask(q, raw, ctx) {
  const m = /(?:remind me to|add (?:a )?task(?: to)?:?|new task:?)\s+(.+)$/i.exec(raw.trim());
  const title = m ? m[1].replace(/[.!?]+$/, "").trim() : "";
  if (!title) return reply("add-task", "What should the task say? For example: \"Remind me to send the weekly report\".", { chips: [] });
  const t = title.slice(0, 120);
  return reply("add-task", `Shall I add "${t}" to your personal to-do list? Only you will see it.`, { action: { kind: "add-task", title: t, confirm: "Confirm: add the task", cancel: "Don't add it" } });
}
function capabilities(ctx) {
  return reply("help", "I can tell you your leave balance, today's attendance, your tasks, your latest payslip, your manager, the next holidays, what waits for your decision and your IT requests, open a page for you, or add a task to your to-do list.", { chips: novaChips(ctx).chips.slice(0, 5) });
}
function fallback(q, ctx) {
  const pages = pagesFor(q, ctx, 3);
  return reply("fallback", `Sorry, I didn't understand that.${pages.length ? " These pages might help:" : " Try one of these, or ask me to open a page."}`, { links: pages, chips: novaChips(ctx).chips.slice(0, 4) });
}

export function novaAnswer(text, ctx) {
  const u = active(ctx?.userId);
  if (!u) return reply("signed-out", "Please sign in first.");
  const raw = String(text ?? "").slice(0, 500);
  const q = norm(raw);
  if (!q) return capabilities(ctx);
  // someone else's records: refused before anything is read
  const other = otherPerson(q, u.id);
  if (other && !/\bmy manager\b|\bwho is\b/.test(q)) {
    const topic = SENSITIVE.find(([re]) => re.test(q));
    if (topic) return refuseOther(other, topic[1], ctx);
  }
  if (/^(hi|hello|hey|hii|good (morning|afternoon|evening))\b/.test(q) && q.split(" ").length <= 3) return reply("hello", novaGreeting(ctx).text, { chips: novaChips(ctx).chips.slice(0, 5) });
  if (/\b(what can you do|help me|what do you do)\b/.test(q) || q === "help") return capabilities(ctx);
  if (/\b(remind me to|add (a )?task|new task)\b/.test(q)) return addTask(q, raw, ctx);
  if (/^(take me to|go to|open|navigate to|show me the|where is the)\b/.test(q)) return takeMe(q, ctx);
  if (/\b(apply|request|book|take)\b.*\bleave\b|\bleave (form|application)\b/.test(q)) return applyLeave(ctx);
  if (/\bleave\b.*\b(balance|left|remaining|have)\b|\b(balance|how many)\b.*\bleave/.test(q) || q === "my leave balance") return leaveBalance(ctx);
  if (/\b(approv\w*|waiting for me|waiting for my|pending approvals?|to decide)\b/.test(q)) return approvals(ctx);
  if (/\b(attendance|check(ed)? ?in|mark|clock(ed)? in|punch)\b/.test(q)) return attendanceToday(ctx);
  if (/\b(tasks?|to-?do|overdue)\b/.test(q)) return myTasks(ctx);
  if (/\b(payslips?|pay ?slip|salary|net pay|my pay)\b/.test(q)) return payslip(ctx);
  if (/\b(manager|report to|reporting)\b/.test(q)) return myManager(ctx);
  if (/\bholidays?\b/.test(q)) return holidays(ctx);
  if (/\b(it requests?|it desk|ticket|laptop|password reset|software)\b/.test(q)) return itRequests(ctx);
  if (/\b(announcements?|news)\b/.test(q)) return posts(ctx);
  if (/^(how|where|when|what|can i|why)\b/.test(q)) { const h = howTo(q, ctx); if (h) return h; }
  if (pageOf(ctx, (ctx.pages ?? []).find((p) => norm(p.label) === q)?.href)) return takeMe(q, ctx);
  return fallback(q, ctx);
}

// Runs what Nova offered, only after Confirm. The store's own write (and its audit line) does the work.
export function novaConfirm(action, ctx) {
  const u = active(ctx?.userId);
  if (!u || !action) return { ok: false, text: "Nothing to confirm." };
  if (action.kind === "add-task") {
    const r = createPersonalTask(u.id, { title: action.title, priority: "normal" }, ctx.now ?? Date.now());
    return r.ok ? { ok: true, text: `Added "${r.task.title}" to your to-do list.`, links: link(ctx, P.todo, "Open My to-do") } : { ok: false, text: r.error };
  }
  return { ok: false, text: "I can't do that." };
}