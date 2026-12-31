// data/it-desk/offboarding.js (POLISH-2, step B): offboarding and its checklist
// Part of data/it-desk.js, which lists the whole and exports it: import from there, not from here.

import { getUser, leavingDate, onDeactivated } from "../store.js";
import { permissionsOf, overridesOf } from "../../config/roles.js";
import { logEvent } from "../audit-trail.js";
import { readItBox, pushTimeline, pushActivity } from "../it-store.js";
import { OPEN_STATUSES, executionRefusal, CHECKLIST_KEYS, CHECKLIST, noteCheck } from "../it-rules.js";
import { disableForRequest } from "../credentials.js";
import { listAssets } from "../asset-register.js";
import { issuedTo } from "../stock-ledger.js";
import { seatsHeldBy } from "../licences.js";
import { active, can, fail, save, SAVE_FAILED, audit, copy, findReq, worked, isApprover } from "./common.js";
import { addRequest } from "./raise.js";
import { overrideText, gate, closeExecuted } from "./execute.js";

// ---------- offboarding ----------
// Opens a person's offboarding with its checklist (one open at a time). By HR or the Admin (users:deactivate), IT (it:offboard), or
// on its own when someone is deactivated (the store's hook, below).
export function openOffboarding(actorId, personId, now = Date.now()) {
  const actor = active(actorId);
  if (!(can(actor, "users:deactivate") || can(actor, "it:offboard"))) return fail("You can't open an offboarding.");
  const person = getUser(String(personId ?? ""));
  if (!person) return fail("That employee doesn't exist.", "subjectPersonId");
  if (person.id === actor.id) return fail("You can't open your own offboarding.", "subjectPersonId");
  const b = readItBox();
  if (b.requests.some((r) => r.type === "offboarding" && r.subjectPersonId === person.id && OPEN_STATUSES.includes(r.status))) return fail(`${person.name}'s offboarding is already open.`, "subjectPersonId");
  const r = addRequest(b, actor, { type: "offboarding", subject: person, title: `Offboarding: ${person.name}`, details: leavingDate(person) ? `Last working day ${leavingDate(person)}` : "", priority: "high", payload: {} }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-request-created", r), now);
  return { ok: true, record: copy(r) };
}

onDeactivated((actorId, personId) => openOffboarding(actorId, personId, Date.now()));

function offboardingStep(actorId, requestId, override) {
  const actor = active(actorId);
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r || r.type !== "offboarding") return { error: `No offboarding ${requestId}.` };
  // the checklist's ordinary items can be worked before the approval (in progress) or after it (approved)
  const why = executionRefusal({ ...r, status: r.status === "approved" ? "in-progress" : r.status }, actor, permissionsOf, { override });
  if (why) return { error: why };
  if (!can(actor, "it:offboard") && !override) return { error: "You can't work offboarding." };
  return { actor, b, r };
}

const itemOf = (r, key) => r.checklist.find((c) => c.key === key);

