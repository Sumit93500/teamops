import { writeAudit } from "./audit.js";
import {
  approverFor,
  decidesRoute,
  recordEscalatedDecision,
  routeFor,
} from "./approvers.js";
import { getEmploymentState } from "./employees.js";
import { dayNo, isoOfDay, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const ASSET_CATEGORIES = Object.freeze({
  laptop: { label: "Laptop", method: "slm", usefulLifeYears: 3, wdvRateBp: 6316, salvagePercent: 5 },
  monitor: { label: "Monitor", method: "slm", usefulLifeYears: 3, wdvRateBp: 6316, salvagePercent: 5 },
  phone: { label: "Phone", method: "slm", usefulLifeYears: 3, wdvRateBp: 6316, salvagePercent: 5 },
  printer: { label: "Printer", method: "slm", usefulLifeYears: 5, wdvRateBp: 4507, salvagePercent: 5 },
  furniture: { label: "Furniture", method: "slm", usefulLifeYears: 10, wdvRateBp: 2589, salvagePercent: 5 },
  other: { label: "Other equipment", method: "slm", usefulLifeYears: 5, wdvRateBp: 4507, salvagePercent: 5 },
});
export const ASSET_STATES = ["in-store", "assigned", "under-maintenance", "retired", "disposed"];
export const CONDITIONS = ["good", "fair", "poor"];
export const DEPRECIATION_METHODS = ["slm", "wdv"];
export const TAG_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,19}$/;

const TRANSITIONS = {
  "in-store": ["assigned", "under-maintenance", "retired"],
  assigned: ["in-store"],
  "under-maintenance": ["in-store"],
  retired: ["disposed"],
  disposed: [],
};

const MAX_RUPEES_BIG = 100_000_000_000n;
const MAX_LIFE = 100;
const WDV_HORIZON = 100;
const DATE_MIN = "1990-01-01";
const DATE_MAX = "2199-12-31";
const DAY_MS = 86_400_000;

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});
const runTx = (dbOrTx, fn) => (typeof dbOrTx?.transaction === "function" ? dbOrTx.transaction(fn) : fn(dbOrTx));

