// data/it-desk/raise.js (POLISH-2, step B): raising requests and working them up to the decision
// Part of data/it-desk.js, which lists the whole and exports it: import from there, not from here.
/** @typedef {import("../types.js").Result} Result */

import { getUser, getAllUsers, departmentChoices, updateUser } from "../store.js";
import { OVERRIDABLE, permissionsOf, ROLE_KEYS, ROLES, overridesOf } from "../../config/roles.js";
import { logEvent } from "../audit-trail.js";
import { pushTimeline, readItBox, pushNotice, pushActivity } from "../it-store.js";
import {
  dueAtFor, SLA_DEFAULTS, CHECKLIST, TYPES, titleCheck, detailsCheck, PRIORITIES, OPEN_STATUSES, STATUSES, noteCheck, approvalPath, BREAK_GLASS_MIN,
  NOTE_MAX, approvalRefusal,
} from "../it-rules.js";
import { createAccount, accountOf } from "../credentials.js";
import { listAssets } from "../asset-register.js";
import { managerOf } from "../reporting.js";
import { isStockOnlyCategory, STOCK_ONLY_MESSAGE, ASSET_CATEGORIES, text, EMAIL, date as dateCheck } from "../asset-rules.js";
import {
  fail, active, can, isIT, save, SAVE_FAILED, audit, copy, findReq, move, isApprover, sees, subjectOf, worked, sensitiveNow, adminCount, showDate,
} from "./common.js";

// ---------- raising requests ----------
const PERSONAL = ["password-reset", "account-unlock", "access-request", "asset-request", "asset-return", "software-request"];

function payloadOf(type, payload, subject) {
  const p = payload ?? {};
  if (type === "access-request") {
    if (p.permission && p.role) return fail("Ask for one permission or one role, not both.", "payload");
    if (p.permission) {
      if (!OVERRIDABLE.includes(p.permission)) return fail(`${p.permission} can't be granted on request: it stays with the role.`, "payload");
      if (permissionsOf(subject).includes(p.permission)) return fail(`${subject.name} already holds ${p.permission}.`, "payload");
      return { ok: true, payload: { permission: p.permission } };
    }
    if (p.role) {
      if (!ROLE_KEYS.includes(p.role)) return fail("Choose a role.", "payload");
      if (p.role === "admin") return fail("The Admin role is given by an Admin in the employee form, not on request.", "payload");
      if (subject.role === p.role) return fail(`${subject.name} already has the ${ROLES[p.role].label} role.`, "payload");
      return { ok: true, payload: { role: p.role } };
    }
    return fail("Say which permission or role is needed.", "payload");
  }
  if (type === "asset-request") {
    if (isStockOnlyCategory(p.category)) return fail(STOCK_ONLY_MESSAGE, "payload");   // IT2: access cards are stock items
    if (!Object.hasOwn(ASSET_CATEGORIES, String(p.category ?? ""))) return fail("Choose the kind of asset.", "payload");
    return { ok: true, payload: { category: p.category } };
  }
  if (type === "asset-return") {
    const tag = text(p.assetTag, "Asset tag", { min: 3, max: 20, required: true });
    return tag.error ? fail(tag.error, "payload") : { ok: true, payload: { assetTag: tag.value.toUpperCase() } };
  }
  if (type === "software-request") {
    const s = text(p.software, "Software", { min: 2, max: 80, required: true });
    return s.error ? fail(s.error, "payload") : { ok: true, payload: { software: s.value } };
  }
  return { ok: true, payload: {} };
}

export function addRequest(b, actor, { type, subject, title, details, priority, payload }, now) {
  const createdAt = new Date(now).toISOString();
  const r = { id: `ITR-${b.next.req}`, type, requesterId: actor.id, subjectPersonId: subject?.id ?? null, title, details, priority, status: "open", assignedTo: null,
    dueAt: dueAtFor(createdAt, priority, b.sla ?? SLA_DEFAULTS), createdAt, payload, prepared: null, preparedBy: null, approvedBy: null, workedBy: [],
    checklist: type === "offboarding" ? CHECKLIST.map((c) => ({ key: c.key, done: false, by: null, at: null, waived: null })) : null, closedNote: null };
  b.requests.push(r);
  b.next.req += 1;
  pushTimeline(b, r.id, actor.id, "created", title, now);
  return r;
}

