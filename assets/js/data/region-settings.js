// data/region-settings.js (RS1, 2026-12-11): region packs, the overtime and rest rules of each office (docs/regional-shifts.md).
//   "officeos:region-settings"  { version: 1, offices: { "<officeId>": "<packId>" }, packs: { "<packId>": pack }, maxSessionMin?, setBy, setAt }
//   pack  { name, weeklyOff [0-6], dailyOtAfterMin|null, weeklyOtAfterMin|null, minOtMin, otRate { weekday, weeklyOff, holiday },
//           dailyRestMin|null, breakAfterMin|null, breakMin|null, maxDailyMin|null, weeklyMaxMin|null }
// ONLY WHAT HR CHANGES IS STORED. The three built-in packs (India, UK, US) are code defaults and are never written: a pack saved equal to
// its default is removed from the box, "Reset to default" removes it, and an office set back to India is removed too. Nothing stored =
// every office on India and a 16 h longest session, so a read stores nothing and every existing install keeps the defaults.
// The defaults are EDITABLE DEFAULTS, NOT LEGAL ADVICE (the card says so).
//
// A person's office on a date: employmentOn(userId, date).office (the Work location, an office's name) when it names an office, else
// the office they check in at (data/offices-store.js officeIdOf: the head office by default). An office with no pack uses India.
//
//   BUILT_IN_PACKS  PACK_IDS  packDefault(id)  packOf(id)  allPacks()  editedPacks()  officePack(officeId)  officeOn(userId, date)
//   packOn(userId, date) -> { id, officeId, ...pack }   maxSessionMin()   regionSettingsRead()   mayManageRegions(actorId)
//   setOfficePack(actorId, officeId, packId)   setPack(actorId, packId, fields)   resetPack(actorId, packId)
//   setMaxSessionHours(actorId, hours)   packProblems(fields) -> { field: message }   resetRegionSettings()
// Writes need shifts:manage (HR, the Admin); each one goes to the audit trail (region-settings-changed).
import { load, save, remove } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { getOffices, officeIdOf } from "./offices-store.js";
import { employmentOn } from "./employment-history.js";
import { logEvent } from "./audit-trail.js";

const KEY = "region-settings";
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const NOT_ALLOWED = "Only HR or an Admin can change the region rules.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const H = 60;

export const DEFAULT_PACK = "india";
export const MAX_SESSION_DEFAULT = 16 * H;   // a session still open after this reads "Forgot to check out"
export const MAX_SESSION_HOURS = { min: 4, max: 24 };
export const RATE = { min: 1, max: 4 };
export const BUILT_IN_PACKS = Object.freeze({
  india: Object.freeze({ name: "India", weeklyOff: Object.freeze([0]), dailyOtAfterMin: null, weeklyOtAfterMin: null, minOtMin: 30,
    otRate: Object.freeze({ weekday: 2, weeklyOff: 2, holiday: 2 }), dailyRestMin: null, breakAfterMin: null, breakMin: null, maxDailyMin: null, weeklyMaxMin: 48 * H }),
  uk: Object.freeze({ name: "UK", weeklyOff: Object.freeze([0, 6]), dailyOtAfterMin: null, weeklyOtAfterMin: null, minOtMin: 30,
    otRate: Object.freeze({ weekday: 1, weeklyOff: 1, holiday: 1 }), dailyRestMin: 11 * H, breakAfterMin: 6 * H, breakMin: 20, maxDailyMin: null, weeklyMaxMin: 48 * H }),
  us: Object.freeze({ name: "US", weeklyOff: Object.freeze([0, 6]), dailyOtAfterMin: null, weeklyOtAfterMin: 40 * H, minOtMin: 0,
    otRate: Object.freeze({ weekday: 1.5, weeklyOff: 1.5, holiday: 1 }), dailyRestMin: null, breakAfterMin: null, breakMin: null, maxDailyMin: null, weeklyMaxMin: null }),
});
export const PACK_IDS = Object.keys(BUILT_IN_PACKS);
export const RATE_KINDS = ["weekday", "weeklyOff", "holiday"];
// the minute fields: [key, label, min, max, may be empty]
export const MINUTE_FIELDS = [
  ["dailyOtAfterMin", "Daily overtime after", 60, 1440, true], ["weeklyOtAfterMin", "Weekly overtime after", 600, 6000, true],
  ["minOtMin", "Smallest overtime counted", 0, 240, false], ["dailyRestMin", "Rest between shifts", 60, 1440, true],
  ["breakAfterMin", "Break due after", 60, 720, true], ["breakMin", "Break length", 5, 120, true],
  ["maxDailyMin", "Daily maximum", 60, 1440, true], ["weeklyMaxMin", "Weekly maximum", 600, 6000, true],
];

