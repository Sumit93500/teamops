// Approvals (pages/requests/approvals-inbox.html + assets/js/pages/approvals-inbox.js), ported (round 13a): a personal inbox,
// for anyone signed in, showing what waits for them: leave requests, attendance corrections, expense claims, asset requests
// and (with salary:view) salary changes, from ui/waiting.js and the stores, with the old page's sample rows (role change,
// purchase order, backup restore) for approvals:view only, their buttons placeholders. Pending / Approved / Rejected with
// counts, the type filter, the stats, who approves what, and Recently decided. A pending row's title opens the approval card
// (without More); Approve / Reject go through the same flows as the other pages (Decision.jsx). Components: Table, Tabs,
// StatCard, Badge, DecisionButtons, NotBuilt; the card is still ui/approval-card.js (its React rewrite is round 13b).
// L4: HR (users:edit, without locations:review) also gets a read-only Location changes tab: every home location change,
// its status, who asked, when, and who decided. No buttons and no count: only an Admin decides them, so nothing there is
// counted as waiting for HR (the stat, the sidebar count and the bell stay as they were).
import { useState } from "react";
import { Link } from "react-router-dom";
import { CategoryTabs, categoryOf } from "../ui/requestCats.jsx";   // FIN (B6)
import { CancellationsCard } from "../ui/cancelRequest.jsx";   // FIN (C15)
import { can } from "../../../assets/js/core/rbac.js";
import { getUser } from "../../../assets/js/data/store.js";
import { allRequests, decidedBy } from "../../../assets/js/data/leave-store.js";
import { allRegularizations } from "../../../assets/js/data/attendance-store.js";
import { dayNumber, isoFromDayNumber } from "../../../assets/js/data/holidays.js";
import { expenseDecisionsBy, managesAnyone } from "../../../assets/js/data/expenses-store.js";
import { EXPENSE_POLICY } from "../../../assets/js/data/expenses.js";
import { STAGE_NAME, categoryLabel, chainText } from "../../../assets/js/ui/expense-view.js";
import { assetRequestDecisionsBy } from "../../../assets/js/data/asset-requests-store.js";
import { STAGE_NAME as ASSET_STAGE_NAME, requestTitle as assetRequestTitle } from "../../../assets/js/ui/asset-request-view.js";
import { assetTypeLabel } from "../../../assets/js/ui/inventory-view.js";
import { salaryFor, salaryProposals } from "../../../assets/js/data/payroll-store.js";
import { todayIso, formatDay, formatDays, requestDates, typeLabel, initials, avatarClass, decisionOf, localDateOf, nameOf } from "../../../assets/js/ui/leave-view.js";
import { correctionDetails } from "../../../assets/js/ui/attendance-view.js";
import { waitingFor, waitingCount } from "../data/waiting.js";
import { allLocationChanges } from "../../../assets/js/data/locations-store.js";
import { allProfileChanges, changeText } from "../../../assets/js/data/employee-record.js";
import { openApprovalCard } from "../ui/ApprovalCard.jsx";
import Frame from "../ui/Frame.jsx";
import Table from "../components/Table.jsx";
import { StatStrip, StatCard, Badge, Tabs, NotBuilt } from "../components/Basics.jsx";
import { useDecision, LEAVE_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, ASSET_FLOW, SALARY_FLOW, LOCATION_FLOW, PROFILE_FLOW, OVERTIME_FLOW, UNLOCK_FLOW, VISIT_FLOW, VISIT_LOCATION_FLOW, IT_FLOW, SHIFT_FLOW, SWAP_FLOW, shiftWords, DecisionButtons } from "../components/Decision.jsx";
import { isDayFix, kindLabel, timesText } from "../../../assets/js/data/attendance-requests.js";   // AT1
import { shiftRequestsVisibleTo } from "../../../assets/js/data/shift-requests.js";   // AT1
import { allUnlockRequests } from "../../../assets/js/data/unlock-requests.js";   // F2
import { allVisits } from "../../../assets/js/data/visits-store.js";   // CV1
import { itDecidedBy, needsBreakGlass } from "../../../assets/js/data/it-desk.js";   // IT2
import { TYPES as IT_TYPES, BREAK_GLASS_MIN } from "../../../assets/js/data/it-rules.js";
import { allOvertimeDecisions, overtimeItem } from "../../../assets/js/data/overtime-store.js";
import { PLACE_FLOW, placeTitle, placeDetails } from "../ui/places.jsx";   // CI2
import { TRIP_FLOW, ADVANCE_FLOW, tripTitle, tripDetails, advanceTitle, advanceDetails } from "../ui/travel.jsx";   // TE1
import { allTrips } from "../../../assets/js/data/travel.js";   // CH1 (A1)
import { allAdvances } from "../../../assets/js/data/advances.js";
import { decidedExits } from "../../../assets/js/data/exits.js";   // OX1
import { EXIT_FLOW, WITHDRAWAL_FLOW, exitTitle, exitDetails, withdrawalTitle, withdrawalDetails, taskTitle, taskDetails, taskLink } from "../ui/exitflow.jsx";
import { otText } from "../ui/shifts.jsx";
import { RouteFlags, FlagChips, DelegationCard, RulesCard, HandedOnCard, flagWords } from "../ui/approvals.jsx";   // MG1
import { itemFlags, handedOnFor } from "../data/approvalRoutes.js";
import { StatusBadge } from "../ui/leave.jsx";
import { statusRank } from "../components/StatusPill.jsx";
import { ticketUrl } from "../ui/helpdesk.jsx";   // HD1
import { ticketLabel } from "../../../assets/js/data/helpdesk.js";   // FT1
import { goalUrl, reviewUrl, appealUrl, planUrl } from "../ui/performance.jsx";   // PM1
import { openingUrl, offerUrl } from "../ui/rec-parts.jsx";   // RC1
import { decidedRequisitions } from "../../../assets/js/data/rec-requisitions.js";
import { offersFor } from "../../../assets/js/data/rec-offers.js";
import { payItemsDecidedBy } from "../../../assets/js/data/pay-items.js";   // PY1
import { settlementsDecidedBy } from "../../../assets/js/data/settlements.js";   // PY2
import { settlementUrl } from "../data/payNews.js";
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { PAYROLL_INPUTS } from "../routes.js";
import { rupees } from "../ui/payroll.jsx";
import { useData, useSession, useCan } from "../data/hooks.js";
import { countText } from "../data/counts.js";   // F2: one counter wording
import { bump } from "../data/bus.js";
import { pageUrl } from "../routes.js";
import { useUrlFollow } from "../components/TileLink.jsx";   // QA-FIX2: ?tab= and ?type= (a dashboard tile's view)
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select

const PAGE = "requests/approvals-inbox.html";
const DAY_MS = 24 * 60 * 60 * 1000;
const TABS = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Denied"]];   // RT2: Denied
const LOC_TAB = ["locations-view", "Location changes"];   // L4: HR's read-only tab
const HISTORY_TAB = ["history", "Approved and rejected"];   // FIN (B9): who, when, decision and reason, with Export
// FIN (B9): who decided a row and why, from its record: the last approve or reject entry in its history (leave, corrections, claims, assets,
// trips, advances, exits), else the record's decidedBy and note; else the viewer (the inbox lists only what they decided or may see)
const DECIDED = /^(approved|rejected|denied)$/;
function decisionEntry(r) {
  const rec = r.record ?? {};
  const hist = Array.isArray(rec.history) ? rec.history : Array.isArray(rec.claim?.history) ? rec.claim.history : [];
  const e = [...hist].reverse().find((h) => DECIDED.test(String(h.decision ?? h.what ?? h.action ?? "")));
  if (e) return { by: e.byUserId ?? e.byId ?? e.by ?? null, note: e.note ?? e.reason ?? "" };
  return { by: rec.decidedBy ?? rec.decision?.byUserId ?? null, note: rec.decisionNote ?? rec.note ?? rec.decision?.note ?? "" };
}
const TYPES = ["Access", "Purchase", "System", "Leave", "Attendance", "Shift", "Expense", "Asset", "Salary", "Location", "Profile", "Overtime", "Sign-in", "Visit", "IT", "Trip", "Advance", "Exit", "Task", "Helpdesk", "Goal", "Review", "Appeal", "Plan", "Opening", "Offer", "Pay item", "Settlement"];   // AT1: Shift   // E1: Profile, bank and tax changes; SH1: Overtime
const STATS = [["Waiting for you", 3, "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2"], ["Approved this week", 2, "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6"],
  ["Denied this week", 4, "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9 9l6 6M15 9l-6 6"], ["Average response", 1, "M4 20V10M10 20V4M16 20v-7M22 20H2"]];
