// data/asset-register/assets.js (POLISH-2, step B): writes: add and edit an asset, its missing details, its depreciation and the defaults
// Part of data/asset-register.js, which lists the whole and exports it: import from there, not from here.
/** @typedef {import("../types.js").Result} Result */

import { logEvent } from "../audit-trail.js";
import { getOffice } from "../offices-store.js";
import { toPaise, rupees } from "../depreciation.js";
import { dayText } from "../day-text.js";
import {
  text, isStockOnlyCategory, STOCK_ONLY_MESSAGE, ASSET_CATEGORIES, date as dateCheck, money, METHODS, lifeYears, percent, tagNumber, tagOf,
  TAG_PATTERN,
} from "../asset-rules.js";
import { fail, holding, can, store, officeDay, save, SAVE_FAILED, findAsset, stateOf, pick } from "./box.js";
import { defaultsIn, fullView } from "./reads.js";

// ---------- writes: assets ----------
const ASSET_FIELDS = ["name", "category", "makeModel", "serial", "purchaseDate", "purchasePrice", "vendorId", "invoiceRef", "warrantyUntil", "locationId"];

const DEP_FIELDS = ["depreciationMethod", "usefulLifeYears", "wdvRatePercent", "salvageValue"];

// Checks the asset's own fields (all of them when adding; those named when editing). -> { ok, fields } or a failure.
function assetFields(box, fields, today, current = null) {
  const out = {};
  const has = (k) => !current || k in fields;
  if (has("name")) {
    const r = text(fields.name, "Name", { min: 2, max: 80, required: true });
    if (r.error) return fail(r.error, "name");
    out.name = r.value;
  }
  if (has("category")) {
    if (isStockOnlyCategory(fields.category)) return fail(STOCK_ONLY_MESSAGE, "category");   // IT2: access cards are stock items
    if (!Object.hasOwn(ASSET_CATEGORIES, String(fields.category ?? ""))) return fail("Choose a category.", "category");
    out.category = fields.category;
  }
  if (has("makeModel")) {
    const r = text(fields.makeModel, "Make and model", { max: 80 });
    if (r.error) return fail(r.error, "makeModel");
    out.makeModel = r.value;
  }
  if (has("serial")) {
    const r = text(fields.serial, "Serial number", { max: 40 });
    if (r.error) return fail(r.error, "serial");
    if (r.value && box.assets.some((a) => a.id !== current?.id && a.serial && a.serial.toLowerCase() === r.value.toLowerCase())) return fail(`Serial number ${r.value} is already on the register.`, "serial");
    out.serial = r.value;
  }
  if (has("purchaseDate")) {
    const r = dateCheck(fields.purchaseDate, "Purchase date", { latest: today });
    if (r.error) return fail(r.error, "purchaseDate");
    out.purchaseDate = r.value;
  }
  if (has("purchasePrice")) {
    const r = money(fields.purchasePrice, "Purchase price");
    if (r.error) return fail(r.error, "purchasePrice");
    out.purchasePrice = r.value;
  }
  if (has("vendorId")) {
    const id = String(fields.vendorId ?? "").trim();
    const vendor = id ? box.vendors.find((x) => x.id === id) : null;
    if (id && !vendor) return fail("Choose a vendor from the list.", "vendorId");
    if (vendor && !vendor.active && vendor.id !== current?.vendorId) return fail(`${vendor.name} is inactive: choose an active vendor.`, "vendorId");
    out.vendorId = id || null;
  }
  if (has("invoiceRef")) {
    const r = text(fields.invoiceRef, "Invoice reference", { max: 40 });
    if (r.error) return fail(r.error, "invoiceRef");
    out.invoiceRef = r.value;
  }
  if (has("warrantyUntil")) {
    const r = dateCheck(fields.warrantyUntil, "Warranty end", { required: false });
    if (r.error) return fail(r.error, "warrantyUntil");
    out.warrantyUntil = r.value;
  }
  if (has("locationId")) {
    const office = getOffice(String(fields.locationId ?? ""));
    if (!office) return fail("Choose an office.", "locationId");
    if (office.active === false && office.id !== current?.locationId) return fail(`${office.name} is inactive: choose an active office.`, "locationId");
    out.locationId = office.id;
  }
  const purchaseDate = out.purchaseDate ?? current?.purchaseDate;
  const warranty = "warrantyUntil" in out ? out.warrantyUntil : current?.warrantyUntil;
  if (warranty && purchaseDate && warranty < purchaseDate) return fail("The warranty can't end before the purchase date.", "warrantyUntil");
  return { ok: true, fields: out };
}

