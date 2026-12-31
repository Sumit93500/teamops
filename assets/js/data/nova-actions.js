// data/nova-actions.js (NV2, Round C, 2026-12-24): what Nova may DO for the person asking. Nothing here writes while answering:
// offerNovaAction() only reads and, when a request is clear, returns a Confirm card (an action). runNovaAction() runs that action
// after the person presses Confirm, through the SAME store function and permission check the page uses, so the store writes its own
// audit row as the page's action does; then one more row, kind "nova-action", whose detail is the action's name and nothing else
// (no dates, no words, no ids). A refusal is said in words, with the page that can do it when the person may open it.
//   NOVA_ACTION_KINDS                         the action names (and the nova-action row's detail)
//   offerNovaAction(q, raw, ctx)              -> a reply { intent, text, items, links, chips, action? } or null (not an action)
//   runNovaAction(action, ctx)                -> { ok, text, links, navigate? }   ctx.reading: the location read on the Confirm press
//   parseLeaveAsk(q, today)                   -> { type, from, to, duration, reason }   (any of them null when not said)
// ctx: as data/nova.js { userId, now, pages, help, waiting } (+ reading for a punch). The action carries only what the card shows;
// who acts is always ctx.userId, never a field of the action, and every check runs again on Confirm (the card may be stale).
// The actions:
//   open-page     a page Nova inferred (a plain "Take me to X" still goes straight there: data/nova.js takeMe)
//   check-in      data/check-in.js checkInFrom: the person's first usable place, the location policy as the dashboard applies it
//   check-out     data/check-in.js checkOutNow
//   apply-leave   data/leave-policy.js applyLeaveUnderPolicy (the Apply for leave page's call); days beyond the balance: the form
//   add-task      data/tasks-store.js createPersonalTask
//   raise-ticket  IT: data/it-desk.js createRequest ("it-issue");  HR: data/helpdesk.js createTicket
//   decide-leave  data/leave-store.js decideLeave, only a request waiting for this person (pendingFor); a rejection needs a reason
//   mark-read     data/announcements.js markAnnouncementRead, the latest unread announcement
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { officeNow } from "./shift-engine.js";
import { dayNumber, isoFromDayNumber } from "./holidays.js";
import { LEAVE_POLICY, pendingFor, workingDays, decideLeave } from "./leave-store.js";
import { applyLeaveUnderPolicy, LOSS_OF_PAY } from "./leave-policy.js";
import { createPersonalTask } from "./tasks-store.js";
import { createRequest } from "./it-desk.js";
import { createTicket, HELPDESK_CATEGORIES, ticketLabel } from "./helpdesk.js";
import { announcementsFor, announcementNoticesFor, markAnnouncementRead } from "./announcements.js";
import { punchStatus, checkInChoices, choiceRefusal, checkInFrom, checkOutNow } from "./check-in.js";
import { logEvent } from "./audit-trail.js";
import { formatDay } from "../ui/leave-view.js";

export const NOVA_ACTION_KINDS = ["open-page", "check-in", "check-out", "apply-leave", "add-task", "raise-ticket", "decide-leave", "mark-read"];
const P = { applyLeave: "leave/apply-leave.html", todo: "tasks/my-todo.html", dashboard: "dashboard/employee.html", myAttendance: "attendance/my-attendance.html", attRequests: "attendance/requests.html",
  inbox: "requests/approvals-inbox.html", leaveApprovals: "leave/leave-approvals.html", itMine: "it/mine.html", itNew: "it/new.html", myRequests: "requests/my-requests.html", posts: "announcements/announcements.html" };