// Anyone (it:requests-create) raises a request for themself; for someone else only their manager, IT or HR / the Admin (users:edit).
// fields: { type, subjectPersonId, title, details, priority, payload }. new-account and offboarding have their own ways in.
/**
 * Opens an IT request (access, hardware, software, an issue).
 * @returns {Result} { ok: true, request } or { ok: false, error }
 */
export function createRequest(actorId, fields = {}, now = Date.now()) {
  const actor = active(actorId);
  if (!can(actor, "it:requests-create")) return fail("You can't raise IT requests.");
  const type = String(fields.type ?? "");
  if (!Object.hasOwn(TYPES, type)) return fail("Choose a type of request.", "type");
  if (type === "new-account") return fail("A new-account request opens when HR adds the employee.", "type");
  if (type === "offboarding") return fail("Offboarding opens when someone is given a last working day (or HR or IT opens it).", "type");
  if (type === "place-change") return fail("Ask for a location change on My locations: it comes here once your manager approves it.", "type");   // CI2
  let subject = null;
  if (PERSONAL.includes(type)) {
    subject = getUser(String(fields.subjectPersonId ?? actor.id));
    if (!subject) return fail("Choose a person from the list.", "subjectPersonId");
    if (subject.id !== actor.id && !(managerOf(subject.id) === actor.id || isIT(actor) || can(actor, "users:edit"))) return fail("You can raise this only for yourself or for your direct reports.", "subjectPersonId");
    if (type !== "asset-return" && subject.status === "inactive") return fail(`${subject.name} has left: no request can be raised for them.`, "subjectPersonId");
  }
  const title = titleCheck(fields.title);
  if (title.error) return fail(title.error, "title");
  const details = detailsCheck(fields.details);
  if (details.error) return fail(details.error, "details");
  const priority = fields.priority ?? "normal";
  if (!PRIORITIES.includes(priority)) return fail("Choose low, normal, high or urgent.", "priority");
  const payload = payloadOf(type, fields.payload, subject);
  if (!payload.ok) return payload;
  const b = readItBox();
  // AS2: one open request for the same thing, and a return only of an asset the person holds
  if (type === "asset-request" || type === "asset-return") {
    const same = b.requests.find((x) => x.type === type && x.subjectPersonId === subject.id && OPEN_STATUSES.includes(x.status) && JSON.stringify(x.payload) === JSON.stringify(payload.payload));
    if (same) return fail(type === "asset-request" ? `There is already an open request for this kind of asset (${same.id}).` : `There is already an open request to return ${payload.payload.assetTag} (${same.id}).`, "payload");
  }
  if (type === "asset-return") {
    const seen = listAssets(can(actor, "assets:view-all") ? actor.id : subject.id).find((a) => a.tag === payload.payload.assetTag);
    if (!seen || !(seen.holderId === subject.id || seen.heldByYou)) return fail(`${payload.payload.assetTag} isn't issued to ${subject.name}.`, "payload");
  }
  const r = addRequest(b, actor, { type, subject, title: title.value, details: details.value, priority, payload: payload.payload }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-created", r), now);
  return { ok: true, record: copy(r) };
}

// The employee form's sign-in step for someone just added (and the profile's "make sign-in details"): an Admin makes them directly
// (credentials.js createAccount, the flagged override); anyone else (HR) opens a new-account request for IT instead.
export async function newSignIn(actorId, personId, now = Date.now()) {
  const actor = active(actorId);
  if (actor?.role === "admin") return createAccount(actorId, personId, now);
  const opened = openNewAccountRequest(actorId, personId, now);
  return opened.ok ? { ok: true, requested: true, requestId: opened.record.id } : opened;
}

export function openNewAccountRequest(actorId, personId, now = Date.now()) {
  const actor = active(actorId);
  if (!can(actor, "users:create")) return fail("You can't ask for sign-in details for someone.");
  const person = getUser(String(personId ?? ""));
  if (!person) return fail("That employee doesn't exist.", "subjectPersonId");
  if (person.status === "inactive") return fail(`${person.name} has left: no sign-in can be made for them.`, "subjectPersonId");
  if (accountOf(person.id, now).status !== "none") return fail(`${person.name} already has a sign-in.`, "subjectPersonId");
  const b = readItBox();
  if (b.requests.some((r) => r.type === "new-account" && r.subjectPersonId === person.id && OPEN_STATUSES.includes(r.status))) return fail(`There is already an open sign-in request for ${person.name}.`, "subjectPersonId");
  const r = addRequest(b, actor, { type: "new-account", subject: person, title: `Sign-in for ${person.name}`, details: "", priority: "high", payload: {} }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-created", r), now);
  return { ok: true, record: copy(r) };
}

// ---------- CI2: location changes ----------
// A change request a manager approved becomes an IT request (data/saved-places.js calls these two; it keeps the change itself).
export function openPlaceChangeRequest(requesterId, changeId, title, details, now = Date.now()) {
  const requester = active(requesterId);
  if (!requester) return fail("That employee isn't active.");
  const b = readItBox();
  const r = addRequest(b, requester, { type: "place-change", subject: requester, title: String(title).slice(0, 120), details: String(details ?? ""), priority: "normal", payload: { changeId } }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(requester.id, "it-request-created", r, changeId), now);
  return { ok: true, record: copy(r) };
}

export function closePlaceChangeRequest(actorId, requestId, note, now = Date.now(), { cancel = false } = {}) {
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r || r.type !== "place-change" || !OPEN_STATUSES.includes(r.status)) return fail("That request is already closed.");
  if (!cancel && r.status === "open") move(b, r, "in-progress", actorId, "", now);
  const refused = move(b, r, cancel ? "cancelled" : "done", actorId, note, now);
  if (refused) return fail(refused);
  r.closedNote = String(note ?? "");
  if (!cancel) pushNotice(b, r.requesterId, r.id, "done", now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actorId, cancel ? "it-request-cancelled" : "it-request-executed", r, r.payload.changeId), now);
  return { ok: true, record: copy(r) };
}