function checkVersion(expected, actual) {
  if (expected === undefined || expected === null) return null;
  if (Number(expected) !== Number(actual)) {
    return fail("This record was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

// ---------- BigInt paise depreciation engine (matches data/depreciation.js) ----------

export function toBigIntPaise(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "bigint") {
    return value >= 0n && value <= MAX_RUPEES_BIG * 100n ? value : null;
  }
  const s = typeof value === "number"
    ? (Number.isFinite(value) ? value.toString() : "")
    : String(value).trim();
  if (!s || /e/i.test(s)) return null;
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return null;
  const paise = BigInt(m[1]) * 100n + BigInt((m[2] ?? "").padEnd(2, "0"));
  return paise <= MAX_RUPEES_BIG * 100n ? paise : null;
}

export const paiseToRupees = (p) => Number(p) / 100;

// Round half up: nearest integer paisa to num/den (both >= 0).
const roundDiv = (num, den) => (2n * num + den) / (2n * den);

const depDayNo = (iso) => {
  const n = dayNo(iso);
  return n !== null && iso >= DATE_MIN && iso <= DATE_MAX ? n : null;
};

// UTC midnight Date rolls 29 Feb into 1 Mar cleanly.
const anniversaryDay = (p, k) => Math.round(Date.UTC(p.y + k, p.m - 1, p.d) / DAY_MS);

function parseRateBp(ratePercent) {
  const p = toBigIntPaise(ratePercent);
  return p === null || p > 10000n ? null : p;
}

function buildEngine({ costPaise, salvagePaise, purchaseDate, method, usefulLifeYears, wdvRateBp, disposalDate = null }) {
  const [y, m, d] = purchaseDate.split("-").map(Number);
  const P = { y, m, d, no: depDayNo(purchaseDate) };
  const cost = BigInt(costPaise);
  const salvage = BigInt(salvagePaise ?? 0);
  const dep = cost - salvage;
  const slm = method === "slm";
  const L = BigInt(usefulLifeYears);
  const R = slm ? 0n : BigInt(wdvRateBp ?? 0);
  const stop = disposalDate !== null && disposalDate !== undefined ? depDayNo(disposalDate) : null;

  function lifeYear(day) {
    let k = Math.max(1, Math.floor((day - P.no) / 365.2425) + 1);
    while (k > 1 && anniversaryDay(P, k - 1) > day) k -= 1;
    while (anniversaryDay(P, k) <= day) k += 1;
    const start = anniversaryDay(P, k - 1);
    return { k, start, days: anniversaryDay(P, k) - start };
  }

  function accRaw(day) {
    if (day < P.no || dep === 0n) return 0n;
    const { k, start, days } = lifeYear(day);
    const full = BigInt(k - 1);
    const into = BigInt(day - start + 1);
    const D = BigInt(days);
    if (slm) {
      if (full >= L) return dep;
      return roundDiv(dep * (full * D + into), L * D);
    }
    const q = 10000n - R;
    const den = 10000n ** full * 10000n * D;
    const value = cost * q ** full * (10000n * D - R * into);
    if (value <= salvage * den) return dep;
    return roundDiv(cost * den - value, den);
  }

  const acc = (day) => accRaw(stop !== null && day > stop ? stop : day);

  function fullOn() {
    if (dep === 0n) return P.no;
    const years = slm ? Number(L) : WDV_HORIZON;
    let k = 1;
    while (k <= years && accRaw(anniversaryDay(P, k) - 1) < dep) k += 1;
    if (k > years) return null;
    let lo = anniversaryDay(P, k - 1);
    let hi = anniversaryDay(P, k) - 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (accRaw(mid) >= dep) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }

  return { P, cost, salvage, dep, acc, accRaw, lifeYear, fullOn, stop, slm, L };
}

function buildSchedule(e, ends) {
  const last = ends ?? anniversaryDay(e.P, e.slm ? Number(e.L) : WDV_HORIZON) - 1;
  const row = (from, to) => {
    const charge = e.acc(to) - e.acc(from - 1);
    return {
      from: isoOfDay(from),
      to: isoOfDay(to),
      openingPaise: Number(e.cost - e.acc(from - 1)),
      chargePaise: Number(charge),
      closingPaise: Number(e.cost - e.acc(to)),
      opening: paiseToRupees(e.cost - e.acc(from - 1)),
      charge: paiseToRupees(charge),
      closing: paiseToRupees(e.cost - e.acc(to)),
    };
  };
  const years = [];
  for (let k = 1; anniversaryDay(e.P, k - 1) <= last; k += 1) {
    years.push({ year: k, ...row(anniversaryDay(e.P, k - 1), Math.min(anniversaryDay(e.P, k) - 1, last)) });
  }
  const financialYears = [];
  let fy = e.P.m >= 4 ? e.P.y : e.P.y - 1;
  for (; Math.round(Date.UTC(fy, 3, 1) / DAY_MS) <= last; fy += 1) {
    const from = Math.max(Math.round(Date.UTC(fy, 3, 1) / DAY_MS), e.P.no);
    const to = Math.min(Math.round(Date.UTC(fy + 1, 2, 31) / DAY_MS), last);
    financialYears.push({ label: `${fy}-${String((fy + 1) % 100).padStart(2, "0")}`, ...row(from, to) });
  }
  const months = [];
  for (
    let y = e.P.y, m = e.P.m;
    Math.round(Date.UTC(y, m - 1, 1) / DAY_MS) <= last;
    m === 12 ? ((y += 1), (m = 1)) : (m += 1)
  ) {
    const from = Math.max(Math.round(Date.UTC(y, m - 1, 1) / DAY_MS), e.P.no);
    const to = Math.min(Math.round(Date.UTC(y, m, 0) / DAY_MS), last);
    months.push({ month: `${y}-${String(m).padStart(2, "0")}`, ...row(from, to) });
  }
  return { from: isoOfDay(e.P.no), to: isoOfDay(last), years, financialYears, months };
}

export function computeDepreciation(params, asOf, { schedule = false } = {}) {
  const day = depDayNo(asOf);
  if (day === null) return fail("Pick a valid date to compute depreciation.", "asOf");
  if (!params?.purchaseDate || depDayNo(params.purchaseDate) === null) {
    return fail("Asset has no valid purchase date.", "purchaseDate");
  }
  if (params.purchasePricePaise === null || params.purchasePricePaise === undefined) {
    return fail("Asset has no purchase price.", "purchasePrice");
  }
  const salvage = BigInt(params.salvageValuePaise ?? 0);
  const cost = BigInt(params.purchasePricePaise);
  if (salvage > cost) return fail("Salvage value cannot exceed cost.", "salvageValue");

  const e = buildEngine({
    costPaise: cost,
    salvagePaise: salvage,
    purchaseDate: params.purchaseDate,
    method: params.depreciationMethod ?? "slm",
    usefulLifeYears: Number(params.usefulLifeYears ?? 3),
    wdvRateBp: Number(params.wdvRateBp ?? 0),
    disposalDate: params.disposalDate ?? null,
  });

  const full = e.fullOn();
  const ends = full !== null && e.stop !== null ? Math.min(full, e.stop) : full ?? e.stop;
  const accumulated = e.acc(day);
  let annual = 0n;
  const over = (full !== null && day > full) || (e.stop !== null && day > e.stop);
  if (day >= e.P.no && !over) {
    const { k } = e.lifeYear(day);
    annual = e.accRaw(anniversaryDay(e.P, k) - 1) - e.accRaw(anniversaryDay(e.P, k - 1) - 1);
  }

  return {
    ok: true,
    record: {
      asOf,
      method: params.depreciationMethod ?? "slm",
      costPaise: Number(e.cost),
      salvagePaise: Number(e.salvage),
      accumulatedPaise: Number(accumulated),
      bookValuePaise: Number(e.cost - accumulated),
      annualChargePaise: Number(annual),
      cost: paiseToRupees(e.cost),
      salvage: paiseToRupees(e.salvage),
      accumulated: paiseToRupees(accumulated),
      bookValue: paiseToRupees(e.cost - accumulated),
      annualCharge: paiseToRupees(annual),
      fullyDepreciated: day >= e.P.no && accumulated === e.dep,
      fullyDepreciatedOn: full === null ? null : isoOfDay(full),
      endsOn: ends === null ? null : isoOfDay(ends),
      ...(schedule ? { schedule: buildSchedule(e, ends) } : {}),
    },
  };
}

// ---------- formatting & view scoping ----------

function formatFullAsset(row, includeValues, disposal = null, assignments = null) {
  const out = {
    id: row.id,
    tag: row.tag,
    tagEdited: Boolean(row.tag_edited),
    serial: row.serial ?? "",
    name: row.name,
    category: row.category,
    makeModel: row.make_model ?? "",
    state: row.state,
    holderId: row.holder_id ?? null,
    condition: row.condition ?? null,
    locationId: row.location_id ?? null,
    purchaseDate: row.purchase_date ?? null,
    vendorName: row.vendor_name ?? "",
    invoiceRef: row.invoice_ref ?? "",
    warrantyUntil: row.warranty_until ?? null,
    retiredOn: row.retired_on ?? null,
    retireReason: row.retire_reason ?? "",
    disposedOn: row.disposed_on ?? null,
    version: Number(row.version),
  };

  if (includeValues) {
    out.purchasePricePaise = row.purchase_price_paise !== null ? Number(row.purchase_price_paise) : null;
    out.salvageValuePaise = row.salvage_value_paise !== null ? Number(row.salvage_value_paise) : null;
    out.usefulLifeYears = row.useful_life_years !== null ? Number(row.useful_life_years) : null;
    out.depreciationMethod = row.depreciation_method;
    out.wdvRateBp = row.wdv_rate_bp !== null ? Number(row.wdv_rate_bp) : null;
    if (disposal) {
      out.disposal = {
        disposalDate: disposal.disposal_date,
        reason: disposal.reason,
        saleValuePaise: disposal.sale_value_paise !== null ? Number(disposal.sale_value_paise) : null,
        bookValuePaise: disposal.book_value_paise !== null ? Number(disposal.book_value_paise) : null,
        gainOrLossPaise: disposal.gain_or_loss_paise !== null ? Number(disposal.gain_or_loss_paise) : null,
      };
    }
  }

  if (assignments !== null) {
    out.assignments = assignments.map(formatAssignment);
  }
  return out;
}

function formatOwnAsset(row, viewerId, ownAssignments) {
  const open = ownAssignments.find((a) => a.assigned_to === null) ?? null;
  return {
    id: row.id,
    tag: row.tag,
    name: row.name,
    category: row.category,
    makeModel: row.make_model ?? "",
    serial: row.serial ?? "",
    warrantyUntil: row.warranty_until ?? null,
    locationId: row.location_id ?? null,
    heldByYou: Boolean(open && row.holder_id === viewerId),
    since: open?.assigned_from ?? null,
    assignments: ownAssignments.map(formatAssignment),
  };
}

function formatAssignment(a) {
  return {
    id: Number(a.id),
    assetId: a.asset_id,
    personId: a.person_id,
    from: a.assigned_from,
    to: a.assigned_to ?? null,
    issuedBy: a.issued_by,
    returnedTo: a.returned_to ?? null,
    conditionAtIssue: a.condition_at_issue,
    conditionAtReturn: a.condition_at_return ?? null,
    issueNotes: a.issue_notes ?? "",
    returnNotes: a.return_notes ?? "",
  };
}

function formatMaintenance(m, includeValues) {
  const out = {
    id: m.id,
    assetId: m.asset_id,
    date: m.maint_date,
    issue: m.issue,
    vendorName: m.vendor_name ?? "",
    nextServiceDue: m.next_service_due ?? null,
    status: m.status,
    notes: m.notes ?? "",
    openedBy: m.opened_by,
    closedOn: m.closed_on ?? null,
    closedBy: m.closed_by ?? null,
    version: Number(m.version),
  };
  if (includeValues) {
    out.costPaise = Number(m.cost_paise);
  }
  return out;
}

function formatAssetRequest(r) {
  return {
    id: r.id,
    userId: r.user_id,
    assetType: r.asset_type,
    reason: r.reason,
    replacesTag: r.replaces_tag ?? null,
    status: r.status,
    stage: r.stage,
    managerId: r.manager_id ?? null,
    assetId: r.asset_id ?? null,
    assetTag: r.asset_tag ?? null,
    appliedOn: r.applied_on,
    history: r.history ?? [],
    version: Number(r.version),
  };
}

function parsePricePaiseInput(fields, paiseKey, rupeeKey, required = false) {
  if (fields[paiseKey] !== undefined && fields[paiseKey] !== null) {
    if (!Number.isSafeInteger(fields[paiseKey]) || fields[paiseKey] < 0) {
      return { error: `${paiseKey} must be a non-negative integer in paise.` };
    }
    return { value: BigInt(fields[paiseKey]) };
  }
  if (fields[rupeeKey] !== undefined && fields[rupeeKey] !== null && fields[rupeeKey] !== "") {
    const b = toBigIntPaise(fields[rupeeKey]);
    if (b === null) return { error: `Invalid ${rupeeKey} amount (max 2 decimals).` };
    return { value: b };
  }
  return required ? { error: `${rupeeKey} is required.` } : { value: null };
}

function nextAutoTag(existingTags) {
  let max = 0;
  for (const t of existingTags) {
    const m = /^AST-(\d+)$/i.exec(t);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `AST-${String(max + 1).padStart(4, "0")}`;
}

async function assetFloorDate(tx, assetRow) {
  const lastEv = (
    await tx.query("SELECT MAX(event_date) AS d FROM asset_events WHERE asset_id = $1", [assetRow.id])
  ).rows[0]?.d;
  if (lastEv && (!assetRow.purchase_date || lastEv > assetRow.purchase_date)) return lastEv;
  return assetRow.purchase_date ?? DATE_MIN;
}

// ---------- reads ----------

export async function listAssets(db, { viewerId, viewerPerms, state = null, category = null }) {
  const viewAll = can(viewerPerms, "assets:view-all");
  const viewValues = can(viewerPerms, "assets:view-values");
  const assets = (await db.query("SELECT * FROM assets ORDER BY LOWER(tag) ASC")).rows;

  if (viewAll) {
    const disposals = (await db.query("SELECT * FROM asset_disposals")).rows;
    const dispByAsset = new Map(disposals.map((d) => [d.asset_id, d]));
    const filtered = assets
      .filter((a) => (!state || a.state === state) && (!category || a.category === category))
      .map((a) => formatFullAsset(a, viewValues, dispByAsset.get(a.id) ?? null));
    return { ok: true, record: { assets: filtered } };
  }

  // Self view (assets:view-own): only assets ever issued to caller, stripped of values and other holders.
  const myAssigns = (
    await db.query("SELECT * FROM asset_assignments WHERE person_id = $1 ORDER BY assigned_from ASC, id ASC", [viewerId])
  ).rows;
  const byAsset = new Map();
  for (const a of myAssigns) {
    const arr = byAsset.get(a.asset_id) ?? [];
    arr.push(a);
    byAsset.set(a.asset_id, arr);
  }

  const out = [];
  for (const asset of assets) {
    const mine = byAsset.get(asset.id);
    if (!mine) continue;
    if (category && asset.category !== category) continue;
    out.push(formatOwnAsset(asset, viewerId, mine));
  }
  return { ok: true, record: { assets: out } };
}

export async function getAsset(db, { viewerId, viewerPerms, assetId }) {
  const viewAll = can(viewerPerms, "assets:view-all");
  const viewValues = can(viewerPerms, "assets:view-values");
  const row = (
    await db.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1)", [assetId])
  ).rows[0];
  if (!row) return fail("Not found.", null, 404);

  if (viewAll) {
    const assigns = (
      await db.query("SELECT * FROM asset_assignments WHERE asset_id = $1 ORDER BY id ASC", [row.id])
    ).rows;
    const disp = (await db.query("SELECT * FROM asset_disposals WHERE asset_id = $1", [row.id])).rows[0] ?? null;
    return { ok: true, record: formatFullAsset(row, viewValues, disp, assigns) };
  }

  const myAssigns = (
    await db.query("SELECT * FROM asset_assignments WHERE asset_id = $1 AND person_id = $2 ORDER BY id ASC", [row.id, viewerId])
  ).rows;
  if (myAssigns.length === 0) return fail("Not found.", null, 404);
  return { ok: true, record: formatOwnAsset(row, viewerId, myAssigns) };
}

export async function getAssetDepreciation(db, { assetId, asOf, schedule = false }) {
  const row = (await db.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1)", [assetId])).rows[0];
  if (!row) return fail("Not found.", null, 404);
  return computeDepreciation(
    {
      costPaise: row.purchase_price_paise,
      purchasePricePaise: row.purchase_price_paise,
      salvageValuePaise: row.salvage_value_paise ?? 0,
      purchaseDate: row.purchase_date,
      depreciationMethod: row.depreciation_method,
      usefulLifeYears: row.useful_life_years,
      wdvRateBp: row.wdv_rate_bp,
      disposalDate: row.disposed_on ?? null,
    },
    asOf,
    { schedule }
  );
}

// Lists open assignments whose holder has left (no auto-return).
export async function listAssetsNotReturned(db, { personId = null, viewerPerms, now = Date.now() }) {
  const today = officeNow(now).date;
  const viewValues = can(viewerPerms, "assets:view-values");
  const open = (
    await db.query(
      `SELECT aa.*, a.*, aa.id AS assign_id, aa.asset_id AS a_id,
              u.status AS holder_status, u.date_of_leaving, u.name AS holder_name
       FROM asset_assignments aa
       JOIN assets a ON a.id = aa.asset_id
       JOIN users u ON u.id = aa.person_id
       WHERE aa.assigned_to IS NULL
       ORDER BY LOWER(a.tag) ASC`
    )
  ).rows;

  const out = [];
  for (const row of open) {
    if (personId && row.person_id !== personId) continue;
    const empState = await getEmploymentState(db, row.person_id, today);
    if (row.holder_status === "inactive" || empState === "after") {
      out.push({
        assignmentId: Number(row.assign_id),
        personId: row.person_id,
        holderName: row.holder_name,
        since: row.assigned_from,
        exitDate: row.date_of_leaving ?? null,
        asset: formatFullAsset(row, viewValues),
      });
    }
  }
  return { ok: true, record: { unreturned: out } };
}

// ---------- asset lifecycle writes ----------

export async function createAsset(db, { actorId, actorPerms, fields = {}, now = Date.now() }) {
  const catRaw = String(fields.category ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (catRaw === "access-card") {
    return fail("Access cards are stock items, not fixed assets.", "category");
  }
  if (!Object.hasOwn(ASSET_CATEGORIES, catRaw)) {
    return fail("Choose a valid asset category.", "category");
  }
  const catDef = ASSET_CATEGORIES[catRaw];
  const name = String(fields.name ?? "").trim();
  if (name.length < 2 || name.length > 120) return fail("Asset name must be 2 to 120 characters.", "name");

  const makeModel = String(fields.makeModel ?? "").trim();
  const serial = String(fields.serial ?? "").trim();
  const vendorName = String(fields.vendorName ?? "").trim();
  const invoiceRef = String(fields.invoiceRef ?? "").trim();
  const locationId = fields.locationId ? String(fields.locationId).trim() : null;
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  const purchaseDate = fields.purchaseDate ? String(fields.purchaseDate).trim() : today;
  if (dayNo(purchaseDate) === null || purchaseDate < DATE_MIN || purchaseDate > today) {
    return fail("Pick a valid purchase date (not in the future).", "purchaseDate");
  }
  const warrantyUntil = fields.warrantyUntil ? String(fields.warrantyUntil).trim() : null;
  if (warrantyUntil !== null && (dayNo(warrantyUntil) === null || warrantyUntil < purchaseDate)) {
    return fail("Warranty date cannot be before purchase date.", "warrantyUntil");
  }

  const priceRes = parsePricePaiseInput(fields, "purchasePricePaise", "purchasePrice", false);
  if (priceRes.error) return fail(priceRes.error, "purchasePrice");
  const pricePaise = priceRes.value;

  const method = fields.depreciationMethod ? String(fields.depreciationMethod).trim() : catDef.method;
  if (!DEPRECIATION_METHODS.includes(method)) return fail("Method must be slm or wdv.", "depreciationMethod");

  const lifeYears = fields.usefulLifeYears !== undefined ? Number(fields.usefulLifeYears) : catDef.usefulLifeYears;
  if (!Number.isInteger(lifeYears) || lifeYears < 1 || lifeYears > MAX_LIFE) {
    return fail(`Useful life must be an integer between 1 and ${MAX_LIFE}.`, "usefulLifeYears");
  }

  let wdvRateBp = catDef.wdvRateBp;
  if (fields.wdvRateBp !== undefined) {
    if (!Number.isInteger(fields.wdvRateBp) || fields.wdvRateBp < 0 || fields.wdvRateBp > 10000) {
      return fail("wdvRateBp must be 0 to 10000.", "wdvRatePercent");
    }
    wdvRateBp = fields.wdvRateBp;
  } else if (fields.wdvRatePercent !== undefined) {
    const bp = parseRateBp(fields.wdvRatePercent);
    if (bp === null) return fail("wdvRatePercent must be 0 to 100 (max 2 decimals).", "wdvRatePercent");
    wdvRateBp = Number(bp);
  }

  const salvRes = parsePricePaiseInput(fields, "salvageValuePaise", "salvageValue", false);
  if (salvRes.error) return fail(salvRes.error, "salvageValue");
  const salvagePaise = salvRes.value !== null
    ? salvRes.value
    : pricePaise !== null
      ? roundDiv(pricePaise * BigInt(catDef.salvagePercent), 100n)
      : null;

  if (pricePaise !== null && salvagePaise !== null && salvagePaise > pricePaise) {
    return fail("Salvage value cannot exceed purchase price.", "salvageValue");
  }

  try {
    return await runTx(db, async (tx) => {
      if (locationId) {
        const off = (await tx.query("SELECT id FROM offices WHERE id = $1", [locationId])).rows[0];
        if (!off) return fail(`No office with id ${locationId}.`, "locationId");
      }

      const existingTags = (await tx.query("SELECT tag FROM assets")).rows.map((r) => r.tag);
      let tag;
      if (fields.tag !== undefined && String(fields.tag).trim() !== "") {
        tag = String(fields.tag).trim().toUpperCase();
        if (!TAG_PATTERN.test(tag)) return fail("Invalid asset tag format (3-20 alphanumeric/dash).", "tag");
        if (existingTags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
          return fail(`Asset tag ${tag} is already in use.`, "tag", 409);
        }
      } else {
        tag = nextAutoTag(existingTags);
      }

      if (serial) {
        const dupSerial = (
          await tx.query("SELECT id FROM assets WHERE LOWER(serial) = LOWER($1)", [serial])
        ).rows[0];
        if (dupSerial) return fail(`Serial number ${serial} is already in use.`, "serial", 409);
      }

      const seq = (await tx.query("SELECT nextval('assets_seq') AS n")).rows[0].n;
      const id = `FA-${seq}`;

      await tx.query(
        `INSERT INTO assets
           (id, tag, tag_edited, serial, name, category, make_model, state, location_id,
            purchase_date, purchase_price_paise, salvage_value_paise, useful_life_years,
            depreciation_method, wdv_rate_bp, vendor_name, invoice_ref, warranty_until, version, created_at, updated_at)
         VALUES ($1, $2, FALSE, $3, $4, $5, $6, 'in-store', $7,
                 $8, $9, $10, $11,
                 $12, $13, $14, $15, $16, 1, $17, $17)`,
        [
          id, tag, serial, name, catRaw, makeModel, locationId,
          purchaseDate, pricePaise !== null ? pricePaise.toString() : null,
          salvagePaise !== null ? salvagePaise.toString() : null, lifeYears,
          method, wdvRateBp, vendorName, invoiceRef, warrantyUntil, nowIso,
        ]
      );

      await tx.query(
        `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, created_at)
         VALUES ($1, 'added', $2, $3, NULL, 'in-store', $4)`,
        [id, purchaseDate, actorId, nowIso]
      );

      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "asset-added",
        detail: `${tag}: added (${catRaw})`,
        meta: { assetId: id, tag, category: catRaw },
        now,
      });

      const saved = (await tx.query("SELECT * FROM assets WHERE id = $1", [id])).rows[0];
      return { ok: true, record: formatFullAsset(saved, can(actorPerms, "assets:view-values")) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      const msg = String(err?.constraint ?? err?.message ?? "");
      if (msg.includes("idx_assets_tag_lower")) return fail("Asset tag is already in use.", "tag", 409);
      if (msg.includes("idx_assets_serial_lower")) return fail("Serial number is already in use.", "serial", 409);
    }
    throw err;
  }
}

export async function updateAsset(db, { actorId, actorPerms, assetId, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  try {
    return await db.transaction(async (tx) => {
      const row = (await tx.query("SELECT * FROM assets WHERE id = $1 FOR UPDATE", [assetId])).rows[0];
      if (!row) return fail("Asset not found.", null, 404);
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;
      if (row.state === "disposed") return fail("A disposed asset cannot be edited.");

      let nextTag = row.tag;
      let nextTagEdited = Boolean(row.tag_edited);
      if ("tag" in changes && changes.tag !== row.tag) {
        if (nextTagEdited) return fail("An asset tag can only be changed once.", "tag");
        nextTag = String(changes.tag ?? "").trim().toUpperCase();
        if (!TAG_PATTERN.test(nextTag)) return fail("Invalid asset tag format.", "tag");
        nextTagEdited = true;
      }

      const nextName = "name" in changes ? String(changes.name ?? "").trim() : row.name;
      if (nextName.length < 2 || nextName.length > 120) return fail("Asset name must be 2 to 120 characters.", "name");
      const nextSerial = "serial" in changes ? String(changes.serial ?? "").trim() : row.serial;
      const nextMake = "makeModel" in changes ? String(changes.makeModel ?? "").trim() : row.make_model;
      const nextLoc = "locationId" in changes ? (changes.locationId ? String(changes.locationId).trim() : null) : row.location_id;

      await tx.query(
        `UPDATE assets
         SET tag = $1, tag_edited = $2, name = $3, serial = $4, make_model = $5, location_id = $6,
             version = version + 1, updated_at = $7
         WHERE id = $8`,
        [nextTag, nextTagEdited, nextName, nextSerial, nextMake, nextLoc, nowIso, row.id]
      );

      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "asset-edited",
        detail: `${nextTag}: updated`,
        meta: { assetId: row.id, changedFields: Object.keys(changes).filter((k) => k !== "version") },
        now,
      });

      const updated = (await tx.query("SELECT * FROM assets WHERE id = $1", [row.id])).rows[0];
      return { ok: true, record: formatFullAsset(updated, can(actorPerms, "assets:view-values")) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      const msg = String(err?.constraint ?? err?.message ?? "");
      if (msg.includes("idx_assets_tag_lower")) return fail("Asset tag is already in use.", "tag", 409);
      if (msg.includes("idx_assets_serial_lower")) return fail("Serial number is already in use.", "serial", 409);
    }
    throw err;
  }
}

export async function assignAsset(
  db,
  { actorId, actorPerms, assetId, personId, date = null, condition = "good", notes = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid issue date (cannot be in the future).", "date");
  if (!CONDITIONS.includes(condition)) return fail("Condition must be good, fair, or poor.", "condition");
  const cleanNotes = String(notes ?? "").trim();
  const nowIso = new Date(now).toISOString();

  try {
    return await runTx(db, async (tx) => {
      const row = (await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1) FOR UPDATE", [assetId])).rows[0];
      if (!row) return fail("Asset not found.", null, 404);
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;

      if (!TRANSITIONS[row.state].includes("assigned")) {
        return fail(`${row.tag} is ${row.state}: only an asset in store can be issued.`, "state", 409);
      }
      const floor = await assetFloorDate(tx, row);
      if (evDate < floor) return fail(`Issue date cannot be before ${floor}.`, "date");

      const person = (await tx.query("SELECT id, name, status FROM users WHERE id = $1", [personId])).rows[0];
      if (!person) return fail(`No employee with id ${personId}.`, "personId", 404);
      const empState = await getEmploymentState(tx, person.id, evDate);
      if (person.status === "inactive" || empState !== "during") {
        return fail(`${person.name} is not active/employed on ${evDate} and cannot be issued an asset.`, "personId");
      }

      await tx.query(
        `INSERT INTO asset_assignments
           (asset_id, person_id, assigned_from, assigned_to, issued_by, condition_at_issue, issue_notes, created_at, updated_at)
         VALUES ($1, $2, $3, NULL, $4, $5, $6, $7, $7)`,
        [row.id, person.id, evDate, actorId, condition, cleanNotes, nowIso]
      );
      await tx.query(
        `UPDATE assets
         SET state = 'assigned', holder_id = $1, condition = $2, version = version + 1, updated_at = $3
         WHERE id = $4`,
        [person.id, condition, nowIso, row.id]
      );
      await tx.query(
        `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, person_id, condition, notes, created_at)
         VALUES ($1, 'issued', $2, $3, 'in-store', 'assigned', $4, $5, $6, $7)`,
        [row.id, evDate, actorId, person.id, condition, cleanNotes, nowIso]
      );
      await writeAudit(tx, {
        actorId,
        userId: person.id,
        kind: "asset-issued",
        detail: `${row.tag}: issued to ${person.id} (${condition})`,
        meta: { assetId: row.id, personId: person.id, condition },
        now,
      });

      const updated = (await tx.query("SELECT * FROM assets WHERE id = $1", [row.id])).rows[0];
      const assigns = (await tx.query("SELECT * FROM asset_assignments WHERE asset_id = $1 ORDER BY id ASC", [row.id])).rows;
      return { ok: true, record: formatFullAsset(updated, can(actorPerms, "assets:view-values"), null, assigns) };
    });
  } catch (err) {
    if (err?.code === "23505" && String(err?.constraint ?? err?.message ?? "").includes("idx_one_open_assignment_per_asset")) {
      return fail("Asset is already assigned.", "state", 409);
    }
    throw err;
  }
}

export async function returnAsset(
  db,
  { actorId, actorPerms, assetId, date = null, condition = "good", notes = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid return date (cannot be in the future).", "date");
  if (!CONDITIONS.includes(condition)) return fail("Condition must be good, fair, or poor.", "condition");
  const cleanNotes = String(notes ?? "").trim();
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1) FOR UPDATE", [assetId])).rows[0];
    if (!row) return fail("Asset not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.state !== "assigned") return fail(`${row.tag} is not assigned to anyone.`);

    const openAssign = (
      await tx.query("SELECT * FROM asset_assignments WHERE asset_id = $1 AND assigned_to IS NULL FOR UPDATE", [row.id])
    ).rows[0];
    const floor = await assetFloorDate(tx, row);
    if (evDate < floor) return fail(`Return date cannot be before ${floor}.`, "date");

    if (openAssign) {
      await tx.query(
        `UPDATE asset_assignments
         SET assigned_to = $1, returned_to = $2, condition_at_return = $3, return_notes = $4, updated_at = $5
         WHERE id = $6`,
        [evDate, actorId, condition, cleanNotes, nowIso, openAssign.id]
      );
    }
    await tx.query(
      `UPDATE assets SET state = 'in-store', holder_id = NULL, condition = $1, version = version + 1, updated_at = $2 WHERE id = $3`,
      [condition, nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, person_id, condition, notes, created_at)
       VALUES ($1, 'returned', $2, $3, 'assigned', 'in-store', $4, $5, $6, $7)`,
      [row.id, evDate, actorId, row.holder_id, condition, cleanNotes, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.holder_id,
      kind: "asset-returned",
      detail: `${row.tag}: returned by ${row.holder_id} (${condition})`,
      meta: { assetId: row.id, previousHolderId: row.holder_id, condition },
      now,
    });

    const updated = (await tx.query("SELECT * FROM assets WHERE id = $1", [row.id])).rows[0];
    const assigns = (await tx.query("SELECT * FROM asset_assignments WHERE asset_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatFullAsset(updated, can(actorPerms, "assets:view-values"), null, assigns) };
  });
}

// Atomic return + re-issue transfer in a single transaction, keeping full assignment history.
export async function transferAsset(
  db,
  { actorId, actorPerms, assetId, toPersonId, date = null, condition = "good", notes = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid transfer date.", "date");
  if (!CONDITIONS.includes(condition)) return fail("Condition must be good, fair, or poor.", "condition");
  const cleanNotes = String(notes ?? "").trim();
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1) FOR UPDATE", [assetId])).rows[0];
    if (!row) return fail("Asset not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.state !== "assigned") return fail(`${row.tag} must currently be assigned to transfer.`);
    if (row.holder_id === toPersonId) return fail("Cannot transfer an asset to its current holder.", "personId");

    const floor = await assetFloorDate(tx, row);
    if (evDate < floor) return fail(`Transfer date cannot be before ${floor}.`, "date");

    const person = (await tx.query("SELECT id, name, status FROM users WHERE id = $1", [toPersonId])).rows[0];
    if (!person) return fail(`No employee with id ${toPersonId}.`, "personId", 404);
    const empState = await getEmploymentState(tx, person.id, evDate);
    if (person.status === "inactive" || empState !== "during") {
      return fail(`${person.name} is not active/employed on ${evDate}.`, "personId");
    }

    const openAssign = (
      await tx.query("SELECT * FROM asset_assignments WHERE asset_id = $1 AND assigned_to IS NULL FOR UPDATE", [row.id])
    ).rows[0];
    if (openAssign) {
      await tx.query(
        `UPDATE asset_assignments
         SET assigned_to = $1, returned_to = $2, condition_at_return = $3, return_notes = $4, updated_at = $5
         WHERE id = $6`,
        [evDate, actorId, condition, cleanNotes || "Transferred", nowIso, openAssign.id]
      );
    }

    await tx.query(
      `INSERT INTO asset_assignments
         (asset_id, person_id, assigned_from, assigned_to, issued_by, condition_at_issue, issue_notes, created_at, updated_at)
       VALUES ($1, $2, $3, NULL, $4, $5, $6, $7, $7)`,
      [row.id, person.id, evDate, actorId, condition, cleanNotes || "Transferred", nowIso]
    );
    await tx.query(
      `UPDATE assets SET holder_id = $1, condition = $2, version = version + 1, updated_at = $3 WHERE id = $4`,
      [person.id, condition, nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, person_id, condition, notes, created_at)
       VALUES ($1, 'returned', $2, $3, 'assigned', 'in-store', $4, $5, $6, $7),
              ($1, 'issued', $2, $3, 'in-store', 'assigned', $8, $5, $6, $7)`,
      [row.id, evDate, actorId, row.holder_id, condition, cleanNotes || "Transferred", nowIso, person.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: person.id,
      kind: "asset-transferred",
      detail: `${row.tag}: transferred from ${row.holder_id} to ${person.id}`,
      meta: { assetId: row.id, fromPersonId: row.holder_id, toPersonId: person.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM assets WHERE id = $1", [row.id])).rows[0];
    const assigns = (await tx.query("SELECT * FROM asset_assignments WHERE asset_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatFullAsset(updated, can(actorPerms, "assets:view-values"), null, assigns) };
  });
}

export async function openMaintenance(
  db,
  { actorId, actorPerms, assetId, date = null, issue, costPaise = 0, vendorName = "", nextServiceDue = null, notes = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid maintenance date.", "date");
  const cleanIssue = String(issue ?? "").trim();
  if (cleanIssue.length < 3 || cleanIssue.length > 200) return fail("Describe the issue in 3 to 200 characters.", "issue");
  const cost = Number(costPaise ?? 0);
  if (!Number.isSafeInteger(cost) || cost < 0) return fail("Cost must be a non-negative integer in paise.", "cost");
  if (nextServiceDue !== null && nextServiceDue !== undefined && (dayNo(nextServiceDue) === null || nextServiceDue <= evDate)) {
    return fail(`Next service date must be after ${evDate}.`, "nextServiceDue");
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1) FOR UPDATE", [assetId])).rows[0];
    if (!row) return fail("Asset not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!TRANSITIONS[row.state].includes("under-maintenance")) {
      return fail(`${row.tag} is ${row.state}: only an asset in store can go for maintenance.`);
    }

    const seq = (await tx.query("SELECT nextval('asset_maintenance_seq') AS n")).rows[0].n;
    const id = `MR-${seq}`;
    await tx.query(
      `INSERT INTO asset_maintenance
         (id, asset_id, maint_date, issue, cost_paise, vendor_name, next_service_due, status, notes, opened_by, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'open', $8, $9, 1, $10, $10)`,
      [id, row.id, evDate, cleanIssue, cost, String(vendorName ?? "").trim(), nextServiceDue ?? null, String(notes ?? "").trim(), actorId, nowIso]
    );
    await tx.query(
      "UPDATE assets SET state = 'under-maintenance', version = version + 1, updated_at = $1 WHERE id = $2",
      [nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, notes, created_at)
       VALUES ($1, 'maintenance-opened', $2, $3, 'in-store', 'under-maintenance', $4, $5)`,
      [row.id, evDate, actorId, id, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "asset-maintenance-opened",
      detail: `${row.tag}: ${id}`,
      meta: { assetId: row.id, maintenanceId: id },
      now,
    });

    const mRow = (await tx.query("SELECT * FROM asset_maintenance WHERE id = $1", [id])).rows[0];
    return { ok: true, record: formatMaintenance(mRow, can(actorPerms, "assets:view-values")) };
  });
}

export async function closeMaintenance(
  db,
  { actorId, actorPerms, maintenanceId, date = null, costPaise = undefined, notes = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid close date.", "date");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const mRow = (await tx.query("SELECT * FROM asset_maintenance WHERE id = $1 FOR UPDATE", [maintenanceId])).rows[0];
    if (!mRow) return fail(`No maintenance record ${maintenanceId}.`, null, 404);
    const vErr = checkVersion(expectedVersion, mRow.version);
    if (vErr) return vErr;
    if (mRow.status !== "open") return fail(`${maintenanceId} is already closed.`);
    if (evDate < mRow.maint_date) return fail(`Close date cannot be before ${mRow.maint_date}.`, "date");

    const asset = (await tx.query("SELECT * FROM assets WHERE id = $1 FOR UPDATE", [mRow.asset_id])).rows[0];
    if (!asset || asset.state !== "under-maintenance") {
      return fail("Asset is not under maintenance.");
    }

    const nextCost = costPaise !== undefined ? Number(costPaise) : Number(mRow.cost_paise);
    if (!Number.isSafeInteger(nextCost) || nextCost < 0) return fail("Cost must be a non-negative integer.", "cost");
    const addNote = String(notes ?? "").trim();
    const nextNotes = addNote ? (mRow.notes ? `${mRow.notes}\n${addNote}` : addNote) : mRow.notes;

    await tx.query(
      `UPDATE asset_maintenance
       SET cost_paise = $1, notes = $2, status = 'done', closed_on = $3, closed_by = $4, version = version + 1, updated_at = $5
       WHERE id = $6`,
      [nextCost, nextNotes, evDate, actorId, nowIso, mRow.id]
    );
    await tx.query(
      "UPDATE assets SET state = 'in-store', version = version + 1, updated_at = $1 WHERE id = $2",
      [nowIso, asset.id]
    );
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, notes, created_at)
       VALUES ($1, 'maintenance-closed', $2, $3, 'under-maintenance', 'in-store', $4, $5)`,
      [asset.id, evDate, actorId, mRow.id, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "asset-maintenance-closed",
      detail: `${asset.tag}: ${mRow.id}`,
      meta: { assetId: asset.id, maintenanceId: mRow.id },
      now,
    });

    return { ok: true, record: formatMaintenance((await tx.query("SELECT * FROM asset_maintenance WHERE id = $1", [mRow.id])).rows[0], can(actorPerms, "assets:view-values")) };
  });
}

export async function retireAsset(
  db,
  { actorId, actorPerms, assetId, date = null, reason, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid retire date.", "date");
  const cleanReason = String(reason ?? "").trim();
  if (cleanReason.length < 3 || cleanReason.length > 200) return fail("Reason must be 3 to 200 characters.", "reason");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1) FOR UPDATE", [assetId])).rows[0];
    if (!row) return fail("Asset not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!TRANSITIONS[row.state].includes("retired")) {
      return fail(`${row.tag} is ${row.state}: return it to store before retiring.`, "state");
    }
    const floor = await assetFloorDate(tx, row);
    if (evDate < floor) return fail(`Retire date cannot be before ${floor}.`, "date");

    await tx.query(
      "UPDATE assets SET state = 'retired', retired_on = $1, retire_reason = $2, version = version + 1, updated_at = $3 WHERE id = $4",
      [evDate, cleanReason, nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, notes, created_at)
       VALUES ($1, 'retired', $2, $3, 'in-store', 'retired', $4, $5)`,
      [row.id, evDate, actorId, cleanReason, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "asset-retired",
      detail: `${row.tag} retired`,
      meta: { assetId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM assets WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatFullAsset(updated, can(actorPerms, "assets:view-values")) };
  });
}

export async function disposeAsset(
  db,
  { actorId, actorPerms, assetId, date = null, reason, saleValuePaise = undefined, saleValue = undefined, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid disposal date.", "date");
  const cleanReason = String(reason ?? "").trim();
  if (cleanReason.length < 3 || cleanReason.length > 200) return fail("Reason must be 3 to 200 characters.", "reason");
  const saleRes = parsePricePaiseInput({ saleValuePaise, saleValue }, "saleValuePaise", "saleValue", false);
  if (saleRes.error) return fail(saleRes.error, "saleValue");
  const salePaise = saleRes.value;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1) FOR UPDATE", [assetId])).rows[0];
    if (!row) return fail("Asset not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!TRANSITIONS[row.state].includes("disposed")) {
      return fail(`${row.tag} is ${row.state}: retire it before disposing of it.`, "state");
    }
    const floor = await assetFloorDate(tx, row);
    if (evDate < floor) return fail(`Disposal date cannot be before ${floor}.`, "date");

    // Ensure no open assignments remain on disposal.
    await tx.query(
      `UPDATE asset_assignments
       SET assigned_to = $1, returned_to = $2, return_notes = 'Ended on disposal', updated_at = $3
       WHERE asset_id = $4 AND assigned_to IS NULL`,
      [evDate, actorId, nowIso, row.id]
    );

    let bookPaise = null;
    let gainOrLossPaise = null;
    if (row.purchase_price_paise !== null && row.purchase_date) {
      const depRes = computeDepreciation(
        {
          costPaise: row.purchase_price_paise,
          purchasePricePaise: row.purchase_price_paise,
          salvageValuePaise: row.salvage_value_paise ?? 0,
          purchaseDate: row.purchase_date,
          depreciationMethod: row.depreciation_method,
          usefulLifeYears: row.useful_life_years,
          wdvRateBp: row.wdv_rate_bp,
          disposalDate: evDate,
        },
        evDate
      );
      if (depRes.ok) {
        bookPaise = BigInt(depRes.record.bookValuePaise);
        gainOrLossPaise = (salePaise ?? 0n) - bookPaise;
      }
    }

    const dispSeq = (await tx.query("SELECT nextval('asset_disposals_seq') AS n")).rows[0].n;
    const dispId = `DSP-${dispSeq}`;
    await tx.query(
      `INSERT INTO asset_disposals (id, asset_id, disposal_date, reason, sale_value_paise, book_value_paise, gain_or_loss_paise, disposed_by, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        dispId,
        row.id,
        evDate,
        cleanReason,
        salePaise !== null ? salePaise.toString() : null,
        bookPaise !== null ? bookPaise.toString() : null,
        gainOrLossPaise !== null ? gainOrLossPaise.toString() : null,
        actorId,
        nowIso,
      ]
    );

    await tx.query(
      "UPDATE assets SET state = 'disposed', holder_id = NULL, disposed_on = $1, version = version + 1, updated_at = $2 WHERE id = $3",
      [evDate, nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, notes, created_at)
       VALUES ($1, 'disposed', $2, $3, 'retired', 'disposed', $4, $5)`,
      [row.id, evDate, actorId, cleanReason, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "asset-disposed",
      detail: `${row.tag} disposed`,
      meta: { assetId: row.id, disposalId: dispId },
      now,
    });

    const updated = (await tx.query("SELECT * FROM assets WHERE id = $1", [row.id])).rows[0];
    const disp = (await tx.query("SELECT * FROM asset_disposals WHERE id = $1", [dispId])).rows[0];
    return { ok: true, record: formatFullAsset(updated, can(actorPerms, "assets:view-values"), disp) };
  });
}

export async function reportAssetIssue(db, { actorId, assetId, issue, now = Date.now() }) {
  const cleanIssue = String(issue ?? "").trim();
  if (cleanIssue.length < 3 || cleanIssue.length > 300) return fail("Describe the issue in 3 to 300 characters.", "issue");
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1)", [assetId])).rows[0];
    if (!row || row.holder_id !== actorId) return fail("Not found.", null, 404);
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, person_id, notes, created_at)
       VALUES ($1, 'issue-reported', $2, $3, $4, $4, $3, $5, $6)`,
      [row.id, today, actorId, row.state, cleanIssue, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: actorId,
      kind: "asset-issue-reported",
      detail: `${row.tag}: ${cleanIssue}`,
      meta: { assetId: row.id },
      now,
    });
    return { ok: true, record: { assetId: row.id, reported: true } };
  });
}

// ---------- asset requests ----------

async function activeManagerId(tx, userId) {
  const row = (await tx.query("SELECT reporting_manager_id FROM users WHERE id = $1", [userId])).rows[0];
  if (!row?.reporting_manager_id || row.reporting_manager_id === userId) return null;
  const mgr = (await tx.query("SELECT id, status FROM users WHERE id = $1", [row.reporting_manager_id])).rows[0];
  return mgr && mgr.status !== "inactive" ? mgr.id : null;
}

async function otherAdminApproversCount(tx, excludeId) {
  const rows = (
    await tx.query(
      `SELECT u.id
       FROM users u
       JOIN role_permissions rp ON rp.role_key = u.role
       WHERE u.role = 'admin' AND rp.permission_id = 'assets:approve' AND u.status <> 'inactive' AND u.id <> $1`,
      [excludeId]
    )
  ).rows;
  return rows.length;
}

export async function submitAssetRequest(db, { userId, assetType, reason, replacesTag = null, now = Date.now() }) {
  const type = String(assetType ?? "").trim().toLowerCase();
  if (!Object.hasOwn(ASSET_CATEGORIES, type)) return fail("Choose a valid asset category.", "assetType");
  const cleanReason = String(reason ?? "").trim();
  if (!cleanReason) return fail("Reason is required.", "reason");
  const cleanReplaces = replacesTag ? String(replacesTag).trim().toUpperCase() : null;
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const user = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [userId])).rows[0];
    if (!user) return fail("Employee not found.", null, 404);
    if (user.status === "inactive") return fail("Inactive employees cannot request assets.", null, 403);

    if (cleanReplaces) {
      const oldAsset = (await tx.query("SELECT * FROM assets WHERE LOWER(tag) = LOWER($1)", [cleanReplaces])).rows[0];
      if (!oldAsset || oldAsset.state !== "assigned" || oldAsset.holder_id !== userId) {
        return fail("You can only replace equipment assigned to you.", "replacesTag");
      }
      if (oldAsset.category !== type) {
        return fail(`${cleanReplaces} isn't a ${type}.`, "replacesTag");
      }
    }

    const mgrId = await activeManagerId(tx, userId);
    const route = await approverFor(tx, userId, "assets", today);
    const history = [{ stage: "manager", byUserId: userId, decision: "applied", at: nowIso, note: "" }];
    let status = "pending";
    let stage;

    if (user.role === "admin") {
      history.push({ stage: "manager", byUserId: userId, decision: "auto-approved", at: nowIso, note: "Auto-approved (Admin)" });
      history.push({ stage: "admin", byUserId: userId, decision: "auto-approved", at: nowIso, note: "Auto-approved (Admin)" });
      status = "approved";
      stage = "fulfilment";
    } else if (route.approverId) {
      stage = "manager";
    } else if ((await otherAdminApproversCount(tx, userId)) > 0) {
      history.push({ stage: "manager", byUserId: null, decision: "skipped", at: nowIso, note: "No manager on file" });
      stage = "admin";
    } else {
      return fail("Nobody can approve this request at the moment.");
    }

    const seq = (await tx.query("SELECT nextval('asset_requests_seq') AS n")).rows[0].n;
    const id = `ARQ-${seq}`;

    await tx.query(
      `INSERT INTO asset_requests
         (id, user_id, asset_type, reason, replaces_tag, status, stage, manager_id, applied_on, history, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, 1, $11, $11)`,
      [id, userId, type, cleanReason, cleanReplaces, status, stage, mgrId, today, JSON.stringify(history), nowIso]
    );
    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: "asset-request-submitted",
      detail: `${id}: ${type}`,
      meta: { requestId: id, assetType: type },
      now,
    });

    return { ok: true, record: formatAssetRequest((await tx.query("SELECT * FROM asset_requests WHERE id = $1", [id])).rows[0]) };
  });
}

