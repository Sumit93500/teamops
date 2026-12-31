// AT1's harness (msedge, headless): Attendance requests, the roster, bulk attendance and the hero's Mark attendance. Read by meaning
// (words, attributes, what the stores hold after a click), never by pixels.
// usage: node at1.mjs <app dist> <repo root> <shots dir>   [ONLY=ABCDEFGHXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node at1.mjs --fixture
// <repo root> <scene>), and put in the browser's storage before the app loads. Clock: Thu 10 Dec 2026 14:00 IST unless the scene says.
//   A  access: who opens which page (Bulk attendance HR and Admin only), the Time & Attendance group, the search
//   B  a day fix through the form: a refusal under its field (the future, a checked-in day), a request sent, own only (Mine)
//   C  deciding: the manager's To decide (Approve: the day and the late marks follow), outside the relation nothing, HR's override needs a
//      note, a payroll month approved since: refused and left waiting, a visit found on the day: refused, never your own
//   D  shift requests: a swap waits for the teammate (not the manager), Asked of me, Agree, then the manager approves; the roster follows
//   E  the inbox, the bell and the card show the new kinds; the dashboards' counts
//   F  the roster: who sees whom, week and month, the cells' words, paging
//   G  bulk attendance: nothing before the preview, the confirm dialog (Cancel writes nothing), the result
//   H  the hero: Mark attendance only when today needs a punch (not on a weekly off, a day of leave or after check-out), the chip's words,
//      once on every dashboard
//   X  the review set: every new screen state at 412, 768 and 1280, light and dark: no sideways scroll, no ISO date or record id; shots
//   Z  contrast of the new pieces in both themes; no page or console errors
import path from "node:path";
import fs from "node:fs";

// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const CLOCKS = { base: "2026-12-10T14:00", sunday: "2026-12-13T14:00", out: "2026-12-10T19:00", leave: "2026-12-10T14:00" };
  const [d, hm] = (CLOCKS[scene] ?? CLOCKS.base).split("T");
  let NOW = Date.UTC(...d.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), ...hm.split(":").map(Number)) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const at = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await at("data/store.js"), A = await at("data/attendance-store.js"), AR = await at("data/attendance-requests.js"), SR = await at("data/shift-requests.js");
  const SA = await at("data/shift-assignments.js"), LS = await at("data/leave-store.js"), P = await at("data/payroll-store.js");
  const now = { date: d, minutes: Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3)) };
  const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record; };
  A.monthFor("EMP-1001", 2026, 12);
  const hire = (name, email, mgr, role = "emp", department = "ENG") => { must(S.addUser("EMP-1001", { name, email, department, designation: role === "hr" ? "HR Executive" : "Software Engineer", role, dateOfJoining: "2 Nov 2026", employmentType: "Full-time", ...(mgr ? { reportingManagerId: mgr } : {}) }), name); const id = S.getAllUsers().find((u) => u.email === email).id; P.setSalary("EMP-1001", id, { gross: 60000, effectiveFrom: "2026-01-01" }); return id; };
  if (scene === "base") {
    const nia = hire("Nia Hart", "nia.hart@northwind.com", "EMP-1029");
    A.writeShiftCheckIn(nia, "2026-12-08", "09:20", "office");   // no check-out: a missed check-out to fix
    SA.assignShift("EMP-1003", "EMP-1105", "SH-3", "2026-12-16", "2026-12-16", "Night release", now.date);
    const omar = hire("Omar Khan", "omar.khan@northwind.com", null, "hr", "HR");   // HR, nobody manages him: his own fix must never be his to decide
    A.writeShiftCheckIn(omar, "2026-12-08", "09:20", "office");
  }
  if (scene === "out") { A.writeShiftCheckIn("EMP-1105", "2026-12-10", "09:20", "office"); A.writeShiftCheckOut("EMP-1105", "2026-12-10", "18:10"); }
  if (scene === "leave") { const lv = LS.applyLeave("EMP-1105", { type: "casual", from: "2026-12-10", to: "2026-12-10", duration: "full", reason: "Errand" }); LS.decideLeave(lv.record.id, "EMP-1029", "emp", "approve"); LS.decideLeave(lv.record.id, "EMP-1003", "hr", "approve"); }
  fs.writeFileSync(OUTFILE, JSON.stringify(Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:")))));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ABCDEFGHXZ";
const PORT = process.env.PORT ?? "9967";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf-8")); } return FIX[scene]; };
const CLOCK = { base: "2026-12-10T14:00:00+05:30", sunday: "2026-12-13T14:00:00+05:30", out: "2026-12-10T19:00:00+05:30", leave: "2026-12-10T14:00:00+05:30" };
const WHO = { omar: ["Omar Khan", null], admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"], rohan: ["Rohan Gupta", "EMP-1042"], nia: ["Nia Hart", null], vikram: ["Vikram Singh", "EMP-1088"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 500)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const ISO = /\b20\d\d-\d\d-\d\d\b/, IDS = /\b(?:EMP|RG|SC|AB|SW|SA|LV|AT|AU)-\d+\b/;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const text = (t, sel) => t.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, " ").trim() ?? null, sel);
const SHOT = async (t, name, full = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const toast = async (t) => { await sleep(t, 200); return text(t, ".toast-container"); };

async function make(who, { scene = "base", width = 1280, theme = "light" } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(CLOCK[scene]));
  await ctx.addInitScript(([th, fx]) => {
    if (localStorage.getItem("at1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(fx)) localStorage.setItem(k, v);
    localStorage.setItem("at1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));   // POLISH-1: the rail is the default now; these checks read the expanded list
    for (const id of ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1105", "EMP-1029", "EMP-1042", "EMP-1088"]) localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th }));
  }, [theme, fx]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who };
  await go(n, "auth/login.html");
  if (who) await as(n, who);
  return n;
}
async function as(n, who) {
  const id = WHO[who][1] ?? (await n.t.evaluate((name) => JSON.parse(localStorage.getItem("officeos:users")).records.find((u) => u.name === name)?.id, WHO[who][0]));
  await n.t.evaluate(([l, id]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, localStorage.getItem("officeos:prefs")); }, [WHO[who][0], id]);
  n.who = who;
}
async function go(n, page, who) {
  if (who) await as(n, who);
  await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450);
}
const path_ = (t) => new URL(t.url()).pathname;
const tab = async (t, name) => { await t.click(`#main [role="tab"]:has-text("${name}")`); await sleep(t, 200); };
const rows = (t, sel = ".ar-list") => t.evaluate((s) => [...document.querySelectorAll(`${s} .ar-row`)].map((r) => r.innerText.replace(/\s+/g, " ").trim()), sel);
const regs = (t) => store(t, "regularizations").then((b) => b?.records ?? []);
const fillFix = async (t, f) => {
  await t.click("#ar-fix"); await sleep(t, 200);
  await t.fill("#fix-date", f.date); await t.selectOption("#fix-kind", f.kind); await sleep(t, 100);
  if (f.in) await t.fill("#fix-in", f.in);
  if (f.out) await t.fill("#fix-out", f.out);
  await t.fill("#fix-reason", f.reason ?? "The gate reader didn't take my card");
  await t.click("#fix-send"); await sleep(t, 250);
};
const confirmOk = async (t) => { await t.click("[data-confirm-ok]"); await sleep(t, 300); };

// ---------- A: access ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. Who opens which page ---");
  const n = await make("emp");
  const PAGES = ["attendance/requests.html", "attendance/roster.html", "attendance/bulk.html"];
  const opens = {};
  for (const who of ["admin", "hr", "fin", "emp", "mgr"]) {
    opens[who] = [];
    for (const p of PAGES) { await go(n, p, who); if (path_(n.t).endsWith(p)) opens[who].push(p.split("/")[1].replace(".html", "")); }
  }
  check("A1", "Attendance requests and Roster: everyone; Bulk attendance: HR and the Admin only (the rest go to 403)", j(opens) === j({ admin: ["requests", "roster", "bulk"], hr: ["requests", "roster", "bulk"], fin: ["requests", "roster"], emp: ["requests", "roster"], mgr: ["requests", "roster"] }), j(opens));
  await go(n, "dashboard/hr.html", "hr");
  const group = await n.t.evaluate(() => { const g = document.querySelector('#sidebar__nav [data-group="Time"]');   /* RT3: by module, the group is "Time" */ return g ? [...g.querySelectorAll("a[href]")].map((a) => new URL(a.href).pathname) : []; });
  check("A2", "HR's Time group (RT3; SD1's Time & Attendance) has Attendance requests, Roster and Bulk attendance", ["/pages/attendance/requests.html", "/pages/attendance/roster.html", "/pages/attendance/bulk.html"].every((h) => group.includes(h)), j(group));
  await go(n, "dashboard/employee.html", "emp");
  const eg = await n.t.evaluate(() => [...document.querySelectorAll("nav a[href]")].map((a) => new URL(a.href).pathname));
  check("A3", "an employee's sidebar has Attendance requests and Roster, not Bulk attendance", eg.includes("/pages/attendance/requests.html") && eg.includes("/pages/attendance/roster.html") && !eg.includes("/pages/attendance/bulk.html"));
  await n.t.fill("#menu-search", "roster"); await sleep(n.t, 250);
  check("A4", "Find a page finds the Roster", /Roster/.test((await n.t.evaluate(() => document.querySelector("#menu-search")?.closest("nav, aside, div")?.parentElement?.innerText ?? "")) ?? ""));
  await n.ctx.close();
}

// ---------- B: a day fix through the form ----------
if (ONLY.includes("B")) {
  console.log("\n--- B. Fix a day ---");
  const n = await make("emp");
  await go(n, "attendance/requests.html");
  check("B1", "the page: its header, the main action Fix a day, Change shift beside it, Mine selected", (await text(n.t, ".ds-page-header__title")) === "Attendance requests" && (await n.t.locator("#ar-fix.ds-btn--primary").count()) === 1 && (await n.t.locator("#ar-shift").count()) === 1);
  await n.t.click("#ar-fix"); await sleep(n.t, 200);
  check("B2", "the form: the date can't go past today (max) nor before the 7-day window (min); the kinds in words", (await n.t.getAttribute("#fix-date", "max")) === "2026-12-10" && (await n.t.getAttribute("#fix-date", "min")) === "2026-12-03"
    && j(await n.t.evaluate(() => [...document.querySelectorAll("#fix-kind option")].map((o) => o.textContent))) === j(["Select", "Wrong check-in time", "Missed check-in", "Missed check-out", "Missed check-in and check-out"]));
  await n.t.click("[data-modal-close]"); await sleep(n.t, 200);
  await fillFix(n.t, { date: "2026-12-11", kind: "missed-check-in", in: "09:30" });
  check("B3", "a future date is refused under the date, and nothing is stored", /hasn't happened yet/.test(await text(n.t, "#fix-date-error")) && !(await regs(n.t)).some((r) => r.at1));
  await n.t.click("[data-modal-close]"); await sleep(n.t, 200);
  await fillFix(n.t, { date: "2026-12-08", kind: "missed-check-in", in: "09:30" });
  check("B4", "a day already checked in: refused under What went wrong", /You checked in at/.test((await text(n.t, "#fix-kind-error")) ?? ""), await text(n.t, "#fix-kind-error"));
  await n.t.click("[data-modal-close]"); await sleep(n.t, 200);
  await fillFix(n.t, { date: "2026-12-04", kind: "late-arrival", in: "09:28" });
  const msg = await toast(n.t);
  const mine = await rows(n.t);
  check("B5", "a wrong check-in time on 4 Dec: sent to Sneha Rao, listed under Mine with the date in words and where it stands", /sent to Sneha Rao/.test(msg) && mine.some((r) => /Wrong check-in time, 4 Dec 2026/.test(r) && /Waiting for Sneha Rao/.test(r)), j([msg, mine]));
  check("B6", "...stored as a day fix, pending, the recorded time kept", (await regs(n.t)).some((r) => r.at1 && r.userId === "EMP-1105" && r.date === "2026-12-04" && r.status === "pending" && r.recordedTime === "10:05" && r.time === "09:28"));
  await as(n, "rohan"); await go(n, "attendance/requests.html");
  check("B7", "someone else's request isn't reachable: Rohan's page doesn't show Arjun's, and he has no To decide", !(await rows(n.t)).some((r) => /4 Dec/.test(r)) && (await n.t.locator('#main [role="tab"]:has-text("To decide")').count()) === 0);
  await go(n, "attendance/requests.html", "emp");
  await n.t.click("[data-cancel]"); await sleep(n.t, 200); await n.t.click("[data-confirm-cancel]"); await sleep(n.t, 200);
  check("B8", "Cancel asks first; Keep it leaves the request waiting", (await regs(n.t)).some((r) => r.at1 && r.status === "pending"));
  await n.t.click("[data-cancel]"); await sleep(n.t, 200); await confirmOk(n.t);
  check("B9", "...and Cancel request cancels it (the row says Withdrawn, RT2: was Cancelled)", (await regs(n.t)).some((r) => r.at1 && r.status === "cancelled") && (await rows(n.t)).some((r) => /Withdrawn/.test(r)));
  await n.ctx.close();
}

// ---------- C: deciding ----------
if (ONLY.includes("C")) {
  console.log("\n--- C. Deciding a day fix ---");
  const n = await make("emp");
  await go(n, "attendance/requests.html");
  await fillFix(n.t, { date: "2026-12-04", kind: "late-arrival", in: "09:28" });
  await go(n, "attendance/my-attendance.html");
  const lateBefore = await n.t.evaluate(() => [...document.querySelectorAll(".stat, .ds-kpi")].find((x) => /Late marks/.test(x.textContent))?.querySelector(".stat__value, .ds-kpi__value")?.textContent.trim());
  check("C1", "Arjun can't decide his own: no To decide tab, no Approve on his row", (await n.t.locator('#main [role="tab"]:has-text("To decide")').count()) === 0 && (await n.t.locator("[data-approve]").count()) === 0);
  await go(n, "attendance/requests.html", "omar"); await fillFix(n.t, { date: "2026-12-08", kind: "missed-check-out", out: "18:30" });
  await tab(n.t, "To decide");
  check("C1b", "self-approval: Omar (HR, nobody manages him) asked a fix; it is not on his own To decide, and his inbox has nothing of his", !(await rows(n.t)).some((r) => /Missed check-out, 8 Dec/.test(r)) && (await (async () => { await go(n, "requests/approvals-inbox.html"); return !/Omar Khan/.test(await n.t.evaluate(() => document.querySelector("#inbox-table")?.innerText ?? "")); })()));
  await go(n, "attendance/requests.html", "fin");
  const kabirList = await rows(n.t);
  await go(n, "requests/approvals-inbox.html");
  check("C2", "a manager outside the relation (Kabir manages Meera): Arjun's request isn't on his To decide, nor in his inbox", !kabirList.some((r) => /Arjun/.test(r)) && !/Regularization: Arjun Kapoor, 4 Dec/.test(await n.t.evaluate(() => document.querySelector("#inbox-table")?.innerText ?? "")));
  await go(n, "attendance/requests.html", "mgr"); await tab(n.t, "To decide");
  const list = await rows(n.t);
  check("C3", "Sneha's To decide: Arjun's wrong check-in time with Approve and Reject", list.some((r) => /Arjun Kapoor: Wrong check-in time, 4 Dec 2026/.test(r)) && (await n.t.locator("[data-approve]").count()) >= 1, j(list));
  await n.t.click("[data-reject]"); await sleep(n.t, 200);
  await n.t.click('#reject-correction-note-form ~ * button[type="submit"], .modal.is-open button[type="submit"]'); await sleep(n.t, 200);
  check("C4", "Reject needs a note: the note field is required, nothing is decided", (await n.t.evaluate(() => document.querySelector("#reject-correction-note")?.required)) === true && (await regs(n.t)).some((r) => r.at1 && r.status === "pending"));
  await n.t.click(".modal.is-open [data-modal-close]"); await sleep(n.t, 250);
  await n.t.click("[data-approve]"); await sleep(n.t, 200); await confirmOk(n.t);
  const day = (await store(n.t, "attendance")).records.find((r) => r.userId === "EMP-1105" && r.date === "2026-12-04");
  check("C5", "Approve: the record's check-in is 09:28, the recorded 10:05 kept as the original", day?.checkIn === "09:28" && day.originalCheckIn === "10:05", j(day));
  await go(n, "attendance/my-attendance.html", "emp");
  const lateAfter = await n.t.evaluate(() => [...document.querySelectorAll(".stat, .ds-kpi")].find((x) => /Late marks/.test(x.textContent))?.querySelector(".stat__value, .ds-kpi__value")?.textContent.trim());
  check("C6", "late marks are recomputed from the corrected time: My attendance's Late marks goes down by one", Number(lateAfter) === Number(lateBefore) - 1, `${lateBefore} -> ${lateAfter}`);
  await n.ctx.close();
  // HR's override, a payroll month approved since, a visit found on the day
  const h = await make("emp");
  await go(h, "attendance/requests.html");
  await fillFix(h.t, { date: "2026-12-04", kind: "late-arrival", in: "09:28" });
  await go(h, "attendance/requests.html", "hr"); await tab(h.t, "To decide");
  check("C7", "HR sees it as an override (Approve as HR), with the note that a manager could decide", (await text(h.t, "[data-approve]")) === "Approve as HR" && /in place of them/.test((await text(h.t, "#ar-override-note")) ?? ""));
  await h.t.click("[data-approve]"); await sleep(h.t, 200);
  await h.t.click('.modal.is-open button[type="submit"]'); await sleep(h.t, 200);
  check("C8", "...the override needs a note: without one nothing is decided", (await regs(h.t)).some((r) => r.at1 && r.status === "pending") && (await h.t.evaluate(() => document.querySelector("#override-fix-note")?.required)) === true);
  await h.t.click(".modal.is-open [data-modal-close]"); await sleep(h.t, 250);
  await h.t.evaluate(() => localStorage.setItem("officeos:payroll-runs", JSON.stringify({ version: 1, nextNum: 2, records: [{ id: "PR-1", month: "2026-12", status: "approved", rows: [] }] })));
  await go(h, "attendance/requests.html", "mgr"); await tab(h.t, "To decide");
  await h.t.click("[data-approve]"); await sleep(h.t, 200); await confirmOk(h.t);
  const t1 = await toast(h.t);
  check("C9", "approving into a payroll month approved since: refused in words, the request stays waiting, the day unchanged", /approved|Couldn't approve/.test(t1) && (await regs(h.t)).some((r) => r.at1 && r.status === "pending") && (await store(h.t, "attendance")).records.find((r) => r.userId === "EMP-1105" && r.date === "2026-12-04")?.checkIn === "10:05", t1);
  // a visit found at the decision: Nia's missed check-out on 8 Dec (a kind the engine alone wouldn't refuse on a visit day), a visit stored on that day afterwards
  await h.t.evaluate(() => localStorage.removeItem("officeos:payroll-runs"));
  await h.t.click("[data-reject]"); await sleep(h.t, 200); await h.t.fill("#reject-correction-note", "Asked again below"); await h.t.click('.modal.is-open button[type="submit"]'); await sleep(h.t, 250);
  await go(h, "attendance/requests.html", "nia"); await fillFix(h.t, { date: "2026-12-08", kind: "missed-check-out", out: "18:30" });
  const niaId = await h.t.evaluate(() => JSON.parse(localStorage.getItem("officeos:users")).records.find((u) => u.name === "Nia Hart").id);
  await h.t.evaluate((id) => { const v = JSON.parse(localStorage.getItem("officeos:visits") ?? "null") ?? { version: 1, seq: 1, visits: [] }; v.visits = v.visits ?? []; v.visits.push({ id: "VS-90", personId: id, kind: "client", siteName: "Acme Corp, Pune", address: "", purpose: "Review", dates: ["2026-12-08"], status: "approved", days: {}, history: [] }); localStorage.setItem("officeos:visits", JSON.stringify(v)); }, niaId);
  await go(h, "attendance/requests.html", "mgr"); await tab(h.t, "To decide");
  await h.t.click("[data-approve]"); await sleep(h.t, 200); await confirmOk(h.t);
  check("C10", "a visit found on the day at the decision (Nia's missed check-out): refused, still waiting, no check-out written", (await regs(h.t)).some((r) => r.at1 && r.userId === niaId && r.status === "pending") && !(await store(h.t, "attendance")).records.find((r) => r.userId === niaId && r.date === "2026-12-08")?.checkOut);
  await h.ctx.close();
}

// ---------- D: shift requests ----------
if (ONLY.includes("D")) {
  console.log("\n--- D. Shift changes and swaps ---");
  const n = await make("rohan");
  await go(n, "attendance/requests.html");
  await n.t.click("#ar-shift"); await sleep(n.t, 200);
  await n.t.click('#sc-type [role="radio"]:has-text("Swap")'); await n.t.fill("#sc-date", "2026-12-16"); await sleep(n.t, 150);
  const mates = await n.t.evaluate(() => [...document.querySelectorAll("#sc-mate option")].map((o) => o.textContent));
  check("D1", "the teammate list: only Rohan's teammates (Arjun, Nia), each with their shift that day", j(mates) === j(["Select", "Arjun Kapoor, on Night", "Nia Hart, on General"]), j(mates));
  await n.t.selectOption("#sc-mate", "EMP-1105"); await n.t.fill("#sc-reason", "Doctor's appointment in the morning"); await n.t.click("#sc-send"); await sleep(n.t, 250);
  check("D2", "sent: it waits for Arjun to agree, not for Sneha", (await rows(n.t)).some((r) => /Swap with Arjun Kapoor, 16 Dec 2026/.test(r) && /Waiting for Arjun Kapoor to agree/.test(r)));
  await go(n, "attendance/requests.html", "mgr"); await tab(n.t, "To decide");
  check("D3", "a swap without the teammate's consent isn't Sneha's to decide (nothing on her list)", !(await rows(n.t)).some((r) => /Swap/.test(r)));
  await go(n, "requests/approvals-inbox.html");
  check("D3b", "...nor in her inbox or bell count (it waits for Arjun)", !/Shift: Rohan Gupta/.test(await n.t.evaluate(() => document.querySelector("#inbox-table")?.innerText ?? "")));
  await go(n, "attendance/requests.html", "emp");
  check("D4", "Arjun has Asked of me with a count, Agree and Decline", /Asked of me 1/.test((await text(n.t, '#main [role="tablist"]')) ?? "") && (await (async () => { await tab(n.t, "Asked of me"); return (await n.t.locator("[data-agree]").count()) === 1 && (await n.t.locator("[data-decline]").count()) === 1; })()));
  await n.t.click("[data-agree]"); await sleep(n.t, 200); await confirmOk(n.t);
  check("D5", "Agree: it now waits for Sneha", /Agreed/.test(await toast(n.t)) && (await store(n.t, "shift-requests")).requests[0].status === "pending");
  await go(n, "attendance/requests.html", "mgr"); await tab(n.t, "To decide");
  await n.t.click("[data-approve]"); await sleep(n.t, 200); await confirmOk(n.t);
  const sw = (await store(n.t, "shift-assignments")).swaps.filter((s) => s.date === "2026-12-16" && !s.cancelled);
  check("D6", "Sneha approves: two date swaps written through the shift layer (Rohan Night, Arjun General)", sw.length === 2 && sw.some((s) => s.userId === "EMP-1042" && s.shiftId === "SH-3") && sw.some((s) => s.userId === "EMP-1105" && s.shiftId === "SH-1"), j(sw));
  await go(n, "attendance/roster.html", "emp"); await n.t.click("#rs-next"); await sleep(n.t, 200);
  const cellOf = (who, date) => n.t.evaluate(([w, d]) => { const r = document.querySelector(`tr[data-person="${w}"]`); const i = [...document.querySelectorAll("#rs-grid thead th")].findIndex((th) => (th.getAttribute("aria-label") ?? "").includes(d)); return r && i > 0 ? r.children[i].innerText.replace(/\s+/g, " ").trim() : null; }, [who, date]);
  check("D7", "the roster follows: on 16 Dec Rohan is on Night and Arjun on General", /Night/.test((await cellOf("EMP-1042", "16 Dec 2026")) ?? "") && /General/.test((await cellOf("EMP-1105", "16 Dec 2026")) ?? ""), j([await cellOf("EMP-1042", "16 Dec 2026"), await cellOf("EMP-1105", "16 Dec 2026")]));
  await n.ctx.close();
}

// ---------- E: the inbox, the bell, the card, the dashboards' counts ----------
if (ONLY.includes("E")) {
  console.log("\n--- E. The inbox, the bell and the dashboards ---");
  const n = await make("emp");
  await go(n, "attendance/requests.html"); await fillFix(n.t, { date: "2026-12-04", kind: "late-arrival", in: "09:28" });
  await go(n, "attendance/requests.html", "rohan"); await n.t.click("#ar-shift"); await sleep(n.t, 200);
  await n.t.selectOption("#sc-shift", "SH-2"); await n.t.fill("#sc-date", "2026-12-15"); await n.t.fill("#sc-reason", "Early train home"); await n.t.click("#sc-send"); await sleep(n.t, 250);
  await go(n, "requests/approvals-inbox.html", "mgr");
  const inbox = await n.t.evaluate(() => document.querySelector("#inbox-table")?.innerText.replace(/\s+/g, " ") ?? "");
  check("E1", "Sneha's inbox: the day fix (Attendance) and the shift change (Shift), in words", /Regularization: Arjun Kapoor, 4 Dec/.test(inbox) && /Wrong check-in time, in at 9:28 AM/.test(inbox) && /Shift: Rohan Gupta, 15 Dec/.test(inbox) && /Early on 15 Dec/.test(inbox), inbox.slice(0, 400));
  await n.t.click(".topbar__icon-btn--dot[aria-haspopup]"); await sleep(n.t, 250);
  const bell = await text(n.t, "#bell-panel");
  check("E2", "the bell lists both (Attendance fix, Shift change)", /Attendance fix/.test(bell) && /Shift change/.test(bell), bell);
  await n.t.click('#bell-panel [data-card="shiftChanges"]'); await sleep(n.t, 250);
  const card = await text(n.t, "#approval-card");
  check("E3", "the card for the shift change: the date in words, now and asked for", /15 Dec/.test(card) && /Asked for Early/.test(card) && /Now General/.test(card) && !ISO.test(card), card);
  await go(n, "dashboard/employee.html", "mgr");
  const dash = await n.t.evaluate(() => ({ needs: document.querySelector("#dash-attention")?.innerText ?? "", count: document.querySelector('nav a[href$="approvals-inbox.html"]')?.innerText ?? "" }));
  check("E4", "Sneha's dashboard: the block under the greeting counts the waiting approvals (FIN A4; the fix and the shift change among them); the sidebar's count agrees", (await n.t.evaluate(() => { const m = document.querySelector("#needs-you-title .rd-badge")?.textContent.match(/\d+/) /* RD2: the role home's Needs you count (was #dash-waiting-count) */; const s = document.querySelector('nav a[href$="approvals-inbox.html"]')?.innerText.match(/\d+/); return Boolean(m && s && m[0] === s[0]); })), j(dash));
  await go(n, "dashboard/employee.html", "emp");
  check("E5", "Arjun's Do next: Attendance requests with his one open request", (await n.t.evaluate(() => document.querySelector('[data-tile="attRequests"]')?.getAttribute("aria-label"))) === "Attendance requests, 1");
  await n.ctx.close();
}

// ---------- F: the roster ----------
if (ONLY.includes("F")) {
  console.log("\n--- F. The roster ---");
  const n = await make("emp");
  const people = () => n.t.evaluate(() => [...document.querySelectorAll("#rs-grid tbody tr")].map((r) => r.dataset.person));
  await go(n, "attendance/roster.html");
  check("F1", "an employee (Arjun): himself, his manager and his teammates only: never another team's rows", j((await people()).sort()) === j(["EMP-1029", "EMP-1042", "EMP-1105", (await n.t.evaluate(() => JSON.parse(localStorage.getItem("officeos:users")).records.find((u) => u.name === "Nia Hart").id))].sort()), j(await people()));
  check("F2", "...no department or office filter for him", (await n.t.locator(".rs-filters").count()) === 0);
  await go(n, "attendance/roster.html", "fin");
  check("F3", "Kabir: himself, his report Meera and his manager, not Engineering", !(await people()).includes("EMP-1105") && (await people()).includes("EMP-1023"));
  await go(n, "attendance/roster.html", "hr");
  const all = await people();
  check("F4", "HR: everyone active (11 with Nia and Omar), with filters", all.length === 11 && (await n.t.locator(".rs-filters select").count()) === 2, all.length);
  await n.t.selectOption(".rs-filters select >> nth=0", "FIN"); await sleep(n.t, 250);
  check("F5", "...the department filter narrows it", j((await people()).sort()) === j(["EMP-1008", "EMP-1023"]), j(await people()));
  await go(n, "attendance/roster.html", "hr");
  check("F6", "the week: Monday 7 Dec to Sunday 13 Dec, in words; today marked", (await text(n.t, "#rs-range")) === "7 Dec to 13 Dec 2026" && (await n.t.locator("#rs-grid thead th.is-today").count()) === 1);
  const sat = await n.t.evaluate(() => document.querySelector('tr[data-person="EMP-1105"]')?.children[6]?.innerText.trim());
  const gen = await n.t.evaluate(() => document.querySelector('tr[data-person="EMP-1105"] .rs-chip .visually-hidden')?.textContent);
  check("F7", "cells: Saturday is Off; a shift's words name it and its times", /^Off\s+Weekly off$/.test(sat) && gen === "General, 9:30 AM to 6:30 PM", j([sat, gen]));
  await n.t.click('.rs-bar [role="radio"]:has-text("Month")'); await sleep(n.t, 250);
  check("F8", "the month: December 2026, 31 days", (await text(n.t, "#rs-range")) === "December 2026" && (await n.t.locator("#rs-grid thead th").count()) === 32);
  await n.t.click("#rs-next"); await sleep(n.t, 200);
  check("F9", "...and the next: January 2027", (await text(n.t, "#rs-range")) === "January 2027");
  await n.ctx.close();
}

// ---------- G: bulk attendance ----------
if (ONLY.includes("G")) {
  console.log("\n--- G. Bulk attendance ---");
  const n = await make("hr");
  await go(n, "attendance/bulk.html");
  check("G1", "no Mark button before the preview: only Preview", (await n.t.locator("#bk-confirm").count()) === 0 && (await n.t.locator("#bk-preview").count()) === 1);
  await n.t.fill("#bk-date", "2026-12-09"); await n.t.selectOption("#bk-dept", "ENG"); await n.t.fill("#bk-reason", "The biometric reader was down"); await n.t.click("#bk-preview"); await sleep(n.t, 300);
  const prev = await n.t.evaluate(() => [...document.querySelectorAll("#bk-rows .bk-row")].map((r) => [r.dataset.outcome, r.innerText.replace(/\s+/g, " ").trim()]));
  check("G2", "the preview: Nia Hart to mark (9:30 AM to 6:30 PM), the rest already in", prev.some(([o, t]) => o === "mark" && /Nia Hart/.test(t) && /in at 9:30 AM, out at 6:30 PM/.test(t)) && prev.filter(([o]) => o === "same").length >= 4, j(prev));
  const before = j(await regs(n.t));
  await n.t.click("#bk-confirm"); await sleep(n.t, 200);
  check("G3", "Confirm asks in words (who, what, the date)", /Mark 1 person present on 9 Dec 2026\?/.test((await text(n.t, ".confirm-dialog")) ?? ""));
  await n.t.click("[data-confirm-cancel]"); await sleep(n.t, 250);
  check("G4", "Cancel writes nothing", j(await regs(n.t)) === before && (await n.t.locator("#bk-preview-panel").count()) === 1);
  await n.t.click("#bk-confirm"); await sleep(n.t, 200); await confirmOk(n.t);
  const done = await text(n.t, ".bk-done");
  const nia = (await store(n.t, "attendance")).records.find((r) => r.date === "2026-12-09" && r.source === "regularization");
  check("G5", "confirmed: the result in words, and Nia's day has 09:30 to 18:30", /1 marked present/.test(done) && nia?.checkIn === "09:30" && nia.checkOut === "18:30", j([done, nia]));
  check("G6", "one audit entry for the batch", (await store(n.t, "audit-trail")).events.filter((e) => e.kind === "attendance-bulk-marked").length === 1);
  await n.t.click("#bk-again"); await sleep(n.t, 200);
  await n.t.click('#bk-form [role="radio"]:has-text("Absent")'); await sleep(n.t, 150);
  check("G7", "Absent explains itself: a recorded check-in is never removed", /never removed/.test((await text(n.t, "#bk-absent-hint")) ?? ""));
  await n.ctx.close();
}

// ---------- H: the hero's Mark attendance ----------
if (ONLY.includes("H")) {
  console.log("\n--- H. Mark attendance only when today needs a punch ---");
  const markLinks = (t) => t.evaluate(() => [...document.querySelectorAll("main #check-in-btn, main #check-out-btn")].map((a) => a.id));   // CI1: the hero's one button
  for (const [scene, want, chip] of [["base", 1, /Not checked in yet/], ["sunday", 0, /^Weekly off$/], ["out", 1, /^Checked out 6:10 PM$/] /* CI2 (behaviour; was 0: after a check-out another check-in may follow) */, ["leave", 0, /^On leave$/]]) {
    const n = await make("emp", { scene });
    await go(n, "dashboard/employee.html");
    const links = await markLinks(n.t), c = await text(n.t, "#dash-today");
    check(`H1.${scene}`, `${scene}: Mark attendance ${want ? "once, in the hero" : "not shown"}; the chip says "${chip.source.replace(/[\^$]/g, "")}"`, links.length === want && (!want || links[0] === "check-in-btn") && chip.test(c ?? ""), j([links, c]));
    await n.ctx.close();
  }
  const n = await make("admin");
  for (const [who, page] of [["admin", "dashboard/admin.html"], ["hr", "dashboard/hr.html"], ["fin", "dashboard/finance.html"], ["mgr", "dashboard/employee.html"]]) {
    await go(n, page, who);
    const links = await markLinks(n.t);
    check(`H2.${who}`, `${WHO[who][0]}'s dashboard on a working day: Mark attendance exactly one Check in / Check out button (the hero)`, links.length === 1 && ["check-in-btn", "check-out-btn"].includes(links[0]), j(links));
  }
  await n.ctx.close();
}

// ---------- X: the review set ----------
const STATES = [
  ["emp", "attendance/requests.html", null], ["emp", "attendance/requests.html", "fix"], ["emp", "attendance/requests.html", "shift"],
  ["mgr", "attendance/requests.html", "decide"], ["hr", "attendance/requests.html", "decide"], ["emp", "attendance/roster.html", null],
  ["hr", "attendance/roster.html", null], ["hr", "attendance/roster.html", "month"], ["hr", "attendance/bulk.html", null], ["hr", "attendance/bulk.html", "preview"],
  ["hr", "attendance/bulk.html", "done"], ["emp", "dashboard/employee.html", null],
];
const STEP = {
  fix: async (t) => { await t.click("#ar-fix"); await t.fill("#fix-date", "2026-12-08"); await t.selectOption("#fix-kind", "missed-both"); await sleep(t, 200); },
  shift: async (t) => { await t.click("#ar-shift"); await t.click('#sc-type [role="radio"]:has-text("Swap")'); await t.fill("#sc-date", "2026-12-16"); await sleep(t, 200); },
  decide: async (t) => { await tab(t, "To decide"); },
  month: async (t) => { await t.click('.rs-bar [role="radio"]:has-text("Month")'); await sleep(t, 200); },
  preview: async (t) => { await t.fill("#bk-date", "2026-12-09"); await t.selectOption("#bk-dept", "ENG"); await t.fill("#bk-reason", "The biometric reader was down"); await t.click("#bk-preview"); await sleep(t, 300); },
  done: async (t) => { await STEP.preview(t); await t.click("#bk-confirm"); await sleep(t, 150); await confirmOk(t); },
};
async function prepare(n) {   // a waiting fix of Arjun's and a shift change of Rohan's, so the lists have rows
  await go(n, "attendance/requests.html", "emp"); await fillFix(n.t, { date: "2026-12-04", kind: "late-arrival", in: "09:28" });
  await go(n, "attendance/requests.html", "rohan"); await n.t.click("#ar-shift"); await sleep(n.t, 200);
  await n.t.selectOption("#sc-shift", "SH-2"); await n.t.fill("#sc-date", "2026-12-15"); await n.t.fill("#sc-reason", "Early train home"); await n.t.click("#sc-send"); await sleep(n.t, 250);
}
let reviewed = 0;
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  for (const theme of ["light", "dark"]) for (const width of [412, 768, 1280]) {
    const n = await make("emp", { width, theme });
    await prepare(n);
    const bad = [];
    for (const [who, page, step] of STATES) {
      await go(n, page, who);
      if (step) await STEP[step](n.t);
      const r = await n.t.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, txt: document.querySelector("main")?.innerText ?? "" }));
      const iso = ISO.test(r.txt), ids = IDS.exec(r.txt);
      if (r.over > 0 || iso || ids) bad.push(`${who} ${page} ${step ?? ""}: ${r.over > 0 ? `overflow ${r.over}px ` : ""}${iso ? "an ISO date " : ""}${ids ? `id ${ids[0]}` : ""}`);
      await SHOT(n.t, `${page.replace(/[\/.]/g, "_")}-${who}${step ? `-${step}` : ""}-${width}-${theme}`, !["fix", "shift"].includes(step));
      reviewed += 1;
      if (["fix", "shift"].includes(step)) await n.t.keyboard.press("Escape");
      if (step === "done") { await n.ctx.close(); Object.assign(n, await make("emp", { width, theme })); await prepare(n); }
    }
    check(`X.${width}.${theme}`, `the ${STATES.length} new screen states at ${width}, ${theme}: no sideways scroll, no ISO date, no record id in the page`, bad.length === 0, j(bad));
    await n.ctx.close();
  }
  console.log(`screen states shot: ${reviewed}`);
}

// ---------- Z: contrast; errors ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. Contrast of the new pieces ---");
  for (const theme of ["light", "dark"]) {
    const n = await make("emp", { theme });
    await prepare(n);
    const low = [];
    for (const [who, page, step] of [["emp", "attendance/requests.html", null], ["mgr", "attendance/requests.html", "decide"], ["hr", "attendance/roster.html", null], ["hr", "attendance/roster.html", "month"], ["hr", "attendance/bulk.html", "preview"]]) {
      await go(n, page, who); if (step) await STEP[step](n.t);
      low.push(...await n.t.evaluate(() => {
        const rgb = (s) => (s.match(/[\d.]+/g) ?? []).map(Number);
        const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const bg = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.5) return c; } return [255, 255, 255]; };
        const out = [];
        for (const el of document.querySelectorAll(".ar-row__title, .ar-row__sub, .ar-row__status, .ar-note, .rs-chip, .rs-head, .rs-person, .rs-legend li, .bk-row span, .bk-counts li, .rs-range")) {
          if (!el.offsetParent || !el.innerText.trim()) continue;
          const a = lum(rgb(getComputedStyle(el).color)), b = lum(bg(el)); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          if (ratio < 4.5) out.push(`${el.className} "${el.innerText.trim().slice(0, 20)}" ${ratio.toFixed(2)}`);
        }
        for (const el of document.querySelectorAll(".ar-dot, .ar-blob .icon")) {
          if (!el.offsetParent && !el.closest(".ar-row")) continue;
          const c = el.classList.contains("icon") ? getComputedStyle(el).color : getComputedStyle(el).backgroundColor;
          const a = lum(rgb(c)), b = lum(bg(el.parentElement.closest(".ar-row") ?? el.parentElement)); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          if (ratio < 3) out.push(`${el.className.baseVal ?? el.className} ${ratio.toFixed(2)}`);
        }
        return [...new Set(out)];
      }));
    }
    check(`Z1.${theme}`, `${theme}: every text of the new pieces 4.5:1 or more, the status dots and icons 3:1 or more`, low.length === 0, j([...new Set(low)].slice(0, 12)));
    await n.ctx.close();
  }
}
check("Z2", "no page or console errors", errs.length === 0, j(errs.slice(0, 5)));

await browser.close();
console.log(`\nat1: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);