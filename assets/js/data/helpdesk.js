// data/helpdesk.js (HD1, 2026-12-12): the HR helpdesk (docs/helpdesk-learning.md). The IT desk's pattern (a queue, comments, a history that
// is only added to, one unread bell line per ticket) for HR's questions.
//   "officeos:helpdesk-tickets"   { version: 1, next, nextNotice, list: [ticket], notices: [{ id "HN-n", personId, ticketId, kind reply | assigned | resolved, at, readAt }] }
//     ticket { id "HD-n", userId, anonymous, category, subject, description, priority, status open | in-progress | waiting | resolved | withdrawn,
//              assigneeId, attachment { name, mime, size, data } | null, dueDays, createdOn, createdAt, resolution, resolvedOn, resolvedAt, resolvedBy,
//              rating { score, comment, at } | null, comments [{ id, by, at, text }], notes [{ id, by, at, text, internal: true }],
//              history [{ at, by, what }] }
//   "officeos:helpdesk-settings"  { version: 1, dueDays { category: working days }, canned [{ id "CR-n", title, text }], nextCanned }
// "closed" is never stored: a resolved ticket reads closed once more than REOPEN_DAYS days have passed (no write on read). Overdue is worked
// out when read: the day after the due day, for a ticket not resolved or withdrawn. An anonymous ticket keeps its requester in the record;
// every read for somebody else and the audit trail leave the name out. A Grievance is seen only by its raiser and helpdesk:grievances.
// Nobody works their own ticket.
//
//   reads  ticketsFor(userId)  getTicket(viewerId, id)  queueTickets(viewerId, filters)  queueSummary(viewerId)  agentsFor(category)
//          ticketsWaitingFor(userId)  helpdeskNoticesFor(userId)  ticketFile(viewerId, id)  helpdeskSettings()  searchTickets(viewerId, q)
//   writes createTicket  addComment  addNote  assignTicket  setTicketStatus  setTicketFields  resolveTicket  reopenTicket  withdrawTicket
//          rateTicket  markTicketRead  setDueDays  saveCannedReply  removeCannedReply
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { dayOffChecker, dayNumber, isoFromDayNumber } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { toStored, fileMeta, FULL } from "./stored-file.js";
import { logEvent } from "./audit-trail.js";
import { payslipsFor } from "./payroll-store.js";   // FT1: "Which payslip" is one of the person's own

const KEY = "helpdesk-tickets", SKEY = "helpdesk-settings";
export const GRIEVANCE = "Grievance";
export const HELPDESK_CATEGORIES = ["Payslip and pay", "Letters and documents", "Leave and attendance", "Policy question", "Benefits", GRIEVANCE, "Other"];
export const TICKET_PRIORITIES = ["low", "normal", "urgent"];
export const TICKET_STATUS = { open: "Open", "in-progress": "In progress", waiting: "Waiting for requester", resolved: "Resolved", closed: "Closed", withdrawn: "Withdrawn" };
export const DUE_DEFAULTS = { "Payslip and pay": 2, "Letters and documents": 3, "Leave and attendance": 1, "Policy question": 2, Benefits: 3, [GRIEVANCE]: 2, Other: 3 };
export const REOPEN_DAYS = 7, DUE_MAX = 30, SUBJECT_MAX = 120, TEXT_MAX = 2000, CANNED_MAX = 20;
const DONE = ["resolved", "closed", "withdrawn"];
// FT1 (2026-12-19): a ticket's id is stored as it always was (HD-n, from the counter that is never reused: a withdrawn ticket keeps its id);
// people see it as HD-0042 everywhere, and the search finds it with or without the zeros (HD-42, hd-0042, #42, 42).
export const ticketLabel = (id) => { const m = /^HD-(\d+)$/.exec(String(id ?? "")); return m ? `HD-${m[1].padStart(4, "0")}` : String(id ?? ""); };
export const ticketIdFrom = (q) => { const m = /^\s*(?:hd[-\s]?|#)?0*(\d{1,9})\s*$/i.exec(String(q ?? "")); return m ? `HD-${Number(m[1])}` : null; };
// FT1: a NEW ticket in "Payslip and pay" may say what is wrong and which of the person's own payslips (a month key); older tickets have neither.
export const SALARY_CATEGORY = "Payslip and pay";
export const SALARY_REASONS = ["Wrong amount", "Missing allowance", "Wrong deduction", "Late payment", "Tax/TDS query", "Arrears", "Other"];
export const ownPayslipMonths = (userId, today = todayLocal()) => (active(userId) ? payslipsFor(userId, today).map((p) => p.month) : []);

/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const block = (s) => String(s ?? "").replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => {
  const b = load(KEY);
  return b && b.version === 1 && Array.isArray(b.list) && Array.isArray(b.notices) && Number.isInteger(b.next) && Number.isInteger(b.nextNotice) ? b : { version: 1, next: 1, nextNotice: 1, list: [], notices: [] };
};
const write = (b) => save(KEY, b);

export const mayManageHelpdesk = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "helpdesk:manage"); };
export const maySeeGrievances = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "helpdesk:grievances"); };
// may this person work the ticket as HR? Never their own.
const isAgent = (viewerId, t) => t.userId !== viewerId && mayManageHelpdesk(viewerId) && (t.category !== GRIEVANCE || maySeeGrievances(viewerId));
const maySee = (viewerId, t) => Boolean(active(viewerId)) && (t.userId === viewerId || isAgent(viewerId, t));

