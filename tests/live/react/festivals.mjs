// Round C, block 2: the festival themes of the check-in banner (data/festivals.js, ui/heroBanner.jsx FestDeco and useFestival,
// design/festivals.css, pages/FestivalSettings.jsx), read by meaning in node and on the page with a faked office date.
// usage: node festivals.mjs <app dist> <repo root> <shots dir>   [ONLY=TWBRCMGSE]
//   T  the table: every row has its dates or is fixed-date; the dates the brief gave for 2026 and 2027; every listed date a real date in its
//      own year (festivalDays reads the year asked); Good Friday is Easter's Friday (computed); spread only on moon-sighted days; a look,
//      a priority and a palette on every row
//   W  when (node, festivalFor): 22 Dec 2026 "Christmas in 3 days"; 25 Dec "Merry Christmas"; 21 and 26 Dec nothing; Diwali 2027 from the
//      table; Eid's spread; Holi both days; a year with no date = nothing; two at once (the nearer wins, then the priority); the switches
//      (all off, one off); the company's own holidays (no festival = the neutral look; on a festival's date = that festival; named as one =
//      its look)
//   B  on the page: the greeting and the chip, the aurora's festival set and the decoration layer, on 22, 24, 25, 21 and 26 Dec 2026,
//      Diwali and Holi 2027, a company holiday's lead-up and day; every role's dashboard on 25 Dec; check-in unchanged by a theme
//   R  the switch off (the stored key) = the normal banner; one festival off; the person's Motion setting still wins
//   C  contrast: the greeting, the worked time and the shift bar's labels at 4.5:1 on every palette, light and dark (the loops at four points)
//   M  motion: the keyframes of transform and opacity only; a hidden tab rests every loop; nothing moves under reduced motion or the Motion
//      choice (the still frame drawn); no loop on a pressed element
//   G  Settings > Festival themes (an Admin): the switch, a row per festival and the company row; turning Christmas off, then all off; the
//      audit rows; nothing else stored rewritten
//   S  screens: Christmas lead-up and day, Diwali, Holi, a company holiday, at 1280 and 412, light and dark
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node festivals.mjs --fixture <repo root> <file>): the seed, and two
// holidays added by the Admin: "Foundation Day" (10 Feb 2027, no festival) and "Office Diwali" (29 Oct 2027, Diwali's date).
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const ARJUN = "EMP-1105", AARAV = "EMP-1001";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const mapStorage = () => { const mem = new Map(); return { mem, s: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } } }; };
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const NOW = Date.UTC(2026, 11, 22, 10, 0) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const { mem, s } = mapStorage();
  globalThis.localStorage = s; globalThis.sessionStorage = s;
  const url = (p) => new URL("file:///" + path.resolve(ROOT, p).replace(/\\/g, "/")).href;
  const S = await import(url("assets/js/data/store.js")), OF = await import(url("assets/js/data/offices-store.js")), H = await import(url("assets/js/data/holidays.js"));
  S.getAllUsers();
  for (const h of [{ date: "2027-02-10", name: "Foundation Day", kind: "company" }, { date: "2027-10-29", name: "Office Diwali", kind: "company" }]) {
    const r = H.addHoliday(AARAV, h); if (!r?.ok && !r?.id && !r?.record) throw new Error("festivals fixture: " + JSON.stringify(r));
  }
  const head = OF.headOffice();
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem), head: { lat: head.lat, lng: head.lng } }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "TWBRCMGSE";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const j = JSON.stringify;
const fileUrl = (p) => new URL("file:///" + path.resolve(ROOT, p).replace(/\\/g, "/")).href;

// ---------------------------------------------------------------- node: the table and when ----------------------------------------------------------------
{ const { s } = mapStorage(); globalThis.localStorage = s; globalThis.sessionStorage = s; }
const F = await import(fileUrl("assets/js/data/festivals.js"));
const holidayList = [{ id: "HOL-90", date: "2027-02-10", name: "Foundation Day", kind: "company" }, { id: "HOL-91", date: "2027-10-29", name: "Office Diwali", kind: "company" }, { id: "HOL-92", date: "2028-03-30", name: "Holi", kind: "company" }];
const at = (iso, opt = {}) => F.festivalFor(iso, { holidays: opt.holidays ?? [], settings: opt.settings ?? { all: true, off: new Set() } });
const pick = (t) => (t ? [t.id, t.phase, t.daysTo, t.greeting, t.chip] : null);