// The depreciation fields (method, life, rate, salvage) against a price. -> { ok, fields } or a failure.
function depFields(fields, price, base) {
  const out = { ...base };
  if ("depreciationMethod" in fields) {
    if (!Object.hasOwn(METHODS, String(fields.depreciationMethod ?? ""))) return fail("Choose straight line or written-down value.", "depreciationMethod");
    out.depreciationMethod = fields.depreciationMethod;
  }
  if ("usefulLifeYears" in fields) {
    const r = lifeYears(fields.usefulLifeYears);
    if (r.error) return fail(r.error, "usefulLifeYears");
    out.usefulLifeYears = r.value;
  }
  if ("wdvRatePercent" in fields) {
    const r = percent(fields.wdvRatePercent, "Written-down value rate");
    if (r.error) return fail(r.error, "wdvRatePercent");
    out.wdvRatePercent = r.value;
  }
  if ("salvageValue" in fields) {
    const r = money(fields.salvageValue, "Salvage value");
    if (r.error) return fail(r.error, "salvageValue");
    out.salvageValue = r.value;
  }
  if (price != null && out.salvageValue != null && toPaise(out.salvageValue) > toPaise(price)) return fail("The salvage value can't be more than the purchase price.", "salvageValue");
  return { ok: true, fields: out };
}

// Adds an asset to the store. fields: ASSET_FIELDS (name, category, purchaseDate, purchasePrice and locationId required); the tag is given
// (AST-0013 ...). The method, life, rate and salvage come from the category's default (salvage: its percent of the price, to the paisa,
// half up) unless named, which needs depreciation:configure.
/**
 * Adds an asset to the register.
 * @returns {Result}
 */
export function addAsset(actorId, fields = {}, now = Date.now()) {
  const actor = holding(actorId, "assets:manage");
  if (!actor) return fail("You can't add assets.");
  const extra = Object.keys(fields ?? {}).filter((k) => !ASSET_FIELDS.includes(k) && !DEP_FIELDS.includes(k));
  if (extra.length) return fail(`These can't be set here: ${extra.join(", ")}.`);
  if (DEP_FIELDS.some((k) => k in fields) && !can(actor, "depreciation:configure")) return fail("You can't set an asset's depreciation: the category's default is used.");
  const box = store.read();
  const today = officeDay(now);
  const checked = assetFields(box, fields, today);
  if (!checked.ok) return checked;
  const f = checked.fields;
  const d = defaultsIn(box)[f.category];
  const salvage = rupees((toPaise(f.purchasePrice) * BigInt(Math.round(d.salvagePercent * 100)) * 2n + 10000n) / 20000n);
  const dep = depFields(fields, f.purchasePrice, { depreciationMethod: d.method, usefulLifeYears: d.usefulLifeYears, wdvRatePercent: d.wdvRatePercent, salvageValue: salvage });
  if (!dep.ok) return dep;
  const n = Math.max(box.next.asset - 1, ...box.assets.map((a) => tagNumber(a.tag) ?? 0)) + 1;
  let tag = tagOf(n);
  for (let k = n; box.assets.some((a) => a.tag === tag); k += 1) tag = tagOf(k + 1);
  const record = { id: `FA-${box.next.asset}`, tag, tagEdited: false, ...f, ...dep.fields, createdAt: new Date(now).toISOString() };
  box.assets.push(record);
  box.next.asset += 1;
  pushEvent(box, record.id, "added", f.purchaseDate, actor.id, null, "in-store", {}, now);
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "asset-added", detail: `${record.tag} (${record.id}): ${record.name}` }, now);
  return { ok: true, record: fullView(box, record, can(actor, "assets:view-values")) };
}

export function pushEvent(box, assetId, kind, d, byId, from, to, extra, now) {
  box.events.push({ id: `AE-${box.next.event}`, assetId, kind, date: d, at: new Date(now).toISOString(), byId, from, to, personId: null, condition: null, notes: "",
    maintenanceId: null, saleValue: null, ...extra });
  box.next.event += 1;
}

// Edits an asset's own fields (ASSET_FIELDS, and the tag once). The price needs assets:view-values too; the purchase date can change only
// until anything has happened to the asset. A disposed asset can't be edited.
/**
 * Changes an asset's details.
 * @returns {Result}
 */
