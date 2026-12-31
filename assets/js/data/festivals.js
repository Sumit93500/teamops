// data/festivals.js (Round C, block 2, 2026-12-24): the festival themes of the check-in banner (docs/festivals.md has the sources).
// Each festival: id, name, greeting (the festival day's greeting, "Happy Diwali"; null on a solemn day), its dates (fixed "MM-DD" for
// every year, or dates by year: only the dates checked against two sources or more, docs/festivals.md; a year missing = no theme that
// year), days (a festival of several days from its first date), spread (a moon-sighted date: that many days either side count as the
// day), kind (the look: snow, diya, powder, crescent, bands, fireworks, kites, dandiya, sparkle, calm), priority (two on the same day:
// the higher wins), palette (the banner colour, two glow colours, the accent).
//   WHEN: from 3 days before the first day (the lead-up: the normal greeting and a chip "Diwali in 2 days") to the end of the last day
//   (the festival greeting "Happy Diwali, Priya", the chip "Happy Diwali"). Two at once: the nearer wins; the same distance, the higher
//   priority. A solemn day (Good Friday, Muharram) keeps the normal greeting, a calm look and the chip "Good Friday today".
//   COMPANY CALENDAR (item 8): a holiday on the holiday list (data/holidays.js) on a festival's date takes that festival's theme; one named
//   as a festival takes that festival's look; any other gets the neutral look (soft gold and the accent, slow sparkles) and its own name
//   ("Foundation Day in 2 days", "Happy Foundation Day"), with the same lead-up.
//   CONTROL: "officeos:festival-themes" { version: 1, all, off: [ids] } (missing = all on; "company" = the company's own holidays). An
//   Admin (settings:edit) changes it in Settings; the change goes to the audit trail. A person's own Motion setting still wins (the
//   still frame). Nothing here changes attendance, check-in or any permission.
//   FESTIVALS  LEAD_DAYS  festivalDays(f, year)  festivalThemes()  mayChangeFestivalThemes(actorId)  setFestivalThemes(actorId, next)
//   festivalFor(iso, { holidays, settings })
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { getAllHolidays, dayNumber, addDays, isValidDate } from "./holidays.js";

export const LEAD_DAYS = 3;
const KEY = "festival-themes";
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });

// banner, glow (two), accent: deep enough that white words keep 4.5:1 on them (festivals.mjs measures every one, light and dark)
const P = {
  christmas: { banner: "#0f3b2c", glow: ["rgb(24 112 74 / 0.92)", "rgb(160 30 46 / 0.9)"], accent: "#f2c86b" },
  diwali:    { banner: "#2a1452", glow: ["rgb(104 44 168 / 0.92)", "rgb(176 112 14 / 0.9)"], accent: "#ffcf5a" },
  holi:      { banner: "#3a2470", glow: ["rgb(196 40 112 / 0.9)", "rgb(36 104 200 / 0.9)"], accent: "#ffd24a" },
  eid:       { banner: "#0c4436", glow: ["rgb(20 116 86 / 0.92)", "rgb(160 116 30 / 0.88)"], accent: "#f2d27a" },
  national:  { banner: "#1a2a5c", glow: ["rgb(208 106 24 / 0.9)", "rgb(18 124 66 / 0.9)"], accent: "#ffffff" },
  newyear:   { banner: "#0b1a48", glow: ["rgb(30 58 140 / 0.92)", "rgb(76 40 140 / 0.9)"], accent: "#f5c542" },
  kites:     { banner: "#7a330a", glow: ["rgb(200 108 16 / 0.92)", "rgb(186 62 36 / 0.9)"], accent: "#ffd166" },
  dandiya:   { banner: "#640e1e", glow: ["rgb(170 28 48 / 0.92)", "rgb(170 112 16 / 0.9)"], accent: "#ffd166" },
  saffron:   { banner: "#6a2c0c", glow: ["rgb(190 92 20 / 0.92)", "rgb(150 40 60 / 0.88)"], accent: "#ffd166" },
  blue:      { banner: "#13285e", glow: ["rgb(36 80 170 / 0.92)", "rgb(20 120 140 / 0.88)"], accent: "#ffd166" },
  teal:      { banner: "#0d3b44", glow: ["rgb(16 110 120 / 0.92)", "rgb(60 72 160 / 0.88)"], accent: "#e9d48a" },
  calm:      { banner: "#2a3140", glow: ["rgb(70 84 110 / 0.9)", "rgb(90 70 110 / 0.86)"], accent: "#d8dde8" },
  // the company's own holidays with no festival: soft gold and the accent (null: the person's own accent)
  neutral:   { banner: null, glow: ["rgb(170 124 36 / 0.9)", null], accent: "#f2d27a" },
};

