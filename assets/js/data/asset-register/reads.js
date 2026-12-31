// data/asset-register/reads.js (POLISH-2, step B): what each viewer may see, and every read
// Part of data/asset-register.js, which lists the whole and exports it: import from there, not from here.
/** @typedef {import("../types.js").Asset} Asset */

import { getUser, leavingDate } from "../store.js";
import { disposalFigures, depreciation } from "../depreciation.js";
import { ASSET_CATEGORIES } from "../asset-rules.js";
import { eventsOf, stateOf, pick, rowsOf, can, active, store, findAsset, holding, fail, num, officeDay, addDaysIso, hasLeft, copy } from "./box.js";

// ---------- what a viewer gets ----------
const BASE = ["id", "tag", "name", "category", "makeModel", "serial", "purchaseDate", "vendorId", "invoiceRef", "warrantyUntil", "locationId", "storeRoom"];

// AS2: the last condition anyone recorded on its lifecycle (issue, return, or the import of the old register); null when none
const conditionOf = (box, assetId) => [...eventsOf(box, assetId)].reverse().find((e) => e.condition)?.condition ?? null;

// AS2: an imported asset has no purchase date or price until someone adds them (the old register had none)
const missingDetails = (a) => a.purchaseDate == null || a.purchasePrice == null;

export const VALUE_FIELDS = ["purchasePrice", "salvageValue", "usefulLifeYears", "depreciationMethod", "wdvRatePercent"];

const OWN = ["id", "tag", "name", "category", "makeModel", "serial", "warrantyUntil", "locationId"];

const paramsOf = (a, disposalDate = null) => ({ cost: a.purchasePrice, salvage: a.salvageValue, purchaseDate: a.purchaseDate, method: a.depreciationMethod,
  usefulLifeYears: a.usefulLifeYears, wdvRatePercent: a.wdvRatePercent, disposalDate });

export function fullView(box, a, values) {
  const s = stateOf(box, a.id);
  const out = { ...pick(a, BASE), status: s.status, holderId: s.holderId, since: s.since, condition: conditionOf(box, a.id), detailsMissing: missingDetails(a), imported: Boolean(a.imported), sample: Boolean(a.sample) };
  if (s.retired) Object.assign(out, { retiredOn: s.retired.date, retireReason: s.retired.notes });
  if (s.disposed) Object.assign(out, { disposedOn: s.disposed.date, disposalReason: s.disposed.notes });
  if (values) {
    Object.assign(out, pick(a, VALUE_FIELDS));
    if (s.disposed) {
      const f = disposalFigures(paramsOf(a), s.disposed.date, s.disposed.saleValue ?? 0);
      if (f.ok) Object.assign(out, { saleValue: f.saleValue, bookValueAtDisposal: f.bookValue, gainOrLoss: f.gainOrLoss });
    }
  }
  return out;
}

function ownView(box, a, viewerId) {
  const s = stateOf(box, a.id);
  const heldByYou = s.status === "assigned" && s.holderId === viewerId;
  return { ...pick(a, OWN), heldByYou, since: heldByYou ? s.since : null, condition: heldByYou ? conditionOf(box, a.id) : null, sample: Boolean(a.sample), assignments: rowsOf(box, a.id).filter((r) => r.personId === viewerId) };
}

const everHeld = (box, assetId, personId) => box.events.some((e) => e.assetId === assetId && e.kind === "issued" && e.personId === personId);

// What this viewer gets for this asset, or null.
function viewFor(box, v, a) {
  if (!v || !a) return null;
  if (can(v, "assets:view-all")) return fullView(box, a, can(v, "assets:view-values"));
  if (can(v, "assets:view-own") && everHeld(box, a.id, v.id)) return ownView(box, a, v.id);
  return null;
}

export const maintView = (r, values) => {
  const out = pick(r, ["id", "assetId", "date", "issue", "vendorId", "nextServiceDue", "status", "notes", "openedBy", "closedOn", "closedBy"]);
  if (values) out.cost = r.cost;
  out.sample = Boolean(r.sample);
  out.imported = Boolean(r.imported);
  return out;
};

// ---------- reads ----------
// Every asset the viewer may see, by tag; filters: status, category.
/**
 * The assets the viewer may see, by status and category.
 * @param {string} viewerId
 * @param {{ status?: string|null, category?: string|null }} [filter]
 * @returns {Asset[]}
 */
export function listAssets(viewerId, { status = null, category = null } = {}) {
  const v = active(viewerId);
  const box = store.read();
  return box.assets.map((a) => viewFor(box, v, a)).filter(Boolean)
    .filter((a) => (!status || a.status === status) && (!category || a.category === category))
    .sort((a, b) => a.tag.localeCompare(b.tag, "en", { numeric: true }));
}

