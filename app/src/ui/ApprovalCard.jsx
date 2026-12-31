// The approval card and the bell's list (ui/approval-card.js, round 14G), as React (round 13b): the same markup, words, focus
// and keyboard rules, drawn on <body> (outside main) by <CardHost/>, which the shell mounts once. The API is the old module's:
// openApprovalCard(kind, id, { opener, more, refresh }), closeApprovalCard(), cardOpener(node, ...), cardLink(link, ...),
// toggleBellPanel(bell), closeBellPanel(focusBell), so the dashboards' and inbox's openers work as before.
// New in 13b (the 14F ruling, option B): a card for something that waits for you has Reject and Approve in its footer, after
// More, through the same flows as the pages' rows (Decision.jsx: the in-app question, the reject note, the same toasts). The
// card closes as either starts (Reject's note replaces it, as ruled; Approve's question too); when it's done or answered no,
// focus goes back to what opened the card, or the bell if that's gone.
// F1 (the bell's fix): the shell is drawn again on every page change (each page has its own Frame), so a new CardHost
// mounts before the old one unmounts. The old one's cleanup used to set the module's host to null AFTER the new one had
// set it, and nothing drew the new host again, so after any page change in the app the bell (and every card opener) did
// nothing until a reload. Now the host registers in a layout effect and an unmount clears it only if it is still its
// own; the list's open state is one small store (useBellOpen) that the bell's aria-expanded and the host both read; the
// list closes on Esc anywhere, a press outside, a new width and a page change, and focus goes back to the bell.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useLocation, Link } from "react-router-dom";
import { getCurrentUserId, getCurrentRole } from "../../../assets/js/core/auth.js";
import { can } from "../../../assets/js/core/rbac.js";
import { reminderCount } from "./corehr.jsx";
import { IT_MINE, HELP } from "../routes.js";
import { bellOn, bellMode } from "../../../assets/js/data/notification-settings.js";   // AD2: what may show in the bell, and how
import { getRequest } from "../../../assets/js/data/leave-store.js";
import { getRegularization } from "../../../assets/js/data/attendance-store.js";
import { getExpense, STAGE_NAME as EXPENSE_STAGE } from "../../../assets/js/data/expenses-store.js";
import { getAssetRequest, STAGE_NAME as ASSET_STAGE } from "../../../assets/js/data/asset-requests-store.js";
import { salaryProposals, salaryFor } from "../../../assets/js/data/payroll-store.js";
import { categoryLabel } from "../../../assets/js/ui/expense-view.js";
import { assetTypeLabel } from "../../../assets/js/ui/inventory-view.js";
import { ISSUE_LABEL } from "../../../assets/js/ui/attendance-view.js";
import { formatDay, formatDays, requestDates, typeLabel, nameOf, initials, avatarClass, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { waitingFor } from "../data/waiting.js";
import { getLocationChange, homeOf } from "../../../assets/js/data/locations-store.js";
import { getProfileChange, changeText, changeFromText } from "../../../assets/js/data/employee-record.js";
import { BellReminders } from "./corehr.jsx";   // CH1
import { useDecision, LEAVE_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, ASSET_FLOW, SALARY_FLOW, LOCATION_FLOW, PROFILE_FLOW, OVERTIME_FLOW, UNLOCK_FLOW, VISIT_FLOW, VISIT_LOCATION_FLOW, IT_FLOW, SHIFT_FLOW, SWAP_FLOW, DecisionButtons } from "../components/Decision.jsx";
import { isDayFix, kindLabel, timesText } from "../../../assets/js/data/attendance-requests.js";   // AT1
import { getShiftRequest } from "../../../assets/js/data/shift-requests.js";   // AT1
import { getShift } from "../../../assets/js/data/shifts-store.js";
import { unlockRequestItem } from "../../../assets/js/data/lockouts.js";   // F2
import { overtimeItem } from "../../../assets/js/data/overtime-store.js";
import { getVisit } from "../../../assets/js/data/visits-store.js";   // CV1
import { pendingVisitItems } from "../../../assets/js/data/visits.js";
import { correctionContext } from "../../../assets/js/data/night-fix.js";
import { rupees } from "./payroll.jsx";
import { Attachment } from "./files.jsx";   // FS1
import { useData } from "../data/hooks.js";
import { getItRequest, needsBreakGlass, itNoticesFor, markNoticeRead } from "../../../assets/js/data/it-desk.js";   // IT2
import { syncTaskNotices, taskNoticesFor, markTaskNoticeRead } from "../../../assets/js/data/tasks-store.js";   // TD1
import { syncAnnouncementNotices, announcementNoticesFor } from "../../../assets/js/data/announcements.js";   // SD1
import { TYPES as IT_TYPES } from "../../../assets/js/data/it-rules.js";
import { PRIORITY_LABEL } from "./it.jsx";
import { PLACE_FLOW, placeRows } from "./places.jsx";   // CI2
import { TRIP_FLOW, ADVANCE_FLOW, tripItem, tripRows, advanceItem, advanceRows } from "./travel.jsx";   // TE1
import { EXIT_FLOW, WITHDRAWAL_FLOW, exitItem, withdrawalItem, planTaskItem, exitRows, withdrawalRows, taskRows, taskLink } from "./exitflow.jsx";   // OX1
import { nudgesFor, markNudgeRead } from "../../../assets/js/data/company-documents.js";
import { getTicket, helpdeskNoticesFor, markTicketRead, TICKET_STATUS, ticketLabel } from "../../../assets/js/data/helpdesk.js";   // HD1; FT1 ticketLabel
import { ticketUrl, capital as cap1 } from "./helpdesk.jsx";
import { getGoal } from "../../../assets/js/data/perf-goals.js";   // PM1
import { reopensWaitingFor } from "../../../assets/js/data/self-reviews.js";
import { getAppeal } from "../../../assets/js/data/review-results.js";   // PM2
import { getPlan } from "../../../assets/js/data/improvement-plans.js";
import { perfNews } from "../data/perfNews.js";
import { surveysWaiting } from "../../../assets/js/data/surveys.js";   // EN1
import { ENGAGEMENT } from "../routes.js";
import { goalUrl, reviewUrl, appealUrl, planUrl } from "./performance.jsx";
import { PERFORMANCE } from "../routes.js";
import { canOpenPage } from "../../../assets/js/core/guard.js";
import { recNews } from "../data/recNews.js";   // RC1
import { markRecNoticeRead } from "../../../assets/js/data/rec-notices.js";
import { requisitionFor } from "../../../assets/js/data/rec-requisitions.js";
import { offerFor } from "../../../assets/js/data/rec-offers.js";
import { MY_INTERVIEWS } from "../routes.js";
import { openingUrl, offerUrl } from "./rec-parts.jsx";
import { payItemFor } from "../../../assets/js/data/pay-items.js";   // PY1
import { settlementFor } from "../../../assets/js/data/settlements.js";   // PY2
import { markPayNoticeRead } from "../../../assets/js/data/pay-notices.js";
import { payNews, settlementUrl } from "../data/payNews.js";
import { wishNews } from "../data/wishNews.js";   // CE1 (Round B): the wishes on their wall, a count
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { PAYROLL_INPUTS } from "../routes.js";
import { placeItem } from "../../../assets/js/data/saved-places.js";
import { bump } from "../data/bus.js";
import { itemFlags, movedUpNotices } from "../data/approvalRoutes.js";   // MG1
import { markNoticeRead as markMovedRead, todayLocal } from "../../../assets/js/data/approvers.js";
import { decisionNotices, itNoticeSentence, helpdeskNoticeSentence, settlementNoticeSentence } from "../data/decisionNotices.js";   // FIN (28)
import { UpdatesFeed } from "./bellFeed.jsx";   // FIN (F27)
import { remindersFor, markReminderRead } from "../../../assets/js/data/attendance-reminders.js";   // RD1 (F3)
import { pageUrl, IT_REQUEST, MY_TODO, ANNOUNCEMENTS, DOCUMENTS } from "../routes.js";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const INBOX = pageUrl("requests/approvals-inbox.html");
const BELL_SHOWN = 5;
const IT_NOTICE = { assigned: "Assigned to someone in IT", approved: "Approved by the Admin", rejected: "Sent back by the Admin", done: "Done" };
export const GONE = "This request no longer exists.";
export const DECIDED = "This request was already decided.";
export const NOT_YOURS = "It's no longer waiting for you.";
const capital = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
// IT2: an IT request waiting for an Admin: the card shows who it is about; "pending" while it still waits (then it is not this person's)
const itLookup = (id) => { const r = getItRequest(getCurrentUserId(), id); return r ? { ...r, userId: r.subjectPersonId ?? r.requesterId, status: r.status === "awaiting-approval" ? "pending" : r.status } : null; };
const itRows = (r) => [["Request", r.title], ["Type", IT_TYPES[r.type]?.label ?? r.type], ["Raised by", nameOf(r.requesterId)], ...(r.subjectPersonId && r.subjectPersonId !== r.requesterId ? [["About", nameOf(r.subjectPersonId)]] : []),
  ["Priority", PRIORITY_LABEL[r.priority] ?? r.priority], ...(needsBreakGlass(getCurrentUserId(), r.id) ? [["Note", "You are the only Admin: approving needs your written reason (break-glass)"]] : [])];
const LOOKUP = { itApprovals: itLookup, leave: getRequest, corrections: getRegularization, expenses: getExpense, assets: getAssetRequest, salary: (id) => salaryProposals().find((p) => p.id === id) ?? null, locations: getLocationChange, profile: getProfileChange, overtime: overtimeItem, unlock: unlockRequestItem, visits: (id) => { const v = getVisit(id); return v ? { ...v, userId: v.personId } : null; },
  // CV1b: a location-unavailable punch: "pending" while its OK is still waiting (then it is not this person's), "approved" once settled, null when gone
  visitLocations: (id) => { const [vid, date, side] = String(id).split(":"); const v = getVisit(vid); const p = v?.days?.[date]?.[side === "out" ? "out" : "in"]; return p ? { id, userId: v.personId, status: p.needsOk && !p.okBy ? "pending" : "approved" } : null; },
  // AT1: a shift request as this person may see it; "pending" while it still waits (for the teammate or the decision)
  shiftChanges: (id) => { const r = getShiftRequest(getCurrentUserId(), id); return r ? { ...r, status: r.status === "consent" ? "pending" : r.status } : null; },
  swapConsents: (id) => { const r = getShiftRequest(getCurrentUserId(), id); return r ? { ...r, status: r.status === "consent" ? "pending" : r.status === "declined" ? "rejected" : r.status } : null; },
  places: placeItem,   // CI2: a temporary place or a location change
  trips: tripItem, advances: advanceItem,   // TE1
  exits: exitItem, exitWithdrawals: withdrawalItem, planTasks: planTaskItem,   // OX1
  tickets: (id) => { const t = getTicket(getCurrentUserId(), id); return t ? { ...t, status: ["open", "in-progress"].includes(t.status) ? "pending" : t.status } : null; },   // HD1
  goals: (id) => { const g = getGoal(getCurrentUserId(), id); return g ? { ...g, userId: g.ownerId, status: g.can.decide ? "pending" : g.status } : null; },   // PM1
  reviewReopens: (id) => { const r = reopensWaitingFor(getCurrentUserId()).find((x) => x.id === id); return r ? { ...r, status: "pending" } : null; },
  appeals: (id) => { const a = getAppeal(getCurrentUserId(), id); return a ? { ...a, status: a.status === "waiting" ? "pending" : a.status } : null; },   // PM2
  // PY2: a final settlement: opened on its own page
  settlements: (id) => { const s = settlementFor(getCurrentUserId(), id); return s ? { ...s, requestedAt: s.history.filter((h) => ["sent", "approved-hr"].includes(h.what)).at(-1)?.at, status: s.status.startsWith("waiting") ? "pending" : s.status === "paid" ? "approved" : s.status } : null; },
  // PY1: a one-time pay item: opened on Payroll inputs
  payitems: (id) => { const i = payItemFor(getCurrentUserId(), id); return i ? { ...i, requestedAt: i.addedAt, status: i.status === "waiting" ? "pending" : i.status === "paid" ? "approved" : i.status } : null; },
  // RC1: an opening and an offer: opened on their own page
  requisitions: (id) => { const r = requisitionFor(getCurrentUserId(), id); return r ? { ...r, userId: r.hiringManagerId, status: r.status.startsWith("waiting") ? "pending" : r.status } : null; },
  offers: (id) => { const o = offerFor(getCurrentUserId(), id); return o ? { ...o, userId: o.preparedBy, status: o.status.startsWith("waiting") ? "pending" : o.status } : null; },
  plans: (id) => { const p = getPlan(getCurrentUserId(), id); return p ? { ...p, status: p.status === "proposed" ? "pending" : p.status } : null; } };
// HD1: whose it is: an anonymous ticket has no person, only the word
const whoOf = (kind, r) => (kind === "tickets" ? r.requesterName : nameOf(r.userId));
const NOTICE = { reply: "New reply", assigned: "Assigned to you", resolved: "Resolved" };
const shiftName = (id) => getShift(id)?.name ?? "another shift";
const WHAT = { settlements: () => "Final settlement", payitems: (i) => `${i.label}: ${i.name}`, requisitions: (r) => `Opening: ${r.designation}`, offers: (o) => `Offer: ${o.candidate}`, appeals: () => "Appeal against a review result", plans: () => "Improvement plan to start", goals: (g) => `Goal: ${g.title}`, reviewReopens: () => "Asks to reopen the self-review", tickets: (t) => `Helpdesk ${ticketLabel(t.id)}: ${t.subject}`, exits: () => "Resignation", exitWithdrawals: () => "Wants to withdraw the resignation", planTasks: (t) => `${t.what === "exit" ? "Exit" : "Onboarding"}: ${t.title}`, itApprovals: (r) => `IT request: ${IT_TYPES[r.type]?.label ?? r.type}`, leave: (r) => typeLabel(r.type), corrections: (r) => (isDayFix(r) ? "Attendance fix" : "Regularization"), shiftChanges: (r) => (r.type === "swap" ? "Shift swap" : "Shift change"), swapConsents: () => "Shift swap: your agreement", expenses: () => "Expense claim", assets: () => "Asset request", salary: () => "Salary change", locations: (r) => `${capital(r.kind)} home location change`, profile: () => "Bank and tax details change", overtime: () => "Overtime", unlock: () => "Locked account", visits: (v) => (v.sameDay ? "Visit, started today" : "Client / official visit"), visitLocations: (v) => `Visit location: ${v.side === "out" ? "check-out" : "check-in"} without a location`, places: (p) => (p.kind === "temporary" ? "Temporary place" : "Location change"), trips: (t) => `Trip: ${t.from} to ${t.to}`, advances: (a) => (a.tripId ? `Trip advance (${a.tripId})` : "Advance") };
const CHAIN_STAGE = { manager: "Manager", hr: "HR" };
const STAGE = {
  leave: (r) => CHAIN_STAGE[r.stage] ?? r.stage, corrections: (r) => CHAIN_STAGE[r.stage] ?? r.stage,
  expenses: (r) => capital(EXPENSE_STAGE[r.stage] ?? r.stage), assets: (r) => capital(ASSET_STAGE[r.stage] ?? r.stage),
};
const SINCE = { settlements: (s) => s.requestedAt, payitems: (i) => i.requestedAt, requisitions: (r) => r.requestedAt, offers: (o) => o.requestedAt, appeals: (a) => a.requestedAt, plans: (p) => p.requestedAt, goals: (g) => g.requestedAt ?? g.submittedAt, reviewReopens: (r) => r.requestedAt, tickets: (t) => t.requestedAt, exits: (r) => r.history.filter((h) => h.what === "approved-manager").at(-1)?.at ?? r.requestedAt, exitWithdrawals: (r) => r.withdrawal.askedAt, planTasks: (t) => t.requestedAt, itApprovals: (r) => r.createdAt, leave: (r) => r.history[0].at, corrections: (r) => r.history[0].at, expenses: (r) => r.history.at(-1).at, assets: (r) => r.history.at(-1).at, salary: (p) => p.enteredAt, locations: (r) => r.requestedAt, profile: (r) => r.requestedAt, overtime: (o) => o.requestedAt, unlock: (q) => q.requestedAt, visits: (v) => v.requestedAt ?? v.createdAt, visitLocations: (v) => v.requestedAt, shiftChanges: (r) => r.history[0].at, swapConsents: (r) => r.history[0].at, places: (p) => p.requestedAt, trips: (t) => t.requestedAt, advances: (a) => a.requestedAt };
const ROWS = {
  settlements: (s) => [["Net payable", `₹${s.statement.net.toLocaleString("en-IN")}`], ...(s.statement.toRecover ? [["To recover", `₹${s.statement.toRecover.toLocaleString("en-IN")}`]] : []), ["Last day", formatDay(s.lastDay, true)], ["Built by", s.preparedByName], ...(s.late ? [["Late", "Yes"]] : [])],   // PY2
  payitems: (i) => [["Amount", `${i.side === "earning" ? "" : "−"}₹${i.amount.toLocaleString("en-IN")}`], ["Month", monthWords(i.month)], ["Added by", i.addedByName], ...(i.late ? [["Late", "Yes"]] : [])],   // PY1
  requisitions: (r) => [["How many", String(r.headcount)], ["Department", r.departmentName], ["Office", r.office], ["Start by", formatDay(r.startDate, true)]],   // RC1
  offers: (o) => [["Designation", o.designation], ["Joins", formatDay(o.joiningDate, true)], ...(o.late ? [["Late", "Yes"]] : [])],
  itApprovals: itRows,
  leave: (r) => [["Dates", requestDates(r)], ["Days", formatDays(r.days)], ["Applied", formatDay(r.appliedOn)]],
  // AT1: a day fix: what went wrong and the times asked for
  ...{ shiftChanges: (r) => [["Date", formatDay(r.date)], ...(r.type === "swap" ? [["With", nameOf(r.colleagueId)], ["Their shift", shiftName(r.colleagueShiftId)], ["Agreed", "Yes"]] : [["Now", shiftName(r.fromShiftId)], ["Asked for", shiftName(r.shiftId)]])],
    swapConsents: (r) => [["Date", formatDay(r.date)], ["Your shift", shiftName(r.colleagueShiftId)], ["Theirs", shiftName(r.fromShiftId)], ["Then", "Their manager decides"]] },
  corrections: (r) => (isDayFix(r) ? [["Date", formatDay(r.date)], ["What went wrong", kindLabel(r)], ["Recorded", r.recordedTime], ["Asked for", timesText(r)], ["Applied", formatDay(r.appliedOn)]] : [["Date", formatDay(r.date)], ["Issue", ISSUE_LABEL[r.issue] ?? r.issue], ["Recorded", r.recordedTime], ["Corrected to", `${r.time}${correctionContext(r.userId, r.date, r.time)?.nextDay ? " (next day)" : ""}`], ["Applied", formatDay(r.appliedOn)]]),   // CV1: a night shift's morning
  expenses: (c) => [["Amount", rupees(c.amount)], ["Category", categoryLabel(c.category)], ["Spent on", c.date ? formatDay(c.date) : ""], ["Receipt", <Attachment key="r" linkTo={{ type: "expense", id: c.id }} oldText={c.receipt} empty="None" />], ["Applied", formatDay(c.appliedOn)]],   // FS1: the file, checked
  assets: (r) => [["Asset", assetTypeLabel(r.assetType)], ["Replaces", r.replacesTag], ["Applied", formatDay(r.appliedOn)]],
  salary: (p) => {
    const now = salaryFor(p.userId, Number(p.effectiveFrom.slice(0, 4)), Number(p.effectiveFrom.slice(5, 7)));
    return [["New gross", rupees(p.gross)], ["Current gross", now ? rupees(now.gross) : "No salary on file"], ["From", formatDay(p.effectiveFrom, true)], ["Proposed by", nameOf(p.enteredBy)]];
  },
  locations: (r) => {
    const current = homeOf(r.userId)[r.kind];
    return [["New address", r.place.address], ["Position", `${r.place.lat}, ${r.place.lng}`], ["Now", current ? current.address : "Not set"], ["Sent", formatDay(localDateOf(r.requestedAt))]];
  },
  profile: (r) => [...changeText(r), ...changeFromText(r).map(([l, was]) => [`${l}, now on file`, was]), ["Sent", formatDay(localDateOf(r.requestedAt))]],   // E1: sensitive values masked; CH1: the old values
  unlock: (q) => [["Failed sign-ins", String(q.attempts)], ["Locked at", new Date(q.lockedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })], ["Unlocks by itself at", new Date(q.lockedUntil).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })]],   // F2
  visitLocations: (v) => [["Where", v.siteName], ["Day", formatDay(v.date)], ["Punch", v.side === "out" ? "Check-out" : "Check-in"], ["Why no location", v.reason]],   // CV1b
  places: placeRows,   // CI2
  trips: tripRows, advances: advanceRows,   // TE1
  exits: exitRows, exitWithdrawals: withdrawalRows, planTasks: taskRows,   // OX1
  tickets: (t) => [["Ticket", ticketLabel(t.id)], ["Category", t.category], ["Priority", cap1(t.priority)], ["Status", TICKET_STATUS[t.status]], ["Due", formatDay(t.dueOn)]],   // HD1
  goals: (g) => [["Goal", g.title], ["Weight", `${g.weight} of 100`], ["Due", formatDay(g.dueOn, true)], ["Cycle", g.cycleName]],   // PM1
  reviewReopens: (r) => [["Cycle", r.cycleName]],
  appeals: (a) => [["Cycle", a.cycleName], ...(a.late ? [["Late", "Yes"]] : [])],   // PM2
  plans: (p) => [["Proposed by", p.proposedByName], ["How long", `${p.days} days`], ...(p.late ? [["Late", "Yes"]] : [])],
  visits: (v) => [["Where", v.siteName], ["Dates", v.toDate && v.toDate !== v.date ? `${formatDay(v.date)} to ${formatDay(v.toDate)}` : formatDay(v.date)], ...(v.sameDay ? [["Started", "Today, before approval"]] : [])],   // CV1
  overtime: (o) => [["Date", formatDay(o.date)], ["Shift", `${o.shiftName}, ends ${o.shiftEnd}`], ["Checked out", o.checkOut], ["Overtime", [Math.floor(o.minutes / 60) ? `${Math.floor(o.minutes / 60)} h` : "", o.minutes % 60 ? `${o.minutes % 60} min` : ""].filter(Boolean).join(" ")]],   // SH1
};
// The buttons' permission, as the inbox's rows carry it: the manager stage and salary changes go by relationship / record.
const PERMISSION = { exitWithdrawals: "exit:manage", shiftChanges: "shifts:view", swapConsents: "shifts:view", itApprovals: "it:approve", leave: "leave:approve", corrections: "attendance:approve", expenses: "expenses:approve", assets: "assets:approve", locations: "locations:review", overtime: "overtime:approve", unlock: "accounts:unlock", visits: "visits:approve", visitLocations: "visits:approve", places: "places:approve", trips: "travel:approve", advances: "travel:approve" };