// The old page's sample rows (data-static in its HTML): pending ones wait for nobody, their buttons are placeholders.
const SAMPLE_PENDING = [
  { type: "access", av: "avatar avatar--1", ini: "RC", title: "Role change: an employee", badge: "Access", by: "An HR Manager", details: "Employee to Team Lead", when: "2 hours" },
  { type: "purchase", av: "avatar avatar--3", ini: "PO", title: "Purchase order PO-2291", badge: "Purchase", by: "An Admin", details: "₹9,75,000, TechNova", when: "1 day" },
  { type: "system", av: "avatar avatar--4", ini: "BR", title: "Backup restore request", badge: "System", by: "An Admin", details: "Backup of 14 Sep, 1.2 GB", when: "3 hours" },
];
const SAMPLE_DECIDED = [
  { type: "access", status: "approved", date: "2026-09-16", title: "Role change: an employee", badge: "Access", by: "An HR Manager", when: "16 Sep" },
  { type: "system", status: "rejected", date: "2026-09-11", title: "Backup restore request", badge: "System", by: "An Admin", when: "11 Sep" },
];

function waitingSince(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(timestamp)) / 60000));
  if (minutes < 60) return minutes <= 1 ? "Just now" : `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"}`;
}
const leaveTitle = (r) => `Leave: ${nameOf(r.userId)}, ${requestDates(r)}`;
const correctionTitle = (r) => `Regularization: ${nameOf(r.userId)}, ${formatDay(r.date)}`;
const expenseTitle = (c) => `Expense: ${nameOf(c.userId)}, ${rupees(c.amount)}`;
const assetTitle = (r) => `Asset: ${nameOf(r.userId)}, ${assetTypeLabel(r.assetType).toLowerCase()}`;
const salaryTitle = (p) => `Salary: ${nameOf(p.userId)}, ${rupees(p.gross)}`;
const locationTitle = (r) => `Home location: ${nameOf(r.userId)}, ${r.kind}`;
const decisionDate = (r) => localDateOf(decisionOf(r).at);
const reachedAt = (claim, entry) => claim.history[claim.history.indexOf(entry) - 1]?.at ?? claim.history[0].at;

