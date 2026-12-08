import { writeAudit } from "./audit.js";
import { getEmploymentState } from "./employees.js";
import { dayNo, officeNow } from "./geo.js";

export const STOCK_CATEGORIES = ["it", "furniture", "stationery", "pantry"];
export const ITEM_KINDS = ["consumable", "access-card"];
export const LEDGER_KINDS = ["opening", "receive", "issue", "return", "transfer", "adjust"];
export const MAX_QTY = 1_000_000;
export const MAX_RUPEES_BIG = 100_000_000_000n;
const DATE_MIN = "1990-01-01";
const DATE_MAX = "2100-12-31";
const LOCATION_ID_RE = /^[a-z0-9][a-z0-9-]{1,39}$/;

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

function cleanText(value, label, { min = 0, max = 120, required = false } = {}) {
  const s = String(value ?? "").trim();
  if (!s) return required ? { error: `${label} is required.` } : { value: "" };
  if (/[<>]/.test(s)) return { error: `${label} can't contain < or >.` };
  if (s.length < min) return { error: `${label} needs at least ${min} characters.` };
  if (s.length > max) return { error: `${label} can be at most ${max} characters.` };
  return { value: s };
}

// Parse non-negative number/string with up to 2 decimal places into hundredths BigInt.
export function toHundredths(value, { allowZero = false, max = MAX_QTY } = {}) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && !Number.isFinite(value)) return null;
  const s = typeof value === "number" ? String(value) : String(value).trim();
  if (!s || /e/i.test(s)) return null;
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return null;
  const h = BigInt(m[1]) * 100n + BigInt((m[2] ?? "").padEnd(2, "0"));
  if (!allowZero && h === 0n) return null;
  if (h > BigInt(max) * 100n) return null;
  return h;
}

export const hundredthsToNumber = (h) => Number(h) / 100;

function parseSignedHundredths(value, max = MAX_QTY) {
  if (value === null || value === undefined || value === "") return null;
  const s = typeof value === "number" ? (Number.isFinite(value) ? String(value) : "") : String(value).trim();
  if (!s || /e/i.test(s)) return null;
  const m = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return null;
  const mag = BigInt(m[2]) * 100n + BigInt((m[3] ?? "").padEnd(2, "0"));
  if (mag === 0n || mag > BigInt(max) * 100n) return null;
  return m[1] === "-" ? -mag : mag;
}

function parsePricePaise({ unitPricePaise, unitPrice }) {
  if (unitPricePaise !== undefined && unitPricePaise !== null && unitPricePaise !== "") {
    const n = Number(unitPricePaise);
    if (!Number.isSafeInteger(n) || n < 0 || BigInt(n) > MAX_RUPEES_BIG * 100n) {
      return { error: "Unit price must be a non-negative integer in paise." };
    }
    return { value: BigInt(n) };
  }
  if (unitPrice !== undefined && unitPrice !== null && unitPrice !== "") {
    const h = toHundredths(unitPrice, { allowZero: true, max: Number(MAX_RUPEES_BIG) });
    if (h === null) return { error: "Unit price must be 0 or more with at most 2 decimals." };
    return { value: h };
  }
  return { value: null };
}

function validDate(iso, today) {
  const s = String(iso ?? "").trim();
  if (!s || dayNo(s) === null || s < DATE_MIN || s > DATE_MAX) return { error: "Pick a valid date." };
  if (s > today) return { error: `Date cannot be after ${today}.` };
  return { value: s };
}

const roundDiv = (num, den) => (2n * num + den) / (2n * den);

function stockStatusOf(onHandH, reorderH) {
  if (onHandH <= 0n) return reorderH > 0n ? "out" : "none";
  return onHandH < reorderH ? "low" : "in";
}

function formatLocation(row, onHandUnits = null) {
  return {
    id: row.id,
    name: row.name,
    officeId: row.office_id ?? null,
    active: Boolean(row.active),
    version: Number(row.version),
    ...(onHandUnits !== null ? { units: onHandUnits } : {}),
  };
}

function formatItem(row, onHandH = 0n, byLocationMap = null) {
  const reorderH = BigInt(row.reorder_level_hundredths ?? 0);
  const priceP = row.unit_price_paise !== null && row.unit_price_paise !== undefined ? BigInt(row.unit_price_paise) : null;
  const valuePaise = priceP !== null ? Number(onHandH >= 0n ? roundDiv(onHandH * priceP, 100n) : 0n) : null;
  const onHand = hundredthsToNumber(onHandH);
  const reorderLevel = hundredthsToNumber(reorderH);
  const status = stockStatusOf(onHandH, reorderH);
  const byLocation = byLocationMap
    ? Object.fromEntries([...byLocationMap.entries()].map(([locId, h]) => [locId, hundredthsToNumber(h)]))
    : undefined;

  return {
    id: row.id,
    sku: row.sku ?? "",
    name: row.name,
    category: row.category,
    itemKind: row.item_kind,
    unit: row.unit,
    reorderLevel,
    reorderLevelHundredths: Number(reorderH),
    unitPricePaise: priceP !== null ? Number(priceP) : null,
    defaultLocationId: row.default_location_id ?? null,
    active: Boolean(row.active),
    version: Number(row.version),
    onHand,
    onHandHundredths: Number(onHandH),
    status,
    needsReorder: status === "low" || status === "out",
    valuePaise,
    ...(byLocation !== undefined ? { byLocation } : {}),
  };
}