export function waitingSince(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(timestamp)) / 60000));
  if (minutes < 60) return minutes <= 1 ? "Just now" : `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"}`;
}
const waitingNow = () => waitingFor(getCurrentUserId(), getCurrentRole()?.key);
export function cardState(kind, id) {
  const item = (waitingNow()[kind] ?? []).find((r) => r.id === id);
  if (item) return { item };
  if (kind === "salary" && !can("salary:view")) return { why: NOT_YOURS };
  const record = LOOKUP[kind]?.(id) ?? null;
  if (!record) return { why: GONE };
  if (record.status === "pending" || record.status === "cancelled") return { why: NOT_YOURS };
  return { why: DECIDED };
}

// ---------- the imperative API (the old module's), wired to the mounted host ----------

let host = null;   // { openCard, closeCard }: the mounted CardHost's
const connected = (node) => !!node && node.isConnected;
export const BELL_SELECTOR = ".topbar__icon-btn--dot[aria-haspopup]";
const currentBell = () => document.querySelector(BELL_SELECTOR);

// The bell's list: open or not, in one place. The bell (Topbar.jsx) draws aria-expanded from it, CardHost draws the list.
let bellOpen = false;
const bellListeners = new Set();
function setBellOpen(open) {
  if (bellOpen === open) return;
  bellOpen = open;
  bellListeners.forEach((l) => l());
}
const subscribeBell = (l) => { bellListeners.add(l); return () => bellListeners.delete(l); };
export const useBellOpen = () => useSyncExternalStore(subscribeBell, () => bellOpen);

