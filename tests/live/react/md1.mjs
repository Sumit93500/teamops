// MD1's harness (bundled Chromium, headless): the Master data page: Lists, Data quality and Seed pack, read by meaning (words, attributes, what the stores hold
// after a press), never by pixels. Shots go to the shots dir for the by-eye review.
// usage: node md1.mjs <app dist> <repo root> <shots dir>   [ONLY=GLEDIQSKVX]
// The data is made by the repo's own data layer in a child process (node md1.mjs --fixture <repo root> <file>) and put in the browser's storage before the
// app loads. Today is Thursday 17 December 2026 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-17";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", DIVYA = "EMP-1061", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(VIEW);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), MD = await imp("data/master-data.js");
  const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r; };
  S.getAllUsers();
  // QA-FIX2 (D6, fixture): the demo now seeds grades G1-G6 with their designation links and notice days (data/grade-seed.js, checked in
  // qafix2.mjs); these checks add, link and delete grades from none, so they start from the empty stores as before
  localStorage.setItem("officeos:md-grades", JSON.stringify({ version: 1, next: 1, list: [], retired: [] }));
  localStorage.setItem("officeos:md-designation-grades", JSON.stringify({ version: 1, map: {}, history: [] }));
  localStorage.setItem("officeos:notice-by-grade", JSON.stringify({ version: 1, map: {}, history: [] }));
  must(MD.addEntry(AARAV, "cost-centres", { code: "CC-100", label: "Head office spend" }), "cc");
  must(MD.addEntry(PRIYA, "grades", { code: "GR-1", label: "Grade one", level: 1, bandMin: 300000, bandMax: 500000 }), "g1");
  must(MD.addEntry(PRIYA, "grades", { code: "GR-2", label: "Grade two", level: 2, bandMin: 500000, bandMax: 800000 }), "g2");
  must(MD.changeEntry(PRIYA, "designations", "TEAM-LEAD", { gradeId: "GR-2" }), "link");
  must(MD.addEntry(PRIYA, "departments", { code: "MKT", label: "Marketing" }), "mkt");
  must(MD.addEntry(PRIYA, "departments", { code: "BRD", label: "Brand", parentCode: "MKT" }), "brd");
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem) }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "GLEDIQSKVX";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-md1.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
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
const PAGE = "system/master-data.html", HOME = "account/my-profile.html";
async function make(who, { width = 1280, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("md1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("md1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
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
const events = async (t) => (await store(t, "audit-trail"))?.events ?? [];
const dialogGone = async (t) => !(await has(t, ".modal.is-open"));
const card = (t, key) => t.locator(`.md-card[data-list="${key}"]`);
// RD2-fix (item 4, behaviour): every card opens its list's own page (system/master-data/<key>.html), the same list and actions; from a list's
// page, back to the hub first (was: Departments and Designations by the address, the others in the panel under the cards)
const openList = async (t, key) => {
  if (!new URL(t.url()).pathname.endsWith("/system/master-data.html")) { await t.evaluate(() => { history.pushState(null, "", "/pages/system/master-data.html"); dispatchEvent(new PopStateEvent("popstate")); }); await t.waitForSelector(".md-card"); await sleep(t, 300); }
  await clip(t, `.md-card[data-list="${key}"]`);
  await t.waitForSelector("#md-panel"); await sleep(t, 300);
};
const rows = (t) => t.evaluate(() => [...document.querySelectorAll("#md-table tbody tr[data-entry]")].map((r) => r.dataset.entry));

if (ONLY.includes("G")) {
  console.log("\n--- G. Who may open it ---");
  const n = await make("admin");
  await go(n, HOME);
  const link = (who) => n.t.evaluate(() => [...document.querySelectorAll(".sidebar a:not(.nav__pin)")].filter((a) => /^(Master data|Masters|All masters)$/.test(a.textContent.trim()) && !a.getAttribute("href").includes("?")).map((a) => [a.closest("[data-group]")?.dataset.group, a.textContent.trim(), a.getAttribute("href")]).map(([g, t, h]) => (g === "Masters" && t === "Masters" /* POLISH-2 F sidebar consistency; was "All masters" */ ? h : `${g}: ${t}`)));   /* RT3: the hub is "All masters" under Masters */   // RT2: folded groups hide labels from innerText
  check("G1", "the Admin's sidebar has the Master data hub once, as the one Masters link (POLISH-2 F sidebar consistency; RT3: All masters under Masters; was Master data under System)", j(await link()) === j([`/pages/${PAGE}`]), j(await link()));
  await as(n, "hr"); await go(n, HOME);
  check("G2", "HR's sidebar has it once", (await link()).length === 1);
  for (const who of ["fin", "mgr", "emp"]) {
    await as(n, who); await go(n, HOME);
    const seen = (await link()).length;
    await go(n, PAGE);
    check(`G3-${who}`, `${who}: no link and the page does not open`, seen === 0 && !(await has(n.t, ".md-page")) && /403/.test(n.t.url()), n.t.url());
  }
  await as(n, "admin"); await go(n, HOME);
  const box = n.t.locator('.topbar__search input[type="search"]');
  await box.click(); await box.fill("master data"); await sleep(n.t, 500);
  check("G4", "the search finds Master data", /Master data/.test(await n.t.evaluate(() => document.querySelector("#search-results")?.innerText ?? "")));
  await n.ctx.close();
}

if (ONLY.includes("L")) {
  console.log("\n--- L. The lists ---");
  const n = await make("admin"), t = n.t;
  await go(n, PAGE);
  check("L1", "no back link and no breadcrumb on a sidebar page", !(await has(t, ".page-header__back, .breadcrumb")) && /Master data/.test(await texts(t, "h1").then((x) => x[0])));
  const keys = await t.evaluate(() => [...document.querySelectorAll(".md-card")].map((c) => c.dataset.list));
  check("L2", "a card per list: 17", keys.length === 17 && new Set(keys).size === 17, keys.length);
  check("L3", "each card has an entry count, an in-use count and the last change", (await texts(t, ".md-card")).every((x) => /\d+\s*entr(y|ies)/.test(x) && /\d+\s*in use/.test(x) && /Last change|No changes yet/.test(x)));   // QA-FIX2 (D4, behaviour): "No changes yet" when never changed
  await SHOT(t, "L-lists-1280-light");
  await openList(t, "departments");
  const dr = await rows(t);
  check("L4", "Departments opens: its entries, each with a code, status, used by and actions", dr.includes("ENG") && dr.includes("MKT") && dr.includes("BRD") && (await has(t, '#md-table [data-change="MKT"]')) && (await has(t, "#md-add")) && (await has(t, "#md-export")) && (await has(t, "#md-import-open")));
  check("L5", "ENG says how many people use it and links to the people page", await t.evaluate(() => [...document.querySelectorAll('tr[data-entry="ENG"] .md-used a')].some((a) => /People \d+/.test(a.innerText) && /users-list\.html\?dept=ENG/.test(a.getAttribute("href")))));
  await openList(t, "exit-reasons");
  check("L6", "a fixed list says so, offers no Add, Change or Switch off", (await has(t, ".md-panel")) && !(await has(t, "#md-add")) && !(await has(t, "[data-change]")) && !(await has(t, "[data-status]")) && /Built in/.test(await main(t)));   // QA-FIX2 (D3, behaviour): the badge says "Built in"
  await openList(t, "designations");
  check("L7", "designations are fixed but each takes a grade", (await has(t, '[data-change="TEAM-LEAD"]')) && !(await has(t, "[data-status]")) && /Grade two/.test(await t.locator('tr[data-entry="TEAM-LEAD"]').innerText()));
  await openList(t, "offices");
  check("L8", "offices: renamed here, added on the Offices page (a link says so)", (await has(t, '[data-change="OFF-1"]')) && !(await has(t, "#md-add")) && /Offices page/.test(await main(t)));
  await openList(t, "grades");
  check("L9", "grades show the level and the band to HR, Finance and the Admin", /Level 1/.test(await t.locator('tr[data-entry="GR-1"]').innerText()) && /₹3,00,000/.test(await t.locator('tr[data-entry="GR-1"]').innerText()), await t.locator('tr[data-entry="GR-1"]').innerText());
  await n.ctx.close();
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Add, rename, switch off, delete ---");
  const n = await make("hr"), t = n.t;
  await go(n, PAGE);
  await openList(t, "grades");
  await clip(t, "#md-add");
  check("E1", "Add opens a dialog with code, name, description, level and the band", (await has(t, "#md-f-code")) && (await has(t, "#md-f-label")) && (await has(t, "#md-f-level")) && (await has(t, "#md-f-bandMin")) && (await t.evaluate(() => document.activeElement?.closest(".modal") !== null)));
  await t.fill("#md-f-code", "g 3"); await t.fill("#md-f-label", "Grade three"); await t.fill("#md-f-level", "3");
  await clip(t, "#md-save");
  check("E2", "a bad code is refused in the dialog, which stays open with the field marked", !(await dialogGone(t)) && /capital letters/.test(await t.locator(".modal.is-open").innerText()));
  await t.fill("#md-f-code", "gr-3"); await t.fill("#md-f-bandMin", "800000"); await t.fill("#md-f-bandMax", "1200000");
  await clip(t, "#md-save");
  await sleep(t, 400);
  const g = (await store(t, "md-grades"))?.list ?? [];
  check("E3", "a good one is added: stored with its id and the code in capitals; the row appears", await dialogGone(t) && g.some((x) => x.id === "GR-3" && x.code === "GR-3" && x.bandMin === 800000) && (await rows(t)).includes("GR-3"), j(g.map((x) => x.id)));
  await clip(t, '[data-change="GR-3"]');
  check("E4", "Change shows the code as fixed text, not a field", /never changes/.test(await t.locator(".modal.is-open").innerText()) && !(await has(t, "#md-f-code")));
  await t.fill("#md-f-label", "Grade three renamed"); await clip(t, "#md-save"); await sleep(t, 400);
  check("E5", "a rename keeps id and code", ((await store(t, "md-grades")).list.find((x) => x.id === "GR-3")?.label === "Grade three renamed") && await dialogGone(t));
  await clip(t, '[data-status="GR-3"]'); await sleep(t, 400);
  check("E6", "Switch off marks it Inactive and the button turns into Switch on", /Inactive/.test(await t.locator('tr[data-entry="GR-3"]').innerText()) && (await t.locator('[data-status="GR-3"]').innerText()) === "Switch on");
  await clip(t, '[data-delete="GR-3"]');
  await t.getByRole("button", { name: "Delete", exact: true }).last().click(); await sleep(t, 500);
  check("E7", "an unused entry is deleted after a confirm", !(await rows(t)).includes("GR-3") && !(await store(t, "md-grades")).list.some((x) => x.id === "GR-3") && (await store(t, "md-grades")).retired.includes("GR-3"));
  check("E8", "a used entry has no Delete button; GR-2 is on a designation", !(await has(t, '[data-delete="GR-2"]')) && (await has(t, '[data-status="GR-2"]')));
  const ev = (await events(t)).filter((e) => e.kind.startsWith("md-"));
  check("E9", "the audit trail has the add, change, status and delete rows, none with a figure", ["md-entry-added", "md-entry-changed", "md-entry-status", "md-entry-deleted"].every((k) => ev.some((e) => e.kind === k)) && !ev.some((e) => /\d{5,}/.test(e.detail)), j(ev.map((e) => e.detail)));
  await n.ctx.close();
}

if (ONLY.includes("D")) {
  console.log("\n--- D. Departments ---");
  const n = await make("hr"), t = n.t;
  await go(n, PAGE);
  await openList(t, "departments");
  await clip(t, '[data-change="MKT"]');
  const heads = await t.evaluate(() => [...document.querySelectorAll("#md-f-headId option")].map((o) => o.value));
  check("D1", "the head list offers active people only", heads.includes(SNEHA) && !heads.includes(DIVYA), j(heads.slice(0, 12)));
  const parents = await t.evaluate(() => [...document.querySelectorAll("#md-f-parentCode option")].map((o) => o.value));
  check("D2", "a department is not offered as its own parent", !parents.includes("MKT") && parents.includes("ENG"));
  await t.selectOption("#md-f-parentCode", "BRD"); await clip(t, "#md-save");
  check("D3", "a parent that would make a loop is refused in the dialog", !(await dialogGone(t)) && /loop/.test(await t.locator(".modal.is-open").innerText()));
  await t.selectOption("#md-f-parentCode", ""); await t.selectOption("#md-f-headId", SNEHA); await t.selectOption("#md-f-costCentreId", "CC-1"); await clip(t, "#md-save"); await sleep(t, 400);
  const d = (await store(t, "departments")).records.find((x) => x.code === "MKT");
  check("D4", "head and cost centre are saved on the department; the head's name stays in head", d.headId === SNEHA && d.head === "Sneha Rao" && d.costCentreId === "CC-1" && await dialogGone(t), j(d));
  const people = (await store(t, "users")).records.map((u) => [u.id, u.department]);
  await clip(t, '[data-change="ENG"]'); await t.fill("#md-f-label", "Engineering and Product"); await clip(t, "#md-save"); await sleep(t, 400);
  check("D5", "a rename changes the department, not the people", (await store(t, "departments")).records.find((x) => x.code === "ENG").name === "Engineering and Product" && j((await store(t, "users")).records.map((u) => [u.id, u.department])) === j(people));
  await clip(t, '[data-status="OPS"]'); await sleep(t, 400);
  check("D6", "switching a department off keeps its people on it", (await store(t, "departments")).records.find((x) => x.code === "OPS").active === false && (await store(t, "users")).records.some((u) => u.department === "OPS"));
  await go(n, "users/user-form.html", "?mode=add");
  const opts = await t.evaluate(() => [...document.querySelectorAll("select")].flatMap((s) => [...s.options].map((o) => o.value)));
  check("D7", "the employee form no longer offers the switched-off department, and still offers the others", !opts.includes("OPS") && opts.includes("ENG"), j(opts.slice(0, 20)));
  await n.ctx.close();
}

if (ONLY.includes("I")) {
  console.log("\n--- I. Import ---");
  const n = await make("hr"), t = n.t;
  await go(n, PAGE);
  await openList(t, "grades");
  await clip(t, "#md-import-open");
  const before = await store(t, "md-grades");
  const buf = Buffer.from("code,label,description,level,bandMin,bandMax\r\nGR-1,Grade one,,1,300000,500000\r\nGR-7,Grade seven,,7,,\r\nBAD CODE,Nope,,1,,\r\nGR-8,Grade eight,Senior,8,,\r\n");
  await t.setInputFiles("#md-file", { name: "grades.csv", mimeType: "text/csv", buffer: buf }); await sleep(t, 600);
  const pills = await texts(t, "#md-check .ds-pill, #md-check .pill, #md-check [class*=pill]");
  check("I1", "the check lists each row with its result and says nothing is written yet", (await t.locator("#md-rows tbody tr").count()) === 4 && /2 new/.test(pills.join(" ")) && /1 refused/.test(pills.join(" ")) && /Nothing has been written yet/.test(await t.locator("#md-check").innerText()), j(pills));
  check("I2", "the refused row says why", /Refused: The code is 2 to 12/.test(await t.locator('#md-rows tr[data-result="refused"]').innerText()));
  check("I3", "the check wrote nothing", j(await store(t, "md-grades")) === j(before));
  await SHOT(t, "I-import-1280-light", false);
  await clip(t, "#md-import-apply"); await sleep(t, 500);
  const after = (await store(t, "md-grades")).list.map((x) => x.code);
  check("I4", "applying adds the good rows and not the refused one", await dialogGone(t) && after.includes("GR-7") && after.includes("GR-8") && !after.some((c) => /BAD/.test(c)) && after.includes("GR-1"), j(after));
  const imp = (await events(t)).filter((e) => e.kind === "md-imported");
  check("I5", "one audit row, counts only", imp.length === 1 && /new 2, changed 0, unchanged 1, refused 1/.test(imp[0].detail), j(imp));
  await clip(t, "#md-export");
  check("I6", "Export writes one audit row naming the list and the count", (await events(t)).filter((e) => e.kind === "md-exported").length === 1);
  await n.ctx.close();
}

if (ONLY.includes("Q")) {
  console.log("\n--- Q. Data quality ---");
  const n = await make("hr"), t = n.t;
  await go(n, PAGE);
  const tabs = await texts(t, '#main [role="tab"]');
  check("Q1", "HR has Lists and Data quality, no Seed pack", j(tabs) === j(["Lists", "Data quality"]), j(tabs));
  await t.locator("#main").getByRole("tab", { name: "Data quality" }).click(); await sleep(t, 400);
  const lines = await t.evaluate(() => [...document.querySelectorAll(".md-q")].map((q) => [q.dataset.q, q.dataset.count]));
  // QA-FIX2 (#53, behaviour): 8 more lines, the stored values the form and the import now refuse (was 14)
  check("Q2", "22 lines, each with a count, how to fix it and a link", lines.length === 22 && (await t.locator(".md-q a").count()) === 22, j(lines));
  check("Q3", "it says it is worked out now and changes nothing, and keeps no timestamp", /Nothing here changes any data/.test(await main(t)) && !/last run|checked at/i.test(await main(t)));
  await SHOT(t, "Q-quality-1280-light");
  const before = j(await t.evaluate(() => ({ ...localStorage })));
  await t.locator("#main").getByRole("tab", { name: "Lists" }).click(); await t.locator("#main").getByRole("tab", { name: "Data quality" }).click(); await sleep(t, 300);
  check("Q4", "opening the tab twice wrote nothing", j(await t.evaluate(() => ({ ...localStorage }))) === before);
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Seed pack ---");
  const n = await make("admin"), t = n.t;
  await go(n, PAGE);
  await t.locator("#main").getByRole("tab", { name: "Seed pack" }).click(); await sleep(t, 400);
  check("S1", "the warning about salary bands is on the tab", /salary bands/.test(await t.locator("#md-seed-warning").innerText()));
  const [dl] = await Promise.all([t.waitForEvent("download"), clip(t, "#md-seed-make")]);
  const file = path.join(SHOTS, "seed-pack.json"); await dl.saveAs(file);
  const pack = JSON.parse(fs.readFileSync(file, "utf8"));
  check("S2", "the download is the pack: version 1, the date, lists, settings and the role matrix", pack.schemaVersion === 1 && pack.createdOn === VIEW && pack.masterData.grades.length === 2 && Object.keys(pack.roles.matrix).length === 5 && /^seed-pack-2026-12-17\.json$/.test(dl.suggestedFilename()), j(Object.keys(pack)));
  check("S3", "no employee id, no e-mail address in it", !/EMP-\d+/.test(JSON.stringify(pack)) && !/@/.test(JSON.stringify(pack)));
  check("S4", "one audit row, counts only", (await events(t)).filter((e) => e.kind === "md-seedpack-downloaded").length === 1);
  await clip(t, "#md-seed-check-last");
  check("S5", "Check on the one just downloaded says it is sound", /sound/.test(await t.locator("#md-seed-result").innerText()), await t.locator("#md-seed-result").innerText());
  const bad = JSON.parse(JSON.stringify(pack)); delete bad.schemaVersion;
  await t.setInputFiles("#md-seed-file", { name: "bad.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(bad)) }); await sleep(t, 500);
  check("S6", "a pack without its version is refused, with the reason", /problems/.test(await t.locator("#md-seed-result").innerText()) && /schema version/.test(await t.locator("#md-seed-result").innerText()));
  await SHOT(t, "S-seed-1280-light");
  await n.ctx.close();
}

if (ONLY.includes("K")) {
  console.log("\n--- K. Keyboard ---");
  const n = await make("admin"), t = n.t;
  await go(n, PAGE);
  // QA-FIX2 (D1, behaviour): the card's link takes the focus and Enter; the open list is in the address (was aria-pressed on a button)
  await t.locator('.md-card[data-list="grades"] .tile-link').focus(); await t.keyboard.press("Enter"); await sleep(t, 400);
  check("K1", "a card opens with Enter (RD2-fix: on the list's own page)", await has(t, "#md-panel") && new URL(t.url()).pathname === "/pages/system/master-data/grades.html");
  await clip(t, "#md-add");
  check("K2", "the dialog takes focus; Esc closes it", await t.evaluate(() => document.activeElement?.closest(".modal") !== null));
  await t.keyboard.press("Escape"); await sleep(t, 400);
  check("K3", "Esc closes an untouched dialog", await dialogGone(t));
  await go(n, PAGE);   // RD2-fix: the hub's tabs (K1 left it for the list's own page)
  await t.locator("#main").getByRole("tab", { name: "Lists" }).focus(); await t.keyboard.press("ArrowRight"); await sleep(t, 300);
  check("K4", "the arrow keys move between the tabs", (await texts(t, '#main [role="tab"][aria-selected="true"]')).join() === "Data quality");
  await n.ctx.close();
}

if (ONLY.includes("V")) {
  console.log("\n--- V. Phone and dark ---");
  for (const [w, theme] of [[412, "light"], [412, "dark"], [1280, "dark"]]) {
    const n = await make("admin", { width: w, theme }), t = n.t;
    await go(n, PAGE);
    await openList(t, "departments");
    check(`V1-${w}${theme}`, "no sideways page scroll; the table scrolls inside its own container", !(await sideways(t)));
    await SHOT(t, `V-lists-${w}-${theme}`);
    await clip(t, '[data-change="MKT"]'); await sleep(t, 300);
    await SHOT(t, `V-dialog-${w}-${theme}`, false);
    await t.keyboard.press("Escape"); await sleep(t, 300);
    await go(n, PAGE);   // RD2-fix: the hub's tabs (the list is on its own page)
    await t.locator("#main").getByRole("tab", { name: "Data quality" }).click(); await sleep(t, 400);
    check(`V2-${w}${theme}`, "data quality: no sideways scroll", !(await sideways(t)));
    await SHOT(t, `V-quality-${w}-${theme}`);
    await t.locator("#main").getByRole("tab", { name: "Seed pack" }).click(); await sleep(t, 400);
    check(`V3-${w}${theme}`, "seed pack: no sideways scroll", !(await sideways(t)));
    await SHOT(t, `V-seed-${w}-${theme}`);
    await n.ctx.close();
  }
}

if (ONLY.includes("X")) {
  console.log("\n--- X. Errors ---");
  check("X1", "no page error and no console error in the whole run", errs.length === 0, errs.slice(0, 3).join(" | "));
}
console.log(`\npassed ${passed}, failed ${failed}`);
await browser.close(); stop();
process.exit(failed ? 1 : 0);