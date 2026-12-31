// data/asset-register/lifecycle.js (POLISH-2, step B): writes: issue, return, maintenance, retire and dispose
// Part of data/asset-register.js, which lists the whole and exports it: import from there, not from here.
/** @typedef {import("../types.js").Result} Result */

import { getUser } from "../store.js";
import { logEvent } from "../audit-trail.js";
import { dayText } from "../day-text.js";
import { moveRefusal, date as dateCheck, text, CONDITIONS, money } from "../asset-rules.js";
import { holding, fail, store, findAsset, stateOf, officeDay, NOTES_MAX, hasLeft, save, SAVE_FAILED, can } from "./box.js";
import { fullView, maintView } from "./reads.js";
import { pushEvent } from "./assets.js";

// ---------- writes: the lifecycle ----------
// Checks a lifecycle step: the permission, the asset, the move (asset-rules.js TRANSITIONS) and the date (a real day, not in the future, not
// before the purchase or the asset's last event). -> { ok, actor, box, a, s, day } or a failure.
function step(actorId, permission, assetId, to, d, now, label) {
  const actor = holding(actorId, permission);
  if (!actor) return fail(`You can't ${label} assets.`);
  const box = store.read();
  const a = findAsset(box, assetId);
  if (!a) return fail(`No asset ${assetId}.`);
  const s = stateOf(box, a.id);
  const refusal = moveRefusal(a.tag, s.status, to);
  if (refusal) return fail(refusal);
  const today = officeDay(now);
  const r = dateCheck(d ?? today, "Date", { latest: today, earliest: s.floor });
  if (r.error) return fail(r.error, "date");
  return { ok: true, actor, box, a, s, day: r.value };
}

const notesOf = (value, label = "Notes") => text(value, label, { max: NOTES_MAX });

// Issues an asset in the store to a person. fields: { personId, date (default today), condition (good, fair or poor), notes }.
/**
 * Gives an asset to a person.
 * @returns {Result}
 */
export function issueAsset(actorId, assetId, fields = {}, now = Date.now()) {
  const st = step(actorId, "assets:issue", assetId, "assigned", fields.date, now, "issue");
  if (!st.ok) return st;
  const person = getUser(String(fields.personId ?? ""));
  if (!person) return fail("Choose a person from the list.", "personId");
  if (hasLeft(person, st.day)) return fail(`${person.name} has left and can't be issued an asset.`, "personId");
  if (!Object.hasOwn(CONDITIONS, String(fields.condition ?? ""))) return fail("Choose its condition at issue.", "condition");
  const notes = notesOf(fields.notes);
  if (notes.error) return fail(notes.error, "notes");
  pushEvent(st.box, st.a.id, "issued", st.day, st.actor.id, "in-store", "assigned", { personId: person.id, condition: fields.condition, notes: notes.value }, now);
  if (!save(st.box)) return fail(SAVE_FAILED);
  logEvent({ actorId: st.actor.id, userId: person.id, kind: "asset-issued", detail: `${st.a.tag}: issued to ${person.id}, ${fields.condition}` }, now);
  return { ok: true, record: fullView(st.box, st.a, can(st.actor, "assets:view-values")) };
}

// Takes an issued asset back into the store (also from someone who has left). fields: { date, condition, notes }.
/**
 * Takes an asset back into the store.
 * @returns {Result}
 */
export function returnAsset(actorId, assetId, fields = {}, now = Date.now()) {
  const st = step(actorId, "assets:issue", assetId, "in-store", fields.date, now, "take back");
  if (!st.ok) return st;
  if (st.s.status !== "assigned") return fail(`${st.a.tag} isn't issued to anyone.`);
  if (!Object.hasOwn(CONDITIONS, String(fields.condition ?? ""))) return fail("Choose its condition on return.", "condition");
  const notes = notesOf(fields.notes);
  if (notes.error) return fail(notes.error, "notes");
  const holder = st.s.holderId;
  pushEvent(st.box, st.a.id, "returned", st.day, st.actor.id, "assigned", "in-store", { personId: holder, condition: fields.condition, notes: notes.value }, now);
  if (!save(st.box)) return fail(SAVE_FAILED);
  logEvent({ actorId: st.actor.id, userId: holder, kind: "asset-returned", detail: `${st.a.tag}: returned by ${holder}, ${fields.condition}` }, now);
  return { ok: true, record: fullView(st.box, st.a, can(st.actor, "assets:view-values")) };
}

// Opens a maintenance record and moves the asset (in the store) to under maintenance. fields: { date, issue (required), cost (0 or more),
// vendorId, nextServiceDue (after date), notes }.
export function openMaintenance(actorId, assetId, fields = {}, now = Date.now()) {
  const st = step(actorId, "assets:maintain", assetId, "under-maintenance", fields.date, now, "maintain");
  if (!st.ok) return st;
  const checked = maintFields(st.box, fields, st.day);
  if (!checked.ok) return checked;
  const record = { id: `MR-${st.box.next.maint}`, assetId: st.a.id, date: st.day, ...checked.fields, status: "open", openedBy: st.actor.id, closedOn: null, closedBy: null };
  st.box.maintenance.push(record);
  st.box.next.maint += 1;
  pushEvent(st.box, st.a.id, "maintenance-opened", st.day, st.actor.id, "in-store", "under-maintenance", { maintenanceId: record.id }, now);
  if (!save(st.box)) return fail(SAVE_FAILED);
  logEvent({ actorId: st.actor.id, kind: "asset-maintenance-opened", detail: `${st.a.tag}: ${record.id}` }, now);
  return { ok: true, record: maintView(record, can(st.actor, "assets:view-values")) };
}

