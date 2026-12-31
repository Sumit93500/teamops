// data/onboarding.js (OX1, 2026-12-12): onboarding plans (docs/onboarding-exit-documents.md). The templates and the task rules are
// data/checklists.js's.
//   "officeos:onboarding-plans"  { version: 1, next, list: [plan] }
//   plan { id "OP-n", userId, templateId, templateName, baseDate (the joining date when it started), startedBy, startedAt,
//          status "open" | "complete", completedAt | null, tasks: [task] }
// HR starts a plan (onboarding:manage) for an active person whose joining date is still to come or at most RECENT_DAYS back; one plan each.
// The plan is complete by itself when every required task is done; opening one again opens the plan again. Nothing here makes an account or
// touches pay. Who sees what: whoever runs the plans every plan; an owner only their own tasks; the joiner their own (employee) tasks.
//   reads  onboardingPlans(viewerId)   getOnboarding(viewerId, id)   myOnboarding(userId)   onboardingCandidates(viewerId, today)
//          joiningThisWeek(viewerId, today)   onboardingTasksFor(viewerId)
//   writes startOnboarding(actorId, userId, templateId, today)   setOnboardingTask(actorId, planId, taskId, what, note)
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, joiningDate } from "./store.js";
import { addDays, dayNumber } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { logEvent } from "./audit-trail.js";
import { getChecklist, tasksFrom, changeTask, visibleTasks, requiredOpen, ownersOf, runsPlan, mayManage, activeUser } from "./checklists.js";

const KEY = "onboarding-plans", KIND = "onboarding";
export const RECENT_DAYS = 60;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const nameOf = (id) => getUser(id)?.name ?? id;
export const mayManageOnboarding = (id) => mayManage(id, KIND);

// Every plan, newest first, for whoever runs them (never their own plan here); else null.
export const onboardingPlans = (viewerId) => (mayManageOnboarding(viewerId) ? copy(box().list.filter((p) => p.userId !== viewerId)).reverse() : null);
// One plan as this viewer may see it: the tasks they may see only; null when that is none of it.
export function getOnboarding(viewerId, id) {
  const p = box().list.find((x) => x.id === id);
  if (!p || !activeUser(viewerId)) return null;
  const tasks = visibleTasks(viewerId, KIND, p), runs = runsPlan(viewerId, KIND, p);
  return runs || tasks.length ? { ...copy(p), tasks, runs } : null;
}
// The person's own plan with their own tasks only, or null.
export function myOnboarding(userId) { const p = box().list.filter((x) => x.userId === userId).at(-1); return p ? getOnboarding(userId, p.id) : null; }
// Who a plan can be started for: active, joining within the window, with none yet. By joining date, the next first.
export function onboardingCandidates(viewerId, today = todayLocal()) {
  if (!mayManageOnboarding(viewerId)) return [];
  const have = new Set(box().list.map((p) => p.userId)), from = addDays(today, -RECENT_DAYS);
  return getAllUsers().filter((u) => u.status !== "inactive" && u.id !== viewerId && !have.has(u.id)).map((u) => ({ id: u.id, name: u.name, designation: u.designation ?? "", joining: joiningDate(u.dateOfJoining) }))
    .filter((u) => u.joining && u.joining >= from).sort((a, b) => a.joining.localeCompare(b.joining) || a.name.localeCompare(b.name));
}
// The active people whose joining date is in this week (Monday to Sunday), with their plan's id or null.
export function joiningThisWeek(viewerId, today = todayLocal()) {
  if (!mayManageOnboarding(viewerId)) return [];
  const n = dayNumber(today), monday = addDays(today, -((n + 3) % 7)), sunday = addDays(monday, 6);
  return getAllUsers().filter((u) => u.status !== "inactive").map((u) => ({ id: u.id, name: u.name, designation: u.designation ?? "", joining: joiningDate(u.dateOfJoining), planId: box().list.find((p) => p.userId === u.id)?.id ?? null }))
    .filter((u) => u.joining && u.joining >= monday && u.joining <= sunday).sort((a, b) => a.joining.localeCompare(b.joining) || a.name.localeCompare(b.name));
}
// The open tasks this person owns (for the inbox and the bell): { id "OP-1:T2", planId, taskId, what, userId (the joiner), title, due, required, kind, requestedAt }
export function onboardingTasksFor(viewerId) {
  if (!activeUser(viewerId)) return [];
  return box().list.flatMap((p) => p.tasks.filter((x) => x.state === "open" && (p.status === "open" || x.required) && activeUser(p.userId) && ownersOf(KIND, p, x).includes(viewerId))
    .map((x) => ({ id: `${p.id}:${x.id}`, planId: p.id, taskId: x.id, what: KIND, userId: p.userId, title: x.title, due: x.due, required: x.required, kind: x.kind, ownerRole: x.ownerRole, requestedAt: p.startedAt })));
}