export const FESTIVALS = [
  { id: "new-year", name: "New Year", greeting: "Happy New Year", fixed: "01-01", kind: "fireworks", priority: 7, palette: P.newyear },
  { id: "makar-sankranti", name: "Makar Sankranti", greeting: "Happy Makar Sankranti", dates: { 2027: ["2027-01-15"] }, kind: "kites", priority: 6, palette: P.kites },
  { id: "pongal", name: "Pongal", greeting: "Happy Pongal", dates: { 2027: ["2027-01-15"] }, kind: "kites", priority: 5, palette: P.kites },
  { id: "republic-day", name: "Republic Day", greeting: "Happy Republic Day", fixed: "01-26", kind: "bands", priority: 9, palette: P.national },
  { id: "maha-shivratri", name: "Maha Shivratri", greeting: "Happy Maha Shivratri", dates: { 2027: ["2027-03-06"], 2028: ["2028-02-23"], 2029: ["2029-02-11"] }, kind: "sparkle", priority: 5, palette: P.blue },
  { id: "eid-ul-fitr", name: "Eid-ul-Fitr", greeting: "Eid Mubarak", dates: { 2027: ["2027-03-10"], 2028: ["2028-02-27"], 2029: ["2029-02-14"], 2030: ["2030-02-04"] }, spread: 1, kind: "crescent", priority: 8, palette: P.eid },
  { id: "holi", name: "Holi", greeting: "Happy Holi", dates: { 2027: ["2027-03-22", "2027-03-23"], 2028: ["2028-03-11"], 2029: ["2029-02-27", "2029-02-28"], 2030: ["2030-03-19", "2030-03-20"] }, kind: "powder", priority: 8, palette: P.holi },
  { id: "good-friday", name: "Good Friday", greeting: null, solemn: true, dates: { 2027: ["2027-03-26"], 2028: ["2028-04-14"], 2029: ["2029-03-30"], 2030: ["2030-04-19"] }, kind: "calm", priority: 6, palette: P.calm },
  { id: "baisakhi", name: "Baisakhi", greeting: "Happy Baisakhi", dates: { 2027: ["2027-04-14"] }, kind: "kites", priority: 6, palette: P.kites },
  { id: "ram-navami", name: "Ram Navami", greeting: "Happy Ram Navami", dates: { 2027: ["2027-04-15"], 2030: ["2030-04-12"] }, kind: "sparkle", priority: 5, palette: P.saffron },
  { id: "mahavir-jayanti", name: "Mahavir Jayanti", greeting: "Happy Mahavir Jayanti", dates: { 2027: ["2027-04-19"], 2028: ["2028-04-07"] }, kind: "sparkle", priority: 5, palette: P.teal },
  { id: "eid-ul-zuha", name: "Eid-ul-Zuha", greeting: "Eid Mubarak", dates: { 2027: ["2027-05-17"] }, spread: 1, kind: "crescent", priority: 8, palette: P.eid },
  { id: "buddha-purnima", name: "Buddha Purnima", greeting: "Happy Buddha Purnima", dates: { 2027: ["2027-05-20"] }, kind: "sparkle", priority: 5, palette: P.teal },
  { id: "muharram", name: "Muharram", greeting: null, solemn: true, dates: { 2027: ["2027-06-16"], 2028: ["2028-06-04"] }, spread: 1, kind: "calm", priority: 6, palette: P.calm },
  { id: "independence-day", name: "Independence Day", greeting: "Happy Independence Day", fixed: "08-15", kind: "bands", priority: 9, palette: P.national },
  { id: "eid-e-milad", name: "Eid-e-Milad", greeting: "Eid Mubarak", dates: { 2027: ["2027-08-15"] }, spread: 1, kind: "crescent", priority: 7, palette: P.eid },
  { id: "raksha-bandhan", name: "Raksha Bandhan", greeting: "Happy Raksha Bandhan", dates: { 2027: ["2027-08-17"], 2028: ["2028-08-05"], 2030: ["2030-08-13"] }, kind: "sparkle", priority: 6, palette: P.saffron },
  { id: "janmashtami", name: "Janmashtami", greeting: "Happy Janmashtami", dates: { 2027: ["2027-08-25"], 2028: ["2028-08-13"] }, kind: "sparkle", priority: 6, palette: P.blue },
  { id: "ganesh-chaturthi", name: "Ganesh Chaturthi", greeting: "Happy Ganesh Chaturthi", dates: { 2027: ["2027-09-04"], 2029: ["2029-09-11"] }, kind: "sparkle", priority: 6, palette: P.saffron },
  { id: "onam", name: "Onam", greeting: "Happy Onam", dates: { 2027: ["2027-09-12"], 2028: ["2028-09-01"] }, kind: "sparkle", priority: 6, palette: P.teal },
  { id: "navratri", name: "Navratri", greeting: "Happy Navratri", dates: { 2027: ["2027-09-30"] }, days: 9, kind: "dandiya", priority: 5, palette: P.dandiya },
  { id: "gandhi-jayanti", name: "Gandhi Jayanti", greeting: "Happy Gandhi Jayanti", fixed: "10-02", kind: "sparkle", priority: 9, palette: P.teal },
  { id: "durga-puja", name: "Durga Puja", greeting: "Happy Durga Puja", dates: { 2027: ["2027-10-07", "2027-10-08"] }, kind: "dandiya", priority: 6, palette: P.dandiya },
  { id: "dussehra", name: "Dussehra", greeting: "Happy Dussehra", dates: { 2027: ["2027-10-09"], 2028: ["2028-09-27"], 2029: ["2029-10-16"] }, kind: "sparkle", priority: 7, palette: P.saffron },
  { id: "karwa-chauth", name: "Karwa Chauth", greeting: "Happy Karwa Chauth", dates: { 2027: ["2027-10-18"] }, kind: "sparkle", priority: 4, palette: P.dandiya },
  { id: "diwali", name: "Diwali", greeting: "Happy Diwali", dates: { 2027: ["2027-10-29"], 2028: ["2028-10-17"], 2029: ["2029-11-05"], 2030: ["2030-10-26"] }, kind: "diya", priority: 8, palette: P.diwali },
  { id: "guru-nanak-jayanti", name: "Guru Nanak Jayanti", greeting: "Happy Guru Nanak Jayanti", dates: { 2027: ["2027-11-14"] }, kind: "sparkle", priority: 6, palette: P.saffron },
  { id: "christmas", name: "Christmas", greeting: "Merry Christmas", fixed: "12-25", kind: "snow", priority: 8, palette: P.christmas },
];
// the company's own holidays, as a row of the Settings list (its switch)
export const COMPANY_ROW = { id: "company", name: "Company holidays (no festival)" };
const NEUTRAL = { kind: "sparkle", priority: 1, palette: P.neutral };