const active = (id) => { const u = id ? getUser(String(id)) : null; return u && u.status !== "inactive" ? u : null; };
const firstName = (name) => String(name ?? "").trim().split(/\s+/)[0] || "";
const pageOf = (ctx, href) => (ctx.pages ?? []).find((p) => p.href === href) ?? null;
const link = (ctx, href, label) => { const p = pageOf(ctx, href); return p ? [{ label: label ?? p.label, href: p.href }] : []; };
const reply = (intent, text, { items = [], links = [], chips = [], action = null } = {}) => ({ intent, text, items, links, chips, ...(action ? { action } : {}) });
const card = (kind, title, confirm, cancel, extra = {}) => ({ kind, title, confirm, cancel, ...extra });
const nowOf = (ctx) => ctx.now ?? Date.now();
const clip = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

// ---------- dates in words ----------
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const weekdayOf = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
const plus = (iso, n) => isoFromDayNumber(dayNumber(iso) + n);
// "28 dec", "dec 28", "28/12", "28-12-2026", "2026-12-28": the next such date from today (this year, or next year once it has passed)
function dateFrom(s, today) {
  let m = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  let d = null, mo = null, y = null;
  if ((m = /\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?([a-z]{3})[a-z]*\b(?:\s+(\d{4}))?/.exec(s)) && MONTHS.includes(m[2])) [d, mo, y] = [Number(m[1]), MONTHS.indexOf(m[2]) + 1, m[3] ? Number(m[3]) : null];
  else if ((m = /\b([a-z]{3})[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:,?\s+(\d{4}))?/.exec(s)) && MONTHS.includes(m[1])) [d, mo, y] = [Number(m[2]), MONTHS.indexOf(m[1]) + 1, m[3] ? Number(m[3]) : null];
  else if ((m = /\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/.exec(s))) [d, mo, y] = [Number(m[1]), Number(m[2]), m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : null];
  if (!d || !mo || mo > 12 || d > 31) return null;
  const at = (yy) => `${yy}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const year = Number(today.slice(0, 4));
  const iso = y ? at(y) : at(year) >= today ? at(year) : at(year + 1);
  return dayNumber(iso) === null ? null : iso;
}
// one day said in words, or null
function oneDay(s, today) {
  const t = s.trim();
  if (/^(today|aaj)$/.test(t)) return today;
  if (/^(tomorrow|tmrw|kal)$/.test(t)) return plus(today, 1);
  if (/^day after tomorrow$/.test(t)) return plus(today, 2);
  const w = /^(?:this |next |coming )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/.exec(t);
  if (w) { const want = DAYS.indexOf(w[1]); let n = (want - weekdayOf(today) + 7) % 7; if (n === 0 || /^next /.test(t)) n = n === 0 ? 7 : n; return plus(today, n); }
  return dateFrom(t, today);
}
const DAY_WORDS = "(?:today|tomorrow|tmrw|day after tomorrow|(?:this |next |coming )?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}(?:st|nd|rd|th)?(?:\\s+(?:of\\s+)?[a-z]{3,9})(?:\\s+\\d{4})?|[a-z]{3,9}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|\\d{1,2}[/.-]\\d{1,2}(?:[/.-]\\d{2,4})?)";
const TYPE_WORDS = [["wfh", /\b(wfh|work from home|working from home)\b/], ["sick", /\b(sick|medical|unwell|ill)\b/], ["earned", /\b(earned|privilege|annual|el)\b/], ["unpaid", /\b(unpaid|lwp|loss of pay)\b/], ["casual", /\b(casual|cl)\b/]];
export function parseLeaveAsk(q, today) {
  const s = ` ${q} `;
  const type = TYPE_WORDS.find(([, re]) => re.test(s))?.[0] ?? null;
  const duration = /\b(first half|morning|before lunch)\b/.test(s) ? "first-half" : /\b(second half|afternoon|after lunch)\b/.test(s) ? "second-half" : /\bhalf[- ]day\b/.test(s) ? "first-half" : "full";
  let from = null, to = null;
  const range = new RegExp(`\\b(?:from )?(${DAY_WORDS}) (?:to|till|until|-) (${DAY_WORDS})\\b`).exec(s);
  if (range) { from = oneDay(range[1], today); to = oneDay(range[2], today); }
  else { const one = new RegExp(`\\b(?:on |for )?(${DAY_WORDS})\\b`).exec(s); if (one) from = to = oneDay(one[1], today); }
  // the reason: after "because", "due to", "reason", "as", or a "for" that isn't a date
  let rest = s.replace(range?.[0] ?? "\u0000", " ");
  rest = rest.replace(new RegExp(`\\b(?:on |for )?${DAY_WORDS}\\b`, "g"), " ");
  const r = /\b(?:because(?: of)?|due to|reason(?: is)?:?|as)\s+(.+)$/.exec(rest) ?? /\bfor\s+(?!(?:a |one |half )?(?:day|days|leave)\b)(.+)$/.exec(rest);
  const reason = r ? clip(r[1].replace(/\b(please|pls|thanks?)\b/g, "").replace(/[.!?]+$/, ""), 300) : "";
  return { type, from, to, duration: from && to && from === to ? duration : "full", reason: reason.length >= 3 ? reason : null };
}

// ---------- the offers (read only) ----------
function offerCheckIn(ctx) {
  const u = active(ctx.userId), now = officeNow(nowOf(ctx));
  if (!hasPermission(u, "attendance:mark")) return reply("check-in", "You don't mark attendance here, so I can't check you in.", { chips: ["Today's attendance"] });
  const st = punchStatus(u.id, now);
  if (st.action === "check-out") return reply("check-in", "You're already checked in. Say \"check me out\" when you finish.", { chips: ["Check me out", "Today's attendance"] });
  if (st.action === "closed") return reply("check-in", st.reason, { links: link(ctx, P.attRequests), chips: ["Today's attendance"] });   // RD2-D: the shift's window has closed
  if (st.action !== "check-in") return reply("check-in", st.action === "done" ? "You're done for today: there's no check-in left." : "There's nothing to check in to today.", { links: link(ctx, P.myAttendance), chips: ["Today's attendance"] });
  const choice = checkInChoices(u.id, now.date).find((c) => c.kind === "place" && !c.disabled) ?? null;
  const why = choice ? choiceRefusal(u.id, choice, now) : "You have no place to check in from today.";
  if (why) return reply("check-in", why, { links: link(ctx, P.dashboard, "Open your dashboard"), chips: ["Today's attendance"] });
  return reply("check-in", `Shall I check you in at ${choice.label}? Your location is read once, when you press Confirm, as the dashboard's button does.`,
    { action: card("check-in", `Check in at ${choice.label}`, "Confirm: check me in", "Don't check in", { place: choice.place, label: choice.label }) });
}
function offerCheckOut(ctx) {
  const u = active(ctx.userId), now = officeNow(nowOf(ctx));
  if (!hasPermission(u, "attendance:mark")) return reply("check-out", "You don't mark attendance here, so I can't check you out.", { chips: ["Today's attendance"] });
  const st = punchStatus(u.id, now);
  if (st.action === "closed" && st.open) return reply("check-out", st.reason, { links: link(ctx, P.attRequests), chips: ["Today's attendance"] });   // RD2-D
  if (st.action !== "check-out") return reply("check-out", "You aren't checked in, so there's nothing to check out of.", { chips: ["Check me in", "Today's attendance"] });
  return reply("check-out", "Shall I check you out now? Your location is read once, when you press Confirm.", { action: card("check-out", "Check out now", "Confirm: check me out", "Not yet") });
}
function offerLeave(q, ctx) {
  const u = active(ctx.userId), today = officeNow(nowOf(ctx)).date;
  const form = link(ctx, P.applyLeave, "Open Apply for leave");
  if (!hasPermission(u, "leave:create") || !form.length) return reply("apply-leave", "You can't apply for leave here.", { chips: ["My leave balance"] });
  const a = parseLeaveAsk(q, today);
  if (!a.type && !a.from) return null;   // a plain "apply for leave": the form (data/nova.js)
  const missing = [!a.type && "the type (casual, sick, earned, work from home or unpaid)", !a.from && "the day or days", !a.to && a.from && "the last day", !a.reason && "a reason"].filter(Boolean);
  if (missing.length) return reply("apply-leave", `I need ${missing.join(", ")}. For example: "casual leave tomorrow for a family function". Or fill in the form.`, { links: form, chips: ["My leave balance"] });
  if (a.to < a.from) return reply("apply-leave", "The last day is before the first. Say the dates again, or use the form.", { links: form });
  const days = workingDays(a.from, a.to, a.duration);
  const when = a.from === a.to ? formatDay(a.from, true) : `${formatDay(a.from, true)} to ${formatDay(a.to, true)}`;
  const half = a.duration === "first-half" ? ", first half" : a.duration === "second-half" ? ", second half" : "";
  const label = LEAVE_POLICY[a.type].label;
  return reply("apply-leave", `Shall I send this leave request? ${label}, ${when}${half} (${days} ${days === 1 || days === 0.5 ? "working day" : "working days"}). Reason: ${a.reason}.`,
    { items: [`${label}: ${when}${half}`, `Reason: ${a.reason}`], action: card("apply-leave", `${label}, ${when}${half}`, "Confirm: send the request", "Don't send it", { type: a.type, from: a.from, to: a.to, duration: a.duration, reason: a.reason }) });
}
function offerTask(raw) {
  const m = /(?:remind me to|add (?:a )?(?:task|to-?do)(?: to)?:?|new task:?|to-?do:)\s+(.+)$/i.exec(raw.trim());
  const title = m ? m[1].replace(/[.!?]+$/, "").trim() : "";
  if (!title) return reply("add-task", "What should the task say? For example: \"Remind me to send the weekly report\".", { chips: [] });
  const t = title.slice(0, 120);
  return reply("add-task", `Shall I add "${t}" to your personal to-do list? Only you will see it.`, { action: card("add-task", t, "Confirm: add the task", "Don't add it", {}) });
}
const IT_WORDS = /\b(it|laptop|computer|pc|password|sign-?in|login|wifi|wi-fi|internet|vpn|printer|email|outlook|software|install|mouse|keyboard|monitor|screen|phone)\b/;
const HR_CATEGORY = [["Payslip and pay", /\b(payslip|salary|pay|tds|tax|arrears|deduction)\b/], ["Letters and documents", /\b(letter|certificate|document|experience|relieving)\b/], ["Leave and attendance", /\b(leave|attendance|check-?in|late)\b/], ["Policy question", /\bpolic(y|ies)\b/], ["Benefits", /\b(benefits?|insurance|medical claim|reimbursement)\b/]];
function offerTicket(q, raw, ctx) {
  const u = active(ctx.userId);
  const m = /(?:ticket|request|issue|complaint)\s*(?::|about|for|that|saying|regarding|-)\s*(.+)$/i.exec(raw.trim()) ?? /(?:raise|open|log|file|create)\s+(?:an?\s+)?(?:it|hr)?\s*(?:ticket|request)?\s*(?::|-)\s*(.+)$/i.exec(raw.trim());
  const about = m ? clip(m[1].replace(/[.!?]+$/, ""), 120) : "";
  const hr = /\b(hr|helpdesk|help desk)\b/.test(q), it = !hr && (/\bit\b/.test(q) || IT_WORDS.test(` ${about.toLowerCase()} `));
  if (!hr && !it) return reply("raise-ticket", "Is it for IT (a laptop, a sign-in, software) or for HR (pay, letters, leave, policies)? Say, for example: \"raise an IT ticket: my laptop won't start\" or \"raise an HR ticket: my payslip is missing an allowance\".", { chips: [] });
  if (about.length < 4) return reply("raise-ticket", `What is the problem? Say, for example: "raise ${hr ? "an HR ticket: I need an experience letter" : "an IT ticket: my laptop won't start"}".`, { links: hr ? link(ctx, P.myRequests, "Open My requests") : link(ctx, P.itNew, "Raise an IT request") });
  if (it) {
    if (!hasPermission(u, "it:requests-create")) return reply("raise-ticket", "You can't raise IT requests.", {});
    return reply("raise-ticket", `Shall I raise an IT request: "${about}"? The IT desk sees it at once.`, { action: card("raise-ticket", `IT request: ${about}`, "Confirm: raise it", "Don't raise it", { desk: "it", about }) });
  }
  const category = HR_CATEGORY.find(([, re]) => re.test(` ${about.toLowerCase()} `))?.[0] ?? "Other";
  return reply("raise-ticket", `Shall I raise an HR ticket (${category}): "${about}"? HR answers it on My requests, Helpdesk.`, { action: card("raise-ticket", `HR ticket, ${category}: ${about}`, "Confirm: raise it", "Don't raise it", { desk: "hr", about, category }) });
}
function offerDecision(q, raw, ctx) {
  const u = active(ctx.userId);
  const reject = /^(reject|decline|deny)\b/.test(q);
  const list = pendingFor(u.id, u.role);
  if (!list.length) return reply("decide-leave", "No leave request waits for your decision.", { links: link(ctx, P.inbox, "Open Approvals"), chips: ["Approvals waiting for me"] });
  const id = /\b(lv-?\d+)\b/.exec(q)?.[1]?.toUpperCase().replace(/^LV-?/, "LV-");
  const named = (r) => { const p = getUser(r.userId); if (!p) return false; const full = p.name.toLowerCase(), first = full.split(" ")[0]; return q.includes(full) || new RegExp(`\\b${first}('s)?\\b`).test(q); };
  const hits = id ? list.filter((r) => r.id === id) : list.filter(named);
  if (hits.length !== 1) {
    const items = list.slice(0, 5).map((r) => `${r.id}: ${getUser(r.userId)?.name ?? r.userId}, ${LEAVE_POLICY[r.type]?.label ?? r.type}, ${r.from === r.to ? formatDay(r.from, true) : `${formatDay(r.from, true)} to ${formatDay(r.to, true)}`}`);
    return reply("decide-leave", hits.length ? "More than one request matches. Say its number, for example \"approve LV-2101\"." : "I couldn't tell which request you mean. These wait for you:", { items, links: link(ctx, P.inbox, "Open Approvals") });
  }
  const r = hits[0], who = getUser(r.userId)?.name ?? r.userId;
  const why = /\b(?:because|reason:?|as|since|due to)\s+(.+)$/i.exec(raw.trim())?.[1];
  const note = clip(why?.replace(/[.!?]+$/, ""), 300);
  if (reject && note.length < 3) return reply("decide-leave", `Say why it's rejected, for example: "reject ${r.id} because the release is that week". ${firstName(who)} sees the reason.`, { links: link(ctx, P.inbox, "Open Approvals") });
  const what = `${LEAVE_POLICY[r.type]?.label ?? r.type}, ${r.from === r.to ? formatDay(r.from, true) : `${formatDay(r.from, true)} to ${formatDay(r.to, true)}`}`;
  return reply("decide-leave", `Shall I ${reject ? "reject" : "approve"} ${who}'s request ${r.id}: ${what}?${reject ? ` Reason: ${note}.` : ""}`,
    { action: card("decide-leave", `${reject ? "Reject" : "Approve"} ${r.id}: ${who}, ${what}`, reject ? "Confirm: reject it" : "Confirm: approve it", "Don't decide now", { requestId: r.id, decision: reject ? "reject" : "approve", note }) });
}
function offerMarkRead(ctx) {
  const now = nowOf(ctx);
  const unread = announcementNoticesFor(ctx.userId, { unreadOnly: true }, now);
  const posts = announcementsFor(ctx.userId, now);
  const post = unread.map((n) => posts.find((p) => p.id === n.postId)).find(Boolean);
  if (!post) return reply("mark-read", "You have no unread announcement.", { links: link(ctx, P.posts, "Open Announcements") });
  return reply("mark-read", `Shall I mark "${post.title}" as read?`, { action: card("mark-read", `Mark as read: ${post.title}`, "Confirm: mark it read", "Leave it unread", { postId: post.id }) });
}
function offerPage(hits, said = "") {
  // several pages match: the one whose name is what was said ("my leave" -> My leave), else none (Nova lists them instead)
  if (hits.length > 1) hits = hits.filter((h) => [said, `my ${said}`].includes(String(h.label).toLowerCase()));
  if (hits.length !== 1) return null;
  return reply("open-page", `Shall I open ${hits[0].label}?`, { action: card("open-page", `Open ${hits[0].label}`, "Confirm: open it", "Stay here", { href: hits[0].href, label: hits[0].label }) });
}

