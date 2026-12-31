// data/exits.js (OX1, 2026-12-12): leaving the company (docs/onboarding-exit-documents.md): the resignation, the exit plan and Complete exit.
// The templates and the task rules are data/checklists.js's; who decides first is data/approvers.js's (kind "exit").
//   "officeos:exit-requests"    { version: 1, next, notice: { "Full-time", "Contract", "Intern" } (days; 30 each until HR changes it), list: [request] }
//     request { id "RS-n", userId, reason, note, lastDay (asked for, then as HR sets it), askedLastDay, noticeDays, status, appliedOn, requestedAt,
//               withdrawal null | { askedAt, note }, history [{ at, by, what, note }] }
//     status  waiting-manager -> waiting-hr -> approved -> completed; or rejected, or withdrawn
//   "officeos:exit-plans"       { version: 1, next, list: [plan] }
//     plan { id "XP-n", requestId, userId, templateId, templateName, baseDate (the last working day), startedBy, startedAt,
//            status open | scheduled | complete | cancelled, completedBy, completedAt, letters [templateId], lettersIssued [number], settlement | null, tasks }
//     settlement { lastDay, noticeServed, leaveDays, advancesDue, note, by, at }: a record only (no money is worked out here). PY2: the money is data/settlements.js's; once that
//     statement is approved the last working day and the resignation can't change any more.
//   "officeos:exit-interviews"  { version: 1, list: [{ planId, userId, reason, ratings { role, manager, growth, pay, culture } (1 to 5), comments, by, at }] }
// Who decides: the approver from approverFor(person, "exit") (SLA, escalation and delegation as everywhere), then HR (exit:manage), who may set
// the last working day. Nobody on the route: HR decides once. Nobody decides their own. Withdrawing is free until it is approved; after that,
// and before the last working day, HR has to agree. Complete exit (exit:manage, every required task done): on or after the last working day
// the person is deactivated through data/store.js deactivateUser (never deleted), a row goes into their job history and the chosen letters are
// issued; before it the plan is "scheduled" and applyDueExits() does the same when the app loads on or after that day. An exit interview is
// read by exit:manage holders only, never by the person. A read never writes.
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, deactivateUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { dayNumber, isValidDate, addDays } from "./holidays.js";
import { routeFor, decidesRoute, noteEscalatedDecision, todayLocal } from "./approvers.js";
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent
import { getChecklist, tasksFrom, changeTask, visibleTasks, requiredOpen, ownersOf, runsPlan, mayManage, activeUser, EMPLOYMENT_TYPES } from "./checklists.js";
import { assetsHeldBy } from "./asset-register.js";
import { openAdvancesOf, settlementOf } from "./advances.js";
import { leaveAccount } from "./leave-policy.js";
import { letterTemplates, issueLetter } from "./letters.js";
import { recordLeaving } from "./employment-history.js";
import { logEvent } from "./audit-trail.js";
import { planSettled } from "./pay-payment-store.js";   // PY2
import { recoveryProblem, waivedHeld } from "./exit-recovery.js";   // FT1: asset recovery (the gate) and the notice by grade
import { gradeNoticeFor } from "./exit-notice.js";

