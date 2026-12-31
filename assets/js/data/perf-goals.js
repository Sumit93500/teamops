// data/perf-goals.js (PM1, 2026-12-12): goals inside a review cycle (docs/performance-1.md).
//   "officeos:perf-goals"  { version: 1, next, list: [{ id "PG-n", cycleId, type company | team | individual, ownerId, title, description, weight (individual:
//        1 to 100, else null), measure { kind number, target, unit } | { kind milestone } | { kind rating }, startOn, dueOn, alignedTo goal id | null,
//        status draft | waiting | approved | completed | dropped, submittedOn, submittedAt, decidedBy, proposal { by, at, note, values } | null,
//        updates: [{ id, on, at, by, value, note, says on-track | at-risk | behind | null, attachment }], comments: [{ id, by, at, text }],
//        history: [{ at, by, what, note }], createdAt }] }
// Company goals: performance:manage, read by everyone. Team goals: a manager, read by their direct reports. Both are published at once (approved).
// Individual: draft -> waiting -> approved -> completed | dropped. The manager stage goes through data/approvers.js (kind "goal"; HR when nobody is
// on the route); nobody decides their own. The approver may suggest other words or numbers: the person agrees (approved as changed) or declines.
// Who reads an individual goal: its owner, their manager (managerOf, direct only), performance:manage, and while it waits, its approver. A draft never
// sent is its owner's alone. Once goal setting has closed for the person only their manager changes it, with a reason, and the weights of the
// approved goals can't pass 100 (until then going over 100 is a warning).
// HOW IT IS GOING (health) is worked out when read and never stored, from p = progress % and e = % of the time from startOn to dueOn gone:
//   done at 100 %                                     on track
//   number, rating     e - p <= 10: on track          <= 25: at risk          more, or past the due day: behind
//   milestone (yes/no) e < 75: on track               75 and over: at risk    past the due day: behind
// `says` is what the person said in a check-in; it never decides the colour. Everything in a closed cycle is read only. Reads never write.
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { isValidDate, dayNumber } from "./holidays.js";
import { managerOf, directReportsOf } from "./reporting.js";
import { routeFor, decidesRoute, noteEscalatedDecision, todayLocal } from "./approvers.js";
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent
import { getCycle, cycleFor, isIncluded, goalSettingOpen, goalSettingClosed, periodFor, mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { toStored, fileMeta, FULL } from "./stored-file.js";
import { logEvent } from "./audit-trail.js";
import { dayText, rangeText, monthText, daysText as dayList } from "./day-text.js";   // QA-FIX 37: dates in messages as the pages write them

const KEY = "perf-goals", KIND = "goal";
export const GOAL_TYPES = { company: "Company", team: "Team", individual: "Individual" };
export const GOAL_STATUS = { draft: "Draft", waiting: "Waiting for approval", approved: "Approved", completed: "Completed", dropped: "Dropped" };
export const MEASURES = { number: "A number to reach", milestone: "Yes or no", rating: "Judged, in percent" };
export const HEALTH = { "on-track": "On track", "at-risk": "At risk", behind: "Behind" };
export const TITLE_MAX = 120, DESC_MAX = 1000, UNIT_MAX = 20, NOTE_MAX = 500, WEIGHT_TOTAL = 100;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const find = (b, id) => b.list.find((g) => g.id === id) ?? null;
const isOpen = (g) => getCycle(g.cycleId)?.status === "open";
const LIVE = ["approved", "completed"];

// ---------- who ----------
const reportsTo = (userId, managerId) => Boolean(managerId) && userId !== managerId && managerOf(userId) === managerId;
// their manager; HR when nobody manages them now
const leads = (actorId, userId) => actorId !== userId && Boolean(active(actorId)) && (managerOf(userId) ? managerOf(userId) === actorId : mayManagePerformance(actorId));
export const goalRoute = (g) => routeFor({ userId: g.ownerId, kind: KIND, sentOn: g.submittedOn ?? null, workflow: g.workflow });
// AD2: each time a goal is sent it takes the rules in force then; before a first change there are none to keep
const sendWith = (g) => { delete g.workflow; Object.assign(g, workflowStamp(KIND)); };
export function mayDecideGoal(deciderId, g) {
  if (!active(deciderId) || !g || g.type !== "individual" || g.status !== "waiting" || g.proposal || g.ownerId === deciderId || !isOpen(g)) return false;
  const route = goalRoute(g);
  return route.approverId ? decidesRoute(route, deciderId) : mayManagePerformance(deciderId);   // PM2: once it has gone up to HR, HR alone decides (as for advances and resignations)
}
export function maySeeGoal(viewerId, g) {
  if (!active(viewerId) || !g) return false;
  if (g.type === "company") return true;
  if (g.ownerId === viewerId) return true;
  if (g.type === "team") return reportsTo(viewerId, g.ownerId) || mayManagePerformance(viewerId);
  if (!g.submittedOn) return false;   // a draft never sent
  return reportsTo(g.ownerId, viewerId) || mayManagePerformance(viewerId) || mayDecideGoal(viewerId, g);
}

// ---------- worked out when read ----------
const lastUpdate = (g) => g.updates.reduce((best, u) => (!best || u.on > best.on || (u.on === best.on && u.at >= best.at) ? u : best), null);
export function percentOf(g) {
  const u = lastUpdate(g);
  if (!u) return 0;
  const p = g.measure.kind === "number" ? (u.value / g.measure.target) * 100 : u.value;
  return Math.max(0, Math.min(100, Math.round(p)));
}
export function elapsedOf(g, today = todayLocal()) {
  const a = dayNumber(g.startOn), b = dayNumber(g.dueOn), t = dayNumber(today);
  if (t <= a) return 0;
  return t >= b ? 100 : Math.round(((t - a) / (b - a)) * 100);
}
export function healthOf(g, today = todayLocal()) {
  if (g.status === "completed") return "on-track";
  if (g.status !== "approved") return null;
  const p = percentOf(g);
  if (p >= 100) return "on-track";
  if (today > g.dueOn) return "behind";
  const e = elapsedOf(g, today);
  if (g.measure.kind === "milestone") return e < 75 ? "on-track" : "at-risk";
  const gap = e - p;
  return gap <= 10 ? "on-track" : gap <= 25 ? "at-risk" : "behind";
}
const weightsOf = (list) => list.reduce((n, g) => n + (g.weight ?? 0), 0);
const mine = (b, userId, cycleId) => b.list.filter((g) => g.type === "individual" && g.ownerId === userId && g.cycleId === cycleId);
// The weight meter: every goal of the person that isn't dropped (drafts only for the person themself).
export function weightOf(viewerId, userId, cycleId) {
  const list = mine(box(), userId, cycleId).filter((g) => g.status !== "dropped" && maySeeGoal(viewerId, g)), total = weightsOf(list);
  return { total, left: WEIGHT_TOTAL - total, state: total === WEIGHT_TOTAL ? "exact" : total > WEIGHT_TOTAL ? "over" : "under" };
}

function view(g, viewerId, today) {
  const own = g.ownerId === viewerId, open = isOpen(g), cycle = getCycle(g.cycleId), up = g.alignedTo ? find(box(), g.alignedTo) : null;
  const setting = g.type === "individual" && open && goalSettingOpen(cycle, g.ownerId, today), closed = g.type === "individual" && open && goalSettingClosed(cycle, g.ownerId, today);
  const decides = mayDecideGoal(viewerId, g), boss = g.type === "individual" && leads(viewerId, g.ownerId);
  const keeps = g.type === "company" ? mayManagePerformance(viewerId) : g.type === "team" && own;
  return { ...copy(g), updates: g.updates.map((u) => ({ ...copy(u), attachment: u.attachment ? fileMeta(u.attachment) : null })).reverse(), own, percent: percentOf(g), elapsed: elapsedOf(g, today), health: healthOf(g, today), current: lastUpdate(g)?.value ?? null,
    ownerName: getUser(g.ownerId)?.name ?? g.ownerId, cycleName: cycle?.name ?? "", cycleStatus: cycle?.status ?? "closed", aligned: up && maySeeGoal(viewerId, up) ? { id: up.id, title: up.title, type: up.type } : null,
    can: {
      edit: open && ((g.type === "individual" && own && setting && ["draft", "waiting", "approved"].includes(g.status) && !g.proposal) || (keeps && g.status === "approved")),
      send: own && setting && g.type === "individual" && g.status === "draft", recall: own && setting && g.status === "waiting" && !g.proposal,
      decide: decides, ask: decides && setting, suggest: decides && setting, answer: own && open && g.status === "waiting" && Boolean(g.proposal),
      change: boss && closed && ["draft", "waiting", "approved"].includes(g.status) && !g.proposal,   // a draft sent back, not changed in time
      update: open && g.status === "approved" && (g.type === "individual" ? own : keeps), comment: open && g.type === "individual" && ["waiting", "approved", "completed"].includes(g.status) && (own || boss),
      complete: open && g.status === "approved" && (own || keeps || boss) && percentOf(g) >= 100,
      drop: open && ((g.type === "individual" && own && setting && ["draft", "waiting", "approved"].includes(g.status)) || (boss && g.status === "approved") || (keeps && g.status === "approved")),
      dropNeedsReason: boss,
    } };
}
export function getGoal(viewerId, id, today = todayLocal()) { const g = find(box(), id); return g && maySeeGoal(viewerId, g) ? view(g, viewerId, today) : null; }
// PM2: the titles of a person's goals in a cycle, for data/review-results.js: the person's released result names the goals that were rated
export const goalTitles = (userId, cycleId) => Object.fromEntries(mine(box(), userId, cycleId).map((g) => [g.id, g.title]));
const order = (a, b) => ["waiting", "approved", "draft", "completed", "dropped"].indexOf(a.status) - ["waiting", "approved", "draft", "completed", "dropped"].indexOf(b.status) || a.id.localeCompare(b.id, "en", { numeric: true });
// One person's individual goals in a cycle, as this viewer may see them ([] when none may be seen).
export const goalsOf = (viewerId, userId, cycleId, today = todayLocal()) => mine(box(), userId, cycleId).filter((g) => maySeeGoal(viewerId, g)).sort(order).map((g) => view(g, viewerId, today));
// The company's goals and the team goals this viewer may see, in a cycle.
export const sharedGoals = (viewerId, cycleId, today = todayLocal()) => box().list.filter((g) => g.type !== "individual" && g.cycleId === cycleId && g.status !== "dropped" && maySeeGoal(viewerId, g))
  .sort((a, b) => a.type.localeCompare(b.type) || a.id.localeCompare(b.id, "en", { numeric: true })).map((g) => view(g, viewerId, today));
// What an individual goal of this person (or a team goal of this manager) may be aligned to: [[id, words]]
export function alignChoices(type, ownerId, cycleId) {
  const m = managerOf(ownerId);
  return box().list.filter((g) => g.cycleId === cycleId && g.status !== "dropped" && (g.type === "company" || (type === "individual" && g.type === "team" && (g.ownerId === m || g.ownerId === ownerId)))).map((g) => [g.id, `${GOAL_TYPES[g.type]}: ${g.title}`]);
}
// The tree: company goals, the team goals under them, then the individual ones, only what this viewer may see; a goal whose parent they may not
// see stands at the top. userIds: whose individual goals to hang in it.
export function goalTree(viewerId, cycleId, userIds = [viewerId], today = todayLocal()) {
  const ids = new Set(userIds), list = box().list.filter((g) => g.cycleId === cycleId && !["dropped"].includes(g.status) && maySeeGoal(viewerId, g) && (g.type !== "individual" || ids.has(g.ownerId)));
  const node = (g) => ({ goal: view(g, viewerId, today), children: list.filter((x) => x.alignedTo === g.id).map(node) });
  const rank = { company: 0, team: 1, individual: 2 };
  return list.filter((g) => !g.alignedTo || !list.some((x) => x.id === g.alignedTo)).sort((a, b) => rank[a.type] - rank[b.type] || a.id.localeCompare(b.id, "en", { numeric: true })).map(node);
}
// what waits for this person to decide, oldest first: { ...goal, userId, requestedAt } (the inbox, the bell, the counts)
export const goalsWaitingFor = (viewerId) => box().list.filter((g) => mayDecideGoal(viewerId, g)).map((g) => ({ ...view(g, viewerId, todayLocal()), userId: g.ownerId, requestedAt: g.submittedAt }));
export const goalsAtManager = () => copy(box().list.filter((g) => g.status === "waiting" && !g.proposal && isOpen(g)).map((g) => ({ id: g.id, ownerId: g.ownerId, submittedOn: g.submittedOn })));   // for the routes: no words
// what the owner has to answer: a suggested change, or a goal sent back
export const goalsToAnswer = (userId) => box().list.filter((g) => g.ownerId === userId && isOpen(g) && ((g.status === "waiting" && g.proposal) || (g.status === "draft" && g.history.at(-1)?.what === "changes-asked"))).map((g) => g.id);
export const goalAttachment = (viewerId, goalId, updateId) => {
  const g = find(box(), goalId), u = g?.updates.find((x) => x.id === updateId);
  return u?.attachment && maySeeGoal(viewerId, g) ? { ok: true, file: copy(u.attachment) } : fail("You don't have access to this file.");
};
// Counts only, for the reports: no title, no words. scope: null for everyone, else a Set of user ids.
export function goalCounts(scope = null, today = todayLocal()) {
  const list = box().list.filter((g) => g.type === "individual" && g.submittedOn && isOpen(g) && g.status !== "dropped");
  return getAllUsers().filter((u) => u.status !== "inactive" && (!scope || scope.has(u.id)) && cycleFor(u.id, today)).map((u) => {
    const own = list.filter((g) => g.ownerId === u.id), at = (h) => own.filter((g) => g.status === "approved" && healthOf(g, today) === h).length;
    return { userId: u.id, managerId: managerOf(u.id), department: u.department, goals: own.length, onTrack: at("on-track"), atRisk: at("at-risk"), behind: at("behind"), waiting: own.filter((g) => g.status === "waiting" || g.status === "draft").length, completed: own.filter((g) => g.status === "completed").length };
  });
}

// ---------- the words and numbers of a goal ----------
function cleanMeasure(m = {}) {
  if (m.kind === "milestone" || m.kind === "rating") return { measure: { kind: m.kind } };
  if (m.kind !== "number") return fail("Choose how it is measured.", "measure");
  const target = Number(m.target), unit = line(m.unit);
  if (String(m.target ?? "").trim() === "" || !(target > 0) || target > 1e12) return fail("Enter the number to reach (more than 0).", "target");
  if (!unit || unit.length > UNIT_MAX || /[<>]/.test(unit)) return fail(`Say what is counted (up to ${UNIT_MAX} characters), such as "tickets" or "%".`, "unit");
  return { measure: { kind: "number", target, unit } };
}
function cleanGoal(type, ownerId, cycle, f) {
  const title = line(f.title), description = String(f.description ?? "").trim(), period = type === "individual" ? periodFor(cycle, getUser(ownerId)) : { from: cycle.start, to: cycle.end };
  if (title.length < 3 || title.length > TITLE_MAX || /[<>]/.test(title)) return fail(`Give it a title (3 to ${TITLE_MAX} characters, no < or >).`, "title");
  if (description.length > DESC_MAX || /[<>]/.test(description)) return fail(`Keep the description to ${DESC_MAX} characters, no < or >.`, "description");
  const weight = type === "individual" ? Number(f.weight) : null;
  if (type === "individual" && (!Number.isInteger(weight) || weight < 1 || weight > 100)) return fail("The weight is a whole number from 1 to 100.", "weight");
  const m = cleanMeasure(f.measure);
  if (m.error) return m;
  const startOn = String(f.startOn ?? ""), dueOn = String(f.dueOn ?? "");
  if (!isValidDate(startOn) || startOn < period.from || startOn > period.to) return fail(`Start it inside the cycle (${rangeText(period.from, period.to)}).`, "startOn");
  if (!isValidDate(dueOn) || dueOn <= startOn || dueOn > cycle.end) return fail(`It is due after it starts, by ${dayText(cycle.end)}.`, "dueOn");
  const alignedTo = type === "company" ? null : f.alignedTo || null;
  if (alignedTo && !alignChoices(type, ownerId, cycle.id).some(([id]) => id === alignedTo)) return fail("Choose a company goal or your team's goal.", "alignedTo");
  return { values: { title, description, weight, measure: m.measure, startOn, dueOn, alignedTo } };
}
// Over 100 once goal setting has closed: refused. Before: allowed, and the meter warns.
function overWeight(b, g, weight, today) {
  if (!goalSettingClosed(getCycle(g.cycleId), g.ownerId, today)) return null;
  const others = weightsOf(mine(b, g.ownerId, g.cycleId).filter((x) => x.id !== g.id && LIVE.includes(x.status)));
  return others + weight > WEIGHT_TOTAL ? fail(`Goal setting is closed, so the weights can't pass 100: the other goals already make ${others}.`, "weight") : null;
}
const note = (g, by, what, words = "") => g.history.push({ at: iso(), by, what, note: words });
const log = (actorId, g, kind, more = "") => logEvent({ actorId, userId: g.type === "individual" ? g.ownerId : null, kind, detail: `${g.id}: ${more || g.status}` });
function commit(b, g, actorId, kind, more) {
  if (!save(KEY, b)) return fail(FULL);
  log(actorId, g, kind, more);
  return { ok: true, id: g.id, record: copy({ ...g, updates: [] }) };
}
const reasonOf = (text, what) => { const t = line(text); return t.length < 3 || t.length > NOTE_MAX || /[<>]/.test(t) ? fail(`${what} (3 to ${NOTE_MAX} characters, no < or >).`, "note") : { text: t }; };

// ---------- writing a goal ----------
// fields { type, cycleId?, title, description, weight, measure, startOn, dueOn, alignedTo }. An individual goal starts as the person's draft.
export function createGoal(actorId, f = {}, today = todayLocal()) {
  const u = active(actorId), type = f.type ?? "individual";
  if (!u || !Object.hasOwn(GOAL_TYPES, type)) return fail("You can't add a goal.");
  if (type === "company" && !mayManagePerformance(actorId)) return fail("Only HR or an Admin adds company goals.");
  if (type === "team" && !directReportsOf(actorId).some((r) => r.status !== "inactive")) return fail("Only someone with direct reports adds team goals.");
  const cycle = f.cycleId ? getCycle(f.cycleId) : cycleFor(actorId, today);
  if (!cycle || cycle.status !== "open") return fail("There is no open review cycle for this goal.");
  if (type === "individual") {
    if (!isIncluded(cycle, u, today)) return fail("You aren't in this review cycle.");
    if (!goalSettingOpen(cycle, actorId, today)) return fail("Goal setting isn't open now.");
  }
  const c = cleanGoal(type, actorId, cycle, f);
  if (c.error) return c;
  const b = box(), at = iso();
  const g = { id: `PG-${b.next}`, cycleId: cycle.id, type, ownerId: actorId, ...c.values, status: type === "individual" ? "draft" : "approved", submittedOn: null, submittedAt: null, decidedBy: null, proposal: null, updates: [], comments: [], history: [{ at, by: actorId, what: "created", note: "" }], createdAt: at };
  b.list.push(g);
  b.next += 1;
  return commit(b, g, actorId, "goal-saved", `${type}, ${g.status}`);
}
// The owner changes it while goal setting is open (an approved goal goes back to waiting); HR a company goal, a manager their team goal.
export function changeGoal(actorId, id, f = {}, today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || !maySeeGoal(actorId, g) || !view(g, actorId, today).can.edit) return fail("You can't change this goal now.");
  const c = cleanGoal(g.type, g.ownerId, getCycle(g.cycleId), f);
  if (c.error) return c;
  Object.assign(g, c.values);
  const again = g.type === "individual" && g.status === "approved";
  if (again) { Object.assign(g, { status: "waiting", submittedOn: today, submittedAt: iso(), decidedBy: null }); sendWith(g); }
  note(g, actorId, again ? "changed-sent-again" : "changed");
  return commit(b, g, actorId, "goal-saved");
}
export function sendGoal(userId, id, today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || g.ownerId !== userId || !active(userId) || !view(g, userId, today).can.send) return fail("You can't send this goal now.");
  Object.assign(g, { status: "waiting", submittedOn: today, submittedAt: iso() });
  sendWith(g);
  note(g, userId, "sent");
  return commit(b, g, userId, "goal-sent");
}
export function recallGoal(userId, id, today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || g.ownerId !== userId || !view(g, userId, today).can.recall) return fail("You can't take this goal back now.");
  Object.assign(g, { status: "draft", submittedOn: null, submittedAt: null });   // theirs alone again
  note(g, userId, "recalled");
  return commit(b, g, userId, "goal-saved", "taken back");
}
// decision "approve" | "changes" (needs a comment; only while the person can still change it)
export function decideGoal(deciderId, id, decision, text = "", today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || !mayDecideGoal(deciderId, g)) return fail("You can't decide this goal.");
  const route = goalRoute(g);
  if (decision === "approve") {
    const over = overWeight(b, g, g.weight, today);
    if (over) return over;
    Object.assign(g, { status: "approved", decidedBy: deciderId });
    note(g, deciderId, "approved", line(text).slice(0, NOTE_MAX));
  } else if (decision === "changes") {
    if (!goalSettingOpen(getCycle(g.cycleId), g.ownerId, today)) return fail("Goal setting is closed: change the goal yourself, with a reason.");
    const r = needsRejectNote(g) || line(text) ? reasonOf(text, "Say what should change") : { text: "" };   // AD2
    if (r.error) return r;
    g.status = "draft";
    note(g, deciderId, "changes-asked", r.text);
  } else return fail("Approve it or ask for changes.");
  const done = commit(b, g, deciderId, decision === "approve" ? "goal-approved" : "goal-changes-asked");
  if (done.ok && route.escalated) noteEscalatedDecision(route, deciderId, g.ownerId, `Goal ${g.id}`);
  return done;
}
// The approver suggests other values; the person agrees (approved as changed) or declines (it waits as it was).
export function suggestChange(deciderId, id, f = {}, text = "", today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || !view(g, deciderId, today).can.suggest) return fail("You can't change this goal.");
  const c = cleanGoal(g.type, g.ownerId, getCycle(g.cycleId), f);
  if (c.error) return c;
  const r = reasonOf(text, "Say why");
  if (r.error) return r;
  g.proposal = { by: deciderId, at: iso(), note: r.text, values: c.values };
  note(g, deciderId, "change-suggested", r.text);
  return commit(b, g, deciderId, "goal-change-suggested");
}
export function answerSuggestion(userId, id, agree, today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || g.ownerId !== userId || !active(userId) || !view(g, userId, today).can.answer) return fail("There is nothing to agree to.");
  const p = g.proposal;
  if (agree) {
    const over = overWeight(b, g, p.values.weight, today);
    if (over) return over;
    Object.assign(g, p.values, { status: "approved", decidedBy: p.by });
  } else Object.assign(g, { submittedOn: today, submittedAt: iso() });
  g.proposal = null;
  note(g, userId, agree ? "change-agreed" : "change-declined");
  return commit(b, g, userId, "goal-change-answered", agree ? "agreed, approved" : "declined, waiting");
}
// Goal setting is closed: only the person's manager (HR when nobody manages them) changes a goal, and says why.
export function changeAfterClose(actorId, id, f = {}, text = "", today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || !maySeeGoal(actorId, g) || !view(g, actorId, today).can.change) return fail("Only their manager can change this goal, once goal setting has closed.");
  const c = cleanGoal(g.type, g.ownerId, getCycle(g.cycleId), f);
  if (c.error) return c;
  const r = reasonOf(text, "Say why it changes");
  if (r.error) return r;
  const over = overWeight(b, g, c.values.weight, today);
  if (over) return over;
  if (g.status === "draft") sendWith(g);
  Object.assign(g, c.values, g.status === "draft" ? { status: "waiting", submittedOn: today, submittedAt: iso() } : {});
  note(g, actorId, "changed-after-close", r.text);
  return commit(b, g, actorId, "goal-changed-by-manager");
}

