// data/manager-reviews.js (PM2, 2026-12-14): the manager's review of a person in a cycle (docs/performance-2.md).
//   "officeos:perf-manager-reviews"  { version: 1, next, list: [{ id "MR-n", cycleId, userId, reviewerId, managerId (their manager when the phase began | null),
//        competencies: { "<id>": { rating, comment } }, goals: { "<PG id>": { rating, comment } }, overall, strengths, development,
//        readyFor none | promotion | role-change | pip, status draft | submitted, savedAt, submittedOn, submittedAt, history: [{ at, by, what }] }],
//        reviewers: { "<PC id>:<user id>": { id, by, at } } }   (reviewers: only the ones HR set)
// WHO REVIEWS: the person's manager on the day the manager review began (the job history says who that was, so a later change of manager doesn't move it),
// unless HR sets someone. Nobody manages them: HR sets someone or takes it. Nobody reviews themselves. Written only in the manager review phase.
// draft (its author alone, not even HR) -> submitted (locked). Who reads a submitted one: its author; performance:manage from calibration on, never their
// own; their manager of that time once the results are out. THE PERSON never reads it here: data/review-results.js gives them their result after release.
// A submitted self-review is read by performance:manage only through openSelfReview(), which writes an audit row every time.
//   reads  reviewerOf(cycle, userId, today)  reviewSheet(viewerId, userId, cycleId, today)  readManagerReview(viewerId, userId, cycleId, today)
//          reviewsToWrite(viewerId, today)  reviewersFor(viewerId, cycleId, today)  completionOf(cycleId, userIds, today)  submittedReviews(cycleId)
//          ratingSteps(cycle)  bucketOf(cycle, rating)  ratingWords(cycle, rating)
//   writes saveManagerReview  submitManagerReview  assignReviewer  openSelfReview
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { employmentOn } from "./employment-history.js";
import { managerOf } from "./reporting.js";
import { todayLocal, isPeopleManager } from "./approvers.js";
import { getCycle, openCycles, isIncluded, participantsOf, phaseOn, mayManagePerformance, scaleLabel, SAVE_FAILED } from "./perf-cycles.js";
import { goalsOf } from "./perf-goals.js";
import { submittedAnswers } from "./self-reviews.js";
import { stageOf, managesFor, READ_ONLY } from "./perf-stages.js";
import { logEvent } from "./audit-trail.js";

const KEY = "perf-manager-reviews";
export const READY_FOR = { none: "No change", promotion: "Promotion", "role-change": "Role change", pip: "Improvement plan to discuss" };
export const REVIEW_TEXT_MAX = 2000, REVIEW_COMMENT_MAX = 1000;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
function box() {
  const b = load(KEY);
  return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) && b.reviewers && typeof b.reviewers === "object" ? b : { version: 1, next: 1, list: [], reviewers: {} };
}
const sent = (b, userId, cycleId) => b.list.find((r) => r.userId === userId && r.cycleId === cycleId && r.status === "submitted") ?? null;
const mine = (b, viewerId, userId, cycleId) => b.list.find((r) => r.userId === userId && r.cycleId === cycleId && r.reviewerId === viewerId) ?? null;

// ---------- the scale ----------
// Every rating a review may give overall: 1, 2, 3, 4, 5, or the steps between when the cycle has a finer step (cycle.step).
export function ratingSteps(cycle) {
  const values = cycle.scale.map((s) => s.value), low = Math.min(...values), high = Math.max(...values), step = cycle.step > 0 && cycle.step < 1 ? cycle.step : 1, out = [];
  for (let i = 0; low + i * step <= high + 1e-9; i += 1) out.push(Math.round((low + i * step) * 100) / 100);
  return out;
}
// the scale's whole step a rating belongs to (3.5 counts with 4), for the words and the distribution
export const bucketOf = (cycle, rating) => Math.min(Math.max(...cycle.scale.map((s) => s.value)), Math.floor(rating + 0.5));
export const ratingWords = (cycle, rating) => (rating == null ? "Not rated" : `${rating}, ${scaleLabel(cycle, bucketOf(cycle, rating))}`);

// ---------- who reviews ----------
// the manager on the phase's first day (today's while it is still ahead); null when nobody managed them, or that manager has left
export function managerAtStart(cycle, userId, today = todayLocal()) {
  const from = cycle.phases.manager.from, id = employmentOn(userId, today < from ? today : from)?.reportingManager || null;
  return id && id !== userId && active(id) ? id : null;
}
export function reviewerOf(cycle, userId, today = todayLocal()) {
  const set = box().reviewers[`${cycle.id}:${userId}`]?.id;
  return set && set !== userId && active(set) ? set : managerAtStart(cycle, userId, today);
}
function mayWrite(viewerId, userId, cycle, today) {
  return Boolean(active(viewerId)) && viewerId !== userId && cycle?.status === "open" && phaseOn(cycle, today) === "manager" && !stageOf(cycle, today).locked && isIncluded(cycle, getUser(userId), today)
    && reviewerOf(cycle, userId, today) === viewerId && !sent(box(), userId, cycle.id);
}

