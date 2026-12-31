// data/it-desk/reads.js (POLISH-2, step B): what each viewer sees, the review trail, notices and the reply times
// Part of data/it-desk.js, which lists the whole and exports it: import from there, not from here.

import { getAllUsers, leavingDate, getUser } from "../store.js";
import { permissionsOf } from "../../config/roles.js";
import { logEvent } from "../audit-trail.js";
import { readItBox, pushTimeline, pushActivity } from "../it-store.js";
import {
  approvalPath, OPEN_STATUSES, STATUSES, TYPE_KEYS, PRIORITIES, approvalRefusal, canMove, executionRefusal, SLA_DEFAULTS, SLA_MAX,
} from "../it-rules.js";
import { copy, active, sees, findReq, isApprover, adminCount, isIT, can, fail, save, SAVE_FAILED, sensitiveNow } from "./common.js";
import { createRequest } from "./raise.js";

// ---------- reads ----------
const withTimeline = (b, r) => ({ ...copy(r), timeline: copy(b.timeline.filter((t) => t.requestId === r.id)) });

// The requests this person may see, newest first; filters: status, type, mine (raised by them).
/**
 * The IT requests the viewer may see.
 * @param {string} viewerId
 * @param {{ status?: string|null, type?: string|null, mine?: boolean }} [filter]
 * @returns {object[]}
 */