export function editAsset(actorId, assetId, changes = {}, now = Date.now()) {
  const actor = holding(actorId, "assets:manage");
  if (!actor) return fail("You can't edit assets.");
  const extra = Object.keys(changes ?? {}).filter((k) => !ASSET_FIELDS.includes(k) && k !== "tag");
  if (extra.length) return fail(`These can't be changed here: ${extra.join(", ")}.`);
  if ("purchasePrice" in changes && !can(actor, "assets:view-values")) return fail("You can't change an asset's price.", "purchasePrice");
  const box = store.read();
  const a = findAsset(box, assetId);
  if (!a) return fail(`No asset ${assetId}.`);
  const s = stateOf(box, a.id);
  if (s.status === "disposed") return fail(`${a.tag} has been disposed of and can't be edited.`);
  const today = officeDay(now);
  const checked = assetFields(box, changes, today, a);
  if (!checked.ok) return checked;
  const f = checked.fields;
  if ("purchaseDate" in f && f.purchaseDate !== a.purchaseDate) {
    if (a.purchaseDate != null && s.events.some((e) => e.kind !== "added")) return fail(`${a.tag}'s purchase date can't change now: it has been issued, maintained or retired since.`, "purchaseDate");
    // AS2: adding a missing purchase date (an imported asset): not after the first day anything was recorded on it
    const firstDated = s.events.filter((e) => e.kind !== "added" && e.date).map((e) => e.date).sort()[0];
    if (a.purchaseDate == null && firstDated && f.purchaseDate > firstDated) return fail(`The purchase date can't be after ${dayText(firstDated)}, when ${a.tag} was first used.`, "purchaseDate");
  }
  if ("purchasePrice" in f && a.salvageValue != null && toPaise(a.salvageValue) > toPaise(f.purchasePrice)) return fail("The price can't be below the salvage value: change the salvage value first.", "purchasePrice");
  // AS2: an asset with no salvage value yet (an imported one) takes its category's default percent of the price, as a new asset does
  if ("purchasePrice" in f && a.salvageValue == null) f.salvageValue = rupees((toPaise(f.purchasePrice) * BigInt(Math.round(defaultsIn(box)[a.category].salvagePercent * 100)) * 2n + 10000n) / 20000n);
  if ("tag" in changes) {
    const tag = String(changes.tag ?? "").trim().toUpperCase();
    if (tag !== a.tag) {
      if (a.tagEdited) return fail(`${a.tag}'s tag has already been changed once.`, "tag");
      if (!TAG_PATTERN.test(tag)) return fail("A tag is 3 to 20 capital letters, digits and dashes.", "tag");
      if (box.assets.some((x) => x.id !== a.id && x.tag.toLowerCase() === tag.toLowerCase())) return fail(`Tag ${tag} is already in use.`, "tag");
      f.tag = tag;
      f.tagEdited = true;
    }
  }
  const changed = Object.keys(f).filter((k) => k !== "tagEdited" && JSON.stringify(a[k]) !== JSON.stringify(f[k]));
  if (!changed.length) return { ok: true, record: fullView(box, a, can(actor, "assets:view-values")) };
  const oldTag = a.tag;
  Object.assign(a, f);
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "asset-changed", detail: `${oldTag}${f.tag && f.tag !== oldTag ? ` -> ${f.tag}` : ""}: ${changed.join(", ")}` }, now);
  return { ok: true, record: fullView(box, a, can(actor, "assets:view-values")) };
}

// IT2 (ruling B4): the assets that still lack details the old register never had. Each of the four fields is its own flag: completing one removes
// it (the "Details missing" label itself goes once the purchase date and price are both there). Only imported assets, for assets:manage.
export const DETAIL_FIELDS = ["purchaseDate", "purchasePrice", "vendorId", "serial"];

const blankField = (a, k) => a[k] == null || String(a[k]).trim() === "";

export function detailsToComplete(viewerId) {
  const v = holding(viewerId, "assets:manage");
  if (!v) return [];
  const box = store.read();
  const mayPrice = can(v, "assets:view-values");
  return box.assets.filter((a) => a.imported && stateOf(box, a.id).status !== "disposed")
    .map((a) => ({ id: a.id, tag: a.tag, name: a.name, category: a.category, status: stateOf(box, a.id).status, missing: DETAIL_FIELDS.filter((k) => blankField(a, k)), mayPrice }))
    .filter((x) => x.missing.length).sort((x, y) => x.tag.localeCompare(y.tag));
}

