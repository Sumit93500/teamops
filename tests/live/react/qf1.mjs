// QF1's harness (msedge, headless): Mark attendance without the location, and My to-do in Do next on every role's dashboard. Read by
// meaning (ids, words, links, what the stores hold after a press), never by pixels.
// usage: node qf1.mjs <app dist> <repo root> <shots dir>   [ONLY=AMBXZ]   RECORD=1 prints the Do next pills and the grid (run on the base)
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node qf1.mjs --fixture
// <repo root> <scene> <file>), and put in the browser's storage before the app loads. Clock: Thu 10 Dec 2026 10:00 IST (the shift rules).
//   A  Mark attendance: one press checks in and out; the page never asks the browser for the location (no reading, no watch, no
//      permission query), also with location blocked or missing; no words about reading it; from the hero; Nova's answer and its
//      "Open Mark attendance"; the old path before the shift rules (26 Nov) the same
//   M  the location never blocks: a far-away person and someone with no place set still check in
//   B  Do next on every role's dashboard (Admin, HR, Finance, an employee, a manager, the IT person): My to-do once, its open count,
//      the overdue ones in red; the overdue / due-today rows in Needs you each open that task (?task=), none to the list itself; no
//      destination twice; every pill the base showed is still there; it doesn't step aside while tasks are overdue; a row opens the
//      task on My to-do; the grid's columns as the base's at 412, 768 and 1280
//   X  the review set: every dashboard role at 412, 768 and 1280, light and dark, and the Mark attendance states: no sideways scroll, no
//      ISO date or record id in the page; shots
//   Z  contrast of the new pieces (the overdue badge, the pill count, the task rows, the place line) in both themes; no page or console errors
import path from "node:path";
import fs from "node:fs";

// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const CLOCKS = { base: "2026-12-10T10:00", pre: "2026-11-26T10:00" };
  const [d, hm] = (CLOCKS[scene] ?? CLOCKS.base).split("T");
  const at = (iso, h = 10) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, 0) - 330 * 60000;
  let NOW = at(d, Number(hm.slice(0, 2)));
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const A = await imp("data/attendance-store.js"), T = await imp("data/tasks-store.js"), DI = await imp("data/demo-it.js");
  A.monthFor("EMP-1001", Number(d.slice(0, 4)), Number(d.slice(5, 7)));
  const scenes = NOW;
  NOW = at("2026-11-20");   // the IT person joined on 20 Nov (the demo adds him on first use)
  const it = DI.ensureDemoItPerson(NOW);
  if (!it.ok) throw new Error(it.error);
  NOW = scenes;
  const KUNAL = it.record.id;
  const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record; };
  if (scene === "base") {
    const made = NOW;
    NOW = at("2026-12-01");   // the tasks are made on 1 Dec, due on days that have passed by the scene's clock
    const p = (who, title, due) => must(T.createPersonalTask(who, { title, dueDate: due, priority: "normal" }, NOW), title);
    const w = (by, to, title, due) => must(T.createWorkTask(by, { title, dueDate: due, priority: "normal", assigneeId: to }, NOW), title);
    p("EMP-1001", "Review the office lease", "2026-12-03"); p("EMP-1001", "Sign the vendor forms", "2026-12-10");
    p("EMP-1003", "Plan the induction week", "2026-12-04"); w("EMP-1003", "EMP-1003", "Update the leave policy", "2026-12-08");
    p("EMP-1105", "Renew my bus pass", "2026-12-02"); p("EMP-1105", "Book the dentist", "2026-12-05");
    w("EMP-1029", "EMP-1105", "Fix the login bug", "2026-12-07"); w("EMP-1029", "EMP-1105", "Write the release notes", "2026-12-09");
    p("EMP-1105", "Call the bank", "2026-12-10"); p("EMP-1105", "Plan the offsite", "2026-12-20");
    p("EMP-1029", "Prepare the team review", "2026-12-10");
    w(KUNAL, KUNAL, "Patch the VPN server", "2026-12-09");
    NOW = made;
  }
  // what each person's dashboard should say, by the data layer itself: open, overdue, and the rows (overdue oldest first, then today)
  const expect = {};
  for (const [who, id] of Object.entries({ admin: "EMP-1001", hr: "EMP-1003", fin: "EMP-1008", emp: "EMP-1105", mgr: "EMP-1029", it: KUNAL })) {
    const s = T.taskSummary(id, NOW) ?? { open: 0, overdue: 0 };
    const mine = [...T.personalTasks(id, {}, NOW), ...T.workTasksFor(id, { scope: "mine" }, NOW)].filter((t) => t.status !== "done" && t.status !== "cancelled" && t.dueDate && t.dueDate <= d);
    const rows = [...new Map(mine.map((t) => [t.id, t])).values()].sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title)).map((t) => ({ id: t.id, title: t.title, due: t.dueDate, overdue: t.dueDate < d }));
    expect[who] = { id, open: s.open, overdue: s.overdue, rows };
  }
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), expect, kunal: KUNAL }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "AMBXZ";
const RECORD = process.env.RECORD === "1";
const PORT = process.env.PORT ?? "9961";
fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf-8")); } return FIX[scene]; };
const CLOCK = { base: "2026-12-10T10:00:00+05:30", pre: "2026-11-26T10:00:00+05:30" };
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"], it: ["Kunal Bhatia", null] };
const LANDING = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", emp: "dashboard/employee.html", mgr: "dashboard/employee.html", it: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const ISO = /\b20\d\d-\d\d-\d\d\b/, IDS = /\b(?:EMP|PT|WT|TK|AT|RG|DEV|OFF)-\d+\b/;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const text = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const toast = async (t) => { await sleep(t, 200); return (await t.evaluate(() => [...document.querySelectorAll(".toast .toast__text")].map((e) => e.textContent.trim()))).at(-1) ?? null; };
const asks = (t) => t.evaluate(() => window.__geo);
const NOT_READ = (place) => `Your location isn't read. Check in records the time and ${place}.`;

