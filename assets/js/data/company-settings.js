// data/company-settings.js (AD2, 2026-12-15): the Settings page's restored sections, one stored key each (docs/admin-settings.md).
//   details   "officeos:company-settings"   { version: 1, values: { shortName, address, idPrefix, logo { name, mime, data } | null }, setBy, setAt }
//   formats   "officeos:format-settings"    { ... values: { weekStart, dateFormat, numberFormat, currency, timeZone, fyStart } }
//   security  "officeos:security-settings"  { ... values: { minPassword, passwordDays, idleMinutes, lockAfter, twoFactor } }
// The company's name, overview and mission stay in data/company-store.js; Nova, pay rules, regions and the calendar keep their own settings.
// SETTINGS ONLY: formats and security are kept for the server, except the idle time, which core/idle.js enforces (QA-FIX2 #58). The About page shows the saved time zone, currency and financial year; nothing else
// in this build acts on them, and the Settings page says so: pages keep their dates, rupees and April start, and sign-in keeps the rules in data/credentials.js.
// Until an Admin saves a section it reads its defaults and nothing is stored. Permissions: details company:edit, the rest settings:edit (both
// the Admin's). Audited: company-settings-changed, with the section and the names of the changed fields, never a value.
//   optionWords(name, value)   sectionSettings(section) -> { ...values, setBy, setAt }   saveSection(actorId, section, changes, now?)   checkLogo(name, bytes)
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { checkFile, MB } from "./file-rules.js";

const line = (max, word, re = null) => (v) => {
  if (typeof v !== "string") return { error: `${word} must be text.` };
  const t = v.replace(/\s+/g, " ").trim();
  if (t.length > max) return { error: `${word} can be at most ${max} characters.` };
  if (/[<>]/.test(t)) return { error: `${word} can't contain < or >.` };
  if (re && !re[0].test(t)) return { error: re[1] };
  return { value: t };
};
const oneOf = (options) => (v) => (options.some(([k]) => k === v) ? { value: v } : { error: "Choose one from the list." });
const whole = (min, max, word) => (v) => (Number.isInteger(v) && v >= min && v <= max ? { value: v } : { error: `${word}: a whole number from ${min} to ${max}.` });
const logoField = (v) => {
  if (v === null) return { value: null };
  const ok = v && typeof v.name === "string" && ["image/png", "image/jpeg"].includes(v.mime) && typeof v.data === "string" && v.data.startsWith(`data:${v.mime};base64,`) && /^[A-Za-z0-9+/=]+$/.test(v.data.split(",")[1] ?? "");
  if (!ok) return { error: "Use a JPG or PNG picture." };
  if (Math.floor((v.data.split(",")[1].length * 3) / 4) > MB + 2) return { error: "The logo can be at most 1 MB." };
  return { value: { name: v.name, mime: v.mime, data: v.data } };
};

