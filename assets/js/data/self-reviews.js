// data/self-reviews.js (PM1, 2026-12-12): a person's self-review in a cycle (docs/performance-1.md).
//   "officeos:perf-self-reviews"  { version: 1, next, list: [{ id "SR-n", cycleId, userId, competencies: { "<id>": { rating, comment } }, goals: { "<PG id>":
//        { rating, comment } }, overall, grow, status draft | submitted, savedAt, submittedOn, submittedAt, reopen { at, reason } | null, reopened,
//        history: [{ at, by, what }] }] }
// draft (the person alone reads it) -> submitted (locked; the person and their manager read it) -> the person asks, the manager or HR allows -> draft.
// Written only by the person, in an open cycle they are in, during the self-review phase (after that only if it was reopened). performance:manage reads
// the STATUS only here, unless they are the person's manager; from calibration on they open the answers through openSelfReview() (data/manager-reviews.js,
// PM2), which writes an audit row. A closed cycle is read only.
//   reads  mySelfReview(userId, today)  readSelfReview(viewerId, userId, cycleId)  selfReviewStatus(viewerId, userId, cycleId)  reopensWaitingFor(viewerId)
//          reopenAsk(viewerId, userId, cycleId)  selfReviewDue(userId, today)  selfReviewCounts(cycleId)
//   writes saveSelfReview  submitSelfReview  askReopen  answerReopen
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { managerOf } from "./reporting.js";
import { dayNumber } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { getCycle, cycleFor, isIncluded, phaseOn, participantsOf, mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { goalsOf } from "./perf-goals.js";
import { logEvent } from "./audit-trail.js";

const KEY = "perf-self-reviews";
export const REVIEW_STATUS = { none: "Not started", draft: "Draft", submitted: "Submitted" };
export const COMMENT_MAX = 1000, LONG_MAX = 2000, DUE_DAYS = 7;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const find = (b, userId, cycleId) => b.list.find((r) => r.userId === userId && r.cycleId === cycleId) ?? null;
const isBoss = (viewerId, userId) => viewerId !== userId && Boolean(active(viewerId)) && managerOf(userId) === viewerId;
// the goals a self-review covers: the person's approved (and completed) ones in the cycle
const goalsIn = (userId, cycleId, today) => goalsOf(userId, userId, cycleId, today).filter((g) => ["approved", "completed"].includes(g.status));

// May the person write now? Open cycle, included, not submitted, and the phase is on (or it was reopened for them).
function writable(userId, cycle, row, today) {
  const u = active(userId);
  return Boolean(u) && cycle?.status === "open" && isIncluded(cycle, u, today) && row?.status !== "submitted" && (phaseOn(cycle, today) === "self" || Boolean(row?.reopened));
}
// The person's own: { cycle, review | null, goals, canWrite, canAsk } for the cycle they are in (or the one asked for), or null.
export function mySelfReview(userId, today = todayLocal(), cycleId = null) {
  const cycle = cycleId ? getCycle(cycleId) : cycleFor(userId, today);
  if (!active(userId) || !cycle || cycle.status === "draft") return null;
  const row = find(box(), userId, cycle.id);
  return { cycle, review: row ? copy(row) : null, goals: goalsIn(userId, cycle.id, today), canWrite: writable(userId, cycle, row, today), canAsk: cycle.status === "open" && row?.status === "submitted" && !row.reopen };
}
export function readSelfReview(viewerId, userId, cycleId) {
  const row = find(box(), userId, cycleId);
  if (!row || !active(viewerId)) return null;
  if (viewerId === userId) return copy(row);
  return row.status === "submitted" && isBoss(viewerId, userId) ? copy(row) : null;
}
// PM2: the submitted answers, for data/manager-reviews.js and data/peer-360.js, which decide who reads them and when. Never a draft; never called by a screen.
export const submittedAnswers = (userId, cycleId) => { const r = find(box(), userId, cycleId); return r?.status === "submitted" ? copy(r) : null; };
// The manager and performance:manage: where it stands, no content. { status, submittedOn, asked }
export function selfReviewStatus(viewerId, userId, cycleId) {
  if (!(viewerId === userId || isBoss(viewerId, userId) || mayManagePerformance(viewerId))) return null;
  const row = find(box(), userId, cycleId);
  return { status: row?.status ?? "none", submittedOn: row?.status === "submitted" ? row.submittedOn : null, asked: row?.status === "submitted" && Boolean(row.reopen) };
}
const mayAnswer = (viewerId, row) => row.userId !== viewerId && row.status === "submitted" && Boolean(row.reopen) && getCycle(row.cycleId)?.status === "open" && (isBoss(viewerId, row.userId) || mayManagePerformance(viewerId));
// the person's manager finds it waiting; HR only when nobody manages the person (they may allow any of them on the Performance page)
export const reopensWaitingFor = (viewerId) => box().list.filter((r) => mayAnswer(viewerId, r) && (managerOf(r.userId) ? isBoss(viewerId, r.userId) : true))
  .map((r) => ({ id: r.id, userId: r.userId, cycleId: r.cycleId, cycleName: getCycle(r.cycleId).name, reason: r.reopen.reason, requestedAt: r.reopen.at }));
export const reopenAsk = (viewerId, userId, cycleId) => { const r = find(box(), userId, cycleId); return r && mayAnswer(viewerId, r) ? { id: r.id, reason: r.reopen.reason, at: r.reopen.at } : null; };
// the reminder: the phase ends within DUE_DAYS days and it isn't submitted. { cycleId, cycleName, date, days } | null
export function selfReviewDue(userId, today = todayLocal()) {
  const c = cycleFor(userId, today);
  if (!c || phaseOn(c, today) !== "self" || find(box(), userId, c.id)?.status === "submitted") return null;
  const days = dayNumber(c.phases.self.to) - dayNumber(today);
  return days <= DUE_DAYS ? { cycleId: c.id, cycleName: c.name, date: c.phases.self.to, days } : null;
}
// For the completion report: one row a person, the status only.
export function selfReviewCounts(cycleId, today = todayLocal()) {
  const c = getCycle(cycleId), b = box();
  return c && c.status !== "draft" ? participantsOf(c, today).map((u) => ({ userId: u.id, department: u.department, status: find(b, u.id, cycleId)?.status ?? "none" })) : [];
}

// ---------- writes ----------
// answers { competencies: { id: { rating, comment } }, goals: { id: { rating, comment } }, overall, grow }
function clean(cycle, goals, a = {}, complete = false) {
  const values = cycle.scale.map((s) => s.value), out = { competencies: {}, goals: {} };
  for (const [group, ids] of [["competencies", cycle.competencies.map((c) => [c.id, c.name])], ["goals", goals.map((g) => [g.id, g.title])]]) {
    for (const [id, name] of ids) {
      const x = a[group]?.[id] ?? {}, rating = x.rating === "" || x.rating == null ? null : Number(x.rating), comment = String(x.comment ?? "").trim();
      if (rating === null ? complete : !values.includes(rating)) return fail(`${name}: choose a rating.`, `${group}-${id}`);
      if (comment.length > COMMENT_MAX || /[<>]/.test(comment)) return fail(`${name}: keep the comment to ${COMMENT_MAX} characters, no < or >.`, `${group}-${id}`);
      if (rating !== null || comment) out[group][id] = { rating, comment };
    }
  }
  for (const [k, words] of [["overall", "Overall"], ["grow", "What I want to grow in"]]) {
    const t = String(a[k] ?? "").trim();
    if (t.length > LONG_MAX || /[<>]/.test(t)) return fail(`${words}: keep it to ${LONG_MAX} characters, no < or >.`, k);
    if (complete && t.length < 3) return fail(`${words}: write a few words.`, k);
    out[k] = t;
  }
  return { values: out };
}
function write(userId, answers, submit, today) {
  const cycle = cycleFor(userId, today), b = box();
  let row = cycle ? find(b, userId, cycle.id) : null;
  if (!writable(userId, cycle, row, today)) return fail(row?.status === "submitted" ? "It is submitted. Ask for it to be reopened to change it." : "Self-review isn't open now.");
  const c = clean(cycle, goalsIn(userId, cycle.id, today), answers, submit);
  if (c.error) return c;
  const at = iso();
  if (!row) {
    row = { id: `SR-${b.next}`, cycleId: cycle.id, userId, competencies: {}, goals: {}, overall: "", grow: "", status: "draft", savedAt: null, submittedOn: null, submittedAt: null, reopen: null, reopened: false, history: [] };
    b.list.push(row);
    b.next += 1;
  }
  Object.assign(row, c.values, { savedAt: at });
  if (submit) { Object.assign(row, { status: "submitted", submittedOn: today, submittedAt: at, reopened: false }); row.history.push({ at, by: userId, what: "submitted" }); }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: submit ? "self-review-submitted" : "self-review-saved", detail: `${row.id}: ${row.status}` });
  return { ok: true, id: row.id };
}
export const saveSelfReview = (userId, answers, today = todayLocal()) => write(userId, answers, false, today);
export const submitSelfReview = (userId, answers, today = todayLocal()) => write(userId, answers, true, today);
export function askReopen(userId, cycleId, reason) {
  const b = box(), row = find(b, userId, cycleId), text = String(reason ?? "").replace(/\s+/g, " ").trim();
  if (!row || !active(userId) || row.status !== "submitted" || row.reopen || getCycle(cycleId)?.status !== "open") return fail("You can't ask for that now.");
  if (text.length < 3 || text.length > 300 || /[<>]/.test(text)) return fail("Say why (3 to 300 characters, no < or >).", "reason");
  const at = iso();
  row.reopen = { at, reason: text };
  row.history.push({ at, by: userId, what: "reopen-asked" });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "self-review-reopen-asked", detail: `${row.id}: submitted` });
  return { ok: true };
}
export function answerReopen(actorId, id, allow) {
  const b = box(), row = b.list.find((r) => r.id === id);
  if (!row || !mayAnswer(actorId, row)) return fail("You can't reopen this self-review.");
  row.reopen = null;
  if (allow) Object.assign(row, { status: "draft", reopened: true, submittedOn: null, submittedAt: null });
  row.history.push({ at: iso(), by: actorId, what: allow ? "reopened" : "reopen-declined" });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: row.userId, kind: allow ? "self-review-reopened" : "self-review-reopen-declined", detail: `${row.id}: ${row.status}` });
  return { ok: true };
}