export function getAssetFor(viewerId, idOrTag) {
  const box = store.read();
  return viewFor(box, active(viewerId), findAsset(box, idOrTag));
}

// Who held the asset, from when to when: every row for assets:view-all; the viewer's own rows for an asset they held; else [].
export function assignmentHistory(viewerId, assetId) {
  const v = active(viewerId);
  const box = store.read();
  const a = findAsset(box, assetId);
  if (!v || !a) return [];
  const rows = rowsOf(box, a.id);
  if (can(v, "assets:view-all")) return rows;
  return can(v, "assets:view-own") ? rows.filter((r) => r.personId === v.id) : [];
}

// OX1: how many assets the register shows with this person now: a count only (no asset is named), for data/exits.js's asset-return task.
export const assetsHeldBy = (personId) => { const box = store.read(); return box.assets.filter((a) => { const s = stateOf(box, a.id); return s.status === "assigned" && s.holderId === personId; }).length; };

// FT1: for data/exit-recovery.js (an exit plan's asset recovery; that module checks who may read it): the assets the person holds now, and the
// ones they handed back on or after `since` (the day they resigned), with the tag, name and category; never a value.
export function recoveryRowsOf(personId, since = null) {
  const box = store.read(), held = [], back = [];
  for (const a of box.assets) {
    const s = stateOf(box, a.id);
    if (s.status === "assigned" && s.holderId === personId) { held.push({ assetId: a.id, tag: a.tag, name: a.name, category: a.category, since: s.since }); continue; }
    const r = since ? rowsOf(box, a.id).filter((x) => x.personId === personId && x.to && x.to >= since).at(-1) : null;
    if (r) back.push({ assetId: a.id, tag: a.tag, name: a.name, category: a.category, date: r.to, byId: r.returnedTo, condition: r.conditionAtReturn });
  }
  const byTag = (x, y) => x.tag.localeCompare(y.tag, "en", { numeric: true });
  return { held: held.sort(byTag), back: back.sort(byTag) };
}

// Every asset a person has held, newest first, with the tag: for the person themself, or assets:view-all.
export function assignmentsOf(viewerId, personId) {
  const v = active(viewerId);
  if (!v || !(can(v, "assets:view-all") || (v.id === personId && can(v, "assets:view-own")))) return [];
  const box = store.read();
  return box.assets.flatMap((a) => rowsOf(box, a.id).filter((r) => r.personId === personId).map((r) => ({ ...r, tag: a.tag, name: a.name })))
    .sort((a, b) => (b.from ?? "").localeCompare(a.from ?? "") || b.tag.localeCompare(a.tag));   // AS2: an imported row may have no start date
}

// The asset's lifecycle, oldest first (assets:view-all); a sale value only for assets:view-values.
export function assetEvents(viewerId, assetId) {
  const v = active(viewerId);
  if (!can(v, "assets:view-all")) return [];
  const box = store.read();
  const a = findAsset(box, assetId);
  if (!a) return [];
  const values = can(v, "assets:view-values");
  return eventsOf(box, a.id).map((e) => {
    const out = pick(e, ["id", "assetId", "kind", "date", "at", "byId", "from", "to", "personId", "condition", "notes", "maintenanceId"]);
    if (values && e.saleValue !== null) out.saleValue = e.saleValue;
    return out;
  });
}

// The depreciation on a date (assets:view-values only): data/depreciation.js's answer, stopped at the disposal date for a disposed asset.
export function depreciationOf(viewerId, assetId, asOf, opts = {}) {
  if (!holding(viewerId, "assets:view-values")) return fail("You can't see asset values.");
  const box = store.read();
  const a = findAsset(box, assetId);
  if (!a) return fail(`No asset ${assetId}.`);
  if (missingDetails(a)) return { ok: false, error: `${a.tag} has no purchase date or price yet: add them to see its depreciation.`, code: "details-missing" };
  const s = stateOf(box, a.id);
  return depreciation(paramsOf(a, s.disposed?.date ?? null), asOf, opts);
}

const seesUpkeep = (v) => can(v, "assets:view-all") || can(v, "assets:maintain");

export function maintenanceOf(viewerId, assetId) {
  const v = active(viewerId);
  if (!seesUpkeep(v)) return [];
  const box = store.read();
  const a = findAsset(box, assetId);
  const values = can(v, "assets:view-values");
  return a ? box.maintenance.filter((r) => r.assetId === a.id).sort((x, y) => (y.date ?? "").localeCompare(x.date ?? "") || num(y.id) - num(x.id)).map((r) => maintView(r, values)) : [];
}