// ---------- settings ----------
const sBox = () => { const b = load(SKEY); return b && b.version === 1 && b.dueDays && Array.isArray(b.canned) && Number.isInteger(b.nextCanned) ? b : { version: 1, dueDays: {}, canned: [], nextCanned: 1 }; };
export function helpdeskSettings() {
  const b = sBox();
  const dueDays = Object.fromEntries(HELPDESK_CATEGORIES.map((c) => [c, Number.isInteger(b.dueDays[c]) && b.dueDays[c] >= 1 && b.dueDays[c] <= DUE_MAX ? b.dueDays[c] : DUE_DEFAULTS[c]]));
  return { dueDays, canned: copy(b.canned) };
}
export function setDueDays(actorId, days = {}) {
  if (!mayManageHelpdesk(actorId)) return fail("You can't change the helpdesk settings.");
  const next = helpdeskSettings().dueDays;
  for (const [c, v] of Object.entries(days)) {
    if (!HELPDESK_CATEGORIES.includes(c)) return fail("That category wasn't found.", c);
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > DUE_MAX) return fail(`${c}: enter a whole number of working days from 1 to ${DUE_MAX}.`, c);
    next[c] = n;
  }
  const b = sBox();
  if (!save(SKEY, { ...b, dueDays: next })) return fail(FULL);
  logEvent({ actorId, userId: null, kind: "helpdesk-settings-changed", detail: "due days" });
  return { ok: true };
}
export function saveCannedReply(actorId, f = {}) {
  if (!mayManageHelpdesk(actorId)) return fail("You can't change the canned replies.");
  const title = line(f.title), text = block(f.text);
  if (title.length < 3 || title.length > 60) return fail("Give it a name (3 to 60 characters).", "title");
  if (text.length < 3 || text.length > TEXT_MAX) return fail(`Write the reply (up to ${TEXT_MAX} characters).`, "text");
  const b = sBox();
  if (f.id) {
    const c = b.canned.find((x) => x.id === f.id);
    if (!c) return fail("That reply wasn't found.");
    Object.assign(c, { title, text });
  } else {
    if (b.canned.length >= CANNED_MAX) return fail(`Keep up to ${CANNED_MAX} canned replies.`);
    b.canned.push({ id: `CR-${b.nextCanned}`, title, text });
    b.nextCanned += 1;
  }
  if (!save(SKEY, b)) return fail(FULL);
  logEvent({ actorId, userId: null, kind: "helpdesk-settings-changed", detail: "canned replies" });
  return { ok: true };
}
export function removeCannedReply(actorId, id) {
  if (!mayManageHelpdesk(actorId)) return fail("You can't change the canned replies.");
  const b = sBox();
  if (!b.canned.some((c) => c.id === id)) return fail("That reply wasn't found.");
  if (!save(SKEY, { ...b, canned: b.canned.filter((c) => c.id !== id) })) return fail(FULL);
  logEvent({ actorId, userId: null, kind: "helpdesk-settings-changed", detail: "canned replies" });
  return { ok: true };
}

