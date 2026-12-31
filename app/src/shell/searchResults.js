// SD1: what the top bar's search finds, in three kinds, at most 5 of each:
//   pages     the pages the person may open (the sidebar's items they see, then the pages found by search only: Sidebar.jsx findablePages)
//   people    only people whose profile the person may open (data/employee-record.js profileLinkable: HR and the Admin anyone, a manager their
//             direct reports), with their name and department read through the profile's own field rules (exportReader); never an id
//   requests  the person's own: leave, attendance corrections, expense claims, asset requests (data/own-requests.js) and IT requests,
//             in words with readable dates ("Casual leave, 3–5 Dec 2026"), matched on those words and the kind ("leave", "claim" ...)
import { rupees } from "../ui/number.js";   // POLISH-2 (H6)
import { getUser } from "../../../assets/js/data/store.js";
import { ownRequests } from "../../../assets/js/data/own-requests.js";
import { requestsFor as itRequestsFor } from "../../../assets/js/data/it-desk.js";
import { STATUSES as IT_STATUSES } from "../../../assets/js/data/it-rules.js";
import { CATEGORIES } from "../../../assets/js/data/expenses.js";
import { typeLabel, requestDates, formatDay } from "../../../assets/js/ui/leave-view.js";
import { assetTypeLabel } from "../../../assets/js/ui/inventory-view.js";
import { pageUrl, IT_REQUEST } from "../routes.js";
import { findablePages } from "./Sidebar.jsx";
import { searchPeople, searchEmployees, searchLetters, myMore, searchHelpdesk, searchCandidateRows } from "../../../assets/js/data/search-data.js";   // CD1
import { ticketIdFrom, ticketLabel } from "../../../assets/js/data/helpdesk.js";   // FT1: an own ticket found by its id, with or without zeros
import { waitingFor } from "../data/waiting.js";
import { reportsFor } from "../../../assets/js/data/reports.js";   // AD1
import { REPORTS_PAGE } from "../routes.js";
const APPROVALS = "requests/approvals-inbox.html";
const WAIT_WORDS = { leave: "Leave request", corrections: "Attendance correction", expenses: "Expense claim", assets: "Asset request", salary: "Salary change", locations: "Location change",
  profile: "Profile change", overtime: "Overtime", unlock: "Unlock request", visits: "Visit", visitLocations: "Visit punch", itApprovals: "IT request", shiftChanges: "Shift change",
  swapConsents: "Shift swap", places: "Place request", trips: "Trip", advances: "Advance", exits: "Resignation", exitWithdrawals: "Resignation withdrawal", planTasks: "Checklist task", tickets: "Helpdesk ticket", goals: "Goal", reviewReopens: "Self-review to reopen", appeals: "Appeal", requisitions: "Opening", offers: "Offer", payitems: "Pay item", settlements: "Final settlement" };   // HD1; PM1; PM2; RC1
const toLink = (r) => (r.to ? r : { ...r, to: `${pageUrl(r.page)}${r.id ? `?id=${encodeURIComponent(r.id)}` : r.q ? `?q=${encodeURIComponent(r.q)}` : ""}` });

// CD1: the groups are People (the directory's fields, data/search-data.js), Pages, My requests (leave, corrections, claims, asset and IT requests, trips,
// advances, letters issued to the person), For approval (what waits for their decision: data/waiting.js, only an approver has any) and, for HR and the
// Admin, Employees (anyone on record, inactive too) and Letters. Each group is built from what the person may see, never fetched wide and filtered.
export const MAX_EACH = 5;
export const GROUPS = { person: "People", page: "Pages", report: "Reports", request: "My requests", approval: "For approval", ticket: "Helpdesk queue", employee: "Employees", letter: "Letters", candidate: "Candidates" };   // RC1: Candidates, from data/rec-candidates.js's own scope
export const GROUP_ORDER = ["person", "page", "report", "request", "approval", "ticket", "candidate", "employee", "letter"];
const MY_REQUESTS = "requests/my-requests.html";
const STATUS = { pending: "Pending", approved: "Approved", rejected: "Denied", cancelled: "Withdrawn",   // RT2: the shared status words
   paid: "Paid", fulfilled: "Fulfilled", closed: "Closed" };
const has = (text, q) => text.toLowerCase().includes(q);

export function pageResults(q, userId, role) {
  return findablePages(userId, role).filter((p) => has(p.label, q)).slice(0, MAX_EACH)
    .map((p) => ({ kind: "page", label: p.label, meta: p.group, to: pageUrl(p.href) }));
}