// ---------- reads ----------
// the goals a review covers: the person's approved and completed ones, with what a reviewer needs to judge them
const goalsIn = (userId, cycleId, today) => goalsOf(userId, userId, cycleId, today).filter((g) => ["approved", "completed"].includes(g.status)).map((g) => ({ id: g.id, title: g.title, weight: g.weight, percent: g.percent, health: g.health }));
// What a reviewer works from: { cycle, user, goals, review | null (their own), canWrite, self: null | { status, answers | null, door } }
//   door: it is submitted, and this reviewer opens it with openSelfReview (an HR reviewer who isn't their manager)
export function reviewSheet(viewerId, userId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId), user = getUser(userId);
  if (!active(viewerId) || !cycle || cycle.status === "draft" || !user || viewerId === userId || today < cycle.phases.manager.from) return null;
  const row = mine(box(), viewerId, userId, cycleId), reviewer = reviewerOf(cycle, userId, today) === viewerId;
  if (!reviewer && row?.status !== "submitted") return null;
  const answers = submittedAnswers(userId, cycleId), door = mayManagePerformance(viewerId) && managerOf(userId) !== viewerId && managerAtStart(cycle, userId, today) !== viewerId;
  return { cycle, user: { id: user.id, name: user.name, designation: user.designation }, goals: goalsIn(userId, cycleId, today), review: row ? copy(row) : null, canWrite: mayWrite(viewerId, userId, cycle, today),
    self: answers ? { status: "submitted", answers: door ? null : answers, door } : { status: "none", answers: null, door: false } };
}
export function readManagerReview(viewerId, userId, cycleId, today = todayLocal()) {
  if (!active(viewerId) || viewerId === userId) return null;
  const b = box(), own = mine(b, viewerId, userId, cycleId), row = sent(b, userId, cycleId);
  if (own) return copy(own);
  if (!row) return null;
  const stage = stageOf(getCycle(cycleId), today);
  return (managesFor(viewerId, userId) && stage.reached) || (row.managerId === viewerId && stage.released) ? copy(row) : null;
}
// The reviews this person writes or wrote in the open cycles, from the day the phase begins: [{ userId, name, cycleId, cycleName, status, canWrite, until }]
export function reviewsToWrite(viewerId, today = todayLocal()) {
  if (!active(viewerId)) return [];
  const b = box(), cycles = openCycles().filter((c) => c.phases.manager.from <= today);
  return cycles.flatMap((c) => participantsOf(c, today).filter((u) => u.id !== viewerId && reviewerOf(c, u.id, today) === viewerId).map((u) => {
    const row = mine(b, viewerId, u.id, c.id), done = sent(b, u.id, c.id);
    return { userId: u.id, name: u.name, designation: u.designation, cycleId: c.id, cycleName: c.name, status: done ? "submitted" : row ? "draft" : "none", canWrite: mayWrite(viewerId, u.id, c, today), until: c.phases.manager.to };
  }));
}
export const reviewsDue = (viewerId, today = todayLocal()) => reviewsToWrite(viewerId, today).filter((r) => r.canWrite).length;
// performance:manage: who reviews whom, to set it. It says nothing about what is written or sent. [{ userId, name, department, reviewerId | null, set }]
export function reviewersFor(viewerId, cycleId, today = todayLocal()) {
  const c = getCycle(cycleId), b = box();
  if (!mayManagePerformance(viewerId) || !c || c.status === "draft") return null;
  return participantsOf(c, today).filter((u) => u.id !== viewerId).map((u) => ({ userId: u.id, name: u.name, department: u.department, reviewerId: reviewerOf(c, u.id, today), set: Boolean(b.reviewers[`${c.id}:${u.id}`]) }));
}
export const reviewerChoices = (userId) => getAllUsers().filter((u) => u.id !== userId && u.status !== "inactive" && (mayManagePerformance(u.id) || isPeopleManager(u.id))).sort((a, b) => a.name.localeCompare(b.name)).map((u) => [u.id, u.name]);
// Counts only: { people, submitted } of these people (an array of ids, or null for everyone in the cycle)
export function completionOf(cycleId, userIds = null, today = todayLocal()) {
  const c = getCycle(cycleId), b = box();
  if (!c || c.status === "draft") return { people: 0, submitted: 0 };
  const list = participantsOf(c, today).filter((u) => !userIds || userIds.includes(u.id));
  return { people: list.length, submitted: list.filter((u) => sent(b, u.id, cycleId)).length };
}
// for data/calibration.js, review-results.js, peer-360.js and pay-recommendations.js, which decide who reads what
export const submittedReviews = (cycleId) => copy(box().list.filter((r) => r.cycleId === cycleId && r.status === "submitted"));
export const submittedReview = (cycleId, userId) => { const r = sent(box(), userId, cycleId); return r ? copy(r) : null; };
// was this person the reviewer, or the manager of that time?
export const wasManager = (viewerId, row) => Boolean(row) && viewerId !== row.userId && Boolean(active(viewerId)) && (row.reviewerId === viewerId || row.managerId === viewerId);

