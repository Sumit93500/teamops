// data/review-results.js (PM2, 2026-12-14): the results of a cycle once they are out, and the appeals (docs/performance-2.md). Store: "officeos:perf-releases"
// (data/perf-stages.js). Nothing here is readable before the release (the calibration locked, and the day come or HR released early).
// The person reads: the final rating, the ratings and comments on the competencies and goals, strengths and development areas. They never read that a rating
// was changed in calibration, the one their manager gave, what they are "ready for", a recommendation, or anybody else's. Everything they get is picked
// field by field in resultOf(), so a new field on a review stays inside until it is added there.
// They acknowledge it and may disagree once a cycle, in their own words: an appeal to HR (resolver kind "appeal", straight to HR, 5 working days). HR keeps
// the rating or changes it, with a reason the person reads. Nobody decides their own, nor one on a review they wrote while another holder can.
// Who reads an appeal: the person, performance:manage, and the reviewer / the manager of that time.
//   reads  myResult(userId, cycleId, today)  readResult(viewerId, userId, cycleId, today)  pastReviews(viewerId, userId, today)  reviewsGiven(viewerId, today)  resultsNews(userId, today)
//          getAppeal(viewerId, id, today)  appealsWaitingFor(viewerId, today)  appealsIn(viewerId, cycleId, today)  appealRoute(a, today)  appealCounts(viewerId)
//   writes acknowledgeResult  disagree  decideAppeal  seeAnswer
import { localDayOf } from "./day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { getUser } from "./store.js";
import { hrRoute, todayLocal } from "./approvers.js";
import { getCycle, cyclesOf, mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { stageOf, appealOf, ackOf, releasedDay, releaseBox, saveReleases, releaseRow, personRow, managesFor, anotherHolder, READ_ONLY } from "./perf-stages.js";
import { submittedReview, submittedReviews, wasManager, ratingSteps } from "./manager-reviews.js";
import { finalRating } from "./calibration.js";
import { goalTitles } from "./perf-goals.js";
import { logEvent } from "./audit-trail.js";

export const APPEAL_STATUS = { waiting: "Waiting for HR", kept: "Rating kept", changed: "Rating changed" };
export const APPEAL_MAX = 2000, ANSWER_MAX = 1000;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const iso = () => new Date().toISOString();
const isOut = (cycleId, today) => stageOf(getCycle(cycleId), today).released;

// ---------- reads ----------
// an appeal without who decided it being HR's business only: the person and the manager read the outcome and the reason
const appealView = (a) => (a ? { id: a.id, on: a.on, note: a.note, status: a.status, reason: a.reason, decidedOn: a.decidedAt ? localDayOf(a.decidedAt) : null, seen: Boolean(a.seenAt) } : null);
function resultOf(userId, cycleId, today) {
  const cycle = getCycle(cycleId), row = submittedReview(cycleId, userId);
  if (!cycle || !row || !isOut(cycleId, today)) return null;
  const titles = goalTitles(userId, cycleId), pick = (x) => ({ rating: x?.rating ?? null, comment: x?.comment ?? "" });
  return { cycleId, cycleName: cycle.name, cycleStatus: cycle.status, scale: cycle.scale, userId, reviewerName: getUser(row.reviewerId)?.name ?? "", releasedOn: releasedDay(cycleId), rating: finalRating(cycleId, userId),
    competencies: cycle.competencies.map((c) => ({ id: c.id, name: c.name, ...pick(row.competencies[c.id]) })), goals: Object.entries(row.goals).map(([id, x]) => ({ id, title: titles[id] ?? id, ...pick(x) })),
    strengths: row.strengths, development: row.development, ackAt: ackOf(cycleId, userId), appeal: appealView(appealOf(cycleId, userId)) };
}
// The person's own: their result plus what they can do, or null (nothing is out, and nothing says why)
export function myResult(userId, cycleId, today = todayLocal()) {
  const r = getUser(userId)?.status === "inactive" ? null : resultOf(userId, cycleId, today);
  return r ? { ...r, canAck: r.cycleStatus === "open" && !r.ackAt, canDisagree: r.cycleStatus === "open" && !r.appeal } : null;
}
// the person, the reviewer or manager of that time, performance:manage (never through this for themselves as HR: it is their own result then)
export function readResult(viewerId, userId, cycleId, today = todayLocal()) {
  if (viewerId === userId) return myResult(userId, cycleId, today);
  return managesFor(viewerId, userId) || wasManager(viewerId, submittedReview(cycleId, userId)) ? resultOf(userId, cycleId, today) : null;
}
// The person's released reviews, newest first, as this viewer may open them: [{ cycleId, cycleName, rating, scale, releasedOn }]
export function pastReviews(viewerId, userId, today = todayLocal()) {
  const b = releaseBox();
  return Object.keys(b.cycles).map((id) => readResult(viewerId, userId, id, today)).filter(Boolean)
    .map((r) => ({ cycleId: r.cycleId, cycleName: r.cycleName, rating: r.rating, scale: r.scale, releasedOn: r.releasedOn })).sort((a, b2) => b2.releasedOn.localeCompare(a.releasedOn) || b2.cycleId.localeCompare(a.cycleId, "en", { numeric: true }));
}
// The released reviews of other people this viewer reviewed or led then, whoever leads them now, newest first: [{ userId, name, cycleId, cycleName, rating, releasedOn }]
export function reviewsGiven(viewerId, today = todayLocal()) {
  return Object.keys(releaseBox().cycles).filter((id) => isOut(id, today)).flatMap((id) => submittedReviews(id).filter((row) => wasManager(viewerId, row)).map((row) => resultOf(row.userId, id, today))).filter(Boolean)
    .map((r) => ({ userId: r.userId, name: getUser(r.userId)?.name ?? r.userId, cycleId: r.cycleId, cycleName: r.cycleName, rating: r.rating, releasedOn: r.releasedOn }))
    .sort((a, b) => b.releasedOn.localeCompare(a.releasedOn) || a.name.localeCompare(b.name));
}
// For the bell, numbers only: { ready: results out and not acknowledged, answers: appeals answered and not seen }
export function resultsNews(userId, today = todayLocal()) {
  const out = cyclesOf(userId, today).filter((c) => c.status === "open").map((c) => myResult(userId, c.id, today)).filter(Boolean);
  return { ready: out.filter((r) => r.canAck).length, answers: out.filter((r) => r.appeal && r.appeal.status !== "waiting" && !r.appeal.seen).length };
}

// ---------- appeals ----------
const allAppeals = () => Object.entries(releaseBox().cycles).flatMap(([cycleId, row]) => Object.entries(row.people).filter(([, p]) => p.appeal).map(([userId, p]) => ({ ...p.appeal, cycleId, userId })));
export const appealRoute = (a, today = todayLocal()) => hrRoute({ kind: "appeal", sentOn: a.on }, today);
function mayDecide(viewerId, a) {
  if (a.status !== "waiting" || getCycle(a.cycleId)?.status !== "open" || !managesFor(viewerId, a.userId)) return false;
  return submittedReview(a.cycleId, a.userId)?.reviewerId !== viewerId || !anotherHolder(viewerId, a.userId);   // not on a review they wrote, while another holder can
}
const full = (viewerId, a, today) => ({ id: a.id, userId: a.userId, cycleId: a.cycleId, cycleName: getCycle(a.cycleId)?.name ?? "", on: a.on, requestedAt: a.at, note: a.note, status: a.status, reason: a.reason, rating: finalRating(a.cycleId, a.userId),
  late: a.status === "waiting" && appealRoute(a, today).late, canDecide: mayDecide(viewerId, a) });
export function getAppeal(viewerId, id, today = todayLocal()) {
  const a = allAppeals().find((x) => x.id === id);
  return a && (a.userId === viewerId || managesFor(viewerId, a.userId) || wasManager(viewerId, submittedReview(a.cycleId, a.userId))) ? full(viewerId, a, today) : null;
}
export const appealsWaitingFor = (viewerId, today = todayLocal()) => (mayManagePerformance(viewerId) ? allAppeals().filter((a) => mayDecide(viewerId, a)).sort((a, b) => a.at.localeCompare(b.at)).map((a) => full(viewerId, a, today)) : []);
// performance:manage: the appeals of one cycle, the waiting ones first; somebody's own is never in their list as HR
export const appealsIn = (viewerId, cycleId, today = todayLocal()) => allAppeals().filter((a) => a.cycleId === cycleId && managesFor(viewerId, a.userId)).map((a) => full(viewerId, a, today))
  .sort((a, b) => (b.status === "waiting") - (a.status === "waiting") || a.requestedAt.localeCompare(b.requestedAt));
// The report's numbers: one row a cycle, no name and no word. [{ cycleId, cycleName, total, waiting, late, kept, changed }]
export function appealCounts(viewerId, today = todayLocal()) {
  if (!mayManagePerformance(viewerId)) return [];
  const m = new Map();
  for (const a of allAppeals()) {
    const row = m.get(a.cycleId) ?? { cycleId: a.cycleId, cycleName: getCycle(a.cycleId)?.name ?? a.cycleId, total: 0, waiting: 0, late: 0, kept: 0, changed: 0 };
    row.total += 1; row[a.status] += 1; if (a.status === "waiting" && appealRoute(a, today).late) row.late += 1; m.set(a.cycleId, row);
  }
  return [...m.values()];
}

// ---------- writes ----------
function open(userId, cycleId, today) {
  const cycle = getCycle(cycleId);
  if (cycle?.status === "closed") return fail(READ_ONLY);
  if (!myResult(userId, cycleId, today)) return fail("There is no result to answer yet.");
  const b = releaseBox(), row = releaseRow(b, cycleId);
  return { b, person: personRow(row, userId) };
}
export function acknowledgeResult(userId, cycleId, today = todayLocal()) {
  const o = open(userId, cycleId, today);
  if (o.error) return o;
  if (o.person.ackAt) return { ok: true, changed: false };
  o.person.ackAt = iso();
  if (!saveReleases(o.b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId: null, kind: "perf-result-acknowledged", detail: `${cycleId}: acknowledged` });
  return { ok: true, changed: true };
}
// One a cycle, plain text. It goes to HR.
export function disagree(userId, cycleId, text, today = todayLocal()) {
  const o = open(userId, cycleId, today), note = String(text ?? "").trim();
  if (o.error) return o;
  if (o.person.appeal) return fail("You have already disagreed once in this cycle.");
  if (note.length < 10 || note.length > APPEAL_MAX || /[<>]/.test(note)) return fail(`Say what you disagree with (10 to ${APPEAL_MAX} characters, no < or >).`, "note");
  o.person.appeal = { id: `AP-${o.b.next}`, on: today, at: iso(), note, status: "waiting", rating: null, reason: "", decidedBy: null, decidedAt: null, seenAt: null };
  o.b.next += 1;
  if (!saveReleases(o.b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId: null, kind: "perf-appeal-sent", detail: `${o.person.appeal.id}: waiting` });
  return { ok: true, id: o.person.appeal.id };
}
// decision "keep" | "change" (with a rating other than the one now); a reason either way: the person reads it
export function decideAppeal(actorId, id, f = {}, today = todayLocal()) {
  const a = allAppeals().find((x) => x.id === id), why = String(f.reason ?? "").trim();
  if (!a || !mayDecide(actorId, a)) return fail("You can't decide this appeal.");
  if (!["keep", "change"].includes(f.decision)) return fail("Keep the rating or change it.", "decision");
  const cycle = getCycle(a.cycleId), rating = f.rating === "" || f.rating == null ? NaN : Number(f.rating);
  if (f.decision === "change" && (!ratingSteps(cycle).includes(rating) || rating === finalRating(a.cycleId, a.userId))) return fail("Choose another rating than the one now.", "rating");
  if (why.length < 3 || why.length > ANSWER_MAX || /[<>]/.test(why)) return fail(`Say why (3 to ${ANSWER_MAX} characters, no < or >). They read it.`, "reason");
  const b = releaseBox(), row = b.cycles[a.cycleId].people[a.userId].appeal;
  Object.assign(row, { status: f.decision === "keep" ? "kept" : "changed", rating: f.decision === "change" ? rating : null, reason: why, decidedBy: actorId, decidedAt: iso() });
  if (!saveReleases(b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-appeal-decided", detail: `${id}: ${row.status}` });
  return { ok: true };
}
// the person has read HR's answer (the bell stops counting it)
export function seeAnswer(userId, cycleId) {
  const b = releaseBox(), a = b.cycles[cycleId]?.people[userId]?.appeal;
  if (!a || a.status === "waiting" || a.seenAt || getUser(userId)?.status === "inactive") return false;
  a.seenAt = iso();
  return saveReleases(b);
}