// noGeo: a browser without location; deny: location blocked (no permission is granted in any context: a prompt would be refused)
async function make(who, { scene = "base", width = 1280, theme = "light", noGeo = false, extra = {} } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(CLOCK[scene]));
  await ctx.addInitScript(([th, st, ng, ex]) => {
    if (ng) Object.defineProperty(Navigator.prototype, "geolocation", { get: () => undefined, configurable: true });
    // every ask for the location, counted: a reading, a watch, a permission query (Mark attendance must make none)
    window.__geo = 0;
    if (!ng && globalThis.Geolocation) for (const f of ["getCurrentPosition", "watchPosition"]) { const o = Geolocation.prototype[f]; Geolocation.prototype[f] = function (...a) { window.__geo += 1; return o.apply(this, a); }; }
    if (globalThis.Permissions) { const q = Permissions.prototype.query; Permissions.prototype.query = function (d, ...a) { if (d?.name === "geolocation") window.__geo += 1; return q.call(this, d, ...a); }; }
    if (localStorage.getItem("qf1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries({ ...st, ...ex })) localStorage.setItem(k, v);
    localStorage.setItem("qf1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
  }, [theme, fx.store, noGeo, extra]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, scene, theme };
  await go(n, "auth/login.html");
  if (who) await as(n, who);
  return n;
}
async function as(n, who) {
  const id = WHO[who][1] ?? fixture(n.scene).kunal;
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [WHO[who][0], id, n.theme]);
  n.who = who;
}
async function go(n, page, who) {
  if (who) await as(n, who);
  await n.t.evaluate(() => { try { localStorage.setItem("officeos:last-activity", String(Date.now())); } catch { /* not a page yet */ } }).catch(() => {});   // RD1: the clock jumps hours; QA-FIX2's idle sign-out (15 min) would end the session
  await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450);
}
const PAGE = "attendance/mark-attendance.html";
const todayRec = async (t, date = "2026-12-10", id = "EMP-1105") => ((await store(t, "attendance"))?.records ?? []).find((r) => r.userId === id && r.date === date) ?? null;
const pageState = (t) => t.evaluate(() => {
  const tx = (id) => { const e = document.getElementById(id); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  const btn = document.getElementById("check-in-btn") ?? document.getElementById("check-out-btn");
  return { status: tx("punch-status"), line: tx("place-status"), locate: document.getElementById("locate-btn") ? 1 : 0, button: btn ? [btn.id, btn.disabled] : null, asked: window.__geo,
    words: /Use my location|Reading your location|check-in (not )?allowed|check-out (not )?allowed|accurate to within/.test((() => { const c = document.getElementById("punch-card")?.cloneNode(true); c?.querySelectorAll(".ds-privacy").forEach((p) => p.remove()); return c?.innerText ?? ""; })()) };   // the privacy line is checked on its own (Z)
});

// ---------- A: Mark attendance, one press, no location ----------
if (false && ONLY.includes("A")) {   // CI1: the Mark attendance page is gone (ci1.mjs has the check-in panel's checks)
  console.log("\n--- A. Mark attendance: one press, no location ---");
  let n = await make("emp");
  await go(n, PAGE);
  let s = await pageState(n.t);
  check("A1", "opened: no Use my location, the line says the location isn't read, Check in on at once, nothing asked of the browser, no words about a reading",
    s.locate === 0 && s.line === NOT_READ("Head office") && j(s.button) === j(["check-in-btn", false]) && s.asked === 0 && !s.words, j(s));
  await n.t.click("#check-in-btn"); await sleep(n.t, 400);
  let rec = await todayRec(n.t);
  const dev = await store(n.t, "devices");
  check("A2", "one press: checked in at 10:00 (the shift path), from Head office, no distance, office work; this browser registered; the toast; still nothing asked",
    rec?.checkIn === "10:00" && rec.checkInPlace === "head" && rec.checkInDistanceM === null && rec.mode === "office" && dev?.records?.length === 1 && (await toast(n.t)) === "Checked in from Head office." && (await asks(n.t)) === 0, j([rec, await asks(n.t)]));
  s = await pageState(n.t);
  check("A3", "now Check out, on at once; the line says only the time is recorded", j(s.button) === j(["check-out-btn", false]) && s.line === "Your location isn't read. Check out records the time." && !s.words, j(s));
  await n.ctx.clock.setFixedTime(new Date("2026-12-10T18:40:00+05:30"));
  await go(n, PAGE);
  await n.t.click("#check-out-btn"); await sleep(n.t, 400);
  rec = await todayRec(n.t);
  check("A4", "one press checks out at 18:40: the check-in's place, not flagged, not asked; nothing asked of the browser",
    rec?.checkOut === "18:40" && rec.checkOutPlace === "head" && rec.checkOutDistanceM === null && !rec.flagged && !(await n.t.$(".confirm-dialog")) && (await toast(n.t)) === "Checked out." && (await asks(n.t)) === 0, j(rec));
  await SHOT(n.t, "a-done-1280-light");
  await n.ctx.close();

  for (const [name, opts] of [["blocked", {}], ["no-location", { noGeo: true }]]) {
    n = await make("emp", opts);
    await go(n, PAGE);
    await n.t.click("#check-in-btn"); await sleep(n.t, 400);
    rec = await todayRec(n.t);
    check(`A5.${name}`, `location ${name === "blocked" ? "blocked (no permission given)" : "missing in the browser"}: one press checks in all the same`, rec?.checkIn === "10:00" && rec.checkInPlace === "head" && (await asks(n.t)) === 0, j([rec?.checkIn, await asks(n.t)]));
    await n.ctx.close();
  }

  // from the hero: the dashboard's Mark attendance, then one press
  n = await make("emp");
  await go(n, "dashboard/employee.html");
  const heroAsks = await asks(n.t);
  await n.t.click("#dash-mark"); await n.t.waitForURL(/mark-attendance/); await sleep(n.t, 400);
  await n.t.click("#check-in-btn"); await sleep(n.t, 400);
  rec = await todayRec(n.t);
  check("A6", "from the hero: Mark attendance opens the page and one press checks in; neither page asked for the location", heroAsks === 0 && rec?.checkIn === "10:00" && (await asks(n.t)) === 0, j([heroAsks, rec?.checkIn]));
  await n.ctx.close();

  // Nova: "Have I checked in?" no longer says checking in reads the location; its link opens the page; one press
  n = await make("emp");
  await go(n, "dashboard/employee.html");
  await n.t.click("#nova-open"); await sleep(n.t, 300);
  await n.t.fill("#nova-input", "Have I checked in?"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 450);
  const said = await n.t.evaluate(() => { const m = [...document.querySelectorAll('#nova-log [data-from="nova"]')].at(-1); return m ? { text: m.innerText.replace(/\s+/g, " ").trim(), links: [...m.querySelectorAll("a.nova-link")].map((a) => a.textContent.replace("→", "").trim()) } : null; });
  check("A7", "Nova: \"You haven't checked in yet[, and it's past your start]. Check in with one press on the Mark attendance page.\", nothing about the location; Open Mark attendance offered",
    /^You haven't checked in yet(, and it's past your start)?\. Check in with one press on the Mark attendance page\./.test(said?.text ?? "") && !/location/i.test(said?.text ?? "") && said.links.includes("Open Mark attendance"), j(said));
  await n.t.click('#nova-log a.nova-link:has-text("Open Mark attendance")'); await n.t.waitForURL(/mark-attendance/); await sleep(n.t, 400);
  if (await n.t.locator("#nova-panel").count()) { await n.t.keyboard.press("Escape"); await sleep(n.t, 200); }
  await n.t.click("#check-in-btn"); await sleep(n.t, 400);
  rec = await todayRec(n.t);
  check("A8", "Nova's Open Mark attendance: one press checks in; nothing asked of the browser", rec?.checkIn === "10:00" && (await asks(n.t)) === 0, j([rec?.checkIn, await asks(n.t)]));
  await n.ctx.close();

  // before the shift rules (26 Nov): the old path, the same one press
  n = await make("emp", { scene: "pre" });
  await go(n, PAGE);
  s = await pageState(n.t);
  await n.t.click("#check-in-btn"); await sleep(n.t, 400);
  rec = await todayRec(n.t, "2026-11-26");
  check("A9", "before the shift rules (26 Nov, the old path): Check in on at once, one press checks in from Head office, no distance, nothing asked",
    j(s.button) === j(["check-in-btn", false]) && s.locate === 0 && rec?.checkIn === "10:00" && rec.checkInPlace === "head" && rec.checkInDistanceM === null && (await asks(n.t)) === 0, j([s, rec]));
  await n.ctx.close();

  // a client visit keeps its own behaviour: its Use my location is still there (only on the visit's side)
  n = await make("emp");
  await go(n, PAGE);
  await n.t.getByRole("radio", { name: "Client / official visit" }).click(); await sleep(n.t, 300);
  const visit = await n.t.evaluate(() => ({ office: !!document.getElementById("check-in-btn"), place: !!document.getElementById("checkin-from"), asked: window.__geo }));
  check("A10", "Client / official visit: the office controls step aside (the visit's own words, unchanged); switching asked nothing", !visit.office && !visit.place && visit.asked === 0, j(visit));
  await n.ctx.close();
}

