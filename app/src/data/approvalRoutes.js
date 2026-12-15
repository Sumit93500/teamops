// MG1: where an approval stands, for the inbox, the bell and the cards (data/approvers.js decides; this only reads the stores' items).
//   routeOfItem(kind, item)       the live route of an inbox item at its manager stage, or null (an HR / Finance stage, or no manager stage)
//   itemFlags(kind, item, me)     { route, delegated (to me), escalated } or null
//   handedOnFor(me)               the items waiting on someone covering for me: [{ kind, id, userId, title, toId }], read-only for me
//   movedUpNotices(me, opts)      my own requests that moved up a step: [{ key, kind, id, text, page }] (unread only with { unreadOnly })
// Nothing here writes (a notice is marked read by the bell, data/approvers.js markNoticeRead).
import { routeFor, localDay, routeWords, noticeKey, noticesRead, allDelegations, delegationState } from "../../../assets/js/data/approvers.js";
import { allRequests } from "../../../assets/js/data/leave-store.js";
import { allRegularizations } from "../../../assets/js/data/attendance-store.js";
import { isDayFix, fixRoute } from "../../../assets/js/data/attendance-requests.js";
import { allExpenses } from "../../../assets/js/data/expenses-store.js";
import { shiftRoute, shiftRequestsVisibleTo } from "../../../assets/js/data/shift-requests.js";
import { allVisits, getVisit } from "../../../assets/js/data/visits-store.js";
import { visitRoute } from "../../../assets/js/data/visits.js";
import { allSavedPlaces, allPlaceChanges, placeRoute } from "../../../assets/js/data/saved-places.js";
import { allTrips, getTrip, tripRoute } from "../../../assets/js/data/travel.js";   // TE1
import { allAdvances, getAdvance, advanceRoute } from "../../../assets/js/data/advances.js";
import { exitRoute, getExitRequest, exitsAtManager } from "../../../assets/js/data/exits.js";   // OX1
import { goalRoute, goalsAtManager } from "../../../assets/js/data/perf-goals.js";   // PM1
import { requisitionRoute, requisitionsAtManager } from "../../../assets/js/data/rec-requisitions.js";   // RC1
import { getUser } from "../../../assets/js/data/store.js";
import { pageUrl, MY_OPENINGS, MY_VISITS, MY_LOCATIONS, ATT_REQUESTS, PERFORMANCE } from "../routes.js";

const nameOf = (id) => getUser(id)?.name ?? id;
// AD2: workflow is the rules the request was sent under, when an Admin had changed them (data/workflow-settings.js)
const leaveRoute = (r) => routeFor({ userId: r.userId, kind: "leave", sentOn: r.appliedOn ?? null, workflow: r.workflow });
const corrRoute = (r) => (isDayFix(r) ? fixRoute(r) : routeFor({ userId: r.userId, kind: "attendance", sentOn: r.appliedOn ?? null, workflow: r.workflow }));
const expRoute = (c) => routeFor({ userId: c.userId, kind: "expenses", sentOn: c.appliedOn ?? null, workflow: c.workflow });
const waitingVisit = (v) => v.status === "pending" || (v.status === "in-progress" && v.approvalPending);

export function routeOfItem(kind, r) {
  if (!r) return null;
  if (kind === "leave") return r.stage === "manager" ? leaveRoute(r) : null;
  if (kind === "corrections") return isDayFix(r) || r.stage === "manager" ? corrRoute(r) : null;
  if (kind === "expenses") return r.stage === "manager" ? expRoute(r) : null;
  if (kind === "shiftChanges") return shiftRoute(r);
  if (kind === "visits") { const v = getVisit(r.visitId ?? r.id); return v ? visitRoute(v.personId, v) : null; }
  if (kind === "visitLocations") return visitRoute(r.personId ?? r.userId);
  if (kind === "places") return placeRoute(r);
  if (kind === "trips") { const t = getTrip(r.id); return t?.status === "waiting-manager" ? tripRoute(t) : null; }   // TE1: the manager stage only
  if (kind === "advances") { const a = getAdvance(r.id); return a?.status === "waiting-manager" ? advanceRoute(a) : null; }
  if (kind === "exits") { const x = getExitRequest(r.id); return x?.status === "waiting-manager" ? exitRoute(x) : null; }   // OX1
  if (kind === "goals") return goalRoute(r);   // PM1
  if (kind === "requisitions") return r.status === "waiting-manager" ? requisitionRoute(r) : null;   // RC1: the manager stage only
  return null;
}
export function itemFlags(kind, r, viewerId) {
  const route = routeOfItem(kind, r);
  if (!route) return null;
  return { route, delegated: route.via === "delegate" && route.approverId === viewerId, escalated: Boolean(route.escalated) };
}