export function startOnboarding(actorId, userId, templateId, today = todayLocal()) {
  if (!mayManageOnboarding(actorId)) return fail("You can't start an onboarding.");
  const u = activeUser(userId);
  if (!u) return fail("Choose the person who is joining.", "person");
  if (u.id === actorId) return fail("Someone else has to run your own onboarding.", "person");
  const joining = joiningDate(u.dateOfJoining);
  if (!joining) return fail(`${u.name} has no joining date on record yet.`, "person");
  if (joining < addDays(today, -RECENT_DAYS)) return fail(`${u.name} joined more than ${RECENT_DAYS} days ago.`, "person");
  const tpl = getChecklist(templateId);
  if (!tpl || tpl.kind !== KIND || !tpl.active) return fail("Choose a template.", "template");
  const b = box();
  if (b.list.some((p) => p.userId === u.id)) return fail(`${u.name} already has an onboarding plan.`, "person");
  const plan = { id: `OP-${b.next}`, userId: u.id, templateId: tpl.id, templateName: tpl.name, baseDate: joining, startedBy: actorId, startedAt: new Date().toISOString(), status: "open", completedAt: null, tasks: tasksFrom(tpl, joining) };
  b.list.push(plan);
  b.next += 1;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: u.id, kind: "onboarding-started", detail: `${plan.id}: ${tpl.name}, joining ${dayText(joining)}, ${plan.tasks.length} tasks.` });
  return { ok: true, record: copy(plan) };
}
const DONE_KIND = { done: "onboarding-task-done", skipped: "onboarding-task-skipped", open: "onboarding-task-reopened" };
// what: "done" | "skipped" (a reason) | "open" (again). -> { ok, record (what this actor may see), completed }
export function setOnboardingTask(actorId, planId, taskId, what, note = "") {
  const b = box(), plan = b.list.find((p) => p.id === planId);
  if (!plan) return fail("That plan wasn't found.");
  // FIN (D19): a task that belongs to the joiner (owner "employee") is theirs alone to settle: HR and the Admin see it, view only
  const own = plan.tasks.find((x) => x.id === taskId);
  if (own && own.ownerRole === "employee" && actorId !== plan.userId) return fail(`Only ${nameOf(plan.userId)} can complete this task: it is theirs. HR and the Admin see it, view only.`);
  const r = changeTask(actorId, KIND, plan, taskId, what, note);
  if (!r.ok) return r;
  const was = plan.status, complete = requiredOpen(plan).length === 0;
  Object.assign(plan, { status: complete ? "complete" : "open", completedAt: complete ? plan.completedAt ?? new Date().toISOString() : null });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: plan.userId, kind: DONE_KIND[what], detail: `${plan.id}: ${r.task.title}${r.task.note ? `: ${r.task.note}` : ""}` });
  const completed = complete && was !== "complete";
  if (completed) logEvent({ actorId, userId: plan.userId, kind: "onboarding-completed", detail: `${plan.id}: every required task is done for ${nameOf(plan.userId)}.` });
  return { ok: true, record: getOnboarding(actorId, plan.id), completed };
}