export async function decideAssetRequest(
  db,
  { actorId, actorRole, actorPerms, requestId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (decision !== "approve" && decision !== "reject") {
    return fail('Decision must be "approve" or "reject".', "decision");
  }
  const cleanNote = String(note ?? "").trim();
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM asset_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("Not found.", null, 404);
    if (row.user_id === actorId) return fail("You can't decide your own asset request.", null, 403);

    const route = await routeFor(tx, { userId: row.user_id, kind: "assets", sentOn: row.applied_on }, today);
    const currentMgrId = route.approverId;
    const hasApprove = can(actorPerms, "assets:approve");
    const isResolvedMgr = decidesRoute(route, actorId);
    const alreadyMgrApproved = (row.history ?? []).some(
      (h) => h.stage === "manager" && h.byUserId === actorId && h.decision === "approved"
    );
    if (!hasApprove && !isResolvedMgr && !alreadyMgrApproved) {
      return fail("You don't have permission to decide this asset request.", null, 403);
    }

    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    // Idempotent decision if already decided (or manager re-approving at admin stage).
    if (row.status !== "pending") {
      if (row.status === "approved" || row.status === "fulfilled" || row.status === "rejected" || decision === "approve") {
        return { ok: true, record: formatAssetRequest(row) };
      }
      return fail(`This request is already ${row.status}.`);
    }

    if (row.stage === "manager") {
      if (currentMgrId && !isResolvedMgr) {
        return fail("Only the requester's resolved approver can decide the manager stage right now.", null, 403);
      }
      if (!currentMgrId && !(actorRole === "admin" && hasApprove)) {
        return fail("Only an Admin can decide this request now.", null, 403);
      }
    } else if (row.stage === "admin") {
      if (decision === "approve" && alreadyMgrApproved && !(actorRole === "admin" && hasApprove)) {
        return { ok: true, record: formatAssetRequest(row) };
      }
      if (!(actorRole === "admin" && hasApprove)) {
        return fail("Only an Admin can decide this request at the Admin stage.", null, 403);
      }
    }

    if (decision === "reject" && !cleanNote) return fail("Add a note saying why the request is rejected.", "note");

    const entry = {
      stage: row.stage,
      byUserId: actorId,
      decision: decision === "approve" ? "approved" : "rejected",
      at: nowIso,
      note: cleanNote,
    };

    if (decision === "reject") {
      const history = [...(row.history ?? []), entry];
      await tx.query(
        `UPDATE asset_requests SET status = 'rejected', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3`,
        [JSON.stringify(history), nowIso, row.id]
      );
      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "asset-request-rejected",
        detail: `${row.id} rejected at ${row.stage}`,
        meta: { requestId: row.id },
        now,
      });
      if (row.stage === "manager") {
        await recordEscalatedDecision(tx, route, {
          deciderId: actorId,
          requesterId: row.user_id,
          detail: `Asset request ${row.id} rejected after escalation`,
          now,
        });
      }
      return { ok: true, record: formatAssetRequest((await tx.query("SELECT * FROM asset_requests WHERE id = $1", [row.id])).rows[0]) };
    }

    let nextStatus = "approved";
    let nextStage = "fulfilment";
    const extra = [];
    if (row.stage === "manager") {
      if ((await otherAdminApproversCount(tx, row.user_id)) > 0) {
        nextStatus = "pending";
        nextStage = "admin";
      } else {
        extra.push({ stage: "admin", byUserId: null, decision: "skipped", at: nowIso, note: "Nobody else can decide the Admin stage" });
      }
    }

    const history = [...(row.history ?? []), entry, ...extra];
    await tx.query(
      `UPDATE asset_requests SET status = $1, stage = $2, history = $3::jsonb, version = version + 1, updated_at = $4 WHERE id = $5`,
      [nextStatus, nextStage, JSON.stringify(history), nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: nextStatus === "approved" ? "asset-request-approved" : "asset-request-stage-approved",
      detail: `${row.id} -> ${nextStage}`,
      meta: { requestId: row.id, stage: row.stage, nextStatus },
      now,
    });
    if (row.stage === "manager") {
      await recordEscalatedDecision(tx, route, {
        deciderId: actorId,
        requesterId: row.user_id,
        detail: `Asset request ${row.id} approved after escalation`,
        now,
      });
    }
    return { ok: true, record: formatAssetRequest((await tx.query("SELECT * FROM asset_requests WHERE id = $1", [row.id])).rows[0]) };
  });
}