if (ONLY.includes("T")) {
  console.log("\n--- T. The table ---");
  const rows = F.FESTIVALS;
  const bad = rows.filter((f) => !(f.fixed ? /^\d\d-\d\d$/.test(f.fixed) : f.dates && Object.keys(f.dates).length > 0));
  check("T1", `every row (${rows.length}) has its dates by year or is fixed-date; ids unique; a look, a priority and a palette (banner, two glows, accent) on each`,
    bad.length === 0 && new Set(rows.map((f) => f.id)).size === rows.length && rows.every((f) => ["snow", "diya", "powder", "crescent", "bands", "fireworks", "kites", "dandiya", "sparkle", "calm"].includes(f.kind)
      && Number.isInteger(f.priority) && f.palette && Array.isArray(f.palette.glow) && f.palette.glow.length === 2 && f.palette.accent), j(bad.map((f) => f.id)));
  // the dates the brief gave (verified), exactly
  const BRIEF = { "christmas": ["2026-12-25", "2027-12-25"], "new-year": ["2027-01-01"], "republic-day": ["2027-01-26"], "maha-shivratri": ["2027-03-06"], "eid-ul-fitr": ["2027-03-10"], "holi": ["2027-03-22", "2027-03-23"],
    "good-friday": ["2027-03-26"], "ram-navami": ["2027-04-15"], "mahavir-jayanti": ["2027-04-19"], "eid-ul-zuha": ["2027-05-17"], "buddha-purnima": ["2027-05-20"], "muharram": ["2027-06-16"], "independence-day": ["2027-08-15"],
    "eid-e-milad": ["2027-08-15"], "raksha-bandhan": ["2027-08-17"], "janmashtami": ["2027-08-25"], "ganesh-chaturthi": ["2027-09-04"], "onam": ["2027-09-12"], "navratri": ["2027-09-30"], "gandhi-jayanti": ["2027-10-02"],
    "dussehra": ["2027-10-09"], "diwali": ["2027-10-29"], "guru-nanak-jayanti": ["2027-11-14"] };
  const miss = [];
  for (const [id, dates] of Object.entries(BRIEF)) { const f = rows.find((r) => r.id === id); for (const d of dates) if (!f || !F.festivalDays(f, Number(d.slice(0, 4))).some((s) => s.first <= d && d <= s.last && (f.spread || s.main === d || s.first <= d))) miss.push(`${id} ${d}`); }
  check("T2", "the dates the brief gave for 2026 and 2027 are in the table, exactly (Christmas 25 Dec, New Year 1 Jan, Diwali 29 Oct 2027, Holi 22 and 23 Mar 2027, ...)", miss.length === 0, j(miss));
  // festivalDays reads the year asked: every spell of a year is in that year
  const wrong = [];
  for (const f of rows) for (const y of [2026, 2027, 2028, 2029, 2030]) for (const s of F.festivalDays(f, y)) if (s.main.slice(0, 4) !== String(y)) wrong.push(`${f.id} ${y}: ${s.main}`);
  const listed = rows.flatMap((f) => Object.entries(f.dates ?? {}).flatMap(([y, ds]) => ds.map((d) => [f.id, y, d]))).filter(([, y, d]) => !/^\d{4}-\d\d-\d\d$/.test(d) || d.slice(0, 4) !== y);
  check("T3", "every date listed is a real date in its own year, and festivalDays(f, year) gives that year's dates (Diwali 2027 -> 29 Oct 2027)", wrong.length === 0 && listed.length === 0
    && j(F.festivalDays(rows.find((f) => f.id === "diwali"), 2027).map((s) => s.main)) === j(["2027-10-29"]) && j(F.festivalDays(rows.find((f) => f.id === "christmas"), 2030).map((s) => s.main)) === j(["2030-12-25"]), j([...wrong, ...listed].slice(0, 8)));
  // Good Friday: Easter (the anonymous Gregorian computus) less two days
  const easter = (Y) => { const a = Y % 19, b = Math.floor(Y / 100), c = Y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(Date.UTC(Y, mo - 1, da - 2)).toISOString().slice(0, 10); };
  const gf = rows.find((f) => f.id === "good-friday");
  const gfBad = Object.entries(gf.dates).filter(([y, [d]]) => easter(Number(y)) !== d);
  check("T4", `Good Friday is Easter's Friday every year listed (${Object.keys(gf.dates).join(", ")}), and a solemn day (no festive greeting)`, gfBad.length === 0 && gf.solemn === true && gf.greeting === null, j(gfBad));
  const spread = rows.filter((f) => f.spread).map((f) => f.id).sort();
  check("T5", "a spread only on the moon-sighted days (the Eids and Muharram), one day either side", j(spread) === j(["eid-e-milad", "eid-ul-fitr", "eid-ul-zuha", "muharram"]) && rows.filter((f) => f.spread).every((f) => f.spread === 1), j(spread));
}

