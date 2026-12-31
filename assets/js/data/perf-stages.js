// data/perf-stages.js (PM2, 2026-12-14): where a review cycle stands after the manager reviews: calibration and the release (docs/performance-2.md).
// The cycle's own record (data/perf-cycles.js) is not touched: both live in stores of their own, keyed by the cycle.
//   "officeos:perf-calibration"  { version: 1, cycles: { "<PC id>": { from, to, lockedAt, lockedBy, adjustments: [{ id "AD-n", userId, from, to, reason, by, at }],
//                                  history: [{ at, by, what, note }] } } }
//   "officeos:perf-releases"     { version: 1, next, cycles: { "<PC id>": { releaseOn, releasedAt, releasedBy, history: [{ at, by, what }],
//                                  people: { "<user id>": { ackAt, appeal: null | { id "AP-n", on, at, note, status waiting | kept | changed, rating, reason,
//                                  decidedBy, decidedAt, seenAt } } } } } }
// not set -> dates set -> reached (its first day has come AND the manager phase is over) -> locked -> released (the day came, or HR released early).
// "Reached" and "released" are worked out when read. Nothing is released while the calibration isn't locked, and nothing is unlocked once released.
// Only performance:manage (HR, the Admin) writes here; a closed cycle is read only.
//   reads  stageOf(cycle, today)  adjustmentsOf(cycleId, userId)  appealOf(cycleId, userId)  ackOf(cycleId, userId)  releasedDay(cycleId)  anotherHolder(ids)
//   writes setCalibrationDates  setReleaseDay  releaseNow          (the lock and the ratings: data/calibration.js; the appeals: data/review-results.js)
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { isValidDate } from "./holidays.js";
import { todayLocal, localDay } from "./approvers.js";
import { getCycle, mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { logEvent } from "./audit-trail.js";

const CKEY = "perf-calibration", RKEY = "perf-releases";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const isMap = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
export const READ_ONLY = "This cycle is closed: it can only be read.";

// the two boxes, for this module and its two siblings (data/calibration.js, data/review-results.js)
export const calibrationBox = () => { const b = load(CKEY); return b && b.version === 1 && isMap(b.cycles) ? b : { version: 1, cycles: {} }; };
export const releaseBox = () => { const b = load(RKEY); return b && b.version === 1 && isMap(b.cycles) && Number.isInteger(b.next) ? b : { version: 1, next: 1, cycles: {} }; };
export const saveCalibration = (b) => save(CKEY, b);
export const saveReleases = (b) => save(RKEY, b);
export const releaseRow = (b, cycleId) => (b.cycles[cycleId] ??= { releaseOn: null, releasedAt: null, releasedBy: null, history: [], people: {} });
export const personRow = (row, userId) => (row.people[userId] ??= { ackAt: null, appeal: null });

// ---------- reads ----------
// { from, to, reached, locked, lockedAt, open (HR may change ratings now), releaseOn, released }
export function stageOf(cycle, today = todayLocal()) {
  const c = cycle ? calibrationBox().cycles[cycle.id] : null, r = cycle ? releaseBox().cycles[cycle.id] : null, live = Boolean(cycle) && cycle.status !== "draft";
  const locked = live && Boolean(c?.lockedAt), reached = live && Boolean(c?.from) && (locked || (today >= c.from && today > cycle.phases.manager.to));
  return { from: c?.from ?? null, to: c?.to ?? null, reached, locked, lockedAt: c?.lockedAt ?? null, open: reached && !locked && cycle.status === "open",
    releaseOn: r?.releaseOn ?? null, released: locked && (Boolean(r?.releasedAt) || Boolean(r?.releaseOn && r.releaseOn <= today)) };
}
export const releasedDay = (cycleId) => { const r = releaseBox().cycles[cycleId]; return r ? (r.releasedAt ? localDay(r.releasedAt) : r.releaseOn) : null; };
export const adjustmentsOf = (cycleId, userId) => copy((calibrationBox().cycles[cycleId]?.adjustments ?? []).filter((a) => a.userId === userId));
export const appealOf = (cycleId, userId) => { const a = releaseBox().cycles[cycleId]?.people[userId]?.appeal; return a ? copy(a) : null; };
export const ackOf = (cycleId, userId) => releaseBox().cycles[cycleId]?.people[userId]?.ackAt ?? null;
// is there another active performance:manage holder than these people? (nobody settles a case they are part of while someone else can)
export const anotherHolder = (...ids) => getAllUsers().some((u) => u.status !== "inactive" && !ids.includes(u.id) && mayManagePerformance(u.id));
// performance:manage over somebody else: HR is never HR about themselves
export const managesFor = (viewerId, userId) => viewerId !== userId && Boolean(getUser(userId)) && mayManagePerformance(viewerId);

// ---------- writes ----------
export function setCalibrationDates(actorId, cycleId, f = {}) {
  const cycle = getCycle(cycleId);
  if (!mayManagePerformance(actorId) || !cycle || cycle.status === "draft") return fail("You can't set the calibration dates.");
  if (cycle.status === "closed") return fail(READ_ONLY);
  const b = calibrationBox(), row = b.cycles[cycleId] ?? { from: null, to: null, lockedAt: null, lockedBy: null, adjustments: [], history: [] };
  if (row.lockedAt) return fail("The calibration is locked.");
  const from = String(f.from ?? ""), to = String(f.to ?? "");
  if (!isValidDate(from) || from <= cycle.phases.manager.to) return fail("Calibration starts after the manager review ends.", "from");
  if (!isValidDate(to) || to < from) return fail("The last day can't be before the first.", "to");
  Object.assign(row, { from, to });
  row.history.push({ at: iso(), by: actorId, what: "dates", note: `${from} to ${to}` });
  b.cycles[cycleId] = row;
  if (!saveCalibration(b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-calibration-dates", detail: `${cycleId}: ${dayText(from)} to ${dayText(to)}` });
  return { ok: true };
}
// The day the results open by themselves, once the calibration is locked.
export function setReleaseDay(actorId, cycleId, day, today = todayLocal()) {
  const cycle = getCycle(cycleId);
  if (!mayManagePerformance(actorId) || !cycle || cycle.status === "draft") return fail("You can't set the release day.");
  if (cycle.status === "closed") return fail(READ_ONLY);
  if (stageOf(cycle, today).released) return fail("The results are out already.");
  if (!isValidDate(String(day ?? "")) || day < today || day <= cycle.phases.manager.to) return fail("Pick a day from today on, after the manager review ends.", "releaseOn");
  const b = releaseBox(), row = releaseRow(b, cycleId);
  row.releaseOn = day;
  row.history.push({ at: iso(), by: actorId, what: `release day ${day}` });
  if (!saveReleases(b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-release-set", detail: `${cycleId}: ${dayText(day)}` });
  return { ok: true };
}
export function releaseNow(actorId, cycleId, today = todayLocal()) {
  const cycle = getCycle(cycleId), stage = stageOf(cycle, today);
  if (!mayManagePerformance(actorId) || !cycle || cycle.status === "draft") return fail("You can't release the results.");
  if (cycle.status === "closed") return fail(READ_ONLY);
  if (!stage.locked) return fail("Lock the calibration first.");
  if (stage.released) return fail("The results are out already.");
  const b = releaseBox(), row = releaseRow(b, cycleId), at = iso();
  Object.assign(row, { releasedAt: at, releasedBy: actorId });
  row.history.push({ at, by: actorId, what: "released" });
  if (!saveReleases(b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-released", detail: `${cycleId}: released` });
  return { ok: true };
}