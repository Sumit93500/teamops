// CI2's harness (bundled Chromium, headless): a day of several sessions, saved check-in places and the new picker. Read by meaning (ids, roles,
// words, what the stores hold after a press), never by pixels.
// usage: node ci2.mjs <app dist> <repo root> <shots dir>   [ONLY=ABCDEFGXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node ci2.mjs --fixture
// <repo root> <scene> <file>), and put in the browser's storage before the app loads. Clock: Thu 10 Dec 2026 (the shift rules), IST.
//   A  the hero: an office, client visit, office day; the Today timeline (times, places, lengths, the open one live), the day's total, the shift
//      card inside the panel (late judged on the FIRST check-in), Check out then Check in again, a second press within a minute ignored; My
//      attendance and Team attendance show first in, last out, the total and the sessions
//   B  the picker (ui/Select.jsx): ARIA, keyboard (arrows, Enter, Esc, type-ahead), icons, hints, the tick; the extra office HR added; a bottom
//      sheet at 412
//   C  Home's first capture: 50 m or better, saved at 5 decimals, flagged for HR's check; HR confirms it on Team attendance
//   D  outside the radius: allowed, flagged "Outside the place by N m"
//   E  a location change end to end: the request page (back link, plain words), one open request per place, the manager approves in the inbox,
//      IT pins the new point on the IT request, HR's review card has it; the audit trail
//   F  a temporary place: asked, approved, offered only inside its dates
//   G  HR's check-in settings (Offices page) and the user form's extra offices
//   X  the review set: the hero and the new pages at 1280 and 412, light and dark; no sideways scroll
//   Z  contrast of the new pieces in both themes; no page or console errors
import path from "node:path";
import fs from "node:fs";
const RD2D_AT = { lat: 28.4524123, lng: 77.0722456, accuracyM: 23 };   // RD2-D (setup): at the Head office; a punch needs a location now

// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at("2026-12-10", 8);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const A = await imp("data/attendance-store.js");
  A.monthFor("EMP-1001", 2026, 12);
  const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record ?? r; };
  const clock = (h, m) => { NOW = at("2026-12-10", h, m); return { date: "2026-12-10", minutes: h * 60 + m }; };
  const info = {};
  // an IT person (nobody holds the IT role in the seed): Isha, IT department
  const users = JSON.parse(mem.get("officeos:users") ?? "null");
  if (users && !users.records.some((u) => u.id === "EMP-1106")) {
    users.records.push({ ...users.records.find((u) => u.id === "EMP-1105"), id: "EMP-1106", name: "Isha Kulkarni", email: "isha.kulkarni@northwind.com", department: "IT", designation: "IT Engineer", role: "it", status: "active", bankAccount: null, bankAccountLast4: null, pan: null });
    users.nextIdNum = Math.max(users.nextIdNum ?? 0, 1107);
    mem.set("officeos:users", JSON.stringify(users));
  }
  const CI = await imp("data/check-in.js");
  const SP = await imp("data/saved-places.js");
  const L = await imp("data/locations-store.js");
  if (scene === "day" || scene === "dayout") {   // Arjun: Head office 09:20-12:00, a client visit 13:00-15:00, Head office again from 15:30
    // RD2-D (setup): each punch with a location at the Head office (was null)
    must(CI.checkInFrom("EMP-1105", { kind: "place", place: "head" }, RD2D_AT, clock(9, 20), "a".repeat(32)), "in 1");
    must(CI.checkOutNow("EMP-1105", RD2D_AT, clock(12, 0), "a".repeat(32)), "out 1");
    must(CI.checkInFrom("EMP-1105", { kind: "client", clientId: "C-1" }, RD2D_AT, clock(13, 0)), "visit in");
    must(CI.checkOutNow("EMP-1105", RD2D_AT, clock(15, 0)), "visit out");
    must(CI.checkInFrom("EMP-1105", { kind: "place", place: "head" }, RD2D_AT, clock(15, 30), "a".repeat(32)), "in 3");
    if (scene === "dayout") must(CI.checkOutNow("EMP-1105", RD2D_AT, clock(17, 0), "a".repeat(32)), "out 3");
  }
  if (["home", "homesaved", "far", "change"].includes(scene)) must(L.setHomeEligible("EMP-1003", "EMP-1105", true), "eligible");
  if (["homesaved", "far", "change"].includes(scene)) {
    const r = SP.saveCapture("EMP-1105", "home", { lat: 28.4800123, lng: 77.0800456, accuracyM: 18 }, "2026-12-01");
    if (!r.ok) throw new Error(r.error);
    if (scene !== "homesaved") must(SP.decideReview("EMP-1003", r.place.id, "confirm"), "confirm");
    info.home = r.place.id;
  }
  if (scene === "branch") {
    const O = await imp("data/offices-store.js");
    const pune = must(O.createOffice("EMP-1001", { name: "Pune branch", type: "branch", address: "Hinjewadi Phase 1, Pune 411057", state: "Maharashtra", lat: 18.5913, lng: 73.7389, radiusM: 200 }), "office");
    must(O.createOffice("EMP-1001", { name: "Mumbai branch", type: "branch", address: "Andheri East, Mumbai 400069", state: "Maharashtra", lat: 19.1136, lng: 72.8697, radiusM: 200 }), "office 2");
    const PS = await imp("data/place-settings.js");
    const x = PS.setExtraOffices("EMP-1003", "EMP-1105", [pune.id]);
    if (!x.ok) throw new Error(x.error);
    info.pune = pune.id;
  }
  if (scene === "offices") {   // two branches, nobody's extra yet (G)
    const O = await imp("data/offices-store.js");
    info.pune = must(O.createOffice("EMP-1001", { name: "Pune branch", type: "branch", address: "Hinjewadi Phase 1, Pune 411057", state: "Maharashtra", lat: 18.5913, lng: 73.7389, radiusM: 200 }), "office").id;
  }
  NOW = at("2026-12-10", 8);
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), info }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const { optionLabels, optionHints, chosenLabel, pick } = await import(new URL("file:///" + path.join(EDGE, "lib", "listbox.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ABCDEFGXZ";
const PORT = process.env.PORT ?? "9969";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"], it: ["Isha Kulkarni", "EMP-1106"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const toast = async (t) => { await sleep(t, 250); return (await t.evaluate(() => [...document.querySelectorAll(".toast .toast__text")].map((e) => e.textContent.trim()))).at(-1) ?? null; };
const txt = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const READING = { latitude: 28.459497, longitude: 77.026638 };
const at = (h, m = 0, day = "2026-12-10") => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);

// geo: "granted" (a reading at READING, accuracy given), "office" (RD2-D: the default, at the Head office; was "denied"), "denied"
const AT_OFFICE = { latitude: 28.4524123, longitude: 77.0722456 };   // RD2-D (setup)
async function make(who, { scene = "base", width = 1280, height = 900, theme = "light", geo = "office", accuracy = 23, clock = at(10) } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, ...(geo === "granted" || geo === "office" ? { permissions: ["geolocation"], geolocation: { ...(geo === "office" ? AT_OFFICE : READING), accuracy } } : {}) });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(clock);
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("ci2:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ci2:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
  }, [theme, fx.store]);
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
  await n.t.evaluate(() => { try { localStorage.setItem("officeos:last-activity", String(Date.now())); } catch { /* not a page yet */ } }).catch(() => {});   // RD2 (RD1's setup line): the clock jumps hours; QA-FIX2's idle sign-out would end the session
  await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450);
}
const DASH = "dashboard/employee.html";
const rec = async (t, date = "2026-12-10", id = "EMP-1105") => ((await store(t, "attendance"))?.records ?? []).find((r) => r.userId === id && r.date === date) ?? null;
const timeline = (t) => t.evaluate(() => [...document.querySelectorAll("#checkin-today .ci-session")].map((li) => ({
  place: li.querySelector(".ci-session__place")?.textContent.trim(), time: li.querySelector(".ci-session__time")?.textContent.trim(), dur: li.querySelector(".ci-session__dur")?.textContent.trim(),
  open: li.classList.contains("is-open"), live: Boolean(li.querySelector(".m-live-dot")), dom: li.dataset.dom, flags: [...li.querySelectorAll(".ci-session__flags .dom-chip")].map((c) => c.textContent.trim()) })));
const confirmYes = async (t) => { await sleep(t, 300); const b = t.locator("[role=dialog] button.btn--primary, [role=alertdialog] button.btn--primary").last(); if (await b.count()) await b.click(); await sleep(t, 500); };