// ---------- working out a ticket ----------
// The n-th working day after `from` (weekends and holidays don't count).
export function dueDayFor(from, n) {
  const off = dayOffChecker();
  let d = dayNumber(from), left = n;
  for (let i = 0; left > 0 && i < 800; i += 1) { d += 1; if (!off(isoFromDayNumber(d))) left -= 1; }
  return isoFromDayNumber(d);
}
export const statusOf = (t, today = todayLocal()) => (t.status === "resolved" && dayNumber(today) - dayNumber(t.resolvedOn) > REOPEN_DAYS ? "closed" : t.status);
const isOverdue = (t, today) => !DONE.includes(statusOf(t, today)) && today > dueDayFor(t.createdOn, t.dueDays);
const nameOf = (id) => getUser(id)?.name ?? id;
// The ticket as this viewer may read it, or null. Notes only for HR; an anonymous requester is named only to themself.
function view(t, viewerId, today) {
  if (!maySee(viewerId, t)) return null;
  const own = t.userId === viewerId, hide = t.anonymous && !own, who = (id) => (hide && id === t.userId ? null : id);
  const { notes, attachment, comments, history, ...rest } = copy(t);
  return { ...rest, userId: who(t.userId), requesterName: hide ? "Anonymous" : nameOf(t.userId), assigneeName: t.assigneeId ? nameOf(t.assigneeId) : "", own, agent: isAgent(viewerId, t),
    status: statusOf(t, today), dueOn: dueDayFor(t.createdOn, t.dueDays), overdue: isOverdue(t, today),
    attachment: attachment ? fileMeta(attachment) : null,
    comments: comments.map((c) => ({ ...c, by: who(c.by), byName: who(c.by) === null ? "Anonymous" : nameOf(c.by) })),
    history: history.map((h) => ({ ...h, by: who(h.by) })),
    ...(isAgent(viewerId, t) ? { notes: notes.map((n) => ({ ...n, byName: nameOf(n.by) })) } : {}) };
}
const newestFirst = (a, b) => b.createdAt.localeCompare(a.createdAt) || Number(b.id.slice(3)) - Number(a.id.slice(3));
export const getTicket = (viewerId, id, today = todayLocal()) => { const t = box().list.find((x) => x.id === id); return t ? view(t, viewerId, today) : null; };
export const ticketsFor = (userId, today = todayLocal()) => box().list.filter((t) => t.userId === userId).map((t) => view(t, userId, today)).filter(Boolean).sort(newestFirst);
export const toRate = (t) => t.own && !t.rating && ["resolved", "closed"].includes(t.status);
export function ticketFile(viewerId, id) {
  const t = box().list.find((x) => x.id === id);
  if (!t || !maySee(viewerId, t) || !t.attachment) return fail("You don't have access to this file.");
  return { ok: true, file: copy(t.attachment) };
}

// HR's queue: every ticket this person may work, newest first; null without helpdesk:manage.
// filters { status, category, priority, assignee "me" | "none" | id, overdue }
export function queueTickets(viewerId, f = {}, today = todayLocal()) {
  if (!mayManageHelpdesk(viewerId)) return null;
  return box().list.filter((t) => isAgent(viewerId, t)).map((t) => view(t, viewerId, today))
    .filter((t) => (!f.status || (f.status === "open-all" ? !DONE.includes(t.status) : t.status === f.status)) && (!f.category || t.category === f.category) && (!f.priority || t.priority === f.priority)
      && (!f.assignee || (f.assignee === "me" ? t.assigneeId === viewerId : f.assignee === "none" ? !t.assigneeId : t.assigneeId === f.assignee)) && (!f.overdue || t.overdue)
      && (!f.salary || t.category === SALARY_CATEGORY) && (!f.salaryReason || t.salary?.reason === f.salaryReason))   // FT1
    .sort((a, b) => Number(b.overdue) - Number(a.overdue) || newestFirst(a, b));
}
export function queueSummary(viewerId, today = todayLocal()) {
  const all = queueTickets(viewerId, {}, today);
  if (!all) return null;
  const rated = all.filter((t) => t.rating);
  return { open: all.filter((t) => !DONE.includes(t.status)).length, overdue: all.filter((t) => t.overdue).length, unassigned: all.filter((t) => !t.assigneeId && !DONE.includes(t.status)).length,
    ratings: rated.length, rating: rated.length ? Math.round((rated.reduce((n, t) => n + t.rating.score, 0) / rated.length) * 10) / 10 : null };
}
// Who a ticket of this category may be given to.
export const agentsFor = (category) => getAllUsers().filter((u) => u.status !== "inactive" && hasPermission(u, "helpdesk:manage") && (category !== GRIEVANCE || hasPermission(u, "helpdesk:grievances")))
  .sort((a, b) => a.name.localeCompare(b.name)).map((u) => ({ id: u.id, name: u.name }));

