// data/asset-register/vendors.js (POLISH-2, step B): writes: vendors
// Part of data/asset-register.js, which lists the whole and exports it: import from there, not from here.

import { logEvent } from "../audit-trail.js";
import { text, phoneOk, EMAIL, GSTIN } from "../asset-rules.js";
import { fail, holding, store, save, SAVE_FAILED, copy } from "./box.js";

// ---------- writes: vendors ----------
const VENDOR_FIELDS = ["name", "contactPerson", "phone", "email", "gstin", "address", "supplies", "terms"];   // AS2: supplies and terms came with the old register

function vendorFields(box, fields, current = null) {
  const out = {};
  const has = (k) => !current || k in fields;
  if (has("name")) {
    const r = text(fields.name, "Name", { min: 2, max: 80, required: true });
    if (r.error) return fail(r.error, "name");
    if (box.vendors.some((x) => x.id !== current?.id && x.name.toLowerCase() === r.value.toLowerCase())) return fail(`There is already a vendor called ${r.value}.`, "name");
    out.name = r.value;
  }
  if (has("contactPerson")) {
    const r = text(fields.contactPerson, "Contact person", { max: 80 });
    if (r.error) return fail(r.error, "contactPerson");
    out.contactPerson = r.value;
  }
  if (has("phone")) {
    const r = text(fields.phone, "Phone", { max: 20 });
    if (r.error) return fail(r.error, "phone");
    if (r.value && !phoneOk(r.value)) return fail("Enter a phone number of 10 to 15 digits (spaces, dashes and a leading + are fine).", "phone");
    out.phone = r.value;
  }
  if (has("email")) {
    const r = text(fields.email, "Email", { max: 120 });
    if (r.error) return fail(r.error, "email");
    if (r.value && !EMAIL.test(r.value)) return fail("Enter a valid email address.", "email");
    out.email = r.value;
  }
  if (has("gstin")) {
    const g = String(fields.gstin ?? "").trim().toUpperCase();
    if (g && !GSTIN.test(g)) return fail("Enter a valid GSTIN: 15 characters, like 06AABCT4821M1Z7.", "gstin");
    out.gstin = g || null;
  }
  if (has("address")) {
    const r = text(fields.address, "Address", { max: 200 });
    if (r.error) return fail(r.error, "address");
    out.address = r.value;
  }
  for (const [k, label] of [["supplies", "Supplies"], ["terms", "Payment terms"]]) {
    if (!(k in fields)) continue;
    const r = text(fields[k], label, { max: 120 });
    if (r.error) return fail(r.error, k);
    out[k] = r.value;
  }
  return { ok: true, fields: out };
}

const vendorWriter = (actorId) => holding(actorId, "vendors:manage");

export function addVendor(actorId, fields = {}, now = Date.now()) {
  const actor = vendorWriter(actorId);
  if (!actor) return fail("You can't add vendors.");
  const extra = Object.keys(fields ?? {}).filter((k) => !VENDOR_FIELDS.includes(k));
  if (extra.length) return fail(`These can't be set here: ${extra.join(", ")}.`);
  const box = store.read();
  const checked = vendorFields(box, fields);
  if (!checked.ok) return checked;
  const record = { id: `VEN-${box.next.vendor}`, supplies: "", terms: "", ...checked.fields, active: true, onHold: false };
  box.vendors.push(record);
  box.next.vendor += 1;
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "vendor-added", detail: `${record.id}: ${record.name}` }, now);
  return { ok: true, record: copy(record) };
}

export function updateVendor(actorId, vendorId, changes = {}, now = Date.now()) {
  const actor = vendorWriter(actorId);
  if (!actor) return fail("You can't change vendors.");
  const extra = Object.keys(changes ?? {}).filter((k) => !VENDOR_FIELDS.includes(k));
  if (extra.length) return fail(`These can't be changed here: ${extra.join(", ")}.`);
  const box = store.read();
  const record = box.vendors.find((x) => x.id === vendorId);
  if (!record) return fail(`No vendor ${vendorId}.`);
  const checked = vendorFields(box, changes, record);
  if (!checked.ok) return checked;
  const changed = Object.keys(checked.fields).filter((k) => record[k] !== checked.fields[k]);
  if (!changed.length) return { ok: true, record: copy(record) };
  Object.assign(record, checked.fields);
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "vendor-changed", detail: `${record.id}: ${changed.join(", ")}` }, now);
  return { ok: true, record: copy(record) };
}

// Deactivates (active false: no new asset or maintenance record may name it) or reactivates a vendor.
export function setVendorActive(actorId, vendorId, isActive, now = Date.now()) {
  const actor = vendorWriter(actorId);
  if (!actor) return fail("You can't change vendors.");
  if (typeof isActive !== "boolean") return fail("Say whether the vendor is active.");
  const box = store.read();
  const record = box.vendors.find((x) => x.id === vendorId);
  if (!record) return fail(`No vendor ${vendorId}.`);
  if (record.active === isActive) return { ok: true, record: copy(record) };
  record.active = isActive;
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "vendor-changed", detail: `${record.id}: ${isActive ? "reactivated" : "deactivated"}` }, now);
  return { ok: true, record: copy(record) };
}

// Deletes a vendor nothing names; one an asset or a maintenance record names is refused (deactivate it instead).
export function deleteVendor(actorId, vendorId, now = Date.now()) {
  const actor = vendorWriter(actorId);
  if (!actor) return fail("You can't delete vendors.");
  const box = store.read();
  const index = box.vendors.findIndex((x) => x.id === vendorId);
  if (index === -1) return fail(`No vendor ${vendorId}.`);
  const uses = box.assets.filter((a) => a.vendorId === vendorId).length + box.maintenance.filter((r) => r.vendorId === vendorId).length;
  if (uses) return fail(`${box.vendors[index].name} is named on ${uses} ${uses === 1 ? "record" : "records"}: deactivate it instead.`);
  const [gone] = box.vendors.splice(index, 1);
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "vendor-removed", detail: `${gone.id}: ${gone.name}` }, now);
  return { ok: true, record: copy(gone) };
}