// Fills in the missing ones among the four fields, checked as AS1's Edit checks them (the price also needs assets:view-values). A field
// that is already filled is refused: change it with Edit.
export function completeDetails(actorId, assetId, fields = {}, now = Date.now()) {
  const actor = holding(actorId, "assets:manage");
  if (!actor) return fail("You can't complete asset details.");
  const keys = Object.keys(fields ?? {});
  const extra = keys.filter((k) => !DETAIL_FIELDS.includes(k));
  if (extra.length) return fail(`These can't be set here: ${extra.join(", ")}.`);
  const box = store.read();
  const a = findAsset(box, assetId);
  if (!a) return fail(`No asset ${assetId}.`);
  const given = keys.filter((k) => String(fields[k] ?? "").trim() !== "");
  if (!given.length) return fail("Fill in at least one of the missing details.");
  const filled = given.filter((k) => !blankField(a, k));
  if (filled.length) return fail(`${filled.join(", ")} ${filled.length > 1 ? "are" : "is"} already filled in: use Edit to change ${filled.length > 1 ? "them" : "it"}.`, filled[0]);
  const res = editAsset(actorId, a.id, Object.fromEntries(given.map((k) => [k, fields[k]])), now);
  if (!res.ok) return res;
  const after = store.read().assets.find((x) => x.id === a.id);
  return { ...res, missing: DETAIL_FIELDS.filter((k) => blankField(after, k)) };
}

// An asset's own method, life, rate and salvage value (depreciation:configure). Not for a disposed asset.
export function setAssetDepreciation(actorId, assetId, changes = {}, now = Date.now()) {
  const actor = holding(actorId, "depreciation:configure");
  if (!actor) return fail("You can't change depreciation settings.");
  const extra = Object.keys(changes ?? {}).filter((k) => !DEP_FIELDS.includes(k));
  if (extra.length) return fail(`These can't be changed here: ${extra.join(", ")}.`);
  const box = store.read();
  const a = findAsset(box, assetId);
  if (!a) return fail(`No asset ${assetId}.`);
  if (stateOf(box, a.id).status === "disposed") return fail(`${a.tag} has been disposed of: its depreciation is closed.`);
  const dep = depFields(changes, a.purchasePrice, pick(a, DEP_FIELDS));
  if (!dep.ok) return dep;
  const changed = DEP_FIELDS.filter((k) => a[k] !== dep.fields[k]);
  if (!changed.length) return { ok: true, record: fullView(box, a, can(actor, "assets:view-values")) };
  Object.assign(a, dep.fields);
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "depreciation-changed", detail: `${a.tag}: ${changed.join(", ")}` }, now);
  return { ok: true, record: fullView(box, a, can(actor, "assets:view-values")) };
}

// The company default for a category (depreciation:configure): { method, usefulLifeYears, wdvRatePercent, salvagePercent }, any of them.
// Assets added afterwards take it; existing assets keep their own.
export function setDepreciationDefault(actorId, category, changes = {}, now = Date.now()) {
  const actor = holding(actorId, "depreciation:configure");
  if (!actor) return fail("You can't change depreciation settings.");
  if (!Object.hasOwn(ASSET_CATEGORIES, String(category ?? ""))) return fail("Choose a category.", "category");
  const KEYS = ["method", "usefulLifeYears", "wdvRatePercent", "salvagePercent"];
  const extra = Object.keys(changes ?? {}).filter((k) => !KEYS.includes(k));
  if (extra.length) return fail(`These can't be changed here: ${extra.join(", ")}.`);
  const box = store.read();
  const next = { ...defaultsIn(box)[category] };
  if ("method" in changes) {
    if (!Object.hasOwn(METHODS, String(changes.method ?? ""))) return fail("Choose straight line or written-down value.", "method");
    next.method = changes.method;
  }
  if ("usefulLifeYears" in changes) {
    const r = lifeYears(changes.usefulLifeYears);
    if (r.error) return fail(r.error, "usefulLifeYears");
    next.usefulLifeYears = r.value;
  }
  for (const [k, label] of [["wdvRatePercent", "Written-down value rate"], ["salvagePercent", "Salvage value"]]) {
    if (!(k in changes)) continue;
    const r = percent(changes[k], label);
    if (r.error) return fail(r.error, k);
    next[k] = r.value;
  }
  const before = defaultsIn(box)[category];
  const changed = KEYS.filter((k) => before[k] !== next[k]);
  if (!changed.length) return { ok: true, defaults: next };
  box.defaults[category] = next;
  if (!save(box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, kind: "depreciation-changed", detail: `default for ${category}: ${changed.join(", ")}` }, now);
  return { ok: true, defaults: { ...next } };
}