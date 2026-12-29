// FIN (28): every decision on a person's own request reaches them: one bell notice per decision, with the approver's name and the reason when
// there is one. Built the same way as MG1's movedUpNotices (data/approvalRoutes.js): worked out from the records (nothing is stored per
// notice), read once (the key goes to data/approvers.js markNoticeRead's box, the same as MG1's). A record saved before has nothing new to
// store: a notice is a decision already in its history.
//   decisionNotices(userId, { unreadOnly, since })  -> [{ key, cat, kind, id, text, at, page, byId, reason, good }], newest first
//     since: the earliest decision (default NOTICES_FROM, the bell); "" for every decision (QA-FIX 39: the employee dashboard's Updates
//     reads this same list, so it shows what the bell shows, cancellations included). good: false for a refusal (the dot's colour)
//   DECISION_CATS                             the bell's chips: [[key, label]]
// Kinds: leave, attendance corrections, expense claims, advances, trips, shift changes and swaps, temporary places, resignations (and
// HR's answer to a withdrawal), the cancellation of an approved leave or claim (FIN C15). IT requests, helpdesk tickets and settlements keep
// their own notices (data/helpdesk.js, data/payNews.js); the bell shows them in the same feed.
import { getUser } from "../../../assets/js/data/store.js";
import { noticesRead } from "../../../assets/js/data/approvers.js";
import { requestsFor as leaveOf } from "../../../assets/js/data/leave-store.js";
import { regularizationsFor } from "../../../assets/js/data/attendance-store.js";
import { expensesFor } from "../../../assets/js/data/expenses-store.js";
import { advancesFor } from "../../../assets/js/data/advances.js";
import { tripsFor } from "../../../assets/js/data/travel.js";
import { shiftRequestsVisibleTo } from "../../../assets/js/data/shift-requests.js";
import { allSavedPlaces } from "../../../assets/js/data/saved-places.js";
import { exitRequestsOf } from "../../../assets/js/data/exits.js";
import { getItRequest } from "../../../assets/js/data/it-desk.js";
import { assetRequestsFor } from "../../../assets/js/data/asset-requests-store.js";
import { typeLabel, requestDates, formatDay } from "../../../assets/js/ui/leave-view.js";
import { pageUrl, ATT_REQUESTS, MY_LOCATIONS } from "../routes.js";

// Notices begin with FIN: a decision made before NOTICES_FROM is on the request's own page, never in the bell (so a long-kept history, or the
// sample data, doesn't arrive as a pile of new notices).
export const NOTICES_FROM = "2026-12-29T00:00:00.000Z";
export const DECISION_CATS = [["all", "All"], ["leave", "Leave"], ["claims", "Claims"], ["assets", "Assets and IT"], ["attendance", "Attendance"], ["other", "Other"]];
const VERB = {
  approved: "approved", rejected: "rejected", denied: "rejected", declined: "declined", paid: "paid", fulfilled: "fulfilled", closed: "closed",
  "withdrawal-declined": "declined the withdrawal of", agreed: "agreed to", done: "completed", recorded: "recorded",
};
const nameOf = (id) => getUser(id)?.name ?? "Someone";
const rupees = (n) => `₹${Number(n ?? 0).toLocaleString("en-IN")}`;
// one history entry, whatever its module calls its fields
const norm = (h) => ({ by: h.byUserId ?? h.by ?? h.actorId ?? null, verb: String(h.decision ?? h.what ?? h.action ?? ""), at: h.at ?? null, note: String(h.note ?? "") });

// the decisions in one record's history made by someone other than the person
function fromHistory(userId, list, { kind, cat, page, what }, since = NOTICES_FROM) {
  const out = [];
  for (const r of list) {
    const hist = (r.history ?? []).map(norm);
    hist.forEach((h, i) => {
      if (!h.by || h.by === userId || !h.at || h.at < since) return;
      // HR agreeing to a withdrawal writes "withdrawn" by HR (data/exits.js decideWithdrawal)
      const verb = kind === "exit" && h.verb === "withdrawn" ? "agreed to the withdrawal of" : kind === "exit" && h.verb === "approved-manager" ? "approved" : VERB[h.verb];   // QA-FIX 44: the manager stage of a resignation
      if (!verb) return;
      if (h.verb === "approved" && /^Approved with trip/.test(h.note)) return;   // an advance approved with its trip: the trip's own notice says it
      // an approval with a step after it (a later decision, or the request still waiting) says it goes on
      const first = (kind === "exit" && h.verb === "approved-manager") || h.verb === "approved" && (hist.slice(i + 1).some((x) => x.by !== userId && VERB[x.verb]) || /^(pending|waiting-)/.test(String(r.status ?? "")));
      out.push(make(kind, cat, r.id, h.at, h.by, `${nameOf(h.by)} ${verb} your ${what(r)}${first ? " at the first step; it goes on to the next approver" : ""}`, h.note, page, !REFUSED.has(h.verb)));
    });
    const c = r.cancelRequest;   // FIN C15
    if (c && c.decidedBy && c.decidedAt && c.decidedAt >= since && c.status !== "pending") {
      out.push(make(`${kind}-cancel`, cat, r.id, c.decidedAt, c.decidedBy, `${nameOf(c.decidedBy)} ${c.status === "approved" ? "approved" : "refused"} the cancellation of your ${what(r)}`, c.note, page, c.status === "approved"));
    }
  }
  return out;
}
const REFUSED = new Set(["rejected", "denied", "declined", "withdrawal-declined", "closed"]);   // QA-FIX 39: the red dot
function make(kind, cat, id, at, byId, sentence, reason, page, good = true) {
  const why = String(reason ?? "").trim();
  return { key: `decision:${kind}:${id}:${at}`, cat, kind, id, at, byId, reason: why, text: why ? `${sentence}: ${why}` : `${sentence}.`, page, good };
}