const RKEY = "exit-requests", PKEY = "exit-plans", IKEY = "exit-interviews", KIND = "exit";
export const EXIT_REASONS = ["A new job", "Higher studies", "Moving to another city", "Family or personal reasons", "Health", "Starting a business", "Retirement", "Other"];
export const EXIT_STATUS = { "waiting-manager": "Waiting for manager", "waiting-hr": "Waiting for HR", approved: "Approved", rejected: "Rejected", withdrawn: "Withdrawn", completed: "Completed" };
export const PLAN_STATUS = { open: "In progress", scheduled: "Closes on the last day", complete: "Completed", cancelled: "Cancelled" };
export const RATINGS = { role: "The work itself", manager: "Support from the manager", growth: "Learning and growth", pay: "Pay and benefits", culture: "The company's culture" };
export const NOTICE_DEFAULT = 30, NOTICE_MAX = 180, LAST_DAY_MAX = 365, TEXT_MAX = 1000;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const iso = () => new Date().toISOString();
const rBox = () => { const b = load(RKEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, notice: {}, list: [] }; };
const pBox = () => { const b = load(PKEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const iBox = () => { const b = load(IKEY); return b && b.version === 1 && Array.isArray(b.list) ? b : { version: 1, list: [] }; };
const note = (row, by, what, text = "") => row.history.push({ at: iso(), by, what, note: text });
const LIVE = ["waiting-manager", "waiting-hr", "approved"];
export const mayManageExits = (id) => mayManage(id, KIND);

// ---------- the notice period ----------
export const noticeSettings = () => { const n = rBox().notice ?? {}; return Object.fromEntries(EMPLOYMENT_TYPES.map((t) => [t, Number.isInteger(n[t]) ? n[t] : NOTICE_DEFAULT])); };
export const noticeDaysFor = (userId) => gradeNoticeFor(userId)?.days ?? noticeSettings()[getUser(userId)?.employmentType] ?? noticeSettings()["Full-time"];   // FT1: the grade's days when HR set them
export const proposedLastDay = (userId, today = todayLocal()) => addDays(today, noticeDaysFor(userId));
export function setNoticeDays(actorId, values = {}) {
  if (!mayManageExits(actorId)) return fail("You can't change the notice period.");
  const next = noticeSettings();
  for (const k of EMPLOYMENT_TYPES) {
    if (!(k in values)) continue;
    const n = Number(values[k]);
    if (values[k] === "" || !Number.isInteger(n) || n < 0 || n > NOTICE_MAX) return fail(`${k}: enter whole days from 0 to ${NOTICE_MAX}.`, k);
    next[k] = n;
  }
  const b = rBox();
  b.notice = next;
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "exit-settings-changed", detail: `Notice period: ${EMPLOYMENT_TYPES.map((k) => `${k} ${next[k]} days`).join(", ")}` });
  return { ok: true, notice: next };
}

// ---------- the resignation ----------
export const exitRoute = (r) => routeFor({ userId: r.userId, kind: KIND, sentOn: r.appliedOn ?? null, workflow: r.workflow });
// may this person decide the stage the resignation is at now?
export function mayDecideExit(deciderId, r) {
  const d = activeUser(deciderId);
  if (!d || !r || d.id === r.userId) return false;
  if (r.status === "waiting-hr") return hasPermission(d, "exit:manage");
  if (r.status !== "waiting-manager") return false;
  const route = exitRoute(r);
  return route.approverId ? decidesRoute(route, d.id) : hasPermission(d, "exit:manage");
}
// what waits for this person: resignations to decide, and (HR) withdrawals to agree to. Each request plus stage "manager" | "hr" | "withdrawal"
export function exitsWaitingFor(viewerId) {
  return rBox().list.flatMap((r) => {
    if (mayDecideExit(viewerId, r)) return [{ ...copy(r), stage: r.status === "waiting-hr" ? "hr" : "manager" }];   // QA-FIX 44: manager, then HR, always
    return r.status === "approved" && r.withdrawal && mayManageExits(viewerId) && viewerId !== r.userId ? [{ ...copy(r), stage: "withdrawal" }] : [];
  });
}
export const exitsAtManager = () => copy(rBox().list.filter((r) => r.status === "waiting-manager"));   // for the routes (who covers, what moved up)
export const exitRequests = (viewerId) => (mayManageExits(viewerId) ? copy(rBox().list.filter((r) => r.userId !== viewerId)).reverse() : null);
export const getExitRequest = (id) => { const r = rBox().list.find((x) => x.id === id); return r ? copy(r) : null; };
export const exitRequestsOf = (userId) => copy(rBox().list.filter((r) => r.userId === userId)).reverse();   // a person's own, newest first
// the resignations this viewer decided a stage of, newest first (the inbox's Decided list)
export const decidedExits = (viewerId) => copy(rBox().list.filter((r) => r.history.some((h) => h.by === viewerId && ["approved", "approved-manager", "rejected"].includes(h.what)))).reverse();

