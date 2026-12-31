// data/asset-register/box.js (POLISH-2, step B): the stored box and its sample, the small helpers and an asset's state, worked out from its events
// Part of data/asset-register.js, which lists the whole and exports it: import from there, not from here.

import { getUser } from "../store.js";
import { hasPermission } from "../../config/roles.js";
import { pureBox } from "../places.js";
import { remove } from "../../core/storage.js";
import { employmentState } from "../employment-period.js";
import { buildImport, oldSource } from "../inventory-import.js";
import { ASSET_CATEGORIES } from "../asset-rules.js";

const KEY = "asset-register";

const AARAV = "EMP-1001";

export const NOTES_MAX = 500;

// ---------- the seed ----------
// AS2: the old site's inventory, imported (data/inventory-import.js: its 7 tagged assets with their history, and its 5 vendors; the same tags,
// ids and names; no purchase price or date, which the old data hasn't: "details missing"), plus three sample assets (marked sample) for
// the lifecycle states the old data lacks: a printer with full purchase details (so a depreciation shows) and past its service date, a
// retired laptop and a phone sold for scrap. None is held by anyone, so each person's assets are exactly the old register's. Rupees.
const SAMPLE_AT = (d) => `${d}T04:30:00.000Z`;   // 10:00 in India

function sample() {
  const imp = buildImport(oldSource());
  const { assets, events, maintenance, vendors } = imp;
  let fa = assets.length + 1, ev = events.length + 1, mr = maintenance.length + 1;
  const technova = vendors.find((v) => v.name === "TechNova Distributors")?.id ?? null;
  const taken = new Set(assets.map((a) => a.tag));
  const event = (assetId, kind, d, from, to, extra = {}) => events.push({ id: `AE-${ev++}`, assetId, kind, date: d, at: SAMPLE_AT(d), byId: AARAV, from, to, personId: null, condition: null,
    notes: "", maintenanceId: null, saleValue: null, sample: true, ...extra });
  const asset = (tag, name, category, makeModel, serial, purchaseDate, purchasePrice, vendorId, invoiceRef, warrantyUntil, usefulLifeYears, salvageValue, method = "slm") => {
    if (taken.has(tag)) return null;   // the old register already has this tag: it wins
    taken.add(tag);
    const id = `FA-${fa++}`;
    assets.push({ id, tag, tagEdited: false, name, category, makeModel, serial, purchaseDate, purchasePrice, vendorId, invoiceRef, warrantyUntil, usefulLifeYears, salvageValue,
      depreciationMethod: method, wdvRatePercent: ASSET_CATEGORIES[category].defaults.wdvRatePercent, locationId: "OFF-1", createdAt: SAMPLE_AT(purchaseDate), sample: true });
    event(id, "added", purchaseDate, null, "in-store");
    return id;
  };
  const issued = (id, d, personId, condition = "good") => id && event(id, "issued", d, "in-store", "assigned", { personId, condition });
  const returned = (id, d, personId, condition, notes = "") => id && event(id, "returned", d, "assigned", "in-store", { personId, condition, notes });

  const printer = asset("AST-0009", "HP LaserJet Pro printer", "printer", "HP LaserJet Pro M404dn", "PHBQK40412", "2023-06-12", 32500, technova, "TN/23-24/0301", "2024-06-11", 5, 1625);
  if (printer) {
    event(printer, "maintenance-opened", "2026-08-14", "in-store", "under-maintenance", { maintenanceId: `MR-${mr}` });
    event(printer, "maintenance-closed", "2026-08-16", "under-maintenance", "in-store", { maintenanceId: `MR-${mr}` });
    maintenance.push({ id: `MR-${mr++}`, assetId: printer, date: "2026-08-14", issue: "Paper jams; pick-up roller replaced", cost: 2400, vendorId: technova, nextServiceDue: "2026-11-14",
      status: "done", notes: "", openedBy: AARAV, closedOn: "2026-08-16", closedBy: AARAV, sample: true });
  }
  const old = asset("AST-0010", "Dell Latitude 5410", "laptop", "Dell Latitude 5410", "DL5410-1AB220", "2021-02-01", 62000, technova, "TN/20-21/0870", "2024-01-31", 3, 3100);
  issued(old, "2021-02-03", "EMP-1042");
  returned(old, "2024-07-03", "EMP-1042", "fair", "Replaced by a newer laptop");
  if (old) event(old, "retired", "2026-06-30", "in-store", "retired", { notes: "Past its useful life" });
  const sold = asset("AST-0011", "Redmi Note 10", "phone", "Xiaomi Redmi Note 10", "RN10-88341", "2021-05-10", 14999, technova, "TN/21-22/0101", "2022-05-09", 3, 749.95, "wdv");
  issued(sold, "2021-05-12", "EMP-1017");
  returned(sold, "2025-08-04", "EMP-1017", "poor", "Screen cracked; replaced");
  if (sold) {
    event(sold, "retired", "2025-09-30", "in-store", "retired", { notes: "Screen cracked, not worth repairing" });
    event(sold, "disposed", "2026-03-31", "retired", "disposed", { notes: "Sold for scrap", saleValue: 1500 });
  }

  const vendorNum = Math.max(0, ...vendors.map((v) => Number(String(v.id).replace(/^\D+-/, "")) || 0));
  return { next: { asset: fa, event: ev, maint: mr, vendor: vendorNum + 1 }, assets, events, maintenance, vendors, defaults: {} };
}