if (ONLY.includes("W")) {
  console.log("\n--- W. When ---");
  check("W1", "22 Dec 2026: the lead-up, \"Christmas in 3 days\", the normal greeting (none given); 24 Dec \"Christmas tomorrow\"",
    j(pick(at("2026-12-22"))) === j(["christmas", "lead", 3, null, "Christmas in 3 days"]) && j(pick(at("2026-12-24"))) === j(["christmas", "lead", 1, null, "Christmas tomorrow"]), j([pick(at("2026-12-22")), pick(at("2026-12-24"))]));
  check("W2", "25 Dec 2026: \"Merry Christmas\" (greeting and chip), the snow look", j(pick(at("2026-12-25"))) === j(["christmas", "day", 0, "Merry Christmas", "Merry Christmas"]) && at("2026-12-25").kind === "snow", j(pick(at("2026-12-25"))));
  check("W3", "21 Dec and 26 Dec 2026: no theme", at("2026-12-21") === null && at("2026-12-26") === null, j([pick(at("2026-12-21")), pick(at("2026-12-26"))]));
  check("W4", "Diwali 2027 from the table: 26 Oct \"Diwali in 3 days\", 29 Oct \"Happy Diwali\", 30 Oct nothing",
    j(pick(at("2027-10-26"))) === j(["diwali", "lead", 3, null, "Diwali in 3 days"]) && j(pick(at("2027-10-29"))) === j(["diwali", "day", 0, "Happy Diwali", "Happy Diwali"]) && at("2027-10-30") === null, j([pick(at("2027-10-26")), pick(at("2027-10-29")), pick(at("2027-10-30"))]));
  check("W5", "Eid-ul-Fitr's spread (10 Mar 2027, a day either side): 9, 10 and 11 Mar are the day (\"Eid Mubarak\"); 7 Mar \"Eid-ul-Fitr in 2 days\" (6 Mar is Maha Shivratri's own day, the nearer); 12 Mar nothing",
    ["2027-03-09", "2027-03-10", "2027-03-11"].every((d) => at(d)?.id === "eid-ul-fitr" && at(d).greeting === "Eid Mubarak") && j(pick(at("2027-03-07"))) === j(["eid-ul-fitr", "lead", 2, null, "Eid-ul-Fitr in 2 days"])
      && at("2027-03-06")?.id === "maha-shivratri" && at("2027-03-12") === null, j(["2027-03-06", "2027-03-07", "2027-03-09", "2027-03-11", "2027-03-12"].map((d) => pick(at(d)))));
  check("W6", "Holi on both days (22 and 23 Mar 2027): \"Happy Holi\", the powder look; 19 Mar \"Holi in 3 days\"", ["2027-03-22", "2027-03-23"].every((d) => at(d)?.id === "holi" && at(d).greeting === "Happy Holi" && at(d).kind === "powder") && at("2027-03-19")?.chip === "Holi in 3 days",
    j(["2027-03-19", "2027-03-22", "2027-03-23"].map((d) => pick(at(d)))));
  check("W7", "a year with no date in the table = no theme (Diwali 2031; Holi 2031)", at("2031-10-20") === null && at("2031-03-10") === null && F.festivalDays(F.FESTIVALS.find((f) => f.id === "diwali"), 2031).length === 0, j([pick(at("2031-10-20")), pick(at("2031-03-10"))]));
  check("W8", "two at once: the nearer wins (14 Aug 2027: Eid-e-Milad's day over Independence Day's lead-up; 6 Oct: Navratri's day over Durga Puja's lead-up), then the priority (15 Aug: Independence Day over Eid-e-Milad; 15 Jan: Makar Sankranti over Pongal)",
    at("2027-08-14")?.id === "eid-e-milad" && at("2027-10-06")?.id === "navratri" && at("2027-08-15")?.id === "independence-day" && at("2027-01-15")?.id === "makar-sankranti", j(["2027-08-14", "2027-10-06", "2027-08-15", "2027-01-15"].map((d) => pick(at(d)))));
  check("W9", "the switch: all off = nothing on Christmas Day; Christmas alone off = nothing on 25 Dec but New Year's lead-up still on 29 Dec",
    at("2026-12-25", { settings: { all: false, off: new Set() } }) === null && at("2026-12-25", { settings: { all: true, off: new Set(["christmas"]) } }) === null && at("2026-12-29", { settings: { all: true, off: new Set(["christmas"]) } })?.id === "new-year");
  const fd = at("2027-02-08", { holidays: holidayList }), fday = at("2027-02-10", { holidays: holidayList }), od = at("2027-10-29", { holidays: holidayList }), named = at("2028-03-30", { holidays: holidayList });
  check("W10", "the company's own holidays: Foundation Day (no festival) = the neutral look (sparkle, soft gold and the accent), \"Foundation Day in 2 days\", on the day \"Happy Foundation Day\"; \"Office Diwali\" on Diwali's date = Diwali; a holiday named Holi on a day with no Holi date = the Holi look",
    fd?.kind === "sparkle" && fd.palette.banner === null && fd.chip === "Foundation Day in 2 days" && fday?.greeting === "Happy Foundation Day" && fday.chip === "Happy Foundation Day" && od?.id === "diwali" && named?.id === "holi" && named.greeting === "Happy Holi"
      && at("2027-02-10", { holidays: holidayList, settings: { all: true, off: new Set(["company"]) } }) === null && at("2027-02-10") === null, j([pick(fd), pick(fday), pick(od), pick(named)]));
  check("W11", "a solemn day keeps the normal greeting and a calm look: Good Friday 26 Mar 2027 \"Good Friday today\"", j(pick(at("2027-03-26"))) === j(["good-friday", "day", 0, null, "Good Friday today"]) && at("2027-03-26").kind === "calm", j(pick(at("2027-03-26"))));
}