// AD1: the reports the person may run, by title (a report turned off in the catalog is in no one's list)
export const reportResults = (q, userId) => reportsFor(userId).filter((r) => has(r.title, q)).slice(0, MAX_EACH)
  .map((r) => ({ kind: "report", label: r.title, meta: `${r.groupLabel ?? r.group} report`, to: `${pageUrl(REPORTS_PAGE)}?id=${encodeURIComponent(r.id)}` }));

// CD1: the directory's people (name, role, department, office, manager, work email), each linking to the profile only where the viewer may open it
export const peopleResults = (q, userId) => searchPeople(userId, q).map(toLink);

// One own request in words: { label, meta, words } (words: what a search may match, the kind's names included)
export function requestWords({ kind, request: r, status }) {
  const s = STATUS[status] ?? STATUS[r.status] ?? status;
  if (kind === "leave") return { label: `${typeLabel(r.type)}, ${requestDates(r)}`, meta: `My leave request, ${s}`, words: "leave request" };
  if (kind === "attendance") return { label: `Attendance correction, ${formatDay(r.date, true)}`, meta: `My request, ${s}`, words: "attendance correction regularization request" };
  if (kind === "expense") return { label: `${CATEGORIES[r.category]?.label ?? "Expense"} claim, ${rupees(r.amount)}, ${formatDay(r.date, true)}`, meta: `My claim, ${s}`, words: "expense claim request" };
  return { label: `${assetTypeLabel(r.assetType)} request`, meta: `My request, ${s}`, words: "asset request" };
}

export function requestResults(q, userId) {
  const own = ownRequests(userId).map((x) => ({ ...requestWords(x), to: pageUrl(MY_REQUESTS) }));
  const it = itRequestsFor(userId).filter((r) => r.requesterId === userId)
    .map((r) => ({ label: r.title, meta: `My IT request, ${IT_STATUSES[r.status]?.label ?? r.status}`, words: "it request", to: `${pageUrl(IT_REQUEST)}?id=${encodeURIComponent(r.id)}` }));
  const asId = ticketIdFrom(q);
  const more = myMore(userId, q).map(toLink).map((x) => ({ ...x, words: asId && x.label.startsWith(`${ticketLabel(asId)},`) ? q : "" }));
  return [...own, ...it, ...more].filter((x) => has(`${x.label} ${x.meta} ${x.words}`, q)).slice(0, MAX_EACH)
    .map(({ label, meta, to }) => ({ kind: "request", label, meta, to }));
}

// CD1: what waits for this person's decision (the same lists the inbox, the bell and the sidebar count), matched on its words
export function approvalResults(q, userId, role) {
  const out = [];
  for (const [kind, list] of Object.entries(waitingFor(userId, role?.key))) {
    if (kind === "plans") continue;   // PM2: an improvement plan is never in a search result
    for (const r of list) {
      const who = kind === "tickets" ? r.requesterName : getUser(r.userId ?? r.requesterId ?? r.personId ?? r.subjectPersonId ?? r.requestedBy)?.name ?? "";
      const word = WAIT_WORDS[kind] ?? kind;
      const label = kind === "leave" && r.type ? `${typeLabel(r.type)}, ${requestDates(r)}${who ? ` from ${who}` : ""}` : `${word}${who ? ` from ${who}` : ""}`;
      if (has(`${label} ${word}`, q)) out.push({ kind: "approval", label, meta: "Waiting for your decision", to: pageUrl(APPROVALS) });
      if (out.length === MAX_EACH) return out;
    }
  }
  return out;
}
export const employeeResults = (q, userId) => searchEmployees(userId, q).map(toLink);
export const letterResults = (q, userId) => searchLetters(userId, q).map(toLink);
export const ticketResults = (q, userId) => searchHelpdesk(userId, q).slice(0, MAX_EACH).map(toLink);   // HD1: HR's queue

export const candidateResults = (q, userId) => searchCandidateRows(userId, q).map(toLink);   // RC1: a recruiter's, a hiring manager's or a panelist's own
export const searchResults = (q, userId, role) => [...peopleResults(q, userId), ...pageResults(q, userId, role), ...reportResults(q, userId), ...requestResults(q, userId), ...approvalResults(q, userId, role), ...ticketResults(q, userId), ...candidateResults(q, userId), ...employeeResults(q, userId), ...letterResults(q, userId)];