// fields { reason, note, lastDay }
export function requestExit(userId, f = {}, today = todayLocal()) {
  const u = activeUser(userId);
  if (!u) return fail("You can't send a resignation.");
  if (exitRequestsOf(u.id).some((r) => LIVE.includes(r.status))) return fail("You already have a resignation in progress.");
  const text = clean(f.note), lastDay = String(f.lastDay ?? "").trim();
  if (!EXIT_REASONS.includes(f.reason)) return fail("Choose the reason.", "reason");
  if (f.reason === "Other" && text.length < 3) return fail("Say what the reason is.", "note");
  if (text.length > TEXT_MAX || /[<>]/.test(text)) return fail(`Keep the note to ${TEXT_MAX} characters, without < or >.`, "note");
  if (!isValidDate(lastDay)) return fail("Pick the last working day you propose.", "lastDay");
  if (lastDay < today) return fail("The last working day can't be in the past.", "lastDay");
  if (lastDay > addDays(today, LAST_DAY_MAX)) return fail("The last working day can be at most a year away.", "lastDay");
  const b = rBox();
  const row = { id: `RS-${b.next}`, userId: u.id, reason: f.reason, note: text, lastDay, askedLastDay: lastDay, noticeDays: noticeDaysFor(u.id), status: "waiting-manager", appliedOn: today, requestedAt: iso(), withdrawal: null, history: [], ...workflowStamp(KIND) };
  note(row, u.id, "requested");
  b.list.push(row);
  b.next += 1;
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: u.id, userId: u.id, kind: "exit-requested", detail: `${row.id}: last working day proposed ${dayText(lastDay)}` });
  return { ok: true, record: copy(row) };
}
const lastDayProblem = (r, day) => {
  if (!isValidDate(day)) return fail("Pick the last working day.", "lastDay");
  if (day < r.appliedOn) return fail("The last working day can't be before the resignation.", "lastDay");
  if (day > addDays(r.appliedOn, LAST_DAY_MAX)) return fail("The last working day can be at most a year after the resignation.", "lastDay");
  return null;
};
// decision "approve" | "reject" (a rejection needs a note). opts.lastDay: HR may set the last working day while approving.
export function decideExit(id, deciderId, decision, noteText = "", { lastDay } = {}) {
  const b = rBox(), row = b.list.find((x) => x.id === id);
  if (!row) return fail("That resignation wasn't found.");
  if (!mayDecideExit(deciderId, row)) return fail("You can't decide this resignation.");
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject it.");
  const text = clean(noteText);
  if (decision === "reject" && text.length < 3 && (text || needsRejectNote(row))) return fail("Say why it is rejected (3 characters or more).", "note");
  // QA-FIX 44: "manager, then HR": an approval at the manager stage moves it to HR, whoever decides it (an Admin, or HR when nobody is on the route)
  const managerStage = row.status === "waiting-manager", route = managerStage ? exitRoute(row) : null;
  if (decision === "approve" && !managerStage && lastDay) { const p = lastDayProblem(row, lastDay); if (p) return p; row.lastDay = lastDay; }
  row.status = decision === "reject" ? "rejected" : managerStage ? "waiting-hr" : "approved";
  note(row, deciderId, decision === "reject" ? "rejected" : managerStage ? "approved-manager" : "approved", text);
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  if (route?.escalated) noteEscalatedDecision(route, deciderId, row.userId, `Resignation ${row.id}`);
  logEvent({ actorId: deciderId, userId: row.userId, kind: decision === "reject" ? "exit-rejected" : "exit-approved", detail: `${row.id}: ${managerStage ? "manager" : "HR"}${row.status === "waiting-hr" ? ", now with HR" : ""}${row.status === "approved" ? `, last working day ${dayText(row.lastDay)}` : ""}` });
  return { ok: true, record: copy(row) };
}
// HR changes the last working day of an approved resignation; the open tasks of its plan move with it
export function setLastDay(actorId, id, lastDay, reasonText = "") {
  const b = rBox(), row = b.list.find((x) => x.id === id);
  if (!row || row.status !== "approved" || !mayManageExits(actorId) || actorId === row.userId) return fail("You can't change this last working day.");
  const p = lastDayProblem(row, lastDay);
  if (p) return p;
  const plans = pBox(), plan = plans.list.find((x) => x.requestId === id && x.status !== "cancelled");
  if (plan && plan.status !== "open") return fail("The exit is already closed.");
  if (plan && planSettled(plan.id)) return fail("The final settlement is approved, so the last working day can't change.");   // PY2
  if (lastDay === row.lastDay) return { ok: true, record: copy(row) };
  const was = row.lastDay;
  row.lastDay = lastDay;
  note(row, actorId, "last-day", clean(reasonText));
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  if (plan) {
    plan.baseDate = lastDay;
    if (plan.settlement) plan.settlement.lastDay = lastDay;
    for (const x of plan.tasks) if (x.state === "open") x.due = addDays(lastDay, x.offset);
    if (!save(PKEY, plans)) return fail(SAVE_FAILED);
  }
  logEvent({ actorId, userId: row.userId, kind: "exit-last-day-set", detail: `${row.id}: last working day ${dayText(was)} to ${dayText(lastDay)}` });
  return { ok: true, record: copy(row) };
}
// The person withdraws: at once until it is approved; after that (before the last working day) it asks HR.
export const mayWithdrawExit = (r, today = todayLocal()) => ["waiting-manager", "waiting-hr"].includes(r.status) || (r.status === "approved" && !r.withdrawal && today < r.lastDay);
export function withdrawExit(id, userId, noteText = "", today = todayLocal()) {
  const b = rBox(), row = b.list.find((x) => x.id === id && x.userId === userId);
  if (!row || !activeUser(userId) || !mayWithdrawExit(row, today)) return fail("This resignation can't be withdrawn now.");
  const text = clean(noteText).slice(0, TEXT_MAX), asks = row.status === "approved";
  if (asks) { row.withdrawal = { askedAt: iso(), note: text }; note(row, userId, "withdrawal-asked", text); }
  else { row.status = "withdrawn"; note(row, userId, "withdrawn", text); }
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: asks ? "exit-withdrawal-asked" : "exit-withdrawn", detail: row.id });
  return { ok: true, record: copy(row), asks };
}
// HR: "agree" (the resignation is withdrawn and its plan cancelled) | "decline" (a note; the resignation stands)
export function decideWithdrawal(id, deciderId, decision, noteText = "") {
  const b = rBox(), row = b.list.find((x) => x.id === id);
  if (!row || row.status !== "approved" || !row.withdrawal || !mayManageExits(deciderId) || deciderId === row.userId) return fail("You can't decide this withdrawal.");
  if (decision !== "agree" && decision !== "decline") return fail("Agree or decline.");
  const text = clean(noteText);
  if (decision === "decline" && text.length < 3) return fail("Say why it is declined (3 characters or more).", "note");
  if (decision === "agree" && pBox().list.some((x) => x.requestId === id && planSettled(x.id))) return fail("The final settlement is approved, so the resignation can't be withdrawn.");   // PY2
  row.withdrawal = null;
  if (decision === "agree") row.status = "withdrawn";
  note(row, deciderId, decision === "agree" ? "withdrawn" : "withdrawal-declined", text);
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  if (decision === "agree") {
    const plans = pBox(), plan = plans.list.find((x) => x.requestId === id && ["open", "scheduled"].includes(x.status));
    if (plan) { plan.status = "cancelled"; if (!save(PKEY, plans)) return fail(SAVE_FAILED); }
  }
  logEvent({ actorId: deciderId, userId: row.userId, kind: decision === "agree" ? "exit-withdrawn" : "exit-withdrawal-declined", detail: row.id });
  return { ok: true, record: copy(row) };
}