// ---------- A ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. The hero: a day of sessions ---");
  let n = await make("emp", { scene: "day", clock: at(16) });
  await go(n, DASH);
  let tl = await timeline(n.t);
  check("A1", "the panel offers Check out for the open session: 'Checked in at 3:30 PM from Head office'", /^Checked in at 3:30 PM from Head office/.test(await txt(n.t, "#checkin-since") ?? "") && Boolean(await n.t.$("#check-out-btn")), await txt(n.t, "#checkin-since"));
  check("A2", "Today: three sessions in order (Head office, the client, Head office), with times and lengths; gaps are not sessions",
    j(tl.map((s) => s.place)) === j(["Head office", "Northwind Traders", "Head office"]) && j(tl.map((s) => s.dur)) === j(["2h 40m", "2h 00m", "30 min"]) && tl[0].time === "9:20 AM to 12:00 PM" && tl[2].time === "3:30 PM, still in", j(tl));
  check("A3", "the open session is the only live one (pulsing dot); each session carries its place's area colour (office, client)", tl.map((s) => s.live).join() === "false,false,true" && tl[2].open && tl[0].dom === "attendance" && tl[1].dom === "tasks", j(tl));
  check("A4", "the day's total is the sum of the sessions (2h 40m + 2h + 30 min), the gaps not counted: 5h 10m worked", (await txt(n.t, "#checkin-total")) === "5h 10m worked", await txt(n.t, "#checkin-total"));
  check("A5", "the shift card is inside the panel (the hero's own shift line steps aside: one on the page), and there's no late note: late is judged on the first check-in (09:20), not the last (15:30)",
    (await n.t.locator("#checkin-panel #checkin-shift #dash-shift").count()) === 1 && (await n.t.locator("#dash-shift").count()) === 1 && !(await n.t.$("#checkin-late")), await txt(n.t, "#checkin-shift"));
  check("A6", "the action is in one place: one Check out button on the page", (await n.t.locator("#check-in-btn, #check-out-btn").count()) === 1);
  await n.ctx.clock.setFixedTime(at(17)); await go(n, DASH);
  await n.t.click("#check-out-btn"); await sleep(n.t, 900);
  let r = await rec(n.t);
  tl = await timeline(n.t);
  check("A7", "Check out at 17:00 closes the open session; the panel offers Check in again and says the last check-out, with the fix link",
    Boolean(await n.t.$("#check-in-btn")) && /^Checked out at 5:00 PM\. Wrong time\? Ask for a fix$/.test(await txt(n.t, "#checkin-last") ?? "") && tl.every((s) => !s.open) && (await txt(n.t, "#checkin-total")) === "6h 10m worked", j([await txt(n.t, "#checkin-last"), tl]));
  check("A8", "the stored day: first in 09:20 and last out 17:00 at the top; three sessions (head, client, head), each with in, out, place type and source",
    r?.checkIn === "09:20" && r.checkOut === "17:00" && j(r.sessions?.map((s) => [s.in, s.out, s.placeType])) === j([["09:20", "12:00", "head"], ["13:00", "15:00", "client"], ["15:30", "17:00", "head"]]) && r.sessions.every((s) => "checkInSource" in s && "flags" in s), j(r?.sessions));
  await n.t.click("#check-in-btn"); await sleep(n.t, 700);
  check("A9", "a second press within a minute is ignored, in plain words, and nothing is written", /less than a minute ago/.test(await txt(n.t, "#checkin-error") ?? "") && (await rec(n.t)).sessions.length === 3, await txt(n.t, "#checkin-error"));
  await n.ctx.clock.setFixedTime(at(17, 5)); await go(n, DASH);
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  r = await rec(n.t);
  check("A10", "five minutes later Check in works again: a fourth session, open; the top check-out is empty while it is open", r?.sessions?.length === 4 && r.sessions[3].in === "17:05" && r.sessions[3].out === null && r.checkOut === null && Boolean(await n.t.$("#check-out-btn")), j(r?.sessions?.at(-1)));
  await n.ctx.close();

  n = await make("emp", { scene: "dayout", clock: at(18) });
  await go(n, "attendance/my-attendance.html");
  const row = await n.t.evaluate(() => { const tr = [...document.querySelectorAll("table tbody tr")].find((x) => /10 Dec/.test(x.cells[0]?.textContent ?? "")); if (!tr) return null; const d = tr.querySelector("details.att-sessions"); return { cells: [...tr.cells].map((c) => c.innerText.replace(/\s+/g, " ").trim()), sum: d?.querySelector("summary")?.textContent.trim(), items: d ? [...d.querySelectorAll("li")].map((li) => li.textContent.replace(/\s+/g, " ").trim()) : null }; });
  check("A11", "My attendance: first in 09:20, last out 17:00, the total 6h 10m and '3 sessions' that opens the list", row && row.cells[1].startsWith("09:20") && row.cells[2] === "17:00" && row.cells[3].startsWith("6h 10m") /* FIN C11: In, Out, Worked */ && row.sum === "3 sessions" && row.items.length === 3 && row.items[1].includes("Northwind Traders"), j(row));
  await n.t.click("details.att-sessions summary"); await sleep(n.t, 200);
  check("A12", "the sessions list opens by the keyboard-reachable summary (a details element)", await n.t.evaluate(() => document.querySelector("details.att-sessions")?.open === true));
  await SHOT(n.t, "a-my-attendance-1280-light");
  await go(n, "attendance/team-attendance.html", "mgr");
  const team = await n.t.evaluate(() => { const tr = [...document.querySelectorAll("table tbody tr")].find((x) => /Arjun Kapoor/.test(x.textContent)); return tr ? { cin: tr.cells[3].innerText.replace(/\s+/g, " ").trim(), csv: tr.cells[3].dataset.csv ?? null, hours: tr.cells[5].innerText.replace(/\s+/g, " ").trim() } : null; });
  check("A13", "Team attendance (Sneha): Arjun's check-in cell shows the first in and the last out (the CSV keeps the first in), the hours cell the total and the sessions", team && /^09:20/.test(team.cin) && /last out 17:00/.test(team.cin) && team.csv === "09:20" && /^6h 10m/.test(team.hours) && /3 sessions/.test(team.hours), j(team));
  await n.ctx.close();
}

