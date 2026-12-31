// data/expense-settings.js (TE1, 2026-12-08): the travel and expense settings Finance (or an Admin) keeps: travel:settings. Every value is an
// editable default for this company, NOT a legal or tax figure; the settings card says so. Read with the defaults below until someone saves.
//   "officeos:expense-settings"  { version: 1, financeLimit, overEstimatePct, tiers: { A|B|C: { daily, hotel } }, cities: { A: [..], B: [..] },
//     modes: [..], advanceOldDays, mileageRate: { car, bike }, fuelCap, pettyCap, pettyLowPct }
//   financeLimit     a trip whose estimate is above this also goes to Finance (an advance always does)        25,000
//   overEstimatePct  claims linked to a trip more than this % over its estimate are flagged "Over estimate"    10
//   tiers            daily allowance and hotel cap per night, by the city tier of the trip's destination
//   cities           the tier A and tier B cities (any other city is tier C)
//   modes            the ways to travel the policy allows (a trip by another way is flagged, never refused)
//   advanceOldDays   an advance paid out longer ago than this, with money still out, is flagged for Finance    30
//   mileageRate      rupees per km for your own car or bike                                                  12 / 5
//   fuelCap          the most fuel one person may claim in a calendar month                                  5,000
//   pettyCap         a petty cash voucher above this needs Finance's approval first                           2,000
//   pettyLowPct      a new fund's low mark (% of its float) where a top-up is asked for by itself             20
// A read never writes; saving is audited (travel-policy-changed).
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";

const KEY = "expense-settings";
export const TRAVEL_MODES = ["flight", "train", "bus", "own-vehicle", "cab"];
export const MODE_WORDS = { flight: "Flight", train: "Train", bus: "Bus", "own-vehicle": "Own vehicle", cab: "Cab" };
export const TIERS = ["A", "B", "C"];
export const EXPENSE_DEFAULTS = Object.freeze({
  financeLimit: 25000,
  overEstimatePct: 10,
  tiers: { A: { daily: 1500, hotel: 6000 }, B: { daily: 1000, hotel: 4000 }, C: { daily: 700, hotel: 2500 } },
  cities: { A: ["Mumbai", "Delhi", "Bengaluru", "Chennai", "Hyderabad", "Kolkata", "Pune"], B: ["Ahmedabad", "Jaipur", "Lucknow", "Chandigarh", "Kochi", "Indore", "Nagpur", "Surat"] },
  modes: [...TRAVEL_MODES],
  advanceOldDays: 30,
  mileageRate: { car: 12, bike: 5 },
  fuelCap: 5000,
  pettyCap: 2000,
  pettyLowPct: 20,
});
// [field, lowest, highest] for the whole-number settings
const RANGES = { financeLimit: [0, 10000000], overEstimatePct: [0, 100], advanceOldDays: [1, 365], fuelCap: [0, 1000000], pettyCap: [1, 1000000], pettyLowPct: [1, 90] };
const RATE_RANGE = [1, 100], TIER_RANGE = [0, 1000000];
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const whole = (n, [lo, hi]) => Number.isInteger(n) && n >= lo && n <= hi;
const cityList = (v) => (Array.isArray(v) ? v.map((c) => String(c ?? "").replace(/\s+/g, " ").trim()).filter(Boolean) : null);

// the settings in force: each stored value that is valid, else its default
export function expenseSettings() {
  const b = load(KEY);
  const s = copy(EXPENSE_DEFAULTS);
  if (!b || b.version !== 1) return s;
  for (const [k, r] of Object.entries(RANGES)) if (whole(b[k], r)) s[k] = b[k];
  for (const t of TIERS) for (const f of ["daily", "hotel"]) if (whole(b.tiers?.[t]?.[f], TIER_RANGE)) s.tiers[t][f] = b.tiers[t][f];
  for (const t of ["A", "B"]) { const l = cityList(b.cities?.[t]); if (l) s.cities[t] = l; }
  if (Array.isArray(b.modes) && b.modes.length && b.modes.every((m) => TRAVEL_MODES.includes(m))) s.modes = TRAVEL_MODES.filter((m) => b.modes.includes(m));
  for (const v of ["car", "bike"]) if (whole(b.mileageRate?.[v], RATE_RANGE)) s.mileageRate[v] = b.mileageRate[v];
  return s;
}
// the tier of a city by the settings (A, B, else C); case and spaces ignored
export function cityTier(city, settings = expenseSettings()) {
  const c = String(city ?? "").replace(/\s+/g, " ").trim().toLowerCase();
  for (const t of ["A", "B"]) if (settings.cities[t].some((x) => x.toLowerCase() === c)) return t;
  return "C";
}
export const mayChangeExpenseSettings = (actorId) => { const a = actorId ? getUser(actorId) : null; return Boolean(a) && a.status !== "inactive" && hasPermission(a, "travel:settings"); };

// changes: any of the fields above. Whole numbers in range; an error names its field. Nothing changed: { ok, changed: false }.
export function setExpenseSettings(actorId, changes = {}) {
  if (!mayChangeExpenseSettings(actorId)) return fail("Only Finance or an Admin can change the travel and expense settings.");
  const now = expenseSettings();
  const next = copy(now);
  for (const [k, r] of Object.entries(RANGES)) {
    if (changes[k] === undefined) continue;
    const n = Number(changes[k]);
    if (!whole(n, r)) return fail(`Enter a whole number from ${r[0]} to ${r[1].toLocaleString("en-IN")}.`, k);
    next[k] = n;
  }
  for (const t of TIERS) for (const f of ["daily", "hotel"]) {
    if (changes.tiers?.[t]?.[f] === undefined) continue;
    const n = Number(changes.tiers[t][f]);
    if (!whole(n, TIER_RANGE)) return fail("Enter whole rupees.", `tier-${t}-${f}`);
    next.tiers[t][f] = n;
  }
  for (const t of ["A", "B"]) {
    if (changes.cities?.[t] === undefined) continue;
    const l = cityList(changes.cities[t]);
    if (!l || l.some((c) => c.length > 40 || /[<>]/.test(c))) return fail("List the cities separated by commas (each up to 40 characters).", `cities-${t}`);
    next.cities[t] = l;
  }
  if (changes.modes !== undefined) {
    if (!Array.isArray(changes.modes) || !changes.modes.length || changes.modes.some((m) => !TRAVEL_MODES.includes(m))) return fail("Allow at least one way to travel.", "modes");
    next.modes = TRAVEL_MODES.filter((m) => changes.modes.includes(m));
  }
  for (const v of ["car", "bike"]) {
    if (changes.mileageRate?.[v] === undefined) continue;
    const n = Number(changes.mileageRate[v]);
    if (!whole(n, RATE_RANGE)) return fail(`Enter whole rupees per km from ${RATE_RANGE[0]} to ${RATE_RANGE[1]}.`, `rate-${v}`);
    next.mileageRate[v] = n;
  }
  if (JSON.stringify(next) === JSON.stringify(now)) return { ok: true, changed: false, settings: now };
  if (!save(KEY, { version: 1, ...next })) return fail(SAVE_FAILED);
  const moved = Object.keys(next).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(now[k]));
  logEvent({ actorId, userId: null, kind: "travel-policy-changed", detail: `changed: ${moved.join(", ")}; Finance limit ₹${next.financeLimit}, over estimate ${next.overEstimatePct}%, voucher cap ₹${next.pettyCap}` });
  return { ok: true, changed: true, settings: expenseSettings() };
}