export function requestsFor(viewerId, { status = null, type = null, mine = false } = {}) {
  const v = active(viewerId);
  if (!v) return [];
  return copy(readItBox().requests.filter((r) => sees(v, r) && (!status || r.status === status) && (!type || r.type === type) && (!mine || r.requesterId === v.id)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || Number(b.id.slice(4)) - Number(a.id.slice(4)));
}

export function getItRequest(viewerId, requestId) {
  const v = active(viewerId);
  const b = readItBox();
  const r = findReq(b, requestId);
  return r && sees(v, r) ? withTimeline(b, r) : null;
}

// What waits for this Admin's decision (the IT_WAITING_KIND list).
export function pendingItApprovals(viewerId) {
  const v = active(viewerId);
  if (!isApprover(v)) return [];
  const admins = adminCount();
  return copy(readItBox().requests.filter((r) => r.status === "awaiting-approval" && !approvalPath(r, v, permissionsOf, admins).error)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

// IT's queue: every unfinished request, the soonest due first.
/**
 * The IT desk's open queue.
 * @param {string} viewerId
 * @returns {object[]}
 */
export function itQueue(viewerId) {
  const v = active(viewerId);
  if (!(isIT(v) || isApprover(v))) return [];
  return copy(readItBox().requests.filter((r) => OPEN_STATUSES.includes(r.status))).sort((a, b) => a.dueAt.localeCompare(b.dueAt) || a.id.localeCompare(b.id));
}

export function overdueRequests(viewerId, now = Date.now()) {
  const at = new Date(now).toISOString();
  return itQueue(viewerId).filter((r) => r.dueAt < at && r.status !== "awaiting-approval");
}

// People who have left with no offboarding on record.
export function exitsWithoutOffboarding(viewerId) {
  const v = active(viewerId);
  if (!(isIT(v) || isApprover(v))) return [];
  const b = readItBox();
  return getAllUsers().filter((u) => u.status === "inactive" && !b.requests.some((r) => r.type === "offboarding" && r.subjectPersonId === u.id))
    .map((u) => ({ personId: u.id, name: u.name, lastDay: leavingDate(u) }));
}

// The Admin's review trail (it:activity-review), newest first. Filters: kind, actorId, personId, override (true / false), reviewed (true / false).
export function itActivity(viewerId, { kind = null, actorId = null, personId = null, override = null, reviewed = null, breakGlass = null } = {}) {
  const v = active(viewerId);
  if (!can(v, "it:activity-review")) return [];
  return copy(readItBox().activity.filter((a) => (!kind || a.kind === kind) && (!actorId || a.actorId === actorId) && (!personId || a.personId === personId)
    && (override === null || a.override === override) && (reviewed === null || Boolean(a.reviewedBy) === reviewed)
    && (breakGlass === null || Boolean(a.breakGlass) === breakGlass))).reverse();
}

export const unreviewedCount = (viewerId) => itActivity(viewerId, { reviewed: false }).length;

export function markReviewed(actorId, activityId, now = Date.now()) {
  const actor = active(actorId);
  if (!can(actor, "it:activity-review")) return fail("Only an Admin reviews IT activity.");
  const b = readItBox();
  const a = b.activity.find((x) => x.id === activityId);
  if (!a) return fail(`No activity ${activityId}.`);
  if (a.reviewedBy) return fail("Already reviewed.");
  if (a.actorId === actor.id && (a.override || a.breakGlass)) return fail(a.breakGlass ? "Someone else reviews your own break-glass approval." : "Someone else reviews your own override.");
  a.reviewedBy = actor.id;
  a.reviewedAt = new Date(now).toISOString();
  if (a.requestId) pushTimeline(b, a.requestId, actor.id, "reviewed", a.id, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, userId: a.personId, kind: "it-reviewed", detail: a.id }, now);
  return { ok: true, record: copy(a) };
}

// What the bell will tell this person about their requests (assigned, approved, rejected, done), newest first.
export function itNoticesFor(viewerId, { unreadOnly = false } = {}) {
  const v = active(viewerId);
  if (!v) return [];
  return copy(readItBox().notices.filter((n) => n.personId === v.id && (!unreadOnly || !n.readAt))).reverse();
}

export function markNoticeRead(viewerId, noticeId, now = Date.now()) {
  const v = active(viewerId);
  const b = readItBox();
  const n = b.notices.find((x) => x.id === noticeId && x.personId === v?.id);
  if (!n) return fail("No such notice.");
  if (!n.readAt) n.readAt = new Date(now).toISOString();
  return save(b) ? { ok: true } : fail(SAVE_FAILED);
}

// ---------- SLA ----------
// ---------- IT2: what the screens ask the data layer ----------
// The requests this Admin approved or rejected, newest first: { request, decision "approved" | "rejected", at, note } (the inbox's decided tabs).
export function itDecidedBy(viewerId) {
  const v = active(viewerId);
  if (!isApprover(v)) return [];
  const b = readItBox();
  return b.timeline.filter((t) => (t.kind === "approved" || t.kind === "rejected") && t.actorId === v.id).map((t) => ({ request: findReq(b, t.requestId), decision: t.kind, at: t.at, note: t.note }))
    .filter((x) => x.request).map((x) => ({ ...x, request: copy(x.request) })).reverse();
}

// The only Admin, or not (break-glass is possible only then); the Admin dashboard's banner recommends a second one.
export const soleAdmin = () => adminCount() === 1;

// Break-glass approvals nobody has reviewed yet (the Admin dashboard lists them until someone else marks them reviewed).
export const breakGlassOpen = (viewerId) => itActivity(viewerId, { breakGlass: true, reviewed: false });

// Would approving this request be a break-glass one for this viewer (the dialog asks for the written reason)?
export function needsBreakGlass(viewerId, requestId) {
  const v = active(viewerId);
  const r = v ? findReq(readItBox(), requestId) : null;
  return Boolean(r) && Boolean(approvalPath(r, v, permissionsOf, adminCount()).breakGlass);
}

// The IT dashboard's numbers (it:requests-handle, or the Admin): requests by status (all) and by type (unfinished ones), the overdue
// (past due, not waiting for the Admin), the viewer's own, the unassigned and those awaiting approval. null for anyone else.
export function itSummary(viewerId, now = Date.now()) {
  const v = active(viewerId);
  if (!(isIT(v) || isApprover(v))) return null;
  const all = copy(readItBox().requests);
  const open = all.filter((r) => OPEN_STATUSES.includes(r.status));
  const at = new Date(now).toISOString();
  return {
    total: all.length, open: open.length,
    byStatus: Object.fromEntries(Object.keys(STATUSES).map((s) => [s, all.filter((r) => r.status === s).length])),
    byType: Object.fromEntries(TYPE_KEYS.map((t) => [t, open.filter((r) => r.type === t).length])),
    byPriority: Object.fromEntries(PRIORITIES.map((p) => [p, open.filter((r) => r.priority === p).length])),
    overdue: open.filter((r) => r.dueAt < at && r.status !== "awaiting-approval").length,
    mine: open.filter((r) => r.assignedTo === v.id).length,
    unassigned: open.filter((r) => !r.assignedTo && r.status === "open").length,
    awaiting: open.filter((r) => r.status === "awaiting-approval").length,
  };
}

// The step each type's execution is, as the request page names it.
export const EXEC_ACTION = { "new-account": "hand-over", "password-reset": "reset", "account-unlock": "unlock", "asset-request": "fulfil-asset", "asset-return": "fulfil-return",
  "software-request": "fulfil-software", "it-issue": "resolve", offboarding: "complete" };

// What this person may do with this request right now: the single list the request page draws its buttons from, so nothing is
// decided in the page. -> { actions: [...], override: [...] } (override: the Admin's flagged way to carry a step out, which asks a reason).
//   comment, assign, prepare, submit, approve, reject, resume, cancel, the type's execute step (EXEC_ACTION), and for offboarding
//   tick, disable and waive.
export function availableActions(viewerId, requestId) {
  const v = active(viewerId);
  const r = v ? findReq(readItBox(), requestId) : null;
  const out = { actions: [], override: [] };
  if (!r || !sees(v, r)) return out;
  const add = (k) => out.actions.push(k);
  add("comment");
  const sens = sensitiveNow(r);
  const mineAssigned = isIT(v) && r.assignedTo === v.id;
  if ((isIT(v) || isApprover(v)) && ["open", "in-progress", "rejected", "approved"].includes(r.status)) add("assign");
  if (r.type === "new-account" && mineAssigned && r.status === "in-progress" && can(v, "it:account-prepare")) add("prepare");
  if (mineAssigned && sens && r.status === "in-progress" && (r.type !== "new-account" || r.prepared)) add("submit");
  if (mineAssigned && r.status === "rejected") add("resume");
  if (!approvalPath(r, v, permissionsOf, adminCount()).error) { add("approve"); if (!approvalRefusal(r, v, permissionsOf)) add("reject"); }
  if ((r.requesterId === v.id || isIT(v)) && canMove(r.status, "cancelled") && r.type !== "place-change") add("cancel");   // MG1: a place change closes on its own page
  const exec = EXEC_ACTION[r.type];
  const stepFor = (override) => {
    const base = executionRefusal(r, v, permissionsOf, { override, sensitive: sens });
    if (r.type === "new-account") return !override && !base && r.preparedBy === v.id;
    if (r.type === "offboarding") return !base;
    return !base;
  };
  if (r.type === "offboarding") {
    const open = (r.checklist ?? []).filter((c) => !c.done && !c.waived);
    const worked = { ...r, status: r.status === "approved" ? "in-progress" : r.status };
    if (!executionRefusal(worked, v, permissionsOf, { override: null }) && can(v, "it:offboard") && open.some((c) => c.key !== "disable-signin")) add("tick");
    if (stepFor(null) && open.some((c) => c.key === "disable-signin")) add("disable");
    if (stepFor(null) && open.length === 0) add("complete");
    if (isApprover(v) && OPEN_STATUSES.includes(r.status) && open.some((c) => c.key === "return-assets")) add("waive");
    if (isApprover(v)) {
      if (!executionRefusal(worked, v, permissionsOf, { override: "reason" }) && open.some((c) => c.key !== "disable-signin")) out.override.push("tick");
      if (stepFor("reason") && open.some((c) => c.key === "disable-signin")) out.override.push("disable");
      if (stepFor("reason") && open.length === 0) out.override.push("complete");
    }
  } else if (exec) {
    if (stepFor(null) && isIT(v)) add(exec);
    if (isApprover(v) && r.type !== "new-account" && stepFor("reason")) out.override.push(exec);
  }
  return out;
}

// HR (or a manager, or IT) asks IT to reset someone's password: a password-reset request (HR no longer resets directly; IT2 ruling B1).
// One open reset per person.
export function openPasswordReset(actorId, personId, now = Date.now()) {
  const person = getUser(String(personId ?? ""));
  if (!person) return fail("That employee doesn't exist.", "subjectPersonId");
  const open = readItBox().requests.find((r) => r.type === "password-reset" && r.subjectPersonId === person.id && OPEN_STATUSES.includes(r.status));
  if (open) return fail(`There is already an open password reset for ${person.name} (${open.id}).`, "subjectPersonId");
  return createRequest(actorId, { type: "password-reset", subjectPersonId: person.id, title: `Reset password for ${person.name}`, priority: "normal" }, now);
}

export const slaHours = () => ({ ...SLA_DEFAULTS, ...(readItBox().sla ?? {}) });

// The Admin (it:approve) sets the hours per priority (whole hours, 1 to 720). New requests take them; due dates already set stay.
export function setSlaHours(actorId, changes = {}, now = Date.now()) {
  const actor = active(actorId);
  if (!isApprover(actor)) return fail("Only an Admin sets the IT response times.");
  const extra = Object.keys(changes ?? {}).filter((k) => !PRIORITIES.includes(k));
  if (extra.length) return fail(`These can't be set here: ${extra.join(", ")}.`);
  const next = slaHours();
  for (const [k, v] of Object.entries(changes)) {
    if (!Number.isInteger(v) || v < 1 || v > SLA_MAX) return fail(`${k}: whole hours from 1 to ${SLA_MAX}.`, k);
    next[k] = v;
  }
  const b = readItBox();
  b.sla = next;
  pushActivity(b, { actorId: actor.id, kind: "sla-changed", summary: `Response times: ${PRIORITIES.map((p) => `${p} ${next[p]} h`).join(", ")}` }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "it-sla-changed", detail: PRIORITIES.map((p) => `${p} ${next[p]}`).join(", ") }, now);
  return { ok: true, sla: { ...next } };
}