// CD1's harness (bundled Chromium, headless): calendar, directory, org chart, search and reports on screen, read by meaning (words, attributes,
// what the stores hold after a press, the exported file), never by pixels. usage: node cd1.mjs <app dist> <repo root> <shots dir>   [ONLY=CDOSRXZ]
// The data is made by the repo's own data layer in a child process (node cd1.mjs --fixture <repo root> <file>) and put in the browser's storage
// before the app loads. IST; the clock is fixed at Fri 11 Dec 2026 15:00.
//   C  Calendar: month grid, a teammate's leave only as Away (employee), the type for the manager, layers, the day panel, the keys, the birthday
//      switch (HR), the 412 list by day
//   D  Directory: no personal detail on screen, no inactive person or HR filters or export for an employee; HR's export file, include inactive;
//      "Reports to" opens the manager's card; the profile link only where it may open
//   O  Org chart: levels 1 and 2 open, the rest collapsed; the keys; the search expands the way and highlights; my line; expand all
//   S  Search: groups (People, Pages, My requests, For approval, Employees), nothing the person may not open, keys, recent searches per person
//   R  Reports: the list by permission, a run with filters, the result table, the CSV, saved filters, a page an employee may not open
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-11";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105", VIKRAM = "EMP-1088";
// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(VIEW, 15);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), LV = await imp("data/leave-store.js"), TR = await imp("data/travel.js"), VS = await imp("data/visits-store.js"), LT = await imp("data/letters.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
  const leave = (id, type, from, to, reason) => must(LV.applyLeave(id, { type, from, to, reason, duration: "full" }), `leave ${id}`);
  const a = leave(ROHAN, "casual", "2026-12-14", "2026-12-15", "Family event");
  must(LV.decideLeave(a.id, SNEHA, "emp", "approve"), "a1"); must(LV.decideLeave(a.id, PRIYA, "hr", "approve"), "a2");
  leave(ROHAN, "sick", "2026-12-16", "2026-12-16", "Medical appointment");   // pending: waits for Sneha
  const t = must(TR.requestTrip(ROHAN, { purpose: "Client audit in Pune", from: "Gurugram", to: "Pune", start: "2026-12-21", end: "2026-12-22", mode: "train", lines: { travel: 3000, stay: 4000, allowance: 1500 } }, VIEW), "trip");
  must(TR.decideTrip(t.id, SNEHA, "approve", "", VIEW), "trip ok");
  const vb = VS.readBox();
  vb.visits.push({ id: "VS-1", personId: ROHAN, kind: "client", siteName: "Acme Corp, Noida", address: "Sector 62", purpose: "Demo", fromDate: "2026-12-23", toDate: "2026-12-23", dates: ["2026-12-23"], status: "approved", days: {}, history: [] });
  VS.writeBox(vb);
  must(S.updateUser(AARAV, ROHAN, { dob: "14 Dec 1994" }), "dob");
  must(S.updateOwnContact(ARJUN, ARJUN, { phone: "+91 90000 11111", personalEmail: "arjun.private@gmail.com", address: "12 Hidden Lane, Delhi 110001", city: "Delhi" }), "contact");
  // a chain under Vikram, so the chart has levels 3 and 4
  let prev = VIKRAM; const ids = [];
  for (const [n, nm] of [["1", "Chandra Lead"], ["2", "Dev Mehra"], ["3", "Esha Pillai"]]) {
    const id = must(S.addUser(AARAV, { name: nm, email: `c${n}@northwind.com`, department: "OPS", designation: "Store Keeper", role: "emp", dateOfJoining: "3 Dec 2026", reportingManagerId: prev }), nm).id; ids.push(id); prev = id;
  }
  const tpl = (LT.ensureDefaultTemplates(PRIYA), LT.letterTemplates({ activeOnly: true })[0].id);
  must(LT.issueLetter(PRIYA, ARJUN, tpl, "", VIEW), "letter");
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), info: { chain: ids } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "CDOSRXZ";
const PORT = process.env.PORT ?? "9978";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-base.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const [CHANDRA, DEV, ESHA] = FX.info.chain;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], ananya: ["Ananya Iyer", ANANYA] };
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
const body = (t) => t.evaluate(() => document.body.innerText);
const at = (day, h = 15, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const CAL = "calendar/calendar.html", DIR = "users/directory.html", ORG = "users/org-chart.html", REP = "reports/reports.html";

async function make(who, { width = 1280, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("cd1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("cd1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("collapsed"));
  }, [theme, FX.store]);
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
}
async function go(n, page, query = "") {
  await n.t.goto(N + "/pages/" + page + query); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
const chips = (t, date) => t.evaluate((d) => [...document.querySelectorAll(`.cd-cell[data-date="${d}"] .cd-chip`)].map((c) => c.textContent.trim()), date);
const sidebarLinks = (t) => t.evaluate(() => [...document.querySelectorAll(".nav__item")].map((a) => a.textContent.trim()));
const typeSearch = async (t, text) => { const box = t.locator('.topbar__search input[type="search"]'); await box.click(); await box.fill(text); await sleep(t, 400); };
const options = (t) => t.evaluate(() => [...document.querySelectorAll("#search-results [role=option], #search-results .dropdown__label")].map((e) => `${e.dataset.group ? "# " : ""}${e.textContent.trim()}`));

if (ONLY.includes("C")) {
  console.log("\n--- C. Calendar ---");
  let n = await make("emp");
  await go(n, CAL);
  const items = await sidebarLinks(n.t);
  check("C1", "Calendar is in the sidebar for an employee and is the page they opened (no back link, no breadcrumb)", items.includes("Calendar") && (await n.t.locator(".ds-back, .ds-breadcrumb").count()) === 0 && (await n.t.title()).includes("Calendar"), j(items));
  check("C2", "December 2026 is drawn; today (11) is marked; the layers are chips and the birthday layer is not offered while the switch is off", (await n.t.locator("#cal-title").innerText()) === "December 2026" && (await n.t.locator('.cd-cell[data-today="1"]').getAttribute("data-date")) === "2026-12-11" && (await n.t.locator(".cd-layer").count()) === 6 /* EN1 (behaviour; was 5: the Events layer) */ && (await n.t.locator('.cd-layer[data-layer="birthday"]').count()) === 0);
  check("C3", "a teammate's leave shows only as \"Rohan: Away\" on 14 and 15 Dec; the type, the reason and the pending request are nowhere on the page", j(await chips(n.t, "2026-12-14")) === j(["Rohan: Away"]) && j(await chips(n.t, "2026-12-15")) === j(["Rohan: Away"]) && (await chips(n.t, "2026-12-16")).length === 0 && !/casual|sick|Medical|Family/i.test(await n.t.locator("#cal-panel").innerText()));
  check("C4", "a trip and a visit of a teammate: \"On a trip\", \"Out of office\"; no city, purpose or site on the page; the holiday is there", j(await chips(n.t, "2026-12-21")) === j(["Rohan: On a trip"]) && j(await chips(n.t, "2026-12-23")) === j(["Rohan: Out of office"]) && (await chips(n.t, "2026-12-25")).includes("Christmas") && !/Pune|Acme|audit/.test(await n.t.locator("#cal-panel").innerText()));
  check("C5", "the weekly off of the region is on Sundays", (await chips(n.t, "2026-12-13")).includes("Weekly off"));
  await n.t.click('.cd-layer[data-layer="leave"]'); await sleep(n.t, 200);
  const off = await chips(n.t, "2026-12-14");
  await n.t.click('.cd-layer[data-layer="leave"]'); await sleep(n.t, 200);
  check("C6", "a layer chip toggles its items (aria-pressed false hides Leave, true brings it back)", off.length === 0 && (await chips(n.t, "2026-12-14")).length === 1);
  await n.t.click('.cd-cell[data-date="2026-12-14"] .cd-cell__btn'); await sleep(n.t, 300);
  const panel = await n.t.locator("#cal-day").innerText();
  check("C7", "a day opens a small panel listing that day's items; Escape closes it", /Monday, 14 Dec 2026/.test(panel) && /Rohan: Away/.test(panel) && !/casual/i.test(panel));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  check("C8", "Escape closed the panel", (await n.t.locator("#cal-day").count()) === 0);
  await n.t.locator('.cd-cell[data-date="2026-12-11"] .cd-cell__btn').focus();
  await n.t.keyboard.press("ArrowRight"); await n.t.keyboard.press("ArrowDown");
  const focused = await n.t.evaluate(() => document.activeElement?.closest(".cd-cell")?.dataset.date);
  await n.t.keyboard.press("Enter"); await sleep(n.t, 250);
  check("C9", "keys: arrows move the day (right a day, down a week: 12 then 19 Dec) and Enter opens its panel", focused === "2026-12-19" && /Saturday, 19 Dec 2026/.test(await n.t.locator("#cal-day").innerText()), focused);
  await n.t.keyboard.press("Escape");
  await n.t.click("#cal-next"); await sleep(n.t, 250);
  check("C10", "Next month: January 2027; Today comes back", (await n.t.locator("#cal-title").innerText()) === "January 2027" && (await n.t.click("#cal-today"), await sleep(n.t, 200), (await n.t.locator("#cal-title").innerText()) === "December 2026"));
  await n.t.getByRole("radio", { name: "Week" }).click(); await sleep(n.t, 250);
  check("C11", "Week view shows seven days", (await n.t.locator(".cd-cell").count()) === 7 && /Dec/.test(await n.t.locator("#cal-title").innerText()));
  check("C12", "an employee has no Everyone choice and no birthday switch", !(await n.t.locator("#cal-panel select option", { hasText: "Everyone" }).count()) && (await n.t.locator("#cal-birthdays").count()) === 0);
  await n.ctx.close();
  n = await make("mgr");
  await go(n, CAL);
  check("C13", "the manager sees the type and, as an approver, the pending request flagged Pending; WFH and the trip's purpose in the panel", (await chips(n.t, "2026-12-14")).includes("Rohan: Casual leave") && (await chips(n.t, "2026-12-16")).some((c) => /Sick leave/.test(c) && /Pending/.test(c)) && (await chips(n.t, "2026-12-21")).includes("Rohan: Trip to Pune"));
  await n.ctx.close();
  n = await make("hr");
  await go(n, CAL);
  check("C14", "HR has Everyone and the company switch; turning it on (audited) shows birthdays and the 4 year anniversary... never an age", (await n.t.locator("#cal-birthdays").count()) === 1 && (await n.t.locator("#cal-panel select option", { hasText: "Everyone" }).count()) === 1);
  await n.t.locator("#cal-panel select").selectOption("everyone"); await sleep(n.t, 300);
  await n.t.locator("#cal-birthdays").check(); await sleep(n.t, 400);
  const bchips = await chips(n.t, "2026-12-14");
  check("C15", "birthdays on: a Birthday chip on 14 Dec for Rohan, the layer chip appears, audited; HR sees the type", bchips.includes("Rohan: Birthday") && (await n.t.locator('.cd-layer[data-layer="birthday"]').count()) === 1 && ((await store(n.t, "audit-trail"))?.events ?? []).some((e) => e.kind === "calendar-setting-changed") && (await store(n.t, "calendar-settings"))?.showBirthdays === true && !/1994/.test(await n.t.locator("#cal-panel").innerText()), j(bchips));
  await n.ctx.close();
  n = await make("emp", { width: 412 });
  await go(n, CAL);
  check("C16", "at 412 the calendar is a list by day (no grid), with Away for the teammate, and no sideways scroll", (await n.t.locator("#cal-list").count()) === 1 && (await n.t.locator(".cd-grid").count()) === 0 && /Rohan: Away/.test(await n.t.locator("#cal-list").innerText()) && !(await sideways(n.t)));
  await n.ctx.close();
}

if (ONLY.includes("D")) {
  console.log("\n--- D. Directory ---");
  let n = await make("emp");
  await go(n, DIR);
  const text = await body(n.t);
  check("D1", "Directory is in the sidebar's People group for an employee; it lists active people with name, role, department, office, manager and work email", (await sidebarLinks(n.t)).includes("Directory") && /Rohan Gupta/.test(text) && /rohan\.gupta@northwind\.com/.test(text) && /Sneha Rao/.test(text));
  check("D2", "no personal detail on screen: not the personal phone or email, address, date of birth, bank or ID (even Arjun's own)", !/90000 11111|arjun\.private|Hidden Lane|110001|1994|Aadhaar|IFSC/i.test(text));
  check("D3", "an employee sees no inactive person, no Include inactive, no Employment type filter, no Export", !/Divya/.test(text) && (await n.t.locator("#dir-inactive").count()) === 0 && !(await n.t.getByText("Employment type").count()) && (await n.t.locator("#dir-export").count()) === 0);
  await n.t.fill('.ds-field--search input', "senior"); await sleep(n.t, 300);
  check("D4", "search narrows the table (one person: the senior engineer)", (await n.t.locator("#dir-table tbody tr").count()) === 1);
  await n.t.fill('.ds-field--search input', ""); await sleep(n.t, 200);
  await n.t.locator('[data-manager="' + SNEHA + '"]').first().click(); await sleep(n.t, 300);
  check("D5", "\"Reports to\" opens the manager's card; an employee gets no link to a profile", (await n.t.locator("#dir-card").innerText()).includes("Sneha Rao") && (await n.t.locator("#dir-profile").count()) === 0 && n.t.url().includes(`person=${SNEHA}`));
  await n.ctx.close();
  n = await make("hr");
  await go(n, DIR);
  check("D6", "HR has Include inactive, the Employment type filter and Export CSV; Divya appears only when asked", (await n.t.locator("#dir-inactive").count()) === 1 && (await n.t.getByText("Employment type").count()) > 0 && (await n.t.locator("main .tx-btn--export").count()) === 1 /* ROUNDB: one Export, the table's menu (its CSV is #dir-export) */ && !/Divya/.test(await body(n.t)));
  await n.t.locator("#dir-inactive").check(); await sleep(n.t, 300);
  check("D7", "Include inactive shows Divya with the Inactive pill", /Divya Menon/.test(await body(n.t)) && /Inactive/.test(await body(n.t)));
  await n.t.locator("#dir-inactive").uncheck(); await sleep(n.t, 200);
  const [dl] = await Promise.all([n.t.waitForEvent("download"), (async () => { await n.t.click("main .tx-btn--export"); await n.t.click("#dir-export"); })()]);   // ROUNDB: the menu's CSV
  const file = fs.readFileSync(await dl.path(), "utf8");
  check("D8", "the export is a CSV with the directory's columns in order and no personal detail", dl.suggestedFilename() === "directory.csv" && file.replace(/^﻿/, "").split("\r\n")[0] === "Name,Designation,Department,Office,Reports to,Work email,Work phone,Employment type,Status" /* OX1 (behaviour; was without Work phone) */ && !/90000 11111|arjun\.private|Hidden Lane/.test(file));
  await n.t.locator('[data-person="' + ROHAN + '"]').first().click(); await sleep(n.t, 300);
  check("D9", "HR's card links to the profile (a person HR may open)", (await n.t.locator("#dir-profile").count()) === 1 && /user-profile\.html\?id=EMP-1042/.test((await n.t.locator("#dir-profile").getAttribute("href")) ?? ""));
  await n.ctx.close();
}

if (ONLY.includes("O")) {
  console.log("\n--- O. Org chart ---");
  let n = await make("emp");
  await go(n, ORG);
  const vis = () => n.t.evaluate(() => [...document.querySelectorAll('[role="treeitem"]')].filter((e) => !e.closest(".is-collapsed")).map((e) => e.dataset.id));
  const v0 = await vis();
  check("O1", "Org chart is in People; levels 1 and 2 show (Vikram and Chandra), deeper levels (Dev, Esha) are collapsed", (await sidebarLinks(n.t)).includes("Org chart") && v0.includes(VIKRAM) && v0.includes(CHANDRA) && !v0.includes(DEV) && !v0.includes(ESHA) && v0.includes(ROHAN), j(v0));
  check("O2", "a box has the name, designation, department and a count of direct reports; nothing personal", /Chandra Lead/.test(await body(n.t)) && /1 report/.test(await n.t.locator(`[data-id="${CHANDRA}"]`).innerText()) && /Store Keeper/.test(await n.t.locator(`[data-id="${CHANDRA}"]`).innerText()) && !/@|90000|1994/.test(await n.t.locator("#org-tree").innerText()));
  await n.t.locator(`[data-id="${CHANDRA}"]`).focus();
  await n.t.keyboard.press("ArrowRight"); await sleep(n.t, 150);
  check("O3", "keys: Right opens Chandra (Dev shows), Down moves to Dev, Left (closed) goes up to Chandra", (await vis()).includes(DEV) && (await (async () => { await n.t.keyboard.press("ArrowDown"); return n.t.evaluate(() => document.activeElement.dataset.id); })()) === DEV && (await (async () => { await n.t.keyboard.press("ArrowLeft"); return n.t.evaluate(() => document.activeElement.dataset.id); })()) === CHANDRA);
  await n.t.keyboard.press("ArrowLeft"); await sleep(n.t, 150);
  check("O4", "Left on an open node closes it (Dev hides again)", !(await vis()).includes(DEV));
  await n.t.fill('.ds-field--search input', "esha"); await sleep(n.t, 300);
  check("O5", "the search expands the way to Esha and highlights her (and says how many matches)", (await vis()).includes(ESHA) && (await n.t.locator(`[data-id="${ESHA}"][data-match="1"]`).count()) === 1 && /1 match/.test(await n.t.locator("#org-found").innerText()));
  await n.t.fill('.ds-field--search input', "zzzz"); await sleep(n.t, 250);
  check("O6", "no match says No results", /No results/.test(await n.t.locator("#org-found").innerText()));
  await n.t.fill('.ds-field--search input', ""); await sleep(n.t, 200);
  await n.t.locator("#org-mine").check(); await sleep(n.t, 300);
  const mine = await vis();
  check("O7", "Show only my line: Arjun, his manager Sneha and nobody else (Rohan, Vikram are gone)", j(mine.sort()) === j([ARJUN, SNEHA].sort()), j(mine));
  await n.t.locator("#org-mine").uncheck(); await n.t.click("#org-expand"); await sleep(n.t, 250);
  check("O8", "Expand all opens everything; Collapse all closes it", (await vis()).includes(ESHA) && (await (async () => { await n.t.click("#org-collapse"); await sleep(n.t, 200); return (await vis()).includes(ROHAN) === false; })()));
  await n.ctx.close();
  n = await make("emp", { width: 412 });
  await go(n, ORG);
  check("O9", "at 412 it is an indented list, no sideways scroll", (await n.t.locator("#org-tree").count()) === 1 && !(await sideways(n.t)));
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Search ---");
  let n = await make("emp");
  await go(n, "dashboard/employee.html");
  await typeSearch(n.t, "rohan");
  const o1 = await options(n.t);
  check("S1", "People: typing a name lists the group heading and the person; the match is highlighted", o1[0] === "# People" && /Rohan Gupta/.test(o1[1]) && (await n.t.locator("#search-results mark").count()) > 0, j(o1));
  await typeSearch(n.t, "calendar");
  const o2 = await options(n.t);
  check("S2", "Pages: a page the person may open is found by name, under its heading", o2.includes("# Pages") && o2.some((x) => /^Calendar/.test(x)), j(o2));
  await typeSearch(n.t, "reports");
  check("S3", "a page the person may NOT open (Reports for an employee) is not found, not even as a title", !(await options(n.t)).some((x) => /^Reports/.test(x)) && !(await options(n.t)).some((x) => /Headcount|Payroll run|Roles/.test(x)));
  await typeSearch(n.t, "divya");
  check("S4", "Employees (HR only): an employee gets \"No results\" for an inactive person", (await options(n.t)).join() === "No results", j(await options(n.t)));
  await typeSearch(n.t, "letter");
  const o4 = await options(n.t);
  check("S5", "My requests: the letter issued to this person is found; nothing of anyone else's", o4.includes("# My requests") && o4.some((x) => /A letter issued to me/.test(x)), j(o4));
  await typeSearch(n.t, "sick");
  check("S6", "For approval: Arjun (no one to decide) gets none of Rohan's leave", !(await options(n.t)).includes("# For approval") && !(await options(n.t)).some((x) => /Rohan/.test(x)), j(await options(n.t)));
  await n.t.keyboard.press("ArrowDown"); await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  check("S7", "Escape closes the list", (await n.t.locator("#search-results").getAttribute("hidden")) !== null);
  await typeSearch(n.t, "rohan");
  await n.t.keyboard.press("ArrowDown"); await n.t.keyboard.press("Enter"); await sleep(n.t, 600);
  check("S8", "arrows and Enter open a result (Rohan: the directory, as the profile is not Arjun's to open)", /directory\.html\?q=Rohan/.test(n.t.url()), n.t.url());
  const recent = await store(n.t, `search-recent:${ARJUN}`);
  check("S9", "the search is kept as a recent search for this person only", j(recent?.list) === j(["rohan"]) && (await store(n.t, `search-recent:${SNEHA}`)) === null);
  await n.t.locator('.topbar__search input[type="search"]').click(); await sleep(n.t, 300);
  const o5 = await options(n.t);
  check("S10", "an empty box offers the recent searches and Clear; Clear empties them", o5[0] === "# Recent searches" && o5.some((x) => /^rohan/.test(x)) && o5.includes("Clear recent searches"), j(o5));
  await n.t.locator("#search-results a[data-kind=clear]").click(); await sleep(n.t, 300);
  check("S11", "Clear recent searches removes only this person's list", (await store(n.t, `search-recent:${ARJUN}`)) === null);
  await n.t.keyboard.press("Escape"); await n.t.locator("body").click({ position: { x: 5, y: 400 } });
  await n.t.keyboard.press("Control+k"); await sleep(n.t, 200);
  check("S12", "Ctrl+K focuses the search", (await n.t.evaluate(() => document.activeElement?.closest(".topbar__search") !== null)));
  await n.ctx.close();
  n = await make("mgr");
  await go(n, "dashboard/employee.html");
  await typeSearch(n.t, "sick");
  const o6 = await options(n.t);
  check("S13", "For approval: the manager finds the sick leave request waiting for them", o6.includes("# For approval") && o6.some((x) => /Sick leave.*from Rohan Gupta/.test(x)), j(o6));
  await n.ctx.close();
  n = await make("hr");
  await go(n, "dashboard/hr.html");
  await typeSearch(n.t, "divya");
  const o7 = await options(n.t);
  check("S14", "HR: Employees finds the inactive person with the id; Letters finds a letter by person", o7.includes("# Employees") && o7.some((x) => /EMP-1061, inactive/.test(x)) && (await (async () => { await typeSearch(n.t, "arjun"); return (await options(n.t)).includes("# Letters"); })()), j(o7));
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Reports ---");
  let n = await make("emp");
  await go(n, REP);
  check("R1", "an employee has no Reports in the sidebar and the page sends them to the 403 page", !(await sidebarLinks(n.t)).includes("Reports") && /403/.test(n.t.url()), n.t.url());
  await n.ctx.close();
  n = await make("mgr");
  await go(n, REP);
  const cards = await n.t.evaluate(() => [...document.querySelectorAll(".cd-report")].map((a) => a.dataset.report));
  check("R2", "a manager sees the seven team reports, grouped, each marked Your team", j([...cards].sort()) === j([   /* RT4b: grouped by the sidebar's modules (in its order); a title carries its count */"training-status", "goal-progress", "oneonone-cadence", "review-completion" /* PM2 (behaviour: their team's manager reviews, counts) */, "attendance-summary", "overtime", "leave-balances"].sort()) /* PM1 (behaviour: goals and 1:1s of their team) */ /* HD1 (behaviour: Training status is a team report too) */ && (await n.t.locator(".cd-report__scope", { hasText: "Your team" }).count()) === 7 && (await sidebarLinks(n.t)).includes("Reports"));
  await go(n, REP, "?id=attendance-summary");
  await sleep(n.t, 300);
  const rows = await n.t.locator("#rep-table tbody tr").count();
  const t = await n.t.locator("#rep-table").innerText();
  check("R3", "the run page: filters, a result table with only the team (Rohan, Arjun), Export CSV and Save", rows === 2 && /Rohan Gupta/.test(t) && /Arjun Kapoor/.test(t) && !/Aarav|Priya|Ananya/.test(t) && (await n.t.locator(".tx-btn--export").count()) === 1 /* RT4b: Export is the table's menu (Excel, PDF, CSV); its CSV is the report's own file */ && (await n.t.locator("#rep-save").count()) === 1 && (await n.t.locator(".ds-back, .ds-breadcrumb").count()) === 0, t.slice(0, 200));
  await n.t.fill("#rep-from", "2026-12-02"); await sleep(n.t, 300);
  await n.t.click("#rep-save"); await sleep(n.t, 300);
  check("R4", "Save these filters stores them for this person only", (await store(n.t, `report-filters:${SNEHA}`))?.byReport?.["attendance-summary"]?.from === "2026-12-02" && (await store(n.t, `report-filters:${PRIYA}`)) === null);
  await go(n, REP, "?id=attendance-summary");
  check("R5", "reopening the report uses the saved filters", (await n.t.inputValue("#rep-from")) === "2026-12-02");
  await go(n, REP, "?id=headcount");
  check("R6", "a report the person may not run says so (no table), never runs", (await n.t.locator("#rep-table").count()) === 0 && /isn't available to you/.test(await body(n.t)));
  await n.ctx.close();
  n = await make("hr");
  await go(n, REP);
  const groups = await n.t.evaluate(() => [...document.querySelectorAll(".cd-group__title")].map((e) => [...e.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join("").trim()));   /* RT4b: grouped by the sidebar's modules (in its order); a title carries its count */
  check("R7", "HR's list is grouped by module: Home, Me, People, Time, Assets and IT, Help, Reports, Setup", j(groups) === j(["Home", "Me", "People", "Company", "Time", "Assets and IT", "Help", "Reports", "Setup"]) /* NAV-FIX 1: Masters is Setup's first item (was a group of its own) */ /* RD2 addendum: the sidebar's Company and Help groups */ /* FT1 (behaviour; was People, Attendance, Leave, Documents: the FT1 catalog reports, react/ft1.mjs) */, j(groups));
  await go(n, REP, "?id=headcount");
  await n.t.click(".tx-btn--export");   /* RT4b: Export is the table's menu (Excel, PDF, CSV); its CSV is the report's own file */
  const [dl] = await Promise.all([n.t.waitForEvent("download"), n.t.click("#rep-export")]);
  const file = fs.readFileSync(await dl.path(), "utf8");
  check("R8", "Export CSV: the report's columns in order, one row per result", dl.suggestedFilename() === "headcount.csv" && file.replace(/^﻿/, "").split("\r\n")[0] === "By,Value,People" && file.split("\r\n").length > 5);
  await n.ctx.close();
  n = await make("fin");
  await go(n, REP);
  check("R9", "Finance sees the Pay group", (await n.t.evaluate(() => [...document.querySelectorAll(".cd-group__title")].map((e) => [...e.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join("").trim()))).includes("Pay"));   /* RT4b: grouped by the sidebar's modules (in its order); a title carries its count */
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    let n = await make("emp", { width, theme });
    await go(n, CAL);
    if (width === 1280) { await n.t.click('.cd-cell[data-date="2026-12-14"] .cd-cell__btn'); await sleep(n.t, 300); }
    await SHOT(n.t, `x-calendar-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, ORG); await n.t.fill('.ds-field--search input', "esha"); await sleep(n.t, 300);
    await SHOT(n.t, `x-orgchart-${tag}`); shots.push(!(await sideways(n.t)));
    if (width === 1280) { await go(n, "dashboard/employee.html"); await typeSearch(n.t, "rohan"); await SHOT(n.t, `x-search-${tag}`, false); shots.push(!(await sideways(n.t))); }
    await n.ctx.close();
    n = await make("hr", { width, theme });
    await go(n, DIR); await SHOT(n.t, `x-directory-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, REP); await SHOT(n.t, `x-reports-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, REP, "?id=headcount"); await sleep(n.t, 300); await SHOT(n.t, `x-report-run-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 22 && shots.every(Boolean), j(shots));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\ncd1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);