// What waits for a person's decision, in the React app (L2): ui/waiting.js's five kinds plus home location changes
// (data/locations-store.js pendingLocationChanges: an Admin with locations:review, never their own). The inbox lists
// them; its stat, the sidebar's Approvals count, the topbar's bell and the Admin dashboard's card count them from here,
// so they can't disagree. The old site's ui/waiting.js is unchanged (it has no location pages).
import { waitingFor as oldWaitingFor } from "../../../assets/js/ui/waiting.js";
import { pendingLocationChanges } from "../../../assets/js/data/locations-store.js";
import { getUser } from "../../../assets/js/data/store.js";
import { pendingProfileChanges } from "../../../assets/js/data/employee-record.js";
import { pendingOvertime } from "../../../assets/js/data/overtime-store.js";
import { pendingUnlockRequests } from "../../../assets/js/data/lockouts.js";
import { pendingVisitItems } from "../../../assets/js/data/visits.js";   // CV1
import { pendingItApprovals } from "../../../assets/js/data/it-desk.js";   // IT2
import { pendingDayFixesFor } from "../../../assets/js/data/attendance-requests.js";   // AT1
import { pendingShiftDecisionsFor, pendingSwapConsentsFor } from "../../../assets/js/data/shift-requests.js";   // AT1
import { placeDecisionsFor } from "../../../assets/js/data/saved-places.js";   // CI2
import { tripsWaitingFor } from "../../../assets/js/data/travel.js";   // TE1
import { advancesWaitingFor } from "../../../assets/js/data/advances.js";   // TE1
import { exitsWaitingFor, exitTasksFor } from "../../../assets/js/data/exits.js";   // OX1
import { onboardingTasksFor } from "../../../assets/js/data/onboarding.js";
import { ticketsWaitingFor } from "../../../assets/js/data/helpdesk.js";   // HD1
import { goalsWaitingFor } from "../../../assets/js/data/perf-goals.js";   // PM1
import { reopensWaitingFor } from "../../../assets/js/data/self-reviews.js";
import { appealsWaitingFor } from "../../../assets/js/data/review-results.js";   // PM2
import { plansWaitingFor } from "../../../assets/js/data/improvement-plans.js";
import { payItemsWaitingFor } from "../../../assets/js/data/pay-items.js";   // PY1
import { settlementsWaitingFor } from "../../../assets/js/data/settlements.js";   // PY2
import { requisitionsWaitingFor } from "../../../assets/js/data/rec-requisitions.js";   // RC1
import { offersWaitingFor } from "../../../assets/js/data/rec-offers.js";