// ---------- the exit plan ----------
export const exitPlans = (viewerId) => (mayManageExits(viewerId) ? pBox().list.filter((p) => p.userId !== viewerId).map(copy).reverse() : null);
// One plan as this viewer may see it: whoever runs exits all of it; a task's owner their own tasks and no settlement; else null.
export function getExitPlan(viewerId, id) {
  const p = pBox().list.find((x) => x.id === id);
  if (!p || !activeUser(viewerId)) return null;
  const tasks = visibleTasks(viewerId, KIND, p), all = runsPlan(viewerId, KIND, p);
  if (!all && !tasks.length) return null;
  return { ...copy(p), tasks, runs: all, settlement: all ? copy(p.settlement) : null };
}
export const exitPlanRecord = (id) => { const p = pBox().list.find((x) => x.id === id); return p ? copy(p) : null; };   // PY2: for data/settlements.js, which checks who may read it
export const planOfRequest = (requestId) => pBox().list.filter((p) => p.requestId === requestId).at(-1)?.id ?? null;
export function exitTasksFor(viewerId) {
  if (!activeUser(viewerId)) return [];
  return pBox().list.filter((p) => p.status === "open").flatMap((p) => p.tasks.filter((x) => x.state === "open" && ownersOf(KIND, p, x).includes(viewerId))
    .map((x) => ({ id: `${p.id}:${x.id}`, planId: p.id, taskId: x.id, what: KIND, userId: p.userId, title: x.title, due: x.due, required: x.required, kind: x.kind, ownerRole: x.ownerRole, requestedAt: p.startedAt })));
}
export function startExitPlan(actorId, requestId, templateId) {
  const r = rBox().list.find((x) => x.id === requestId);
  if (!r || !mayManageExits(actorId) || actorId === r.userId) return fail("You can't start this exit plan.");
  if (r.status !== "approved") return fail("The resignation has to be approved first.");
  const b = pBox();
  if (b.list.some((p) => p.requestId === requestId && p.status !== "cancelled")) return fail("This exit already has a plan.");
  const tpl = getChecklist(templateId);
  if (!tpl || tpl.kind !== KIND || !tpl.active) return fail("Choose a template.", "template");
  const plan = { id: `XP-${b.next}`, requestId, userId: r.userId, templateId: tpl.id, templateName: tpl.name, baseDate: r.lastDay, startedBy: actorId, startedAt: iso(), status: "open", completedBy: null, completedAt: null, letters: [], lettersIssued: [], settlement: null, tasks: tasksFrom(tpl, r.lastDay) };
  b.list.push(plan);
  b.next += 1;
  if (!save(PKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: r.userId, kind: "exit-plan-started", detail: `${plan.id} for ${r.id}: ${tpl.name}, last working day ${dayText(r.lastDay)}` });
  return { ok: true, record: copy(plan) };
}
const DONE_KIND = { done: "exit-task-done", skipped: "exit-task-skipped", open: "exit-task-reopened" };
const interviewOf = (planId) => iBox().list.find((x) => x.planId === planId) ?? null;
// what: "done" | "skipped" | "open", with the checklist's rules, plus: the asset return waits for the register, the interview and the
// settlement are done by saving them.
export function setExitTask(actorId, planId, taskId, what, noteText = "") {
  const b = pBox(), plan = b.list.find((p) => p.id === planId);
  if (!plan || plan.status !== "open") return fail("That exit plan isn't open.");
  const task = plan.tasks.find((x) => x.id === taskId);
  if (what === "done" && task && (runsPlan(actorId, KIND, plan) || ownersOf(KIND, plan, task).includes(actorId))) {
    const held = task.kind === "asset" ? assetsHeldBy(plan.userId) - waivedHeld(plan.id) : 0;   // FT1: an asset HR waived doesn't hold the task
    if (held) return fail(`${held} ${held === 1 ? "asset is" : "assets are"} still with ${getUser(plan.userId)?.name ?? plan.userId} in the register: record the return there first.`);
    if (task.kind === "interview" && !interviewOf(planId)) return fail("Save the exit interview first.");
    if (task.kind === "settlement" && !plan.settlement) return fail("Save the final settlement record first.");
  }
  const r = changeTask(actorId, KIND, plan, taskId, what, noteText);
  if (!r.ok) return r;
  if (!save(PKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: plan.userId, kind: DONE_KIND[what], detail: `${plan.id}: ${r.task.title}${r.task.note ? `: ${r.task.note}` : ""}` });
  return { ok: true, record: getExitPlan(actorId, planId) };
}
const settleTasks = (actorId, planId, kind) => { for (const t of pBox().list.find((p) => p.id === planId).tasks) if (t.kind === kind && t.state === "open") setExitTask(actorId, planId, t.id, "done"); };

