// data/calibration.js (PM2, 2026-12-14): calibrating the ratings of a cycle (docs/performance-2.md). Its store and its dates: data/perf-stages.js.
// From calibration on performance:manage (HR, the Admin) reads the submitted manager reviews, with names, and may change an overall rating with a reason,
// until they lock it. The manager's rating is never overwritten: each change is a row of its own, and the last one is the final rating (an appeal decided
// after the release may change it once more). HR never sees or changes their OWN review here: another holder does.
// Who reads a rating: the reviewer (and the manager of that time) the rating they gave, and after the lock the final one with the reason of the last
// change; HR everything; the person only the final one, after the release (data/review-results.js). A manager further up: totals, never a person.
//   reads  finalRating(cycleId, userId)  calibrationBoard(viewerId, cycleId, today)  distributionOf(cycle, ratings)  ratingFor(viewerId, userId, cycleId, today)
//          teamTotals(viewerId, cycleId, today)  ratingCounts(viewerId, cycleId, today)
//   writes adjustRating  lockCalibration  unlockCalibration
import { getUser } from "./store.js";
import { directReportsOf } from "./reporting.js";
import { officeOf } from "./offices-store.js";
import { todayLocal } from "./approvers.js";
import { getCycle, participantsOf, mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { stageOf, adjustmentsOf, appealOf, managesFor, calibrationBox, saveCalibration, READ_ONLY } from "./perf-stages.js";
import { submittedReviews, submittedReview, completionOf, reviewerOf, wasManager, ratingSteps, bucketOf } from "./manager-reviews.js";
import { logEvent } from "./audit-trail.js";

export const REASON_MAX = 500, SMALL_TEAM = 3;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const badReason = (t) => t.length < 3 || t.length > REASON_MAX || /[<>]/.test(t);

// ---------- reads ----------
const calibrated = (row) => adjustmentsOf(row.cycleId, row.userId).at(-1)?.to ?? row.overall;
// For data/review-results.js and the reports: the rating that counts, or null while no review is sent. Who may be shown it is decided by the caller.
export function finalRating(cycleId, userId) {
  const row = submittedReview(cycleId, userId), appeal = appealOf(cycleId, userId);
  return row ? (appeal?.status === "changed" ? appeal.rating : calibrated(row)) : null;
}
export const distributionOf = (cycle, ratings) => cycle.scale.map((s) => ({ value: s.value, label: s.label, count: ratings.filter((r) => bucketOf(cycle, r) === s.value).length }));
// performance:manage, from calibration on: { cycle, stage, rows, missing, own (their own review is in somebody else's hands) } | null
//   rows: [{ userId, name, department, officeId, officeName, managerId, managerName, review, managerRating, rating, changed, changes: [...] }]
export function calibrationBoard(viewerId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId), stage = stageOf(cycle, today);
  if (!mayManagePerformance(viewerId) || !cycle || !stage.reached) return null;
  const all = submittedReviews(cycleId), sentBy = new Set(all.map((r) => r.userId));
  const rows = all.filter((r) => r.userId !== viewerId && getUser(r.userId)).map((r) => {
    const u = getUser(r.userId), changes = adjustmentsOf(cycleId, r.userId), office = officeOf(r.userId);
    return { userId: r.userId, name: u.name, designation: u.designation, department: u.department, officeId: office?.id ?? "", officeName: office?.name ?? u.location ?? "", managerId: r.reviewerId, managerName: getUser(r.reviewerId)?.name ?? r.reviewerId,
      review: r, managerRating: r.overall, rating: finalRating(cycleId, r.userId), changed: changes.length > 0, changes };
  }).sort((a, b) => a.name.localeCompare(b.name) || a.userId.localeCompare(b.userId));
  const missing = participantsOf(cycle, today).filter((u) => u.id !== viewerId && !sentBy.has(u.id)).map((u) => ({ userId: u.id, name: u.name, reviewerName: getUser(reviewerOf(cycle, u.id, today))?.name ?? null }));
  return { cycle, stage, rows, missing, own: participantsOf(cycle, today).some((u) => u.id === viewerId) };
}
// What a reviewer (or the manager of that time) may know of one person's rating: { given (only its author before the lock), final, reason, changed } | null
export function ratingFor(viewerId, userId, cycleId, today = todayLocal()) {
  const row = submittedReview(cycleId, userId), stage = stageOf(getCycle(cycleId), today);
  if (!wasManager(viewerId, row) || (row.reviewerId !== viewerId && !stage.locked)) return null;
  const last = stage.locked ? adjustmentsOf(cycleId, userId).at(-1) : null;
  return { given: row.overall, final: stage.locked ? calibrated(row) : null, changed: Boolean(last) && last.to !== row.overall, reason: last ? last.reason : null };
}
// The teams led by this person's direct reports, as totals: never a name of a person in them. ratings: after the lock, and only for a team of SMALL_TEAM
// rated people or more (a smaller one would give a rating away). [{ leadId, leadName, people, submitted, ratings: distribution | null }]
export function teamTotals(viewerId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId);
  if (!cycle || cycle.status === "draft") return [];
  return directReportsOf(viewerId).filter((u) => u.status !== "inactive").map((lead) => {
    const ids = directReportsOf(lead.id).filter((u) => u.status !== "inactive" && u.id !== viewerId).map((u) => u.id), n = completionOf(cycleId, ids, today);
    const rated = stageOf(cycle, today).locked ? ids.map((id) => finalRating(cycleId, id)).filter((r) => r !== null) : [];
    return { leadId: lead.id, leadName: lead.name, ...n, ratings: rated.length >= SMALL_TEAM ? distributionOf(cycle, rated) : null };
  }).filter((t) => t.people > 0);
}
// For the report: the final ratings so far by department, no name in it. performance:manage from calibration on; their own review is left out.
export function ratingCounts(viewerId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId);
  if (!mayManagePerformance(viewerId) || !stageOf(cycle, today).reached) return [];
  return submittedReviews(cycleId).filter((r) => r.userId !== viewerId && getUser(r.userId)).map((r) => ({ department: getUser(r.userId).department, bucket: bucketOf(cycle, finalRating(cycleId, r.userId)) }));
}