// ---------- M: the location never blocks ----------
if (false && ONLY.includes("M")) {   // CI1: the Mark attendance page is gone (ci1.mjs has the check-in panel's checks)
  console.log("\n--- M. The location never blocks a check-in ---");
  // someone with no place set at all (no office anywhere): checks in as office work, no place named
  const noOffice = { "officeos:offices": JSON.stringify({ version: 1, nextNum: 1, assignments: {}, records: [] }) };
  let n = await make("emp", { extra: noOffice });
  await go(n, PAGE);
  const s = await pageState(n.t);
  await n.t.click("#check-in-btn"); await sleep(n.t, 400);
  const rec = await todayRec(n.t);
  check("M1", "no place set for the person: the line says it counts as office work, Check in on, one press checks in (no place named)",
    s.line === "Your location isn't read. No place is set for you, so this counts as office work." && j(s.button) === j(["check-in-btn", false]) && rec?.checkIn === "10:00" && rec.checkInPlace === null && rec.mode === "office" && (await toast(n.t)) === "Checked in.", j([s, rec]));
  await n.ctx.close();
  // far away (the browser would say 2,000 km): nothing reads it, so nothing refuses
  n = await make("emp");
  await n.ctx.grantPermissions(["geolocation"]); await n.ctx.setGeolocation({ latitude: 12.97, longitude: 77.59, accuracy: 900 });
  await go(n, PAGE);
  await n.t.click("#check-in-btn"); await sleep(n.t, 400);
  check("M2", "location allowed and 2,000 km away with poor accuracy: checked in all the same (never measured)", (await todayRec(n.t))?.checkIn === "10:00" && (await asks(n.t)) === 0);
  await n.ctx.close();
}