// ---------- working requests ----------
// IT (or the Admin) gives a request to an IT person; an open one starts then (in progress). The requester is told.
export function assignRequest(actorId, requestId, assigneeId, now = Date.now()) {
  const actor = active(actorId);
  if (!(isIT(actor) || isApprover(actor))) return fail("Only IT or an Admin assigns IT requests.");
  const assignee = active(assigneeId);
  if (!isIT(assignee)) return fail("Assign it to someone in IT.", "assignedTo");
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r) return fail(`No request ${requestId}.`);
  if (!["open", "in-progress", "rejected", "approved"].includes(r.status)) return fail(`This request is ${STATUSES[r.status].label.toLowerCase()}: it can't be reassigned now.`);
  if (r.subjectPersonId === assignee.id || r.requesterId === assignee.id) return fail("Assign it to someone in IT other than the person it's about or who raised it.", "assignedTo");
  r.assignedTo = assignee.id;
  pushTimeline(b, r.id, actor.id, "assigned", assignee.id, now);
  if (r.status === "open") move(b, r, "in-progress", actor.id, "", now);
  pushNotice(b, r.requesterId, r.id, "assigned", now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-assigned", r, `to ${assignee.id}`), now);
  return { ok: true, record: copy(r) };
}

export function addComment(actorId, requestId, note, now = Date.now()) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r || !sees(actor, r)) return fail("You can't see this request.");
  const n = noteCheck(note, "Comment");
  if (n.error) return fail(n.error, "note");
  const entry = pushTimeline(b, r.id, actor.id, "comment", n.value, now);
  if (!save(b)) return fail(SAVE_FAILED);
  return { ok: true, record: copy(entry) };
}

const assigneeOnly = (actor, r) => (isIT(actor) && r.assignedTo === actor.id ? null : "Only the IT person it's assigned to can do this.");