// ---------- B ----------
if (ONLY.includes("B")) {
  console.log("\n--- B. The picker ---");
  let n = await make("emp", { scene: "branch" });
  await go(n, DASH);
  const aria = await n.t.evaluate(() => { const b = document.getElementById("checkin-from"); return { role: b.getAttribute("role"), popup: b.getAttribute("aria-haspopup"), expanded: b.getAttribute("aria-expanded"), labelled: b.getAttribute("aria-labelledby"), label: document.getElementById("checkin-from-label")?.textContent }; });
  check("B1", "the picker is a select-only combobox: role combobox, aria-haspopup listbox, collapsed, labelled 'Check in from'", aria.role === "combobox" && aria.popup === "listbox" && aria.expanded === "false" && /checkin-from-label/.test(aria.labelled) && aria.label === "Check in from", j(aria));
  const hints = await optionHints(n.t, "checkin-from");
  check("B2", "the options: Head office, the extra office HR added (Pune branch: not Mumbai), Client visit; each with a hint line", j(hints.map((h) => h.label)) === j(["Head office", "Pune branch", "Client visit"]) && hints.every((h) => h.hint) && /Branch office/.test(hints[1].hint), j(hints));
  await n.t.focus("#checkin-from"); await n.t.keyboard.press("ArrowDown"); await sleep(n.t, 200);
  let s = await n.t.evaluate(() => { const b = document.getElementById("checkin-from"); const l = document.getElementById("checkin-from-list"); return { expanded: b.getAttribute("aria-expanded"), active: b.getAttribute("aria-activedescendant"), list: l?.getAttribute("role"), focus: document.activeElement?.id, sel: [...(l?.querySelectorAll("[role=option]") ?? [])].map((o) => o.getAttribute("aria-selected")), icons: l ? l.querySelectorAll(".sel-opt__icon svg").length : 0 }; });
  check("B3", "Down opens it: expanded, a listbox, the active option is the chosen one (aria-activedescendant), focus stays on the button; each option has its icon", s.expanded === "true" && s.list === "listbox" && s.active === "checkin-from-opt-0" && s.focus === "checkin-from" && j(s.sel) === j(["true", "false", "false"]) && s.icons === 3, j(s));
  await n.t.keyboard.press("ArrowDown"); await sleep(n.t, 100);
  check("B4", "Down moves the active option", (await n.t.getAttribute("#checkin-from", "aria-activedescendant")) === "checkin-from-opt-1");
  await n.t.keyboard.press("Enter"); await sleep(n.t, 300);
  check("B5", "Enter chooses it and closes the list; focus back on the button", (await chosenLabel(n.t, "checkin-from")) === "Pune branch" && !(await n.t.$("#checkin-from-list")) && await n.t.evaluate(() => document.activeElement?.id === "checkin-from"));
  await n.t.keyboard.press("ArrowDown"); await sleep(n.t, 150); await n.t.keyboard.press("ArrowDown"); await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  check("B6", "Esc closes it without choosing", (await chosenLabel(n.t, "checkin-from")) === "Pune branch" && !(await n.t.$("#checkin-from-list")));
  await n.t.keyboard.press("c"); await sleep(n.t, 250);
  check("B7", "type-ahead while closed: 'c' chooses Client visit (and the client picker appears)", (await chosenLabel(n.t, "checkin-from")) === "Client visit" && Boolean(await n.t.$("#checkin-client")));
  await sleep(n.t, 600); await n.t.keyboard.press("h"); await sleep(n.t, 250);
  check("B8", "...'h' goes to Head office", (await chosenLabel(n.t, "checkin-from")) === "Head office");
  await n.t.click("#checkin-from"); await sleep(n.t, 250);
  const tick = await n.t.evaluate(() => [...document.querySelectorAll("#checkin-from-list [role=option]")].map((o) => getComputedStyle(o.querySelector(".sel-opt__tick")).opacity));
  check("B9", "the chosen option carries the tick, the others don't", j(tick) === j(["1", "0", "0"]), j(tick));
  await SHOT(n.t, "b-picker-open-1280-light");
  await n.t.mouse.click(5, 300); await sleep(n.t, 300);
  check("B10", "a click outside closes it", !(await n.t.$("#checkin-from-list")));
  await pick(n.t, "checkin-from", "Pune branch");
  await n.ctx.setGeolocation({ latitude: 18.5913123, longitude: 73.7389456, accuracy: 20 });   // RD2-D (setup): at Pune (outside a place is refused now)
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  const r = await rec(n.t);
  check("B11", "checking in from the extra office: the session names it (a branch office)", r?.sessions?.[0]?.placeType === "branch" && r.sessions[0].placeRef === `office:${n.info.pune}` && r.sessions[0].placeName === "Pune branch", j(r?.sessions));
  await n.ctx.close();
  n = await make("emp", { scene: "branch", width: 412 });
  await go(n, DASH);
  await n.t.click("#checkin-from"); await sleep(n.t, 450);
  const sheet = await n.t.evaluate(() => ({ sheet: Boolean(document.querySelector(".sel-sheet .sel-list--sheet[role=listbox]")), title: document.querySelector(".sel-sheet__title")?.textContent, bottom: Math.round(document.querySelector(".sel-sheet__panel")?.getBoundingClientRect().bottom ?? 0), h: window.innerHeight }));
  check("B12", "at 412 it opens as a bottom sheet (titled, at the bottom of the screen)", sheet.sheet && sheet.title === "Check in from" && Math.abs(sheet.bottom - sheet.h) <= 2, j(sheet));
  await SHOT(n.t, "b-picker-sheet-412-light");
  await n.t.click(".sel-sheet__backdrop", { position: { x: 200, y: 60 } }); await sleep(n.t, 400);
  check("B13", "the backdrop closes it", !(await n.t.$(".sel-sheet")));
  await n.ctx.close();
}