export const store = pureBox(KEY, 2, sample, (b) => b.next && ["asset", "event", "maint", "vendor"].every((k) => Number.isInteger(b.next[k]))
  && ["assets", "events", "maintenance", "vendors"].every((k) => Array.isArray(b[k])) && b.defaults && typeof b.defaults === "object");

export const registerBox = store;   // for data/inventory-migrate.js only (the import's merge); every other caller goes through the functions below

// ---------- small helpers ----------
export const copy = (v) => JSON.parse(JSON.stringify(v));

/** @returns {import("../types.js").Fail} */
export const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });

export const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";

export const officeDay = (now) => new Date(now + 330 * 60000).toISOString().slice(0, 10);

export const addDaysIso = (iso, k) => new Date(Date.parse(`${iso}T00:00:00Z`) + k * 86400000).toISOString().slice(0, 10);

export const active = (id) => { const u = id ? getUser(String(id)) : null; return u && u.status !== "inactive" ? u : null; };

export const holding = (id, permission) => { const u = active(id); return u && hasPermission(u, permission) ? u : null; };

export const can = (u, permission) => Boolean(u) && hasPermission(u, permission);

export const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, copy(o[k])]));

export const num = (id) => Number(String(id).replace(/^\D+-/, ""));

export function save(box) { return store.write(box); }

export function findAsset(box, idOrTag) {
  const key = String(idOrTag ?? "");
  return box.assets.find((a) => a.id === key) ?? box.assets.find((a) => a.tag.toLowerCase() === key.toLowerCase()) ?? null;
}

// Has this person left (inactive, or after their last working day or in a past period away, on this date)?
export const hasLeft = (person, on) => !person || person.status === "inactive" || employmentState(person, on) === "after";

// QA-FIX 48: has this person left (inactive, or past their last working day) on the office day? For the take-back dialog's words.
export const holderHasLeft = (personId, now = Date.now()) => Boolean(personId) && hasLeft(getUser(personId), officeDay(now));

// ---------- the state, from the events ----------
export const eventsOf = (box, assetId) => box.events.filter((e) => e.assetId === assetId).sort((a, b) => num(a.id) - num(b.id));

export function stateOf(box, assetId) {
  const evs = eventsOf(box, assetId);
  const last = evs.at(-1) ?? null;
  const status = last?.to ?? "in-store";
  const issue = status === "assigned" ? [...evs].reverse().find((e) => e.kind === "issued") : null;
  const retired = evs.find((e) => e.kind === "retired") ?? null;
  const disposed = evs.find((e) => e.kind === "disposed") ?? null;
  // The earliest day the next event may have: the purchase date, or the last event's (the "added" event carries the purchase date).
  const floor = evs.filter((e) => e.kind !== "added").reduce((d, e) => (e.date > d ? e.date : d), box.assets.find((a) => a.id === assetId)?.purchaseDate ?? "1990-01-01");
  return { status, holderId: issue?.personId ?? null, since: issue?.date ?? null, retired, disposed, floor, events: evs };
}

// Assignment rows: each issue with the return that ended it (none while held).
export function rowsOf(box, assetId) {
  const rows = [];
  for (const e of eventsOf(box, assetId)) {
    if (e.kind === "issued") rows.push({ assetId, personId: e.personId, from: e.date, to: null, issuedBy: e.byId, returnedTo: null, conditionAtIssue: e.condition,
      conditionAtReturn: null, notes: e.notes, returnNotes: null });
    if (e.kind === "returned" && rows.length && rows.at(-1).to === null) Object.assign(rows.at(-1), { to: e.date, returnedTo: e.byId, conditionAtReturn: e.condition, returnNotes: e.notes });
  }
  return rows;
}

// Throws away every change in this browser; the sample is read again.
export function resetAssetRegister() { remove(KEY); }