// ---------- the exit interview (exit:manage only) ----------
const planRunBy = (actorId, planId) => { const p = pBox().list.find((x) => x.id === planId); return p && runsPlan(actorId, KIND, p) ? p : null; };
export const getInterview = (viewerId, planId) => (planRunBy(viewerId, planId) ? copy(interviewOf(planId)) : null);
export function saveInterview(actorId, planId, f = {}) {
  const plan = planRunBy(actorId, planId);
  if (!plan) return fail("You can't record this exit interview.");
  if (plan.status !== "open") return fail("That exit plan isn't open.");
  const comments = String(f.comments ?? "").trim();
  if (!EXIT_REASONS.includes(f.reason)) return fail("Choose the reason.", "reason");
  const ratings = {};
  for (const k of Object.keys(RATINGS)) { const n = Number(f.ratings?.[k]); if (!Number.isInteger(n) || n < 1 || n > 5) return fail(`${RATINGS[k]}: choose 1 to 5.`, `rating-${k}`); ratings[k] = n; }
  if (comments.length > TEXT_MAX || /[<>]/.test(comments)) return fail(`Keep the comments to ${TEXT_MAX} characters, without < or >.`, "comments");
  const b = iBox(), row = { planId, userId: plan.userId, reason: f.reason, ratings, comments, by: actorId, at: iso() };
  b.list = [...b.list.filter((x) => x.planId !== planId), row];
  if (!save(IKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: plan.userId, kind: "exit-interview-saved", detail: planId });   // never what was said
  settleTasks(actorId, planId, "interview");
  return { ok: true, record: copy(row) };
}

