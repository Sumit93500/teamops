// A1: the person's appearance preferences, in ONE store. The header's Appearance menu, the Appearance page and Settings >
// Appearance all read and write it here, so each shows the other's change at once, and other open tabs follow (the
// storage event).
//   theme    light | dark | system (follows the device, live)       accent   "" (the role's colour) | the six accents
//   density  comfortable | compact                                   text     small | default | large
//   sidebar  remember (S1: the last toggle, else the width's default) | expanded | collapsed
//   motion   device (follow the device's reduced-motion setting) | reduce (always)
// Saved per signed-in person under "officeos:prefs:<employee id>" (before sign-in: "officeos:prefs", this device's). The
// theme and accent are also written to the keys every page has used ("officeos:theme", "officeos:accent"), so nothing that
// reads them changes. A2: a person with nothing saved starts at DEFAULTS (the theme follows the device), never at whatever
// the last person on this browser chose: those old keys are no longer read, except ONCE (carryOver below). Applied to
// <html> as data attributes: data-theme, data-accent, data-density="compact", data-text="small|large",
// data-motion="reduce" (only data-theme at the defaults, so the default look is exactly the old one on a light device).
// index.html's head script applies the same before the first paint. Storage that is blocked doesn't break anything: the
// choices then live in memory for this visit.
import { useSyncExternalStore } from "react";
import { THEMES, ACCENTS } from "../../../assets/js/ui/theme.js";
import { SWATCHES, DEFAULT_ACCENT, LEGACY, parseHex, derive, accentVars, hueOf } from "../design/accent.js";   // RT2

export { THEMES, ACCENTS, SWATCHES, DEFAULT_ACCENT };
export const ROLE_COLOUR = "My role's colour";
// RT2: the accent is a swatch id (SWATCHES), "custom" (any colour, in accentHex), an older A1 id (ACCENTS, kept for stored
// choices) or "" (the default, Deep teal). accentHex is the colour as chosen, "#RRGGBB"; derive() makes it readable when applied.
const SWATCH_IDS = SWATCHES.map(([v]) => v);
export const accentHexOf = (p) => (p.accent === "custom" ? p.accentHex : SWATCHES.find(([v]) => v === p.accent)?.[2] ?? LEGACY[p.accent] ?? DEFAULT_ACCENT);
export const DENSITIES = [["comfortable", "Comfortable"], ["compact", "Compact"]];
export const TEXT_SIZES = [["small", "Small"], ["default", "Default"], ["large", "Large"]];
export const SIDEBAR_DEFAULTS = [["remember", "Remember my last choice"], ["expanded", "Expanded"], ["collapsed", "Collapsed"]];
export const MOTIONS = [["device", "Follow the device"], ["reduce", "Always reduce"]];
export const DEFAULTS = Object.freeze({ theme: "system", accent: "", density: "comfortable", text: "default", sidebar: "remember", motion: "device" });
const ALLOWED = {
  theme: THEMES.map(([v]) => v), accent: ["", ...ACCENTS.map(([v]) => v), ...SWATCH_IDS.filter((v) => !ACCENTS.some(([a]) => a === v)), "custom"], density: DENSITIES.map(([v]) => v),
  text: TEXT_SIZES.map(([v]) => v), sidebar: SIDEBAR_DEFAULTS.map(([v]) => v), motion: MOTIONS.map(([v]) => v),
};
const P = "officeos:";

// ---------- storage, with an in-memory stand-in when the browser refuses ----------
const memory = new Map();
let blocked = false;
function getRaw(key) {
  if (memory.has(key)) return memory.get(key);   // a write the browser refused: what was chosen this visit wins
  try { return localStorage.getItem(key); } catch { blocked = true; return null; }
}
function setRaw(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { blocked = true; memory.set(key, value); return false; }
}
function removeRaw(key) {
  try { localStorage.removeItem(key); memory.delete(key); } catch { blocked = true; memory.set(key, null); }
}
const parse = (s) => { try { return s === null ? null : JSON.parse(s); } catch { return null; } };
export const storageBlocked = () => blocked;

const whoKey = () => {
  const session = parse(getRaw(`${P}session`));
  return session?.employeeId ? `${P}prefs:${session.employeeId}` : `${P}prefs`;
};
function clean(box) {
  const out = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS)) if (box && ALLOWED[k].includes(box[k])) out[k] = box[k];
  // RT2: a swatch or any colour carries its hex; a custom one that isn't a colour falls back to the default
  if (out.accent === "custom" || SWATCH_IDS.includes(out.accent)) {
    const hex = out.accent === "custom" ? parseHex(box?.accentHex) : SWATCHES.find(([v]) => v === out.accent)[2];
    if (hex) out.accentHex = hex; else out.accent = "";
  }
  return out;
}

// A2: the one-time carry-over. Before A1 the theme and accent were this browser's ("officeos:theme", "officeos:accent"),
// so on the first load after this update they are whoever is signed in's: that person, if they have nothing saved yet, gets
// them as their own record. The marker "officeos:prefs:carried" then stays, and nobody else ever inherits those keys.
const CARRIED = `${P}prefs:carried`;
let carryChecked = false;
function carryOver() {
  if (carryChecked) return;
  carryChecked = true;
  if (getRaw(CARRIED) !== null) return;
  setRaw(CARRIED, JSON.stringify(1));
  const session = parse(getRaw(`${P}session`));
  if (!session?.employeeId) return;
  const own = parse(getRaw(whoKey()));
  if (own && typeof own === "object") return;
  const theme = parse(getRaw(`${P}theme`)), accent = parse(getRaw(`${P}accent`));
  if (theme === null && accent === null) return;
  setRaw(whoKey(), JSON.stringify(clean({ ...(theme !== null ? { theme } : {}), ...(accent !== null ? { accent } : {}) })));
}

