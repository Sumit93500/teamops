// RD2-D's harness (msedge, headless): the attendance punch rules on the dashboard's one Check in / Check out button (ui/CheckInPanel.jsx,
// data/check-in.js, data/punch-window.js). Read by meaning (ids, words, links, what the store holds after a press), never by pixels.
// usage: node rd2d.mjs <app dist> <repo root> <shots dir>   [ONLY=ABCDE]
// The data is made by the repo's own data layer in a child process (node rd2d.mjs --fixture <repo root> <scene> <file>). Thu 10 Dec 2026, IST.
//   A  R1: ONE toggle button: Check in, Check out, Check in again; today's sessions and their total
//   B  R2: the location on every punch: denied refuses the check-in in words with the regularisation link, nothing stored; a check-out with the
//      location off is refused too; Check where I am says a punch there is refused
//   C  R3: before the window the button is disabled with "Check-in opens at 08:30."; after the shift's end it is disabled with "Your shift ended
//      at 18:30. If you missed a check-out, ask for a fix." and the link opens Attendance requests; the Admin's card too
//   D  R4: a session still open at the end: Check out disabled, the same words, the record not closed
//   E  the phone (390): the closed card fits; no page or console errors
import path from "node:path";
import fs from "node:fs";

if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, mi = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, mi) - 330 * 60000;
  let NOW = at("2026-12-10", 10);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const A = await imp("data/attendance-store.js");
  A.monthFor("EMP-1001", 2026, 12);
  if (scene === "open") {   // Arjun checked in at 10:00 from Head office and is still in
    const CI = await imp("data/check-in.js");
    const r = CI.checkInFrom("EMP-1105", { kind: "place", place: "head" }, { lat: 28.4524123, lng: 77.0722456, accuracyM: 23 }, { date: "2026-12-10", minutes: 600 }, "a".repeat(32));
    if (!r.ok) throw new Error(`check-in: ${r.error}`);
  }
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))) }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ABCDE";
const PORT = process.env.PORT ?? "9967";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], emp: ["Arjun Kapoor", "EMP-1105"] };
const HOME = { admin: "dashboard/admin.html", emp: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 390 ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const READING = { latitude: 28.4524123, longitude: 77.0722456, accuracy: 23 };   // at the Head office (28.4523, 77.0723, 150 m)
const OVER = "Your shift ended at 18:30. If you missed a check-out, ask for a fix.";

async function make(who, { scene = "base", time = "10:00", width = 1280, geo = "granted" } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", ...(geo === "granted" ? { permissions: ["geolocation"], geolocation: READING } : {}) });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`2026-12-10T${time}:00+05:30`));
  await ctx.addInitScript(([st]) => {
    if (localStorage.getItem("rd2d:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("rd2d:seeded", "1");
  }, [fx.store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who };
  await t.goto(N + "/pages/auth/login.html"); await t.waitForLoadState("load");
  const [label, id] = WHO[who];
  await t.evaluate(([l, id]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); }, [label, id]);
  await go(n, HOME[who]);
  return n;
}
async function go(n, page) {
  await n.t.evaluate(() => { try { localStorage.setItem("officeos:last-activity", String(Date.now())); } catch { /* not a page yet */ } }).catch(() => {});   // RD1's setup line: the idle sign-out under a fixed clock
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 900);
}
const rec = async (t, id = "EMP-1105") => ((await store(t, "attendance"))?.records ?? []).find((r) => r.userId === id && r.date === "2026-12-10") ?? null;
const panel = (t) => t.evaluate(() => {
  const tx = (id) => { const e = document.getElementById(id); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  const btn = document.getElementById("check-in-btn") ?? document.getElementById("check-out-btn");
  const fix = document.getElementById("checkin-closed-fix");
  return { state: document.getElementById("checkin-panel")?.dataset.state ?? null, button: btn ? [btn.id, btn.disabled] : null, buttons: document.querySelectorAll(".ci-button").length,
    why: tx("checkin-why"), closed: tx("checkin-closed"), error: tx("checkin-error"), regularise: document.getElementById("checkin-regularise")?.getAttribute("href") ?? null,
    fix: fix ? fix.getAttribute("href") : null, summary: tx("checkin-summary"), total: document.getElementById("checkin-total")?.textContent ?? null, sessions: document.querySelectorAll("#checkin-today .ci-session").length };
});
const press = async (t) => { await t.click(".ci-button"); await sleep(t, 1200); };

if (ONLY.includes("A")) {
  console.log("\n--- A. R1: one toggle button, today's sessions and total ---");
  const n = await make("emp", { time: "10:00" });
  let s = await panel(n.t);
  check("A1", "one button: Check in, enabled", s.buttons === 1 && j(s.button) === j(["check-in-btn", false]), j(s));
  await press(n.t);
  s = await panel(n.t);
  const r1 = await rec(n.t);
  check("A2", "the same button turns into Check out; the punch kept its location", s.buttons === 1 && j(s.button) === j(["check-out-btn", false]) && r1?.checkInLat === 28.452, j([s, r1?.checkInLat]));
  await n.ctx.clock.setFixedTime(new Date("2026-12-10T11:00:00+05:30")); await go(n, HOME.emp);
  await press(n.t);
  await n.ctx.clock.setFixedTime(new Date("2026-12-10T12:00:00+05:30")); await go(n, HOME.emp);
  s = await panel(n.t);
  check("A3", "after Check out the same button is Check in again (another session)", s.buttons === 1 && j(s.button) === j(["check-in-btn", false]), j(s));
  await press(n.t);
  await n.ctx.clock.setFixedTime(new Date("2026-12-10T13:00:00+05:30")); await go(n, HOME.emp);
  await press(n.t);
  s = await panel(n.t);
  check("A4", "today's sessions and their total: 2 sessions, 2h worked", /^2 sessions, 2h 00m (worked|so far)/.test(s.summary ?? "") && s.sessions === 2, j(s));
  await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. R2: the location on every punch ---");
  let n = await make("emp", { time: "10:00", geo: "denied" });
  const before = j(await store(n.t, "attendance"));
  await press(n.t);
  let s = await panel(n.t);
  check("B1", "location denied: the check-in is refused in words, with the regularisation link, and nothing is stored",
    /Turn on location/.test(s.error ?? "") && /requests\.html/.test(s.regularise ?? "") && j(await store(n.t, "attendance")) === before && s.state === "check-in", j(s));
  await n.t.click("#checkin-where-btn"); await sleep(n.t, 900);
  const where = await n.t.evaluate(() => { const e = document.getElementById("checkin-where"); return e ? [e.dataset.tone, e.innerText.replace(/\s+/g, " ").trim()] : null; });
  check("B2", "Check where I am, with location off: a punch here is refused (whatever the place mode)", where?.[0] === "danger" && /Turn it on to check in here/.test(where?.[1] ?? ""), j(where));
  await n.ctx.close();
  n = await make("emp", { scene: "open", time: "15:00", geo: "denied" });
  await press(n.t);
  s = await panel(n.t);
  const r = await rec(n.t);
  check("B3", "a check-out with the location off is refused too, and the session stays open", /Turn on location to check out/.test(s.error ?? "") && r?.checkOut === null && s.state === "check-out", j([s, r?.checkOut]));
  await n.ctx.close();
}

if (ONLY.includes("C")) {
  console.log("\n--- C. R3: the punch window ---");
  let n = await make("emp", { time: "07:00" });
  let s = await panel(n.t);
  check("C1", "before the window: Check in disabled, \"Check-in opens at 08:30.\"", j(s.button) === j(["check-in-btn", true]) && s.why === "Check-in opens at 08:30.", j(s));
  await n.ctx.close();
  n = await make("emp", { time: "19:00" });
  s = await panel(n.t);
  check("C2", "after the shift's end: Check in disabled with the agreed words", s.state === "closed" && j(s.button) === j(["check-in-btn", true]) && s.closed === OVER, j(s));
  check("C3", "\"ask for a fix\" opens Attendance requests (the regularization)", /attendance\/requests\.html$/.test(s.fix ?? ""), j(s.fix));
  await n.t.click("#checkin-closed-fix"); await sleep(n.t, 900);
  check("C4", "the link goes there", /attendance\/requests\.html/.test(n.t.url()), n.t.url());
  await n.ctx.close();
  n = await make("admin", { time: "19:00" });
  s = await panel(n.t);
  check("C5", "the Admin's card too (the rule is the service's, every role)", s.state === "closed" && s.button?.[1] === true && s.closed === OVER, j(s));
  await n.ctx.close();
}

if (ONLY.includes("D")) {
  console.log("\n--- D. R4: a session still open at the shift's end ---");
  const n = await make("emp", { scene: "open", time: "19:00" });
  const s = await panel(n.t);
  const r = await rec(n.t);
  check("D1", "Check out is disabled with the agreed words; the record is not closed (no auto check-out)", s.state === "closed" && j(s.button) === j(["check-out-btn", true]) && s.closed === OVER && r?.checkOut === null, j([s, r?.checkOut]));
  await n.ctx.close();
}

if (ONLY.includes("E")) {
  console.log("\n--- E. The phone, and errors ---");
  const n = await make("emp", { scene: "open", time: "19:00", width: 390 });
  const fit = await n.t.evaluate(() => { const p = document.getElementById("checkin-closed"); const r = p?.getBoundingClientRect(); return r ? { right: Math.round(r.right), w: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth } : null; });
  check("E1", "390 px: the closed line fits, no sideways scroll", fit && fit.right <= fit.w && fit.sw <= fit.w, j(fit));
  await n.ctx.close();
  check("E2", "no page or console errors", errs.length === 0, j(errs.slice(0, 5)));
}

await browser.close();
stop();
console.log(`\nrd2d harness: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);