// ---------- the final settlement record ----------
// what the records say now: the last day, notice served (days from the resignation to it), earned leave left, advances still out
export function settlementDraft(viewerId, planId, today = todayLocal()) {
  const p = planRunBy(viewerId, planId);
  if (!p) return null;
  const r = rBox().list.find((x) => x.id === p.requestId);
  const left = leaveAccount(p.userId, p.baseDate < today ? p.baseDate : today)?.types?.earned?.left;
  return { lastDay: p.baseDate, noticeServed: Math.max(0, dayNumber(p.baseDate) - dayNumber(r?.appliedOn ?? p.baseDate)), noticeDays: r?.noticeDays ?? null, leaveDays: Number.isFinite(left) ? Math.max(0, left) : 0,
    advancesDue: openAdvancesOf(p.userId, today).reduce((s, a) => s + settlementOf(a, today).balance, 0), note: "" };
}
export function saveSettlement(actorId, planId, f = {}) {
  if (!planRunBy(actorId, planId)) return fail("You can't record this settlement.");
  const b = pBox(), plan = b.list.find((x) => x.id === planId);
  if (plan.status !== "open") return fail("That exit plan isn't open.");
  const num = (v, max, half) => { const n = Number(v); return v !== "" && v != null && Number.isFinite(n) && n >= 0 && n <= max && Number.isInteger(half ? n * 2 : n) ? n : null; };
  const noticeServed = num(f.noticeServed, 400), leaveDays = num(f.leaveDays, 400, true), advancesDue = num(f.advancesDue, 100000000), text = clean(f.note);
  if (noticeServed === null) return fail("Enter the notice served in whole days.", "noticeServed");
  if (leaveDays === null) return fail("Enter the leave balance in days (halves are fine).", "leaveDays");
  if (advancesDue === null) return fail("Enter whole rupees.", "advancesDue");
  if (text.length > TEXT_MAX || /[<>]/.test(text)) return fail(`Keep the note to ${TEXT_MAX} characters, without < or >.`, "note");
  plan.settlement = { lastDay: plan.baseDate, noticeServed, leaveDays, advancesDue, note: text, by: actorId, at: iso() };
  if (!save(PKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: plan.userId, kind: "exit-settlement-saved", detail: planId });
  settleTasks(actorId, planId, "settlement");
  return { ok: true, record: copy(plan.settlement) };
}