// helpdesk tickets and settlements keep their own stored notices; these word them with the name of who decided (and the resolution)
export function helpdeskNoticeSentence(n, label) {
  if (n.kind === "resolved" && n.byId) return `${nameOf(n.byId)} resolved your ticket ${label}, ${n.subject}${n.resolution ? `: ${n.resolution}` : "."}`;
  return null;
}
export const settlementNoticeSentence = (n) => (n.event === "settlement-approved" && n.own && n.by ? `${nameOf(n.by)} approved your final settlement` : n.text);

// IT requests keep their own stored notices (data/it-desk.js pushNotice: assigned, approved, rejected, done); the bell words them with the
// name and the reason from the request's timeline (itNoticeSentence below), so they are not counted twice.
export function itNoticeSentence(userId, n) {
  const full = getItRequest(userId, n.requestId);
  const e = [...(full?.timeline ?? [])].reverse().find((x) => x.kind === "status" && new RegExp(`-> ${n.kind === "assigned" ? "in-progress" : n.kind}\\b`).test(String(x.note ?? "")));
  const who = e?.actorId ? nameOf(e.actorId) : n.kind === "approved" || n.kind === "rejected" ? "The Admin" : "IT";
  const why = e ? (/: (.*)$/.exec(String(e.note ?? ""))?.[1] ?? "") : "";
  const title = full?.title ? ` (${full.title})` : "";
  if (n.kind === "assigned") { const a = [...(full?.timeline ?? [])].reverse().find((x) => x.kind === "assigned"); return `${a?.note ? nameOf(a.note) : "Someone in IT"} picked up your IT request ${n.requestId}${title}.`; }
  const verb = { approved: "approved", rejected: "sent back", done: "completed" }[n.kind] ?? n.kind;
  return `${who} ${verb} your IT request ${n.requestId}${title}${why ? `: ${why}` : "."}`;
}

export function decisionNotices(userId, { unreadOnly = false, since = NOTICES_FROM } = {}) {
  if (!getUser(userId)) return [];
  const mine = "requests/my-requests.html";
  const all = [
    ...fromHistory(userId, leaveOf(userId), { kind: "leave", cat: "leave", page: pageUrl("leave/my-leave.html"), what: (r) => `${typeLabel(r.type).toLowerCase()} request, ${requestDates(r)}` }, since),
    ...fromHistory(userId, regularizationsFor(userId), { kind: "correction", cat: "attendance", page: pageUrl(mine), what: (r) => `correction for ${formatDay(r.date)}` }, since),
    ...fromHistory(userId, expensesFor(userId), { kind: "expense", cat: "claims", page: pageUrl(mine), what: (c) => `expense claim of ${rupees(c.amount)}` }, since),
    ...fromHistory(userId, advancesFor(userId), { kind: "advance", cat: "claims", page: pageUrl(mine), what: (a) => `advance of ${rupees(a.amount)}` }, since),
    ...fromHistory(userId, tripsFor(userId), { kind: "trip", cat: "claims", page: pageUrl(mine), what: (t) => `trip ${t.id}${t.destination ? ` to ${t.destination}` : ""}` }, since),
    ...fromHistory(userId, shiftRequestsVisibleTo(userId).filter((r) => r.userId === userId), { kind: "shift", cat: "attendance", page: pageUrl(ATT_REQUESTS), what: (r) => `${r.type === "swap" ? "shift swap" : "shift change"} for ${formatDay(r.date)}` }, since),
    ...fromHistory(userId, allSavedPlaces().filter((p) => p.userId === userId && p.type === "temporary"), { kind: "place", cat: "attendance", page: pageUrl(MY_LOCATIONS), what: (p) => `temporary place ${p.name}` }, since),
    ...fromHistory(userId, exitRequestsOf(userId), { kind: "exit", cat: "other", page: pageUrl(mine), what: () => "resignation" }, since),
    ...fromHistory(userId, assetRequestsFor(userId), { kind: "asset", cat: "assets", page: pageUrl(mine), what: (r) => `asset request ${r.id}` }, since),
  ];
  const read = unreadOnly ? noticesRead(userId) : null;
  return all.filter((n) => !read || !read.has(n.key)).sort((a, b) => String(b.at).localeCompare(String(a.at)));
}