// ---------- doing it ----------
// fields { on, value (a number in the goal's unit; yes / no for a milestone; a percent for a judged goal), note, says, file }
export function addProgress(actorId, id, f = {}, today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || !maySeeGoal(actorId, g) || !view(g, actorId, today).can.update) return fail("You can't update this goal now.");
  const on = String(f.on ?? today), words = line(f.note);
  if (!isValidDate(on) || on > today || on < g.startOn) return fail("Pick a day from the goal's start up to today.", "on");
  let value;
  if (g.measure.kind === "milestone") {
    if (typeof f.value !== "boolean") return fail("Say whether it is done.", "value");
    value = f.value ? 100 : 0;
  } else {
    value = Number(f.value);
    if (String(f.value ?? "").trim() === "" || !Number.isFinite(value) || value < 0 || (g.measure.kind === "rating" && value > 100)) return fail(g.measure.kind === "rating" ? "Enter a percent from 0 to 100." : "Enter the number reached so far (0 or more).", "value");
  }
  if (words.length > NOTE_MAX || /[<>]/.test(words)) return fail(`Keep the note to ${NOTE_MAX} characters, no < or >.`, "note");
  const says = f.says || null;
  if (says && !Object.hasOwn(HEALTH, says)) return fail("Choose on track, at risk or behind.", "says");
  let attachment = null;
  if (f.file) { const s = toStored("goal-attachment", f.file); if (!s.ok) return s; attachment = s.file; }
  g.updates.push({ id: `U${g.updates.length + 1}`, on, at: iso(), by: actorId, value, note: words, says, attachment });
  return commit(b, g, actorId, "goal-progress", "progress updated");
}
export function addGoalComment(actorId, id, text, today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || !maySeeGoal(actorId, g) || !view(g, actorId, today).can.comment) return fail("You can't comment on this goal.");
  const r = reasonOf(text, "Write a comment");
  if (r.error) return r;
  g.comments.push({ id: `C${g.comments.length + 1}`, by: actorId, at: iso(), text: r.text });
  return commit(b, g, actorId, "goal-commented", "comment added");
}
export function completeGoal(actorId, id, today = todayLocal()) {
  const b = box(), g = find(b, id);
  if (!g || !maySeeGoal(actorId, g) || !view(g, actorId, today).can.complete) return fail("A goal is completed once its progress is at 100%.");
  g.status = "completed";
  note(g, actorId, "completed");
  return commit(b, g, actorId, "goal-completed");
}
export function dropGoal(actorId, id, text = "", today = todayLocal()) {
  const b = box(), g = find(b, id), v = g && maySeeGoal(actorId, g) ? view(g, actorId, today) : null;
  if (!v?.can.drop) return fail("You can't drop this goal now.");
  let why = line(text).slice(0, NOTE_MAX);
  if (v.can.dropNeedsReason) { const r = reasonOf(text, "Say why it is dropped"); if (r.error) return r; why = r.text; }
  Object.assign(g, { status: "dropped", proposal: null });
  note(g, actorId, "dropped", why);
  return commit(b, g, actorId, "goal-dropped");
}
// The person's own goals that match (the header search): never anybody else's.
export function searchOwnGoals(userId, query) {
  const q = line(query).toLowerCase();
  return q && active(userId) ? box().list.filter((g) => g.type === "individual" && g.ownerId === userId && g.status !== "dropped" && `${g.id} ${g.title}`.toLowerCase().includes(q)).slice(0, 5).map((g) => ({ id: g.id, title: g.title, status: g.status })) : [];
}