// ---------- Complete exit ----------
// the letters HR may send with it: the active relieving and experience templates
export const exitLetterChoices = () => letterTemplates({ activeOnly: true }).filter((t) => ["relieving", "experience"].includes(t.kind)).map((t) => ({ id: t.id, name: t.name, kind: t.kind }));
// null when the exit may be completed now, else the refusal
export function completeExitProblem(actorId, planId) {
  const p = planRunBy(actorId, planId);
  if (!p) return fail("You can't complete this exit.");
  if (p.status !== "open") return fail("That exit plan isn't open.");
  const open = requiredOpen(p), r = rBox().list.find((x) => x.id === p.requestId);
  if (open.length) return fail(`${open.length} required ${open.length === 1 ? "task is" : "tasks are"} still open: ${open.map((x) => x.title).join("; ")}.`);
  if (r?.status !== "approved") return fail("The resignation isn't approved.");
  if (r.withdrawal) return fail("They asked to withdraw the resignation: decide that first.");
  const assets = recoveryProblem(planId);   // FT1: every asset returned or waived
  if (assets) return fail(assets);
  return null;
}
function close(actorId, planId, today) {
  const was = pBox().list.find((x) => x.id === planId);
  if (getUser(was.userId)?.status !== "inactive") {
    const r = deactivateUser(actorId, was.userId, was.baseDate);
    if (!r.ok) return r;
    recordLeaving(actorId, was.userId, was.baseDate, `Exit ${planId}`);
  }
  const b = pBox(), p = b.list.find((x) => x.id === planId), rb = rBox(), row = rb.list.find((x) => x.id === p.requestId);
  Object.assign(p, { status: "complete", completedBy: actorId, completedAt: iso() });
  row.status = "completed";
  note(row, actorId, "completed");
  if (!save(PKEY, b) || !save(RKEY, rb)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: p.userId, kind: "exit-completed", detail: `${p.id}: inactive from the last working day ${dayText(p.baseDate)}` });
  const refused = [];
  for (const t of p.letters) { const l = issueLetter(actorId, p.userId, t, `Exit ${p.id}`, today); if (l.ok) p.lettersIssued.push(l.record.number); else refused.push(l.error); }
  if (p.lettersIssued.length) save(PKEY, b);
  return { ok: true, record: copy(p), lettersRefused: refused };
}
// -> { ok, record, scheduled?, lettersRefused? }
export function completeExit(actorId, planId, { letters = [] } = {}, today = todayLocal()) {
  const problem = completeExitProblem(actorId, planId);
  if (problem) return problem;
  const ids = exitLetterChoices().map((t) => t.id);
  if (letters.some((t) => !ids.includes(t))) return fail("Choose a relieving or an experience letter.", "letters");
  const b = pBox(), p = b.list.find((x) => x.id === planId);
  p.letters = [...new Set(letters)];
  const later = p.baseDate > today;
  if (later) Object.assign(p, { status: "scheduled", completedBy: actorId });
  if (!save(PKEY, b)) return fail(SAVE_FAILED);
  if (!later) return close(actorId, planId, today);
  logEvent({ actorId, userId: p.userId, kind: "exit-scheduled", detail: `${p.id}: closes on ${dayText(p.baseDate)}` });
  return { ok: true, scheduled: true, record: copy(p) };
}
// When the app loads: the scheduled exits whose last working day has come, as the person who completed them. One with a withdrawal still
// to decide waits; one the store refuses opens again (with an audit entry saying why), so HR sees it. -> { closed, refused }
export function applyDueExits(today = todayLocal()) {
  let closed = 0, refused = 0;
  const asked = new Set(rBox().list.filter((r) => r.withdrawal).map((r) => r.id));
  for (const { id, completedBy } of pBox().list.filter((p) => p.status === "scheduled" && p.baseDate <= today && !asked.has(p.requestId))) {
    const r = close(completedBy, id, today);
    if (r.ok) { closed += 1; continue; }
    refused += 1;
    const b = pBox(), p = b.list.find((x) => x.id === id);
    Object.assign(p, { status: "open", completedBy: null });
    if (save(PKEY, b)) logEvent({ actorId: null, userId: p.userId, kind: "exit-refused", detail: `${id}: ${r.error}` });
  }
  return { closed, refused };
}