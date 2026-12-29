// data/myRequests.js (QA-FIX 36, 2026-12-29): one person's own requests, the list My requests draws, and ONE meaning of "open".
// The employee dashboard's Open requests card, its Needs you line ("N of your requests wait") and the sidebar's My requests count read
// openMyRequests(), so they always agree with the Pending tab of My requests. Before this the card left out the old asset requests
// and Needs you left out IT requests, so the two numbers disagreed.
// Open = what My requests lists under Pending: a leave, a correction, a claim or an asset request still waiting (own-requests.js), and
// an IT request not done, rejected or cancelled.
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { ownRequests } from "../../../assets/js/data/own-requests.js";
import { requestsFor as itRequestsFor } from "../../../assets/js/data/it-desk.js";

export const IT_TAB = { done: "approved", rejected: "rejected", cancelled: "cancelled" };

// [{ kind: "leave" | "attendance" | "expense" | "asset" | "it", r, status, id, sent }], newest sent first
export function myRequestRows(userId) {
  const it = itRequestsFor(userId, { mine: true }).map((request) => ({ kind: "it", r: request, status: IT_TAB[request.status] ?? "pending", id: request.id, sent: localDayOf(request.createdAt) }));
  return [...ownRequests(userId).map(({ kind, request, status }) => ({ kind, r: request, status, id: request.id, sent: request.appliedOn })), ...it]
    .sort((a, b) => b.sent.localeCompare(a.sent) || b.id.localeCompare(a.id));
}

export const openMyRequests = (userId) => myRequestRows(userId).filter((x) => x.status === "pending");