// ---------- C ----------
if (ONLY.includes("C")) {
  console.log("\n--- C. Home: the first capture and HR's check ---");
  let n = await make("emp", { scene: "home", geo: "granted", accuracy: 80 });
  await go(n, DASH);
  const hints = await optionHints(n.t, "checkin-from");
  const home = hints.find((h) => h.label === "Home");
  check("C1", "HR turned on Home: it is offered, 'Not saved yet, will be captured'", home?.hint === "Not saved yet, will be captured", j(hints));
  await pick(n.t, "checkin-from", "Home");
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  check("C2", "a reading only good to 80 m can't save it: retry in plain words, nothing written", /accurate to about 80 m.*50 m or better/.test(await txt(n.t, "#checkin-error") ?? "") && !(await rec(n.t)) && !((await store(n.t, "saved-places"))?.places ?? []).length, await txt(n.t, "#checkin-error"));
  await n.ctx.close();
  n = await make("emp", { scene: "home", geo: "granted", accuracy: 23 });
  await go(n, DASH);
  await pick(n.t, "checkin-from", "Home");
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  const p = ((await store(n.t, "saved-places"))?.places ?? [])[0];
  const r = await rec(n.t);
  check("C3", "at 23 m it saves Home at 5 decimals, marked first capture and waiting for HR's check; the check-in goes through", p?.type === "home" && p.lat === 28.4595 && p.lng === 77.02664 && p.review?.how === "first-capture" && p.review.status === "waiting" && r?.sessions?.[0]?.placeType === "home", j([p, r?.sessions]));
  check("C4", "the session keeps only the 3-decimal point; the toast says HR checks the location", r.sessions[0].lat === 28.459 && r.sessions[0].lng === 77.027 && /location is saved\. HR checks it/.test(await toast(n.t) ?? ""), j(r.sessions[0]));
  const keep = await n.t.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("officeos:") && k !== "officeos:session" && !k.startsWith("officeos:prefs")).map((k) => [k, localStorage.getItem(k)])));
  await n.ctx.close();
  // HR's check on Team attendance
  n = await make("hr", { scene: "home" });
  await n.t.evaluate((st) => { for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }, keep);
  await go(n, "attendance/team-attendance.html");
  check("C5", "HR's Team attendance: 'New locations to check' has Arjun's Home (first check-in there, the point), with Reject and Confirm",
    /Arjun Kapoor: Home/.test(await txt(n.t, "#places-review") ?? "") && /First check-in there/.test(await txt(n.t, "#places-review") ?? "") && (await n.t.locator("#places-review button").count()) === 2, await txt(n.t, "#places-review"));
  await SHOT(n.t, "c-review-1280-light");
  await n.t.locator("#places-review").getByRole("button", { name: "Confirm", exact: true }).click(); await confirmYes(n.t);
  const p2 = ((await store(n.t, "saved-places"))?.places ?? [])[0];
  check("C6", "Confirm: the card goes, the location is confirmed (by HR)", !(await n.t.$("#places-review")) && p2.review.status === "confirmed" && p2.review.by === "EMP-1003", j(p2.review));
  const audit = ((await store(n.t, "audit-trail"))?.events ?? []).map((e) => e.kind);
  check("C7", "the audit trail has the capture and the confirmation", audit.includes("place-captured") && audit.includes("place-confirmed"), j(audit.slice(-5)));
  await n.ctx.close();
  // the manager sees it but doesn't decide
  n = await make("mgr", { scene: "homesaved" });
  await go(n, "attendance/team-attendance.html");
  check("C8", "Sneha (the manager) sees her report's new location, read only: 'HR checks it'", /Arjun Kapoor: Home/.test(await txt(n.t, "#places-review") ?? "") && /HR checks it/.test(await txt(n.t, "#places-review") ?? "") && (await n.t.locator("#places-review button").count()) === 0);
  await n.ctx.close();
}

