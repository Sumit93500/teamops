// data/rec-requisitions.js (RC1, 2026-12-15): asking for a new opening, and the opening it becomes (docs/recruitment.md).
//   row { id "RQ-n", designation, department (code), officeId, headcount, employmentType, reason new | replacement | growth, replacesUserId | null,
//         level | null, startDate, description, skills [text], budget null | { min, max } (rupees a year), hiringManagerId, status, createdAt, appliedOn | null,
//         approvedOn | null, closedOn | null, history [{ at, by, what, note }], workflow? (AD2: the rules it was sent under) }
//   status  draft -> waiting-manager -> waiting-hr -> waiting-finance -> approved <-> on-hold -> closed; or rejected. "filled" is worked out (hires >= headcount).
// Who decides: the requester's own manager (data/approvers.js, kind "requisition"), then HR (recruitment:manage), then Finance (budgets:manage). Nobody on the
// manager stage's route: HR decides that stage, and it goes on to Finance. Nobody decides their own.
// WHO SEES ONE: the requester, recruiters, Finance, and whoever decides or decided it. The budget band is in the view for exactly those people.
//   reads   requisitionFor(viewerId, id)  requisitionsFor(viewerId)  myRequisitions(userId)  requisitionsWaitingFor(viewerId)  openOpenings(userId)
//   writes  saveRequisition(actorId, fields, id?)  sendRequisition(actorId, id)  decideRequisition(id, deciderId, decision, note)
//           holdRequisition / resumeRequisition / closeRequisition(actorId, id, note)  deleteDraft(actorId, id)
import { getAllDepartments, getAllUsers } from "./store.js";
import { DESIGNATIONS } from "./users.js";
import { getOffice } from "./offices-store.js";
import { EMPLOYMENT_TYPES } from "./checklists.js";
import { isValidDate, dayNumber } from "./holidays.js";
import { routeFor, decidesRoute, noteEscalatedDecision, todayLocal, isPeopleManager } from "./approvers.js";
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";
import { exitRequestsOf } from "./exits.js";
import { managerOf } from "./reporting.js";
import { logEvent } from "./audit-trail.js";
import { boxOf, keep, rowsOf, rowOf, active, isRecruiter, isFinance, hiresOf, statusOf, isOpen, fail, copy, clean, textOf, iso, badText, nameOf, SAVE_FAILED } from "./rec-store.js";
import { LEVELS } from "./rec-settings.js";

const KIND = "requisition";
export const REASONS = { new: "A new role", replacement: "Replacing someone who left", growth: "The team is growing" };
export const REQUISITION_STATUS = { draft: "Draft", "waiting-manager": "Waiting for the manager", "waiting-hr": "Waiting for HR", "waiting-finance": "Waiting for Finance", approved: "Open", "on-hold": "On hold", filled: "Filled", closed: "Closed", rejected: "Rejected" };
export const STAGE_OWNER = { "waiting-manager": "the manager", "waiting-hr": "HR", "waiting-finance": "Finance" };
export const MAX_HEADCOUNT = 50, DESCRIPTION_MAX = 4000, MAX_SKILLS = 15, BUDGET_MAX = 1000000000;
const note = (row, by, what, text = "") => row.history.push({ at: iso(), by, what, note: text });
const log = (actorId, row, kind, detail) => logEvent({ actorId, userId: row.hiringManagerId, kind, detail: `${row.id}: ${detail}` });

export const mayRaise = (userId) => Boolean(active(userId)) && isPeopleManager(userId);
export const designationChoices = () => [...new Set(DESIGNATIONS.map((d) => d.title))].sort();
// people who left (or whose resignation is approved): a manager's own former reports, a recruiter everyone's
export function leaverChoices(viewerId) {
  if (!mayRaise(viewerId)) return [];
  const all = isRecruiter(viewerId);
  return getAllUsers().filter((u) => u.id !== viewerId && (all || managerOf(u.id) === viewerId || u.reportingManagerId === viewerId))
    .filter((u) => u.status === "inactive" || exitRequestsOf(u.id).some((r) => ["approved", "completed"].includes(r.status)))
    .map((u) => ({ id: u.id, name: u.name, designation: u.designation ?? "" })).sort((a, b) => a.name.localeCompare(b.name));
}