// Everything the page shows, read from the stores for this person (approvals-inbox.js's lists).
function readInbox(userId, role) {
  const user = getUser(userId);
  const allLeave = can("leave:approve"), allCorrections = can("attendance:approve"), showSalary = can("salary:view");
  const waiting = user ? waitingFor(userId, role) : { leave: [], corrections: [], expenses: [], assets: [], salary: [], locations: [], profile: [], overtime: [], unlock: [], visits: [], visitLocations: [], itApprovals: [], shiftChanges: [], swapConsents: [], places: [], trips: [], advances: [], exits: [], exitWithdrawals: [], planTasks: [], tickets: [], goals: [], reviewReopens: [], appeals: [], plans: [], requisitions: [], offers: [], payitems: [], settlements: [] };
  const asDecidedBy = (request) => {
    const i = request.history.map((h) => h.byUserId === userId && (h.decision === "approved" || h.decision === "rejected")).lastIndexOf(true);
    return i < 0 ? null : { ...request, status: request.history[i].decision, history: request.history.slice(0, i + 1) };
  };
  const byDecision = (a, b) => decisionOf(b).at.localeCompare(decisionOf(a).at);
  const leavePending = [...waiting.leave].sort((a, b) => a.appliedOn.localeCompare(b.appliedOn) || a.id.localeCompare(b.id));
  const leaveDecided = (s) => (allLeave ? allRequests().filter((r) => r.status === s) : allRequests().map(asDecidedBy).filter((r) => r?.status === s)).sort(byDecision);
  const corrPending = [...waiting.corrections].sort((a, b) => a.appliedOn.localeCompare(b.appliedOn) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const corrDecided = (s) => (allCorrections ? allRegularizations().filter((r) => r.status === s) : allRegularizations().map(asDecidedBy).filter((r) => r?.status === s)).sort(byDecision);
  const expPending = [...waiting.expenses].sort((a, b) => a.appliedOn.localeCompare(b.appliedOn) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const expDecided = (d) => (user ? expenseDecisionsBy(userId) : []).filter((x) => x.entry.decision === d);
  const assetPending = [...waiting.assets].sort((a, b) => a.appliedOn.localeCompare(b.appliedOn) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const assetDecided = (d) => (user ? assetRequestDecisionsBy(userId) : []).filter((x) => x.entry.decision === d);
  const salaryPending = [...waiting.salary].sort((a, b) => a.enteredAt.localeCompare(b.enteredAt) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const salaryDecided = (s) => (showSalary && user ? salaryProposals() : []).filter((p) => p.status === s && p.decidedBy !== p.enteredBy && (p.decidedBy === userId || p.enteredBy === userId))
    .sort((a, b) => b.decidedAt.localeCompare(a.decidedAt) || b.id.localeCompare(a.id, "en", { numeric: true }));
  const salaryByMe = (s) => salaryDecided(s).filter((p) => p.decidedBy === userId);
  const locPending = [...waiting.locations].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const locDecided = (s) => (user ? allLocationChanges() : []).filter((r) => r.status === s && r.decidedBy === userId && r.userId !== userId)
    .sort((a, b) => b.decidedAt.localeCompare(a.decidedAt) || b.id.localeCompare(a.id, "en", { numeric: true }));
  // E1: bank and tax changes, waiting for this person (Finance, HR, Admin) and the ones they decided
  const profPending = [...(waiting.profile ?? [])].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const profDecided = (s) => (user ? allProfileChanges() : []).filter((r) => r.status === s && r.decidedBy === userId)
    .sort((a, b) => b.decidedAt.localeCompare(a.decidedAt) || b.id.localeCompare(a.id, "en", { numeric: true }));

  // The inbox rows: { type, kind, id, userId, title, badge, by, details, when, pending, record, permission } or a sample { sample }.
  const leaveRow = (r) => ({ type: "leave", kind: "leave", id: r.id, userId: r.userId, title: leaveTitle(r), badge: "Leave", by: nameOf(r.userId), details: `${typeLabel(r.type)}, ${formatDays(r.days)}`,
    when: r.status === "pending" ? waitingSince(r.history[0].at) : formatDay(decisionDate(r)), pending: r.status === "pending", record: r, permission: r.stage === "manager" ? undefined : "leave:approve" });
  const corrRow = (r) => ({ type: "attendance", kind: "corrections", id: r.id, userId: r.userId, title: correctionTitle(r), badge: "Attendance", by: nameOf(r.userId), details: isDayFix(r) ? `${kindLabel(r)}, ${timesText(r)}` : correctionDetails(r),
    when: r.status === "pending" ? waitingSince(r.history[0].at) : formatDay(decisionDate(r)), pending: r.status === "pending", record: r, permission: r.stage === "manager" ? undefined : "attendance:approve" });
  const expRow = (c, decided = null) => {
    let details;
    if (decided) details = `${categoryLabel(c.category)}, you ${decided.decision} it at the ${STAGE_NAME[decided.stage]} stage`;
    else {
      details = `${c.late ? "Late claim. " : ""}${categoryLabel(c.category)}, ${STAGE_NAME[c.stage]} stage`;   // FIN (C16): late, for the approver
      const earlier = c.history.find((h) => h.byUserId === userId && h.decision === "approved" && h.stage !== c.stage);
      if (earlier) details += `. You approved it at the ${STAGE_NAME[earlier.stage]} stage on ${formatDay(localDateOf(earlier.at))}`;
    }
    return { type: "expense", kind: "expenses", id: c.id, userId: c.userId, title: expenseTitle(c), badge: "Expense", by: nameOf(c.userId), details, attrs: { "data-claim-id": c.id },
      when: decided ? formatDay(localDateOf(decided.at)) : waitingSince(c.history.at(-1).at), pending: !decided, record: c, permission: c.stage === "manager" ? undefined : "expenses:approve" };
  };
  const assetRow = (r, decided = null) => {
    let details;
    if (decided) details = `${assetRequestTitle(r)}, you ${decided.decision} it at the ${ASSET_STAGE_NAME[decided.stage]} stage`;
    else {
      details = `${assetRequestTitle(r)}, ${ASSET_STAGE_NAME[r.stage]} stage`;
      const earlier = r.history.find((h) => h.byUserId === userId && h.decision === "approved" && h.stage !== r.stage);
      if (earlier) details += `. You approved it at the ${ASSET_STAGE_NAME[earlier.stage]} stage on ${formatDay(localDateOf(earlier.at))}`;
    }
    return { type: "asset", kind: "assets", id: r.id, userId: r.userId, title: assetTitle(r), badge: "Asset", by: nameOf(r.userId), details, attrs: { "data-request-id": r.id },
      when: decided ? formatDay(localDateOf(decided.at)) : waitingSince(r.history.at(-1).at), pending: !decided, record: r, permission: r.stage === "manager" ? undefined : "assets:approve" };
  };
  const salaryRow = (p) => {
    const from = `From ${formatDay(p.effectiveFrom, true)}`;
    let details;
    if (p.status === "pending") {
      const now = salaryFor(p.userId, Number(p.effectiveFrom.slice(0, 4)), Number(p.effectiveFrom.slice(5, 7)));
      details = `${from}, now ${now ? rupees(now.gross) : "no salary on file"}`;
    } else {
      const note = p.status === "rejected" ? p.history.at(-1)?.note ?? "" : "";
      details = `${from}, ${p.decidedBy === userId ? "you" : nameOf(p.decidedBy)} ${p.status} it${note ? `: ${note}` : ""}`;
    }
    return { type: "salary", kind: "salary", id: p.id, userId: p.userId, title: salaryTitle(p), badge: "Salary", by: nameOf(p.enteredBy), details, attrs: { "data-proposal-id": p.id },
      when: p.status === "pending" ? waitingSince(p.enteredAt) : formatDay(localDateOf(p.decidedAt)), pending: p.status === "pending", record: p, permission: undefined };
  };
  const locRow = (r) => ({ type: "location", kind: "locations", id: r.id, userId: r.userId, title: locationTitle(r), badge: "Location", by: nameOf(r.userId),
    details: r.status === "rejected" && r.note ? `${r.place.address}: ${r.note}` : r.place.address, attrs: { "data-change-id": r.id },
    when: r.status === "pending" ? waitingSince(r.requestedAt) : formatDay(localDateOf(r.decidedAt)), pending: r.status === "pending", record: r, permission: "locations:review" });
  const profTitle = (r) => `Bank and tax change: ${nameOf(r.userId)}`;
  const profRow = (r) => ({ type: "profile", kind: "profile", id: r.id, userId: r.userId, title: profTitle(r), badge: "Profile", by: nameOf(r.userId),
    details: `${changeText(r).map(([l, v]) => `${l}: ${v}`).join("; ")}${r.status === "rejected" && r.note ? `. ${r.note}` : ""}`, attrs: { "data-profile-change": r.id },
    when: r.status === "pending" ? waitingSince(r.requestedAt) : formatDay(localDateOf(r.decidedAt)), pending: r.status === "pending", record: r, permission: undefined });
  // SH1: overtime waiting for this person (a manager; HR or an Admin for people without one) and the days they decided
  const otPending = [...(waiting.overtime ?? [])].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt) || a.id.localeCompare(b.id));
  const otDecided = (s) => (user ? allOvertimeDecisions() : []).filter((x) => x.status === s && x.by === userId).map((x) => ({ ...overtimeItem(`OT:${x.userId}:${x.date}`), decision: x }))
    .sort((a, b) => b.decision.at.localeCompare(a.decision.at));
  const otTitle = (o) => `Overtime: ${nameOf(o.userId)}`;
  const otRow = (o) => ({ type: "overtime", kind: "overtime", id: o.id, userId: o.userId, title: otTitle(o), badge: "Overtime", by: nameOf(o.userId),
    details: `${formatDay(o.date)}: ${otText(o.minutes)} on ${o.shiftName}, out at ${o.checkOut}${o.status === "rejected" && o.decision?.note ? `. ${o.decision.note}` : ""}`, attrs: { "data-overtime": o.id },
    when: o.status === "pending" ? waitingSince(o.requestedAt) : formatDay(localDateOf(o.decision.at)), pending: o.status === "pending", record: o, permission: "overtime:approve" });
  // F2: locked accounts waiting for the Admin (Unlock now / Dismiss) and the ones this Admin resolved
  const timeOf = (ms) => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const ulPending = [...(waiting.unlock ?? [])];
  const ulDecided = (s) => (user ? allUnlockRequests() : []).filter((q) => q.by === userId && (s === "approved" ? q.status === "unlocked" : q.status === "dismissed"))
    .map((q) => ({ ...q, requestedAt: new Date(q.lockedAt).toISOString() })).sort((a, b) => b.at.localeCompare(a.at));
  const ulRow = (q) => ({ type: "sign-in", kind: "unlock", id: q.id, userId: q.userId, title: `Locked account: ${nameOf(q.userId)}`, badge: "Sign-in", by: nameOf(q.userId),
    details: `${q.attempts} failed sign-ins; locked until ${timeOf(q.lockedUntil)}`, attrs: { "data-unlock": q.id },
    when: q.status === "pending" ? waitingSince(q.requestedAt) : formatDay(localDateOf(q.at)), pending: q.status === "pending", record: q, permission: "accounts:unlock" });
  // CV1: client / official visits waiting for this person, and the ones they decided
  const visitPending = [...(waiting.visits ?? [])].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const visitDecided = (s) => (user ? allVisits() : []).filter((v) => v.approvedBy === userId && v.source === "self" && (s === "approved" ? ["approved", "in-progress", "completed"].includes(v.status) : v.status === "rejected"))
    .sort((a, b) => (b.approvedAt ?? "").localeCompare(a.approvedAt ?? ""));
  const visitDates = (v) => (v.toDate && v.toDate !== v.fromDate ? `${formatDay(v.fromDate)} to ${formatDay(v.toDate)}` : formatDay(v.fromDate));
  const visitRow = (v) => ({ type: "visit", kind: "visits", id: v.id, userId: v.userId ?? v.personId, title: `Visit: ${nameOf(v.userId ?? v.personId)}`, badge: "Visit", by: nameOf(v.userId ?? v.personId),
    details: `${v.siteName}, ${visitDates({ fromDate: v.fromDate ?? v.date, toDate: v.toDate })}${v.sameDay ? ", started today" : ""}${v.status === "rejected" && v.decisionReason ? `. ${v.decisionReason}` : ""}`, attrs: { "data-visit": v.id },
    when: v.status === undefined || v.status === "pending" || v.approvalPending ? waitingSince(v.requestedAt ?? v.createdAt) : formatDay(localDateOf(v.approvedAt)), pending: v.status === undefined || v.status === "pending" || Boolean(v.approvalPending), record: v, permission: "visits:approve" });
  // CV1b: location-unavailable punches waiting for this person (Accept with a note, Reject with a reason)
  const visitLocPending = [...(waiting.visitLocations ?? [])].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  const visitLocRow = (v) => ({ type: "visit", kind: "visitLocations", id: v.id, userId: v.userId, title: `Visit location: ${nameOf(v.userId)}`, badge: "Visit", by: nameOf(v.userId),
    details: `${v.siteName}, ${v.side === "out" ? "check-out" : "check-in"} ${formatDay(v.date)} without a location: ${v.reason}`, attrs: { "data-visit-location": v.id },
    when: waitingSince(v.requestedAt), pending: true, record: v, permission: "visits:approve", labels: ["Reject", "Accept"] });
  // CI2: temporary places and location changes waiting for this person (the manager; HR for someone nobody manages)
  const placePending = [...(waiting.places ?? [])];
  const placeRow = (p) => ({ type: "place", kind: "places", id: p.id, userId: p.userId, title: placeTitle(p), badge: "Place", by: nameOf(p.userId), details: placeDetails(p),
    attrs: { "data-place": p.id }, when: waitingSince(p.requestedAt), pending: true, record: p, permission: "places:approve" });
  // TE1: trips and advances waiting for this person (the manager, then Finance where needed; HR for someone nobody manages)
  const tripPending = [...(waiting.trips ?? [])], advPending = [...(waiting.advances ?? [])];
  const tripRow = (t) => ({ type: "trip", kind: "trips", id: t.id, userId: t.userId, title: tripTitle(t), badge: "Trip", by: nameOf(t.userId), details: tripDetails(t),
    attrs: { "data-trip": t.id }, when: waitingSince(t.requestedAt), pending: true, record: t, permission: "travel:approve" });
  const advRow = (a) => ({ type: "advance", kind: "advances", id: a.id, userId: a.userId, title: advanceTitle(a), badge: "Advance", by: nameOf(a.userId), details: advanceDetails(a),
    attrs: { "data-advance": a.id }, when: waitingSince(a.requestedAt), pending: true, record: a, permission: a.status === "waiting-finance" ? "advances:manage" : "travel:approve" });
  // CH1 (A1): the trips and advances this person decided (their last decision on each), in the Approved and Rejected tabs and Recently
  // decided, as every other kind. An advance made by a trip's own approval is the trip's decision, so it isn't listed twice.
  const teDecided = (list, s) => (user ? list : []).filter((r) => !r.viaTrip).map((r) => ({ r, h: r.history.filter((x) => x.by === userId && ["approved", "approved-manager", "rejected"].includes(x.what)).at(-1) }))
    .filter((x) => x.h && (x.h.what === "rejected") === (s === "rejected")).sort((a, b) => b.h.at.localeCompare(a.h.at));
  const tripDecided = (s) => teDecided(allTrips(), s), advDecided = (s) => teDecided(allAdvances(), s);
  const youDid = (h) => `you ${h.what === "rejected" ? "rejected" : "approved"} it${h.what === "approved-manager" ? " at the manager stage" : ""}${h.what === "rejected" && h.note ? `: ${h.note}` : ""}`;
  const tripDoneRow = ({ r, h }) => ({ ...tripRow(r), details: `${tripDetails(r)}; ${youDid(h)}`, when: formatDay(localDateOf(h.at)), pending: false });
  const advDoneRow = ({ r, h }) => ({ ...advRow(r), details: `${advanceDetails(r)}; ${youDid(h)}`, when: formatDay(localDateOf(h.at)), pending: false });
  // OX1: resignations (the manager, then HR), withdrawals HR agrees to, and the checklist tasks this person owns (opened, never approved)
  const exPending = [...(waiting.exits ?? [])], wdPending = [...(waiting.exitWithdrawals ?? [])], ptPending = [...(waiting.planTasks ?? [])].sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
  const exRow = (r) => ({ type: "exit", kind: "exits", id: r.id, userId: r.userId, title: exitTitle(r), badge: "Exit", by: nameOf(r.userId), details: exitDetails(r),
    attrs: { "data-exit": r.id }, when: waitingSince(r.history.filter((h) => h.what === "approved-manager").at(-1)?.at ?? r.requestedAt), pending: true, record: r, permission: undefined });
  const wdRow = (r) => ({ type: "exit", kind: "exitWithdrawals", id: r.id, userId: r.userId, title: withdrawalTitle(r), badge: "Exit", by: nameOf(r.userId), details: withdrawalDetails(r),
    attrs: { "data-withdrawal": r.id }, when: waitingSince(r.withdrawal.askedAt), pending: true, record: r, permission: "exit:manage", labels: WITHDRAWAL_FLOW.labels.buttons });
  const ptRow = (t) => ({ type: "task", kind: "planTasks", id: t.id, userId: t.userId, title: taskTitle(t), badge: "Task", by: nameOf(t.userId), details: taskDetails(t),
    attrs: { "data-plan-task": t.id }, when: waitingSince(t.requestedAt), pending: true, record: t, href: taskLink(t) });
  // HD1: helpdesk tickets assigned to this person (opened, never approved)
  const hdPending = [...(waiting.tickets ?? [])];
  const hdRow = (t) => ({ type: "helpdesk", kind: "tickets", id: t.id, userId: t.userId, title: `Helpdesk: ${t.subject}`, badge: "Helpdesk", by: t.requesterName, details: `${ticketLabel(t.id)}, ${t.category}${t.overdue ? ", overdue" : ""}`,
    attrs: { "data-ticket": t.id }, when: waitingSince(t.requestedAt), pending: true, record: t, href: ticketUrl(t.id), opens: "Open the ticket" });
  // PM1: goals to approve and self-reviews to reopen: opened on the Performance page and answered there
  const pmRow = (g) => ({ type: "goal", kind: "goals", id: g.id, userId: g.userId, title: `Goal: ${g.title}`, badge: "Goal", by: nameOf(g.userId), details: `Weight ${g.weight}, due ${formatDay(g.dueOn, true)}, ${g.cycleName}`,
    attrs: { "data-goal": g.id }, when: waitingSince(g.requestedAt), pending: true, record: g, href: goalUrl(g.id), opens: "Open the goal" });
  const rrRow = (r) => ({ type: "review", kind: "reviewReopens", id: r.id, userId: r.userId, title: `Self-review: ${nameOf(r.userId)} asks to reopen it`, badge: "Review", by: nameOf(r.userId), details: r.reason,
    attrs: { "data-review": r.id }, when: waitingSince(r.requestedAt), pending: true, record: r, href: reviewUrl(userId, r.userId), opens: "Open the review" });
  // PM2: appeals and improvement plans: opened on the Performance page and decided there
  const apRow = (a) => ({ type: "appeal", kind: "appeals", id: a.id, userId: a.userId, title: `Appeal: ${nameOf(a.userId)}`, badge: "Appeal", by: nameOf(a.userId), details: `Disagrees with the result of ${a.cycleName}${a.late ? ", late" : ""}`,
    attrs: { "data-appeal": a.id }, when: waitingSince(a.requestedAt), pending: true, record: a, href: appealUrl(a.id), opens: "Open the appeal" });
  const plRow = (p) => ({ type: "plan", kind: "plans", id: p.id, userId: p.userId, title: `Improvement plan: ${nameOf(p.userId)}`, badge: "Plan", by: p.proposedByName, details: `${p.days} days, waits for HR's approval${p.late ? ", late" : ""}`,
    attrs: { "data-plan": p.id }, when: waitingSince(p.requestedAt), pending: true, record: p, href: planUrl(p.id), opens: "Open the plan" });
  // RC1: openings and offers: opened on their own page and decided there. Finance reads an offer by the candidate's number (data/rec-offers.js)
  const rqRow = (r) => ({ type: "opening", kind: "requisitions", id: r.id, userId: r.hiringManagerId, title: `Opening: ${r.designation}`, badge: "Opening", by: r.hiringManager, details: `${r.headcount} ${r.headcount === 1 ? "person" : "people"}, ${r.departmentName}, ${r.office}`,
    attrs: { "data-requisition": r.id }, when: r.requestedAt ? waitingSince(r.requestedAt) : "", pending: true, record: r, href: openingUrl(r.id), opens: "Open the opening" });
  const ofRow = (o) => ({ type: "offer", kind: "offers", id: o.id, userId: o.preparedBy, title: `Offer: ${o.candidate}`, badge: "Offer", by: o.preparedByName, details: `${o.designation}, joins ${formatDay(o.joiningDate, true)}${o.late ? ", late" : ""}`,
    attrs: { "data-offer": o.id }, when: o.requestedAt ? waitingSince(o.requestedAt) : "", pending: true, record: o, href: offerUrl(o.id), opens: "Open the offer" });
  // PY1: one-time pay items: opened on Payroll inputs and decided there
  const piRow = (i) => ({ type: "pay item", kind: "payitems", id: i.id, userId: i.userId, title: `${i.label}: ${i.name}`, badge: "Pay item", by: i.addedByName, details: `${i.side === "earning" ? "" : "−"}${rupees(i.amount)}, ${monthWords(i.month)}${i.late ? ", late" : ""}`,
    attrs: { "data-payitem": i.id }, when: i.requestedAt ? waitingSince(i.requestedAt) : "", pending: true, record: i, href: `${pageUrl(PAYROLL_INPUTS)}?tab=items`, opens: "Open the item" });
  const piDecided = (s) => (user ? payItemsDecidedBy(userId) : []).filter((i) => (i.status === "rejected" ? "rejected" : "approved") === s)
    .map((i) => [i.decidedAt, { ...piRow(i), details: `${piRow(i).details}; you ${s} it${i.note ? `: ${i.note}` : ""}`, when: formatDay(localDateOf(i.decidedAt)), pending: false }]);
  // PY2: final settlements: opened on their own page and decided there
  const fsRow = (s) => ({ type: "settlement", kind: "settlements", id: s.id, userId: s.userId, title: `Final settlement: ${s.name}`, badge: "Settlement", by: s.preparedByName, details: `${rupees(s.statement.net)}, last day ${formatDay(s.lastDay, true)}${s.late ? ", late" : ""}`,
    attrs: { "data-settlement": s.id }, when: s.requestedAt ? waitingSince(s.requestedAt) : "", pending: true, record: s, href: settlementUrl(s.id), opens: "Open the settlement" });
  const RC_WHAT = ["approved-manager", "approved-hr", "approved", "rejected"];
  const rcDecided = (list, row, s) => (user ? list : []).map((r) => ({ r, h: r.history.filter((x) => x.by === userId && RC_WHAT.includes(x.what)).at(-1) })).filter((x) => x.h && (x.h.what === "rejected" ? "rejected" : "approved") === s)
    .map(({ r, h }) => [h.at, { ...row(r), details: `${row(r).details}; you ${h.what === "rejected" ? "rejected" : "approved"} it${h.what === "rejected" && h.note ? `: ${h.note}` : ""}`, when: formatDay(localDateOf(h.at)), pending: false }]);
  const exDecided = (s) => teDecided(decidedExits(userId), s);
  const exDoneRow = ({ r, h }) => ({ ...exRow(r), details: `${exitDetails(r)}; ${youDid(h)}`, when: formatDay(localDateOf(h.at)), pending: false });
  // IT2: IT requests waiting for this Admin (once each: the desk's own list) and the ones they approved or rejected
  const itPending = [...(waiting.itApprovals ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id, "en", { numeric: true }));
  const itDecided = (s) => (user ? itDecidedBy(userId) : []).filter((x) => x.decision === s);
  const itRow = (r, decided = null) => ({ type: "it", kind: "itApprovals", id: r.id, userId: r.userId ?? r.subjectPersonId ?? r.requesterId, title: `IT: ${r.title}`, badge: "IT", by: nameOf(r.requesterId),
    details: decided ? `${IT_TYPES[r.type]?.label ?? r.type}, you ${decided.decision} it${decided.decision === "rejected" && decided.note ? `: ${decided.note}` : ""}` : `${IT_TYPES[r.type]?.label ?? r.type}${needsBreakGlass(userId, r.id) ? `, break-glass: you are the only Admin (a written reason of at least ${BREAK_GLASS_MIN} characters)` : ""}`,
    attrs: { "data-it-request": r.id }, when: decided ? formatDay(localDateOf(decided.at)) : waitingSince(r.createdAt), pending: !decided, record: decided ? decided.request : r, permission: "it:approve" });
  // AT1: shift changes and swaps waiting for this person (the manager; HR for someone nobody manages), swaps waiting for their agreement,
  // and the shift requests they decided
  const shPending = [...(waiting.shiftChanges ?? [])].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt) || a.seq - b.seq);
  const swPending = [...(waiting.swapConsents ?? [])].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt) || a.seq - b.seq);
  const shDecided = (s) => (user ? shiftRequestsVisibleTo(userId) : []).map((r) => ({ r, h: r.history.filter((x) => x.by === userId && (x.action === "approved" || x.action === "rejected")).at(-1) })).filter((x) => x.h?.action === s);
  const shRow = (r, decided = null) => ({ type: "shift", kind: "shiftChanges", id: r.id, userId: r.userId, title: `Shift: ${nameOf(r.userId)}, ${formatDay(r.date)}`, badge: "Shift", by: nameOf(r.userId),
    details: `${r.type === "swap" ? `Swap with ${nameOf(r.colleagueId)} (agreed)` : shiftWords(r)}${decided?.action === "rejected" && decided.note ? `. ${decided.note}` : ""}`, attrs: { "data-shift-request": r.id },
    when: decided ? formatDay(localDateOf(decided.at)) : waitingSince(r.history[0].at), pending: !decided, record: r, permission: "shifts:view" });
  const swRow = (r) => ({ type: "shift", kind: "swapConsents", id: r.id, userId: r.userId, title: `Shift swap: ${nameOf(r.userId)}, ${formatDay(r.date)}`, badge: "Shift", by: nameOf(r.userId),
    details: `${nameOf(r.userId)} asks to swap shifts with you: ${r.reason}`, attrs: { "data-swap-request": r.id }, when: waitingSince(r.history[0].at), pending: true, record: r, permission: "shifts:view", labels: ["Decline", "Agree"] });
  const real = (which) => {
    if (which === "pending") {
      return [...leavePending.map((r) => [r.appliedOn, leaveRow(r)]), ...corrPending.map((r) => [r.appliedOn, corrRow(r)]), ...expPending.map((c) => [c.appliedOn, expRow(c)]),
        ...assetPending.map((r) => [r.appliedOn, assetRow(r)]), ...salaryPending.map((p) => [p.enteredAt, salaryRow(p)]), ...locPending.map((r) => [localDateOf(r.requestedAt), locRow(r)]), ...profPending.map((r) => [localDateOf(r.requestedAt), profRow(r)]), ...itPending.map((r) => [localDateOf(r.createdAt), itRow(r)]), ...placePending.map((p) => [localDateOf(p.requestedAt), placeRow(p)]), ...tripPending.map((t) => [localDateOf(t.requestedAt), tripRow(t)]), ...advPending.map((a) => [localDateOf(a.requestedAt), advRow(a)]), ...exPending.map((r) => [localDateOf(r.requestedAt), exRow(r)]), ...wdPending.map((r) => [localDateOf(r.withdrawal.askedAt), wdRow(r)]), ...ptPending.map((t) => [localDateOf(t.requestedAt), ptRow(t)]), ...hdPending.map((t) => [localDateOf(t.requestedAt), hdRow(t)]), ...(waiting.goals ?? []).map((g) => [localDateOf(g.requestedAt), pmRow(g)]), ...(waiting.reviewReopens ?? []).map((r) => [localDateOf(r.requestedAt), rrRow(r)]), ...(waiting.appeals ?? []).map((a) => [localDateOf(a.requestedAt), apRow(a)]), ...(waiting.plans ?? []).map((p) => [localDateOf(p.requestedAt), plRow(p)]), ...(waiting.requisitions ?? []).map((r) => [localDateOf(r.requestedAt), rqRow(r)]), ...(waiting.offers ?? []).map((o) => [localDateOf(o.requestedAt), ofRow(o)]), ...(waiting.payitems ?? []).map((i) => [localDateOf(i.requestedAt), piRow(i)]), ...(waiting.settlements ?? []).map((s) => [localDateOf(s.requestedAt), fsRow(s)]), ...otPending.map((o) => [localDateOf(o.requestedAt), otRow(o)]), ...ulPending.map((q) => [localDateOf(q.requestedAt), ulRow(q)]), ...visitPending.map((v) => [localDateOf(v.requestedAt), visitRow(v)]), ...visitLocPending.map((v) => [localDateOf(v.requestedAt), visitLocRow(v)]), ...shPending.map((r) => [localDateOf(r.requestedAt), shRow(r)]), ...swPending.map((r) => [localDateOf(r.requestedAt), swRow(r)])].sort((a, b) => a[0].localeCompare(b[0])).map((x) => x[1]);
    }
    return [...leaveDecided(which).map((r) => [decisionOf(r).at, leaveRow(r)]), ...corrDecided(which).map((r) => [decisionOf(r).at, corrRow(r)]),
      ...expDecided(which).map((x) => [x.entry.at, expRow(x.claim, x.entry)]), ...assetDecided(which).map((x) => [x.entry.at, assetRow(x.request, x.entry)]),
      ...salaryDecided(which).map((p) => [new Date(p.decidedAt).toISOString(), salaryRow(p)]), ...locDecided(which).map((r) => [r.decidedAt, locRow(r)]), ...profDecided(which).map((r) => [r.decidedAt, profRow(r)]), ...itDecided(which).map((x) => [x.at, itRow(x.request, x)]), ...otDecided(which).map((o) => [o.decision.at, otRow(o)]), ...ulDecided(which).map((q) => [q.at, ulRow(q)]), ...visitDecided(which).map((v) => [v.approvedAt, visitRow(v)]), ...shDecided(which).map((x) => [x.h.at, shRow(x.r, x.h)]), ...tripDecided(which).map((x) => [x.h.at, tripDoneRow(x)]), ...exDecided(which).map((x) => [x.h.at, exDoneRow(x)]), ...advDecided(which).map((x) => [x.h.at, advDoneRow(x)]), ...rcDecided(decidedRequisitions(userId), rqRow, which), ...rcDecided(offersFor(userId), ofRow, which), ...rcDecided(settlementsDecidedBy(userId).filter((s) => s.statement), fsRow, which), ...piDecided(which)].sort((a, b) => b[0].localeCompare(a[0])).map((x) => x[1]);   // CH1: trips, advances
  };
  const samples = false;   // F2: the old page's sample rows (role change, purchase order, backup restore) are not shown
  const inbox = (which) => (which === "pending" ? [...(samples ? SAMPLE_PENDING.map((s) => ({ ...s, sample: true })) : []), ...real("pending")]
    : [...(samples ? SAMPLE_DECIDED.filter((s) => s.status === which).map((s) => ({ ...s, sample: true, details: "—", decidedClone: true })) : []), ...real(which)]);
  const lists = Object.fromEntries(TABS.map(([k]) => [k, inbox(k)]));
  // MG1: each pending row's route (data/approvers.js): Delegated to you, Escalated, in its marks and its details
  lists.pending = lists.pending.map((r) => {
    if (r.sample || !r.pending) return r;
    const flags = itemFlags(r.kind, r.record, userId), words = flagWords(flags);
    return flags ? { ...r, flags, details: words ? `${r.details}. ${words}` : r.details } : r;
  });
  const handedOn = user ? handedOnFor(userId) : [];   // MG1: read-only, waiting on the person covering

  // stats
  const showLeave = Boolean(user) && (allLeave || managesAnyone(userId) || leavePending.length > 0 || allRequests().some((r) => decidedBy(r, userId)));
  const showCorr = Boolean(user) && (allCorrections || managesAnyone(userId) || corrPending.length > 0 || allRegularizations().some((r) => decidedBy(r, userId)));
  const showsExp = Boolean(user) && (can("expenses:approve") || managesAnyone(userId) || expPending.length > 0 || expenseDecisionsBy(userId).length > 0);
  const showsAssets = Boolean(user) && (can("assets:approve") || managesAnyone(userId) || assetPending.length > 0 || assetRequestDecisionsBy(userId).length > 0);
  const showsSalary = salaryPending.length > 0 || salaryByMe("approved").length > 0 || salaryByMe("rejected").length > 0;
  const showsLoc = locPending.length > 0 || locDecided("approved").length > 0 || locDecided("rejected").length > 0;
  const since = isoFromDayNumber(dayNumber(todayIso()) - 6);
  let stats = [String(user ? waitingCount(userId, role) : 0), "—", "—", "—"];
  const requests = [...leaveDecided("approved"), ...leaveDecided("rejected"), ...corrDecided("approved"), ...corrDecided("rejected")]
    .map((r) => ({ status: r.status, date: decisionDate(r), auto: decisionOf(r).decision === "auto-approved", days: (Date.parse(decisionOf(r).at) - Date.parse(r.history[0].at)) / DAY_MS }));
  const claims = [...expDecided("approved"), ...expDecided("rejected")].map(({ claim, entry }) => ({ status: entry.decision, date: localDateOf(entry.at), auto: false, days: (Date.parse(entry.at) - Date.parse(reachedAt(claim, entry))) / DAY_MS }));
  const assets = [...assetDecided("approved"), ...assetDecided("rejected")].map(({ request, entry }) => ({ status: entry.decision, date: localDateOf(entry.at), auto: false, days: (Date.parse(entry.at) - Date.parse(reachedAt(request, entry))) / DAY_MS }));
  const changes = [...salaryByMe("approved"), ...salaryByMe("rejected")].map((p) => ({ status: p.status, date: localDateOf(p.decidedAt), auto: false, days: (Date.parse(p.decidedAt) - Date.parse(p.enteredAt)) / DAY_MS }));
  const homes = [...locDecided("approved"), ...locDecided("rejected")].map((r) => ({ status: r.status, date: localDateOf(r.decidedAt), auto: false, days: (Date.parse(r.decidedAt) - Date.parse(r.requestedAt)) / DAY_MS }));
  // FX1: decided trips and advances count like every other kind: the day of the decision, and the time since the step before it
  const tripsAdvs = [...tripDecided("approved"), ...tripDecided("rejected"), ...advDecided("approved"), ...advDecided("rejected"), ...exDecided("approved"), ...exDecided("rejected")].map(({ r, h }) => {
    const i = r.history.indexOf(h);
    return { status: h.what === "rejected" ? "rejected" : "approved", date: localDateOf(h.at), auto: false, days: (Date.parse(h.at) - Date.parse(i > 0 ? r.history[i - 1].at : (r.requestedAt ?? h.at))) / DAY_MS };
  });
  // AD1: the other kinds decided here count the same way: profile changes, IT requests, overtime, visits and shift changes
  const counted = (status, at, from) => ({ status, date: localDateOf(at), auto: false, days: (Date.parse(at) - Date.parse(from ?? at)) / DAY_MS });
  const others = [
    ...[...profDecided("approved"), ...profDecided("rejected")].map((r) => counted(r.status, r.decidedAt, r.requestedAt)),
    ...[...itDecided("approved"), ...itDecided("rejected")].map((x) => counted(x.decision, x.at, x.request.createdAt)),
    ...[...otDecided("approved"), ...otDecided("rejected")].map((o) => counted(o.status, o.decision.at, o.requestedAt)),
    ...[...visitDecided("approved"), ...visitDecided("rejected")].map((v) => counted(v.status === "rejected" ? "rejected" : "approved", v.approvedAt, v.requestedAt ?? v.createdAt)),
    ...[...shDecided("approved"), ...shDecided("rejected")].map(({ r, h }) => counted(h.action, h.at, r.history[0].at)),
  ];
  if (showLeave || showCorr || showsExp || showsAssets || showsSalary || showsLoc || tripsAdvs.length > 0 || others.length > 0) {
    const decided = [...requests, ...claims, ...assets, ...changes, ...homes, ...tripsAdvs, ...others];
    const times = decided.filter((x) => !x.auto).map((x) => x.days);
    stats = [stats[0], String(decided.filter((x) => x.status === "approved" && x.date >= since).length), String(decided.filter((x) => x.status === "rejected" && x.date >= since).length),
      times.length ? `${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(1)} days` : "—"];
  }
  // Recently decided: the last 7 days, newest first
  const recent = [
    ...(samples ? SAMPLE_DECIDED.map((s) => ({ sample: true, title: s.title, badge: s.badge, by: s.by, status: s.status, date: s.date, dateText: s.when })) : []),
    ...[...leaveDecided("approved"), ...leaveDecided("rejected")].filter((r) => decisionDate(r) >= since).map((r) => ({ title: leaveTitle(r), badge: "Leave", by: nameOf(r.userId), status: r.status, date: decisionDate(r) })),
    ...[...corrDecided("approved"), ...corrDecided("rejected")].filter((r) => decisionDate(r) >= since).map((r) => ({ title: correctionTitle(r), badge: "Attendance", by: nameOf(r.userId), status: r.status, date: decisionDate(r) })),
    ...[...expDecided("approved"), ...expDecided("rejected")].map(({ claim, entry }) => ({ title: expenseTitle(claim), badge: "Expense", by: nameOf(claim.userId), status: entry.decision, date: localDateOf(entry.at) })).filter((x) => x.date >= since),
    ...[...assetDecided("approved"), ...assetDecided("rejected")].map(({ request, entry }) => ({ title: assetTitle(request), badge: "Asset", by: nameOf(request.userId), status: entry.decision, date: localDateOf(entry.at) })).filter((x) => x.date >= since),
    ...[...salaryByMe("approved"), ...salaryByMe("rejected")].map((p) => ({ title: salaryTitle(p), badge: "Salary", by: nameOf(p.enteredBy), status: p.status, date: localDateOf(p.decidedAt) })).filter((x) => x.date >= since),
    ...[...locDecided("approved"), ...locDecided("rejected")].map((r) => ({ title: locationTitle(r), badge: "Location", by: nameOf(r.userId), status: r.status, date: localDateOf(r.decidedAt) })).filter((x) => x.date >= since),
    ...[...profDecided("approved"), ...profDecided("rejected")].map((r) => ({ title: profTitle(r), badge: "Profile", by: nameOf(r.userId), status: r.status, date: localDateOf(r.decidedAt) })).filter((x) => x.date >= since),
    ...[...visitDecided("approved"), ...visitDecided("rejected")].map((v) => ({ title: `Visit: ${nameOf(v.personId)}`, badge: "Visit", by: nameOf(v.personId), status: v.status === "rejected" ? "rejected" : "approved", date: localDateOf(v.approvedAt) })).filter((x) => x.date >= since),
    ...[...otDecided("approved"), ...otDecided("rejected")].map((o) => ({ title: otTitle(o), badge: "Overtime", by: nameOf(o.userId), status: o.status, date: localDateOf(o.decision.at) })).filter((x) => x.date >= since),
    ...[...itDecided("approved"), ...itDecided("rejected")].map((x) => ({ title: `IT: ${x.request.title}`, badge: "IT", by: nameOf(x.request.requesterId), status: x.decision, date: localDateOf(x.at) })).filter((x) => x.date >= since),
    ...[...tripDecided("approved"), ...tripDecided("rejected")].map(({ r, h }) => ({ title: tripTitle(r), badge: "Trip", by: nameOf(r.userId), status: h.what === "rejected" ? "rejected" : "approved", date: localDateOf(h.at) })).filter((x) => x.date >= since),   // CH1
    ...[...advDecided("approved"), ...advDecided("rejected")].map(({ r, h }) => ({ title: advanceTitle(r), badge: "Advance", by: nameOf(r.userId), status: h.what === "rejected" ? "rejected" : "approved", date: localDateOf(h.at) })).filter((x) => x.date >= since),
    ...[...exDecided("approved"), ...exDecided("rejected")].map(({ r, h }) => ({ title: exitTitle(r), badge: "Exit", by: nameOf(r.userId), status: h.what === "rejected" ? "rejected" : "approved", date: localDateOf(h.at) })).filter((x) => x.date >= since),   // OX1
  ].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  // L4: HR's read-only view of every home location change, newest request first
  const locView = user && can("users:edit") && !can("locations:review")
    ? allLocationChanges().sort((a, b) => b.requestedAt.localeCompare(a.requestedAt) || b.id.localeCompare(a.id, "en", { numeric: true })) : null;
  return { user, lists, stats, recent, locView, handedOn };
}