// ---------- writes ----------
const boxed = (cycleId) => { const b = calibrationBox(); return { b, row: b.cycles[cycleId] }; };
export function adjustRating(actorId, cycleId, userId, rating, reason, today = todayLocal()) {
  const cycle = getCycle(cycleId), stage = stageOf(cycle, today), row = cycle ? submittedReview(cycleId, userId) : null, to = rating === "" || rating == null ? NaN : Number(rating), why = line(reason);
  if (!managesFor(actorId, userId) || !row) return fail("You can't change this rating.");
  if (cycle.status === "closed") return fail(READ_ONLY);
  if (stage.locked) return fail("The calibration is locked: unlock it first.");
  if (!stage.open) return fail("Ratings change during calibration only.");
  const from = calibrated(row);
  if (!ratingSteps(cycle).includes(to)) return fail("Choose a rating.", "rating");
  if (to === from) return fail("That is the rating now.", "rating");
  if (badReason(why)) return fail(`Say why (3 to ${REASON_MAX} characters, no < or >). Their manager reads it.`, "reason");
  const { b, row: c } = boxed(cycleId);
  const n = Math.max(0, ...c.adjustments.map((a) => Number(a.id.slice(3)))) + 1;
  c.adjustments.push({ id: `AD-${n}`, userId, from, to, reason: why, by: actorId, at: iso() });
  if (!saveCalibration(b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-rating-calibrated", detail: `${cycleId}, ${row.id}: changed` });   // never the numbers
  return { ok: true };
}
export function lockCalibration(actorId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId), stage = stageOf(cycle, today);
  if (!mayManagePerformance(actorId) || !cycle) return fail("You can't lock the calibration.");
  if (cycle.status === "closed") return fail(READ_ONLY);
  if (stage.locked) return fail("It is locked already.");
  if (!stage.open) return fail("Calibration hasn't begun.");
  if (!submittedReviews(cycleId).length) return fail("No manager review has been sent yet.");
  const { b, row } = boxed(cycleId), at = iso();
  Object.assign(row, { lockedAt: at, lockedBy: actorId });
  row.history.push({ at, by: actorId, what: "locked", note: "" });
  if (!saveCalibration(b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-calibration-locked", detail: `${cycleId}: locked` });
  return { ok: true };
}
export function unlockCalibration(actorId, cycleId, reason, today = todayLocal()) {
  const cycle = getCycle(cycleId), stage = stageOf(cycle, today), why = line(reason);
  if (!mayManagePerformance(actorId) || !cycle) return fail("You can't unlock the calibration.");
  if (cycle.status === "closed") return fail(READ_ONLY);
  if (!stage.locked) return fail("It isn't locked.");
  if (stage.released) return fail("The results are out: a rating changes only through an appeal now.");
  if (badReason(why)) return fail(`Say why it is unlocked (3 to ${REASON_MAX} characters, no < or >).`, "reason");
  const { b, row } = boxed(cycleId);
  Object.assign(row, { lockedAt: null, lockedBy: null });
  row.history.push({ at: iso(), by: actorId, what: "unlocked", note: why });
  if (!saveCalibration(b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-calibration-unlocked", detail: `${cycleId}: unlocked` });
  return { ok: true };
}
// the lock's own history (dates, locked, unlocked with its reason), for performance:manage
export const calibrationHistory = (viewerId, cycleId) => (mayManagePerformance(viewerId) ? JSON.parse(JSON.stringify(calibrationBox().cycles[cycleId]?.history ?? [])).reverse() : null);