// IT prepares a new-account request: { role, email, department, managerId, startDate "YYYY-MM-DD" }. Never the Admin role unless an
// Admin raised the request. Stored on the request; applied to the record only when the Admin approves.
export function prepareNewAccount(actorId, requestId, fields = {}, now = Date.now()) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r || r.type !== "new-account") return fail(`No new-account request ${requestId}.`);
  const why = assigneeOnly(actor, r) ?? (can(actor, "it:account-prepare") ? null : "You can't prepare accounts.");
  if (why) return fail(why);
  if (r.status !== "in-progress") return fail(`This request is ${STATUSES[r.status].label.toLowerCase()}: prepare it while it's in progress.`);
  const subject = subjectOf(r);
  if (!subject || subject.status === "inactive") return fail("The employee has left or no longer exists: cancel the request.");
  const role = String(fields.role ?? "");
  if (!ROLE_KEYS.includes(role)) return fail("Choose a role.", "role");
  if (role === "admin" && getUser(r.requesterId)?.role !== "admin") return fail("IT can't prepare an Admin account: only an Admin can ask for one.", "role");
  const email = String(fields.email ?? "").trim();
  if (!EMAIL.test(email) || email.length > 120) return fail("Enter a valid work email.", "email");
  if (getAllUsers().some((u) => u.id !== subject.id && String(u.email ?? "").toLowerCase() === email.toLowerCase())) return fail(`${email} is already used by another employee.`, "email");
  const department = String(fields.department ?? "");
  if (!departmentChoices().some((d) => d.code === department)) return fail("Choose a department.", "department");
  const managerId = String(fields.managerId ?? "").trim() || null;
  if (managerId && (!active(managerId) || managerId === subject.id)) return fail("Choose an active manager other than the employee.", "managerId");
  const start = dateCheck(fields.startDate, "Start date");
  if (start.error) return fail(start.error, "startDate");
  r.prepared = { role, email, department, managerId, startDate: start.value };
  r.preparedBy = actor.id;
  worked(r, actor.id);
  pushTimeline(b, r.id, actor.id, "comment", `Prepared: ${ROLES[role].label}, ${department}, starts ${start.value}`, now);
  if (!save(b)) return fail(SAVE_FAILED);
  return { ok: true, record: copy(r) };
}

// IT sends a sensitive request to the Admin (a new-account one only once prepared).
export function submitForApproval(actorId, requestId, note = "", now = Date.now()) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r) return fail(`No request ${requestId}.`);
  const why = assigneeOnly(actor, r);
  if (why) return fail(why);
  if (!sensitiveNow(r)) return fail("This request doesn't need an Admin's approval: carry it out.");
  if (r.type === "new-account" && !r.prepared) return fail("Prepare the account first.");
  const n = String(note ?? "").trim() ? noteCheck(note) : { value: "" };
  if (n.error) return fail(n.error, "note");
  const bad = move(b, r, "awaiting-approval", actor.id, n.value, now);
  if (bad) return fail(bad);
  worked(r, actor.id);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-submitted", r), now);
  return { ok: true, record: copy(r) };
}

// The Admin approves (it:approve; never their own, about themself, or one they worked on). A new-account request's prepared details
// are applied to the record (as the Admin); an access request's permission or role is applied through the override mechanism (as the
// Admin) and the request is done; an offboarding's access overrides are removed. No credential is made here.
//
// IT2 (break-glass): when the request is about or raised by the only Admin there is, that Admin may approve it with `breakGlass`, a
// written reason of at least 20 characters. It is flagged "break-glass" on the review trail and stays on the Admin dashboard until
// someone else reviews it. With a second Admin, or for anyone else, the option does not exist.
/**
 * Approves an IT request.
 * @returns {Result}
 */