// ---------- the route ----------
export const requisitionRoute = (r) => routeFor({ userId: r.hiringManagerId, kind: KIND, sentOn: r.appliedOn ?? null, workflow: r.workflow });
export function mayDecideRequisition(deciderId, r) {
  const d = active(deciderId);
  if (!d || !r || d.id === r.hiringManagerId) return false;
  if (r.status === "waiting-finance") return isFinance(d.id);
  if (r.status === "waiting-hr") return isRecruiter(d.id);
  if (r.status !== "waiting-manager") return false;
  const route = requisitionRoute(r);
  return route.approverId ? decidesRoute(route, d.id) : isRecruiter(d.id);
}
const decidedBy = (r, id) => r.history.some((h) => h.by === id && ["approved-manager", "approved-hr", "approved", "rejected"].includes(h.what));
// who may read it at all, which is also who may read its budget
export const maySeeRequisition = (viewerId, r) => Boolean(active(viewerId) && r) && (r.hiringManagerId === viewerId
  || (r.status !== "draft" && (isRecruiter(viewerId) || isFinance(viewerId) || mayDecideRequisition(viewerId, r) || decidedBy(r, viewerId))));

const deptName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? code;
// the facts of an opening anyone in the company may read: never the budget, the reason or who it replaces
const publicFacts = (r) => ({ id: r.id, designation: r.designation, department: r.department, departmentName: deptName(r.department), office: getOffice(r.officeId)?.name ?? "", employmentType: r.employmentType, level: r.level, description: r.description, skills: [...r.skills] });
function view(r, today = todayLocal()) {
  const route = r.status === "waiting-manager" ? requisitionRoute(r) : null, hires = hiresOf(r.id);
  return { ...copy(r), departmentName: deptName(r.department), office: getOffice(r.officeId)?.name ?? "", hiringManager: nameOf(r.hiringManagerId), replaces: r.replacesUserId ? nameOf(r.replacesUserId) : null,
    state: statusOf(r), hires, left: Math.max(0, r.headcount - hires), ageDays: r.approvedOn ? Math.max(0, dayNumber(r.closedOn ?? today) - dayNumber(r.approvedOn)) : null,
    withWhom: route ? (route.approverId ? nameOf(route.approverId) : "HR") : r.status === "waiting-hr" ? "HR" : r.status === "waiting-finance" ? "Finance" : null };
}
export function requisitionFor(viewerId, id) {
  const r = rowOf("requisitions", id);
  return maySeeRequisition(viewerId, r) ? { ...view(r), mayDecide: mayDecideRequisition(viewerId, r) } : null;
}
const newest = (list) => [...list].sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }));
// recruiters: every one that was sent; null for anyone else
export const requisitionsFor = (viewerId) => (isRecruiter(viewerId) ? newest(rowsOf("requisitions").filter((r) => r.status !== "draft")).map((r) => view(r)) : null);
export const myRequisitions = (userId) => (active(userId) ? newest(rowsOf("requisitions").filter((r) => r.hiringManagerId === userId)).map((r) => view(r)) : []);
export const requisitionsWaitingFor = (viewerId) => rowsOf("requisitions").filter((r) => mayDecideRequisition(viewerId, r)).map((r) => ({ ...view(r), userId: r.hiringManagerId, requestedAt: r.history.filter((h) => ["sent", "approved-manager", "approved-hr"].includes(h.what)).at(-1)?.at ?? r.createdAt }));
export const requisitionsAtManager = () => copy(rowsOf("requisitions").filter((r) => r.status === "waiting-manager"));   // for the routes (who covers, what moved up)
export const decidedRequisitions = (viewerId) => newest(rowsOf("requisitions").filter((r) => decidedBy(r, viewerId))).map((r) => view(r));
export const rawRequisition = (id) => copy(rowOf("requisitions", id));   // data modules only: carries the budget
// what everyone may refer someone for
export const openOpenings = (userId) => (active(userId) ? rowsOf("requisitions").filter(isOpen).map(publicFacts) : []);
export const openingTitle = (id) => { const r = rowOf("requisitions", id); return r ? `${r.designation}, ${deptName(r.department)}` : id; };

