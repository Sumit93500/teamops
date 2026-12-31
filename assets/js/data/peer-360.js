// data/peer-360.js (PM2, 2026-12-14): anonymous 360 feedback inside a cycle (docs/performance-2.md).
//   "officeos:perf-360"             { version: 1, next, cycles: { "<PC id>": { from, to, by, at } },
//        lists: [{ id "PN-n", cycleId, userId, people: [{ id, as peer | report | manager, by }], status waiting | approved, sentAt, decidedBy, decidedAt }],
//        answers: [{ id (random), listId, competencies: { "<id>": { rating, comment } } }] }        (kept in the order of the random id: no order of arrival)
//   "officeos:perf-360-responders"  { version: 1, map: { "<answer id>": { by, at } } }
// ANONYMOUS MEANS: who answered is in a key of its own, read here for two things only: the person's OWN answers (so they aren't asked twice). No read gives
// anybody (the person, the manager, HR, the Admin) a responder, a day, how many have answered so far, or one answer by itself. What can be read is the average
// and the comments of a competency, the comments sorted by their words, only AFTER the window has closed (an average that moves tells who moved it) and only
// with MIN_ANSWERS answers or more; an average also needs MIN_ANSWERS ratings on that competency. The audit row of an answer names nobody.
// HR opens a window for a cycle. The person names up to PEERS_MAX colleagues (and may add their reports and their manager); their manager approves the list or
// changes it (HR when nobody manages them); HR may add someone. The manager gets no form: their ratings are the manager review, shown under their name.
//   reads  windowOf(cycleId)  my360(userId, today)  choicesFor(userId)  listFor(viewerId, userId, cycleId)  listsWaitingFor(viewerId, today)  asksFor(viewerId, today)
//          results360(viewerId, userId, cycleId, today)  compare360(viewerId, userId, cycleId, today)  status360(viewerId, today)
//   writes openWindow  sendList  approveList  addToList  answer360
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { isValidDate } from "./holidays.js";
import { managerOf } from "./reporting.js";
import { todayLocal } from "./approvers.js";
import { getCycle, cycleFor, isIncluded, mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { submittedAnswers } from "./self-reviews.js";
import { stageOf, managesFor, READ_ONLY } from "./perf-stages.js";
import { submittedReview, reviewerOf, wasManager } from "./manager-reviews.js";
import { logEvent } from "./audit-trail.js";

const KEY = "perf-360", WHO = "perf-360-responders";
export const PEERS_MAX = 8, MIN_ANSWERS = 3, ANSWER_COMMENT_MAX = 600;
export const LIST_STATUS = { waiting: "Waiting for the manager", approved: "Approved" };
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const isMap = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const box = () => { const b = load(KEY); return b && b.version === 1 && Number.isInteger(b.next) && isMap(b.cycles) && Array.isArray(b.lists) && Array.isArray(b.answers) ? b : { version: 1, next: 1, cycles: {}, lists: [], answers: [] }; };
const find = (b, userId, cycleId) => b.lists.find((l) => l.userId === userId && l.cycleId === cycleId) ?? null;
// the answers THIS person gave (the one read of the responders' key): a set of answer ids
function ownAnswers(userId) {
  const w = load(WHO);
  return new Set(w && w.version === 1 && isMap(w.map) ? Object.entries(w.map).filter(([, x]) => x.by === userId).map(([id]) => id) : []);
}
const isOpenNow = (b, cycleId, today) => { const w = b.cycles[cycleId]; return Boolean(w) && getCycle(cycleId)?.status === "open" && w.from <= today && today <= w.to; };
const isOver = (b, cycleId, today) => { const w = b.cycles[cycleId]; return Boolean(w) && (today > w.to || getCycle(cycleId)?.status === "closed"); };

// ---------- the window ----------
export const windowOf = (cycleId) => { const w = box().cycles[cycleId]; return w ? { from: w.from, to: w.to } : null; };
export function openWindow(actorId, cycleId, f = {}, today = todayLocal()) {
  const cycle = getCycle(cycleId), from = String(f.from ?? ""), to = String(f.to ?? "");
  if (!mayManagePerformance(actorId) || !cycle || cycle.status === "draft") return fail("You can't open 360 feedback.");
  if (cycle.status === "closed") return fail(READ_ONLY);
  const b = box(), was = b.cycles[cycleId];
  if (was && today > was.to) return fail("The 360 of this cycle has closed. It can't open again: the answers are anonymous only while nobody can compare two readings.");
  if (!isValidDate(from) || from < cycle.start) return fail("Pick a first day inside the cycle.", "from");
  if (!isValidDate(to) || to <= from || to < today || to > cycle.end) return fail("The last day comes after the first, from today on and inside the cycle.", "to");
  b.cycles[cycleId] = { from, to, by: actorId, at: iso() };
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-360-opened", detail: `${cycleId}: ${dayText(from)} to ${dayText(to)}` });
  return { ok: true };
}

// ---------- the list of people asked ----------
// what somebody is to this person, worked out, never chosen
const roleOf = (userId, otherId) => (managerOf(userId) === otherId ? "manager" : managerOf(otherId) === userId ? "report" : "peer");
export const choicesFor = (userId) => getAllUsers().filter((u) => u.id !== userId && u.status !== "inactive").sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)).map((u) => ({ id: u.id, name: u.name, designation: u.designation, as: roleOf(userId, u.id) }));
const viewList = (l) => ({ id: l.id, cycleId: l.cycleId, cycleName: getCycle(l.cycleId)?.name ?? "", userId: l.userId, name: getUser(l.userId)?.name ?? l.userId, status: l.status, requestedAt: l.sentAt, people: l.people.map((p) => ({ id: p.id, name: getUser(p.id)?.name ?? p.id, as: p.as })) });
const decidesList = (viewerId, l) => viewerId !== l.userId && Boolean(active(viewerId)) && (managerOf(l.userId) ? managerOf(l.userId) === viewerId : mayManagePerformance(viewerId));
// The person's side: { cycle, window, open, over, list | null, canSend } for the cycle they are in, or null when HR opened no 360 for it
export function my360(userId, today = todayLocal()) {
  const cycle = active(userId) ? cycleFor(userId, today) : null, b = box(), w = cycle ? b.cycles[cycle.id] : null;
  if (!w) return null;
  const l = find(b, userId, cycle.id), open = isOpenNow(b, cycle.id, today);
  return { cycle, window: { from: w.from, to: w.to }, open, over: isOver(b, cycle.id, today), list: l ? viewList(l) : null, canSend: open && l?.status !== "approved" };
}
// the list: the person, whoever approves it, performance:manage. Never whether anyone on it has answered.
export function listFor(viewerId, userId, cycleId) {
  const l = find(box(), userId, cycleId);
  return l && (viewerId === userId || decidesList(viewerId, l) || managesFor(viewerId, userId)) ? { ...viewList(l), canDecide: l.status === "waiting" && decidesList(viewerId, l) } : null;
}
export const listsWaitingFor = (viewerId, today = todayLocal()) => { const b = box(); return b.lists.filter((l) => l.status === "waiting" && isOpenNow(b, l.cycleId, today) && decidesList(viewerId, l)).map(viewList); };
function cleanPeople(userId, ids, by) {
  const people = [...new Set(ids ?? [])].map((id) => ({ id, as: roleOf(userId, id), by }));
  if (people.some((p) => p.id === userId || !active(p.id))) return fail("Choose active colleagues, not the person.", "people");
  if (people.filter((p) => p.as === "peer").length > PEERS_MAX) return fail(`At most ${PEERS_MAX} colleagues.`, "people");
  if (people.filter((p) => p.as !== "manager").length < MIN_ANSWERS) return fail(`Choose at least ${MIN_ANSWERS} people besides the manager: results show only with ${MIN_ANSWERS} answers.`, "people");
  return { people };
}
function store(b, kind, actorId, l) {
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind, detail: `${l.id}: ${l.status}` });
  return { ok: true, id: l.id };
}
export function sendList(userId, ids, today = todayLocal()) {
  const m = my360(userId, today);
  if (!m?.canSend) return fail(m?.list ? "Your list is approved already." : "360 feedback isn't open for you now.");
  const c = cleanPeople(userId, ids, userId), b = box();
  if (c.error) return c;
  let l = find(b, userId, m.cycle.id);
  if (!l) { l = { id: `PN-${b.next}`, cycleId: m.cycle.id, userId, people: [], status: "waiting", sentAt: null, decidedBy: null, decidedAt: null }; b.lists.push(l); b.next += 1; }
  Object.assign(l, { people: c.people, status: "waiting", sentAt: iso() });
  return store(b, "perf-360-list-sent", userId, l);
}
// The manager approves the list as it is, or as they leave it (ids). Only who is on the approved list is asked.
export function approveList(actorId, userId, cycleId, ids = null, today = todayLocal()) {
  const b = box(), l = find(b, userId, cycleId);
  if (!l || l.status !== "waiting" || !decidesList(actorId, l) || !isOpenNow(b, cycleId, today)) return fail("You can't approve this list now.");
  const was = new Map(l.people.map((p) => [p.id, p])), c = cleanPeople(userId, ids ?? l.people.map((p) => p.id), actorId);
  if (c.error) return c;
  Object.assign(l, { people: c.people.map((p) => ({ ...p, by: was.get(p.id)?.by ?? actorId })), status: "approved", decidedBy: actorId, decidedAt: iso() });
  return store(b, "perf-360-list-approved", actorId, l);
}
// HR adds someone to an approved list
export function addToList(actorId, userId, cycleId, id, today = todayLocal()) {
  const b = box(), l = find(b, userId, cycleId);
  if (!managesFor(actorId, userId) || !l || l.status !== "approved" || !isOpenNow(b, cycleId, today)) return fail("HR adds someone once the list is approved, while the 360 is open.");
  if (l.people.some((p) => p.id === id)) return fail("They are on the list already.", "people");
  const c = cleanPeople(userId, [...l.people.map((p) => p.id), id], actorId);
  if (c.error) return c;
  l.people.push({ id, as: roleOf(userId, id), by: actorId });
  return store(b, "perf-360-list-added", actorId, l);
}