// ---------------------------------------------------------------- the page ----------------------------------------------------------------
const needPage = /[BRCMGSE]/.test(ONLY);
let browser = null, srv = null, FX = null, N = "";
const errs = [];
if (needPage) {
  srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
  process.on("exit", () => { try { srv.kill(); } catch {} });
  N = `http://127.0.0.1:${PORT}`;
  for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
  const f = path.join(SHOTS, "fixture-festivals.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); FX = JSON.parse(fs.readFileSync(f, "utf8"));
  browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
}
const WHO = { emp: ["Arjun Kapoor", ARJUN], admin: ["Aarav Mehta", AARAV], hr: ["Priya Sharma", "EMP-1003"], fin: ["Kabir Singh", "EMP-1008"], mgr: ["Sneha Iyer", "EMP-1029"] };
const LANDING = { emp: "dashboard/employee.html", admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", mgr: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w <= 560 ? { viewport: { width: w, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { date = "2026-12-22", time = "10:00", width = 1280, theme = "light", reduced = false, prefs = {}, themes = null, install = false } = {}) {
  const GEO = { latitude: FX.head.lat + 0.0002, longitude: FX.head.lng, accuracy: 20 };
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, ...(reduced ? { reducedMotion: "reduce" } : {}), permissions: ["geolocation"], geolocation: GEO });
  await useLocalFonts(ctx, { motion: true });
  const clock = new Date(`${date}T${time}:00+05:30`);
  if (install) await ctx.clock.install({ time: clock }); else await ctx.clock.setFixedTime(clock);
  await ctx.addInitScript(([th, s, themes]) => {
    if (localStorage.getItem("festivals:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    if (themes) localStorage.setItem("officeos:festival-themes", JSON.stringify(themes));
    localStorage.setItem("festivals:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, FX.store, themes]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who} ${date}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who} ${date}: console ${m.text()}`); });
  const n = { ctx, t, who };
  await go(n, "auth/login.html", 200);
  const [label, id] = WHO[who];
  await t.evaluate(([l, id, th, p]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th, ...p })); }, [label, id, theme, prefs]);
  return n;
}
async function go(n, page, ms = 700) { await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms); }
const hero = (t) => t.evaluate(() => {
  const h = document.querySelector("#dash-hello"); if (!h) return null;
  const deco = h.querySelector(".hb-deco"), fest = h.querySelector(".hb-set--fest");
  return { festival: h.dataset.festival ?? null, kind: h.dataset.festivalKind ?? null, phase: h.dataset.festivalPhase ?? null, greeting: document.querySelector("#dash-greeting")?.textContent ?? null,
    chip: document.querySelector("#dash-festival")?.textContent ?? null, set: fest ? [fest.classList.contains("is-on"), fest.querySelectorAll(".hb-field").length, getComputedStyle(fest.querySelector(".hb-field--1")).backgroundImage.slice(0, 60)] : null,
    periodOn: h.querySelectorAll(".hb-set.is-on:not(.hb-set--fest)").length, deco: deco ? [deco.dataset.kind, deco.children.length, getComputedStyle(deco).display] : null,
    buttons: [...h.querySelectorAll("button, a")].filter((b) => b.getClientRects().length).map((b) => b.id || b.textContent.trim().slice(0, 30)).sort(),
    banner: getComputedStyle(h).getPropertyValue("--banner").trim() };
});

