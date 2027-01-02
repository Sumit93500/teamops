// CI1's harness (msedge, headless): the dashboard's one Check in / Check out button, no Mark attendance page, a self-only employee dashboard,
// My to-do on every role, the sidebar that stays mounted, and the shared back link. Read by meaning (ids, words, links, what the stores hold
// after a press), never by pixels.
// usage: node ci1.mjs <app dist> <repo root> <shots dir>   [ONLY=ABCDEFGHXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node ci1.mjs --fixture
// <repo root> <scene> <file>), and put in the browser's storage before the app loads. Clock: Thu 10 Dec 2026 10:00 IST (the shift rules).
//   A  the button: Check in from (the person's places, Client visit), one button in one place, the notice, the location read ONCE on the press
//      (never before, never in the background), the stored place rounded; then Check out with the time so far. RD2-D (behaviour, approved):
//      denied / missing REFUSES the punch now (was: never blocks); the default browser here has a location at the Head office
//   B  the Mark attendance page is gone: the old route opens the dashboard, no sidebar item, none in the menu search, no link to it anywhere
//   C  homes only when approved (HR's switch and a home set); Client visit: a listed client, a typed new one (provisional, flagged), a visit that is today's
//   D  the employee dashboard is self-only (no team card, no Team attendance / Team leave / Team tasks / Approvals pill, no "On site today" team list);
//      a manager and HR do see their team
//   E  My to-do pill on every role: one click opens the list
//   F  the sidebar stays mounted (same element, its scroll kept) across navigation, scrolls to the current item ONLY when it is out of view,
//      and survives rapid clicks
//   G  the back link: on child pages only, naming the real parent, going there; on none of the sidebar pages, whatever the role
//   H  the device limit still holds a check-in back (QF1 kept the device check), in words, nothing written
//   X  the review set: the hero in each state at 412 and 1280, light and dark; shots
//   Z  contrast of the new pieces in both themes; no page or console errors
import path from "node:path";
import fs from "node:fs";
const RD2D_AT = { lat: 28.4524123, lng: 77.0722456, accuracyM: 23 };   // RD2-D (setup): at the Head office (28.4523, 77.0723, 150 m); a punch needs a location now

// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, 0) - 330 * 60000;
  let NOW = at("2026-12-10", 10);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const A = await imp("data/attendance-store.js");
  A.monthFor("EMP-1001", 2026, 12);
  const info = {};
  const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record ?? r; };
  if (scene === "home") {
    const L = await imp("data/locations-store.js");
    must(L.setHomeEligible("EMP-1003", "EMP-1105", true), "eligible");
    must(L.setOwnHome("EMP-1105", "permanent", { address: "12 MG Road, Gurugram", lat: 28.48, lng: 77.08 }), "home");
  }
  if (scene === "devices") {   // Arjun already uses his two devices: a third browser is refused
    const DV = await imp("data/devices-store.js");
    must(DV.useDevice("EMP-1105", "b".repeat(32), "Phone"), "device 1"); must(DV.useDevice("EMP-1105", "c".repeat(32), "Tablet"), "device 2");
  }
  if (scene === "newclient") {   // Arjun started a visit to a client he typed in
    const CI = await imp("data/check-in.js");
    must(CI.checkInFrom("EMP-1105", { kind: "client", clientName: "Acme Gadgets Ltd" }, RD2D_AT /* RD2-D (setup; was null) */, { date: "2026-12-10", minutes: 600 }), "typed client");
  }
  if (scene === "detail") {   // a visit of Arjun's (today, started) and an IT request of his
    const CI = await imp("data/check-in.js");
    const v = CI.checkInFrom("EMP-1105", { kind: "client", clientId: "C-2" }, RD2D_AT /* RD2-D (setup; was null) */, { date: "2026-12-10", minutes: 600 });
    if (!v.ok) throw new Error(`visit: ${v.error}`);
    info.visit = v.record.id;
    const D = await imp("data/it-desk.js");
    info.itRequest = must(D.createRequest("EMP-1105", { type: "password-reset", title: "Locked out of my account", details: "Locked out", priority: "normal" }, NOW), "it request").id;
  }
  if (scene === "missed") {   // Arjun checked in on 9 Dec and never checked out (the seed fills only days before today, so make that day "today" first)
    mem.clear();
    NOW = at("2026-12-09", 10);
    A.monthFor("EMP-1001", 2026, 12);
    const CI = await imp("data/check-in.js");
    must(CI.checkInFrom("EMP-1105", { kind: "place", place: "head" }, RD2D_AT /* RD2-D (setup; was null) */, { date: "2026-12-09", minutes: 600 }, "a".repeat(32)), "check-in 9 Dec");
    NOW = at("2026-12-10", 10);
    A.monthFor("EMP-1001", 2026, 12);
  }
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), info }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const { optionLabels, chosenLabel, pick } = await import(new URL("file:///" + path.join(EDGE, "lib", "listbox.mjs").replace(/\\/g, "/")).href);   // CI2: the pickers are listboxes
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ABCDEFGHXZ";
const PORT = process.env.PORT ?? "9962";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const CLOCK = "2026-12-10T10:00:00+05:30";
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const toast = async (t) => { await sleep(t, 250); return (await t.evaluate(() => [...document.querySelectorAll(".toast .toast__text")].map((e) => e.textContent.trim()))).at(-1) ?? null; };
const txt = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const READING = { latitude: 28.4524123, longitude: 77.0722456, accuracy: 23 };   // RD2-D (setup; was 28.459497, 77.026638: 4.4 km from the Head office, refused now)
const AT_HOME = { latitude: 28.4800123, longitude: 77.0800456, accuracy: 23 };   // RD2-D (setup): at the Home the "home" scene sets