// ---------- writing one ----------
const whole = (v) => (String(v ?? "").trim() === "" ? null : Number(v));
function check(actorId, f, today) {
  const row = {
    designation: clean(f.designation), department: String(f.department ?? ""), officeId: String(f.officeId ?? ""), headcount: whole(f.headcount), employmentType: f.employmentType, reason: f.reason,
    replacesUserId: f.reason === "replacement" ? f.replacesUserId || null : null, level: f.level || null, startDate: String(f.startDate ?? ""), description: textOf(f.description),
    skills: [...new Set((Array.isArray(f.skills) ? f.skills : String(f.skills ?? "").split(",")).map(clean).filter(Boolean))], budget: null,
  };
  if (!designationChoices().includes(row.designation)) return fail("Choose the designation.", "designation");
  if (!getAllDepartments().some((d) => d.code === row.department)) return fail("Choose the department.", "department");
  if (!getOffice(row.officeId)) return fail("Choose the office.", "officeId");
  if (!Number.isInteger(row.headcount) || row.headcount < 1 || row.headcount > MAX_HEADCOUNT) return fail(`Enter how many people, from 1 to ${MAX_HEADCOUNT}.`, "headcount");
  if (!EMPLOYMENT_TYPES.includes(row.employmentType)) return fail("Choose the employment type.", "employmentType");
  if (!Object.hasOwn(REASONS, row.reason)) return fail("Choose the reason.", "reason");
  if (row.reason === "replacement" && !leaverChoices(actorId).some((u) => u.id === row.replacesUserId)) return fail("Choose who is being replaced.", "replacesUserId");
  if (row.level && !LEVELS.includes(row.level)) return fail("Choose a level from the list.", "level");
  if (!isValidDate(row.startDate)) return fail("Pick the date you would like them to start.", "startDate");
  if (row.startDate < today) return fail("The start date can't be in the past.", "startDate");
  if (row.description.length < 20 || badText(row.description, DESCRIPTION_MAX)) return fail(`Describe the job (20 to ${DESCRIPTION_MAX} characters, without < or >).`, "description");
  if (row.skills.length > MAX_SKILLS || row.skills.some((s) => badText(s, 40))) return fail(`List at most ${MAX_SKILLS} skills, 40 characters each.`, "skills");
  const min = whole(f.budgetMin), max = whole(f.budgetMax);
  if (min !== null || max !== null) {
    if (!Number.isInteger(min) || min < 1 || min > BUDGET_MAX) return fail("Enter the lowest yearly pay in whole rupees.", "budgetMin");
    if (!Number.isInteger(max) || max < min || max > BUDGET_MAX) return fail("Enter the highest yearly pay, at least the lowest.", "budgetMax");
    row.budget = { min, max };
  }
  return { ok: true, row };
}
// a draft: only its requester sees or changes it
export function saveRequisition(actorId, fields = {}, id = null, today = todayLocal()) {
  if (!mayRaise(actorId)) return fail("Only someone who manages people can ask for an opening.");
  const b = boxOf("requisitions"), old = id ? b.list.find((r) => r.id === id) : null;
  if (id && (!old || old.hiringManagerId !== actorId || old.status !== "draft")) return fail("This one can't be changed any more.");
  const c = check(actorId, fields, today);
  if (!c.ok) return c;
  const row = old ? Object.assign(old, c.row) : { id: `RQ-${b.next}`, ...c.row, hiringManagerId: actorId, status: "draft", createdAt: iso(), appliedOn: null, approvedOn: null, closedOn: null, history: [] };
  if (!old) { b.list.push(row); b.next += 1; }
  if (!keep("requisitions", b)) return fail(SAVE_FAILED);
  log(actorId, row, "rec-requisition-saved", "draft");
  return { ok: true, record: view(row) };
}
export function deleteDraft(actorId, id) {
  const b = boxOf("requisitions"), row = b.list.find((r) => r.id === id);
  if (!row || row.hiringManagerId !== actorId || row.status !== "draft") return fail("Only your own draft can be deleted.");
  b.list = b.list.filter((r) => r !== row);
  if (!keep("requisitions", b)) return fail(SAVE_FAILED);
  log(actorId, row, "rec-requisition-deleted", "draft deleted");
  return { ok: true };
}
export function sendRequisition(actorId, id, today = todayLocal()) {
  const b = boxOf("requisitions"), row = b.list.find((r) => r.id === id);
  if (!row || row.hiringManagerId !== actorId || row.status !== "draft" || !mayRaise(actorId)) return fail("This one can't be sent.");
  if (row.startDate < today) return fail("The start date has passed: change it first.", "startDate");
  Object.assign(row, { status: "waiting-manager", appliedOn: today, ...workflowStamp(KIND) });
  note(row, actorId, "sent");
  if (!keep("requisitions", b)) return fail(SAVE_FAILED);
  log(actorId, row, "rec-requisition-sent", "draft to waiting-manager");
  return { ok: true, record: view(row) };
}
// decision "approve" | "reject". One stage at a time, in the route's order.
export function decideRequisition(id, deciderId, decision, noteText = "", today = todayLocal()) {
  const b = boxOf("requisitions"), row = b.list.find((r) => r.id === id);
  if (!row) return fail("That request wasn't found.");
  if (!mayDecideRequisition(deciderId, row)) return fail("You can't decide this one.");
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject it.");
  const text = clean(noteText), from = row.status;
  if (badText(text, 1000)) return fail("Keep the comment to 1000 characters, without < or >.", "note");
  if (decision === "reject" && text.length < 3 && (text || needsRejectNote(row))) return fail("Say why it is rejected (3 characters or more).", "note");
  const route = from === "waiting-manager" ? requisitionRoute(row) : null;
  if (decision === "reject") { row.status = "rejected"; note(row, deciderId, "rejected", text); }
  else if (from === "waiting-manager" && route.approverId) { row.status = "waiting-hr"; note(row, deciderId, "approved-manager", text); }
  else if (from !== "waiting-finance") { row.status = "waiting-finance"; note(row, deciderId, "approved-hr", text); }
  else { Object.assign(row, { status: "approved", approvedOn: today }); note(row, deciderId, "approved", text); }
  if (!keep("requisitions", b)) return fail(SAVE_FAILED);
  if (route?.escalated) noteEscalatedDecision(route, deciderId, row.hiringManagerId, `Opening ${row.id}`);
  log(deciderId, row, decision === "reject" ? "rec-requisition-rejected" : "rec-requisition-approved", `${from} to ${row.status}`);
  return { ok: true, record: view(row) };
}
// the requester or a recruiter, once it is open
export const mayRunOpening = (actorId, r) => Boolean(active(actorId) && r) && (r.hiringManagerId === actorId || isRecruiter(actorId));
function move(actorId, id, from, to, what, noteText, today) {
  const b = boxOf("requisitions"), row = b.list.find((r) => r.id === id);
  if (!row || !mayRunOpening(actorId, row) || !from.includes(row.status) || (row.status === "draft" && row.hiringManagerId !== actorId)) return fail("That can't be done now.");
  const text = clean(noteText), was = row.status;
  if (badText(text, 1000)) return fail("Keep the reason to 1000 characters, without < or >.", "note");
  if (to !== "approved" && text.length < 3) return fail("Say why (3 characters or more).", "note");
  row.status = to;
  if (to === "closed") row.closedOn = today;
  note(row, actorId, what, text);
  if (!keep("requisitions", b)) return fail(SAVE_FAILED);
  log(actorId, row, `rec-requisition-${what}`, `${was} to ${to}`);
  return { ok: true, record: view(row) };
}
export const holdRequisition = (actorId, id, noteText, today = todayLocal()) => move(actorId, id, ["approved"], "on-hold", "held", noteText, today);
export const resumeRequisition = (actorId, id, noteText = "", today = todayLocal()) => move(actorId, id, ["on-hold"], "approved", "resumed", noteText, today);
export const closeRequisition = (actorId, id, noteText, today = todayLocal()) => move(actorId, id, ["waiting-manager", "waiting-hr", "waiting-finance", "approved", "on-hold"], "closed", "closed", noteText, today);