// The inbox: tickets given to this person that need their move.
export const ticketsWaitingFor = (userId, today = todayLocal()) => box().list.filter((t) => t.assigneeId === userId && ["open", "in-progress"].includes(t.status) && isAgent(userId, t))
  .map((t) => ({ ...view(t, userId, today), requestedAt: t.createdAt })).sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.createdAt.localeCompare(b.createdAt));

// ---------- the bell ----------
function ring(b, personId, ticketId, kind, actorId) {
  if (!personId || personId === actorId) return;
  const old = b.notices.find((n) => n.personId === personId && n.ticketId === ticketId && !n.readAt);
  if (old) { Object.assign(old, { kind, at: iso() }); return; }   // one unread line per ticket
  b.notices.push({ id: `HN-${b.nextNotice}`, personId, ticketId, kind, at: iso(), readAt: null });
  b.nextNotice += 1;
}
// Unread news of tickets this person may still see; a ticket already waiting on them in the inbox is left out, so it isn't listed twice.
export function helpdeskNoticesFor(userId) {
  const b = box(), waiting = new Set(ticketsWaitingFor(userId).map((t) => t.id));
  return b.notices.filter((n) => n.personId === userId && !n.readAt && !waiting.has(n.ticketId))
    .map((n) => ({ ...n, ticket: b.list.find((t) => t.id === n.ticketId) })).filter((n) => n.ticket && maySee(userId, n.ticket))
    .map(({ ticket, ...n }) => ({ ...n, subject: ticket.subject, byId: n.kind === "resolved" ? ticket.resolvedBy ?? null : null, resolution: n.kind === "resolved" ? ticket.resolution ?? "" : "" })).reverse();   // FIN 28: who resolved it, and how
}
export function markTicketRead(userId, ticketId) {
  const b = box();
  const hits = b.notices.filter((n) => n.personId === userId && n.ticketId === ticketId && !n.readAt);
  if (!hits.length) return false;
  for (const n of hits) n.readAt = iso();
  return write(b);
}

// ---------- writing ----------
// Changes one ticket through fn(ticket, box) -> a refusal, or nothing; logs `kind` (an anonymous requester is left out of the audit row).
function change(actorId, id, kind, fn, detail = "") {
  const b = box(), t = b.list.find((x) => x.id === id);
  if (!t || !maySee(actorId, t)) return fail("That ticket wasn't found.");
  const no = fn(t, b);
  if (no) return no;
  if (!write(b)) return fail(FULL);
  const hidden = t.anonymous && actorId === t.userId;
  logEvent({ actorId: hidden ? null : actorId, userId: t.anonymous ? null : t.userId, kind, detail: `${t.id}${detail ? `: ${detail}` : ""}` });
  return { ok: true, id: t.id };
}
const note = (t, by, what) => t.history.push({ at: iso(), by, what });
const agentOnly = (actorId, t) => (isAgent(actorId, t) ? null : fail("Only HR can do that."));
const openOnly = (t, today) => (DONE.includes(statusOf(t, today)) ? fail("This ticket is already finished.") : null);