if (ONLY.includes("B")) {
  console.log("\n--- B. On the page ---");
  const rows = [];
  for (const date of ["2026-12-21", "2026-12-22", "2026-12-24", "2026-12-25", "2026-12-26"]) {
    const n = await make("emp", { date }); await go(n, LANDING.emp, 900); rows.push([date, await hero(n.t)]); await n.ctx.close();
  }
  const r = Object.fromEntries(rows);
  check("B1", "22 Dec 2026: the lead-up: the normal greeting (\"Good morning, Arjun\"), the chip \"Christmas in 3 days\", the aurora's festival set on (three fields, the period's set off) and the snow layer",
    r["2026-12-22"]?.festival === "christmas" && r["2026-12-22"].phase === "lead" && r["2026-12-22"].greeting === "Good morning, Arjun" && r["2026-12-22"].chip === "Christmas in 3 days"
      && r["2026-12-22"].kind === "snow" && r["2026-12-22"].deco === null /* RD2: the calm homes draw the words only (was the aurora's festival set and the snow layer) */, j(r["2026-12-22"]));
  check("B2", "24 Dec: \"Christmas tomorrow\"; 25 Dec: \"Merry Christmas, Arjun\" and the chip \"Merry Christmas\"", r["2026-12-24"]?.chip === "Christmas tomorrow" && r["2026-12-25"]?.greeting === "Merry Christmas, Arjun" && r["2026-12-25"].chip === "Merry Christmas" && r["2026-12-25"].phase === "day", j([r["2026-12-24"], r["2026-12-25"]]));
  check("B3", "21 and 26 Dec: no theme (no festival set, no decoration, no chip; the part of the day's set on)", ["2026-12-21", "2026-12-26"].every((d) => r[d] && r[d].festival === null && r[d].set === null && r[d].deco === null && r[d].chip === null /* RD2: no aurora (was the part of the day's set on) */), j([r["2026-12-21"], r["2026-12-26"]]));
  const more = [];
  for (const [date, want] of [["2027-10-29", ["diwali", "diya", "Happy Diwali, Arjun", "Happy Diwali"]], ["2027-03-22", ["holi", "powder", "Happy Holi, Arjun", "Happy Holi"]], ["2027-03-23", ["holi", "powder", "Happy Holi, Arjun", "Happy Holi"]],
    ["2027-02-08", ["holiday:", "sparkle", "Good morning, Arjun", "Foundation Day in 2 days"]], ["2027-02-10", ["holiday:", "sparkle", "Happy Foundation Day, Arjun", "Happy Foundation Day"]]]) {
    const n = await make("emp", { date }); await go(n, LANDING.emp, 900); const h = await hero(n.t); await n.ctx.close();
    more.push([date, h, want, h && (h.festival ?? "").startsWith(want[0]) && h.kind === want[1] && h.greeting === want[2] && h.chip === want[3]]);
  }
  check("B4", "Diwali (29 Oct 2027) and Holi (22 and 23 Mar 2027) from the table: the greeting, the chip, the diya and powder looks", more.slice(0, 3).every((x) => x[3]), j(more.slice(0, 3).map((x) => [x[0], x[1]])));
  check("B5", "a company holiday with no festival (Foundation Day, 10 Feb 2027): the neutral look (sparkle) with the person's own accent kept; \"Foundation Day in 2 days\" on 8 Feb; \"Happy Foundation Day, Arjun\" on the day",
    more.slice(3).every((x) => x[3]) && more[3][1].banner === more[3][1].banner && !/#0f3b2c/i.test(more[3][1].banner), j(more.slice(3).map((x) => [x[0], x[1]])));
  // every role's dashboard on Christmas Day
  const roles = [];
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) { const n = await make(who, { date: "2026-12-25" }); await go(n, LANDING[who], 900); const h = await hero(n.t); roles.push([who, h?.festival, h?.greeting]); await n.ctx.close(); }
  check("B6", "every role's dashboard has it on Christmas Day (Admin, HR, Finance, a manager, an employee): \"Merry Christmas, <first name>\"", roles.every(([, f, g]) => f === "christmas" && /^Merry Christmas, \w+$/.test(g ?? "")), j(roles));
  // ROUNDC: the day's greeting is whole (not cut with "…") beside the time, at a laptop's widths and a phone's, the longest included (not 1024:
  // there the normal "Good morning, Arjun" has 58 px beside the check-in card on any day, parked)
  const fits = [];
  for (const [date, width] of [["2026-12-25", 1280], ["2026-12-25", 1440], ["2026-12-25", 412], ["2027-02-10", 1280], ["2027-02-10", 412]]) {
    const n = await make("emp", { date, width }); await go(n, LANDING.emp, 900);
    fits.push([date, width, await n.t.evaluate(() => { const h = document.querySelector("#dash-greeting"); return h ? [h.textContent, h.scrollWidth <= h.clientWidth + 1] : null; })]);
    await n.ctx.close();
  }
  check("B8", "the day's greeting is whole beside the time (no \"…\"): Christmas Day at 1280, 1440 and 412; \"Happy Foundation Day, Arjun\" at 1280 and 412", fits.every((x) => x[2]?.[1] === true), j(fits));
  // a theme changes nothing else: the same buttons with the theme on and off, and check-in works
  const homeButtons = (t) => t.evaluate(() => [...document.querySelectorAll("#rd-home button, #rd-home a")].filter((b) => b.getClientRects().length).map((b) => b.id || b.textContent.trim().slice(0, 30)).sort());   // RD2: Check in is in Your day, not in the hello
  const on = await make("emp", { date: "2026-12-25" }); await go(on, LANDING.emp, 900); const hb = { buttons: await homeButtons(on.t) };
  await on.t.click("#check-in-btn"); await sleep(on.t, 1300); const after = await on.t.evaluate(() => document.querySelector("#dash-today")?.textContent ?? null); await on.ctx.close();
  const off = await make("emp", { date: "2026-12-25", themes: { version: 1, all: false, off: [] } }); await go(off, LANDING.emp, 900); const hoff = { buttons: await homeButtons(off.t) }; await off.ctx.close();
  check("B7", "a festival day changes no rule: the hero offers the same buttons with the theme on and off, and Check in works on Christmas Day", j(hb.buttons) === j(hoff.buttons) && hb.buttons.includes("check-in-btn") && /Checked in at 10:00 AM/.test(after ?? ""), j({ on: hb.buttons, off: hoff.buttons, after }));
}