// AS2: every maintenance record (status: open or done), newest first, with its asset's tag and name; costs only with assets:view-values.
export function maintenanceList(viewerId, { status = null } = {}) {
  const v = active(viewerId);
  if (!seesUpkeep(v)) return [];
  const box = store.read();
  const values = can(v, "assets:view-values");
  return box.maintenance.filter((r) => !status || r.status === status).map((r) => ({ ...maintView(r, values), tag: box.assets.find((a) => a.id === r.assetId)?.tag ?? null, assetName: box.assets.find((a) => a.id === r.assetId)?.name ?? null }))
    .sort((x, y) => (y.date ?? "").localeCompare(x.date ?? "") || num(y.id) - num(x.id));
}

// AS2: how many assets and maintenance records name this vendor (a vendor named on any can't be deleted, only deactivated).
export function vendorUses(viewerId, vendorId) {
  const v = active(viewerId);
  if (!(can(v, "vendors:manage") || can(v, "assets:view-all"))) return 0;
  const box = store.read();
  return box.assets.filter((a) => a.vendorId === vendorId).length + box.maintenance.filter((r) => r.vendorId === vendorId).length;
}

// Assets whose latest maintenance record's next service date has passed (no newer record since). Not retired or disposed ones.
export function overdueService(viewerId, now = Date.now()) {
  const v = active(viewerId);
  if (!seesUpkeep(v)) return [];
  const box = store.read();
  const today = officeDay(now);
  const values = can(v, "assets:view-values");
  const out = [];
  for (const a of box.assets) {
    const s = stateOf(box, a.id);
    if (s.status === "retired" || s.status === "disposed") continue;
    const latest = box.maintenance.filter((r) => r.assetId === a.id).sort((x, y) => (y.date ?? "").localeCompare(x.date ?? "") || num(y.id) - num(x.id))[0];
    if (latest?.nextServiceDue && latest.nextServiceDue < today) out.push({ asset: fullView(box, a, values), record: maintView(latest, values), due: latest.nextServiceDue });
  }
  return out.sort((x, y) => x.due.localeCompare(y.due) || x.asset.tag.localeCompare(y.asset.tag));
}

// Assets whose warranty ends within the next `days` days (today counted; 30, 60 or 90 on the screens). Not retired or disposed ones.
export function warrantyExpiring(viewerId, days = 30, now = Date.now()) {
  const v = active(viewerId);
  if (!(can(v, "assets:view-all") || can(v, "assets:manage")) || !Number.isInteger(days) || days < 0 || days > 366) return [];
  const box = store.read();
  const today = officeDay(now), until = addDaysIso(today, days);
  const values = can(v, "assets:view-values");
  return box.assets.filter((a) => a.warrantyUntil && a.warrantyUntil >= today && a.warrantyUntil <= until)
    .map((a) => fullView(box, a, values)).filter((a) => a.status !== "retired" && a.status !== "disposed")
    .sort((x, y) => x.warrantyUntil.localeCompare(y.warrantyUntil) || x.tag.localeCompare(y.tag));
}

// Assets still issued to someone who has left (inactive, or past their last working day): for the offboarding round. personId narrows it to
// one person. assets:view-all. -> [{ asset, personId, since, exitDate (their last working day, or null when none is recorded) }]
export function assetsNotReturned(viewerId, { personId = null } = {}, now = Date.now()) {
  const v = active(viewerId);
  if (!can(v, "assets:view-all")) return [];
  const box = store.read();
  const today = officeDay(now);
  const values = can(v, "assets:view-values");
  const out = [];
  for (const a of box.assets) {
    const s = stateOf(box, a.id);
    if (s.status !== "assigned" || (personId && s.holderId !== personId)) continue;
    const person = getUser(s.holderId);
    if (hasLeft(person, today)) out.push({ asset: fullView(box, a, values), personId: s.holderId, since: s.since, exitDate: leavingDate(person) });
  }
  return out.sort((x, y) => x.asset.tag.localeCompare(y.asset.tag, "en", { numeric: true }));
}

export function vendorsFor(viewerId) {
  const v = active(viewerId);
  if (!(can(v, "vendors:manage") || can(v, "assets:view-all"))) return [];
  return copy(store.read().vendors).sort((a, b) => a.name.localeCompare(b.name));
}

// The company's depreciation defaults by category (depreciation:configure or assets:view-values), or null.
export function depreciationDefaults(viewerId) {
  const v = active(viewerId);
  if (!(can(v, "depreciation:configure") || can(v, "assets:view-values"))) return null;
  return defaultsIn(store.read());
}

export const defaultsIn = (box) => Object.fromEntries(Object.entries(ASSET_CATEGORIES).map(([k, c]) => [k, { ...c.defaults, ...(box.defaults[k] ?? {}) }]));