const box = () => {
  const b = load(KEY);
  return b && b.version === 1 && b.offices && typeof b.offices === "object" && b.packs && typeof b.packs === "object" ? b : null;
};
const empty = () => ({ version: 1, offices: {}, packs: {} });

export const packDefault = (id) => (BUILT_IN_PACKS[id] ? copy(BUILT_IN_PACKS[id]) : null);
// A pack as it reads: HR's saved copy (when it is whole and valid) over the built-in default.
export function packOf(id) {
  const def = packDefault(id);
  if (!def) return null;
  const saved = box()?.packs?.[id];
  return saved && !Object.keys(packProblems(saved)).length ? { ...def, ...copy(saved), otRate: { ...def.otRate, ...copy(saved.otRate) } } : def;
}
export const allPacks = () => PACK_IDS.map((id) => ({ id, ...packOf(id), edited: Boolean(box()?.packs?.[id]) }));
export const editedPacks = () => Object.keys(box()?.packs ?? {}).filter((id) => PACK_IDS.includes(id));
export function officePack(officeId) {
  const id = box()?.offices?.[officeId];
  return PACK_IDS.includes(id) ? id : DEFAULT_PACK;
}
export function officeOn(userId, date) {
  const job = employmentOn(userId, date);
  const named = job?.office ? getOffices({ includeInactive: true }).find((o) => o.name === job.office) : null;
  return named?.id ?? officeIdOf(userId);
}
export function packOn(userId, date) {
  const officeId = officeOn(userId, date);
  const id = officePack(officeId);
  return { id, officeId, ...packOf(id) };
}
export function maxSessionMin() {
  const n = box()?.maxSessionMin;
  return Number.isInteger(n) && n >= MAX_SESSION_HOURS.min * H && n <= MAX_SESSION_HOURS.max * H ? n : MAX_SESSION_DEFAULT;
}
export const regionSettingsRead = () => {
  const b = box() ?? empty();
  return { offices: copy(b.offices), packs: allPacks(), maxSessionMin: maxSessionMin(), setBy: b.setBy ?? null, setAt: b.setAt ?? null };
};

// ---------- checks ----------
const isWhole = (n) => Number.isInteger(n);
export function packProblems(f = {}) {
  const out = {};
  const name = String(f.name ?? "").replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 40) out.name = "A name of 2 to 40 characters.";
  const off = f.weeklyOff;
  if (!Array.isArray(off) || off.some((d) => !isWhole(d) || d < 0 || d > 6) || new Set(off).size !== off.length) out.weeklyOff = "Choose the weekly off days.";
  else if (off.length > 6) out.weeklyOff = "Leave at least one working day.";
  for (const [key, label, min, max, nullable] of MINUTE_FIELDS) {
    const v = f[key];
    if (v === null || v === undefined || v === "") { if (!nullable) out[key] = `${label}: enter whole minutes from ${min} to ${max}.`; continue; }
    if (!isWhole(v) || v < min || v > max) out[key] = `${label}: whole minutes from ${min} to ${max}${nullable ? ", or leave it empty" : ""}.`;
  }
  if (!out.breakAfterMin && !out.breakMin && (f.breakAfterMin == null) !== (f.breakMin == null)) out.breakMin = "Give both the break's length and when it is due, or neither.";
  if (!out.dailyOtAfterMin && !out.weeklyOtAfterMin && f.dailyOtAfterMin != null && f.weeklyOtAfterMin != null) out.weeklyOtAfterMin = "Use a daily or a weekly overtime threshold, not both.";
  for (const k of RATE_KINDS) {
    const r = f.otRate?.[k];
    if (typeof r !== "number" || !Number.isFinite(r) || r < RATE.min || r > RATE.max || Math.round(r * 100) !== r * 100) out[`rate-${k}`] = `Rates from ${RATE.min} to ${RATE.max} (up to two decimals).`;
  }
  return out;
}