export function approveRequest(actorId, requestId, note = "", now = Date.now(), { breakGlass = null } = {}) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r) return fail(`No request ${requestId}.`);
  const path = approvalPath(r, actor, permissionsOf, adminCount());
  if (path.error) return fail(path.error);
  let glass = null;
  if (path.breakGlass) {
    const g = text(breakGlass, "The reason", { min: BREAK_GLASS_MIN, max: NOTE_MAX, required: true });
    if (g.error) return fail(`You are the only Admin and this is about or raised by you, so approving it takes a written reason of at least ${BREAK_GLASS_MIN} characters (break-glass). ${g.error}`, "breakGlass");
    glass = g.value;
  }
  const n = String(note ?? "").trim() ? noteCheck(note) : { value: "" };
  if (n.error) return fail(n.error, "note");
  const subject = subjectOf(r);
  let applied = null;
  if (r.type === "new-account") {
    const p = r.prepared;
    if (!p) return fail("This request was never prepared.");
    const dept = departmentChoices().find((d) => d.code === p.department);
    const manager = p.managerId ? getUser(p.managerId) : null;
    const changes = { role: p.role, email: p.email, department: dept.code, dateOfJoining: showDate(p.startDate),
      reportingManagerId: p.managerId, reportingManager: manager?.name ?? "" };
    const keep = Object.fromEntries(Object.entries(changes).filter(([k, v]) => String(subject[k] ?? "") !== String(v ?? "")));
    if (Object.keys(keep).length) {
      const res = updateUser(actor.id, subject.id, keep);
      if (!res.ok) return fail(`The prepared details can't be applied: ${res.error}`);
      applied = Object.keys(keep).join(", ");
    }
  } else if (r.type === "access-request") {
    const res = r.payload.permission
      ? updateUser(actor.id, subject.id, { grantPermissions: [...new Set([...(overridesOf(subject).grants), r.payload.permission])], denyPermissions: overridesOf(subject).denies.filter((x) => x !== r.payload.permission) })
      : updateUser(actor.id, subject.id, { role: r.payload.role });
    if (!res.ok) return fail(`The change can't be applied: ${res.error}`);
    applied = r.payload.permission ?? `role ${r.payload.role}`;
  } else if (r.type === "offboarding") {
    const o = overridesOf(subject);
    if (o.grants.length || o.denies.length) {
      const res = updateUser(actor.id, subject.id, { grantPermissions: [], denyPermissions: [] });
      if (!res.ok) return fail(`The access overrides can't be removed: ${res.error}`);
      applied = "access overrides removed";
    }
  }
  move(b, r, "approved", actor.id, n.value, now);
  r.approvedBy = actor.id;
  pushTimeline(b, r.id, actor.id, "approved", glass ? `Break-glass: ${glass}${n.value ? `. ${n.value}` : ""}` : (n.value || (applied ? `Applied: ${applied}` : "")), now);
  pushActivity(b, { actorId: actor.id, kind: "approved", requestId: r.id, personId: r.subjectPersonId, breakGlass: Boolean(glass), summary: `Approved ${TYPES[r.type].label.toLowerCase()} ${r.id}${applied ? ` (applied: ${applied})` : ""}${glass ? " (break-glass: the only Admin approved a request about or raised by themself)" : ""}` }, now);
  pushNotice(b, r.requesterId, r.id, "approved", now);
  if (r.type === "access-request") {
    pushTimeline(b, r.id, actor.id, "executed", `Applied through the permission overrides: ${applied}`, now);
    move(b, r, "done", actor.id, "", now);
    pushNotice(b, r.requesterId, r.id, "done", now);
    if (r.subjectPersonId !== r.requesterId) pushNotice(b, r.subjectPersonId, r.id, "done", now);
  }
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-approved", r, `${applied ? `applied ${applied}` : ""}${glass ? `${applied ? "; " : ""}break-glass` : ""}`), now);
  return { ok: true, record: copy(r), breakGlass: Boolean(glass) };
}

// The Admin rejects with a reason; the request goes back to IT (resumeRequest) or is cancelled.
/**
 * Rejects an IT request.
 * @returns {Result}
 */
export function rejectRequest(actorId, requestId, reason, now = Date.now()) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r) return fail(`No request ${requestId}.`);
  const why = approvalRefusal(r, actor, permissionsOf);
  if (why) return fail(why);
  const n = noteCheck(reason, "Reason");
  if (n.error) return fail(n.error, "reason");
  move(b, r, "rejected", actor.id, "", now);
  pushTimeline(b, r.id, actor.id, "rejected", n.value, now);
  pushActivity(b, { actorId: actor.id, kind: "rejected", requestId: r.id, personId: r.subjectPersonId, summary: `Rejected ${TYPES[r.type].label.toLowerCase()} ${r.id}` }, now);
  pushNotice(b, r.requesterId, r.id, "rejected", now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-rejected", r), now);
  return { ok: true, record: copy(r) };
}

export function resumeRequest(actorId, requestId, note = "", now = Date.now()) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r) return fail(`No request ${requestId}.`);
  const why = assigneeOnly(actor, r);
  if (why) return fail(why);
  const bad = move(b, r, "in-progress", actor.id, String(note ?? "").trim().slice(0, 500), now);
  if (bad) return fail(bad);
  if (!save(b)) return fail(SAVE_FAILED);
  return { ok: true, record: copy(r) };
}

// The requester or IT cancels a request that isn't finished, with a reason.
export function cancelRequest(actorId, requestId, reason, now = Date.now()) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r || !sees(actor, r)) return fail("You can't see this request.");
  if (r.type === "place-change") return fail("A location change is finished by setting the new location or asking for a capture, or cancelled on its own page.");   // MG1
  if (!(r.requesterId === actor.id || isIT(actor))) return fail("Only whoever raised it, or IT, can cancel it.");
  const n = noteCheck(reason, "Reason");
  if (n.error) return fail(n.error, "reason");
  const bad = move(b, r, "cancelled", actor.id, "", now);
  if (bad) return fail(bad);
  r.closedNote = n.value;
  pushTimeline(b, r.id, actor.id, "cancelled", n.value, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-cancelled", r), now);
  return { ok: true, record: copy(r) };
}