// IT ticks an item once it holds: no assets or stock still with the person, no licence seats, no access overrides.
export function tickChecklist(actorId, requestId, key, now = Date.now(), { override = null } = {}) {
  const s = offboardingStep(actorId, requestId, overrideText(override));
  if (s.error) return fail(s.error);
  const { actor, b, r } = s;
  if (!CHECKLIST_KEYS.includes(key) || key === "disable-signin") return fail(key === "disable-signin" ? "Disabling the sign-in is carried out, once approved, not ticked." : "No such checklist item.");
  const item = itemOf(r, key);
  if (item.done || item.waived) return fail("That item is already done.");
  const person = r.subjectPersonId;
  if (key === "return-assets") {
    const held = listAssets(actor.id, { status: "assigned" }).filter((a) => a.holderId === person).map((a) => a.tag);
    const stock = issuedTo(actor.id, person);
    if (held.length || stock.length) return fail(`Still with them: ${[...held, ...stock.map((x) => `${x.qty} ${x.unit} ${x.name}`)].join(", ")}. Take them back first, or ask the Admin to waive it.`);
  }
  if (key === "revoke-licences" && seatsHeldBy(actor.id, person).length) return fail("They still hold licence seats: revoke them first.");
  if (key === "remove-overrides") { const o = overridesOf(getUser(person)); if (o.grants.length || o.denies.length) return fail("Their access overrides are still there: they go when the Admin approves the offboarding."); }
  Object.assign(item, { done: true, by: actor.id, at: new Date(now).toISOString() });
  worked(r, actor.id);
  pushTimeline(b, r.id, actor.id, "comment", `Checklist: ${CHECKLIST.find((c) => c.key === key).label} done${override ? ` (admin override: ${overrideText(override)})` : ""}`, now);
  if (override) pushActivity(b, { actorId: actor.id, kind: "override", requestId: r.id, personId: person, override: true, summary: `Ticked "${key}" through the admin override` }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-checklist-ticked", r, key), now);
  return { ok: true, record: copy(r) };
}

// "Disable sign-in": a sensitive step, only once the Admin approved the offboarding, on or after the last working day.
export function executeOffboardingDisable(actorId, requestId, now = Date.now(), { override = null } = {}) {
  const res = disableForRequest(actorId, requestId, now, { override: overrideText(override) });
  const nothing = !res.ok && (res.code === "none" || res.code === "same");
  if (!res.ok && !nothing) return res;
  const b = readItBox();
  const r = findReq(b, requestId);
  const item = itemOf(r, "disable-signin");
  if (item.done) return fail("The sign-in is already disabled.");
  Object.assign(item, { done: true, by: actorId, at: new Date(now).toISOString() });
  worked(r, actorId);
  const summary = nothing ? `Sign-in for ${r.subjectPersonId}: ${res.code === "none" ? "there was none to disable" : "already disabled"}` : `Sign-in disabled for ${r.subjectPersonId} (nothing deleted)`;
  pushTimeline(b, r.id, actorId, "executed", `${summary}${override ? ` (admin override: ${overrideText(override)})` : ""}`, now);
  pushActivity(b, { actorId, kind: "disabled", requestId: r.id, personId: r.subjectPersonId, override: Boolean(override), summary }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actorId, "it-request-executed", r, "sign-in disabled"), now);
  if (override) logEvent(audit(actorId, "it-override", r, overrideText(override)), now);
  return { ok: true, record: copy(r) };
}

// The Admin waives "return assets" with a reason (the checklist can't be completed otherwise while something is still out).
export function waiveOffboardingItem(actorId, requestId, key, reason, now = Date.now()) {
  const actor = active(actorId);
  if (!isApprover(actor)) return fail("Only an Admin can waive a checklist item.");
  if (key !== "return-assets") return fail("Only returning assets can be waived.");
  const n = noteCheck(reason, "Reason");
  if (n.error) return fail(n.error, "reason");
  const b = readItBox();
  const r = findReq(b, requestId);
  if (!r || r.type !== "offboarding" || !OPEN_STATUSES.includes(r.status)) return fail(`No open offboarding ${requestId}.`);
  const item = itemOf(r, key);
  if (item.done || item.waived) return fail("That item is already done.");
  item.waived = { by: actor.id, at: new Date(now).toISOString(), reason: n.value };
  pushTimeline(b, r.id, actor.id, "comment", `Checklist: return assets waived by the Admin: ${n.value}`, now);
  pushActivity(b, { actorId: actor.id, kind: "override", requestId: r.id, personId: r.subjectPersonId, override: true, summary: `Waived "return assets" for ${r.subjectPersonId}` }, now);
  if (!save(b)) return fail(SAVE_FAILED);
  logEvent(audit(actor.id, "it-override", r, `waived return-assets: ${n.value}`), now);
  return { ok: true, record: copy(r) };
}

// Done once approved and every item done or waived.
export function completeOffboarding(actorId, requestId, now = Date.now(), { override = null } = {}) {
  const g = gate(requestId, actorId, ["offboarding"], overrideText(override));
  if (!g.ok) return fail(g.error);
  const open = g.request.checklist.filter((c) => !c.done && !c.waived).map((c) => c.key);
  if (open.length) return fail(`Not finished yet: ${open.join(", ")}.`);
  closeExecuted(requestId, actorId, `Offboarding of ${g.request.subjectPersonId} completed`, overrideText(override), now);
  return { ok: true };
}