// { leave, corrections, expenses, assets, salary, locations, profile, overtime }: arrays, in store order. E1: profile, a person's own bank or
// tax change waiting for Finance (salary:edit) or HR / Admin (users:edit), never for themself (data/employee-record.js).
// F2: unlock, a locked account waiting for the Admin (accounts:unlock; data/lockouts.js), while the lock is on.
// CV1: visits, a client / official visit waiting for the person's manager (HR or an Admin for someone without one; data/visits.js).
// CV1b: visitLocations, a punch made as "location unavailable" waiting for the same approver's OK (Accept with a note, or Reject with a reason).
// SH1: overtime, a day's overtime waiting for the person's manager (HR or an Admin for someone without one; data/overtime-store.js).
// IT2: itApprovals, an IT request waiting for this Admin (data/it-desk.js pendingItApprovals; the inbox, the card, the bell, the sidebar's count and the
// Admin dashboard all count it from here, once). The card shows who it is about, so each carries that as userId. assets: the old asset-request chain
// (manager, then an Admin) is closed: nothing new is made and nothing waits on it; its history stays readable in My requests.
// AT1: corrections: a day fix waits for the person's manager by the relation now (HR for someone nobody manages: data/attendance-requests.js
// pendingDayFixesFor), so the older chain's list keeps only the older requests. shiftChanges: a shift change or swap waiting for the manager
// (data/shift-requests.js); swapConsents: a swap waiting for this teammate's agreement. Each carries requestedAt.
// CI2: places, a temporary place or a location change waiting for the person's manager (HR for someone nobody manages; data/saved-places.js).
// TE1: trips and advances, waiting for the person's manager, then Finance (advances:manage) where the trip or the advance needs it
// (HR, approvals:settings, for someone nobody manages; data/travel.js, data/advances.js). Each carries requestedAt.
// OX1: exits, a resignation at this person's stage (the manager, then HR); exitWithdrawals, a withdrawal of an approved one that HR agrees to;
// planTasks, the open onboarding and exit tasks this person owns (worked on from the plan's page, never approved). Each carries requestedAt.
// HD1: tickets, the open helpdesk tickets assigned to this person (worked on from the ticket's page, never approved; data/helpdesk.js hides an
// anonymous raiser: userId null, requesterName "Anonymous").
// PM1: goals, an individual goal at this person (the manager, their delegate, or one step up); reviewReopens, a submitted self-review its owner asks
// to reopen (the manager; HR for someone nobody manages). Both are opened on the Performance page and answered there.
// PM2: appeals, a disagreement with a released result, and plans, an improvement plan to start: both go straight to HR (performance:manage) and are
// decided on the Performance page. A plan is never in the header search (shell/searchResults.js).
// RC1: requisitions, an opening at this person's stage (the requester's manager, then HR, then Finance), and offers (HR, then Finance, who sees the candidate's
// number and not the name). Both are opened on their own page and decided there (docs/recruitment.md).
// PY1: payitems, a one-time item for somebody's pay: Finance, never whoever added it or is paid by it. Opened on Payroll inputs and decided there.
// PY2: settlements, a final settlement at this person's step (HR, then Finance), never whoever built it or is paid by it. Opened on its own page and decided there.
const itItem = (r) => ({ ...r, userId: r.subjectPersonId ?? r.requesterId, requestedAt: r.createdAt });
const shiftItem = (r) => ({ ...r, requestedAt: r.history[0].at });
function ox1Waiting(userId) {
  const all = userId ? exitsWaitingFor(userId) : [];
  return { exits: all.filter((r) => r.stage !== "withdrawal"), exitWithdrawals: all.filter((r) => r.stage === "withdrawal").map((r) => ({ ...r, requestedAt: r.withdrawal.askedAt })), planTasks: userId ? [...onboardingTasksFor(userId), ...exitTasksFor(userId)] : [] };
}
export function waitingFor(userId, roleKey) {
  const known = Boolean(getUser(userId));
  const old = oldWaitingFor(userId, roleKey);
  return { ...old, corrections: [...old.corrections.filter((r) => !r.at1), ...(known ? pendingDayFixesFor(userId) : [])], shiftChanges: known ? pendingShiftDecisionsFor(userId).map(shiftItem) : [], tickets: known ? ticketsWaitingFor(userId) : [], goals: known ? goalsWaitingFor(userId) : [], reviewReopens: known ? reopensWaitingFor(userId) : [], appeals: known ? appealsWaitingFor(userId) : [], plans: known ? plansWaitingFor(userId) : [], requisitions: known ? requisitionsWaitingFor(userId) : [], offers: known ? offersWaitingFor(userId) : [], payitems: known ? payItemsWaitingFor(userId) : [], settlements: known ? settlementsWaitingFor(userId) : [], swapConsents: known ? pendingSwapConsentsFor(userId).map(shiftItem) : [], assets: [], itApprovals: known ? pendingItApprovals(userId).map(itItem) : [], locations: known ? pendingLocationChanges(userId, roleKey) : [], profile: known ? pendingProfileChanges(userId) : [], overtime: known ? pendingOvertime(userId) : [], unlock: known ? pendingUnlockRequests(userId) : [], visits: known ? pendingVisitItems(userId).filter((x) => x.kind === "visit") : [], visitLocations: known ? pendingVisitItems(userId).filter((x) => x.kind === "location") : [], places: known ? placeDecisionsFor(userId) : [], trips: known ? tripsWaitingFor(userId) : [], advances: known ? advancesWaitingFor(userId) : [], ...ox1Waiting(known ? userId : null) };
}

export function waitingCount(userId, roleKey) {
  return Object.values(waitingFor(userId, roleKey)).reduce((n, list) => n + list.length, 0);
}