function maintFields(box, fields, day, current = null) {
  const out = {};
  if (!current) {
    const issue = text(fields.issue, "Issue", { min: 3, max: 200, required: true });
    if (issue.error) return fail(issue.error, "issue");
    out.issue = issue.value;
    const vendorId = String(fields.vendorId ?? "").trim();
    const vendor = vendorId ? box.vendors.find((x) => x.id === vendorId) : null;
    if (vendorId && !vendor) return fail("Choose a vendor from the list.", "vendorId");
    if (vendor && !vendor.active) return fail(`${vendor.name} is inactive: choose an active vendor.`, "vendorId");
    out.vendorId = vendorId || null;
  }
  if (!current || "cost" in fields) {
    const cost = money(fields.cost ?? 0, "Cost");
    if (cost.error) return fail(cost.error, "cost");
    out.cost = cost.value;
  }
  if (!current || "nextServiceDue" in fields) {
    const due = dateCheck(fields.nextServiceDue, "Next service", { required: false });
    if (due.error) return fail(due.error, "nextServiceDue");
    if (due.value && due.value <= day) return fail(`The next service must be after ${dayText(day)}.`, "nextServiceDue");
    out.nextServiceDue = due.value;
  }
  if (!current || "notes" in fields) {
    const notes = notesOf(fields.notes);
    if (notes.error) return fail(notes.error, "notes");
    out.notes = current && notes.value ? (current.notes ? `${current.notes}\n${notes.value}` : notes.value) : notes.value || current?.notes || "";
  }
  return { ok: true, fields: out };
}

// Closes an open maintenance record and brings the asset back to the store. fields: { date (not before the record's), cost, nextServiceDue
// (after the record's date), notes (added to the record's) }.
export function closeMaintenance(actorId, recordId, fields = {}, now = Date.now()) {
  const actor = holding(actorId, "assets:maintain");
  if (!actor) return fail("You can't maintain assets.");
  const box0 = store.read();
  const record0 = box0.maintenance.find((r) => r.id === recordId);
  if (!record0) return fail(`No maintenance record ${recordId}.`);
  if (record0.status !== "open") return fail(`${recordId} is already closed.`);
  const st = step(actorId, "assets:maintain", record0.assetId, "in-store", fields.date, now, "maintain");
  if (!st.ok) return st;
  if (st.s.status !== "under-maintenance") return fail(`${st.a.tag} isn't under maintenance.`);
  const record = st.box.maintenance.find((r) => r.id === recordId);
  const checked = maintFields(st.box, fields, record.date, record);
  if (!checked.ok) return checked;
  Object.assign(record, checked.fields, { status: "done", closedOn: st.day, closedBy: st.actor.id });
  pushEvent(st.box, st.a.id, "maintenance-closed", st.day, st.actor.id, "under-maintenance", "in-store", { maintenanceId: record.id }, now);
  if (!save(st.box)) return fail(SAVE_FAILED);
  logEvent({ actorId: st.actor.id, kind: "asset-maintenance-closed", detail: `${st.a.tag}: ${record.id}` }, now);
  return { ok: true, record: maintView(record, can(st.actor, "assets:view-values")) };
}

// Retires an asset in the store. fields: { date, reason (3-200 characters) }.
/**
 * Retires an asset.
 * @returns {Result}
 */
export function retireAsset(actorId, assetId, fields = {}, now = Date.now()) {
  const st = step(actorId, "assets:manage", assetId, "retired", fields.date, now, "retire");
  if (!st.ok) return st;
  const reason = text(fields.reason, "Reason", { min: 3, max: 200, required: true });
  if (reason.error) return fail(reason.error, "reason");
  pushEvent(st.box, st.a.id, "retired", st.day, st.actor.id, "in-store", "retired", { notes: reason.value }, now);
  if (!save(st.box)) return fail(SAVE_FAILED);
  logEvent({ actorId: st.actor.id, kind: "asset-retired", detail: `${st.a.tag}` }, now);
  return { ok: true, record: fullView(st.box, st.a, can(st.actor, "assets:view-values")) };
}

// Disposes of a retired asset. fields: { date (not before it was retired), reason (3-200 characters), saleValue (optional, 0 or more) }.
// Depreciation stops on the disposal date; the book value then and the gain or loss are worked out, never stored.
export function disposeAsset(actorId, assetId, fields = {}, now = Date.now()) {
  const st = step(actorId, "assets:manage", assetId, "disposed", fields.date, now, "dispose of");
  if (!st.ok) return st;
  const reason = text(fields.reason, "Reason", { min: 3, max: 200, required: true });
  if (reason.error) return fail(reason.error, "reason");
  const given = fields.saleValue !== undefined && fields.saleValue !== null && fields.saleValue !== "";
  const sale = given ? money(fields.saleValue, "Sale value") : { value: null };
  if (sale.error) return fail(sale.error, "saleValue");
  pushEvent(st.box, st.a.id, "disposed", st.day, st.actor.id, "retired", "disposed", { notes: reason.value, saleValue: sale.value }, now);
  if (!save(st.box)) return fail(SAVE_FAILED);
  logEvent({ actorId: st.actor.id, kind: "asset-disposed", detail: `${st.a.tag}${given ? " (sold)" : " (written off)"}` }, now);
  return { ok: true, record: fullView(st.box, st.a, can(st.actor, "assets:view-values")) };
}