export function openApprovalCard(kind, id, { opener = document.activeElement, more = true, refresh = null } = {}) { host?.openCard({ kind, id, opener, more, refresh }); }
export function closeApprovalCard() { host?.closeCard(); }
export function toggleBellPanel(bell) {
  if (bellOpen) { closeBellPanel(true); return; }
  if (!connected(bell)) return;
  setBellOpen(true);
}
export function closeBellPanel(focusBell) {
  if (!bellOpen) return;
  setBellOpen(false);
  if (focusBell) currentBell()?.focus();
}
export function cardOpener(node, kind, id, options = {}) {
  node.setAttribute("role", "button");
  node.setAttribute("aria-haspopup", "dialog");
  node.tabIndex = 0;
  node.dataset.card = kind;
  const open = () => openApprovalCard(kind, id, { ...options, opener: node });
  node.addEventListener("click", open);
  node.addEventListener("keydown", (e) => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); open(); });
}
export function cardLink(link, kind, id, options = {}) {
  link.setAttribute("aria-haspopup", "dialog");
  link.dataset.card = kind;
  link.addEventListener("click", (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openApprovalCard(kind, id, { ...options, opener: link });
  });
}

const CloseIcon = () => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>;
const focusables = (root) => Array.from(root.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')).filter((n) => !n.closest("[hidden]"));
// secondary (13c, ruled): More sits beside Approve, so it is a plain button and Approve stays the one primary; See all,
// alone in its footer, stays primary.
const InboxLink = ({ text, label, secondary }) => <a className={`btn${secondary ? "" : " btn--primary"} btn--sm`} href={INBOX} aria-label={label}>{text}</a>;

function Card({ card, onClose, decide }) {
  const ref = useRef(null);
  const { kind, item, why, more } = card;
  useEffect(() => { document.getElementById("approval-card-title")?.focus(); }, [card]);
  const onKeyDown = (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab") return;
    const list = focusables(ref.current);
    if (!list.length) { e.preventDefault(); return; }
    const first = list[0], last = list[list.length - 1];
    if (e.shiftKey && (document.activeElement === first || !list.includes(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const close = <button className="modal__close" type="button" aria-label="Close" onClick={onClose}><CloseIcon /></button>;
  const rows = item ? [...ROWS[kind](item), ...(STAGE[kind] ? [["Stage", STAGE[kind](item)]] : []), ["Waiting", waitingSince(SINCE[kind](item))]].filter(([, v]) => v) : [];
  const permission = item && item.stage !== "manager" ? PERMISSION[kind] : undefined;
  return (
    <div className="modal approval-card is-open" id="approval-card" role="dialog" aria-modal="true" aria-labelledby="approval-card-title" ref={ref}
      data-kind={kind} data-state={item ? "open" : why === GONE ? "gone" : why === DECIDED ? "decided" : "not-yours"}
      onClick={(e) => { if (e.target === ref.current) onClose(); }} onKeyDown={onKeyDown}>
      <div className="modal__dialog modal__dialog--sm approval-card__dialog">
        {item ? (
          <>
            <div className="modal__header">
              <div className="approval-card__who">
                <div className={avatarClass(item.userId)}>{initials(whoOf(kind, item))}</div>
                <div className="approval-card__text"><h2 className="modal__title" id="approval-card-title" tabIndex={-1}>{whoOf(kind, item)}</h2><p className="approval-card__what">{WHAT[kind](item)}</p></div>
              </div>
              {close}
            </div>
            <div className="modal__body">
              <dl className="kv">{rows.map(([l, v]) => <div className="kv__row" key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
              {item.reason && !["exits", "exitWithdrawals", "appeals", "plans", "requisitions"].includes(kind) && <div className="approval-card__reason"><h3 className="approval-card__label">Reason</h3><p>{item.reason}</p></div>}
            </div>
            <div className="modal__footer">
              {more && <InboxLink text="More" label="More in Approvals inbox" secondary />}
              {kind === "settlements" ? <a className="btn btn--primary btn--sm" id="card-settlement-open" href={settlementUrl(item.id)}>Open the settlement</a>
                : kind === "payitems" ? <a className="btn btn--primary btn--sm" id="card-payitem-open" href={`${pageUrl(PAYROLL_INPUTS)}?tab=items`}>Open the item</a>
                : kind === "requisitions" || kind === "offers" ? <a className="btn btn--primary btn--sm" id="card-rec-open" href={kind === "offers" ? offerUrl(item.id) : openingUrl(item.id)}>{kind === "offers" ? "Open the offer" : "Open the opening"}</a>
                : kind === "appeals" || kind === "plans" ? <a className="btn btn--primary btn--sm" id="card-perf-open" href={kind === "appeals" ? appealUrl(item.id) : planUrl(item.id)}>{kind === "appeals" ? "Open the appeal" : "Open the plan"}</a>
                : kind === "goals" || kind === "reviewReopens" ? <a className="btn btn--primary btn--sm" id="card-goal-open" href={kind === "goals" ? goalUrl(item.id) : reviewUrl(getCurrentUserId(), item.userId)}>{kind === "goals" ? "Open the goal" : "Open the review"}</a>
                : kind === "tickets" ? <a className="btn btn--primary btn--sm" id="card-ticket-open" href={ticketUrl(item.id)}>Open the ticket</a>
                : kind === "planTasks" ? <a className="btn btn--primary btn--sm" id="card-task-open" href={taskLink(item)}>Open the checklist</a>
                : <DecisionButtons permission={permission} labels={kind === "unlock" ? UNLOCK_FLOW.labels.buttons : kind === "swapConsents" ? SWAP_FLOW.labels.buttons : kind === "exitWithdrawals" ? WITHDRAWAL_FLOW.labels.buttons : undefined} onReject={() => decide("reject")} onApprove={() => decide("approve")} />}
            </div>
          </>
        ) : (
          <>
            <div className="modal__header"><h2 className="modal__title" id="approval-card-title" tabIndex={-1}>{why}</h2>{close}</div>
            {more && <div className="modal__footer"><InboxLink text="See all" /></div>}
          </>
        )}
      </div>
    </div>
  );
}

// What waits, newest first; a read that fails (storage that can't be read) gives null, and the list says so.
function waitingList() {
  try {
    return Object.entries(waitingNow()).flatMap(([kind, list]) => list.map((r) => ({ kind, r, since: Date.parse(SINCE[kind](r)) })))
      .sort((a, b) => b.since - a.since || b.r.id.localeCompare(a.r.id, "en", { numeric: true }));
  } catch {
    return null;
  }
}

// MG1: an item that moved up to this person, or that they cover for someone, says so first
function bellWhat(kind, r) {
  const me = getCurrentUserId(), w = WHAT[kind](r), f = itemFlags(kind, r, me);
  if (f?.escalated && f.route.previousId !== me) return <><span className="bell-panel__flag">Moved up to you: </span>{w}</>;
  const words = f?.delegated ? `Covering for ${nameOf(f.route.delegatorId)}: ${w}` : w;
  return f?.route.remind && bellOn(me, "sla-reminders") ? <><span className="bell-panel__flag" data-due-soon="">Due soon: </span>{words}</> : words;   // AD2
}

// AD2: "Counts only": one line for each kind of update instead of naming them (what waits for you and what moved up stay listed)
const COUNT_WORDS = { it: ["update on your IT requests", "updates on your IT requests"], task: ["update on your tasks", "updates on your tasks"], post: ["new announcement", "new announcements"], help: ["helpdesk update", "helpdesk updates"],
  survey: ["survey to answer", "surveys to answer"], perf: ["performance update", "performance updates"], doc: ["document to read", "documents to read"], reminder: ["reminder", "reminders"], rec: ["recruitment update", "recruitment updates"], pay: ["payroll update", "payroll updates"], wish: ["wish for you", "wishes for you"] };
function BellCounts({ counts }) {
  const shown = counts.filter(([, n]) => n > 0);
  if (!shown.length) return null;
  return (
    <>
      <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-count-title">Updates</h3></div>
      <ul className="bell-panel__list" id="bell-counts" aria-labelledby="bell-count-title">
        {shown.map(([key, n, href]) => <li key={key} data-count={key}><a className="bell-panel__item" href={href}><span className="bell-panel__text"><span className="bell-panel__name">{`${n} ${COUNT_WORDS[key][n === 1 ? 0 : 1]}`}</span></span></a></li>)}
      </ul>
    </>
  );
}

function BellPanel({ onClose }) {
  const ref = useRef(null);
  const d = useData(waitingList, []);
  const counts = useData(() => bellMode(getCurrentUserId()) === "count", []);   // AD2
  const updatesAll = useData(() => (bellOn(getCurrentUserId(), "it-requests") ? itNoticesFor(getCurrentUserId(), { unreadOnly: true }) : []), []);
  const taskUpdatesAll = useData(() => (bellOn(getCurrentUserId(), "tasks") ? taskNoticesFor(getCurrentUserId(), { unreadOnly: true }) : []), []);   // TD1: drawn only for the person they are for
  useEffect(() => { if (syncTaskNotices(Date.now())) bump(); }, []);   // TD1: when the bell opens
  const postsAll = useData(() => (bellOn(getCurrentUserId(), "announcements") ? announcementNoticesFor(getCurrentUserId(), { unreadOnly: true }) : []), []);   // SD1: new announcements meant for the person
  const nudgesAll = useData(() => (bellOn(getCurrentUserId(), "documents") ? nudgesFor(getCurrentUserId()) : []), []);   // OX1: HR asks them to read a company document
  const helpAll = useData(() => (bellOn(getCurrentUserId(), "helpdesk") ? helpdeskNoticesFor(getCurrentUserId()) : []), []);   // HD1: replies and results on helpdesk tickets
  const perfAll = useData(() => (bellOn(getCurrentUserId(), "performance") ? perfNews(getCurrentUserId()) : []), []);   // PM1: counts only
  const surveysAll = useData(() => (bellOn(getCurrentUserId(), "surveys") ? surveysWaiting(getCurrentUserId()) : 0), []);   // EN1: one counted line
  const recAll = useData(() => recNews(getCurrentUserId()), []);   // RC1: interviews, scorecards due, decisions
  const payAll = useData(() => payNews(getCurrentUserId()), []);   // PY2: failed payments, approved settlements
  const reminders = useData(() => (bellOn(getCurrentUserId(), "reminders") ? reminderCount(getCurrentUserId()) : 0), []);
  const wishesAll = useData(() => wishNews(getCurrentUserId()), []);   // CE1
  const wishes = counts ? 0 : wishesAll;
  const pick = (list) => (counts ? [] : list);
  const updates = pick(updatesAll), taskUpdates = pick(taskUpdatesAll), posts = pick(postsAll), nudges = pick(nudgesAll), help = pick(helpAll), perf = pick(perfAll), rec = pick(recAll), pay = pick(payAll), surveys = counts ? 0 : surveysAll;
  const inbox = useData(() => canOpenPage("requests/approvals-inbox.html"), []);
  const moved = useData(() => movedUpNotices(getCurrentUserId(), { unreadOnly: true }), []);   // MG1: their own requests that moved up a step
  // FIN (F27, 28): the decisions on their own requests (read once, data/decisionNotices.js), what moved up, IT, tasks and helpdesk, as one feed
  const decided = useData(() => decisionNotices(getCurrentUserId(), { unreadOnly: true }), []);
  const me = getCurrentUserId();
  const nudged = useData(() => remindersFor(getCurrentUserId(), { unreadOnly: true }), []);   // RD1 (F3): attendance reminders (in-app only)
  const feedItems = [
    ...pick(nudged).map((n) => ({ key: `ar-${n.id}`, cat: "attendance", text: `Reminder from ${n.byName}: you haven't checked in yet today.`, at: n.at, href: pageUrl("attendance/my-attendance.html"), attrs: { "data-attendance-reminder": n.id }, onRead: () => { markReminderRead(me, n.id); bump(); } })),
    ...decided.map((n) => ({ key: n.key, cat: n.cat, text: n.text, at: n.at, href: n.page, attrs: { "data-decision-notice": n.key }, onRead: () => { markMovedRead(me, n.key); bump(); } })),
    ...moved.map((n) => ({ key: n.key, cat: "other", text: `${n.text}.`, at: null, href: n.page, attrs: { "data-moved-notice": n.key }, onRead: () => { markMovedRead(me, n.key); bump(); } })),
    ...updates.map((n) => ({ key: `it-${n.id}`, cat: "assets", text: itNoticeSentence(me, n), at: n.at, href: `${pageUrl(IT_REQUEST)}?id=${n.requestId}`, attrs: { "data-notice": n.id }, onRead: () => { markNoticeRead(me, n.id); bump(); } })),
    ...taskUpdates.map((n) => ({ key: `task-${n.id}`, cat: "tasks", text: `${n.personal ? "Personal task" : "Work task"}: ${n.text}`, at: n.at, href: pageUrl(MY_TODO), attrs: { "data-task-notice": n.id }, onRead: () => { markTaskNoticeRead(me, n.id); bump(); } })),
    ...help.map((n) => ({ key: `hd-${n.id}`, cat: "helpdesk", text: helpdeskNoticeSentence(n, ticketLabel(n.ticketId)) ?? `${ticketLabel(n.ticketId)}, ${n.subject}: ${(NOTICE[n.kind] ?? n.kind).toLowerCase()}.`, at: n.at, href: ticketUrl(n.ticketId), attrs: { "data-ticket-notice": n.ticketId }, onRead: () => { markTicketRead(me, n.ticketId); bump(); } })),
  ].sort((a, b) => String(b.at ?? "9").localeCompare(String(a.at ?? "9")));
  useEffect(() => { if (syncAnnouncementNotices(getCurrentUserId(), Date.now())) bump(); }, []);   // SD1: made lazily, once per person and post
  const [pos] = useState(() => {
    const box = currentBell()?.getBoundingClientRect();
    return box ? { "--bell-top": `${Math.round(box.bottom + 6)}px`, "--bell-right": `${Math.max(8, Math.round(document.documentElement.clientWidth - box.right))}px` } : {};
  });
  useEffect(() => { document.getElementById("bell-panel-title")?.focus(); }, []);
  return (
    <div className="bell-panel" id="bell-panel" role="dialog" aria-labelledby="bell-panel-title" ref={ref} style={pos}
      onClick={(e) => { if (e.target === ref.current) onClose(true); }}
      onKeyDown={(e) => { if (e.key !== "Escape") return; e.preventDefault(); e.stopPropagation(); onClose(true); }}
      onBlur={(e) => { if (e.relatedTarget && !ref.current.contains(e.relatedTarget) && !e.relatedTarget.closest?.(BELL_SELECTOR)) onClose(false); }}>
      <div className="bell-panel__sheet">
        <div className="bell-panel__header"><h2 className="bell-panel__title" id="bell-panel-title" tabIndex={-1}>Waiting for you</h2></div>
        {d === null ? <p className="bell-panel__empty" role="status">What's waiting couldn't be read. Reload the page to try again.</p> : d.length ? (
          <ul className="bell-panel__list">
            {d.slice(0, BELL_SHOWN).map(({ kind, r }) => (
              <li key={`${kind}-${r.id}`}>
                <button className="bell-panel__item" type="button" aria-haspopup="dialog" data-card={kind} onClick={() => openApprovalCard(kind, r.id, { opener: currentBell() })}>
                  <span className={`${avatarClass(r.userId)} avatar--sm`}>{initials(nameOf(r.userId))}</span>
                  <span className="bell-panel__text"><span className="bell-panel__name">{whoOf(kind, r)}</span><span className="bell-panel__what">{bellWhat(kind, r)}</span></span>
                  <span className="bell-panel__when">{waitingSince(SINCE[kind](r))}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <EmptyLine className="bell-panel__empty">Nothing is waiting for you.</EmptyLine>}
        {!counts && <UpdatesFeed today={todayLocal()} items={feedItems} />}{/* FIN (F27, 28): one feed of updates on their own things */}
        {posts.length > 0 && (
          <>
            <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-post-title">Announcements</h3></div>
            <ul className="bell-panel__list" id="bell-post-updates" aria-labelledby="bell-post-title">
              {/* OX1: a count only: the posts themselves are on the dashboard and the Announcements page */}
              <li data-post-count={posts.length}>
                <a className="bell-panel__item" href={pageUrl(ANNOUNCEMENTS)}>
                  <span className="bell-panel__text"><span className="bell-panel__name">{`${posts.length} new ${posts.length === 1 ? "announcement" : "announcements"}`}</span><span className="bell-panel__what">Open Announcements to read</span></span>
                </a>
              </li>
            </ul>
          </>
        )}
        {surveys > 0 && (
          <ul className="bell-panel__list" id="bell-surveys"><li data-surveys={surveys}><a className="bell-panel__item" href={`${pageUrl(ENGAGEMENT)}?tab=surveys`}><span className="bell-panel__text"><span className="bell-panel__name">{`${surveys} ${surveys === 1 ? "survey" : "surveys"} to answer`}</span></span></a></li></ul>
        )}
        {perf.length > 0 && (
          <>
            <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-perf-title">Performance</h3></div>
            <ul className="bell-panel__list" id="bell-perf" aria-labelledby="bell-perf-title">
              {perf.map((n) => (
                <li key={n.key} data-perf={n.key}><a className="bell-panel__item" href={`${pageUrl(PERFORMANCE)}?${n.query}`}><span className="bell-panel__text"><span className="bell-panel__name">{n.text}</span></span></a></li>
              ))}
            </ul>
          </>
        )}
        {nudges.length > 0 && (
          <>
            <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-doc-title">Documents to read</h3></div>
            <ul className="bell-panel__list" id="bell-doc-updates" aria-labelledby="bell-doc-title">
              {nudges.slice(0, BELL_SHOWN).map((n) => (
                <li key={n.id} data-doc-nudge={n.id}>
                  <a className="bell-panel__item" href={pageUrl(DOCUMENTS)} onClick={() => { markNudgeRead(getCurrentUserId(), n.id); bump(); }}>
                    <span className="bell-panel__text"><span className="bell-panel__name">{n.title}</span><span className="bell-panel__what">HR asks you to read and acknowledge it</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        {rec.length > 0 && (
          <>
            <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-rec-title">Recruitment</h3></div>
            <ul className="bell-panel__list" id="bell-rec-updates" aria-labelledby="bell-rec-title">
              {rec.slice(0, BELL_SHOWN).map((n) => (
                <li key={n.key} data-rec-notice={n.key}>
                  <a className="bell-panel__item" href={n.to} onClick={() => { if (markRecNoticeRead(getCurrentUserId(), n.key)) bump(); }}>
                    <span className="bell-panel__text"><span className="bell-panel__name">{n.text}</span><span className="bell-panel__what">{n.date ? `${formatDay(n.date, true)}, ${n.time}` : n.about}</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        {pay.length > 0 && (
          <>
            <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-pay-title">Payroll</h3></div>
            <ul className="bell-panel__list" id="bell-pay-updates" aria-labelledby="bell-pay-title">
              {pay.slice(0, BELL_SHOWN).map((n) => (
                <li key={n.key} data-pay-notice={n.key}>
                  <a className="bell-panel__item" href={n.to} onClick={() => { if (markPayNoticeRead(getCurrentUserId(), n.key)) bump(); }}>
                    <span className="bell-panel__text"><span className="bell-panel__name">{settlementNoticeSentence(n)}</span><span className="bell-panel__what">{n.about}</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        {wishes > 0 && (
          <>
            <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-wish-title">Celebrations</h3></div>
            <ul className="bell-panel__list" id="bell-wishes" aria-labelledby="bell-wish-title">
              <li data-wishes={wishes}>
                <a className="bell-panel__item" href={pageUrl(getCurrentRole()?.landing ?? "dashboard/employee.html")}>
                  <span className="bell-panel__text"><span className="bell-panel__name">{`${wishes} ${wishes === 1 ? "wish" : "wishes"} for you`}</span><span className="bell-panel__what">Open your dashboard to read them</span></span>
                </a>
              </li>
            </ul>
          </>
        )}
        {counts && <BellCounts counts={[["it", updatesAll.length, pageUrl(IT_MINE)], ["task", taskUpdatesAll.length, pageUrl(MY_TODO)], ["post", postsAll.length, pageUrl(ANNOUNCEMENTS)], ["help", helpAll.length, pageUrl(HELP)],
          ["survey", surveysAll, `${pageUrl(ENGAGEMENT)}?tab=surveys`], ["perf", perfAll.length, pageUrl(PERFORMANCE)], ["doc", nudgesAll.length, pageUrl(DOCUMENTS)], ["rec", recAll.length, recAll[0]?.to ?? pageUrl(MY_INTERVIEWS)], ["pay", payAll.length, payAll[0]?.to ?? pageUrl("payroll/payslips.html")], ["reminder", reminders, pageUrl(getCurrentRole()?.landing ?? "account/my-profile.html")], ["wish", wishesAll, pageUrl(getCurrentRole()?.landing ?? "dashboard/employee.html")]]} />}
        {!counts && reminders > 0 && <BellReminders userId={getCurrentUserId()} shown={BELL_SHOWN} />}{/* CH1: HR's (and a manager's team) reminders */}
        {inbox && <div className="bell-panel__footer"><InboxLink text="See all" /></div>}
      </div>
    </div>
  );
}

// Mounted once by the shell: holds the open card and the bell's list, and draws them on <body>.
// FIN (A4): the approvals waiting for the person, right under the dashboard's greeting: the first `shown` (3), each decided in place (the
// decision card opens over the dashboard, as from the bell), and a link to all of them. Drawn only when something waits.
export function WaitingTop({ shown = 3, inbox }) {
  const d = useData(waitingList, []);
  if (!d || !d.length) return null;
  return (
    <section className="dh-panel fin-waiting" id="dash-waiting" aria-labelledby="dash-waiting-title">
      <header className="dh-panel__head">
        <h2 className="dh-h2" id="dash-waiting-title">Waiting for your decision</h2>
        <span className="dom-chip dh-chip" data-dom="approvals" id="dash-waiting-count">{d.length}</span>
        <Link className="dh-panel__link" to={inbox} id="dash-waiting-all">{d.length > shown ? `All ${d.length} approvals` : "Approvals"}</Link>
      </header>
      <ul className="fin-waiting__list">
        {d.slice(0, shown).map(({ kind, r }) => (
          <li key={`${kind}-${r.id}`} className="fin-waiting__item" data-waiting-item={kind}>
            <span className={`${avatarClass(r.userId)} avatar--sm`} aria-hidden="true">{initials(whoOf(kind, r) ?? "")}</span>
            <span className="fin-waiting__text"><span className="fin-waiting__name">{whoOf(kind, r)}</span><span className="fin-waiting__what">{bellWhat(kind, r)}</span></span>
            <span className="fin-waiting__when">{waitingSince(SINCE[kind](r))}</span>
            <button className="ds-btn ds-btn--sm ds-btn--primary" type="button" aria-haspopup="dialog" data-card={kind} data-decide-inline=""
              onClick={(e) => openApprovalCard(kind, r.id, { opener: e.currentTarget, refresh: bump })}>Review<span className="visually-hidden">: {whoOf(kind, r)}</span></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CardHost() {
  const [card, setCard] = useState(null);   // { kind, id, item, why, more }
  const open = useBellOpen();
  const { pathname } = useLocation();
  const opened = useRef({ opener: null, refresh: null, stale: false, width: 0 });
  const flows = { exits: useDecision(EXIT_FLOW), exitWithdrawals: useDecision(WITHDRAWAL_FLOW), shiftChanges: useDecision(SHIFT_FLOW), swapConsents: useDecision(SWAP_FLOW), itApprovals: useDecision(IT_FLOW), leave: useDecision(LEAVE_FLOW), corrections: useDecision(CORRECTION_FLOW), expenses: useDecision(EXPENSE_FLOW), assets: useDecision(ASSET_FLOW), salary: useDecision(SALARY_FLOW), locations: useDecision(LOCATION_FLOW), profile: useDecision(PROFILE_FLOW), overtime: useDecision(OVERTIME_FLOW), unlock: useDecision(UNLOCK_FLOW), visits: useDecision(VISIT_FLOW), visitLocations: useDecision(VISIT_LOCATION_FLOW), places: useDecision(PLACE_FLOW), trips: useDecision(TRIP_FLOW), advances: useDecision(ADVANCE_FLOW) };
  const focusBack = () => {
    const back = connected(opened.current.opener) ? opened.current.opener : currentBell();
    back?.focus?.();
  };
  const closeBell = closeBellPanel;
  const closeCard = ({ focus = true } = {}) => {
    setCard((c) => {
      if (!c) return c;
      if (opened.current.stale && opened.current.refresh) opened.current.refresh();
      if (focus) setTimeout(focusBack);
      return null;
    });
  };
  // The imperative API's target: the latest render's functions, registered once this host is in the page. A host that
  // unmounts clears it only while it is still its own (the next page's host has registered by then).
  const api = useRef(null);
  api.current = {
    openCard: ({ kind, id, opener, more, refresh }) => {
      closeBell(false);
      const { item, why } = cardState(kind, id);
      opened.current = { ...opened.current, opener, refresh, stale: !item };
      setCard({ kind, id, item, why, more });
    },
    closeCard: () => closeCard(),
  };
  useLayoutEffect(() => {
    const mine = { openCard: (a) => api.current.openCard(a), closeCard: () => api.current.closeCard() };
    host = mine;
    return () => { if (host === mine) host = null; setBellOpen(false); };
  }, []);
  // a new page closes the list and the card (focus stays with the new page)
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    closeBell(false);
    closeCard({ focus: false });
  }, [pathname]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the list: a press outside it (and outside the bell, whose own click toggles it), Esc anywhere, or a new width closes
  // it (Chrome for Android's height-only resizes don't)
  useEffect(() => {
    if (!open) return undefined;
    opened.current.width = window.innerWidth;
    const onDown = (e) => {
      if (document.getElementById("bell-panel")?.contains(e.target) || e.target.closest?.(BELL_SELECTOR)) return;
      closeBell(false);
    };
    const onKey = (e) => { if (e.key === "Escape") { e.preventDefault(); closeBell(true); } };
    const onResize = () => { if (window.innerWidth !== opened.current.width) closeBell(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [open]);

  // Approve / Reject from the card: it closes as either starts; focus comes back when it's done or answered no.
  const decide = async (which) => {
    const { kind, item } = card;
    const flow = flows[kind];
    closeCard({ focus: false });
    if (which === "approve") { await flow.approve(item); setTimeout(focusBack); }
    else flow.reject(item, () => setTimeout(focusBack));
  };
  return (
    <>
      {open && createPortal(<BellPanel onClose={closeBell} />, document.body)}
      {card && createPortal(<Card card={card} onClose={() => closeCard()} decide={decide} />, document.body)}
      {Object.values(flows).map((f, i) => <span key={i} style={{ display: "contents" }}>{f.modal}</span>)}
    </>
  );
}
