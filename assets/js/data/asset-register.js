// data/asset-register.js (AS1, 2026-11-22): the fixed-asset register: assets, their lifecycle and assignment history, maintenance, vendors
// and the company's depreciation defaults. Data only: no page reads this yet (the screens come next round). The old site's register
// (data/inventory-store.js, its assets and vendors) is separate and unchanged.
//
// Kept in "officeos:asset-register" { version: 1, next: { asset, event, maint, vendor }, assets, events, maintenance, vendors, defaults },
// read through places.js pureBox: a read never writes, so until the first write the sample below is what everyone reads.
//   asset    { id "FA-n", tag (AST-0001, unique; changed at most once: tagEdited), name, category (asset-rules.js ASSET_CATEGORIES), makeModel,
//              serial (unique when given), purchaseDate, purchasePrice, vendorId, invoiceRef, warrantyUntil, usefulLifeYears, salvageValue,
//              depreciationMethod slm | wdv, wdvRatePercent, locationId (an office, data/offices-store.js), createdAt, sample? }
//   event    { id "AE-n", assetId, kind, date, at, byId, from, to, personId, condition, notes, maintenanceId, saleValue }: the lifecycle and the
//              assignment history, append-only (nothing here edits or deletes one). kind: added (-> in store), issued (in store -> assigned),
//              returned (assigned -> in store), maintenance-opened (in store -> under maintenance), maintenance-closed (-> in store), retired
//              (in store -> retired), disposed (retired -> disposed). An asset's status and holder are never stored: they are its last event's.
//   maintenance { id "MR-n", assetId, date, issue, cost, vendorId, nextServiceDue, status open | done, notes, openedBy, closedOn, closedBy, sample? }
//   vendor   { id "VN-n", name (unique), contactPerson, phone, email, gstin, address, active, sample? }
//   defaults { <category>: { method, usefulLifeYears, wdvRatePercent, salvagePercent } }: only what Admin or Finance changed; the rest is
//              asset-rules.js's. A default applies to assets added afterwards; an asset keeps its own method and rate.
//
// The lifecycle is asset-rules.js TRANSITIONS: in store -> assigned -> in store (returned) -> under maintenance -> in store; in store ->
// retired -> disposed. One holder at a time; nobody who has left (inactive, or past their last working day) is issued an asset; every date
// is a real day from 1990, never in the future and never before the asset's purchase or its last event.
//
// Who (config/permissions.js). Every read takes the viewer and returns only what they may see; every write checks the permission, then the
// lifecycle:
//   assets:view-own      everyone: the assets issued to them now or before, and only their own assignment rows; no values, no other holder
//   assets:view-all      HR, Finance, the Admin: every asset, its history, maintenance (as assets:maintain), who still holds what after leaving
//   assets:view-values   Finance, the Admin: the price, salvage value, life, method and rate, depreciation, maintenance costs, sale values and
//                        gain or loss. Anyone else's reads never carry these fields (they are left out, not blanked).
//   assets:manage        add, edit, retire, dispose; assets:issue issue and take back; assets:maintain maintenance; vendors:manage vendors;
//                        depreciation:configure the defaults and an asset's own method, rate, life and salvage (Admin, Finance). The first
//                        four are the custodian's: the Admin's only, until the IT round gives them to its role.
// A manager sees nothing of their team's assets by being their manager. Every write goes to the audit trail with who, the ids and what
// happened (field names, never amounts).
//
//   reads   listAssets(viewerId, { status, category })  getAssetFor(viewerId, idOrTag)  assignmentHistory(viewerId, assetId)
//           assignmentsOf(viewerId, personId)  assetEvents(viewerId, assetId)  depreciationOf(viewerId, assetId, asOf, { schedule })
//           maintenanceOf(viewerId, assetId)  overdueService(viewerId, now)  warrantyExpiring(viewerId, days, now)
//           assetsNotReturned(viewerId, { personId }, now)  vendorsFor(viewerId)  depreciationDefaults(viewerId)
//   writes  addAsset  editAsset  setAssetDepreciation  setDepreciationDefault  issueAsset  returnAsset  openMaintenance  closeMaintenance
//           retireAsset  disposeAsset  addVendor  updateVendor  setVendorActive  deleteVendor   (actorId first; now: ms, last)
//   resetAssetRegister()
// POLISH-2 (step B): split by responsibility into data/asset-register/; this file is its front door and exports what it always did.
//   box.js           the stored box and its sample, the small helpers and an asset's state, worked out from its events
//   reads.js         what each viewer may see, and every read
//   assets.js        writes: add and edit an asset, its missing details, its depreciation and the defaults
//   lifecycle.js     writes: issue, return, maintenance, retire and dispose
//   vendors.js       writes: vendors

export { registerBox, holderHasLeft, resetAssetRegister } from "./asset-register/box.js";
export {
  VALUE_FIELDS, listAssets, getAssetFor, assignmentHistory, assetsHeldBy, recoveryRowsOf, assignmentsOf, assetEvents, depreciationOf, maintenanceOf,
  maintenanceList, vendorUses, overdueService, warrantyExpiring, assetsNotReturned, vendorsFor, depreciationDefaults,
} from "./asset-register/reads.js";
export {
  addAsset, editAsset, DETAIL_FIELDS, detailsToComplete, completeDetails, setAssetDepreciation, setDepreciationDefault,
} from "./asset-register/assets.js";
export { issueAsset, returnAsset, openMaintenance, closeMaintenance, retireAsset, disposeAsset } from "./asset-register/lifecycle.js";
export { addVendor, updateVendor, setVendorActive, deleteVendor } from "./asset-register/vendors.js";