// ---------- answering ----------
// Who asks this person for an answer now: on an approved list, not as the manager, not answered yet. [{ listId, userId, name, cycleId, cycleName, competencies, until }]
export function asksFor(viewerId, today = todayLocal()) {
  if (!active(viewerId)) return [];
  const b = box(), own = ownAnswers(viewerId), done = new Set(b.answers.filter((a) => own.has(a.id)).map((a) => a.listId));
  return b.lists.filter((l) => l.status === "approved" && l.userId !== viewerId && active(l.userId) && isOpenNow(b, l.cycleId, today) && !done.has(l.id) && l.people.some((p) => p.id === viewerId && p.as !== "manager"))
    .map((l) => { const c = getCycle(l.cycleId); return { listId: l.id, userId: l.userId, name: getUser(l.userId).name, cycleId: c.id, cycleName: c.name, competencies: c.competencies, scale: c.scale, until: b.cycles[c.id].to }; });
}
const randomId = () => { const a = new Uint8Array(8); globalThis.crypto.getRandomValues(a); return `R${[...a].map((x) => x.toString(16).padStart(2, "0")).join("")}`; };
// answers { competencies: { id: { rating, comment } } }: every part is optional, but not all of them. It can't be changed afterwards.
export function answer360(viewerId, listId, f = {}, today = todayLocal()) {
  const ask = asksFor(viewerId, today).find((a) => a.listId === listId);
  if (!ask) return fail("There is nothing to answer here.");
  const values = ask.scale.map((s) => s.value), out = {};
  for (const c of ask.competencies) {
    const x = f.competencies?.[c.id] ?? {}, rating = x.rating === "" || x.rating == null ? null : Number(x.rating), comment = String(x.comment ?? "").trim();
    if (rating !== null && !values.includes(rating)) return fail(`${c.name}: choose a rating.`, c.id);
    if (comment.length > ANSWER_COMMENT_MAX || /[<>]/.test(comment)) return fail(`${c.name}: keep the comment to ${ANSWER_COMMENT_MAX} characters, no < or >.`, c.id);
    if (rating !== null || comment) out[c.id] = { rating, comment };
  }
  if (!Object.keys(out).length) return fail("Rate or comment on at least one competency.", ask.competencies[0].id);
  const b = box(), w = load(WHO), who = w && w.version === 1 && isMap(w.map) ? w : { version: 1, map: {} }, id = randomId();
  who.map[id] = { by: viewerId, at: iso() };
  if (!save(WHO, who)) return fail(SAVE_FAILED);
  b.answers.push({ id, listId, competencies: out });
  b.answers.sort((a, b2) => a.id.localeCompare(b2.id));
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: null, userId: null, kind: "perf-360-answered", detail: "An answer was sent" });   // not who, not about whom
  return { ok: true };
}