export async function fulfilAssetRequest(
  db,
  { actorId, actorPerms, requestId, assetIdOrTag, date = null, condition = "good", notes = "", expectedVersion = undefined, now = Date.now() }
) {
  const nowIso = new Date(now).toISOString();
  const today = officeNow(now).date;
  const evDate = date ? String(date).trim() : today;
  if (dayNo(evDate) === null || evDate > today) return fail("Invalid issue date.", "date");
  if (!CONDITIONS.includes(condition)) return fail("Condition must be good, fair, or poor.", "condition");

  return db.transaction(async (tx) => {
    const reqRow = (await tx.query("SELECT * FROM asset_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!reqRow) return fail("Not found.", null, 404);
    const vErr = checkVersion(expectedVersion, reqRow.version);
    if (vErr) return vErr;
    if (reqRow.status === "fulfilled") {
      return { ok: true, record: formatAssetRequest(reqRow) };
    }
    if (reqRow.status !== "approved") {
      return fail(reqRow.status === "pending" ? "This request is still waiting for approval." : `This request is already ${reqRow.status}.`);
    }

    const asset = (
      await tx.query("SELECT * FROM assets WHERE id = $1 OR LOWER(tag) = LOWER($1) FOR UPDATE", [assetIdOrTag])
    ).rows[0];
    if (!asset) return fail(`No asset ${assetIdOrTag}.`, "tag", 404);
    if (asset.category !== reqRow.asset_type) {
      return fail(`${asset.tag} isn't a ${reqRow.asset_type}.`, "tag");
    }
    if (!TRANSITIONS[asset.state].includes("assigned")) {
      return fail(`${asset.tag} is ${asset.state}: only an asset in store can be issued.`, "tag", 409);
    }
    const empState = await getEmploymentState(tx, reqRow.user_id, evDate);
    if (empState !== "during") return fail("Requester has left and cannot be issued equipment.");

    await tx.query(
      `INSERT INTO asset_assignments
         (asset_id, person_id, assigned_from, assigned_to, issued_by, condition_at_issue, issue_notes, created_at, updated_at)
       VALUES ($1, $2, $3, NULL, $4, $5, $6, $7, $7)`,
      [asset.id, reqRow.user_id, evDate, actorId, condition, String(notes ?? "").trim(), nowIso]
    );
    await tx.query(
      "UPDATE assets SET state = 'assigned', holder_id = $1, condition = $2, version = version + 1, updated_at = $3 WHERE id = $4",
      [reqRow.user_id, condition, nowIso, asset.id]
    );
    await tx.query(
      `INSERT INTO asset_events (asset_id, kind, event_date, by_id, from_state, to_state, person_id, condition, notes, created_at)
       VALUES ($1, 'issued', $2, $3, 'in-store', 'assigned', $4, $5, $6, $7)`,
      [asset.id, evDate, actorId, reqRow.user_id, condition, String(notes ?? "").trim(), nowIso]
    );

    const history = [
      ...(reqRow.history ?? []),
      { stage: "fulfilment", byUserId: actorId, decision: "fulfilled", at: nowIso, note: asset.tag },
    ];
    await tx.query(
      `UPDATE asset_requests SET status = 'fulfilled', stage = 'done', asset_id = $1, asset_tag = $2, history = $3::jsonb, version = version + 1, updated_at = $4 WHERE id = $5`,
      [asset.id, asset.tag, JSON.stringify(history), nowIso, reqRow.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: reqRow.user_id,
      kind: "asset-request-fulfilled",
      detail: `${reqRow.id}: issued ${asset.tag}`,
      meta: { requestId: reqRow.id, assetId: asset.id, tag: asset.tag },
      now,
    });

    const updatedReq = (await tx.query("SELECT * FROM asset_requests WHERE id = $1", [reqRow.id])).rows[0];
    const updatedAsset = (await tx.query("SELECT * FROM assets WHERE id = $1", [asset.id])).rows[0];
    return {
      ok: true,
      record: {
        ...formatAssetRequest(updatedReq),
        asset: formatFullAsset(updatedAsset, can(actorPerms, "assets:view-values")),
      },
    };
  });
}

export async function listAssetRequests(db, { viewerId, viewerPerms }) {
  const canAll = can(viewerPerms, "assets:approve") || can(viewerPerms, "assets:assign") || can(viewerPerms, "assets:view-all");
  const rows = (await db.query("SELECT * FROM asset_requests ORDER BY created_at DESC, id DESC")).rows;
  let visible = rows;
  if (!canAll) {
    const reports = new Set(
      (await db.query("SELECT id FROM users WHERE reporting_manager_id = $1", [viewerId])).rows.map((r) => r.id)
    );
    visible = rows.filter((r) => r.user_id === viewerId || reports.has(r.user_id));
  }
  return { ok: true, record: { requests: visible.map(formatAssetRequest) } };
}

export async function getAssetRequest(db, { viewerId, viewerPerms, requestId, now = Date.now() }) {
  const row = (await db.query("SELECT * FROM asset_requests WHERE id = $1", [requestId])).rows[0];
  if (!row) return fail("Not found.", null, 404);
  const subject = (await db.query("SELECT reporting_manager_id FROM users WHERE id = $1", [row.user_id])).rows[0];
  const route = await routeFor(db, { userId: row.user_id, kind: "assets", sentOn: row.applied_on }, officeNow(now).date);
  const allowed =
    row.user_id === viewerId ||
    subject?.reporting_manager_id === viewerId ||
    decidesRoute(route, viewerId) ||
    can(viewerPerms, "assets:approve") ||
    can(viewerPerms, "assets:assign") ||
    can(viewerPerms, "assets:view-all");
  if (!allowed) return fail("Not found.", null, 404);
  return { ok: true, record: formatAssetRequest(row) };
}

export async function cancelAssetRequest(db, { actorId, requestId, expectedVersion = undefined, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM asset_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("Not found.", null, 404);
    if (row.user_id !== actorId) return fail("Only the requester can cancel this request.", null, 403);
    if (row.status === "cancelled") {
      return { ok: true, idempotent: true, record: formatAssetRequest(row) };
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status !== "pending") {
      return fail("Only pending requests can be cancelled.", "status", 409);
    }
    const history = [...(row.history ?? []), { stage: row.stage, byUserId: actorId, decision: "cancelled", at: nowIso, note: "" }];
    await tx.query(
      "UPDATE asset_requests SET status = 'cancelled', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3",
      [JSON.stringify(history), nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "asset-request-cancelled",
      detail: `${row.id} cancelled`,
      meta: { requestId: row.id },
      now,
    });
    const updated = (await tx.query("SELECT * FROM asset_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatAssetRequest(updated) };
  });
}

export async function closeAssetRequest(db, { actorId, actorPerms, requestId, note = "", expectedVersion = undefined, now = Date.now() }) {
  if (!can(actorPerms, "assets:assign")) return fail("Not allowed.", null, 403);
  const cleanNote = String(note ?? "").trim();
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM asset_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail("Not found.", null, 404);
    if (row.status === "closed") {
      return { ok: true, idempotent: true, record: formatAssetRequest(row) };
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status !== "approved" || row.stage !== "fulfilment") {
      return fail("Only approved requests awaiting fulfilment can be closed.", "status", 409);
    }
    const history = [...(row.history ?? []), { stage: "fulfilment", byUserId: actorId, decision: "closed", at: nowIso, note: cleanNote }];
    await tx.query(
      "UPDATE asset_requests SET status = 'closed', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3",
      [JSON.stringify(history), nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "asset-request-closed",
      detail: `${row.id} closed without issue`,
      meta: { requestId: row.id },
      now,
    });
    const updated = (await tx.query("SELECT * FROM asset_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatAssetRequest(updated) };
  });
}