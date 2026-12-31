// data/it-desk.js (IT1, 2026-11-22): the IT desk's workflows. Data, rules and permissions only: the IT screens come next round.
// Records: data/it-store.js; rules: data/it-rules.js; licences: data/licences.js; credentials: data/credentials.js (every credential
// step goes through its request-verified functions, which check the approval themselves).
//
// A request moves only along it-rules.js TRANSITIONS: open -> in progress (when an IT person is assigned) -> awaiting approval
// (sensitive ones, submitted by IT) -> approved or rejected (the Admin; a rejected one goes back to IT) -> done; or cancelled. Every
// step is a timeline entry, only ever added. Sensitive: new-account, access-request, offboarding, and a password reset or unlock for an
// account that holds Admin, HR or Finance. Non-sensitive ones are executed by IT alone and still land on the Admin's review trail.
//
// Who sees a request: whoever raised it, IT (it:requests-handle) and the Admin (it:approve). A manager sees what they raised, nothing
// more. Who works it: its IT assignee; an Admin only through the documented override (a reason; flagged on the trail), never the
// new-account hand-over. Who approves: it:approve, never the requester, the subject or anyone who worked on it; IT never.
//
// The main case (point 14): HR adds an employee -> newSignIn opens a new-account request (no credential exists) -> IT prepares it
// (prepareNewAccount: role, work email, department, manager, start date; never the Admin role unless an Admin raised it) and submits
// it -> the Admin approves (the prepared details are applied to the record as the Admin) or rejects with a reason (back to IT) -> the
// IT person who prepared it hands over (handOverAccount): the temporary password and the 48-hour link are made then and returned once,
// to them only. An Admin adding an employee keeps the direct flow (credentials.js createAccount: flagged "admin override").
//
//   requests   createRequest  newSignIn  openNewAccountRequest  assignRequest  addComment  prepareNewAccount  submitForApproval
//              approveRequest  rejectRequest  resumeRequest  cancelRequest
//   executing  handOverAccount  executeReset  executeUnlock  fulfilAssetRequest  fulfilAssetReturn  fulfilSoftwareRequest  resolveIssue
//   offboarding  openOffboarding  tickChecklist  executeOffboardingDisable  waiveOffboardingItem  completeOffboarding
//   reads      requestsFor  getItRequest  pendingItApprovals (IT_WAITING_KIND)  itQueue  overdueRequests  exitsWithoutOffboarding
//              itActivity  unreviewedCount  itNoticesFor   writes: markReviewed  markNoticeRead  setSlaHours   slaHours
// POLISH-2 (step B): split by responsibility into data/it-desk/; this file is its front door and exports what it always did.
//   common.js        who is who, finding a request, moving it one step and its audit line
//   raise.js         raising requests and working them up to the decision
//   execute.js       carrying out a decided request: hand-over, reset, unlock, assets, software, issues
//   offboarding.js   offboarding and its checklist
//   reads.js         what each viewer sees, the review trail, notices and the reply times

export { IT_WAITING_KIND } from "./it-desk/common.js";
export {
  createRequest, newSignIn, openNewAccountRequest, openPlaceChangeRequest, closePlaceChangeRequest, assignRequest, addComment, prepareNewAccount,
  submitForApproval, approveRequest, rejectRequest, resumeRequest, cancelRequest,
} from "./it-desk/raise.js";
export {
  handOverAccount, executeReset, executeUnlock, fulfilAssetRequest, issueAssetLinked, fulfilAssetReturn, fulfilSoftwareRequest, resolveIssue,
} from "./it-desk/execute.js";
export { openOffboarding, tickChecklist, executeOffboardingDisable, waiveOffboardingItem, completeOffboarding } from "./it-desk/offboarding.js";
export {
  requestsFor, getItRequest, pendingItApprovals, itQueue, overdueRequests, exitsWithoutOffboarding, itActivity, unreviewedCount, markReviewed,
  itNoticesFor, markNoticeRead, itDecidedBy, soleAdmin, breakGlassOpen, needsBreakGlass, itSummary, EXEC_ACTION, availableActions, openPasswordReset,
  slaHours, setSlaHours,
} from "./it-desk/reads.js";