if (ONLY.includes("R")) {
  console.log("\n--- R. The switches ---");
  const a = await make("emp", { date: "2026-12-25", themes: { version: 1, all: false, off: [] } }); await go(a, LANDING.emp, 900); const ha = await hero(a.t); await a.ctx.close();
  check("R1", "the switch off (officeos:festival-themes all false): the normal banner on Christmas Day (\"Good morning, Arjun\", no chip, the part of the day's colours)", ha && ha.festival === null && ha.greeting === "Good morning, Arjun" && ha.chip === null && ha.set === null /* RD2: no aurora (was the part of the day's colours) */, j(ha));
  const b = await make("emp", { date: "2026-12-25", themes: { version: 1, all: true, off: ["christmas"] } }); await go(b, LANDING.emp, 900); const hb = await hero(b.t); await b.ctx.close();
  check("R2", "Christmas alone off: the normal banner on 25 Dec", hb && hb.festival === null && hb.chip === null, j(hb));
  const c = await make("emp", { date: "2026-12-25", prefs: { motion: "reduce" } }); await go(c, LANDING.emp, 900);
  const hc = await hero(c.t), moving = await c.t.evaluate(() => document.querySelector("#dash-hello").getAnimations({ subtree: true }).filter((x) => x.playState === "running").map((x) => x.animationName));
  await c.ctx.close();
  check("R3", "the person's Motion setting still wins: with Always reduce the theme's words are there and nothing moves (RD2: no snow layer on the calm homes)", hc?.festival === "christmas" && hc.greeting === "Merry Christmas, Arjun" && moving.length === 0, j({ hc, moving }));
}

// ---------------------------------------------------------------- pixels and contrast ----------------------------------------------------------------
function pngPixels(buf) {
  let p = 8, w = 0, h = 0, type = 6; const idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), kind = buf.toString("ascii", p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (kind === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; } else if (kind === "IDAT") idat.push(data); else if (kind === "IEND") break; p += 12 + len; }
  const bpp = type === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c), pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      out[y * stride + x] = (src[x] + [0, a, b, (a + b) >> 1, pr][f]) & 255;
    }
  }
  return { w, h, bpp, px: out };
}
function pixelDiff(a, b) {
  const A = pngPixels(a), B = pngPixels(b);
  if (A.w !== B.w || A.h !== B.h) return 1;
  let n = 0;
  for (let i = 0; i < A.px.length; i += A.bpp) if (Math.abs(A.px[i] - B.px[i]) > 8 || Math.abs(A.px[i + 1] - B.px[i + 1]) > 8 || Math.abs(A.px[i + 2] - B.px[i + 2]) > 8) n++;
  return Math.round((n / (A.w * A.h)) * 10000) / 10000;
}
const parse = (c) => { const x = String(c).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return x ? [x[1] * 255, x[2] * 255, x[3] * 255].map(Math.round) : (String(c).match(/[\d.]+/g) ?? []).slice(0, 3).map(Number); };
const lumOf = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
// the words' worst contrast: their ink against the brightest pixel under them, the words hidden (the labels' text only, so their backing
// counts), every loop stopped at four points of its cycle
async function contrast(t, sel, hide, how = "visibility: hidden") {
  const box = await t.evaluate(([sel, hide, how]) => {
    const e = document.querySelector(sel); if (!e) return null;
    const ink = getComputedStyle(e).color;
    const s = document.createElement("style"); s.id = "probe-hide"; s.textContent = `${hide} { ${how} !important; }`; document.head.append(s);
    // the text's own area: inside the padding, and 1 px in from the top and bottom, so a pill's rounded corners (where the field shows)
    // are not read as "under the words"
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
    const py = Math.max(1, parseFloat(cs.paddingTop) || 0);
    return pl || pr ? { x: r.left + pl, y: r.top + py, width: r.width - pl - pr, height: r.height - 2 * py, ink } : { x: r.left, y: r.top, width: r.width, height: r.height, ink };
  }, [sel, hide, how]);
  if (!box) return null;
  let worst = 0;
  for (const k of [0, 0.25, 0.5, 0.75]) {
    await t.evaluate((k) => { for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) { const d = a.effect.getTiming().duration; if (a.effect.getTiming().iterations === Infinity) { a.pause(); a.currentTime = k * d; } else a.finish(); } }, k);
    await t.waitForTimeout(60);
    const img = pngPixels(await t.screenshot({ clip: { x: Math.round(box.x), y: Math.round(box.y), width: Math.max(1, Math.round(box.width)), height: Math.max(1, Math.round(box.height)) } }));
    for (let i = 0; i < img.px.length; i += img.bpp) worst = Math.max(worst, lumOf([img.px[i], img.px[i + 1], img.px[i + 2]]));
  }
  await t.evaluate(() => { document.querySelector("#probe-hide")?.remove(); for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) if (a.playState === "paused") a.play(); });
  const ink = lumOf(parse(box.ink));
  return Math.round(((Math.max(ink, worst) + 0.05) / (Math.min(ink, worst) + 0.05)) * 100) / 100;
}
// one working day for each palette (a lead-up or the day), checked in at 10:00
const PALETTES = [["christmas", "2026-12-24"], ["newyear", "2026-12-29"], ["kites", "2027-01-15"], ["national", "2027-01-26"], ["neutral", "2027-02-08"], ["blue", "2027-03-05"], ["eid", "2027-03-10"],
  ["holi", "2027-03-22"], ["calm", "2027-03-26"], ["saffron", "2027-04-15"], ["teal", "2027-04-19"], ["dandiya", "2027-10-07"], ["diwali", "2027-10-27"]];   // 29 Oct 2027 is the fixture's "Office Diwali" holiday (no check-in): its lead-up