// ---------- results ----------
function mayRead(viewerId, userId, cycleId, today) {
  const cycle = getCycle(cycleId), stage = stageOf(cycle, today);
  if (!active(viewerId) || !cycle) return false;
  if (viewerId === userId) return stage.released;
  return (cycle.phases.manager.from <= today && reviewerOf(cycle, userId, today) === viewerId) || wasManager(viewerId, submittedReview(cycleId, userId)) || (managesFor(viewerId, userId) && stage.reached);
}
// { state: "open" (the window isn't over) | "few" | "ready", answers (only when ready), competencies: [{ id, name, average | null, comments: [text] }] } | null
export function results360(viewerId, userId, cycleId, today = todayLocal()) {
  const b = box(), l = find(b, userId, cycleId), cycle = getCycle(cycleId);
  if (!b.cycles[cycleId] || !mayRead(viewerId, userId, cycleId, today)) return null;
  if (!isOver(b, cycleId, today)) return { state: "open", competencies: [] };
  const list = l ? b.answers.filter((a) => a.listId === l.id) : [];
  if (list.length < MIN_ANSWERS) return { state: "few", competencies: [] };
  return { state: "ready", answers: list.length, competencies: cycle.competencies.map((c) => {
    const ratings = list.map((a) => a.competencies[c.id]?.rating).filter((r) => r != null);
    return { id: c.id, name: c.name, average: ratings.length >= MIN_ANSWERS ? Math.round((ratings.reduce((n, r) => n + r, 0) / ratings.length) * 10) / 10 : null, comments: list.map((a) => a.competencies[c.id]?.comment).filter(Boolean).sort((x, y) => x.localeCompare(y)) };
  }) };
}
// Self, the 360 and the manager side by side, for the person once the results are out: [{ id, name, self, others, manager }] | null
export function compare360(userId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId), row = submittedReview(cycleId, userId);
  if (!active(userId) || !row || !stageOf(cycle, today).released) return null;
  const own = submittedAnswers(userId, cycleId), others = results360(userId, userId, cycleId, today);
  return { state: others?.state ?? "none", managerName: getUser(row.reviewerId)?.name ?? "", rows: cycle.competencies.map((c) => ({ id: c.id, name: c.name, self: own?.competencies[c.id]?.rating ?? null, others: others?.competencies.find((x) => x.id === c.id)?.average ?? null, manager: row.competencies[c.id]?.rating ?? null })) };
}
// performance:manage: the numbers of each cycle that has a 360, never who answered: [{ cycleId, cycleName, lists, approved, people (asked), answers }]
export function status360(viewerId, today = todayLocal()) {
  if (!mayManagePerformance(viewerId)) return [];
  const b = box();
  return Object.keys(b.cycles).map((cycleId) => {
    const c = getCycle(cycleId), lists = b.lists.filter((l) => l.cycleId === cycleId), ids = new Set(lists.map((l) => l.id));
    return c ? { cycleId, cycleName: c.name, people: getAllUsers().filter((u) => isIncluded(c, u, today)).length, lists: lists.length, approved: lists.filter((l) => l.status === "approved").length, asked: lists.filter((l) => l.status === "approved").reduce((n, l) => n + l.people.filter((p) => p.as !== "manager").length, 0), answers: b.answers.filter((a) => ids.has(a.listId)).length } : null;
  }).filter(Boolean);
}