// a festival's spells in a year: [{ first, last, main }] (several listed dates in a row are one spell: Holi's two days)
export function festivalDays(f, year) {
  const listed = f.fixed ? [`${year}-${f.fixed}`] : (f.dates?.[year] ?? []);
  const out = [];
  for (const d of [...listed].filter(isValidDate).sort()) {
    const first = addDays(d, -(f.spread ?? 0)), last = addDays(d, (f.spread ?? 0) + Math.max(0, (f.days ?? 1) - 1));
    const prev = out.at(-1);
    if (prev && dayNumber(first) <= dayNumber(prev.last) + 1) prev.last = last;
    else out.push({ first, last, main: d });
  }
  return out;
}

export function festivalThemes() {
  const b = load(KEY);
  const ok = b && b.version === 1;
  return { all: !(ok && b.all === false), off: new Set(ok && Array.isArray(b.off) ? b.off.filter((x) => typeof x === "string") : []) };
}
export function mayChangeFestivalThemes(actorId) {
  const u = actorId ? getUser(actorId) : null;
  return Boolean(u) && u.status !== "inactive" && hasPermission(u, "settings:edit");
}
const KNOWN = new Set([...FESTIVALS.map((f) => f.id), COMPANY_ROW.id]);
// next: { all?: boolean, id?: string, on?: boolean }: the whole switch, or one festival's
export function setFestivalThemes(actorId, next = {}) {
  if (!mayChangeFestivalThemes(actorId)) return fail("Only an Admin can change the festival themes.");
  const cur = festivalThemes();
  const all = typeof next.all === "boolean" ? next.all : cur.all;
  const off = new Set(cur.off);
  let detail;
  if (typeof next.id === "string") {
    if (!KNOWN.has(next.id)) return fail("No such festival.");
    if (next.on) off.delete(next.id); else off.add(next.id);
    const name = next.id === COMPANY_ROW.id ? COMPANY_ROW.name : FESTIVALS.find((f) => f.id === next.id).name;
    detail = `${name}: theme ${next.on ? "on" : "off"}.`;
  } else detail = `Festival themes turned ${all ? "on" : "off"}.`;
  if (all === cur.all && off.size === cur.off.size && [...off].every((x) => cur.off.has(x))) return { ok: true, all, off: [...off] };
  if (!save(KEY, { version: 1, all, off: [...off].sort() })) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "festival-themes-changed", detail });
  return { ok: true, all, off: [...off].sort() };
}