// What applies now: this person's saved choices (before sign-in: this device's), else the defaults.
export function readPrefs() {
  carryOver();
  const own = parse(getRaw(whoKey()));
  return clean(own && typeof own === "object" ? own : null);
}

function write(prefs) {
  const ok = setRaw(whoKey(), JSON.stringify(prefs));
  setRaw(`${P}theme`, JSON.stringify(prefs.theme));                      // the keys every page has read
  if (prefs.accent) setRaw(`${P}accent`, JSON.stringify(prefs.accent)); else removeRaw(`${P}accent`);
  return ok;
}

// ---------- <html> ----------
const darkDevice = () => window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
let fadeReady = false, fadeTimer = 0, varsSet = [];
// RT2: the domains whose hue is within 24 degrees of the accent take their alternate tone (design/rt2.css), so a module colour never
// repeats the accent's; the default Deep teal does it in css alone (attendance), before any js
const DOMAIN_HUES = { it: 193,   // RT2 review: attendance is sky with every accent, no alternate
  approvals: 224, tasks: 262, money: 160, leave: 26, people: 333, stock: 20 };
export function nearDomains(hex) {
  const h = hueOf(hex);
  if (h === null) return [];
  return Object.entries(DOMAIN_HUES).filter(([, v]) => Math.min(Math.abs(v - h), 360 - Math.abs(v - h)) <= 24).map(([k]) => k);
}
function applyAccentVars(d, prefs) {
  varsSet.forEach((k) => d.style.removeProperty(k));
  varsSet = [];
  const derived = prefs.accent === "custom" || SWATCH_IDS.includes(prefs.accent) ? derive(prefs.accentHex) : null;
  if (derived) {
    for (const [k, v] of Object.entries(accentVars(derived, d.dataset.theme))) { d.style.setProperty(k, v); varsSet.push(k); }
    const near = nearDomains(derived.light.base);
    if (near.length) d.setAttribute("data-accent-near", near.join(" ")); else d.removeAttribute("data-accent-near");
  } else if (prefs.accent && LEGACY[prefs.accent]) {
    const near = nearDomains(LEGACY[prefs.accent]);
    if (near.length) d.setAttribute("data-accent-near", near.join(" ")); else d.removeAttribute("data-accent-near");
  } else d.removeAttribute("data-accent-near");
}
export function applyPrefs(prefs = readPrefs()) {
  const d = document.documentElement;
  d.dataset.theme = prefs.theme === "system" ? (darkDevice() ? "dark" : "light") : prefs.theme;
  const set = (name, value) => (value ? d.setAttribute(name, value) : d.removeAttribute(name));
  const before = d.getAttribute("data-accent") + (d.style.getPropertyValue("--primary-base") || "") + d.dataset.theme;
  set("data-accent", prefs.accent);
  applyAccentVars(d, prefs);
  const after = d.getAttribute("data-accent") + (d.style.getPropertyValue("--primary-base") || "") + d.dataset.theme;
  if (fadeReady && before !== after && !d.hasAttribute("data-motion") && !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {   // RT2: a 0.4 s colour fade
    d.setAttribute("data-accent-fade", "");
    window.clearTimeout(fadeTimer); fadeTimer = window.setTimeout(() => d.removeAttribute("data-accent-fade"), 420);
  }
  fadeReady = true;
  set("data-density", prefs.density === "compact" ? "compact" : null);
  set("data-text", prefs.text === "default" ? null : prefs.text);
  if (d.getAttribute("data-motion") !== "off") set("data-motion", prefs.motion === "reduce" ? "reduce" : null);   // SD2: "off" stays
}

// ---------- changes ----------
const listeners = new Set();
let version = 0;
function changed() { version++; applyPrefs(); listeners.forEach((l) => l()); }
export const subscribePrefs = (l) => { listeners.add(l); return () => listeners.delete(l); };

// One choice; returns true when it was saved (false: applied for this visit only, storage is blocked).
export function setPref(name, value) {
  if (!ALLOWED[name]?.includes(value)) return false;
  const ok = write({ ...readPrefs(), [name]: value });
  changed();
  return ok;
}
// RT2: the accent as one choice: a swatch id (its hex goes with it), "custom" with any colour, or "" (the default). The colour is
// saved as given; derive() makes it readable when it is applied. An invalid colour changes nothing.
export function setAccent(id, hex) {
  if (id === "custom") {
    const h = parseHex(hex);
    if (!h) return false;
    const ok = write({ ...readPrefs(), accent: "custom", accentHex: h });
    changed();
    return ok;
  }
  if (id !== "" && !SWATCH_IDS.includes(id)) return setPref("accent", id);
  const { accentHex, ...rest } = readPrefs();   // eslint-disable-line no-unused-vars
  const ok = write(id ? { ...rest, accent: id, accentHex: SWATCHES.find(([v]) => v === id)[2] } : { ...rest, accent: "" });
  changed();
  return ok;
}
export function resetPrefs() {
  const ok = write({ ...DEFAULTS });
  changed();
  return ok;
}

let started = false;
// Once, at start: paint, follow the device's colour scheme when the theme says so, and follow other tabs.
export function initPrefs() {
  applyPrefs();
  if (started) return;
  started = true;
  window.matchMedia?.("(prefers-color-scheme: dark)")?.addEventListener?.("change", () => { if (readPrefs().theme === "system") changed(); });
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key.startsWith(`${P}prefs`) || e.key === `${P}theme` || e.key === `${P}accent` || e.key === `${P}session`) changed();
  });
}
// Someone signed in or out in this tab: their own choices apply.
export const refreshPrefs = () => changed();

export function usePrefs() {
  useSyncExternalStore(subscribePrefs, () => version);
  return readPrefs();
}