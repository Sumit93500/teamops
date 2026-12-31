// data/improvement-plans.js (PM2, 2026-12-14): improvement plans (docs/performance-2.md).
//   "officeos:perf-plans"  { version: 1, next, list: [{ id "IP-n", userId, proposedBy, reason, support, days 30 | 60 | 90, startOn, endOn,
//        goals: [{ id, title, measure, due }], checkpoints: [{ id, on, note, result null | on-track | needs-work, by, at }], status proposed | active | closed |
//        declined | withdrawn, requestedOn, requestedAt, decidedBy, decidedAt, decision (HR's words), ackAt, personNote, outcome null | { result successful |
//        extended | unsuccessful, reason, by, at }, history: [{ at, by, what }] }] }
// proposed (their manager) -> active (HR approves: resolver kind "pip", straight to HR, 2 working days; HR starting one is its approval) -> closed (HR records how
// it ended). Or declined by HR, or withdrawn by the manager while it waits. Approved later than the first day: every date moves on by the same days.
// WHO: their manager and performance:manage (never about themselves) from the start; the person once it is active, never before. Nobody else, nowhere: not in
// the directory, the search, the calendar or a report (HR gets a count). Checkpoints are the manager's (HR's when nobody manages the person).
//   reads  myPlans(userId)  getPlan(viewerId, id)  plansOf(viewerId, userId)  allPlans(viewerId)  plansWaitingFor(viewerId)  planRoute(p)  planCounts(viewerId)
//   writes proposePlan  decidePlan  withdrawPlan  acknowledgePlan  notePlan  recordCheckpoint  closePlan
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { isValidDate, addDays, dayNumber } from "./holidays.js";
import { managerOf, directReportsOf } from "./reporting.js";
import { hrRoute, todayLocal } from "./approvers.js";
import { mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { managesFor } from "./perf-stages.js";
import { logEvent } from "./audit-trail.js";
import { dayText, rangeText, monthText, daysText as dayList } from "./day-text.js";   // QA-FIX 37: dates in messages as the pages write them

const KEY = "perf-plans";
export const PLAN_STATUS = { proposed: "Waiting for HR", active: "In progress", closed: "Closed", declined: "Not started", withdrawn: "Withdrawn" };
export const PLAN_DAYS = [30, 60, 90];
export const OUTCOMES = { successful: "Successful", extended: "Extended", unsuccessful: "Unsuccessful" };
export const CHECK_RESULT = { "on-track": "On track", "needs-work": "Needs more work" };
export const PLAN_TEXT_MAX = 1500, PLAN_LINE_MAX = 160, PLAN_GOALS_MAX = 6, PLAN_CHECKS_MAX = 8;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const leads = (viewerId, userId) => viewerId !== userId && Boolean(active(viewerId)) && managerOf(userId) === viewerId;
const SEEN = ["active", "closed"];
function maySee(viewerId, p) {
  if (!active(viewerId)) return false;
  if (p.userId === viewerId) return SEEN.includes(p.status);   // once HR approved it, not before
  return leads(viewerId, p.userId) || managesFor(viewerId, p.userId);
}
const runsChecks = (viewerId, p) => leads(viewerId, p.userId) || (!managerOf(p.userId) && managesFor(viewerId, p.userId));

// ---------- reads ----------
export const planRoute = (p, today = todayLocal()) => hrRoute({ kind: "pip", sentOn: p.requestedOn }, today);
const view = (p, viewerId, today) => ({ ...copy(p), name: getUser(p.userId)?.name ?? p.userId, proposedByName: getUser(p.proposedBy)?.name ?? p.proposedBy, own: p.userId === viewerId, late: p.status === "proposed" && planRoute(p, today).late, daysLeft: p.status === "active" ? dayNumber(p.endOn) - dayNumber(today) : null,
  checkpoints: p.checkpoints.map((c) => ({ ...copy(c), due: p.status === "active" && !c.at && c.on <= today })),
  can: { decide: p.status === "proposed" && managesFor(viewerId, p.userId), withdraw: p.status === "proposed" && p.proposedBy === viewerId, acknowledge: p.userId === viewerId && p.status === "active" && !p.ackAt, note: p.userId === viewerId && p.status === "active",
    check: p.status === "active" && runsChecks(viewerId, p), close: p.status === "active" && managesFor(viewerId, p.userId) } });
export function getPlan(viewerId, id, today = todayLocal()) { const p = box().list.find((x) => x.id === id); return p && maySee(viewerId, p) ? view(p, viewerId, today) : null; }
const newest = (list) => list.sort((a, b) => b.requestedAt.localeCompare(a.requestedAt) || b.id.localeCompare(a.id, "en", { numeric: true }));
export const plansOf = (viewerId, userId, today = todayLocal()) => newest(box().list.filter((p) => p.userId === userId && maySee(viewerId, p))).map((p) => view(p, viewerId, today));
export const myPlans = (userId, today = todayLocal()) => plansOf(userId, userId, today);
// everybody's, for performance:manage (not their own); null for anyone else
export const allPlans = (viewerId, today = todayLocal()) => (mayManagePerformance(viewerId) ? newest(box().list.filter((p) => managesFor(viewerId, p.userId))).map((p) => view(p, viewerId, today)) : null);
export const plansWaitingFor = (viewerId, today = todayLocal()) => (mayManagePerformance(viewerId) ? box().list.filter((p) => p.status === "proposed" && managesFor(viewerId, p.userId)).map((p) => view(p, viewerId, today)) : []);
// For the bell, a number: plans the person hasn't acknowledged
export const plansToAcknowledge = (userId) => (active(userId) ? box().list.filter((p) => p.userId === userId && p.status === "active" && !p.ackAt).length : 0);
// who this person may start a plan for: their direct reports; performance:manage everybody else. [[id, name]]
export function planPeople(viewerId, everyone = []) {
  const list = mayManagePerformance(viewerId) ? everyone.filter((u) => u.id !== viewerId && u.status !== "inactive") : directReportsOf(viewerId).filter((u) => u.status !== "inactive");
  return [...list].sort((a, b) => a.name.localeCompare(b.name)).map((u) => [u.id, u.name]);
}
// The report's count: [{ status, count }], no name and no word. The viewer's own plan isn't counted: the count would tell them.
export function planCounts(viewerId) {
  if (!mayManagePerformance(viewerId)) return [];
  const list = box().list.filter((p) => p.userId !== viewerId);
  return Object.keys(PLAN_STATUS).map((status) => ({ status, count: list.filter((p) => p.status === status).length })).filter((r) => r.count);
}

// ---------- writes ----------
function cleanPlan(f, today) {
  const reason = String(f.reason ?? "").trim(), support = String(f.support ?? "").trim(), days = Number(f.days), startOn = String(f.startOn ?? "");
  if (reason.length < 10 || reason.length > PLAN_TEXT_MAX || /[<>]/.test(reason)) return fail(`Say why (10 to ${PLAN_TEXT_MAX} characters, no < or >). The person reads it.`, "reason");
  if (!PLAN_DAYS.includes(days)) return fail("Choose 30, 60 or 90 days.", "days");
  if (!isValidDate(startOn) || startOn < today || startOn > addDays(today, 60)) return fail("Start it from today on, within 60 days.", "startOn");
  const endOn = addDays(startOn, days - 1), goals = [], checkpoints = [];
  if (!f.goals?.length || f.goals.length > PLAN_GOALS_MAX) return fail(`Set 1 to ${PLAN_GOALS_MAX} goals.`, "goals");
  for (const [i, g] of f.goals.entries()) {
    const title = line(g.title), measure = line(g.measure), due = String(g.due ?? "");
    if (title.length < 3 || title.length > PLAN_LINE_MAX || /[<>]/.test(title)) return fail(`Goal ${i + 1}: say what has to be reached (3 to ${PLAN_LINE_MAX} characters, no < or >).`, `goal-${i}-title`);
    if (measure.length < 3 || measure.length > PLAN_LINE_MAX || /[<>]/.test(measure)) return fail(`Goal ${i + 1}: say how it is measured.`, `goal-${i}-measure`);
    if (!isValidDate(due) || due < startOn || due > endOn) return fail(`Goal ${i + 1}: due between ${dayText(startOn)} and ${dayText(endOn)}.`, `goal-${i}-due`);
    goals.push({ id: `G${i + 1}`, title, measure, due });
  }
  const dates = [...new Set((f.checkpoints ?? []).map((d) => String(d ?? "")).filter(Boolean))].sort();
  if (!dates.length || dates.length > PLAN_CHECKS_MAX) return fail(`Plan 1 to ${PLAN_CHECKS_MAX} checkpoints.`, "checkpoints");
  if (dates.some((d) => !isValidDate(d) || d < startOn || d > endOn)) return fail(`Checkpoints fall between ${dayText(startOn)} and ${dayText(endOn)}.`, "checkpoints");
  dates.forEach((on, i) => checkpoints.push({ id: `C${i + 1}`, on, note: "", result: null, by: null, at: null }));
  if (support.length < 3 || support.length > PLAN_TEXT_MAX || /[<>]/.test(support)) return fail("Say what support they get.", "support");
  return { values: { reason, support, days, startOn, endOn, goals, checkpoints } };
}
const push = (p, by, what) => p.history.push({ at: iso(), by, what });
function commit(b, p, actorId, kind, words = p.status) {
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind, detail: `${p.id}: ${words}` });
  return { ok: true, id: p.id };
}
// A manager proposes one for a direct report (it waits for HR); performance:manage starts one at once.
export function proposePlan(actorId, userId, f = {}, today = todayLocal()) {
  const hr = managesFor(actorId, userId);
  if (!active(userId) || !(hr || leads(actorId, userId))) return fail("You can't start a plan for them.");
  const b = box();
  if (b.list.some((p) => p.userId === userId && ["proposed", "active"].includes(p.status))) return fail("There is a plan for them already.");
  const c = cleanPlan(f, today);
  if (c.error) return c;
  const at = iso(), p = { id: `IP-${b.next}`, userId, proposedBy: actorId, ...c.values, status: hr ? "active" : "proposed", requestedOn: today, requestedAt: at, decidedBy: hr ? actorId : null, decidedAt: hr ? at : null, decision: "", ackAt: null, personNote: "", outcome: null, history: [] };
  push(p, actorId, hr ? "started" : "proposed");
  b.list.push(p);
  b.next += 1;
  return commit(b, p, actorId, hr ? "perf-plan-started" : "perf-plan-proposed");
}
// HR: "approve" (it begins) | "decline" (with a reason the manager reads)
export function decidePlan(actorId, id, decision, text = "", today = todayLocal()) {
  const b = box(), p = b.list.find((x) => x.id === id), why = String(text ?? "").trim();
  if (!p || p.status !== "proposed" || !managesFor(actorId, p.userId)) return fail("You can't decide this plan.");
  if (!["approve", "decline"].includes(decision)) return fail("Approve it or decline it.");
  if ((decision === "decline" && why.length < 3) || why.length > PLAN_TEXT_MAX || /[<>]/.test(why)) return fail("Say why it doesn't start (3 characters or more, no < or >).", "note");
  if (decision === "approve" && p.startOn < today) {   // approved late: the whole plan moves on, so nobody starts behind
    const by = dayNumber(today) - dayNumber(p.startOn), on = (d) => addDays(d, by);
    Object.assign(p, { startOn: on(p.startOn), endOn: on(p.endOn), goals: p.goals.map((g) => ({ ...g, due: on(g.due) })), checkpoints: p.checkpoints.map((c) => ({ ...c, on: on(c.on) })) });
  }
  Object.assign(p, { status: decision === "approve" ? "active" : "declined", decidedBy: actorId, decidedAt: iso(), decision: why });
  push(p, actorId, decision === "approve" ? "approved" : "declined");
  return commit(b, p, actorId, decision === "approve" ? "perf-plan-started" : "perf-plan-declined");
}
export function withdrawPlan(actorId, id) {
  const b = box(), p = b.list.find((x) => x.id === id);
  if (!p || p.status !== "proposed" || p.proposedBy !== actorId || !active(actorId)) return fail("You can't take this back now.");
  p.status = "withdrawn";
  push(p, actorId, "withdrawn");
  return commit(b, p, actorId, "perf-plan-withdrawn");
}
const ownActive = (b, userId, id) => { const p = b.list.find((x) => x.id === id && x.userId === userId); return p && active(userId) && p.status === "active" ? p : null; };
export function acknowledgePlan(userId, id) {
  const b = box(), p = ownActive(b, userId, id);
  if (!p) return fail("There is nothing to acknowledge.");
  if (p.ackAt) return { ok: true, id };
  p.ackAt = iso();
  push(p, userId, "acknowledged");
  return commit(b, p, userId, "perf-plan-acknowledged", "acknowledged");
}
export function notePlan(userId, id, text) {
  const b = box(), p = ownActive(b, userId, id), t = String(text ?? "").trim();
  if (!p) return fail("You can't add a note now.");
  if (t.length < 3 || t.length > PLAN_TEXT_MAX || /[<>]/.test(t)) return fail(`Write a few words (up to ${PLAN_TEXT_MAX} characters, no < or >).`, "note");
  p.personNote = t;
  push(p, userId, "note added");
  return commit(b, p, userId, "perf-plan-noted", "note by the person");
}
export function recordCheckpoint(actorId, id, checkId, f = {}, today = todayLocal()) {
  const b = box(), p = b.list.find((x) => x.id === id), c = p?.checkpoints.find((x) => x.id === checkId), t = String(f.note ?? "").trim();
  if (!c || p.status !== "active" || !runsChecks(actorId, p)) return fail("You can't record this checkpoint.");
  if (c.on > today) return fail(`That checkpoint is on ${dayText(c.on)}.`, "note");
  if (!Object.hasOwn(CHECK_RESULT, f.result ?? "")) return fail("Choose how it is going.", "result");
  if (t.length < 3 || t.length > PLAN_TEXT_MAX || /[<>]/.test(t)) return fail("Write what you talked about (3 characters or more, no < or >). The person reads it.", "note");
  Object.assign(c, { note: t, result: f.result, by: actorId, at: iso() });
  push(p, actorId, `checkpoint ${c.id}`);
  return commit(b, p, actorId, "perf-plan-checkpoint", `checkpoint ${c.id}`);
}
// HR records how it ended, with a reason; the plan closes
export function closePlan(actorId, id, f = {}) {
  const b = box(), p = b.list.find((x) => x.id === id), why = String(f.reason ?? "").trim();
  if (!p || p.status !== "active" || !managesFor(actorId, p.userId)) return fail("You can't close this plan.");
  if (!Object.hasOwn(OUTCOMES, f.result ?? "")) return fail("Choose how it ended.", "result");
  if (why.length < 3 || why.length > PLAN_TEXT_MAX || /[<>]/.test(why)) return fail("Say why (3 characters or more, no < or >). The person reads it.", "reason");
  Object.assign(p, { status: "closed", outcome: { result: f.result, reason: why, by: actorId, at: iso() } });
  push(p, actorId, "closed");
  return commit(b, p, actorId, "perf-plan-closed", `closed, ${f.result}`);
}