export function createTicket(userId, f = {}, file = null, today = todayLocal()) {
  if (!active(userId)) return fail("You can't raise a ticket.");
  if (!HELPDESK_CATEGORIES.includes(f.category)) return fail("Choose a category.", "category");
  const subject = line(f.subject), description = block(f.description);
  if (subject.length < 4 || subject.length > SUBJECT_MAX) return fail(`Write a subject (4 to ${SUBJECT_MAX} characters).`, "subject");
  if (description.length < 4 || description.length > TEXT_MAX) return fail(`Describe it (up to ${TEXT_MAX} characters).`, "description");
  const priority = f.priority || "normal";
  if (!TICKET_PRIORITIES.includes(priority)) return fail("Choose a priority.", "priority");
  let salary = null;   // FT1
  if (f.salary && (f.salary.reason || f.salary.month)) {
    if (f.category !== SALARY_CATEGORY) return fail("Only a Payslip and pay ticket says which payslip.", "salary");
    const reason = f.salary.reason || "", month = f.salary.month || "";
    if (reason && !SALARY_REASONS.includes(reason)) return fail("Choose what is wrong.", "salaryReason");
    if (month && !ownPayslipMonths(userId, today).includes(month)) return fail("Choose one of your own payslips.", "salaryMonth");
    salary = { reason: reason || null, month: month || null };
  }
  let attachment = null;
  if (file) {
    const s = toStored("helpdesk-attachment", file);
    if (!s.ok) return s;
    attachment = s.file;
  }
  const b = box();
  const t = { id: `HD-${b.next}`, userId, anonymous: Boolean(f.anonymous), category: f.category, subject, description, priority, status: "open", assigneeId: null, attachment,
    dueDays: helpdeskSettings().dueDays[f.category], createdOn: today, createdAt: iso(), resolution: "", resolvedOn: null, resolvedAt: null, resolvedBy: null, rating: null,
    comments: [], notes: [], history: [], ...(salary ? { salary } : {}) };
  note(t, userId, "raised");
  b.list.push(t);
  b.next += 1;
  if (!write(b)) return fail(FULL);
  logEvent({ actorId: t.anonymous ? null : userId, userId: t.anonymous ? null : userId, kind: "helpdesk-ticket-raised", detail: `${t.id}: ${t.category}` });
  return { ok: true, id: t.id };
}
// The requester or HR. waitForRequester: HR asks a question and the ticket waits for the answer.
export function addComment(actorId, id, text, { waitForRequester = false, today = todayLocal() } = {}) {
  const words = block(text);
  return change(actorId, id, "helpdesk-reply", (t, b) => {
    if (!words || words.length > TEXT_MAX) return fail(`Write your message (up to ${TEXT_MAX} characters).`, "text");
    const done = openOnly(t, today);
    if (done) return done;
    t.comments.push({ id: `C${t.comments.length + 1}`, by: actorId, at: iso(), text: words });
    if (actorId === t.userId) {
      if (t.status === "waiting") t.status = "in-progress";
      ring(b, t.assigneeId, t.id, "reply", actorId);
    } else {
      t.status = waitForRequester ? "waiting" : "in-progress";
      if (!t.assigneeId) t.assigneeId = actorId;
      ring(b, t.userId, t.id, "reply", actorId);
    }
    return null;
  });
}
export function addNote(actorId, id, text) {
  const words = block(text);
  return change(actorId, id, "helpdesk-note", (t) => {
    const no = agentOnly(actorId, t);
    if (no) return no;
    if (!words || words.length > TEXT_MAX) return fail(`Write the note (up to ${TEXT_MAX} characters).`, "text");
    t.notes.push({ id: `N${t.notes.length + 1}`, by: actorId, at: iso(), text: words, internal: true });
    return null;
  });
}
export function assignTicket(actorId, id, assigneeId, today = todayLocal()) {
  return change(actorId, id, "helpdesk-assigned", (t, b) => {
    const no = agentOnly(actorId, t) ?? openOnly(t, today);
    if (no) return no;
    if (assigneeId && (assigneeId === t.userId || !agentsFor(t.category).some((a) => a.id === assigneeId))) return fail("They can't work this ticket.", "assignee");
    t.assigneeId = assigneeId || null;
    if (t.status === "open" && assigneeId) t.status = "in-progress";
    note(t, actorId, "assigned");
    ring(b, assigneeId, t.id, "assigned", actorId);
    return null;
  });
}
export function setTicketStatus(actorId, id, status, today = todayLocal()) {
  return change(actorId, id, "helpdesk-status-changed", (t) => {
    const no = agentOnly(actorId, t) ?? openOnly(t, today);
    if (no) return no;
    if (!["in-progress", "waiting"].includes(status)) return fail("Choose a status.", "status");
    t.status = status;
    note(t, actorId, status);
    return null;
  }, status);
}
export function setTicketFields(actorId, id, { category, priority } = {}, today = todayLocal()) {
  return change(actorId, id, "helpdesk-changed", (t) => {
    const no = agentOnly(actorId, t) ?? openOnly(t, today);
    if (no) return no;
    if (category !== undefined && category !== t.category) {
      if (!HELPDESK_CATEGORIES.includes(category)) return fail("Choose a category.", "category");
      if (category === GRIEVANCE && !maySeeGrievances(actorId)) return fail("You can't make this a grievance.", "category");
      t.category = category;
      t.dueDays = helpdeskSettings().dueDays[category];
      if (t.assigneeId && !agentsFor(category).some((a) => a.id === t.assigneeId)) t.assigneeId = null;
    }
    if (priority !== undefined) {
      if (!TICKET_PRIORITIES.includes(priority)) return fail("Choose a priority.", "priority");
      t.priority = priority;
    }
    note(t, actorId, "changed");
    return null;
  });
}
export function resolveTicket(actorId, id, resolution, today = todayLocal()) {
  const words = block(resolution);
  return change(actorId, id, "helpdesk-resolved", (t, b) => {
    const no = agentOnly(actorId, t) ?? openOnly(t, today);
    if (no) return no;
    if (words.length < 3 || words.length > 1000) return fail("Say how it was resolved (3 to 1,000 characters).", "resolution");
    Object.assign(t, { status: "resolved", resolution: words, resolvedOn: today, resolvedAt: iso(), resolvedBy: actorId });
    if (!t.assigneeId) t.assigneeId = actorId;
    note(t, actorId, "resolved");
    ring(b, t.userId, t.id, "resolved", actorId);
    return null;
  });
}
export function reopenTicket(userId, id, today = todayLocal()) {
  return change(userId, id, "helpdesk-reopened", (t, b) => {
    if (t.userId !== userId) return fail("Only the person who raised it can reopen it.");
    if (statusOf(t, today) !== "resolved") return fail(t.status === "resolved" ? `It can be reopened for ${REOPEN_DAYS} days only. Raise a new ticket.` : "This ticket isn't resolved.");
    Object.assign(t, { status: t.assigneeId ? "in-progress" : "open", resolution: "", resolvedOn: null, resolvedAt: null, resolvedBy: null, rating: null });
    note(t, userId, "reopened");
    ring(b, t.assigneeId, t.id, "reply", userId);
    return null;
  });
}
export function withdrawTicket(userId, id) {
  return change(userId, id, "helpdesk-withdrawn", (t) => {
    if (t.userId !== userId) return fail("Only the person who raised it can withdraw it.");
    if (t.status !== "open") return fail("It can be withdrawn only while it is open.");
    t.status = "withdrawn";
    note(t, userId, "withdrawn");
    return null;
  });
}
export function rateTicket(userId, id, score, comment = "", today = todayLocal()) {
  return change(userId, id, "helpdesk-rated", (t) => {
    if (t.userId !== userId) return fail("Only the person who raised it can rate it.");
    if (!["resolved", "closed"].includes(statusOf(t, today))) return fail("Rate it once it is resolved.");
    if (t.rating) return fail("You've already rated this ticket.");
    const n = Number(score), words = block(comment);
    if (!Number.isInteger(n) || n < 1 || n > 5) return fail("Choose from 1 to 5.", "score");
    if (words.length > 500) return fail("Keep the comment to 500 characters.", "comment");
    t.rating = { score: n, comment: words, at: iso() };
    return null;
  });
}

// The header search: the person's own tickets and, for HR, the queue. An anonymous requester is never found by name.
export function searchTickets(viewerId, query, today = todayLocal()) {
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return { own: [], queue: [] };
  const asId = ticketIdFrom(q);   // FT1: HD-0042, HD-42, #42 or 42 find HD-42
  const hit = (t, extra = "") => t.id === asId || `${t.id} ${ticketLabel(t.id)} ${t.subject} ${t.category} ${extra}`.toLowerCase().includes(q);
  return { own: ticketsFor(viewerId, today).filter((t) => hit(t)).slice(0, 5), queue: (queueTickets(viewerId, {}, today) ?? []).filter((t) => hit(t, t.requesterName === "Anonymous" ? "" : t.requesterName)).slice(0, 5) };
}