export default function ApprovalsInbox() {
  const { userId, role } = useSession();
  const canWorkflows = useCan("workflows:view"), canDecideSamples = useCan("approvals:decide");
  const flows = { leave: useDecision(LEAVE_FLOW), corrections: useDecision(CORRECTION_FLOW), expenses: useDecision(EXPENSE_FLOW), assets: useDecision(ASSET_FLOW), salary: useDecision(SALARY_FLOW), locations: useDecision(LOCATION_FLOW), profile: useDecision(PROFILE_FLOW), overtime: useDecision(OVERTIME_FLOW), unlock: useDecision(UNLOCK_FLOW), visits: useDecision(VISIT_FLOW), visitLocations: useDecision(VISIT_LOCATION_FLOW), itApprovals: useDecision(IT_FLOW), shiftChanges: useDecision(SHIFT_FLOW), swapConsents: useDecision(SWAP_FLOW), places: useDecision(PLACE_FLOW), trips: useDecision(TRIP_FLOW), advances: useDecision(ADVANCE_FLOW), exits: useDecision(EXIT_FLOW), exitWithdrawals: useDecision(WITHDRAWAL_FLOW) };
  const [tab, setTab] = useState(0);
  const [cat, setCat] = useState("all");   // FIN (B6): the category tab; never remembered
  const [type, setType] = useState("");
  const [flag, setFlag] = useState("");   // MG1: "", "delegated", "escalated"
  // QA-FIX2: a tile opens one tab (pending, approved, rejected, history), optionally one type (?type=leave): the other filters start clear
  useUrlFollow("tab", (v, p) => { const i = [...TABS, HISTORY_TAB].findIndex(([k]) => k === v); if (i < 0) return; setTab(i); setCat("all"); setFlag("");
    const t = (p.get("type") ?? "").toLowerCase(); setType(TYPES.some((x) => x.toLowerCase() === t) ? t : ""); });
  const d = useData(() => readInbox(userId, role?.key), [userId, role?.key]);
  const tabs = d.locView ? [...TABS, HISTORY_TAB, LOC_TAB] : [...TABS, HISTORY_TAB];
  const which = tabs[Math.min(tab, tabs.length - 1)][0];
  const viewing = which === LOC_TAB[0];
  const history = which === HISTORY_TAB[0];
  const histRows = [...d.lists.approved.map((r) => ({ ...r, status: "approved" })), ...d.lists.rejected.map((r) => ({ ...r, status: "rejected" }))]
    .map((r) => { const e = r.sample ? { by: null, note: "" } : decisionEntry(r); return { ...r, decider: e.by ? nameOf(e.by) : nameOf(userId), reason: e.note || "—" }; });
  const listOf = (k) => (k === HISTORY_TAB[0] ? histRows : d.lists[k]);
  const all = viewing ? [] : listOf(which);
  const shown = all.filter((r) => cat === "all" || categoryOf(r.type, r.record) === cat).filter((r) => !type || r.type === type).filter((r) => !flag || which !== "pending" || Boolean(r.flags?.[flag]));
  const nDelegated = d.lists.pending.filter((r) => r.flags?.delegated).length, nEscalated = d.lists.pending.filter((r) => r.flags?.escalated).length;
  const chain = chainText();
  const sampleButtons = <div className="btn-group">
    <NotBuilt what="Reject" className="btn btn--sm" data-permission="approvals:decide" hidden={!canDecideSamples || undefined}>Reject</NotBuilt>
    <NotBuilt what="Approve" className="btn btn--primary btn--sm" data-permission="approvals:decide" hidden={!canDecideSamples || undefined}>Approve</NotBuilt>
  </div>;
  // RT4b: the Waiting column's words as whole days ("Just now", "5 hours" -> 0; "3 days" -> 3), for its from-to filter
  const waitDays = (w) => { const m = /^(\d+) days?$/.exec(String(w ?? "")); return m ? Number(m[1]) : /min|hour|Just now/.test(String(w ?? "")) ? 0 : ""; };
  const titleCell = (r) => {
    if (r.sample) {
      return <div className="table__user">{!r.decidedClone && <div className={r.av}>{r.ini}</div>}<div><span className="table__user-name">{r.title}</span></div></div>;
    }
    const open = (e) => openApprovalCard(r.kind, r.id, { opener: e.currentTarget, more: false, refresh: bump });
    return (
      <div className="table__user">
        <div className={avatarClass(r.userId)}>{initials(nameOf(r.userId))}</div>
        {r.pending
          ? <span className="table__user-name" role="button" aria-haspopup="dialog" tabIndex={0} data-card={r.kind} onClick={open} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e); } }}>{r.title}</span>
          : <span className="table__user-name">{r.title}</span>}
        {r.flags && <RouteFlags flags={r.flags} />}
      </div>
    );
  };
  const columns = [
    { key: "title", label: "Request", filter: false, render: titleCell },   // RT4b: the four filters below (Details holds what the request says)
    { key: "type", label: "Type", filterLabel: "Request type", filter: "choice", render: (r) => <Badge square>{r.badge}</Badge> },   // RT4b: the filters' first proof
    { key: "by", label: "Requested by", filter: "people", render: (r) => r.by },
    { key: "details", label: "Details", filter: "text", render: (r) => r.details },
    { key: "when", label: which === "pending" ? "Waiting" : "Decided", render: (r) => r.when,
      ...(which === "pending" ? { filter: "range", filterUnit: "days", filterValue: (r) => waitDays(r.when) } : { filter: "date" }) },
    { key: "actions", label: "Actions", actions: true, render: (r) => {
      if (r.sample) return r.decidedClone ? null : sampleButtons;
      if (!r.pending) return null;
      if (r.href) return <a className="btn btn--primary btn--sm" href={r.href} aria-label={`${r.opens ?? "Open the checklist"}: ${r.title}`}>Open</a>;   // OX1
      const flow = flows[r.kind];
      return <DecisionButtons permission={r.permission} labels={r.kind === "unlock" ? UNLOCK_FLOW.labels.buttons : r.labels} onReject={() => flow.reject(r.record)} onApprove={() => flow.approve(r.record)} />;
    } },
  ];
  const decidedColumns = [
    { key: "title", label: "Request", render: (r) => (r.sample ? <div className="table__user"><div><span className="table__user-name">{r.title}</span></div></div> : <span className="table__user-name">{r.title}</span>) },
    { key: "type", label: "Type", render: (r) => <Badge square>{r.badge}</Badge> },
    { key: "by", label: "Requested by", render: (r) => r.by },
    { key: "decision", label: "Decision", sort: (r) => statusRank(r.status), csv: (r) => r.decision, render: (r) => <StatusBadge status={r.status} /> },
    { key: "date", label: "Date", render: (r) => r.dateText ?? formatDay(r.date) },
  ];
  // FIN (B9): the history tab's columns: who asked, who decided, when, the decision and the reason
  const historyColumns = [
    { key: "title", label: "Request", filter: false, sort: (r) => r.title, render: (r) => <span className="table__user-name">{r.title}</span> },
    { key: "type", label: "Type", filterLabel: "Request type", filter: "choice", render: (r) => <Badge square>{r.badge}</Badge> },
    { key: "by", label: "Requested by", filter: "people", sort: (r) => r.by, render: (r) => r.by },
    { key: "decider", label: "Decided by", filter: "people", sort: (r) => r.decider, render: (r) => r.decider },
    { key: "when", label: "When", filter: "date", sort: (r) => r.when, render: (r) => r.when },
    { key: "status", label: "Decision", sort: (r) => statusRank(r.status), csv: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    { key: "reason", label: "Reason", filter: "text", render: (r) => r.reason },
  ];
  // FIN (B10): a whole row opens the request: its decision card (pending), or its own page (a row that links to one)
  const openRow = (r) => {
    if (r.sample) return;
    if (r.href) { window.location.assign(r.href); return; }
    if (r.pending) openApprovalCard(r.kind, r.id, { opener: document.activeElement, more: false, refresh: bump });
  };
  const opensRow = (r) => !r.sample && (Boolean(r.href) || Boolean(r.pending));
  const viewColumns = [
    { key: "title", label: "Request", render: (r) => <div className="table__user"><div className={avatarClass(r.userId)}>{initials(nameOf(r.userId))}</div><span className="table__user-name">{locationTitle(r)}</span></div> },
    { key: "by", label: "Requested by", render: (r) => nameOf(r.userId) },
    { key: "details", label: "Details", render: (r) => (r.status === "rejected" && r.note ? `${r.place.address}: ${r.note}` : r.place.address) },
    { key: "status", label: "Status", sort: (r) => statusRank(r.status), csv: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    { key: "asked", label: "Requested", render: (r) => formatDay(localDateOf(r.requestedAt)) },
    { key: "decided", label: "Decided", render: (r) => (r.decidedAt ? `${formatDay(localDateOf(r.decidedAt))}, ${r.decidedBy === r.userId ? "cancelled by them" : nameOf(r.decidedBy)}` : "—") },
  ];
  const WHO = [["Expense claims", chain.always], ["", `Then ${chain.extra} too, above ${rupees(EXPENSE_POLICY.adminAbove)}`], ["Leave requests", "Manager, then HR or an Admin"],
    ["Attendance corrections", "Manager, then HR or an Admin"], ["Salary revisions", "Finance, then an Admin"],
    ["Asset requests", "Manager, then an Admin"], ["Home location changes", "An Admin"], ["Overtime", "Manager; HR or an Admin for people without one"], ["Visits", "Manager; HR or an Admin for people without one"], ["Resignations", "Manager, then HR"], ["Goals", "Manager; HR for people without one"], ["Appeals", "HR: never the person's manager"], ["Improvement plans", "HR"], ["Openings", "Manager, then HR, then Finance"], ["Offers", "HR, then Finance"], ["One-time pay items", "Finance: never whoever added it"], ["Final settlements", "HR, then Finance: never whoever built it"], ["Locked accounts", "An Admin"], ["IT requests", "An Admin: never IT, never the person it is about"]];

  return (
    <Frame page={PAGE}>
      <div className="page-header">
        <div>
          <h1>Approvals</h1>
          <p className="page-header__subtitle">Everything waiting for your decision</p>
        </div>
        <div className="page-header__actions">
        </div>
      </div>
      <div className="stack">
        <StatStrip label="Key numbers">
          {STATS.map(([label, tone, icon], i) => <StatCard key={label} icon={icon} tone={tone} label={label} value={d.stats[i]} to={i === 0 ? `${pageUrl("requests/approvals-inbox.html")}?tab=pending` : undefined} />)}{/* QA-FIX2: Waiting for you opens the Pending tab, filters cleared */}
        </StatStrip>
        <div className="grid grid-main-aside grid-main-aside--wide">
          <section className="card">
            <div className="table__toolbar">
              <Tabs pill active={tabs.indexOf(tabs.find((t) => t[0] === which))} onChange={setTab} tabs={tabs.map(([k, label]) => ({ label, count: k === LOC_TAB[0] ? null : String(listOf(k).length) }))} />
              <Select className="select select--sm" aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value)} hidden={viewing || undefined}>
                <option value="">All types</option>
                {TYPES.map((t) => <option key={t} value={t.toLowerCase()}>{t}</option>)}
              </Select>
            </div>
            {!viewing && <CategoryTabs rows={all} value={cat} onChange={setCat} />}
            {which === "pending" && <FlagChips value={flag} onChange={setFlag} delegated={nDelegated} escalated={nEscalated} />}
            {viewing ? <>
              <div className="card__body"><p className="text-muted" id="location-view-note">Read-only: only an Admin approves or rejects home location changes.</p></div>
              <Table bare pager={false} tableClass="table table--fit" tableId="location-view-table" columns={viewColumns} rows={d.locView} rowKey={(r) => r.id}
                rowProps={(r) => ({ "data-change-id": r.id, "data-status": r.status })} empty="No home location changes yet." />
              <div className="card__footer"><span className="card__meta">{`${d.locView.length} location ${d.locView.length === 1 ? "change" : "changes"}, read-only`}</span></div>
            </> : <>
            {history
              ? <Table bare pager={false} tableClass="table table--fit" tableId="history-table" filterKey="inbox-history" exportName="approvals-history" exportTitle="Approved and rejected" columns={historyColumns} rows={shown}
                rowKey={(r) => `${r.kind ?? r.type}-${r.id ?? r.title}-${r.status}`} rowProps={(r) => ({ "data-type": r.type, "data-status": r.status })} empty="Nothing decided yet." />
              : <Table bare pager={false} tableClass="table table--fit" tableId="inbox-table" filterKey={`inbox-${which}`} exportTitle="Approvals" columns={columns} rows={shown} rowKey={(r) => `${r.kind ?? r.type}-${r.id ?? r.title}`}
              rowProps={(r) => ({ "data-type": r.type, ...(r.attrs ?? {}) })} empty={which === "pending" && !type && cat === "all" ? "Nothing is waiting for you." : "Nothing here for these filters."}
              onRowOpen={which === "pending" ? (r) => (opensRow(r) ? openRow(r) : null) : null} rowLabel={(r) => `Open ${r.title}`} />}
            <div className="card__footer"><span className="card__meta">{countText(shown.length, all.length, `${history ? "decided" : which} request`, { filtered: shown.length !== all.length })}</span></div>
            </>}
          </section>
          <aside className="stack">
            <CancellationsCard />
            <HandedOnCard items={d.handedOn} />
            <DelegationCard />
            <section className="card">
              <div className="card__header"><h3 className="card__title">Who approves what</h3></div>
              <div className="card__body">
                <dl className="kv" id="who-approves">{WHO.map(([t, v], i) => <div className="kv__row" key={i}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
              </div>
            </section>
            <RulesCard />
            <div className="alert alert--info">You can't approve or reject a request you raised yourself. An Admin's own requests don't come here: they're approved automatically.</div>
          </aside>
        </div>
        <section className="card">
          <div className="card__header">
            <h3 className="card__title">Recently decided</h3>
            <span className="card__meta">Recent</span>
          </div>
          <Table bare pager={false} tableId="decided-table" columns={decidedColumns} rows={d.recent} rowKey={(r) => `${r.title}-${r.date}-${r.status}`} rowProps={(r) => ({ "data-date": r.date })} empty={null} />
        </section>
      </div>
      {Object.values(flows).map((f, i) => <span key={i} style={{ display: "contents" }}>{f.modal}</span>)}
    </Frame>
  );
}