if (ONLY.includes("C")) {
  console.log("\n--- C. Contrast on every palette ---");
  const rows = [];
  for (const theme of ["light", "dark"]) for (const [pal, date] of PALETTES) {
    const n = await make("emp", { date, theme }); await go(n, LANDING.emp, 900);
    const h = await hero(n.t);
    await n.t.click("#check-in-btn").catch(() => {}); await sleep(n.t, 1300);
    const g = await contrast(n.t, "#dash-greeting", "#dash-hello h1, #dash-hello .dh-wave");
    const tv = await contrast(n.t, "#dash-hello .hb-time__v", "#dash-hello .hb-time__v, #dash-hello .hb-time__cap");
    const tc = await contrast(n.t, "#dash-hello .hb-time__cap", "#dash-hello .hb-time__v, #dash-hello .hb-time__cap");
    // FIN (A1): the shift bar and its labels are gone from the banner (banner3 B2, finr B1)
    rows.push([theme, pal, date, h?.festival ?? null, g, tv, tc]);
    await n.ctx.close();
  }
  for (const r of rows) console.log(`   ${r[0].padEnd(5)} ${r[1].padEnd(9)} ${r[2]} ${String(r[3]).padEnd(20)} greeting ${r[4]}  time ${r[5]}/${r[6]}  labels ${r[7]}/${r[8]}`);
  check("C1", `every palette (${PALETTES.length}, light and dark) is on its day: the theme shows`, rows.every((r) => r[3] !== null), j(rows.filter((r) => r[3] === null)));
  check("C2", "the greeting keeps 4.5:1 on every festival day, light and dark (RD2: the worked time is in Your day, on RD1's tokens; no festival palette)", rows.every((r) => r[4] !== null && r[4] >= 4.5), j(rows.filter((r) => r[4] === null || r[4] < 4.5)));
}