// ---------- writes ----------
export function mayManageRegions(actorId) {
  const u = actorId ? getUser(actorId) : null;
  return Boolean(u) && u.status !== "inactive" && hasPermission(u, "shifts:manage");
}
const samePack = (a, b) => JSON.stringify(normal(a)) === JSON.stringify(normal(b));
const normal = (p) => ({ name: p.name, weeklyOff: [...p.weeklyOff].sort(), ...Object.fromEntries(MINUTE_FIELDS.map(([k]) => [k, p[k] ?? null])), otRate: Object.fromEntries(RATE_KINDS.map((k) => [k, p.otRate[k]])) });
function write(actorId, b, detail) {
  const clean = { version: 1, offices: b.offices, packs: b.packs, ...(b.maxSessionMin !== undefined ? { maxSessionMin: b.maxSessionMin } : {}), setBy: actorId, setAt: new Date().toISOString() };
  if (!Object.keys(clean.offices).length && !Object.keys(clean.packs).length && clean.maxSessionMin === undefined) { remove(KEY); }
  else if (!save(KEY, clean)) return false;
  logEvent({ actorId, userId: null, kind: "region-settings-changed", detail });
  return true;
}
const current = () => copy(box() ?? empty());

export function setOfficePack(actorId, officeId, packId) {
  if (!mayManageRegions(actorId)) return fail(NOT_ALLOWED);
  const office = getOffices({ includeInactive: true }).find((o) => o.id === officeId);
  if (!office) return fail("Choose an office.", "office");
  if (!PACK_IDS.includes(packId)) return fail("Choose a region.", "pack");
  if (officePack(officeId) === packId) return { ok: true, officeId, packId };
  const b = current();
  if (packId === DEFAULT_PACK) delete b.offices[officeId]; else b.offices[officeId] = packId;
  return write(actorId, b, `${office.name}: ${packOf(packId).name} rules.`) ? { ok: true, officeId, packId } : fail(SAVE_FAILED);
}
export function setPack(actorId, packId, fields = {}) {
  if (!mayManageRegions(actorId)) return fail(NOT_ALLOWED);
  if (!PACK_IDS.includes(packId)) return fail("Choose a region.", "pack");
  const next = { ...packOf(packId), ...copy(fields), otRate: { ...packOf(packId).otRate, ...copy(fields.otRate ?? {}) } };
  next.name = String(next.name ?? "").replace(/\s+/g, " ").trim();
  for (const [k] of MINUTE_FIELDS) if (next[k] === "" || next[k] === undefined) next[k] = null;
  const problems = packProblems(next);
  const first = Object.keys(problems)[0];
  if (first) return { ...fail(problems[first], first), problems };
  next.weeklyOff = [...next.weeklyOff].sort((a, z) => a - z);
  const b = current();
  const pack = { name: next.name, weeklyOff: next.weeklyOff, ...Object.fromEntries(MINUTE_FIELDS.map(([k]) => [k, next[k]])), otRate: Object.fromEntries(RATE_KINDS.map((k) => [k, next.otRate[k]])) };
  if (samePack(pack, packDefault(packId))) {   // equal to the default: nothing of it is stored
    if (!b.packs[packId]) return { ok: true, pack: packOf(packId) };
    delete b.packs[packId];
  } else b.packs[packId] = pack;
  return write(actorId, b, `${pack.name} rules changed.`) ? { ok: true, pack: packOf(packId) } : fail(SAVE_FAILED);
}
export function resetPack(actorId, packId) {
  if (!mayManageRegions(actorId)) return fail(NOT_ALLOWED);
  if (!PACK_IDS.includes(packId)) return fail("Choose a region.", "pack");
  const b = current();
  if (!b.packs[packId]) return { ok: true, pack: packOf(packId) };
  delete b.packs[packId];
  return write(actorId, b, `${BUILT_IN_PACKS[packId].name} rules reset to the default.`) ? { ok: true, pack: packOf(packId) } : fail(SAVE_FAILED);
}
export function setMaxSessionHours(actorId, hours) {
  if (!mayManageRegions(actorId)) return fail(NOT_ALLOWED);
  if (typeof hours === "string" && hours.trim() === "") return fail(`Enter the hours, from ${MAX_SESSION_HOURS.min} to ${MAX_SESSION_HOURS.max}.`, "hours");
  const h = Number(hours);
  if (!Number.isInteger(h) || h < MAX_SESSION_HOURS.min || h > MAX_SESSION_HOURS.max) return fail(`Use a whole number of hours from ${MAX_SESSION_HOURS.min} to ${MAX_SESSION_HOURS.max}.`, "hours");
  if (maxSessionMin() === h * H) return { ok: true, hours: h };
  const b = current();
  if (h * H === MAX_SESSION_DEFAULT) delete b.maxSessionMin; else b.maxSessionMin = h * H;
  return write(actorId, b, `Longest session before "Forgot to check out": ${h} h.`) ? { ok: true, hours: h } : fail(SAVE_FAILED);
}
export function resetRegionSettings() {
  remove(KEY);
}