// ---------- writes ----------
function clean(cycle, goals, a = {}, complete = false) {
  const values = cycle.scale.map((s) => s.value), out = { competencies: {}, goals: {} };
  for (const [group, ids] of [["competencies", cycle.competencies.map((c) => [c.id, c.name])], ["goals", goals.map((g) => [g.id, g.title])]]) {
    for (const [id, name] of ids) {
      const x = a[group]?.[id] ?? {}, rating = x.rating === "" || x.rating == null ? null : Number(x.rating), comment = String(x.comment ?? "").trim();
      if (rating === null ? complete : !values.includes(rating)) return fail(`${name}: choose a rating.`, `${group}-${id}`);
      if (comment.length > REVIEW_COMMENT_MAX || /[<>]/.test(comment)) return fail(`${name}: keep the comment to ${REVIEW_COMMENT_MAX} characters, no < or >.`, `${group}-${id}`);
      if (rating !== null || comment) out[group][id] = { rating, comment };
    }
  }
  const overall = a.overall === "" || a.overall == null ? null : Number(a.overall);
  if (overall === null ? complete : !ratingSteps(cycle).includes(overall)) return fail("Choose the overall rating.", "overall");
  out.overall = overall;
  for (const [k, words] of [["strengths", "Strengths"], ["development", "Development areas"]]) {
    const t = String(a[k] ?? "").trim();
    if (t.length > REVIEW_TEXT_MAX || /[<>]/.test(t)) return fail(`${words}: keep it to ${REVIEW_TEXT_MAX} characters, no < or >.`, k);
    if (complete && t.length < 3) return fail(`${words}: write a few words.`, k);
    out[k] = t;
  }
  out.readyFor = Object.hasOwn(READY_FOR, a.readyFor ?? "none") ? a.readyFor ?? "none" : null;
  return out.readyFor ? { values: out } : fail("Choose what they are ready for.", "readyFor");
}
function write(actorId, userId, cycleId, answers, submit, today) {
  const cycle = getCycle(cycleId);
  if (cycle?.status === "closed") return fail(READ_ONLY);
  if (!mayWrite(actorId, userId, cycle, today)) return fail("You can't write this review now.");
  const c = clean(cycle, goalsIn(userId, cycleId, today), answers, submit);
  if (c.error) return c;
  const b = box(), at = iso();
  let row = mine(b, actorId, userId, cycleId);
  if (!row) {
    row = { id: `MR-${b.next}`, cycleId, userId, reviewerId: actorId, managerId: null, competencies: {}, goals: {}, overall: null, strengths: "", development: "", readyFor: "none", status: "draft", savedAt: null, submittedOn: null, submittedAt: null, history: [] };
    b.list.push(row);
    b.next += 1;
  }
  Object.assign(row, c.values, { managerId: managerAtStart(cycle, userId, today), savedAt: at });
  if (submit) { Object.assign(row, { status: "submitted", submittedOn: today, submittedAt: at }); row.history.push({ at, by: actorId, what: "submitted" }); }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  if (submit) logEvent({ actorId, userId: null, kind: "perf-review-submitted", detail: `${row.id}: submitted` });   // a draft leaves no row: even that one exists is its author's
  return { ok: true, id: row.id };
}
export const saveManagerReview = (actorId, userId, cycleId, answers, today = todayLocal()) => write(actorId, userId, cycleId, answers, false, today);
export const submitManagerReview = (actorId, userId, cycleId, answers, today = todayLocal()) => write(actorId, userId, cycleId, answers, true, today);

// HR sets who reviews someone (or takes it: toId is their own id), until the review is sent or the phase is over. Never for themselves.
export function assignReviewer(actorId, cycleId, userId, toId, today = todayLocal()) {
  const cycle = getCycle(cycleId), to = active(toId);
  if (!managesFor(actorId, userId) || !cycle || cycle.status !== "open" || !isIncluded(cycle, getUser(userId), today)) return fail("You can't set who reviews them.");
  if (today > cycle.phases.manager.to) return fail("The manager review is over.");
  if (!to || toId === userId || !reviewerChoices(userId).some(([id]) => id === toId)) return fail("Choose a people manager or someone in HR, not the person.", "reviewer");
  const b = box();
  if (sent(b, userId, cycleId)) return fail("Their review has been sent.");
  b.reviewers[`${cycleId}:${userId}`] = { id: toId, by: actorId, at: iso() };
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-reviewer-set", detail: `${cycleId}: ${userId} reviewed by ${toId}` });
  return { ok: true };
}
// performance:manage reads a submitted self-review: from calibration on, or while they are its reviewer. Every opening is written down (ids only).
export function openSelfReview(actorId, userId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId), answers = cycle ? submittedAnswers(userId, cycleId) : null;
  if (!managesFor(actorId, userId) || !answers || !(stageOf(cycle, today).reached || (cycle.phases.manager.from <= today && reviewerOf(cycle, userId, today) === actorId))) return fail("HR reads a self-review at calibration, once it is submitted.");
  logEvent({ actorId, userId, kind: "perf-self-review-opened", detail: `${answers.id}: opened by ${actorId}` });
  return { ok: true, answers };
}