// ---------- D ----------
if (ONLY.includes("D")) {
  console.log("\n--- D. Outside the radius ---");
  const n = await make("emp", { scene: "far", geo: "granted", accuracy: 20 });
  await go(n, DASH);
  await pick(n.t, "checkin-from", "Home");
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  const r = await rec(n.t);
  const e = await txt(n.t, "#checkin-error");
  const by = Number(/You are (\d+) m outside Home/.exec(e ?? "")?.[1] ?? 0);
  // RD2-D (behaviour, approved; was: allowed in review mode, flagged outside-place, the timeline and the toast said so)
  check("D1", "far from the saved Home (review mode too): the check-in is refused, saying by how much (from the full reading); nothing stored", r === null && by > 5000, j([e, r]));
  check("D2", "the panel still offers Check in, with no session", Boolean(await n.t.$("#check-in-btn")) && !(await n.t.$("#checkin-today .ci-session")));
  check("D3", "the words say what to do: check in from inside it, or choose another place", /Check in from inside it, or choose another place\./.test(e ?? ""), e);
  await SHOT(n.t, "d-outside-1280-light");
  await n.ctx.close();
}

// ---------- E ----------
if (ONLY.includes("E")) {
  console.log("\n--- E. A location change, end to end ---");
  let n = await make("emp", { scene: "far" });
  await go(n, "account/my-locations.html");
  check("E1", "My locations has the Check-in places card: Home saved, and the way to ask", /Home/.test(await txt(n.t, "#my-places") ?? "") && /Saved, 100 m radius/.test(await txt(n.t, "#my-places") ?? "") && Boolean(await n.t.$("#my-places-request")), await txt(n.t, "#my-places"));
  await n.t.click("#my-places-request"); await sleep(n.t, 600);
  const back = await n.t.evaluate(() => { const a = document.querySelector("[data-back-link]"); return a ? [a.textContent.trim(), a.getAttribute("href")] : null; });
  check("E2", "the request page has a back link to My locations", back && /My locations/.test(back[0]) && back[1] === "/pages/account/my-locations.html", j(back));
  await n.t.click("#pc-send"); await sleep(n.t, 300);
  check("E3", "a reason is needed (said at the field)", /3 to 300/.test(await txt(n.t, "#pc-reason-error") ?? ""));
  await n.t.fill("#pc-reason", "I moved house"); await n.t.click("#pc-send"); await sleep(n.t, 600);
  check("E4", "sent: 'Waiting for your manager' in Your requests", /PC-1: location change/.test(await txt(n.t, "#place-requests") ?? "") && /Waiting for your manager/.test(await txt(n.t, "#place-requests") ?? ""), await txt(n.t, "#place-requests"));
  await n.t.fill("#pc-reason", "Again"); await n.t.click("#pc-send"); await sleep(n.t, 400);
  check("E5", "a second request for the same place is refused while one is open", /already waiting/.test(await txt(n.t, "#pc-place-error") ?? ""), await txt(n.t, "#pc-place-error"));
  await SHOT(n.t, "e-request-1280-light");
  // Sneha approves in the inbox
  await go(n, "requests/approvals-inbox.html", "mgr");
  const row = await txt(n.t, "#inbox-table tr[data-place]");
  check("E6", "Sneha's inbox: 'Location change: Arjun Kapoor', the place and the reason, Reject and Approve", /Location change: Arjun Kapoor/.test(row ?? "") && /Home: I moved house/.test(row ?? ""), row);
  await n.t.locator("#inbox-table tr[data-place]").getByRole("button", { name: "Approve", exact: true }).click(); await confirmYes(n.t);
  const ch = ((await store(n.t, "saved-places"))?.changes ?? [])[0];
  const itReq = ((await store(n.t, "it-desk"))?.requests ?? []).find((x) => x.type === "place-change");
  check("E7", "approved: the change waits for IT, on the IT desk (one request, type Location change)", ch?.status === "waiting-it" && Boolean(ch.itRequestId) && itReq?.id === ch.itRequestId, j([ch, itReq?.id]));
  await go(n, `account/place-request.html?id=${ch.id}`, "emp");
  check("E8", "Arjun reads where it stands in plain words", (await txt(n.t, "#place-change-status")) === "Approved: waiting for IT to set the new location", await txt(n.t, "#place-change-status"));
  // IT pins the new point on the IT request
  await go(n, `it/request.html?id=${ch.itRequestId}`, "it");
  check("E9", "Isha (IT) sees the change on the IT request, with Set the new location", Boolean(await n.t.$("#place-complete")), await txt(n.t, "main"));
  await n.t.click("#pc-how-pin"); await n.t.fill("#pc-lat", "28.4950012"); await n.t.fill("#pc-lng", "77.0890045"); await n.t.fill("#pc-note", "From the new address");
  await n.t.click("#pc-save"); await sleep(n.t, 700);
  const after = await store(n.t, "saved-places");
  const p = after.places.find((x) => x.type === "home");
  check("E10", "pinned: the Home has the new point (5 decimals), waiting for HR's check; the change is done; the IT request is done", p.lat === 28.495 && p.lng === 77.089 && p.review.how === "pinned" && p.review.status === "waiting" && after.changes[0].status === "done", j([p, after.changes[0].status]));
  await go(n, `account/place-request.html?id=${ch.id}`, "emp");
  check("E11", "Arjun: 'Done: the new location is set'", (await txt(n.t, "#place-change-status")) === "Done: the new location is set");
  await go(n, "attendance/team-attendance.html", "hr");
  check("E12", "HR's review card has it: 'Set by IT'", /Arjun Kapoor: Home/.test(await txt(n.t, "#places-review") ?? "") && /Set by IT/.test(await txt(n.t, "#places-review") ?? ""));
  const kinds = ((await store(n.t, "audit-trail"))?.events ?? []).map((e) => e.kind);
  check("E13", "every step is in the audit trail: requested, approved, changed", ["place-change-requested", "place-change-approved", "place-changed"].every((k) => kinds.includes(k)), j(kinds.slice(-8)));
  await n.ctx.close();
}