// geo: "granted" (a reading; RD2-D: the default, was "denied"), "denied" (no permission, the browser refuses at once), "none" (no geolocation in the browser)
async function make(who, { scene = "base", width = 1280, height = 900, theme = "light", geo = "granted" } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, ...(geo === "granted" ? { permissions: ["geolocation"], geolocation: READING } : {}) });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(CLOCK));
  await ctx.addInitScript(([th, st, g]) => {
    if (g === "none") Object.defineProperty(Navigator.prototype, "geolocation", { get: () => undefined, configurable: true });
    // every ask for the location, counted: a reading, a watch, a permission query
    window.__geo = 0;
    if (g !== "none" && globalThis.Geolocation) for (const f of ["getCurrentPosition", "watchPosition"]) { const o = Geolocation.prototype[f]; Geolocation.prototype[f] = function (...a) { window.__geo += 1; return o.apply(this, a); }; }
    if (globalThis.Permissions) { const q = Permissions.prototype.query; Permissions.prototype.query = function (d, ...a) { if (d?.name === "geolocation") window.__geo += 1; return q.call(this, d, ...a); }; }
    if (localStorage.getItem("ci1:seeded")) return;
    localStorage.clear();
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));   // POLISH-1: the rail is the default now; these checks read the wide menu
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ci1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
  }, [theme, fx.store, geo]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, scene, theme, info: fx.info };
  await go(n, "auth/login.html");
  if (who) await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
  n.who = who;
}
async function go(n, page, who) {
  if (who) await as(n, who);
  await n.t.evaluate(() => { try { localStorage.setItem("officeos:last-activity", String(Date.now())); } catch { /* not a page yet */ } }).catch(() => {});   // RD1: the clock jumps hours; QA-FIX2's idle sign-out (15 min) would end the session
  await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450);
}
const DASH = "dashboard/employee.html";
const rec = async (t, date = "2026-12-10", id = "EMP-1105") => ((await store(t, "attendance"))?.records ?? []).find((r) => r.userId === id && r.date === date) ?? null;
const panel = async (t) => ({ ...(await t.evaluate(() => {
  const tx = (id) => { const e = document.getElementById(id); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  const btn = document.getElementById("check-in-btn") ?? document.getElementById("check-out-btn");
  return { state: document.getElementById("checkin-panel")?.dataset.state ?? null,
    button: btn ? [btn.id, btn.disabled, btn.innerText.replace(/\s+/g, " ").trim()] : null, notice: tx("checkin-notice"), since: tx("checkin-since"), sofar: tx("checkin-sofar"), done: tx("checkin-done"), last: tx("checkin-last"), missed: tx("checkin-missed"),
    why: tx("checkin-why"), error: tx("checkin-error"), buttons: document.querySelectorAll("#checkin-panel button:not(.sel-button)").length, asked: window.__geo };
})), options: await optionLabels(t, "checkin-from"), chosen: await chosenLabel(t, "checkin-from") });   // CI2: the picker is a listbox (tests/live/edge/lib/listbox.mjs)
const NOTICE = "Your location is read only on a press, to record your check-in.";   // RT4a (NOTICE_WHERE)

// ---------- A ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. The Check in / Check out button ---");
  let n = await make("emp", { geo: "granted" });
  await go(n, DASH);
  await sleep(n.t, 1500);
  let s = await panel(n.t);
  check("A1", "the hero has one Check in button, a Check in from list (Head office, Client visit), the short notice; nothing was asked of the browser yet (not on load, not in the background)",
    s.state === "check-in" && j(s.button) === j(["check-in-btn", false, "Check in"]) && j(s.options) === j(["Head office", "Client visit"]) && s.chosen === "Head office" && s.notice === NOTICE && s.asked === 0 && s.buttons === 2, j(s));   // RT4a: Check in and Check where I am
  check("A2", "one button, one place: no Mark attendance button, and Do next has no Check in pill", !(await n.t.$("#dash-mark")) && (await n.t.$$eval("#dash-next .dh-tile", (a) => a.map((x) => x.innerText))).every((x) => !/check in|mark attendance/i.test(x)));
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  let r = await rec(n.t);
  check("A3", "one press: checked in at 10:00 from Head office, source manual, the place rounded to 3 decimals, the location asked for exactly once, the toast",
    r?.checkIn === "10:00" && r.checkInPlace === "head" && r.checkInSource === "manual" && r.checkInLat === 28.452 && r.checkInLng === 77.072 /* RD2-D (the reading moved) */ && r.checkInAccuracyM === 20 && (await panel(n.t)).asked === 1 && /^Checked in\./.test(await toast(n.t) ?? ""), j([r, (await panel(n.t)).asked]));
  check("A4", "the exact position isn't stored anywhere", !JSON.stringify(await store(n.t, "attendance")).includes("28.4524123") /* RD2-D (the reading moved) */);
  s = await panel(n.t);
  check("A5", "now Check out, with the working time so far and where it started; the list is gone", s.state === "check-out" && j(s.button) === j(["check-out-btn", false, "Check out"]) && /^Checked in at 10:00 AM from Head office/.test(s.since ?? "") && /so far$/.test(s.sofar ?? "") && s.options === null, j(s));
  await n.ctx.clock.setFixedTime(new Date("2026-12-10T17:05:00+05:30"));
  await go(n, DASH);
  s = await panel(n.t);
  check("A6", "at 17:05 it says 7h 05m so far", s.sofar === "7h 05m so far", j(s));
  await n.t.click("#check-out-btn"); await sleep(n.t, 900);
  r = await rec(n.t);
  s = await panel(n.t);
  check("A7", "one press checks out at 17:05 (source manual, the place rounded again, one more ask); CI2: the panel offers Check in again (another session), says the check-out and offers the fix flow for a wrong time",
    r?.checkOut === "17:05" && r.checkOutSource === "manual" && r.checkOutLat === 28.452 /* RD2-D */ && s.state === "check-in" && j(s.button) === j(["check-in-btn", false, "Check in"]) && /^Checked out at 5:05 PM\. Wrong time\? Ask for a fix$/.test(s.last ?? ""), j([r, s.last]));
  check("A8", "the fix link opens Attendance requests", (await n.t.getAttribute("#checkin-fix", "href")) === "/pages/attendance/requests.html");
  await SHOT(n.t, "a-done-1280-light");
  await n.ctx.close();

  n = await make("emp", { geo: "denied" });
  await go(n, DASH);
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  r = await rec(n.t);
  s = await panel(n.t);
  check("A9", "location denied (no permission): the punch is refused, nothing stored; asked once", r === null && s.state === "check-in" && s.asked === 1 /* RD2-D (behaviour, approved; was: goes ahead as location not captured) */, j([r, s]));
  check("A10", "...and it says so, with the link to ask for a regularisation", /Turn on location to check in here/.test(s.error ?? "") && (await n.t.getAttribute("#checkin-regularise", "href")) === "/pages/attendance/requests.html" /* RD2-D (was: the toast said not captured) */, j(s.error));
  await n.ctx.close();

  n = await make("emp", { geo: "none" });
  await go(n, DASH);
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  r = await rec(n.t);
  check("A11", "a browser with no location at all: the punch is refused, nothing stored", r === null && /Turn on location/.test((await panel(n.t)).error ?? "") /* RD2-D (behaviour, approved; was: goes ahead, not captured) */, j(r));
  await n.ctx.close();

  n = await make("emp", { scene: "missed" });
  await go(n, DASH);
  s = await panel(n.t);
  check("A12", "a check-out missing on an earlier day (9 Dec) is said (with the day and the existing correction flow), today's check-in still works", /^You didn't check out on 9 Dec\. Ask for a fix$/.test(s.missed ?? "") && s.state === "check-in" && j(s.button) === j(["check-in-btn", false, "Check in"]), j(s));
  await n.ctx.close();

  // a day with no punch needed: no panel
  n = await make("emp");
  await n.ctx.clock.setFixedTime(new Date("2026-12-13T10:00:00+05:30"));   // Sunday: the weekly off
  await go(n, DASH);
  check("A13", "on a day off there's no button", !(await n.t.$("#checkin-panel")) && !(await n.t.$("#check-in-btn")));
  await n.ctx.close();
}

// ---------- B ----------
if (ONLY.includes("B")) {
  console.log("\n--- B. No Mark attendance page ---");
  for (const who of ["emp", "admin", "hr"]) {
    const n = await make(who);
    await go(n, "attendance/mark-attendance.html");
    const landing = who === "admin" ? "dashboard/admin.html" : who === "hr" ? "dashboard/hr.html" : DASH;
    check(`B1.${who}`, "the old route opens the person's own dashboard", new URL(n.t.url()).pathname === `/pages/${landing}`, n.t.url());
    const side = await n.t.evaluate(() => [...document.querySelectorAll("#sidebar a")].map((a) => a.textContent.trim()));
    check(`B2.${who}`, "no Mark attendance in the sidebar", !side.some((x) => /mark attendance/i.test(x)) && side.some((x) => /My attendance|Team attendance/.test(x)), j(side.slice(0, 40)));
    await n.t.fill("#menu-search", "mark"); await sleep(n.t, 250);
    check(`B3.${who}`, "none in the menu search", !(await n.t.evaluate(() => /mark attendance/i.test(document.getElementById("menu-search-results")?.innerText ?? ""))));
    const links = await n.t.evaluate(() => [...document.querySelectorAll('a[href*="mark-attendance"]')].length);
    check(`B4.${who}`, "no link anywhere on the dashboard to it", links === 0, links);
    await n.ctx.close();
  }
  const n = await make("emp");
  await go(n, "attendance/my-attendance.html");
  check("B5", "My attendance has no Mark attendance button", !(await n.t.evaluate(() => /Mark attendance/.test(document.body.innerText))));
  await go(n, "help/help.html");
  check("B6", "Help says where to check in (the dashboard), not the removed page", await n.t.evaluate(() => /Check in button on your dashboard/.test(document.body.textContent) && !/Open Mark attendance/.test(document.body.textContent)));
  await n.ctx.close();
}

// ---------- C ----------
if (ONLY.includes("C")) {
  console.log("\n--- C. Homes and client visits ---");
  let n = await make("emp", { scene: "home" });
  await go(n, DASH);
  let s = await panel(n.t);
  check("C1", "HR approved working from home and a permanent home is set: Home is offered (CI2: one Home a person)", j(s.options) === j(["Head office", "Home", "Client visit"]), j(s.options));
  await pick(n.t, "checkin-from", "Home");
  await n.ctx.setGeolocation(AT_HOME);   // RD2-D (setup): at Home (a punch outside it is refused now)
  await n.t.click("#check-in-btn"); await sleep(n.t, 800);
  let r = await rec(n.t);
  check("C2", "checking in from it: work from home, the home named", r?.mode === "wfh" && r.checkInPlace === "home" && r.sessions?.[0]?.placeType === "home", j(r));
  await n.ctx.close();

  n = await make("emp");
  await go(n, DASH);
  await pick(n.t, "checkin-from", "Client visit");
  s = await panel(n.t);
  const clientOpts = [await chosenLabel(n.t, "checkin-client"), ...(await optionLabels(n.t, "checkin-client"))];   // CI2: the placeholder, then the options
  check("C3", "Client visit: a client list (the existing clients) with Another client, Check in is off until one is chosen", j(clientOpts) === j(["Choose a client", "Northwind Traders", "Globex Logistics", "Initech Systems", "Umbrella Foods", "Stark Textiles", "Another client…"]) && s.button[1] === true, j([clientOpts, s.button]));
  await pick(n.t, "checkin-client", "Another client…");
  check("C4", "Another client: a name field; still off while empty", (await n.t.isVisible("#checkin-client-name")) && (await panel(n.t)).button[1] === true);
  await n.t.fill("#checkin-client-name", "Acme Gadgets Ltd");
  check("C5", "...and on once a name is typed", (await panel(n.t)).button[1] === false);
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  const visits = (await store(n.t, "visits"))?.visits ?? [], clients = (await store(n.t, "clients"))?.clients ?? [];
  s = await panel(n.t);
  check("C6", "checked in to a visit for the typed client; saved as a provisional client flagged for review; today's check-out is the visit's (with the site)",
    visits[0]?.siteName === "Acme Gadgets Ltd" && visits[0].kind === "client" && visits[0].days["2026-12-10"].in.time === "10:00" && clients[0]?.name === "Acme Gadgets Ltd" && clients[0].status === "review" && s.state === "check-out" && /at Acme Gadgets Ltd/.test(s.since ?? ""), j([visits[0]?.siteName, clients[0], s.since]));
  check("C7", "the toast says the new client is flagged for review", /flagged for your manager or HR to review/.test(await toast(n.t) ?? ""));
  check("C8", "no office record was made for the visit day", (await rec(n.t)) === null);
  await n.ctx.clock.setFixedTime(new Date("2026-12-10T13:00:00+05:30")); await go(n, DASH);   // CI2: a press within a minute of the last one is ignored
  await n.t.click("#check-out-btn"); await sleep(n.t, 900);
  check("C9", "Check out ends the visit; CI2: Check in is offered again (another session)", ((await store(n.t, "visits"))?.visits ?? [])[0]?.status === "completed" && (await panel(n.t)).state === "check-in");
  await n.ctx.close();

  n = await make("emp", { geo: "granted" });
  await go(n, DASH);
  await pick(n.t, "checkin-from", "Client visit");
  await pick(n.t, "checkin-client", "Northwind Traders");
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  const p = ((await store(n.t, "visits"))?.visits ?? [])[0]?.days["2026-12-10"]?.in;
  check("C10", "a client from the list with a location: the visit punch is located, nothing provisional added", p?.source === "gps" && p.needsOk === false && !((await store(n.t, "clients"))?.clients ?? []).length, j(p));
  await n.ctx.close();
  // the manager's / HR's side: the typed client waits for review on Team visits
  n = await make("hr", { scene: "newclient" });
  await go(n, "visits/team-visits.html");
  check("C11", "HR sees the typed client under New clients to review, with who added it", (await txt(n.t, "#clients-review")) !== null && /Acme Gadgets Ltd/.test(await txt(n.t, "#clients-review") ?? "") && /Added by Arjun Kapoor/.test(await txt(n.t, "#clients-review") ?? ""));
  await n.t.click("[data-confirm-client]"); await sleep(n.t, 500);
  check("C12", "Confirm makes it a client on the list: the card goes, the client is no longer provisional", !(await n.t.$("#clients-review")) && ((await store(n.t, "clients"))?.clients ?? [])[0]?.status === "confirmed");
  await n.ctx.close();
  n = await make("emp", { scene: "newclient" });
  await go(n, "visits/team-visits.html");
  check("C13", "someone who isn't the adder's manager, HR or the Admin sees no review card", !(await n.t.$("#clients-review")));
  await n.ctx.close();
}

// ---------- D ----------
if (ONLY.includes("D")) {
  console.log("\n--- D. The employee dashboard is self-only ---");
  const TEAM = ["team-attendance", "team-leave", "team-tasks"];
  let n = await make("emp");
  await go(n, DASH);
  const d = await n.t.evaluate(() => ({ team: Boolean(document.getElementById("dash-team")), tiles: [...document.querySelectorAll("[data-tile]")].map((e) => e.dataset.tile), text: document.querySelector(".dh")?.innerText ?? "", hrefs: [...document.querySelectorAll(".dh a")].map((a) => a.getAttribute("href")) }));
  check("D1", "an employee with nobody reporting: no My team today card", d.team === false, j(d.tiles));
  check("D2", "...no Team attendance, Team leave, Team tasks or Approvals pill, and no link to those pages or Team visits", !d.tiles.some((t) => ["teamAttendance", "teamLeave", "teamTasks", "approvals", "leaveApprovals"].includes(t)) && !d.hrefs.some((h) => /team-attendance|team-leave|tasks\/team|approvals-inbox|leave-approvals|team-visits/.test(h ?? "")), j([d.tiles, d.hrefs.filter((h) => /team|approv/.test(h ?? ""))]));
  check("D3", "...and no 'On site today' list of others", !/On site today/.test(d.text));
  await n.ctx.close();
  n = await make("mgr");
  await go(n, DASH);
  const m = await n.t.evaluate(() => ({ team: Boolean(document.getElementById("dash-team")), tiles: [...document.querySelectorAll("[data-tile]")].map((e) => e.dataset.tile) }));
  check("D4", "a manager (people report to them) sees the team card and the Team leave and Team tasks pills (Team attendance is the team card's own link)", m.team && ["teamLeave", "teamTasks"].every((t) => m.tiles.includes(t)), j(m));
  await n.ctx.close();
  n = await make("hr");
  await go(n, "dashboard/hr.html");
  const h = await n.t.evaluate(() => ({ tiles: [...document.querySelectorAll("[data-tile]")].map((e) => e.dataset.tile) }));
  check("D5", "an approver role (HR) sees Leave approvals, Employees and Team attendance", ["leaveApprovals", "users", "teamAttendance"].every((t) => h.tiles.includes(t)), j(h));
  await n.ctx.close();
}

// ---------- E ----------
if (ONLY.includes("E")) {
  console.log("\n--- E. My to-do on every role ---");
  for (const [who, page] of [["admin", "dashboard/admin.html"], ["hr", "dashboard/hr.html"], ["fin", "dashboard/finance.html"], ["emp", DASH], ["mgr", DASH]]) {
    const n = await make(who);
    await go(n, page);
    const todoSel = who === "admin" ? '#sidebar a.nav__item[href="/pages/tasks/my-todo.html"]' : '[data-tile="todo"]';   // RD1: the Admin home has no Do next; its My to-do is the sidebar's
    const count = await n.t.locator(todoSel).count();
    if (count) { await n.t.click(todoSel); await sleep(n.t, 700); }
    check(`E1.${who}`, "one My to-do pill; one click opens the to-do list", count === 1 && new URL(n.t.url()).pathname === "/pages/tasks/my-todo.html", n.t.url());
    await n.ctx.close();
  }
}

// ---------- F ----------
if (ONLY.includes("F")) {
  console.log("\n--- F. The sidebar stays mounted ---");
  const n = await make("admin", { width: 1280, height: 520 });
  await go(n, "dashboard/admin.html");
  const info = () => n.t.evaluate(() => { const s = document.getElementById("sidebar"); const a = s.querySelector(".nav__item.is-active"); const r = a?.getBoundingClientRect(), b = s.getBoundingClientRect();
    return { mark: s.__ci1 ?? null, top: s.scrollTop, max: s.scrollHeight - s.clientHeight, active: a?.textContent.trim() ?? null, inView: a ? r.top >= b.top - 1 && r.bottom <= b.bottom + 1 : null, path: location.pathname, current: document.querySelector('#sidebar [aria-current="page"]')?.getAttribute("href") ?? null }; });
  const first = await info();
  check("F0", "the sidebar scrolls here (the window is short)", first.max > 150, j(first));
  // NAV-FIX 1: a group low in the list is opened first: its pages are the links in view (the one-page Masters group, always a link, is gone)
  await n.t.evaluate(() => document.querySelector('#sidebar__nav [data-group="Time"] .nav__fold').click()); await sleep(n.t, 300);
  await n.t.evaluate(() => { document.getElementById("sidebar").__ci1 = "same"; document.getElementById("sidebar").scrollTop = 160; });
  await sleep(n.t, 150);
  // a visible item, lower in the list but in view: click it
  const target = await n.t.evaluate(() => { const s = document.getElementById("sidebar"), b = s.getBoundingClientRect(); const a = [...s.querySelectorAll("a.nav__item")].filter((x) => { const r = x.getBoundingClientRect(); return r.top > b.top + 120 && r.bottom < b.bottom - 20 && !x.classList.contains("is-active"); })[0]; a.setAttribute("data-ci1-target", "1"); return a.textContent.trim(); });
  await n.t.click("[data-ci1-target]"); await sleep(n.t, 700);
  let s = await info();
  check("F1", "a click on an item in view: the same sidebar element (it was not drawn again) and its scroll position unchanged", s.mark === "same" && s.top === 160 && s.inView === true && s.active === target, j([s, target]));
  // an item far below the fold: a dashboard tile to a page whose sidebar item is out of view
  await go(n, "dashboard/admin.html");
  await n.t.evaluate(() => { document.getElementById("sidebar").__ci1 = "same"; document.getElementById("sidebar").scrollTop = 0; });
  const below = await n.t.evaluate(() => { const s = document.getElementById("sidebar"), b = s.getBoundingClientRect(); const items = [...s.querySelectorAll("a.nav__item")].filter((x) => x.getClientRects().length); return items.filter((x) => x.getBoundingClientRect().top > b.bottom + 20).length; });
  check("F2", "there are items below the fold to reach", below > 0, below);
  await n.t.fill("#menu-search", "Settings"); await sleep(n.t, 200); await n.t.keyboard.press("Enter"); await sleep(n.t, 200);
  s = await info();
  check("F3", "going to a page whose item is out of view: the sidebar (same element) jumps so the current item is in view within 200 ms (no slow animation)", s.mark === "same" && s.top > 0 && s.inView === true && /Settings/.test(s.active ?? ""), j(s));
  // rapid clicks
  await n.t.evaluate(() => { const s = document.getElementById("sidebar"); s.scrollTop = 0; });
  const labels = await n.t.evaluate(() => { const links = [...document.querySelectorAll("#sidebar a.nav__item")].filter((x) => x.getClientRects().length).slice(0, 7); links.forEach((a) => a.click()); return links.map((a) => a.textContent.trim()); });
  await sleep(n.t, 250);
  s = await info();
  check("F4", "seven rapid clicks: the last one wins, the page and the active item agree, the same sidebar element, the active item in view", s.mark === "same" && s.active === labels.at(-1) && s.inView === true && (await n.t.evaluate((p) => document.querySelector("#sidebar .is-active")?.getAttribute("href") === p, s.path)), j([s, labels.at(-1)]));
  check("F5", "the sidebar draws once per page: exactly one #sidebar and one top bar", (await n.t.locator("#sidebar").count()) === 1 && (await n.t.locator("header.topbar").count()) === 1);
  await n.ctx.close();
}

// ---------- G ----------
if (ONLY.includes("G")) {
  console.log("\n--- G. The back link ---");
  const D = fixture("detail").info;
  const CHILD = [
    ["emp", "leave/apply-leave.html", "My leave", "/pages/leave/my-leave.html"],
    ["admin", "users/user-form.html", "Users", "/pages/users/users-list.html"],
    ["admin", "users/user-profile.html?id=EMP-1105", "Users", "/pages/users/users-list.html"],
    ["admin", "access/role-editor.html?role=emp", "Roles & permissions", "/pages/access/roles-list.html"],
    ["emp", "account/change-password.html", "My profile", "/pages/account/my-profile.html"],
    // MG1 (behaviour; My locations is in the sidebar now, under Time & Attendance, with no back link: CI2 ruling 5; it joins the pages with none below)
    ["emp", `visits/visit.html?id=${D.visit}`, "My visits", "/pages/visits/my-visits.html"],
    ["admin", `visits/visit.html?id=${D.visit}`, "Team visits", "/pages/visits/team-visits.html"],
    ["emp", `it/request.html?id=${D.itRequest}`, "My IT requests", "/pages/it/mine.html"],
    ["admin", `it/request.html?id=${D.itRequest}`, "IT requests", "/pages/it/requests.html"],
  ];
  for (const [who, page, label, href] of CHILD) {
    const n = await make(who, { scene: "detail" });
    await go(n, page);
    const b = await n.t.evaluate(() => { const a = [...document.querySelectorAll("[data-back-link]")]; return { n: a.length, text: a[0]?.textContent.trim() ?? null, href: a[0]?.getAttribute("href") ?? null }; });
    check(`G1.${who}`, `${page.split("?")[0]} (${who}): one link, "Back to ${label}", going to its parent`, b.n === 1 && b.text === `Back to ${label}` && b.href === href, j(b));
    await n.ctx.close();
  }
  { const n = await make("emp", { scene: "detail" });
    await go(n, `visits/visit.html?id=${D.visit}`);
    await n.t.click("[data-back-link]"); await sleep(n.t, 600);
    check("G2", "the link goes to the parent page", new URL(n.t.url()).pathname === "/pages/visits/my-visits.html", n.t.url());
    await n.ctx.close(); }
  // a page reached other ways (search, a topbar menu, several parents) is not a child page either: none
  { const n = await make("admin");
    const other = ["leave/holidays.html", "leave/leave-policy.html", "payroll/rates-rules.html", "account/appearance.html", "account/my-profile.html", "account/my-locations.html" /* MG1 */, "attendance/regularization.html", "company/about.html", "company/offices.html", "system/settings.html"];
    const got = [];
    for (const p of other) { await go(n, p); if (await n.t.$("[data-back-link]")) got.push(p); }
    // RT2 (behaviour; was none on all ten): the history-aware Back is on every page with a parent in the map (backLinks): Holidays,
    // Leave policy, Rates & rules and Regularization; the account, company and settings pages still have none
    const RT2_BACK = ["leave/holidays.html", "leave/leave-policy.html", "payroll/rates-rules.html", "attendance/regularization.html"];
    check("G4", `of the ${other.length} pages that are neither in the sidebar nor a child page, only the four with a parent show one (RT2)`, j(got) === j(RT2_BACK), j(got));
    await n.ctx.close(); }
  // never on a page opened from the sidebar, for any role
  const bad = [];
  for (const who of ["admin", "hr", "fin", "emp", "mgr"]) {
    const n = await make(who);
    await go(n, who === "admin" ? "dashboard/admin.html" : who === "hr" ? "dashboard/hr.html" : who === "fin" ? "dashboard/finance.html" : DASH);
    const hrefs = await n.t.evaluate(() => [...new Set([...document.querySelectorAll("#sidebar a.nav__item")].map((a) => a.getAttribute("href")))]);
    for (const h of hrefs) {
      await n.t.goto(N + h); await n.t.waitForLoadState("load"); await sleep(n.t, 250);
      if (await n.t.$("[data-back-link]")) bad.push(`${who}: ${h}`);
    }
    check(`G3.${who}`, `none of the ${hrefs.length} sidebar pages shows a back link`, !bad.some((x) => x.startsWith(`${who}:`)), j(bad.filter((x) => x.startsWith(`${who}:`))));
    await n.ctx.close();
  }
}

// ---------- H ----------
if (ONLY.includes("H")) {
  console.log("\n--- H. The device limit ---");
  const n = await make("emp", { scene: "devices" });
  await go(n, DASH);
  await n.t.click("#check-in-btn"); await sleep(n.t, 800);
  const s = await panel(n.t);
  check("H1", "a third device: the check-in is refused in words (the limit, ask an Admin), the button is still there, nothing is written", /device/i.test(s.error ?? "") && /Admin/.test(s.error ?? "") && s.state === "check-in" && (await rec(n.t)) === null, j(s.error));
  await n.ctx.close();
}

// ---------- X ----------
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  let k = 0;
  for (const [width, theme] of [[1280, "light"], [1280, "dark"], [412, "light"], [412, "dark"]]) {
    for (const [name, scene, who, prep] of [["checkin", "base", "emp", null], ["checkout", "base", "emp", "in"], ["client", "base", "emp", "client"], ["home", "home", "emp", null], ["missed", "missed", "emp", null], ["hr", "base", "hr", null]]) {
      const n = await make(who, { scene, width, theme });
      await go(n, who === "hr" ? "dashboard/hr.html" : DASH);
      if (prep === "in") { await n.t.click("#check-in-btn"); await sleep(n.t, 700); }
      if (prep === "client") { await pick(n.t, "checkin-from", "Client visit"); await pick(n.t, "checkin-client", "Another client…"); await n.t.fill("#checkin-client-name", "Acme Gadgets Ltd"); }
      await sleep(n.t, 400);
      await SHOT(n.t, `x-${name}-${width}-${theme}`);
      const sx = await n.t.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
      check(`X${++k}`, `${name} at ${width} ${theme}: no sideways scroll; the panel inside the window`, sx, `${name}-${width}-${theme}`);
      await n.ctx.close();
    }
  }
  // the child pages with their back link, and the sidebar scrolled (1280 light; the child pages also at 412)
  { const D = fixture("detail").info;
    for (const [name, who, page] of [["apply-leave", "emp", "leave/apply-leave.html"], ["user-form", "admin", "users/user-form.html"], ["user-profile", "admin", "users/user-profile.html?id=EMP-1105"], ["role-editor", "admin", "access/role-editor.html?role=emp"],
      ["change-password", "emp", "account/change-password.html"], /* MG1: my-locations has no back link now */ ["visit", "emp", `visits/visit.html?id=${D.visit}`], ["it-request", "emp", `it/request.html?id=${D.itRequest}`]]) {
      for (const width of [1280, 412]) {
        const n = await make(who, { scene: "detail", width });
        await go(n, page);
        await SHOT(n.t, `x-child-${name}-${width}-light`);
        check(`X${++k}`, `${name} at ${width}: the back link is drawn above the title, no sideways scroll`, await n.t.evaluate(() => Boolean(document.querySelector("[data-back-link]")) && document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1));
        await n.ctx.close();
      }
    }
    const n = await make("admin", { width: 1280, height: 620 });
    await go(n, "dashboard/admin.html");
    await n.t.evaluate(() => { document.getElementById("sidebar").scrollTop = 200; });
    await sleep(n.t, 200);
    await n.t.screenshot({ path: path.join(SHOTS, "x-sidebar-scrolled-1280-light.png") });
    check(`X${++k}`, "the sidebar scrolled (Admin, a short window)", true);
    await n.ctx.close(); }
}

