// data/it-desk/execute.js (POLISH-2, step B): carrying out a decided request: hand-over, reset, unlock, assets, software, issues
// Part of data/it-desk.js, which lists the whole and exports it: import from there, not from here.

import { getUser } from "../store.js";
import { logEvent } from "../audit-trail.js";
import { pushTimeline, pushActivity, pushNotice, readItBox, executionGrant } from "../it-store.js";
import { noteCheck } from "../it-rules.js";
import { createAccountForRequest, resetForRequest, unlockForRequest } from "../credentials.js";
import { issueAsset, getAssetFor, returnAsset } from "../asset-register.js";
import { assignSeat } from "../licences.js";
import { worked, move, findReq, save, audit, nameOf, fail } from "./common.js";

// ---------- executing ----------
// Closes an executed request: the timeline, the review trail (flagged when an Admin used the override), the requester's notice.
function finish(b, r, actor, summary, override, now, kind = "executed") {
  worked(r, actor.id);
  pushTimeline(b, r.id, actor.id, "executed", `${summary}${override ? ` (admin override: ${override})` : ""}`, now);
  move(b, r, "done", actor.id, "", now);
  pushActivity(b, { actorId: actor.id, kind, requestId: r.id, personId: r.subjectPersonId, override: Boolean(override), summary: `${summary}${override ? " (admin override)" : ""}` }, now);
  pushNotice(b, r.requesterId, r.id, "done", now);
}

export function closeExecuted(requestId, actorId, summary, override, now, kind) {
  const b = readItBox();
  const r = findReq(b, requestId);
  finish(b, r, getUser(actorId), summary, override, now, kind);
  if (!save(b)) return false;
  logEvent(audit(actorId, "it-request-executed", r, summary), now);
  if (override) logEvent(audit(actorId, "it-override", r, String(override)), now);
  return true;
}

// The checks every execution makes (it-rules.js executionRefusal, through it-store.js executionGrant).
export const gate = (requestId, actorId, types, override) => executionGrant(requestId, actorId, types, { override });

export const overrideText = (o) => (o == null ? null : String(o).trim());

// The new-account hand-over: once approved, the IT person who prepared it gets the temporary password and the link, once.
export async function handOverAccount(actorId, requestId, now = Date.now()) {
  const made = await createAccountForRequest(actorId, requestId, now);
  if (!made.ok) return made;
  closeExecuted(requestId, actorId, `Sign-in details made for ${nameOf(readItBox().requests.find((r) => r.id === requestId).subjectPersonId)} and handed over (not kept)`, null, now, "credential-issued");
  return made;
}

// A password reset (mode "link" or "temp"): the secret comes back once to whoever carries it out.
export async function executeReset(actorId, requestId, mode = "link", now = Date.now(), { override = null } = {}) {
  const res = await resetForRequest(actorId, requestId, mode, now, { override: overrideText(override) });
  if (!res.ok) return res;
  closeExecuted(requestId, actorId, `Password reset (${mode === "temp" ? "temporary password" : "reset link"}) issued, not kept`, overrideText(override), now, "credential-issued");
  return res;
}

export function executeUnlock(actorId, requestId, now = Date.now(), { override = null } = {}) {
  const res = unlockForRequest(actorId, requestId, now, { override: overrideText(override) });
  if (!res.ok) return res;
  closeExecuted(requestId, actorId, "Account unlocked", overrideText(override), now);
  return res;
}

// An asset request: IT issues an asset (data/asset-register.js issueAsset); the request closes with its tag.
export function fulfilAssetRequest(actorId, requestId, assetTag, { condition = "good", notes = "" } = {}, now = Date.now(), { override = null } = {}) {
  const g = gate(requestId, actorId, ["asset-request"], overrideText(override));
  if (!g.ok) return fail(g.error);
  const person = g.subject ?? getUser(g.request.requesterId);
  const res = issueAsset(actorId, assetTag, { personId: person.id, condition, notes }, now);
  if (!res.ok) return res;
  closeExecuted(requestId, actorId, `Issued ${res.record.tag} to ${person.id}`, overrideText(override), now);
  const b = readItBox(); findReq(b, requestId).closedNote = res.record.tag; save(b);
  return { ok: true, assetTag: res.record.tag };
}

