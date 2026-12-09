import { writeAudit } from "./audit.js";

export const TRAVEL_MODES = Object.freeze(["flight", "train", "bus", "own-vehicle", "cab"]);
export const TIERS = Object.freeze(["A", "B", "C"]);

// Defaults live in code; PostgreSQL stores ONLY explicit changes made by Finance/Admin.
// All monetary settings are stored in integer paise.
export const EXPENSE_SETTINGS_DEFAULTS = Object.freeze({
  financeLimitPaise: 2_500_000, // ₹25,000
  overEstimatePct: 10,
  tiers: Object.freeze({
    A: Object.freeze({ dailyPaise: 150_000, hotelPaise: 600_000 }), // ₹1,500 / ₹6,000
    B: Object.freeze({ dailyPaise: 100_000, hotelPaise: 400_000 }), // ₹1,000 / ₹4,000
    C: Object.freeze({ dailyPaise: 70_000, hotelPaise: 250_000 }),  // ₹700 / ₹2,500
  }),
  cities: Object.freeze({
    A: Object.freeze(["Mumbai", "Delhi", "Bengaluru", "Chennai", "Hyderabad", "Kolkata", "Pune"]),
    B: Object.freeze(["Ahmedabad", "Jaipur", "Lucknow", "Chandigarh", "Kochi", "Indore", "Nagpur", "Surat"]),
  }),
  modes: Object.freeze([...TRAVEL_MODES]),
  advanceOldDays: 30,
  mileageRatePaise: Object.freeze({ car: 1200, bike: 500 }), // ₹12/km, ₹5/km
  fuelCapPaise: 500_000,  // ₹5,000/month
  pettyCapPaise: 200_000, // ₹2,000
  pettyLowPct: 20,
});

const PAISE_LIMIT_MAX = 1_000_000_000;
const RANGES = {
  financeLimitPaise: [0, PAISE_LIMIT_MAX],
  overEstimatePct: [0, 100],
  advanceOldDays: [1, 365],
  fuelCapPaise: [0, PAISE_LIMIT_MAX],
  pettyCapPaise: [100, PAISE_LIMIT_MAX],
  pettyLowPct: [1, 90],
};
const RATE_PAISE_RANGE = [100, 10_000];
const TIER_PAISE_RANGE = [0, PAISE_LIMIT_MAX];

const copy = (v) => JSON.parse(JSON.stringify(v));
const fail = (error, field = null, httpStatus = 400) => ({ ok: false, error, field, httpStatus });
const whole = (n, [lo, hi]) => Number.isSafeInteger(n) && n >= lo && n <= hi;
const cleanCities = (v) =>
  Array.isArray(v)
    ? v.map((c) => String(c ?? "").replace(/\s+/g, " ").trim()).filter(Boolean)
    : null;

function mergeSettings(changes = {}) {
  const s = copy(EXPENSE_SETTINGS_DEFAULTS);
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) return s;

  for (const [k, range] of Object.entries(RANGES)) {
    if (whole(changes[k], range)) s[k] = changes[k];
  }
  for (const t of TIERS) {
    for (const f of ["dailyPaise", "hotelPaise"]) {
      if (whole(changes.tiers?.[t]?.[f], TIER_PAISE_RANGE)) s.tiers[t][f] = changes.tiers[t][f];
    }
  }
  for (const t of ["A", "B"]) {
    const list = cleanCities(changes.cities?.[t]);
    if (list) s.cities[t] = list;
  }
  if (
    Array.isArray(changes.modes) &&
    changes.modes.length > 0 &&
    changes.modes.every((m) => TRAVEL_MODES.includes(m))
  ) {
    s.modes = TRAVEL_MODES.filter((m) => changes.modes.includes(m));
  }
  for (const v of ["car", "bike"]) {
    if (whole(changes.mileageRatePaise?.[v], RATE_PAISE_RANGE)) {
      s.mileageRatePaise[v] = changes.mileageRatePaise[v];
    }
  }
  return s;
}

export function cityTier(city, settings) {
  const clean = String(city ?? "").replace(/\s+/g, " ").trim().toLowerCase();
  for (const t of ["A", "B"]) {
    if (settings.cities[t].some((c) => c.toLowerCase() === clean)) return t;
  }
  return "C";
}

export async function getExpenseSettings(dbOrTx) {
  const { rows: [row] } = await dbOrTx.query(`SELECT * FROM expense_settings WHERE id = 1`);
  const merged = mergeSettings(row?.changes ?? {});
  return {
    ...merged,
    storedChanges: row?.changes ?? {},
    version: row ? Number(row.version) : 1,
    updatedBy: row?.updated_by ?? null,
    updatedAt: row?.updated_at ? new Date(row.updated_at).toISOString() : null,
  };
}

