// OX1: how a resignation, a withdrawal and a checklist task read in the Approvals inbox, the approval card, the bell and the Admin dashboard.
// data/exits.js and data/onboarding.js decide everything. A checklist task is never approved: it opens on its plan's page.
import { decideExit, decideWithdrawal, getExitRequest, exitTasksFor } from "../../../assets/js/data/exits.js";
import { onboardingTasksFor } from "../../../assets/js/data/onboarding.js";
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { taskPage } from "../shell/ox1Access.js";
import { pageUrl } from "../routes.js";

const lastDay = (r) => formatDay(r.lastDay, true);
const PENDING = { "waiting-manager": "pending", "waiting-hr": "pending", withdrawn: "cancelled", completed: "approved" };
export const exitItem = (id) => { const r = getExitRequest(id); return r ? { ...r, status: PENDING[r.status] ?? r.status } : null; };
export const withdrawalItem = (id) => { const r = getExitRequest(id); return r ? { ...r, status: r.withdrawal ? "pending" : "approved" } : null; };
export const planTaskItem = (id) => [...onboardingTasksFor(getCurrentUserId()), ...exitTasksFor(getCurrentUserId())].find((t) => t.id === id) ?? null;
export const exitTitle = (r) => `Resignation: ${nameOf(r.userId)}`;
export const exitDetails = (r) => `Last working day ${lastDay(r)}, ${r.reason.toLowerCase()}${r.status === "waiting-hr" ? ", HR stage" : ""}`;
export const withdrawalTitle = (r) => `Withdrawal: ${nameOf(r.userId)}`;
export const withdrawalDetails = (r) => `Asks to withdraw the resignation (last working day ${lastDay(r)})${r.withdrawal?.note ? `: ${r.withdrawal.note}` : ""}`;
export const taskTitle = (t) => t.title;
export const taskDetails = (t) => `${t.what === "exit" ? "Exit" : "Onboarding"} of ${nameOf(t.userId)}, due ${formatDay(t.due, true)}${t.required ? "" : ", optional"}`;
export const taskLink = (t) => pageUrl(taskPage(t, getCurrentUserId()));
export const exitRows = (r) => [["Last working day", lastDay(r)], ["Notice period", `${r.noticeDays} days`], ["Their reason", r.reason], ...(r.note ? [["Note", r.note]] : []), ["Applied", formatDay(r.appliedOn)], ["Stage", r.status === "waiting-hr" ? "HR" : "Manager, then HR"]];
export const withdrawalRows = (r) => [["Last working day", lastDay(r)], ...(r.withdrawal?.note ? [["Why", r.withdrawal.note]] : []), ["If you agree", "The resignation ends and its exit plan is cancelled"]];
export const taskRows = (t) => [["Task", t.title], ["For", `${t.what === "exit" ? "Exit" : "Onboarding"} of ${nameOf(t.userId)}`], ["Due", formatDay(t.due, true)], ["Required", t.required ? "Yes" : "No"]];
export const EXIT_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decideExit(id, actorUserId, action === "approve" ? "approve" : "reject", note ?? ""),
  describe: (r) => `${nameOf(r.userId)}: last working day ${lastDay(r)}`,
  noteId: "exit-note",
  labels: { title: "Reject the resignation", placeholder: "The employee sees this", question: "Approve this resignation?", rejected: "Resignation rejected.",
    approved: (r) => (r.record.status === "waiting-hr" ? "Approved. It goes to HR next." : "Resignation approved. Start the exit plan on the Exit page.") },
};
export const WITHDRAWAL_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decideWithdrawal(id, actorUserId, action === "approve" ? "agree" : "decline", note ?? ""),
  describe: (r) => `${nameOf(r.userId)}: last working day ${lastDay(r)}`,
  noteId: "withdrawal-note",
  ownNote: true,   // AD2: a withdrawal isn't the resignation's approval: declining it always needs a reason
  labels: { buttons: ["Decline", "Agree"], title: "Decline the withdrawal", placeholder: "The employee sees this", submit: "Decline", question: "Agree to the withdrawal?", confirm: "Agree", approved: "The resignation is withdrawn.", rejected: "Withdrawal declined: the resignation stands." },
};