// QA-FIX 47: IT (or an Admin) issues an asset straight from Inventory or Asset assignment. Handing it over fulfils the person's oldest
// open asset request for that kind of asset (open, in progress or approved; not one waiting for or refused at an approval): it closes as
// done with the tag, as fulfilAssetRequest closes it, and the requester is told. None: the asset is still issued and nothing else changes.
// The issue itself is the authorised act (assets:issue), so no IT assignment or override is needed. -> issueAsset's answer, plus
// linkedRequestId when a request closed.
export function issueAssetLinked(actorId, assetTag, fields = {}, now = Date.now()) {
  const res = issueAsset(actorId, assetTag, fields, now);
  if (!res.ok) return res;
  const personId = String(fields.personId ?? "");
  const open = readItBox().requests
    .filter((x) => x.type === "asset-request" && (x.subjectPersonId ?? x.requesterId) === personId && ["open", "in-progress", "approved"].includes(x.status) && x.payload?.category === res.record.category)
    .sort((x, y) => String(x.createdAt).localeCompare(String(y.createdAt)))[0];
  if (!open) return res;
  const b = readItBox(), r = findReq(b, open.id), actor = getUser(actorId), summary = `Issued ${res.record.tag} to ${personId} from the asset register`;
  if (r.status === "open") move(b, r, "in-progress", actor.id, "", now);
  finish(b, r, actor, summary, null, now);
  r.closedNote = res.record.tag;
  if (!save(b)) return res;
  logEvent(audit(actor.id, "it-request-executed", r, summary), now);
  return { ...res, linkedRequestId: r.id };
}

// An asset return: the asset named on the request, back from the person it is about.
export function fulfilAssetReturn(actorId, requestId, { condition = "good", notes = "" } = {}, now = Date.now(), { override = null } = {}) {
  const g = gate(requestId, actorId, ["asset-return"], overrideText(override));
  if (!g.ok) return fail(g.error);
  const tag = g.request.payload.assetTag;
  const asset = getAssetFor(actorId, tag);
  if (!asset || asset.status !== "assigned" || asset.holderId !== g.request.subjectPersonId) return fail(`${tag} isn't issued to ${nameOf(g.request.subjectPersonId)}.`);
  const res = returnAsset(actorId, tag, { condition, notes }, now);
  if (!res.ok) return res;
  closeExecuted(requestId, actorId, `Took back ${tag} from ${g.request.subjectPersonId}`, overrideText(override), now);
  const b = readItBox(); findReq(b, requestId).closedNote = tag; save(b);
  return { ok: true, assetTag: tag };
}

// A software request: a seat on a licence (data/licences.js assignSeat).
export function fulfilSoftwareRequest(actorId, requestId, licenceId, now = Date.now(), { override = null } = {}) {
  const g = gate(requestId, actorId, ["software-request"], overrideText(override));
  if (!g.ok) return fail(g.error);
  const res = assignSeat(actorId, licenceId, g.request.subjectPersonId, now);
  if (!res.ok) return res;
  closeExecuted(requestId, actorId, `Seat ${res.record.id} on ${licenceId}`, overrideText(override), now);
  return { ok: true, seat: res.record };
}

// A general ticket: resolved with a note.
export function resolveIssue(actorId, requestId, note, now = Date.now(), { override = null } = {}) {
  const g = gate(requestId, actorId, ["it-issue"], overrideText(override));
  if (!g.ok) return fail(g.error);
  const n = noteCheck(note, "Resolution");
  if (n.error) return fail(n.error, "note");
  closeExecuted(requestId, actorId, `Resolved: ${n.value}`, overrideText(override), now);
  return { ok: true };
}