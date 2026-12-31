// data/pay-recommendations.js (PM2, 2026-12-14): what a manager recommends after calibration (docs/performance-2.md). A RECORD ONLY: it changes no salary, no
// payroll and no job record, and this file imports none of those stores. PY1: data/pay-increments.js reads approvedIncrements(); PY2: and approvedBonuses().
//   "officeos:perf-recommendations"  { version: 1, next, list: [{ id "RC-n", cycleId, userId, by, kind none | increment | promotion | bonus, percentFrom, percentTo,
//        amount, note, status sent | approved | changed | rejected, final null | { kind, percentFrom, percentTo, amount }, reason, decidedBy, decidedAt, savedAt,
//        history: [{ at, by, what }] }] }
// Written by the reviewer (or the manager of that time) once the calibration is locked, changed by them until HR decides. HR approves it, changes the numbers
// with a reason, or rejects it with a reason. Read by those two and performance:manage. THE PERSON NEVER READS ONE, before or after the release, not even that
// it exists, and somebody in HR not their own. PY1: whoever may propose a salary (salary:edit)
// reads one only after HR approved it, and only the kind, the percents and who it is for (approvedIncrements). The numbers are plain: no currency and no salary is looked up.
//   reads  recommendationFor(viewerId, userId, cycleId, today)  recommendationsIn(viewerId, cycleId)  recommendationsWaiting(viewerId)  settledRecommendations(viewerId, cycleId)
//   writes saveRecommendation  decideRecommendation
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";   // PY1
import { todayLocal } from "./approvers.js";
import { getCycle, mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { stageOf, managesFor, anotherHolder, READ_ONLY } from "./perf-stages.js";
import { submittedReview, wasManager } from "./manager-reviews.js";
import { logEvent } from "./audit-trail.js";

const KEY = "perf-recommendations";
export const RECOMMEND = { none: "No change", increment: "Increment", promotion: "Promotion", bonus: "Bonus" };
export const RECOMMEND_STATUS = { sent: "Waiting for HR", approved: "Approved", changed: "Approved with changes", rejected: "Rejected" };
export const PERCENT_MAX = 100, AMOUNT_MAX = 1e9, RECOMMEND_NOTE_MAX = 1000;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const find = (b, userId, cycleId) => b.list.find((r) => r.userId === userId && r.cycleId === cycleId) ?? null;
const maySee = (viewerId, r) => viewerId !== r.userId && (managesFor(viewerId, r.userId) || wasManager(viewerId, submittedReview(r.cycleId, r.userId)));
const mayDecide = (viewerId, r) => r.status === "sent" && getCycle(r.cycleId)?.status === "open" && managesFor(viewerId, r.userId) && (r.by !== viewerId || !anotherHolder(viewerId, r.userId));

// ---------- reads ----------
// { record | null, canWrite, canDecide } for someone who may know of it; null for everybody else, the person first of all
export function recommendationFor(viewerId, userId, cycleId, today = todayLocal()) {
  const row = submittedReview(cycleId, userId), cycle = getCycle(cycleId), stage = stageOf(cycle, today), r = find(box(), userId, cycleId);
  if (viewerId === userId || !row || !stage.locked || !(managesFor(viewerId, userId) || wasManager(viewerId, row))) return null;
  return { record: r ? copy(r) : null, canWrite: wasManager(viewerId, row) && cycle.status === "open" && (!r || r.status === "sent"), canDecide: Boolean(r) && mayDecide(viewerId, r) };
}
const withName = (r) => ({ ...copy(r), name: getUser(r.userId)?.name ?? r.userId, byName: getUser(r.by)?.name ?? r.by });
export const recommendationsIn = (viewerId, cycleId) => (mayManagePerformance(viewerId) ? box().list.filter((r) => r.cycleId === cycleId && maySee(viewerId, r)).map((r) => ({ ...withName(r), canDecide: mayDecide(viewerId, r) })).sort((a, b) => a.name.localeCompare(b.name)) : null);
export const recommendationsWaiting = (viewerId) => (mayManagePerformance(viewerId) ? box().list.filter((r) => mayDecide(viewerId, r)).length : 0);
// For the Payroll round: what HR settled, in numbers. performance:manage only, and never their own.
export const settledRecommendations = (viewerId, cycleId) => (recommendationsIn(viewerId, cycleId) ?? []).filter((r) => ["approved", "changed"].includes(r.status)).map((r) => ({ userId: r.userId, cycleId, ...(r.final ?? { kind: r.kind, percentFrom: r.percentFrom, percentTo: r.percentTo, amount: r.amount }) }));

// PY2: an approved bonus, for payroll:create, the same way: the person, the percents or the amount and the cycle, never the note or the reason; never their own. null for anyone else
export function approvedBonuses(viewerId) {
  const v = viewerId ? getUser(viewerId) : null;
  if (!v || v.status === "inactive" || !hasPermission(v, "payroll:create")) return null;
  return box().list.filter((r) => ["approved", "changed"].includes(r.status) && r.userId !== viewerId).map((r) => ({ r, n: r.final ?? r })).filter(({ n }) => n.kind === "bonus")
    .map(({ r, n }) => ({ id: r.id, userId: r.userId, cycleId: r.cycleId, cycle: getCycle(r.cycleId)?.name ?? "", kind: n.kind, percentFrom: n.percentFrom, percentTo: n.percentTo, amount: n.amount, decidedAt: r.decidedAt })).reverse();
}
// PY1: what HR approved (as it was, or changed), an increment or a promotion, for salary:edit: no note, no reason, nobody's name who wrote it; never their own. null for anyone else
export function approvedIncrements(viewerId) {
  const v = viewerId ? getUser(viewerId) : null;
  if (!v || v.status === "inactive" || !hasPermission(v, "salary:edit")) return null;
  return box().list.filter((r) => ["approved", "changed"].includes(r.status) && r.userId !== viewerId).map((r) => ({ r, n: r.final ?? r })).filter(({ n }) => ["increment", "promotion"].includes(n.kind))
    .map(({ r, n }) => ({ id: r.id, userId: r.userId, cycleId: r.cycleId, cycle: getCycle(r.cycleId)?.name ?? "", kind: n.kind, percentFrom: n.percentFrom, percentTo: n.percentTo, decidedAt: r.decidedAt })).reverse();
}

// ---------- writes ----------
const number = (v) => (String(v ?? "").trim() === "" ? null : Number(v));
// { kind, percentFrom, percentTo, amount }: a percent range or an amount, not both; nothing with "none"; optional with a promotion
function cleanNumbers(f) {
  if (!Object.hasOwn(RECOMMEND, f.kind ?? "")) return fail("Choose what you recommend.", "kind");
  const from = number(f.percentFrom), to = number(f.percentTo), amount = number(f.amount), any = [from, to, amount].some((x) => x !== null);
  if (f.kind === "none") return any ? fail("No change has no numbers.", "kind") : { values: { kind: "none", percentFrom: null, percentTo: null, amount: null } };
  if (from !== null || to !== null) {
    if (amount !== null) return fail("Give a percent range or an amount, not both.", "amount");
    const a = from ?? to, b = to ?? from;
    if (!(a > 0) || !(b >= a) || b > PERCENT_MAX) return fail(`A percent range goes from more than 0 up to ${PERCENT_MAX}, the lower one first.`, "percentFrom");
    return { values: { kind: f.kind, percentFrom: a, percentTo: b, amount: null } };
  }
  if (amount !== null && (!(amount > 0) || amount > AMOUNT_MAX)) return fail("The amount is a number above 0.", "amount");
  if (amount === null && f.kind !== "promotion") return fail("Give a percent range or an amount.", "percentFrom");
  return { values: { kind: f.kind, percentFrom: null, percentTo: null, amount } };
}
export function saveRecommendation(actorId, userId, cycleId, f = {}, today = todayLocal()) {
  const cycle = getCycle(cycleId), see = recommendationFor(actorId, userId, cycleId, today);
  if (cycle?.status === "closed") return fail(READ_ONLY);
  if (!see?.canWrite) return fail(see?.record ? "HR has settled it." : "The reviewer recommends, once the calibration is locked.");
  const c = cleanNumbers(f), note = String(f.note ?? "").trim();
  if (c.error) return c;
  if (note.length > RECOMMEND_NOTE_MAX || /[<>]/.test(note) || (c.values.kind !== "none" && note.length < 3)) return fail(`Say why (3 to ${RECOMMEND_NOTE_MAX} characters, no < or >).`, "note");
  const b = box(), at = iso();
  let r = find(b, userId, cycleId);
  if (!r) { r = { id: `RC-${b.next}`, cycleId, userId, by: actorId, kind: "none", percentFrom: null, percentTo: null, amount: null, note: "", status: "sent", final: null, reason: "", decidedBy: null, decidedAt: null, savedAt: at, history: [] }; b.list.push(r); b.next += 1; }
  Object.assign(r, c.values, { note, by: actorId, savedAt: at });
  r.history.push({ at, by: actorId, what: "recommended" });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-recommendation-sent", detail: `${r.id}: sent` });
  return { ok: true, id: r.id };
}
// decision "approve" | "change" (other numbers, a reason) | "reject" (a reason)
export function decideRecommendation(actorId, id, f = {}) {
  const b = box(), r = b.list.find((x) => x.id === id), why = String(f.reason ?? "").trim();
  if (!r || !mayDecide(actorId, r)) return fail("You can't decide this recommendation.");
  if (!["approve", "change", "reject"].includes(f.decision)) return fail("Approve it, change it or reject it.", "decision");
  let final = null;
  if (f.decision === "change") {
    const c = cleanNumbers(f);
    if (c.error) return c;
    if (["kind", "percentFrom", "percentTo", "amount"].every((k) => c.values[k] === r[k])) return fail("That is what they recommended: approve it.", "kind");
    final = c.values;
  }
  if ((f.decision !== "approve" && why.length < 3) || why.length > RECOMMEND_NOTE_MAX || /[<>]/.test(why)) return fail("Say why (3 characters or more, no < or >). Their manager reads it.", "reason");
  Object.assign(r, { status: { approve: "approved", change: "changed", reject: "rejected" }[f.decision], final, reason: why, decidedBy: actorId, decidedAt: iso() });
  r.history.push({ at: r.decidedAt, by: actorId, what: r.status });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-recommendation-decided", detail: `${r.id}: ${r.status}` });
  return { ok: true };
}