function diffChanges(mergedNext) {
  const out = {};
  for (const k of Object.keys(RANGES)) {
    if (mergedNext[k] !== EXPENSE_SETTINGS_DEFAULTS[k]) out[k] = mergedNext[k];
  }
  for (const t of TIERS) {
    for (const f of ["dailyPaise", "hotelPaise"]) {
      if (mergedNext.tiers[t][f] !== EXPENSE_SETTINGS_DEFAULTS.tiers[t][f]) {
        out.tiers ??= {};
        out.tiers[t] ??= {};
        out.tiers[t][f] = mergedNext.tiers[t][f];
      }
    }
  }
  for (const t of ["A", "B"]) {
    if (JSON.stringify(mergedNext.cities[t]) !== JSON.stringify(EXPENSE_SETTINGS_DEFAULTS.cities[t])) {
      out.cities ??= {};
      out.cities[t] = mergedNext.cities[t];
    }
  }
  if (JSON.stringify(mergedNext.modes) !== JSON.stringify(EXPENSE_SETTINGS_DEFAULTS.modes)) {
    out.modes = mergedNext.modes;
  }
  for (const v of ["car", "bike"]) {
    if (mergedNext.mileageRatePaise[v] !== EXPENSE_SETTINGS_DEFAULTS.mileageRatePaise[v]) {
      out.mileageRatePaise ??= {};
      out.mileageRatePaise[v] = mergedNext.mileageRatePaise[v];
    }
  }
  return out;
}

export async function updateExpenseSettings(
  db,
  { actorId, changes = {}, expectedVersion = undefined, now = Date.now() }
) {
  if (expectedVersion === undefined || expectedVersion === null || expectedVersion === "") {
    return fail("Version is required.", "version", 400);
  }
  const expVer = Number(expectedVersion);
  if (!Number.isInteger(expVer) || expVer < 1) {
    return fail("Version must be a positive integer.", "version", 400);
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const curRow = (await tx.query(`SELECT * FROM expense_settings WHERE id = 1 FOR UPDATE`)).rows[0];
    if (Number(curRow.version) !== expVer) {
      return fail("Expense settings were modified by someone else. Refresh and try again.", "version", 409);
    }

    const current = mergeSettings(curRow.changes ?? {});
    const next = copy(current);

    for (const [k, range] of Object.entries(RANGES)) {
      if (changes[k] === undefined) continue;
      const n = Number(changes[k]);
      if (!whole(n, range)) {
        return fail(`Enter a whole integer from ${range[0]} to ${range[1]}.`, k, 400);
      }
      next[k] = n;
    }

    for (const t of TIERS) {
      for (const f of ["dailyPaise", "hotelPaise"]) {
        if (changes.tiers?.[t]?.[f] === undefined) continue;
        const n = Number(changes.tiers[t][f]);
        if (!whole(n, TIER_PAISE_RANGE)) {
          return fail("Enter non-negative integer paise.", `tiers.${t}.${f}`, 400);
        }
        next.tiers[t][f] = n;
      }
    }

    for (const t of ["A", "B"]) {
      if (changes.cities?.[t] === undefined) continue;
      const list = cleanCities(changes.cities[t]);
      if (!list || list.some((c) => c.length > 40 || /[<>]/.test(c))) {
        return fail("List cities cleanly (each 1-40 chars without < or >).", `cities.${t}`, 400);
      }
      next.cities[t] = list;
    }

    if (changes.modes !== undefined) {
      if (
        !Array.isArray(changes.modes) ||
        changes.modes.length === 0 ||
        changes.modes.some((m) => !TRAVEL_MODES.includes(m))
      ) {
        return fail("Allow at least one valid mode of travel.", "modes", 400);
      }
      next.modes = TRAVEL_MODES.filter((m) => changes.modes.includes(m));
    }

    for (const v of ["car", "bike"]) {
      if (changes.mileageRatePaise?.[v] === undefined) continue;
      const n = Number(changes.mileageRatePaise[v]);
      if (!whole(n, RATE_PAISE_RANGE)) {
        return fail(`Enter whole paise/km from ${RATE_PAISE_RANGE[0]} to ${RATE_PAISE_RANGE[1]}.`, `mileageRatePaise.${v}`, 400);
      }
      next.mileageRatePaise[v] = n;
    }

    const minimalChanges = diffChanges(next);
    const unchanged = JSON.stringify(minimalChanges) === JSON.stringify(curRow.changes ?? {});
    if (unchanged) {
      return { ok: true, changed: false, record: await getExpenseSettings(tx) };
    }

    await tx.query(
      `UPDATE expense_settings
       SET changes = $1::jsonb,
           version = version + 1,
           updated_by = $2,
           updated_at = $3::timestamptz
       WHERE id = 1`,
      [JSON.stringify(minimalChanges), actorId, nowIso]
    );

    const moved = Object.keys(minimalChanges);
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "travel-policy-changed",
      detail: `Updated travel & expense settings: ${moved.length ? moved.join(", ") : "reset to defaults"}`,
      meta: { changedKeys: moved, changes: minimalChanges },
      now,
    });

    return { ok: true, changed: true, record: await getExpenseSettings(tx) };
  });
}