// q: the question in plain lower case (data/nova.js norm); raw: as typed. pagesFor: data/nova.js's page finder.
export function offerNovaAction(q, raw, ctx, pagesFor = () => []) {
  if (!active(ctx?.userId)) return null;
  if (/^(please )?(check (me )?in|clock (me )?in|punch (me )?in|mark (me present|my attendance|attendance))\b|\bcheck me in\b/.test(q) && !/\?$/.test(raw.trim())) return offerCheckIn(ctx);
  if (/^(please )?(check (me )?out|clock (me )?out|punch (me )?out)\b|\bcheck me out\b/.test(q) && !/\?$/.test(raw.trim())) return offerCheckOut(ctx);
  if (/^(please )?(approve|reject|decline|deny)\b/.test(q)) return offerDecision(q, raw, ctx);
  if (/\bmark\b.*\b(announcements?|posts?|notices?|news)\b.*\bread\b|\bmark (it |all )?(as )?read\b/.test(q)) return offerMarkRead(ctx);
  if (/\b(remind me to|add (a )?(task|to-?do)|new task|to-?do:)/.test(q)) return offerTask(raw);
  if (/\b(raise|open|log|file|create|new)\b.*\b(ticket|it request|hr request|complaint)\b|\b(ticket|complaint) (about|for|:)/.test(q) || /^(raise|log) (an? )?(it|hr)\b/.test(q)) return offerTicket(q, raw, ctx);
  if (/\b(apply|request|book|take|need|want)\b.*\b(leave|wfh|work from home|day off)\b|\b(casual|sick|earned|unpaid) leave\b.*\b(today|tomorrow|on|from|for)\b|\bwfh\b.*\b(today|tomorrow|on|from)\b/.test(q)) return offerLeave(q, ctx);
  const ask = /\b(?:can you|could you|please|i want to|i need to|i'd like to|let me|help me)\s+(?:open|go to|see|visit|get to)\s+(?:the\s+|my\s+)?(.+)$/.exec(q);
  if (ask) return offerPage(pagesFor(ask[1], ctx), ask[1].trim());
  return null;
}

// ---------- after Confirm ----------
const done = (ctx, kind, text, links = [], extra = {}) => {
  logEvent({ actorId: ctx.userId, userId: ctx.userId, kind: "nova-action", detail: kind });
  return { ok: true, text, links, ...extra };
};
const no = (text, links = []) => ({ ok: false, text, links });
export function runNovaAction(action, ctx) {
  const u = active(ctx?.userId);
  if (!u || !action || !NOVA_ACTION_KINDS.includes(action.kind)) return no("I can't do that.");
  const now = nowOf(ctx);
  switch (action.kind) {
    case "open-page": {
      const p = pageOf(ctx, action.href);
      return p ? done(ctx, "open-page", `Opening ${p.label}.`, [{ label: p.label, href: p.href }], { navigate: p.href }) : no("That page isn't one you can open.");
    }
    case "check-in": {
      if (!hasPermission(u, "attendance:mark")) return no("You don't mark attendance here.");
      const at = officeNow(now);
      const choice = checkInChoices(u.id, at.date).find((c) => c.kind === "place" && c.place === action.place && !c.disabled);
      if (!choice) return no("That place isn't one you can check in from now. Use Check in on your dashboard.", link(ctx, P.dashboard, "Open your dashboard"));
      const r = checkInFrom(u.id, { kind: "place", place: choice.place }, ctx.reading ?? null, at);
      if (!r.ok) return no(r.code === "no-location" ? `${r.error} Check in on your dashboard, where you can check where you are first.` : r.error ?? "That didn't work.", link(ctx, P.dashboard, "Open your dashboard"));
      return done(ctx, "check-in", `Checked in at ${choice.label}.${r.located ? "" : " Location not captured."}`, link(ctx, P.myAttendance));
    }
    case "check-out": {
      if (!hasPermission(u, "attendance:mark")) return no("You don't mark attendance here.");
      const r = checkOutNow(u.id, ctx.reading ?? null, officeNow(now));
      return r.ok ? done(ctx, "check-out", `Checked out.${r.located ? "" : " Location not captured."}`, link(ctx, P.myAttendance)) : no(r.error ?? "That didn't work.", link(ctx, P.dashboard, "Open your dashboard"));
    }
    case "apply-leave": {
      if (!hasPermission(u, "leave:create")) return no("You can't apply for leave here.");
      const r = applyLeaveUnderPolicy(u.id, { type: action.type, from: action.from, to: action.to, duration: action.duration, reason: action.reason });
      if (!r.ok) return no(r.code === LOSS_OF_PAY ? `${r.error} Use the form to send it as unpaid days.` : r.error, link(ctx, P.applyLeave, "Open Apply for leave"));
      return done(ctx, "apply-leave", r.record.status === "approved" ? "Leave approved. Admin requests are approved automatically." : `Leave request ${r.record.id} sent.`, link(ctx, "leave/my-leave.html", "Open My leave"));
    }
    case "add-task": {
      const r = createPersonalTask(u.id, { title: action.title, priority: "normal" }, now);
      return r.ok ? done(ctx, "add-task", `Added "${r.task.title}" to your to-do list.`, link(ctx, P.todo, "Open My to-do")) : no(r.error);
    }
    case "raise-ticket": {
      if (action.desk === "it") {
        const r = createRequest(u.id, { type: "it-issue", title: clip(action.about, 80), details: `${action.about} (raised through Nova)`, priority: "normal" }, now);
        return r.ok ? done(ctx, "raise-ticket", `IT request ${r.record.id} raised.`, link(ctx, P.itMine, "Open My IT requests")) : no(r.error, link(ctx, P.itNew, "Raise an IT request"));
      }
      const category = HELPDESK_CATEGORIES.includes(action.category) ? action.category : "Other";
      const r = createTicket(u.id, { category, subject: clip(action.about, 120), description: `${action.about} (raised through Nova)`, priority: "normal" });
      return r.ok ? done(ctx, "raise-ticket", `Sent to HR as ${ticketLabel(r.id)}.`, [{ label: "Open My requests", href: P.myRequests }].filter((l) => pageOf(ctx, l.href))) : no(r.error);
    }
    case "decide-leave": {
      if (!pendingFor(u.id, u.role).some((r) => r.id === action.requestId)) return no("That request no longer waits for your decision.", link(ctx, P.inbox, "Open Approvals"));
      const r = decideLeave(action.requestId, u.id, u.role, action.decision === "reject" ? "reject" : "approve", action.note ?? "");
      return r.ok ? done(ctx, "decide-leave", `${action.decision === "reject" ? "Rejected" : "Approved"} ${action.requestId}.`, link(ctx, P.inbox, "Open Approvals")) : no(r.error, link(ctx, P.inbox, "Open Approvals"));
    }
    case "mark-read": {
      if (!announcementsFor(u.id, now).some((p) => p.id === action.postId)) return no("That announcement isn't one you can see now.");
      const r = markAnnouncementRead(u.id, action.postId, now);
      return r.ok ? done(ctx, "mark-read", "Marked as read.", link(ctx, P.posts, "Open Announcements")) : no(r.error);
    }
    default: return no("I can't do that.");
  }
}