// every pending manager-stage item, with its route: [{ kind, id, userId, title, route, page }]
function waitingItems(only = null) {
  const out = [];
  const add = (kind, id, userId, title, route, page) => { if (route) out.push({ kind, id, userId, title, route, page }); };
  const mine = (userId) => !only || userId === only;
  for (const r of allRequests()) if (r.status === "pending" && r.stage === "manager" && mine(r.userId)) add("leave", r.id, r.userId, "leave request", leaveRoute(r), "requests/my-requests.html");
  for (const r of allRegularizations()) if (r.status === "pending" && (isDayFix(r) || r.stage === "manager") && mine(r.userId)) add("corrections", r.id, r.userId, "attendance request", corrRoute(r), ATT_REQUESTS);
  for (const c of allExpenses()) if (c.status === "pending" && c.stage === "manager" && mine(c.userId)) add("expenses", c.id, c.userId, "expense claim", expRoute(c), "requests/my-requests.html");
  for (const v of allVisits()) if (waitingVisit(v) && mine(v.personId)) add("visits", v.id, v.personId, "visit", visitRoute(v.personId, v), MY_VISITS);
  for (const p of allSavedPlaces()) if (p.type === "temporary" && p.state === "pending" && mine(p.userId)) add("places", p.id, p.userId, "temporary place", placeRoute(p), MY_LOCATIONS);
  for (const c of allPlaceChanges()) if (c.status === "waiting-manager" && mine(c.userId)) add("places", c.id, c.userId, "location change", placeRoute(c), MY_LOCATIONS);
  for (const t of allTrips()) if (t.status === "waiting-manager" && mine(t.userId)) add("trips", t.id, t.userId, "trip request", tripRoute(t), "requests/claim-expense.html");   // TE1
  for (const a of allAdvances()) if (a.status === "waiting-manager" && mine(a.userId)) add("advances", a.id, a.userId, "advance request", advanceRoute(a), "requests/claim-expense.html");
  for (const x of exitsAtManager()) if (mine(x.userId)) add("exits", x.id, x.userId, "resignation", exitRoute(x), "requests/my-requests.html");   // OX1
  for (const g of goalsAtManager()) if (mine(g.ownerId)) add("goals", g.id, g.ownerId, "goal", goalRoute(g), PERFORMANCE);   // PM1
  for (const r of requisitionsAtManager()) if (mine(r.hiringManagerId)) add("requisitions", r.id, r.hiringManagerId, "opening", requisitionRoute(r), MY_OPENINGS);   // RC1
  return out;
}

export function handedOnFor(userId) {
  if (!getUser(userId) || !allDelegations().some((d) => d.fromId === userId && delegationState(d) === "live")) return [];
  const shifts = shiftRequestsVisibleTo(userId).filter((r) => r.status === "pending").map((r) => ({ kind: "shiftChanges", id: r.id, userId: r.userId, title: "shift request", route: shiftRoute(r) }));
  return [...waitingItems(), ...shifts].filter((x) => x.route.via === "delegate" && x.route.delegatorId === userId && x.userId !== userId)
    .map((x) => ({ kind: x.kind, id: x.id, userId: x.userId, title: `${x.title[0].toUpperCase()}${x.title.slice(1)}: ${nameOf(x.userId)}`, toId: x.route.approverId }));
}

export function movedUpNotices(userId, { unreadOnly = false } = {}) {
  if (!getUser(userId)) return [];
  const read = unreadOnly ? noticesRead(userId) : null;
  const shifts = shiftRequestsVisibleTo(userId).filter((r) => r.status === "pending" && r.userId === userId).map((r) => ({ kind: "shiftChanges", id: r.id, userId, title: "shift request", route: shiftRoute(r), page: ATT_REQUESTS }));
  return [...waitingItems(userId), ...shifts].filter((x) => x.route.escalated)
    .map((x) => ({ key: noticeKey(x.kind, x.id, x.route), kind: x.kind, id: x.id, text: `Your ${x.title} ${x.id} moved up to ${routeWords(x.route, "HR")}`, page: pageUrl(x.page) }))
    .filter((n) => !read || !read.has(n.key));
}
// for the cards: the day a pending item reached its approver, in words the inbox already uses
export const sentDay = (stamp) => localDay(stamp);