// ---------- F ----------
if (ONLY.includes("F")) {
  console.log("\n--- F. A temporary place ---");
  let n = await make("emp", { scene: "home" });   // TE1 (behaviour; a temporary home needs HR's work-from-home switch, on in this scene)
  // TE1 (behaviour; CI3: a temporary home is set by the person on My locations with no manager's approval, and the request page no
  // longer asks for one (react/ci3.mjs T); was asked on the request page, waiting for Sneha, offered only after her Approve)
  await go(n, "account/my-locations.html");
  await n.t.click("#set-temporary-home"); await sleep(n.t, 400);
  await n.t.fill("#temp-home-name", "Client site, Gurugram"); await n.t.fill("#temp-home-to", "2026-12-11"); await n.t.fill("#temp-home-reason", "Audit at the client");
  await n.t.click("#temp-home-save"); await sleep(n.t, 600);
  const set = ((await store(n.t, "saved-places"))?.places ?? []).find((p) => p.name === "Client site, Gurugram");
  check("F1", "set on My locations: ready at once (approved, set by the person, no manager)", set?.state === "approved" && set.origin === "self" && set.managerId === null, j(set));
  await go(n, "requests/approvals-inbox.html", "mgr");
  check("F2", "...nothing waits for Sneha", !(await n.t.$("#inbox-table tr[data-place]")));
  await go(n, "account/place-request.html", "emp");
  check("F3", "...and the request page no longer asks for a temporary place", !(await n.t.$("#tp-name")) && !(await n.t.$("#temp-request")));
  await go(n, DASH);
  const h = (await optionHints(n.t, "checkin-from")) ?? [];
  check("F4", "approved: offered today, 'Not saved yet, will be captured'", h.some((x) => x.label === "Client site, Gurugram" && x.hint === "Not saved yet, will be captured"), j(h));
  await n.ctx.clock.setFixedTime(at(10, 0, "2026-12-14")); await go(n, DASH);
  check("F5", "after its last day it is gone from the picker", !((await optionLabels(n.t, "checkin-from")) ?? []).includes("Client site, Gurugram"));
  await n.ctx.close();
}

// ---------- G ----------
if (ONLY.includes("G")) {
  console.log("\n--- G. HR's settings and the extra offices ---");
  let n = await make("hr", { scene: "offices" });
  await go(n, "company/offices.html");
  check("G1", "HR sees the Check-in settings on Offices: most check-ins a day 8, Home and Temporary 100 m, Review", (await n.t.inputValue("#pls-maxSessions")) === "8" && (await n.t.inputValue("#pls-radius-home")) === "100" && (await n.t.inputValue("#pls-mode-home")) === "review" && (await n.t.inputValue("#pls-mode-office")) === "review");   // RT4a: offices start in Review on fresh data
  await n.t.fill("#pls-maxSessions", "0"); await n.t.click("#pls-save"); await sleep(n.t, 300);
  check("G2", "a wrong number is refused at the field", /from 1 to 20/.test(await txt(n.t, "#pls-maxSessions-error") ?? ""));
  await n.t.fill("#pls-maxSessions", "3"); await n.t.fill("#pls-radius-home", "150"); await n.t.selectOption("#pls-mode-temporary", "block"); await n.t.click("#pls-save"); await sleep(n.t, 500);
  const st = await store(n.t, "place-settings");
  check("G3", "saved: 3 a day, Home 150 m, Temporary Block", st?.maxSessions === 3 && st.radius.home === 150 && st.mode.temporary === "block", j(st));
  await SHOT(n.t, "g-settings-1280-light");
  await go(n, "users/user-form.html?id=EMP-1105&section=employment");
  const chips = await n.t.evaluate(() => [...document.querySelectorAll("#extra-offices [data-extra-office]")].map((i) => i.closest("label").textContent.trim()));
  check("G4", "the user form offers the other offices as 'Also checks in at' (not their own)", j(chips) === j(["Pune branch"]), j(chips));
  await n.t.check(`[data-extra-office="${n.info.pune}"]`);
  await n.t.getByRole("button", { name: "Save changes", exact: true }).click(); await sleep(n.t, 800);
  check("G5", "saved: Arjun's extra office is stored", j((await store(n.t, "place-settings"))?.extras?.["EMP-1105"]) === j([n.info.pune]));
  await go(n, DASH, "emp");
  check("G6", "Arjun's picker now offers Pune branch", ((await optionLabels(n.t, "checkin-from")) ?? []).includes("Pune branch"));
  await go(n, "company/offices.html");
  check("G7", "an employee doesn't see the settings", !(await n.t.$("#place-settings")));
  await n.ctx.close();
}