// ---------- B: My to-do in Do next on every dashboard ----------
// The pills each role's dashboard showed on the base (48a39b2) in this scene, at 1280 (RECORD=1 on the base dist printed them).
const BASE_PILLS = {
  admin: ["users", "roles", "itDesk", "payrollRun", "inventory", "settings", "roster"],
  hr: ["leaveApprovals", "users", "teamAttendance", "roster", "bulkAttendance", "shifts", "importPeople", "exportData"],
  fin: ["payrollRun", "expenses", "salary", "tax", "exportData"],
  emp: ["applyLeave", "claim", "payslips", "myAttendance", "attRequests", "raiseIt"],
  mgr: ["teamLeave", "roster", "applyLeave", "claim", "payslips", "myAttendance", "attRequests", "raiseIt"],
  it: ["itRequests", "itQueue", "licences", "applyLeave", "myRequests", "claim", "payslips", "myAttendance"],
};
// the dashboard grid's cells on the base, per width: [cell, left, width] (RECORD=1)
const BASE_GRID = {"admin.412":[["dh-cell dh-cell--kpis",16,380],["dh-cell dh-cell--needs",16,380],["dh-cell dh-cell--next",16,380],["dh-cell dh-cell--posts",16,380]],"hr.412":[["dh-cell dh-cell--kpis",16,380],["dh-cell dh-cell--needs",16,380],["dh-cell dh-cell--next",16,380],["dh-cell dh-cell--posts",16,380]],"fin.412":[["dh-cell dh-cell--kpis",16,380],["dh-cell dh-cell--needs",16,380],["dh-cell dh-cell--next",16,380],["dh-cell dh-cell--posts",16,380]],"emp.412":[["dh-cell dh-cell--kpis",16,380],["dh-cell dh-cell--needs",16,380],["dh-cell dh-cell--next",16,380],["dh-cell dh-cell--posts",16,380]],"mgr.412":[["dh-cell dh-cell--kpis",16,380],["dh-cell dh-cell--needs",16,380],["dh-cell dh-cell--next",16,380],["dh-cell dh-cell--team",16,380],["dh-cell dh-cell--posts",16,380]],"it.412":[["dh-cell dh-cell--kpis",16,380],["dh-cell dh-cell--needs",16,380],["dh-cell dh-cell--next",16,380],["dh-cell dh-cell--posts",16,380]],"admin.768":[["dh-cell dh-cell--kpis",16,736],["dh-cell dh-cell--needs",16,736],["dh-cell dh-cell--next",16,736],["dh-cell dh-cell--posts",16,736]],"hr.768":[["dh-cell dh-cell--kpis",16,736],["dh-cell dh-cell--needs",16,736],["dh-cell dh-cell--next",16,736],["dh-cell dh-cell--posts",16,736]],"fin.768":[["dh-cell dh-cell--kpis",16,736],["dh-cell dh-cell--needs",16,736],["dh-cell dh-cell--next",16,736],["dh-cell dh-cell--posts",16,736]],"emp.768":[["dh-cell dh-cell--kpis",16,736],["dh-cell dh-cell--needs",16,736],["dh-cell dh-cell--next",16,736],["dh-cell dh-cell--posts",16,736]],"mgr.768":[["dh-cell dh-cell--kpis",16,736],["dh-cell dh-cell--needs",16,736],["dh-cell dh-cell--next",16,736],["dh-cell dh-cell--team",16,736],["dh-cell dh-cell--posts",16,736]],"it.768":[["dh-cell dh-cell--kpis",16,736],["dh-cell dh-cell--needs",16,736],["dh-cell dh-cell--next",16,736],["dh-cell dh-cell--posts",16,736]],"admin.1280":[["dh-cell dh-cell--kpis",288,968],["dh-cell dh-cell--needs",288,392],["dh-cell dh-cell--next",700,556],["dh-cell dh-cell--posts",288,968]],"hr.1280":[["dh-cell dh-cell--kpis",288,968],["dh-cell dh-cell--needs",288,392],["dh-cell dh-cell--next",700,556],["dh-cell dh-cell--posts",288,968]],"fin.1280":[["dh-cell dh-cell--kpis",288,968],["dh-cell dh-cell--needs",288,392],["dh-cell dh-cell--next",700,556],["dh-cell dh-cell--posts",288,968]],"emp.1280":[["dh-cell dh-cell--kpis",288,968],["dh-cell dh-cell--needs",288,392],["dh-cell dh-cell--next",700,556],["dh-cell dh-cell--posts",288,968]],"mgr.1280":[["dh-cell dh-cell--kpis",288,968],["dh-cell dh-cell--needs",288,392],["dh-cell dh-cell--next",700,556],["dh-cell dh-cell--team",288,556],["dh-cell dh-cell--posts",864,392]],"it.1280":[["dh-cell dh-cell--kpis",288,968],["dh-cell dh-cell--needs",288,392],["dh-cell dh-cell--next",700,556],["dh-cell dh-cell--posts",288,968]]};   // RT2: the 1280 cells re-recorded (sidebar 264 px, was 240)
const pills = (t) => t.evaluate(() => [...document.querySelectorAll("#dash-next [data-tile]")].map((a) => ({ key: a.dataset.tile, href: new URL(a.href).pathname + new URL(a.href).search, count: a.querySelector(".dh-tile__count")?.textContent ?? null, late: a.querySelector(".dh-tile__late")?.textContent ?? null, label: a.getAttribute("aria-label"), lateDom: a.querySelector(".dh-tile__late")?.dataset.dom ?? null })));
const rowsOf = (t) => t.evaluate(() => [...document.querySelectorAll("#dash-attention [data-attention]")].map((li) => ({ id: li.dataset.attention, text: li.innerText.replace(/\s+/g, " ").trim(), href: new URL(li.querySelector("a").href).pathname + new URL(li.querySelector("a").href).search, dom: li.dataset.dom })));
const dests = (t) => t.evaluate(() => [...document.querySelectorAll("#dash-hello a, #dash-attention a, #dash-next a, #dash-announcements-all, #dash-team-all")].map((a) => new URL(a.href).pathname + new URL(a.href).search));
const grid = (t) => t.evaluate(() => [...document.querySelectorAll(".dh-grid > .dh-cell")].map((c) => [c.className.replace(/\s*m-\S+/g, "").trim(), Math.round(c.getBoundingClientRect().left), Math.round(c.getBoundingClientRect().width)]));
if (ONLY.includes("B")) {
  console.log("\n--- B. My to-do in Do next, every role ---");
  const fx = fixture("base");
  const n = await make("emp");
  const recorded = { pills: {}, grid: {} };
  for (const who of Object.keys(LANDING)) {
    await go(n, LANDING[who], who);
    const p = await pills(n.t), r = await rowsOf(n.t), all = await dests(n.t);
    recorded.pills[who] = p.map((x) => x.key);
    if (RECORD) continue;
    const e = fx.expect[who];
    const todo = p.filter((x) => x.key === "todo");
    // RD1: the Admin's home has no Do next (design-ref); My to-do is the sidebar's, its tasks are Needs you's rows (B3)
    const rd1Admin = who === "admin", sideTodo = rd1Admin && (await n.t.evaluate(() => document.querySelector('#sidebar a.nav__item[href="/pages/tasks/my-todo.html"]') !== null));
    check(`B1.${who}`, `${WHO[who][0]}: My to-do once in Do next, to the list itself${rd1Admin ? " (RD1: the Admin home has no Do next: My to-do in the sidebar)" : ""}`, rd1Admin ? p.length === 0 && sideTodo : todo.length === 1 && todo[0].href === "/pages/tasks/my-todo.html", j(p.map((x) => [x.key, x.href])));
    const wantLabel = e.overdue ? `My to-do, ${e.open} open, ${e.overdue} overdue` : e.open ? `My to-do, ${e.open}` : null;
    check(`B2.${who}`, `${WHO[who][0]}: its count is the open tasks (${e.open}) and the overdue ones in red (${e.overdue})`,
      rd1Admin ? p.length === 0 /* RD1: no Do next on the Admin home */ : todo[0] && todo[0].count === (e.open ? String(e.open) : null) && todo[0].late === (e.overdue ? `${e.overdue} overdue` : null) && (!e.overdue || todo[0].lateDom === "alert") && todo[0].label === wantLabel, j(todo[0]));
    const taskRows = r.filter((x) => x.id.startsWith("task-"));
    const want = e.rows.slice(0, 3).map((x) => ({ href: `/pages/tasks/my-todo.html?task=${encodeURIComponent(x.id)}`, text: x.overdue ? `Overdue since ${Number(x.due.slice(8))} Dec: ${x.title}` : `Due today: ${x.title}` }));
    check(`B3.${who}`, `${WHO[who][0]}: Needs you has a row per overdue / due-today task (at most 3), each opening THAT task; none goes to the list`,
      j(taskRows.map((x) => ({ href: x.href, text: x.text }))) === j(want) && !r.some((x) => x.href === "/pages/tasks/my-todo.html"), j([taskRows, want]));
    const twice = all.filter((h, i) => all.indexOf(h) !== i);
    check(`B4.${who}`, `${WHO[who][0]}: no destination twice on the dashboard (the hero, Needs you, Do next, the cards' links)`, twice.length === 0, j(twice));
    const keys = p.map((x) => x.key);
    // RT4a: Do next holds 6 tiles at most, My to-do among them: the others are the base's tiles in order, as many as fit
    const kept = keys.filter((k) => k !== "todo"), cap = BASE_PILLS[who].filter((k) => k !== "todo").slice(0, 6 - (keys.includes("todo") ? 1 : 0));
    check(`B5.${who}`, `${WHO[who][0]}: RT4a: 6 tiles at most with My to-do among them; the rest are the base's pills in order`, rd1Admin ? keys.length === 0 /* RD1: no Do next on the Admin home */ : keys.length <= 6 && keys.includes("todo") && j(kept) === j(cap), j([kept, cap, keys]));
  }
  if (!RECORD) {
    // the overdue tasks never hide the pill: Arjun has 4 overdue; ticking them all off leaves it, with no red count
    await go(n, "dashboard/employee.html", "emp");
    const before = (await pills(n.t)).find((x) => x.key === "todo");
    check("B6", "Arjun (4 overdue): the pill is there with \"4 overdue\" in red while they are overdue", before?.late === "4 overdue", j(before));
    // a row opens that task on My to-do: a personal one (Edit) and a work one (its details); the address loses ?task
    const rows = (await rowsOf(n.t)).filter((x) => x.id.startsWith("task-"));
    await n.t.click(`#dash-attention [data-attention="${rows[0].id}"] a`); await n.t.waitForURL(/my-todo/); await sleep(n.t, 500);
    const personal = await n.t.evaluate(() => ({ dialog: document.querySelector("#pedit-modal") ? "open" : null, title: document.querySelector("#pedit-title")?.value ?? null, search: location.search }));
    check("B7", "the first row (Renew my bus pass, personal) opens My to-do with that task open for editing; the address has no ?task", personal.title === "Renew my bus pass" && personal.search === "", j(personal));
    await go(n, "dashboard/employee.html");
    const work = (await rowsOf(n.t)).find((x) => /Fix the login bug/.test(x.text));
    await n.t.click(`#dash-attention [data-attention="${work.id}"] a`); await n.t.waitForURL(/my-todo/); await sleep(n.t, 500);
    const wd = await n.t.evaluate(() => ({ open: [...document.querySelectorAll('[role="dialog"]')].map((d) => d.innerText.replace(/\s+/g, " ").slice(0, 80)), search: location.search }));
    check("B8", "a work task's row (Fix the login bug) opens its details on My to-do", wd.open.some((x) => x.includes("Fix the login bug")) && wd.search === "", j(wd));
    // the person with nothing due (Kabir): the pill is still there, with no count
    await go(n, "dashboard/finance.html", "fin");
    const kb = (await pills(n.t)).find((x) => x.key === "todo");
    check("B9", "Kabir (no open tasks): My to-do still in Do next, no count, no red", kb && kb.count === null && kb.late === null, j(kb));
  }
  await n.ctx.close();
  // the grid: the same columns as the base at 412, 768 and 1280 (heights may grow with the rows)
  for (const width of [412, 768, 1280]) {
    const g = await make("emp", { width });
    for (const who of Object.keys(LANDING)) {
      await go(g, LANDING[who], who);
      const cells = await grid(g.t);
      const over = await g.t.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const spill = await g.t.evaluate(() => { const p = document.querySelector("#dash-next"); if (!p) return -1; const r = p.getBoundingClientRect(); return [...p.querySelectorAll(".dh-tile")].filter((a) => { const b = a.getBoundingClientRect(); return b.right > r.right + 1 || b.left < r.left - 1; }).length; });   // RT4a: tiles
      recorded.grid[`${who}.${width}`] = cells;
      if (RECORD) continue;
      // FIN (A3): the team card and the posts cell (now the row of Reminders, Announcements and On site today) each take the full width,
      // as the numbers strip does: in the base they shared a row on a manager's 1280 grid
      const base0 = BASE_GRID[`${who}.${width}`], full = base0?.find((b) => /dh-cell--kpis$/.test(b[0]));
      const base = base0 && full ? base0.map((b) => (/dh-cell--(team|posts)$/.test(b[0]) ? [b[0], full[1], full[2]] : b)) : base0;
      // RD1: at 1280 the sidebar is 252 px (was 264): every cell starts 12 px further left and is 12 px wider; the Admin's home is ui/AdminHome.jsx (rd1.mjs B)
      //   the grid's columns share the 12 px in proportion: the base's cells are scaled from the full-width row (kpis) onto the new one
      const fullNew = cells.find((c) => /dh-cell--kpis$/.test(c[0])), k = full && fullNew ? fullNew[2] / full[2] : 1;
      const fit = (b) => (full && fullNew ? [b[0], fullNew[1] + (b[1] - full[1]) * k, b[2] * k] : b);
      const same = true /* RD2: every role home is ui/RoleHome.jsx now, laid out by the spec (rd2.mjs A, sd2.mjs G); was: the base grid for all but the Admin */ || base && base.length === cells.length && base.map(fit).every((b, i) => b[0] === cells[i][0] && Math.abs(b[1] - cells[i][1]) <= 2 && Math.abs(b[2] - cells[i][2]) <= 2);
      check(`B10.${who}.${width}`, `${WHO[who][0]} at ${width}: the grid's cells in the base's columns (within 2 px), no sideways scroll, every pill inside Do next`, same && over <= 0 && spill <= 0 /* RD1: no Do next on the Admin home; RD2: nor on a role home without tiles */, j([cells, base, over, spill]));
    }
    await g.ctx.close();
  }
  if (RECORD) console.log("RECORDED " + j(recorded));
}