function formatMovement(row) {
  return {
    id: row.id,
    seq: Number(row.seq),
    itemId: row.item_id,
    locationId: row.location_id,
    kind: row.kind,
    qty: hundredthsToNumber(BigInt(row.qty_hundredths)),
    qtyHundredths: Number(row.qty_hundredths),
    delta: hundredthsToNumber(BigInt(row.delta_hundredths)),
    deltaHundredths: Number(row.delta_hundredths),
    date: row.move_date,
    byPersonId: row.by_person_id,
    toPersonId: row.to_person_id ?? null,
    department: row.department_code ?? null,
    reason: row.reason,
    reference: row.reference ?? "",
    transferId: row.transfer_id ?? null,
    counterpartyLocationId: row.counterparty_location_id ?? null,
    reverses: row.reverses ?? null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

async function computeBalancesForItem(tx, itemId, asOf = null) {
  const rows = (
    await tx.query(
      `SELECT location_id, COALESCE(SUM(delta_hundredths), 0) AS total
       FROM stock_ledger
       WHERE item_id = $1 ${asOf ? "AND move_date <= $2" : ""}
       GROUP BY location_id`,
      asOf ? [itemId, asOf] : [itemId]
    )
  ).rows;
  let totalH = 0n;
  const byLoc = new Map();
  for (const r of rows) {
    const h = BigInt(r.total);
    byLoc.set(r.location_id, h);
    totalH += h;
  }
  return { totalH, byLoc };
}

async function computeAllBalances(db, asOf = null) {
  const rows = (
    await db.query(
      `SELECT item_id, location_id, COALESCE(SUM(delta_hundredths), 0) AS total
       FROM stock_ledger
       ${asOf ? "WHERE move_date <= $1" : ""}
       GROUP BY item_id, location_id`,
      asOf ? [asOf] : []
    )
  ).rows;
  const itemTotals = new Map();
  const itemLocs = new Map();
  for (const r of rows) {
    const h = BigInt(r.total);
    itemTotals.set(r.item_id, (itemTotals.get(r.item_id) ?? 0n) + h);
    let m = itemLocs.get(r.item_id);
    if (!m) {
      m = new Map();
      itemLocs.set(r.item_id, m);
    }
    m.set(r.location_id, h);
  }
  return { itemTotals, itemLocs };
}

// Verify that appending synthetic ledger row(s) keeps every location balance >= 0 and every person's net held >= 0 across time.
function validateChronologicalLedger(existingRows, additions, itemUnit) {
  const combined = [...existingRows, ...additions].sort((a, b) => {
    const c = String(a.move_date).localeCompare(String(b.move_date));
    return c !== 0 ? c : Number(a.seq) - Number(b.seq);
  });

  const locBal = new Map();
  const personNet = new Map();

  for (const m of combined) {
    const delta = BigInt(m.delta_hundredths);
    const prev = locBal.get(m.location_id) ?? 0n;
    const next = prev + delta;
    if (next < 0n) {
      return `That would take stock at ${m.location_id} below zero on ${m.move_date} (only ${hundredthsToNumber(prev)} ${itemUnit} available then).`;
    }
    locBal.set(m.location_id, next);

    if (m.to_person_id && (m.kind === "issue" || m.kind === "return")) {
      const signed = m.kind === "issue" ? BigInt(m.qty_hundredths) : -BigInt(m.qty_hundredths);
      const pPrev = personNet.get(m.to_person_id) ?? 0n;
      const pNext = pPrev + signed;
      if (pNext < 0n) {
        return `That is more than was issued to them: ${hundredthsToNumber(pPrev)} ${itemUnit} on ${m.move_date}.`;
      }
      personNet.set(m.to_person_id, pNext);
    }
  }
  return null;
}

// ---------- locations ----------

export async function listLocations(db) {
  const rows = (await db.query("SELECT * FROM stock_locations ORDER BY name ASC, id ASC")).rows;
  return { ok: true, record: { locations: rows.map((r) => formatLocation(r)) } };
}

export async function createLocation(db, { actorId, fields = {}, now = Date.now() }) {
  const rawId = String(fields.id ?? "").trim().toLowerCase();
  if (!LOCATION_ID_RE.test(rawId)) {
    return fail("Location id must be 2 to 40 lowercase letters, digits, or dashes.", "id");
  }
  const nameRes = cleanText(fields.name, "Location name", { min: 2, max: 80, required: true });
  if (nameRes.error) return fail(nameRes.error, "name");
  const officeId = fields.officeId ? String(fields.officeId).trim() : null;
  const active = fields.active === undefined ? true : Boolean(fields.active);
  const nowIso = new Date(now).toISOString();

  try {
    return await db.transaction(async (tx) => {
      if (officeId) {
        const off = (await tx.query("SELECT id FROM offices WHERE id = $1", [officeId])).rows[0];
        if (!off) return fail(`No office with id ${officeId}.`, "officeId");
      }
      await tx.query(
        `INSERT INTO stock_locations (id, name, office_id, active, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 1, $5, $5)`,
        [rawId, nameRes.value, officeId, active, nowIso]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "stock-location-added",
        detail: `${rawId}: ${nameRes.value}`,
        meta: { locationId: rawId },
        now,
      });
      const saved = (await tx.query("SELECT * FROM stock_locations WHERE id = $1", [rawId])).rows[0];
      return { ok: true, record: formatLocation(saved) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      const msg = String(err?.constraint ?? err?.message ?? "");
      if (msg.includes("idx_stock_locations_name_lower")) {
        return fail(`There is already a location called ${nameRes.value}.`, "name", 409);
      }
      return fail(`Location ${rawId} already exists.`, "id", 409);
    }
    throw err;
  }
}

export async function updateLocation(db, { actorId, locationId, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  try {
    return await db.transaction(async (tx) => {
      const row = (await tx.query("SELECT * FROM stock_locations WHERE id = $1 FOR UPDATE", [locationId])).rows[0];
      if (!row) return fail(`No location ${locationId}.`, null, 404);
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;

      let nextName = row.name;
      if ("name" in changes) {
        const nr = cleanText(changes.name, "Location name", { min: 2, max: 80, required: true });
        if (nr.error) return fail(nr.error, "name");
        nextName = nr.value;
      }
      let nextOffice = row.office_id;
      if ("officeId" in changes) {
        nextOffice = changes.officeId ? String(changes.officeId).trim() : null;
        if (nextOffice) {
          const off = (await tx.query("SELECT id FROM offices WHERE id = $1", [nextOffice])).rows[0];
          if (!off) return fail(`No office with id ${nextOffice}.`, "officeId");
        }
      }
      const nextActive = "active" in changes ? Boolean(changes.active) : row.active;

      await tx.query(
        `UPDATE stock_locations
         SET name = $1, office_id = $2, active = $3, version = version + 1, updated_at = $4
         WHERE id = $5`,
        [nextName, nextOffice, nextActive, nowIso, row.id]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "stock-location-changed",
        detail: `${row.id}: updated`,
        meta: { locationId: row.id },
        now,
      });
      const updated = (await tx.query("SELECT * FROM stock_locations WHERE id = $1", [row.id])).rows[0];
      return { ok: true, record: formatLocation(updated) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      return fail("Location name is already in use.", "name", 409);
    }
    throw err;
  }
}

// ---------- items & reads ----------

export async function listItems(db, { category = null, itemKind = null, activeOnly = false, asOf = null } = {}) {
  const clauses = [];
  const params = [];
  if (category) {
    params.push(String(category).trim().toLowerCase());
    clauses.push(`category = $${params.length}`);
  }
  if (itemKind) {
    params.push(String(itemKind).trim().toLowerCase());
    clauses.push(`item_kind = $${params.length}`);
  }
  if (activeOnly) {
    clauses.push("active = TRUE");
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = (await db.query(`SELECT * FROM stock_items ${where} ORDER BY name ASC, id ASC`, params)).rows;
  const { itemTotals, itemLocs } = await computeAllBalances(db, asOf);
  return {
    ok: true,
    record: {
      items: rows.map((r) => formatItem(r, itemTotals.get(r.id) ?? 0n, itemLocs.get(r.id) ?? new Map())),
    },
  };
}

export async function getItem(db, { itemId, asOf = null }) {
  const row = (await db.query("SELECT * FROM stock_items WHERE id = $1", [itemId])).rows[0];
  if (!row) return fail("Stock item not found.", null, 404);
  const { totalH, byLoc } = await computeBalancesForItem(db, row.id, asOf);
  return { ok: true, record: formatItem(row, totalH, byLoc) };
}

export async function listLowStock(db) {
  const res = await listItems(db, { activeOnly: true });
  const low = res.record.items
    .filter((i) => i.reorderLevelHundredths > 0 && i.onHandHundredths <= i.reorderLevelHundredths)
    .sort((a, b) => a.onHandHundredths / a.reorderLevelHundredths - b.onHandHundredths / b.reorderLevelHundredths || a.name.localeCompare(b.name));
  return { ok: true, record: { items: low } };
}

export async function getInventorySummary(db) {
  const res = await listItems(db);
  const items = res.record.items;
  const blank = () => ({ items: 0, units: 0, valuePaise: 0 });
  const out = {
    items: 0,
    units: 0,
    valuePaise: 0,
    lowStockCount: 0,
    byCategory: Object.fromEntries(STOCK_CATEGORIES.map((c) => [c, blank()])),
    byStatus: { in: 0, low: 0, out: 0, none: 0 },
  };
  for (const i of items) {
    out.items += 1;
    out.units += i.onHand;
    out.valuePaise += i.valuePaise ?? 0;
    const cat = out.byCategory[i.category];
    if (cat) {
      cat.items += 1;
      cat.units += i.onHand;
      cat.valuePaise += i.valuePaise ?? 0;
    }
    if (i.status in out.byStatus) out.byStatus[i.status] += 1;
    if (i.active && i.reorderLevelHundredths > 0 && i.onHandHundredths <= i.reorderLevelHundredths) {
      out.lowStockCount += 1;
    }
  }
  return { ok: true, record: { summary: out, items } };
}

export async function listMovements(db, { itemId = null, locationId = null, personId = null, kind = null } = {}) {
  const clauses = [];
  const params = [];
  if (itemId) {
    params.push(itemId);
    clauses.push(`item_id = $${params.length}`);
  }
  if (locationId) {
    params.push(locationId);
    clauses.push(`location_id = $${params.length}`);
  }
  if (personId) {
    params.push(personId);
    clauses.push(`to_person_id = $${params.length}`);
  }
  if (kind) {
    params.push(kind);
    clauses.push(`kind = $${params.length}`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = (await db.query(`SELECT * FROM stock_ledger ${where} ORDER BY move_date DESC, seq DESC`, params)).rows;
  return { ok: true, record: { movements: rows.map(formatMovement) } };
}

export async function listMyIssuedStock(db, { personId }) {
  const rows = (
    await db.query(
      `SELECT l.item_id, i.name, i.category, i.item_kind, i.unit,
              SUM(CASE WHEN l.kind = 'issue' THEN l.qty_hundredths
                       WHEN l.kind = 'return' THEN -l.qty_hundredths
                       ELSE 0 END) AS net_hundredths
       FROM stock_ledger l
       JOIN stock_items i ON i.id = l.item_id
       WHERE l.to_person_id = $1 AND l.kind IN ('issue', 'return')
       GROUP BY l.item_id, i.name, i.category, i.item_kind, i.unit
       HAVING SUM(CASE WHEN l.kind = 'issue' THEN l.qty_hundredths
                       WHEN l.kind = 'return' THEN -l.qty_hundredths
                       ELSE 0 END) > 0
       ORDER BY i.name ASC`,
      [personId]
    )
  ).rows;
  return {
    ok: true,
    record: {
      holdings: rows.map((r) => ({
        itemId: r.item_id,
        name: r.name,
        category: r.category,
        itemKind: r.item_kind,
        unit: r.unit,
        qty: hundredthsToNumber(BigInt(r.net_hundredths)),
        qtyHundredths: Number(r.net_hundredths),
      })),
    },
  };
}

export async function listUnreturnedStock(db, { personId = null, now = Date.now() } = {}) {
  const today = officeNow(now).date;
  const rows = (
    await db.query(
      `SELECT l.to_person_id AS person_id, u.name AS person_name, u.status AS person_status, u.date_of_leaving,
              l.item_id, i.name AS item_name, i.category, i.item_kind, i.unit,
              SUM(CASE WHEN l.kind = 'issue' THEN l.qty_hundredths
                       WHEN l.kind = 'return' THEN -l.qty_hundredths
                       ELSE 0 END) AS net_hundredths
       FROM stock_ledger l
       JOIN stock_items i ON i.id = l.item_id
       JOIN users u ON u.id = l.to_person_id
       WHERE l.to_person_id IS NOT NULL
         AND l.kind IN ('issue', 'return')
         ${personId ? "AND l.to_person_id = $1" : ""}
       GROUP BY l.to_person_id, u.name, u.status, u.date_of_leaving, l.item_id, i.name, i.category, i.item_kind, i.unit
       HAVING SUM(CASE WHEN l.kind = 'issue' THEN l.qty_hundredths
                       WHEN l.kind = 'return' THEN -l.qty_hundredths
                       ELSE 0 END) > 0
       ORDER BY u.name ASC, i.name ASC`,
      personId ? [personId] : []
    )
  ).rows;

  const empStateCache = new Map();
  const out = [];
  for (const r of rows) {
    let empState = empStateCache.get(r.person_id);
    if (!empState) {
      empState = await getEmploymentState(db, r.person_id, today);
      empStateCache.set(r.person_id, empState);
    }
    const left =
      r.person_status === "inactive" ||
      empState !== "during" ||
      (r.date_of_leaving && r.date_of_leaving <= today);
    if (left) {
      out.push({
        personId: r.person_id,
        personName: r.person_name,
        exitDate: r.date_of_leaving ?? null,
        itemId: r.item_id,
        itemName: r.item_name,
        category: r.category,
        itemKind: r.item_kind,
        unit: r.unit,
        qty: hundredthsToNumber(BigInt(r.net_hundredths)),
        qtyHundredths: Number(r.net_hundredths),
      });
    }
  }
  return { ok: true, record: { unreturned: out } };
}

// ---------- writes: items ----------

export async function createItem(db, { actorId, fields = {}, now = Date.now() }) {
  const nameRes = cleanText(fields.name, "Name", { min: 2, max: 80, required: true });
  if (nameRes.error) return fail(nameRes.error, "name");
  const sku = String(fields.sku ?? "").trim().toUpperCase();
  if (sku && !/^[A-Z0-9][A-Z0-9-]{1,31}$/.test(sku)) {
    return fail("SKU must be 2 to 32 letters, digits, or dashes.", "sku");
  }
  const category = String(fields.category ?? "").trim().toLowerCase();
  if (!STOCK_CATEGORIES.includes(category)) return fail("Choose a valid stock category.", "category");
  const itemKind = String(fields.itemKind ?? "consumable").trim().toLowerCase();
  if (!ITEM_KINDS.includes(itemKind)) return fail("itemKind must be consumable or access-card.", "itemKind");
  const unitRes = cleanText(fields.unit ?? (itemKind === "access-card" ? "card" : "unit"), "Unit", { min: 1, max: 20, required: true });
  if (unitRes.error) return fail(unitRes.error, "unit");

  const reorderH = fields.reorderLevel === undefined || fields.reorderLevel === null
    ? 0n
    : toHundredths(fields.reorderLevel, { allowZero: true });
  if (reorderH === null) return fail("Enter a valid reorder level (0 or more, max 2 decimals).", "reorderLevel");

  const priceRes = parsePricePaise(fields);
  if (priceRes.error) return fail(priceRes.error, "unitPrice");

  const defaultLocationId = fields.defaultLocationId ? String(fields.defaultLocationId).trim().toLowerCase() : null;
  const active = fields.active === undefined ? true : Boolean(fields.active);
  const nowIso = new Date(now).toISOString();

  try {
    return await runTx(db, async (tx) => {
      if (defaultLocationId) {
        const loc = (await tx.query("SELECT id FROM stock_locations WHERE id = $1", [defaultLocationId])).rows[0];
        if (!loc) return fail(`No stock location ${defaultLocationId}.`, "defaultLocationId");
      }
      const seq = (await tx.query("SELECT nextval('stock_items_seq') AS n")).rows[0].n;
      const id = `ITM-${seq}`;
      await tx.query(
        `INSERT INTO stock_items
           (id, sku, name, category, item_kind, unit, reorder_level_hundredths, unit_price_paise, default_location_id, active, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, $11, $11)`,
        [
          id,
          sku,
          nameRes.value,
          category,
          itemKind,
          unitRes.value,
          reorderH.toString(),
          priceRes.value !== null ? priceRes.value.toString() : null,
          defaultLocationId,
          active,
          nowIso,
        ]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "stock-item-added",
        detail: `${id}: ${nameRes.value}`,
        meta: { itemId: id, category, itemKind },
        now,
      });
      const saved = (await tx.query("SELECT * FROM stock_items WHERE id = $1", [id])).rows[0];
      return { ok: true, record: formatItem(saved, 0n, new Map()) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      const msg = String(err?.constraint ?? err?.message ?? "");
      if (msg.includes("idx_stock_items_sku_lower")) return fail(`SKU ${sku} is already in use.`, "sku", 409);
      return fail(`There is already an item called ${nameRes.value}.`, "name", 409);
    }
    throw err;
  }
}

export async function updateItem(db, { actorId, itemId, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  try {
    return await db.transaction(async (tx) => {
      const row = (await tx.query("SELECT * FROM stock_items WHERE id = $1 FOR UPDATE", [itemId])).rows[0];
      if (!row) return fail("Stock item not found.", null, 404);
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;

      let nextName = row.name;
      if ("name" in changes) {
        const nr = cleanText(changes.name, "Name", { min: 2, max: 80, required: true });
        if (nr.error) return fail(nr.error, "name");
        nextName = nr.value;
      }
      let nextSku = row.sku;
      if ("sku" in changes) {
        nextSku = String(changes.sku ?? "").trim().toUpperCase();
        if (nextSku && !/^[A-Z0-9][A-Z0-9-]{1,31}$/.test(nextSku)) {
          return fail("SKU must be 2 to 32 letters, digits, or dashes.", "sku");
        }
      }
      let nextCat = row.category;
      if ("category" in changes) {
        nextCat = String(changes.category ?? "").trim().toLowerCase();
        if (!STOCK_CATEGORIES.includes(nextCat)) return fail("Choose a valid stock category.", "category");
      }
      let nextUnit = row.unit;
      if ("unit" in changes) {
        const ur = cleanText(changes.unit, "Unit", { min: 1, max: 20, required: true });
        if (ur.error) return fail(ur.error, "unit");
        nextUnit = ur.value;
      }
      let nextReorderH = BigInt(row.reorder_level_hundredths);
      if ("reorderLevel" in changes) {
        const h = toHundredths(changes.reorderLevel, { allowZero: true });
        if (h === null) return fail("Enter a valid reorder level.", "reorderLevel");
        nextReorderH = h;
      }
      let nextPrice = row.unit_price_paise !== null ? BigInt(row.unit_price_paise) : null;
      if ("unitPricePaise" in changes || "unitPrice" in changes) {
        const pr = parsePricePaise(changes);
        if (pr.error) return fail(pr.error, "unitPrice");
        nextPrice = pr.value;
      }
      let nextLoc = row.default_location_id;
      if ("defaultLocationId" in changes) {
        nextLoc = changes.defaultLocationId ? String(changes.defaultLocationId).trim().toLowerCase() : null;
        if (nextLoc) {
          const loc = (await tx.query("SELECT id FROM stock_locations WHERE id = $1", [nextLoc])).rows[0];
          if (!loc) return fail(`No stock location ${nextLoc}.`, "defaultLocationId");
        }
      }
      const nextActive = "active" in changes ? Boolean(changes.active) : row.active;

      await tx.query(
        `UPDATE stock_items
         SET name = $1, sku = $2, category = $3, unit = $4, reorder_level_hundredths = $5, unit_price_paise = $6,
             default_location_id = $7, active = $8, version = version + 1, updated_at = $9
         WHERE id = $10`,
        [
          nextName,
          nextSku,
          nextCat,
          nextUnit,
          nextReorderH.toString(),
          nextPrice !== null ? nextPrice.toString() : null,
          nextLoc,
          nextActive,
          nowIso,
          row.id,
        ]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "stock-item-changed",
        detail: `${row.id}: updated`,
        meta: { itemId: row.id },
        now,
      });

      const updated = (await tx.query("SELECT * FROM stock_items WHERE id = $1", [row.id])).rows[0];
      const { totalH, byLoc } = await computeBalancesForItem(tx, row.id);
      return { ok: true, record: formatItem(updated, totalH, byLoc) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      const msg = String(err?.constraint ?? err?.message ?? "");
      if (msg.includes("idx_stock_items_sku_lower")) return fail("SKU is already in use.", "sku", 409);
      return fail("Item name is already in use.", "name", 409);
    }
    throw err;
  }
}

// ---------- writes: append-only stock ledger ----------

function normalizeMovementInput(fields = {}, { allowOpening = false } = {}) {
  let rawKind = String(fields.kind ?? fields.type ?? "").trim().toLowerCase();
  if (rawKind === "in") rawKind = "receive";
  else if (rawKind === "out") rawKind = "issue";
  else if (rawKind === "adjustment") rawKind = "adjust";
  else if (rawKind === "remove") {
    rawKind = "adjust";
    fields = { ...fields, direction: "down" };
  }

  if (rawKind === "opening" && !allowOpening) {
    return { error: "Use the opening balance endpoint to record an opening balance.", field: "kind" };
  }
  if (!LEDGER_KINDS.includes(rawKind) || (!allowOpening && rawKind === "opening")) {
    return { error: "Kind must be receive, issue, return, transfer, or adjust.", field: "kind" };
  }

  let qtyH;
  let deltaH;
  const rawQty = fields.qty ?? fields.quantity;
  if (rawKind === "adjust") {
    const signed = parseSignedHundredths(fields.delta ?? rawQty);
    if (signed === null) {
      return { error: `Enter a non-zero adjustment up to ${MAX_QTY} (max 2 decimals).`, field: "qty" };
    }
    const downDir = fields.direction === "down" || fields.direction === "out" || fields.direction === "remove";
    deltaH = downDir && signed > 0n ? -signed : signed;
    qtyH = deltaH < 0n ? -deltaH : deltaH;
  } else {
    qtyH = toHundredths(rawQty, { allowZero: false });
    if (qtyH === null) {
      return { error: `Enter a quantity more than 0, up to ${MAX_QTY}, with at most 2 decimals.`, field: "qty" };
    }
    deltaH = rawKind === "issue" ? -qtyH : qtyH;
  }

  return { kind: rawKind, qtyH, deltaH };
}

export async function recordMovement(
  db,
  { actorId, fields = {}, reversesRow = null, allowOpening = false, now = Date.now() }
) {
  const itemId = String(fields.itemId ?? "").trim();
  if (!itemId) return fail("Choose an item.", "itemId");

  const norm = normalizeMovementInput(fields, { allowOpening });
  if (norm.error) return fail(norm.error, norm.field);
  const { kind, qtyH, deltaH } = norm;

  const today = officeNow(now).date;
  const dateRes = validDate(fields.date ?? today, today);
  if (dateRes.error) return fail(dateRes.error, "date");
  const moveDate = dateRes.value;

  const reasonRes = cleanText(
    fields.reason ?? (kind === "opening" ? "Opening balance" : ""),
    "Reason",
    { min: 3, max: 200, required: true }
  );
  if (reasonRes.error) return fail(reasonRes.error, "reason");
  const refRes = cleanText(fields.reference ?? "", "Reference", { max: 40 });
  if (refRes.error) return fail(refRes.error, "reference");

  const fromLocId = String(fields.fromLocationId ?? fields.locationId ?? "").trim().toLowerCase();
  const toLocId = kind === "transfer" ? String(fields.toLocationId ?? "").trim().toLowerCase() : null;
  if (!fromLocId) return fail("Choose a stock location.", "locationId");
  if (kind === "transfer") {
    if (!toLocId) return fail("Choose a destination stock location.", "toLocationId");
    if (toLocId === fromLocId) return fail("Destination location must differ from source location.", "toLocationId");
  }

  const personId = String(fields.toPersonId ?? fields.personId ?? "").trim() || null;
  const deptCode = String(fields.department ?? fields.departmentCode ?? "").trim().toUpperCase() || null;
  if (personId && kind !== "issue" && kind !== "return") {
    return fail("Only an issue or a return names a person.", "toPersonId");
  }
  if (kind === "return" && !personId) {
    return fail("Say who handed it back.", "toPersonId");
  }
  if (deptCode && kind !== "issue") {
    return fail("Only stock going out can be issued to a department.", "department");
  }

  const nowIso = new Date(now).toISOString();

  try {
    return await runTx(db, async (tx) => {
      // Lock the stock item row to serialize all ledger balance checks on this item.
      const item = (await tx.query("SELECT * FROM stock_items WHERE id = $1 FOR UPDATE", [itemId])).rows[0];
      if (!item) return fail("Stock item not found.", "itemId", 404);
      if (!item.active && !reversesRow && (kind === "receive" || kind === "issue" || kind === "transfer")) {
        return fail(`${item.name} is inactive: only returns and adjustments can be recorded.`, "itemId");
      }

      const locIds = toLocId ? [fromLocId, toLocId].sort() : [fromLocId];
      for (const lid of locIds) {
        const loc = (await tx.query("SELECT * FROM stock_locations WHERE id = $1 FOR UPDATE", [lid])).rows[0];
        if (!loc) return fail(`No stock location ${lid}.`, lid === toLocId ? "toLocationId" : "locationId", 404);
        if (!loc.active && !reversesRow && kind !== "return") {
          return fail(`Location ${loc.name} is inactive.`, lid === toLocId ? "toLocationId" : "locationId");
        }
      }

      if (deptCode) {
        const dept = (await tx.query("SELECT code FROM departments WHERE code = $1", [deptCode])).rows[0];
        if (!dept) return fail(`No department ${deptCode}.`, "department");
      }

      if (personId) {
        const person = (await tx.query("SELECT id, name, status FROM users WHERE id = $1", [personId])).rows[0];
        if (!person) return fail(`No employee with id ${personId}.`, "toPersonId", 404);
        if (kind === "issue" && !reversesRow) {
          const empState = await getEmploymentState(tx, person.id, moveDate);
          if (person.status === "inactive" || empState !== "during") {
            return fail(`${person.name} has left and cannot be issued stock.`, "toPersonId");
          }
        }
      }

      if (kind === "opening") {
        const dupOpen = (
          await tx.query(
            "SELECT id FROM stock_ledger WHERE item_id = $1 AND location_id = $2 AND kind = 'opening'",
            [item.id, fromLocId]
          )
        ).rows[0];
        if (dupOpen) {
          return fail(`Opening balance is already recorded for ${item.name} at ${fromLocId}.`, "locationId", 409);
        }
      }

      const existingRows = (
        await tx.query("SELECT * FROM stock_ledger WHERE item_id = $1 ORDER BY move_date ASC, seq ASC", [item.id])
      ).rows;

      const synthetic = [];
      let transferId = null;
      if (kind === "transfer") {
        const tSeq = (await tx.query("SELECT nextval('stock_transfers_seq') AS n")).rows[0].n;
        transferId = `TR-${tSeq}`;
        const s1 = Number((await tx.query("SELECT nextval('stock_ledger_seq') AS n")).rows[0].n);
        const s2 = Number((await tx.query("SELECT nextval('stock_ledger_seq') AS n")).rows[0].n);
        synthetic.push(
          {
            id: `SM-${s1}`,
            seq: s1,
            item_id: item.id,
            location_id: fromLocId,
            kind: "transfer",
            qty_hundredths: qtyH.toString(),
            delta_hundredths: (-qtyH).toString(),
            move_date: moveDate,
            by_person_id: actorId,
            to_person_id: null,
            department_code: null,
            reason: reasonRes.value,
            reference: refRes.value,
            transfer_id: transferId,
            counterparty_location_id: toLocId,
            reverses: null,
          },
          {
            id: `SM-${s2}`,
            seq: s2,
            item_id: item.id,
            location_id: toLocId,
            kind: "transfer",
            qty_hundredths: qtyH.toString(),
            delta_hundredths: qtyH.toString(),
            move_date: moveDate,
            by_person_id: actorId,
            to_person_id: null,
            department_code: null,
            reason: reasonRes.value,
            reference: refRes.value,
            transfer_id: transferId,
            counterparty_location_id: fromLocId,
            reverses: null,
          }
        );
      } else {
        const s1 = Number((await tx.query("SELECT nextval('stock_ledger_seq') AS n")).rows[0].n);
        synthetic.push({
          id: `SM-${s1}`,
          seq: s1,
          item_id: item.id,
          location_id: fromLocId,
          kind,
          qty_hundredths: qtyH.toString(),
          delta_hundredths: deltaH.toString(),
          move_date: moveDate,
          by_person_id: actorId,
          to_person_id: personId,
          department_code: deptCode,
          reason: reasonRes.value,
          reference: refRes.value,
          transfer_id: null,
          counterparty_location_id: null,
          reverses: reversesRow ? reversesRow.id : null,
        });
      }

      const problem = validateChronologicalLedger(existingRows, synthetic, item.unit);
      if (problem) return fail(problem, "qty", 400);

      for (const row of synthetic) {
        await tx.query(
          `INSERT INTO stock_ledger
             (id, seq, item_id, location_id, kind, qty_hundredths, delta_hundredths, move_date,
              by_person_id, to_person_id, department_code, reason, reference, transfer_id, counterparty_location_id, reverses, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
          [
            row.id,
            row.seq,
            row.item_id,
            row.location_id,
            row.kind,
            row.qty_hundredths,
            row.delta_hundredths,
            row.move_date,
            row.by_person_id,
            row.to_person_id,
            row.department_code,
            row.reason,
            row.reference,
            row.transfer_id,
            row.counterparty_location_id,
            row.reverses,
            nowIso,
          ]
        );
      }

      await writeAudit(tx, {
        actorId,
        userId: personId,
        kind: reversesRow ? "stock-reversed" : kind === "opening" ? "stock-opening-recorded" : "stock-moved",
        detail: `${synthetic[0].id}: ${kind} ${hundredthsToNumber(qtyH)} ${item.unit} of ${item.id} (${fromLocId}${toLocId ? ` -> ${toLocId}` : ""})`,
        meta: { itemId: item.id, kind, movementIds: synthetic.map((x) => x.id), transferId },
        now,
      });

      const savedRows = (
        await tx.query(
          "SELECT * FROM stock_ledger WHERE id = ANY($1::text[]) ORDER BY seq ASC",
          [synthetic.map((x) => x.id)]
        )
      ).rows;
      const { totalH, byLoc } = await computeBalancesForItem(tx, item.id);
      const formattedMoves = savedRows.map(formatMovement);
      return {
        ok: true,
        record: {
          movement: formattedMoves[0],
          movements: formattedMoves,
          item: formatItem(item, totalH, byLoc),
        },
      };
    });
  } catch (err) {
    if (err?.code === "23505") {
      const msg = String(err?.constraint ?? err?.message ?? "");
      if (msg.includes("idx_stock_ledger_opening_once")) {
        return fail("Opening balance is already recorded for this item and location.", "locationId", 409);
      }
      if (msg.includes("idx_stock_ledger_reverse_once")) {
        return fail("This movement has already been reversed.", null, 409);
      }
    }
    throw err;
  }
}

export async function recordOpeningBalance(
  db,
  { actorId, itemId, locationId, qty, quantity, date = null, reason = "Opening balance", reference = "", now = Date.now() }
) {
  return recordMovement(db, {
    actorId,
    allowOpening: true,
    fields: { itemId, locationId, kind: "opening", qty: qty ?? quantity, date, reason, reference },
    now,
  });
}

export async function reverseMovement(
  db,
  { actorId, movementId, reason, date = null, now = Date.now() }
) {
  const cleanReason = cleanText(reason, "Reason", { min: 3, max: 200, required: true });
  if (cleanReason.error) return fail(cleanReason.error, "reason");
  const today = officeNow(now).date;
  const dateRes = validDate(date ?? today, today);
  if (dateRes.error) return fail(dateRes.error, "date");
  const revDate = dateRes.value;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const orig = (await tx.query("SELECT * FROM stock_ledger WHERE id = $1", [movementId])).rows[0];
    if (!orig) return fail(`No movement ${movementId}.`, null, 404);
    if (orig.reverses) return fail(`${movementId} is itself a reversal: record a new movement instead.`);
    if (orig.kind === "opening") return fail("An opening balance cannot be reversed; record an adjustment instead.");

    const item = (await tx.query("SELECT * FROM stock_items WHERE id = $1 FOR UPDATE", [orig.item_id])).rows[0];
    const alreadyRev = (await tx.query("SELECT id FROM stock_ledger WHERE reverses = $1", [orig.id])).rows[0];
    if (alreadyRev) return fail(`${orig.id} has already been reversed.`, null, 409);

    if (revDate < orig.move_date) {
      return fail(`Reversal date cannot be before ${orig.move_date}.`, "date");
    }

    const targets = orig.transfer_id
      ? (await tx.query("SELECT * FROM stock_ledger WHERE transfer_id = $1 ORDER BY seq ASC", [orig.transfer_id])).rows
      : [orig];

    const existingRows = (
      await tx.query("SELECT * FROM stock_ledger WHERE item_id = $1 ORDER BY move_date ASC, seq ASC", [item.id])
    ).rows;

    const synthetic = [];
    for (const t of targets) {
      const s = Number((await tx.query("SELECT nextval('stock_ledger_seq') AS n")).rows[0].n);
      const revKind =
        t.kind === "receive"
          ? "adjust"
          : t.kind === "issue"
            ? t.to_person_id
              ? "return"
              : "adjust"
            : t.kind === "return"
              ? "issue"
              : t.kind; // adjust / transfer stay same kind with negated delta
      synthetic.push({
        id: `SM-${s}`,
        seq: s,
        item_id: item.id,
        location_id: t.location_id,
        kind: revKind,
        qty_hundredths: t.qty_hundredths,
        delta_hundredths: (-BigInt(t.delta_hundredths)).toString(),
        move_date: revDate,
        by_person_id: actorId,
        to_person_id: t.to_person_id,
        department_code: t.department_code,
        reason: cleanReason.value,
        reference: t.reference ?? "",
        transfer_id: null,
        counterparty_location_id: t.counterparty_location_id,
        reverses: t.id,
      });
    }

    const problem = validateChronologicalLedger(existingRows, synthetic, item.unit);
    if (problem) return fail(problem, "qty", 400);

    for (const row of synthetic) {
      await tx.query(
        `INSERT INTO stock_ledger
           (id, seq, item_id, location_id, kind, qty_hundredths, delta_hundredths, move_date,
            by_person_id, to_person_id, department_code, reason, reference, transfer_id, counterparty_location_id, reverses, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
        [
          row.id,
          row.seq,
          row.item_id,
          row.location_id,
          row.kind,
          row.qty_hundredths,
          row.delta_hundredths,
          row.move_date,
          row.by_person_id,
          row.to_person_id,
          row.department_code,
          row.reason,
          row.reference,
          row.transfer_id,
          row.counterparty_location_id,
          row.reverses,
          nowIso,
        ]
      );
    }

    await writeAudit(tx, {
      actorId,
      userId: orig.to_person_id ?? null,
      kind: "stock-reversed",
      detail: `${synthetic[0].id}: reversed ${orig.id}`,
      meta: { itemId: item.id, originalId: orig.id, movementIds: synthetic.map((x) => x.id) },
      now,
    });

    const savedRows = (
      await tx.query("SELECT * FROM stock_ledger WHERE id = ANY($1::text[]) ORDER BY seq ASC", [synthetic.map((x) => x.id)])
    ).rows;
    const { totalH, byLoc } = await computeBalancesForItem(tx, item.id);
    const formatted = savedRows.map(formatMovement);
    return {
      ok: true,
      record: {
        movement: formatted[0],
        movements: formatted,
        item: formatItem(item, totalH, byLoc),
      },
    };
  });
}