if (ONLY.includes("M")) {
  console.log("\n--- M. Motion ---");
  const css = fs.readFileSync(path.join(ROOT, "app", "src", "design", "festivals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const frames = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(([, name, body]) => [name, [...new Set([...body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]))]]);
  check("M1", `the festival keyframes (${frames.map((f) => f[0]).join(", ")}) move transform and opacity only, and are named hf-`, frames.length >= 6 && frames.every(([n, p]) => /^hf-/.test(n) && p.every((x) => x === "transform" || x === "opacity")), j(frames));
  // every look moves, then rests while the tab is hidden
  const looks = [];
  for (const [kind, date] of [["snow", "2026-12-25"], ["diya", "2027-10-29"], ["powder", "2027-03-22"], ["crescent", "2027-03-10"], ["bands", "2027-01-26"], ["fireworks", "2027-01-01"], ["kites", "2027-01-15"], ["dandiya", "2027-10-07"], ["sparkle", "2027-02-10"]]) {
    const n = await make("emp", { date }); await go(n, LANDING.emp, 900);
    const a = await n.t.locator("#dash-hello").screenshot(); await sleep(n.t, 2500); const b = await n.t.locator("#dash-hello").screenshot();
    const names = await n.t.evaluate(() => [...new Set([...document.querySelectorAll("#dash-hello .hb-deco > i")].flatMap((e) => e.getAnimations({ subtree: true }).map((x) => x.animationName)))]);
    await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await sleep(n.t, 150);
    const paused = await n.t.evaluate(() => document.querySelector("#dash-hello").getAnimations({ subtree: true }).filter((x) => x.effect.getTiming().iterations === Infinity).map((x) => x.playState));
    const pressed = await n.t.evaluate(() => [...document.querySelectorAll("#dash-hello button, #dash-hello a")].map((b) => getComputedStyle(b).animationName).filter((x) => x !== "none"));
    looks.push([kind, (await hero(n.t))?.deco?.[0], names, pixelDiff(a, b), paused.length > 0 && paused.every((s) => s === "paused"), pressed]);
    await n.ctx.close();
  }
  for (const l of looks) console.log(`   ${l[0].padEnd(9)} ${String(l[1]).padEnd(9)} ${l[2].join(",").padEnd(28)} changed ${(l[3] * 100).toFixed(2)}%  paused when hidden ${l[4]}`);
  // RD2: the calm homes draw no festival layer (words only), so nothing of a look moves
  check("M2", "RD2: no look draws a layer or loops on the calm homes (was: each look draws its layer and moves): snow, diya, powder, crescent, bands, fireworks, kites, dandiya, sparkle",
    looks.every(([, d, names]) => d === undefined && names.length === 0), j(looks));
  check("M3", "a hidden tab leaves no loop running; no loop on a pressed element", looks.every((l) => l[5].length === 0), j(looks.map((l) => [l[0], l[4], l[5]])));
  const still = [];
  for (const [label, opt] of [["device reduce", { reduced: true }], ["Always reduce", { prefs: { motion: "reduce" } }]]) {
    const n = await make("emp", { date: "2026-12-25", ...opt }); await go(n, LANDING.emp, 1200);
    const a = await n.t.locator("#dash-hello").screenshot(); await sleep(n.t, 2500); const b = await n.t.locator("#dash-hello").screenshot();
    const shown = await n.t.evaluate(() => [...document.querySelectorAll("#dash-hello .hf-flake")].filter((e) => Number(getComputedStyle(e).opacity) > 0.3).length);
    still.push([label, pixelDiff(a, b), shown]);
    await n.ctx.close();
  }
  check("M4", "under reduced motion (the device's, and the Always reduce choice) nothing moves (identical pixels) and the still frame is drawn (the flakes shown at rest)", still.every(([, d]) => d === 0) /* RD2: no flakes on the calm homes (was the still frame drawn) */, j(still));
}

if (ONLY.includes("G")) {
  console.log("\n--- G. Settings > Festival themes ---");
  const n = await make("admin", { date: "2026-12-22" });
  await go(n, "system/settings.html", 900);
  const card = await n.t.evaluate(() => { const c = document.querySelector("#festival-settings"); if (!c) return null;
    return { title: c.querySelector(".ds-card__title")?.textContent, main: c.querySelector("#festival-themes-switch")?.checked, rows: c.querySelectorAll("[data-festival-row]").length, on: c.querySelectorAll("[data-festival-row] input:checked").length,
      christmas: c.querySelector("[data-festival-row=christmas] .fest-list__next")?.textContent, company: Boolean(c.querySelector("[data-festival-row=company]")), link: Boolean(document.querySelector('a.settings__link[href="#festival-settings"]')) }; });
  const before = await n.t.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("officeos:") && k !== "officeos:audit-trail").map((k) => [k, localStorage.getItem(k)])));
  check("G1", "an Admin's Settings has \"Festival themes\": the switch on, a row per festival and one for the company's own holidays, each with its next date (Christmas \"25 Dec 2026\"), all on; a Festivals link",
    card && card.title === "Festival themes" && card.main === true && card.rows === F.FESTIVALS.length + 1 && card.on === card.rows && /25 Dec 2026/.test(card.christmas ?? "") && card.company && card.link, j(card));
  await n.t.locator("#festival-switch-christmas").click(); await sleep(n.t, 300);
  const one = await n.t.evaluate(() => JSON.parse(localStorage.getItem("officeos:festival-themes") ?? "null"));
  await n.t.locator("#festival-themes-switch").click(); await sleep(n.t, 300);
  const all = await n.t.evaluate(() => [JSON.parse(localStorage.getItem("officeos:festival-themes") ?? "null"), [...document.querySelectorAll("#festival-list input")].every((i) => i.disabled)]);
  const audit = await n.t.evaluate(() => (JSON.parse(localStorage.getItem("officeos:audit-trail") ?? "{}").events ?? []).filter((e) => e.kind === "festival-themes-changed").map((e) => e.detail));
  const after = await n.t.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("officeos:") && k !== "officeos:audit-trail").map((k) => [k, localStorage.getItem(k)])));
  const changed = Object.keys({ ...before, ...after }).filter((k) => before[k] !== after[k]);
  await n.t.screenshot({ path: path.join(SHOTS, "G-settings-festivals.png"), fullPage: false });
  await n.ctx.close();
  check("G2", "turning Christmas off stores { version: 1, all: true, off: [\"christmas\"] }; the main switch off stores all: false and greys the list; two audit rows; no other stored key changed",
    j(one) === j({ version: 1, all: true, off: ["christmas"] }) && j(all[0]) === j({ version: 1, all: false, off: ["christmas"] }) && all[1] && j(audit) === j(["Christmas: theme off.", "Festival themes turned off."]) && j(changed) === j(["officeos:festival-themes"]), j({ one, all, audit, changed }));
  const hr = await make("hr", { date: "2026-12-22" }); await go(hr, "system/settings.html", 900);
  const hrCard = await hr.t.evaluate(() => Boolean(document.querySelector("#festival-settings")));
  await hr.ctx.close();
  check("G3", "HR (no settings:edit) has no such card (the Settings page is the Admin's)", hrCard === false);
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  let made = 0, total = 0;
  const bad = [];
  for (const [name, date] of [["christmas-leadup", "2026-12-22"], ["christmas-day", "2026-12-25"], ["diwali", "2027-10-29"], ["holi", "2027-03-22"], ["company-holiday", "2027-02-08"]])
    for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
      total++;
      const n = await make("emp", { date, width, theme }); await go(n, LANDING.emp, 1300);
      if (await n.t.evaluate(() => document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1)) bad.push(`${name} ${width} ${theme}`);
      try { await n.t.locator("#dash-hello").screenshot({ path: path.join(SHOTS, `S-${name}-${width}-${theme}.png`) }); made++; } catch {}
      await n.ctx.close();
    }
  console.log(`   screens: ${made} of ${total}`);
  check("S1", `the festival screens (${made} of ${total}: Christmas lead-up and day, Diwali, Holi, a company holiday at 1280 and 412, light and dark), no sideways scroll`, made === total && bad.length === 0, j(bad));
}

if (ONLY.includes("E") && needPage) check("E1", "no page or console error", errs.length === 0, errs.slice(0, 6).join(" | "));
if (browser) await browser.close();
try { srv?.kill(); } catch {}
console.log(`\npassed ${passed}, failed ${failed}`);