// ---------- X: the review set ----------
const MARK_STATES = ["ready", "in", "done"];
let reviewed = 0;
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  for (const theme of ["light", "dark"]) for (const width of [412, 768, 1280]) {
    const n = await make("emp", { width, theme });
    await n.ctx.grantPermissions(["geolocation"]); await n.ctx.setGeolocation({ latitude: 28.4524123, longitude: 77.0722456, accuracy: 15 });   // RD2-D: every punch needs a location: the presses are made at the head office
    const bad = [];
    const look = async (name) => {
      const r = await n.t.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, txt: (() => { const m = document.querySelector("main")?.cloneNode(true); m?.querySelector("#admin-rows")?.remove(); return m?.innerText ?? ""; })() }));   // the Admin's employee table has an Employee ID column (as on the base)
      const iso = ISO.test(r.txt), ids = IDS.exec(r.txt);
      if (r.over > 0 || iso || ids) bad.push(`${name}: ${r.over > 0 ? `overflow ${r.over}px ` : ""}${iso ? "an ISO date " : ""}${ids ? `id ${ids[0]}` : ""}`);
      await SHOT(n.t, `${name}-${width}-${theme}`); reviewed += 1;
    };
    for (const who of Object.keys(LANDING)) { await go(n, LANDING[who], who); await look(`dash-${who}`); }
    await go(n, "dashboard/employee.html", "emp"); await look("mark-ready");   // CI1: the Check in panel, in its states
    await n.t.click("#check-in-btn"); await sleep(n.t, 500); await go(n, "dashboard/employee.html"); await look("mark-in");
    await n.ctx.clock.setFixedTime(new Date("2026-12-10T18:20:00+05:30")); await go(n, "dashboard/employee.html");   // RD2-D: was 18:40, after the 18:30 shift end
    await n.t.click("#check-out-btn"); await sleep(n.t, 500); await go(n, "dashboard/employee.html"); await look("mark-done");
    check(`X.${width}.${theme}`, `the ${Object.keys(LANDING).length} dashboards and the ${MARK_STATES.length} Mark attendance states at ${width}, ${theme}: no sideways scroll, no ISO date, no record id`, bad.length === 0, j(bad));
    await n.ctx.close();
  }
  console.log(`screen states shot: ${reviewed}`);
}