const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z]/g, "");
const chipFor = (name, to, greeting, solemn) => (to > 0 ? (to === 1 ? `${name} tomorrow` : `${name} in ${to} days`) : solemn || !greeting ? `${name} today` : greeting);

// The theme on an office date (ISO), or null. holidays: the company holiday list; settings: festivalThemes().
export function festivalFor(iso, { holidays = null, settings = null } = {}) {
  const set = settings ?? festivalThemes();
  if (!set.all || !isValidDate(iso)) return null;
  const today = dayNumber(iso), year = Number(iso.slice(0, 4));
  const cands = [];
  FESTIVALS.forEach((f, order) => {
    if (set.off.has(f.id)) return;
    for (const y of [year - 1, year, year + 1]) for (const s of festivalDays(f, y)) {
      const a = dayNumber(s.first), b = dayNumber(s.last);
      if (today > b || today < a - LEAD_DAYS) continue;
      cands.push({ f, spell: s, to: Math.max(0, a - today), order, holiday: null });
    }
  });
  if (!set.off.has(COMPANY_ROW.id)) {
    const list = holidays ?? getAllHolidays();
    for (const h of list) {
      const d = dayNumber(h?.date);
      if (d === null || d < today || d > today + LEAD_DAYS) continue;
      // a festival's own date: that festival's theme (if its switch is on), already counted
      const onDate = FESTIVALS.filter((f) => festivalDays(f, Number(h.date.slice(0, 4))).some((s) => dayNumber(s.first) <= d && d <= dayNumber(s.last)));
      if (onDate.length) continue;
      const named = FESTIVALS.find((f) => norm(f.name) === norm(h.name));
      if (named && set.off.has(named.id)) continue;
      const f = named ?? { id: `holiday:${h.id ?? h.date}`, name: String(h.name ?? "Holiday"), greeting: `Happy ${String(h.name ?? "Holiday")}`, ...NEUTRAL };
      cands.push({ f, spell: { first: h.date, last: h.date, main: h.date }, to: d - today, order: named ? FESTIVALS.indexOf(named) : FESTIVALS.length, holiday: h.id ?? h.date });
    }
  }
  if (!cands.length) return null;
  cands.sort((x, y) => x.to - y.to || y.f.priority - x.f.priority || x.order - y.order);
  const { f, spell, to, holiday } = cands[0];
  const day = to === 0;
  return {
    id: f.id, name: f.name, kind: f.kind, priority: f.priority, palette: f.palette, solemn: Boolean(f.solemn),
    phase: day ? "day" : "lead", daysTo: to, date: spell.main, holiday,
    greeting: day && !f.solemn ? f.greeting : null,
    chip: chipFor(f.name, to, f.greeting, f.solemn),
  };
}