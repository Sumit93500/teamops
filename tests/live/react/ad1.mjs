// AD1's harness (bundled Chromium, headless): the Report catalog, report views and the export row, the Audit log, the calendar's today number and
// the inbox's counts, read by meaning (words, attributes, what the stores hold after a press), never by pixels.
// usage: node ad1.mjs <app dist> <repo root> <shots dir>   [ONLY=CVAIBKXZ]
// The data is made by the repo's own data layer in a child process (node ad1.mjs --fixture <repo root> <file>) and put in the browser's
// storage before the app loads. Today is Tuesday 15 December 2026 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-15";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(VIEW);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const AU = await imp("data/audit-trail.js"), ER = await imp("data/employee-record.js"), VS = await imp("data/visits.js"), SR = await imp("data/shift-requests.js");
  const AT = await imp("data/attendance-store.js"), OT = await imp("data/overtime-store.js"), IT = await imp("data/it-desk.js"), DI = await imp("data/demo-it.js");
  const snapshot = () => Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:")));
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
  AU.logEvent({ actorId: PRIYA, userId: ARJUN, kind: "field-changed", detail: "Designation changed." }, at("2026-12-02"));
  AU.logEvent({ actorId: PRIYA, userId: ROHAN, kind: "field-revealed", detail: "Bank account shown in full." }, at("2026-12-10"));
  AU.logEvent({ actorId: null, userId: ARJUN, kind: "signin-failed", detail: "3 failed attempts." }, at("2026-12-11"));
  AU.logEvent({ actorId: AARAV, userId: null, kind: "region-settings-changed", detail: "Region changed." }, at("2026-12-11", 12));
  AU.logEvent({ actorId: PRIYA, userId: null, kind: "letter-template-set", detail: "Experience letter." }, at("2026-12-12"));
  AT.rangeFor(ROHAN, "2026-12-01", VIEW);
  const before = snapshot();
  // one decided item of each kind the inbox did not count: a profile change (Priya), a visit, a shift change and overtime (Sneha), an IT request (Aarav)
  const pc = must(ER.requestChange(ROHAN, { bankName: "HDFC Bank", ifsc: "HDFC0000123", bankAccount: "123456789012" }), "profile change");
  must(ER.decideChange(PRIYA, pc.id, "approved"), "approve profile");
  const vs = must(VS.requestVisit(ROHAN, { kind: "client", fromDate: "2026-12-21", toDate: "2026-12-21", siteName: "Acme Corp, Noida", address: "Sector 62", purpose: "Product demo for Acme" }), "visit");
  must(VS.decideVisit(SNEHA, vs.id, "approved"), "approve visit");
  const sh = must(SR.requestShiftChange(ROHAN, { type: "change", date: "2026-12-18", shiftId: "SH-2", reason: "Early train that day" }), "shift");
  must(SR.decideShiftChange(SNEHA, sh.id, "approve"), "approve shift");
  const box = JSON.parse(mem.get("officeos:attendance"));
  box.records = box.records.filter((r) => !(r.userId === ROHAN && r.date === "2026-12-07"));
  box.records.push({ id: "AT-9901", userId: ROHAN, date: "2026-12-07", checkIn: "09:30", checkOut: "21:00", mode: "office", source: "punch", originalCheckIn: null, originalCheckOut: null, history: [] });
  mem.set("officeos:attendance", JSON.stringify(box));
  must(OT.decideOvertimeItem(SNEHA, `OT:${ROHAN}:2026-12-07`, "approved"), "approve overtime");
  const it = DI.ensureDemoItPerson().record.id;
  const rq = must(IT.createRequest(PRIYA, { type: "password-reset", subjectPersonId: PRIYA, title: "Reset my password", details: "Locked out on the laptop." }), "it request");
  must(IT.assignRequest(AARAV, rq.id, it), "assign");
  must(IT.submitForApproval(it, rq.id, "Checked"), "submit");
  must(IT.approveRequest(AARAV, rq.id, "Checked and fine"), "approve it");
  fs.writeFileSync(OUTFILE, JSON.stringify({ before, store: snapshot(), info: {} }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "CVAIBKXZ";
const PORT = process.env.PORT ?? "9992";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-ad1.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const at = (day, h = 15, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const AUDIT = "system/audit-log.html", CATALOG = "system/report-catalog.html", REP = "reports/reports.html", CAL = "calendar/calendar.html", INBOX = "requests/approvals-inbox.html";
async function make(who, { width = 1280, height = 900, theme = "light", seed = FX.store } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("ad1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ad1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, seed]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, theme, width };
  await go(n, "auth/login.html");
  await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
  n.who = who;
}
async function go(n, page, query = "") {
  await n.t.goto(N + "/pages/" + page + query); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const has = async (t, sel) => (await t.locator(sel).count()) > 0;
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 450); };
const main = (t) => t.evaluate(() => document.querySelector("main").innerText);
const path_ = (t) => new URL(t.url()).pathname;
const search = async (t, q) => { const box = t.locator('.topbar__search input[type="search"]'); await box.click(); await box.fill(q); await sleep(t, 500); return t.evaluate(() => document.querySelector("#search-results")?.innerText ?? ""); };
const events = async (t) => (await store(t, "audit-trail")).events;
const grab = async (t, click) => { const [d] = await Promise.all([t.waitForEvent("download", { timeout: 15000 }), click()]); return fs.readFileSync(await d.path(), "utf8").replace(/^﻿/, "").trim().split("\r\n"); };
const heads = (t, id) => t.evaluate((i) => [...document.querySelectorAll(`#${i} thead th`)].map((h) => h.innerText.replace(/[▲▼]/g, "").replace(/^Sort by\s*/i, "").trim()), id);
const showRow = async (t, title, id) => { await t.getByPlaceholder("Find a report").fill(title); await sleep(t, 250); return t.locator(`tr[data-report="${id}"]`); };

if (ONLY.includes("C")) {
  console.log("\n--- C. The report catalog ---");
  const a = await make("admin"); await go(a, CATALOG);
  check("C1", "the Admin opens it from the sidebar's System group, with no back link", (await a.t.locator(`aside a[href$="${CATALOG}"]`).count()) === 1 && !(await has(a.t, ".ds-back, .ds-backlink")) && /Report catalog/.test(await main(a.t)));
  check("C2", "it says it can't widen a report", /can't widen it/.test(await a.t.locator("#cat-note").innerText()));
  let row = await showRow(a.t, "Overtime by person", "overtime");
  const text = await row.innerText();
  check("C3", "a row shows the group, the permission, who can run it today and when it last changed", /Attendance/.test(text) && /attendance:view-all/.test(text) && /Admin, HR Manager/.test(text) && /over their team/.test(text) && /Never/.test(text), text);
  await clip(a.t, "#cat-on-overtime");
  check("C4", "turning it off saves it and writes one row", (await store(a.t, "report-catalog-settings")).disabled.join() === "overtime" && (await events(a.t)).filter((e) => e.kind === "report-disabled").length === 1);
  check("C5", "the row says it was changed by the Admin", /Aarav Mehta/.test(await (await showRow(a.t, "Overtime by person", "overtime")).innerText()));
  await showRow(a.t, "Headcount", "headcount"); await clip(a.t, "#cat-star-headcount");
  check("C6", "recommended is a pressed star", (await a.t.getAttribute("#cat-star-headcount", "aria-pressed")) === "true" && (await store(a.t, "report-catalog-settings")).recommended.join() === "headcount");
  await a.t.fill("#cat-g-People", "Our people"); await a.t.locator('form[data-group="People"] button[type="submit"]').click(); await sleep(a.t);
  check("C7", "a group renamed is saved", (await store(a.t, "report-catalog-settings")).groupNames.People === "Our people");
  await as(a, "hr"); await go(a, REP);
  check("C8", "HR: the report is gone from the Reports page", !(await has(a.t, '[data-report="overtime"]')) && (await has(a.t, '[data-report="attendance-summary"]')));
  check("C9", "the group has its new name and the recommended report a star", (await texts(a.t, ".rep-card__module")).some((x) => /Our people/i.test(x)) /* RT4b: the groups are the sidebar's modules; a renamed group shows on its reports' cards */ && /Recommended/.test(await a.t.locator('[data-report="headcount"]').innerText()) && !/Recommended/.test(await a.t.locator('[data-report="attendance-summary"]').innerText()));
  check("C10", "and from the search: its name finds no report; another report is found", !/Overtime by person/.test(await search(a.t, "overtime by")) && /Attendance summary/.test(await search(a.t, "attendance summ")));
  await go(a, REP, "?id=overtime");
  check("C11", "its own address says it isn't available", /isn't available/.test(await main(a.t)) && !(await has(a.t, "#rep-export")));
  await go(a, CATALOG);
  check("C12", "HR has no catalog: the address is refused and the sidebar has no link", path_(a.t).endsWith("errors/403.html"), path_(a.t));
  await go(a, REP);
  check("C13", "no sidebar link to it for HR", (await a.t.locator(`aside a[href$="${CATALOG}"]`).count()) === 0);
  await as(a, "admin"); await go(a, CATALOG); await showRow(a.t, "Overtime by person", "overtime"); await clip(a.t, "#cat-on-overtime");
  await as(a, "hr"); await go(a, REP);
  check("C14", "turned on again it comes back", await has(a.t, '[data-report="overtime"]'));
  await a.ctx.close();
}

if (ONLY.includes("V")) {
  console.log("\n--- V. Report views and the export row ---");
  const n = await make("hr"); await go(n, REP, "?id=attendance-summary");
  const standard = await heads(n.t, "rep-table");
  await clip(n.t, "#rep-views");
  check("V1", "the dialog offers the report's own columns only", (await texts(n.t, "#rv-columns li .al-cols__pick")).join() === standard.join(), [await texts(n.t, "#rv-columns li .al-cols__pick"), standard]);
  await n.t.locator('#rv-columns li[data-col="department"] input').uncheck();
  const moveUp = async (label, times) => { for (let i = 0; i < times; i++) await n.t.getByRole("button", { name: `Move ${label} up` }).click(); };
  await moveUp("Late", 3);
  await n.t.fill("#rv-name", "Late first"); await n.t.selectOption("#rv-dialog select", "emp"); await clip(n.t, "#rv-save");
  const views = (await store(n.t, "report-views")).list;
  check("V2", "saved: columns in the chosen order, shared with Employee, no data in it", views.length === 1 && views[0].columns.join() === "late,person,present,halfDay,absent,onLeave" && views[0].shareWith === "emp" && !j(views).includes("Arjun"), j(views));
  check("V3", "the table follows it", (await heads(n.t, "rep-table")).join() === "Late,Person,Present,Half days,Absent,On leave", await heads(n.t, "rep-table"));
  const count = (await events(n.t)).filter((e) => e.kind === "report-exported").length;
  const csv = await grab(n.t, async () => { await n.t.click(".tx-btn--export"); await n.t.click("#rep-export"); }); await sleep(n.t);   /* RT4b: Export is the table's menu (Excel, PDF, CSV); its CSV is the report's own file */
  const rows = (await events(n.t)).filter((e) => e.kind === "report-exported");
  check("V4", "the CSV has the view's columns in that order", csv[0] === "Late,Person,Present,Half days,Absent,On leave", csv[0]);
  check("V5", "one export row: the report, the row count and the viewer", rows.length === count + 1 && rows.at(-1).actorId === PRIYA && rows.at(-1).detail === `report attendance-summary: ${csv.length - 1} rows`, j(rows.at(-1)));
  await as(n, "mgr"); await go(n, REP, "?id=attendance-summary");
  const opts = await texts(n.t, "#rep-filters select option");
  check("V6", "a manager (Employee role) sees the shared view, named with its owner", opts.some((o) => o === "Late first (from Priya Nair)"), j(opts));
  await n.t.getByLabel("View", { exact: true }).selectOption({ label: "Late first (from Priya Nair)" }); await sleep(n.t);
  const teamRows = await texts(n.t, "#rep-table tbody tr");
  check("V7", "using it they still see only their team", (await heads(n.t, "rep-table"))[0] === "Late" && teamRows.length > 0 && teamRows.every((r) => !/Priya Nair|Aarav Mehta|Kabir Shah/.test(r)) && /Your team/.test(await n.t.locator("#rep-filters").innerText()), j(teamRows));
  await clip(n.t, "#rep-views");
  check("V8", "a view that isn't theirs can't be changed or deleted: only a new one", !(await has(n.t, "#rv-delete")) && (await n.t.locator("#rv-save").innerText()) === "Save view");
  await n.t.keyboard.press("Escape"); await sleep(n.t, 500);
  await as(n, "emp"); await go(n, REP, "?id=attendance-summary");
  check("V9", "an employee who can't run it sees no view", /isn't available|403/.test(await main(n.t)) || path_(n.t).endsWith("403.html"), path_(n.t));
  await as(n, "hr"); await go(n, REP, "?id=attendance-summary");
  await n.t.getByLabel("View", { exact: true }).selectOption({ label: "Late first" }); await sleep(n.t);
  await clip(n.t, "#rep-views"); await clip(n.t, "#rv-delete");
  await n.t.locator('[role="alertdialog"] button').last().click(); await sleep(n.t, 600);
  check("V10", "the owner deletes it after confirming, and the table is standard again", (await store(n.t, "report-views")).list.length === 0 && (await heads(n.t, "rep-table")).join() === standard.join(), await heads(n.t, "rep-table"));
  await n.ctx.close();
}

if (ONLY.includes("A")) {
  console.log("\n--- A. The audit log ---");
  const n = await make("admin"); const before = (await events(n.t)).length;
  await go(n, AUDIT);
  const viewed = (await events(n.t)).filter((e) => e.kind === "audit-viewed");
  check("A1", "opening it writes one audit-viewed row with the filters and no result", viewed.length === 1 && viewed[0].actorId === AARAV && viewed[0].detail === "from 2026-12-09 to 2026-12-15" && (await events(n.t)).length === before + 1, j(viewed));
  check("A2", "the Admin's page: in the System group, no back link, and no limited note", (await n.t.locator(`aside a[href$="${AUDIT}"]`).count()) === 1 && !(await has(n.t, "#al-limited")) && !(await has(n.t, ".ds-back, .ds-backlink")) && !/being rebuilt/.test(await main(n.t)));
  check("A3", "columns: when, who, whom, action, detail", (await heads(n.t, "al-table")).slice(0, 5).join() === "When,Who,Whom it concerns,Action,Detail", await heads(n.t, "al-table"));
  check("A4", "the default is the last 7 days", (await n.t.locator('#al-filters select[id$="-preset"]').inputValue()) === "7d" && !/Designation changed/.test(await main(n.t)));
  await n.t.locator('#al-filters select[id$="-preset"]').selectOption(""); await sleep(n.t);
  check("A5", "all dates shows the older row, newest first, with pages", (await texts(n.t, "#al-table tbody tr")).length === 10 && (await has(n.t, ".pagination")) && !/Designation changed/.test((await texts(n.t, "#al-table tbody tr")).join()));
  await n.t.selectOption("#al-kind", "area:Admin"); await sleep(n.t);
  const adminRows = await texts(n.t, "#al-table tbody tr");
  check("A6", "kinds are grouped by area; an area can be chosen", (await n.t.locator("#al-kind optgroup").count()) > 2 && adminRows.length > 0 && adminRows.every((r) => /Admin/.test(r)), j(adminRows.slice(0, 2)));
  await n.t.selectOption("#al-kind", ""); await n.t.getByRole("searchbox", { name: "Words" }).fill("shown in full"); await sleep(n.t);
  check("A7", "the words search the action and the detail", (await texts(n.t, "#al-table tbody tr")).length === 1 && /Bank account shown in full\./.test(await main(n.t)));
  const open = n.t.locator("#al-table button.al-open").first();
  await open.focus(); await n.t.keyboard.press("Enter"); await sleep(n.t, 500);
  const panel = await n.t.locator("#al-panel").innerText();
  check("A8", "the panel opens by keyboard with the full row", /Priya Nair/.test(panel) && /Rohan Gupta/.test(panel) && /field-revealed/.test(panel) && /Bank account shown in full\./.test(panel), panel);
  await n.t.keyboard.press("Escape"); await sleep(n.t, 500);
  check("A9", "Esc closes it and focus goes back to the button", !(await has(n.t, "#al-panel")) && await n.t.evaluate(() => document.activeElement?.classList.contains("al-open")));
  await n.t.getByRole("button", { name: "Clear All" }).click(); await sleep(n.t);
  check("A10", "Clear All returns to the last 7 days", (await n.t.locator('#al-filters select[id$="-preset"]').inputValue()) === "7d");
  await n.t.getByRole("searchbox", { name: "Words" }).fill("experience letter"); await sleep(n.t);
  const exportsBefore = (await events(n.t)).filter((e) => e.kind === "audit-exported").length;
  const csv = await grab(n.t, async () => { await n.t.click("main .tx-btn--export"); await n.t.click("#al-export"); }); await sleep(n.t);   // ROUNDB: the menu's CSV
  const exported = (await events(n.t)).filter((e) => e.kind === "audit-exported");
  check("A11", "the CSV has the filtered rows and writes one audit-exported row", csv[0] === "When,Who,Whom it concerns,Action,Area,Detail" && csv.length === 2 && /Experience letter\./.test(csv[1]) && exported.length === exportsBefore + 1 && exported.at(-1).detail.startsWith("1 rows;"), j([csv, exported.at(-1)]));
  const card = await n.t.locator("#al-check").innerText();
  check("A12", "the log check card gives rows, first, last and days with none, and claims nothing", /Rows/.test(card) && /First/.test(card) && /Last/.test(card) && /Days with no rows/.test(card) && /not a check against tampering/.test(card), card);
  check("A13", "nothing on the page edits or deletes a row", !(await texts(n.t, "main button")).some((b) => /delete|edit|remove|clear log/i.test(b)), j(await texts(n.t, "main button")));
  await as(n, "hr"); await go(n, AUDIT);
  await n.t.locator('#al-filters select[id$="-preset"]').selectOption(""); await sleep(n.t);
  const hrKinds = await texts(n.t, "#al-kind option");
  check("A14", "HR sees the note and only rows about people: no Admin kinds", (await has(n.t, "#al-limited")) && !(await n.t.locator('#al-kind optgroup[label="Admin"]').count()) && !hrKinds.some((k) => /Region and overtime|Letter template/.test(k)) && !/Region changed/.test(await main(n.t)), j(hrKinds));
  check("A15", "HR may export", await has(n.t, "main .tx-btn--export"));   // ROUNDB: the table's one Export
  for (const who of ["fin", "mgr", "emp"]) { await as(n, who); await go(n, AUDIT); check(`A16-${who}`, `${who}: refused, with no audit-viewed row`, path_(n.t).endsWith("errors/403.html") && (await n.t.locator(`aside a[href$="${AUDIT}"]`).count()) === 0 && !(await events(n.t)).some((e) => e.kind === "audit-viewed" && e.actorId === WHO[who][1]), path_(n.t)); }
  await n.ctx.close();
}

if (ONLY.includes("I")) {
  console.log("\n--- I. The inbox counts every decided kind ---");
  const counted = async (who, seed) => { const n = await make(who, { seed }); await go(n, INBOX); const v = await n.t.evaluate(() => [...document.querySelectorAll(".stat")].map((s) => [s.querySelector(".stat__label")?.innerText.trim(), s.querySelector(".stat__value")?.innerText.trim()])); await n.ctx.close(); return Number(v.find(([l]) => /approved this week/i.test(l))?.[1]) || 0; };
  for (const [n, who, label, add] of [["I1", "mgr", "a visit, a shift change and overtime", 3], ["I2", "hr", "a profile change", 1], ["I3", "admin", "an IT request", 1]]) {
    const b = await counted(who, FX.before), a = await counted(who, FX.store);
    check(n, `approved this week counts ${label} (${add} more than before them)`, a - b === add, `${b} -> ${a}`);
  }
}

const contrastOf = (t, sel) => t.evaluate((s) => {
  const rgba = (c) => { const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/); if (m) return [m[1] * 255, m[2] * 255, m[3] * 255]; return (c.match(/[\d.]+/g) ?? [0, 0, 0]).slice(0, 3).map(Number); };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const btn = document.querySelector(s), num = btn?.querySelector(".cd-cell__num") ?? btn;
  if (!num) return 0;
  const a = lum(rgba(getComputedStyle(num).color)), b = lum(rgba(getComputedStyle(btn).backgroundColor));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}, sel);
if (ONLY.includes("B")) {
  console.log("\n--- B. The calendar's today number ---");
  for (const theme of ["light", "dark"]) {
    const n = await make("hr", { theme }); await go(n, CAL);
    const r = await contrastOf(n.t, '.cd-cell[data-today="1"] .cd-cell__btn');
    check(`B-${theme}`, `today's number is at least 4.5:1 in ${theme} (${r.toFixed(2)})`, r >= 4.5, r);
    await n.ctx.close();
  }
}

if (ONLY.includes("K")) {
  console.log("\n--- K. Keyboard and phone ---");
  const n = await make("admin", { width: 412 }); await go(n, CATALOG);
  check("K1", "the catalog does not scroll the page sideways at 412", !(await sideways(n.t)));
  await showRow(n.t, "Headcount", "headcount");
  await n.t.focus("#cat-on-headcount"); await n.t.keyboard.press("Space"); await sleep(n.t);
  check("K2", "a switch works from the keyboard", (await store(n.t, "report-catalog-settings")).disabled.includes("headcount"));
  await go(n, AUDIT);
  check("K3", "the log does not scroll the page sideways at 412; its table scrolls inside its own container or draws cards", !(await sideways(n.t)) && await n.t.evaluate(() => { const w = document.querySelector("#al-table")?.closest(".table-wrap"); return Boolean(w) && ["auto", "scroll", "visible"].includes(getComputedStyle(w).overflowX); }));
  await go(n, REP, "?id=headcount");
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [], dim = new Map();
  const weak = (t) => t.evaluate(() => {
    const rgba = (c) => { const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/); if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : +m[4]]; const n = (c.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), out = [];
    const seen = (n) => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) {
      const e = x.parentElement, s = getComputedStyle(e), r = e.getBoundingClientRect();
      if (!x.textContent.trim() || s.visibility === "hidden" || r.width < 2 || r.height < 2 || e.closest(".al-sr, .visually-hidden, option, optgroup, script, style, :disabled, [aria-disabled='true']")) continue;
      const stack = []; let skip = false; for (let b = e; b; b = b.parentElement) { const bs = getComputedStyle(b); if (bs.backgroundImage !== "none") { skip = true; break; } const c = rgba(bs.backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] === 1) break; }
      if (skip) continue;
      const bg = stack.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]), fg = over(rgba(s.color), bg), a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size = parseFloat(s.fontSize), min = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < min - 0.01) out.push(`${x.textContent.trim().slice(0, 40)} ${ratio.toFixed(2)} (${e.className || e.tagName})`);
    } };
    for (const n of document.querySelectorAll("main, [role=dialog]")) seen(n);
    return [...new Set(out)];
  });
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    const snap = async (n, name, full = true) => { await SHOT(n.t, `x-${name}-${tag}`, full); shots.push([`${name}-${tag}`, !(await sideways(n.t))]); const w = await weak(n.t); if (w.length) dim.set(`${name}-${tag}`, w); };
    const n = await make("admin", { width, theme });
    await go(n, CATALOG); await showRow(n.t, "Headcount", "headcount"); await clip(n.t, "#cat-star-headcount"); await n.t.getByPlaceholder("Find a report").fill(""); await sleep(n.t); await snap(n, "catalog");
    await go(n, REP); await snap(n, "reports");
    await go(n, REP, "?id=attendance-summary"); await snap(n, "report-run"); await clip(n.t, "#rep-views"); await snap(n, "views-dialog", false);
    await n.t.keyboard.press("Escape"); await sleep(n.t, 500);
    await go(n, AUDIT); await snap(n, "audit");
    await clip(n.t, "#al-table button.al-open"); await snap(n, "audit-panel", false);
    await go(n, CAL); await snap(n, "calendar");
    await as(n, "hr"); await go(n, AUDIT); await snap(n, "audit-hr");
    await go(n, INBOX); await snap(n, "inbox");
    await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 36 && shots.every((s) => s[1]), j([shots.length, ...shots.filter((s) => !s[1]).map((s) => s[0])]));
  check("X2", "every text on them reaches its contrast (4.5, large text 3)", dim.size === 0, j([...dim]).slice(0, 560));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nad1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);