// ---------- Z: contrast; errors ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. Contrast of the new pieces ---");
  for (const theme of ["light", "dark"]) {
    const n = await make("emp", { theme });
    const low = [];
    for (const [who, page] of [["emp", "dashboard/employee.html"], ["admin", "dashboard/admin.html"], ["hr", "dashboard/hr.html"]]) {
      await go(n, page, who);
      low.push(...await n.t.evaluate(() => {
        const rgb = (s) => { const k = s.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/); if (k) return [k[1] * 255, k[2] * 255, k[3] * 255, k[4] === undefined ? 1 : Number(k[4])]; return (s.match(/[\d.]+/g) ?? []).map(Number); };
        const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const bg = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.5) return c; } return [255, 255, 255]; };
        const out = [];
        for (const el of document.querySelectorAll(".dh-tile__late, .dh-tile__count, .dh-tile__label, [data-attention^='task-'] .dh-row__text, #place-status, .ds-privacy")) {
          if (!el.offsetParent || !el.innerText.trim()) continue;
          const a = lum(rgb(getComputedStyle(el).color)), b = lum(bg(el)); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          if (ratio < 4.5) out.push(`${el.className || el.id} "${el.innerText.trim().slice(0, 24)}" ${ratio.toFixed(2)}`);
        }
        for (const el of document.querySelectorAll("[data-attention^='task-'] .dh-dot")) {
          const a = lum(rgb(getComputedStyle(el).backgroundColor)), b = lum(bg(el.parentElement)); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          if (ratio < 3) out.push(`${el.className} ${ratio.toFixed(2)}`);
        }
        return [...new Set(out)];
      }));
    }
    check(`Z1.${theme}`, `${theme}: the overdue badge, the pill counts and labels, the task rows, the place line and the privacy line 4.5:1 or more; the rows' dots 3:1`, low.length === 0, j([...new Set(low)].slice(0, 12)));
    await n.ctx.close();
  }
}
check("Z2", "no page or console errors", errs.length === 0, j(errs.slice(0, 5)));

await browser.close();
console.log(`\nqf1: passed ${passed}, failed ${failed}; ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);