// ---------- Z ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. Contrast and errors ---");
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const theme of ["light", "dark"]) {
    for (const width of [1280, 412]) {
      const n = await make("emp", { scene: "missed", theme, width });
      await go(n, DASH);
      const worst = await n.t.evaluate(() => {
        // any colour the browser writes (rgb, oklch, color-mix) is turned into rgba by painting one pixel
        const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
        const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
        const bgOf = (e) => { for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.backgroundImage !== "none") return null; const c = rgba(cs.backgroundColor); if (c[3] > 240) return c.slice(0, 3); } return [255, 255, 255]; };
        return [...document.querySelectorAll("#checkin-panel label, #checkin-panel p, #checkin-panel button, #checkin-panel select, #checkin-panel a")].filter((e) => e.getClientRects().length && e.innerText?.trim()).map((e) => ({ id: e.id || e.tagName, fg: rgba(getComputedStyle(e).color).slice(0, 3), bg: bgOf(e), size: parseFloat(getComputedStyle(e).fontSize) })).filter((w) => w.bg);
      });
      const low = worst.filter((w) => ratio(w.fg, w.bg) < (w.size >= 18 ? 3 : 4.5));
      check(`Z1.${theme}.${width}`, `the panel's text (on a plain background) reads at 4.5:1 in ${theme} at ${width}`, worst.length > 0 && low.length === 0, j(low.map((w) => [w.id, ratio(w.fg, w.bg).toFixed(2)])));
      await n.ctx.close();
    }
  }
  check("Z2", "no page or console errors in any scene", errs.length === 0, errs.slice(0, 4).join(" | "));
}

await browser.close();
stop();
console.log(`\nci1 harness: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);