// ---------- X ----------
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  let k = 0;
  for (const [width, theme] of [[1280, "light"], [1280, "dark"], [412, "light"], [412, "dark"]]) {
    for (const [name, scene, who, page, clock, prep] of [["day-open", "day", "emp", DASH, at(16), null], ["day-closed", "dayout", "emp", DASH, at(18), null], ["picker", "branch", "emp", DASH, at(10), "open"],
      ["request", "far", "emp", "account/place-request.html", at(10), null], ["review", "homesaved", "hr", "attendance/team-attendance.html", at(10), null], ["settings", "offices", "hr", "company/offices.html", at(10), null],
      ["my-locations", "far", "emp", "account/my-locations.html", at(10), null]]) {
      const n = await make(who, { scene, width, theme, clock });
      await go(n, page);
      if (prep === "open") { await n.t.click("#checkin-from"); await sleep(n.t, 400); }
      await SHOT(n.t, `x-${name}-${width}-${theme}`);
      const sx = await n.t.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
      check(`X${++k}`, `${name} at ${width} ${theme}: no sideways scroll`, sx, `${name}-${width}-${theme}`);
      await n.ctx.close();
    }
  }
}

// ---------- Z ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. Contrast and errors ---");
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const SEL = "#checkin-panel p, #checkin-panel span, #checkin-panel button, #checkin-panel h2, #checkin-from-list .sel-opt__label, #checkin-from-list .sel-opt__hint, #places-review strong, #places-review small, #places-review span, #place-settings label, #place-settings th, #place-settings .form-hint, #my-places strong, #my-places small, .att-sessions summary, .att-sessions li span";
  for (const theme of ["light", "dark"]) {
    for (const [scene, who, page, clock, prep] of [["day", "emp", DASH, at(16), "open-none"], ["branch", "emp", DASH, at(10), "open"], ["homesaved", "hr", "attendance/team-attendance.html", at(10), null], ["offices", "hr", "company/offices.html", at(10), null], ["far", "emp", "account/my-locations.html", at(10), null], ["dayout", "emp", "attendance/my-attendance.html", at(18), "details"]]) {
      const n = await make(who, { scene, theme, clock });
      await go(n, page);
      if (prep === "open") { await n.t.click("#checkin-from"); await sleep(n.t, 400); }
      if (prep === "details") { await n.t.click("details.att-sessions summary"); await sleep(n.t, 300); }
      const all = await n.t.evaluate((sel) => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
        const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
        const bgOf = (e) => { for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.backgroundImage !== "none") return null; const c = rgba(cs.backgroundColor); if (c[3] > 240) return c.slice(0, 3); } return [255, 255, 255]; };
        return [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()))
          .map((e) => ({ id: e.id || e.className || e.tagName, text: e.textContent.trim().slice(0, 30), fg: rgba(getComputedStyle(e).color).slice(0, 3), bg: bgOf(e), size: parseFloat(getComputedStyle(e).fontSize) })).filter((x) => x.bg);
      }, SEL);
      const low = all.filter((w) => ratio(w.fg, w.bg) < (w.size >= 18 ? 3 : 4.5));
      check(`Z1.${theme}.${scene}`, `the new pieces' text reads at 4.5:1 in ${theme} (${scene})`, all.length > 0 && low.length === 0, j(low.slice(0, 6).map((w) => [w.id, w.text, ratio(w.fg, w.bg).toFixed(2)])));
      await n.ctx.close();
    }
  }
  check("Z2", "no page or console errors in any scene", errs.length === 0, errs.slice(0, 4).join(" | "));
}

await browser.close();
stop();
console.log(`\nci2 harness: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);