export const OPTIONS = Object.freeze({
  weekStart: [["monday", "Monday"], ["sunday", "Sunday"]],
  dateFormat: [["d-mon-y", "15 Dec 2026"], ["dmy", "15/12/2026"], ["mdy", "12/15/2026"], ["iso", "2026-12-15"]],
  numberFormat: [["indian", "1,00,000.00"], ["international", "100,000.00"]],
  currency: [["INR", "Indian rupee (₹)"], ["USD", "US dollar ($)"], ["GBP", "Pound sterling (£)"], ["EUR", "Euro (€)"]],
  timeZone: [["Asia/Kolkata", "India Standard Time (UTC+5:30)"], ["Europe/London", "London"], ["America/New_York", "New York"], ["UTC", "UTC"]],
  fyStart: [["april", "April"], ["january", "January"]],
  passwordDays: [[0, "Never"], [90, "Every 90 days"], [180, "Every 180 days"]],
  idleMinutes: [[15, "15 minutes"], [30, "30 minutes"], [60, "60 minutes"]],
  lockAfter: [[3, "3 attempts"], [5, "5 attempts"], [10, "10 attempts"]],
});
// the words of a stored choice ("INR" -> "Indian rupee (₹)")
export const optionWords = (name, value) => OPTIONS[name]?.find(([k]) => k === value)?.[1] ?? String(value ?? "");
const SECTIONS = {
  details: { key: "company-settings", permission: "company:edit", defaults: { shortName: "", address: "Sector 44, Gurugram, Haryana 122003", idPrefix: "EMP-", logo: null },
    fields: { shortName: line(30, "The short name"), address: line(300, "The address"), idPrefix: line(8, "The ID prefix", [/^[A-Za-z0-9-]+$/, "The ID prefix can have letters, numbers and hyphens."]), logo: logoField } },
  formats: { key: "format-settings", permission: "settings:edit", defaults: { weekStart: "monday", dateFormat: "d-mon-y", numberFormat: "indian", currency: "INR", timeZone: "Asia/Kolkata", fyStart: "april" },
    fields: Object.fromEntries(["weekStart", "dateFormat", "numberFormat", "currency", "timeZone", "fyStart"].map((k) => [k, oneOf(OPTIONS[k])])) },
  security: { key: "security-settings", permission: "settings:edit", defaults: { minPassword: 10, passwordDays: 0, idleMinutes: 15, lockAfter: 5, twoFactor: false },   // QA-FIX2 (#58): idle 15 when not set
    fields: { minPassword: whole(8, 64, "Shortest password"), passwordDays: oneOf(OPTIONS.passwordDays), idleMinutes: oneOf(OPTIONS.idleMinutes), lockAfter: oneOf(OPTIONS.lockAfter), twoFactor: (v) => (typeof v === "boolean" ? { value: v } : { error: "Choose on or off." }) } },
};
export const SECTION_KEYS = Object.keys(SECTIONS);
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayEditSection = (actorId, section) => { const a = active(actorId); return Boolean(a && SECTIONS[section] && hasPermission(a, SECTIONS[section].permission)); };

export function sectionSettings(section) {
  const s = SECTIONS[section];
  if (!s) return null;
  const b = load(s.key), v = b && b.version === 1 && b.values && typeof b.values === "object" ? b.values : {};
  const values = Object.fromEntries(Object.entries(s.fields).map(([k, check]) => [k, v[k] !== undefined && !check(v[k]).error ? v[k] : s.defaults[k]]));
  return { ...copy(values), setBy: b?.setBy ?? null, setAt: b?.setAt ?? null };
}
export function saveSection(actorId, section, changes = {}, now = Date.now()) {
  const s = SECTIONS[section];
  if (!s) return fail("That section wasn't found.");
  if (!mayEditSection(actorId, section)) return fail("Only an Admin can change these settings.");
  const { setBy, setAt, ...values } = sectionSettings(section);
  const changed = [];
  for (const [k, raw] of Object.entries(changes)) {
    if (!s.fields[k]) return fail(`"${k}" isn't part of these settings.`, k);
    const r = s.fields[k](raw);
    if (r.error) return fail(r.error, k);
    if (JSON.stringify(r.value) !== JSON.stringify(values[k])) { values[k] = r.value; changed.push(k); }
  }
  if (!changed.length) return { ok: true, changed: false };
  if (!save(s.key, { version: 1, values, setBy: actorId, setAt: new Date(now).toISOString() })) return fail("Couldn't save. Browser storage may be full or disabled.");
  logEvent({ actorId, kind: "company-settings-changed", detail: `${section}: ${changed.join(", ")}` }, now);
  return { ok: true, changed: true };
}

// a picked logo: the shared file rules (data/file-rules.js: the real type, nothing hidden inside), then 1 MB -> { ok, logo } | { ok: false, error }
export function checkLogo(name, bytes) {
  const r = checkFile("profile-photo", name, bytes);
  if (!r.ok) return fail(r.error, "logo");
  if (bytes.length > MB) return fail("The logo can be at most 1 MB.", "logo");
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return { ok: true, logo: { name: r.name, mime: r.mime, data: `data:${r.mime};base64,${btoa(s)}` } };
}