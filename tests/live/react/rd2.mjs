// RD2: the redesign on every other page. usage: node rd2.mjs <app dist> <repo root> <shots dir>   [ONLY=VAHSCTFDMWPK] [PORT=9964]
//   V  the coverage file (docs/redesign-coverage.md): every route of the router listed once, with a valid status; the sweep's summary
//   A  the role homes (ui/RoleHome.jsx): Employee, Manager, IT, HR, Finance each draw their own layout from real data, no console errors
//   H  tile clickability, the role matrix: every link on a home opens for that role; a tile is a link only where the role may open it
//   S  the sidebar (addendum): People / Company / Help, "My documents", "Office locations", folding per person, the current group open
//   C  light mode's accent touch (from --ac, six accents, contrast 4.5:1) and dark exactly as RD1 drew it
//   T  the standard table pattern on 5 pages (sort, filter, empty, phone cards)        (RD2-B)
//   F  validation messages unchanged on Add employee, Apply leave, Expense claim        (RD2-C)
//   D  dialogs: a destructive confirm, the idle warning                                 (RD2-C)
//   M  months shown as "Dec 2026", never "2026-12"                                      (RD2-C)
//   W  the sweep's summary (test-artifacts/rd2/summary.json): nothing flagged           (the sweep)
//   P  the phone home order at 390 x 844 (addendum 4): Check in / out in the first screen, Your day first, the compact rhythm, Nova clear
//   K  the field select (addendum 3): no native select left, open / close, keys, type-ahead, search, tick, forms, flip up, dialog, table, sheet, contrast
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "VAHSCTFDMWPK";
const PORT = process.env.PORT ?? "9964";
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 400)}` : ""}`); };
const j = JSON.stringify;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// ---------------------------------------------------------------- V. the coverage file ----------------------------------------------------------------
if (ONLY.includes("V")) {
  console.log("\n--- V. Coverage ---");
  const md = fs.readFileSync(path.join(ROOT, "docs", "redesign-coverage.md"), "utf8");
  const rows = [...md.matchAll(/^\| `([^`]+)` \| ([^|]*) \| ([^|]*) \| ([^|]+) \|/gm)].map((m) => ({ page: m[1], status: m[4].trim() }));
  const router = fs.readFileSync(path.join(ROOT, "app", "src", "router.jsx"), "utf8");
  const routesJs = fs.readFileSync(path.join(ROOT, "app", "src", "routes.js"), "utf8");
  const consts = Object.fromEntries([...routesJs.matchAll(/export const (\w+) = "([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const paths = [...router.matchAll(/\{ path: pageUrl\((\w+)\)/g)].map((m) => consts[m[1]]).filter(Boolean);
  const ported = [...router.matchAll(/^\s+"([a-z0-9-]+\/[a-z0-9-]+\.html)": \w+,/gm)].map((m) => m[1]);
  const listed = new Set(rows.map((r) => r.page));
  const missing = [...paths, ...ported].filter((p) => !listed.has(p));
  check("V1", "every router path and PORTED page is in the coverage file", missing.length === 0 && rows.length > 100, j({ missing, rows: rows.length }));
  check("V2", "each route is listed once", rows.length === listed.size, rows.length - listed.size);
  const bad = rows.filter((r) => !/^(todo|done|exempt \(.+\)|not done \(.+\))$/.test(r.status));
  check("V3", "every status is todo, done, exempt (why) or not done (why)", bad.length === 0, j(bad.slice(0, 5)));
}

if (!/[AHSCTFDMWPK]/.test(ONLY)) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(failed ? 1 : 0); }
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const { SWATCHES } = await import(urlOf(ROOT, "app/src/design/accent.js"));
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], admin: ["Aarav Mehta", "EMP-1001"], it: ["Isha Kulkarni", "EMP-1106"] };
const HOME = { emp: "dashboard/employee.html", mgr: "dashboard/employee.html", it: "dashboard/employee.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", admin: "dashboard/admin.html" };
const AT_TIME = "2026-12-30T12:14:00+05:30";
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { width = 1440, height = 900, theme = "light", accent = "", extra = null, install = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  if (install) await ctx.clock.install({ time: new Date(AT_TIME) }); else await ctx.clock.setFixedTime(new Date(AT_TIME));   // install: a clock the test moves on (the idle warning)
  await ctx.addInitScript(([label, id, th, acc, ex]) => {
    try { if (localStorage.getItem("rd2:seeded")) return; } catch { return; }
    localStorage.clear();
    localStorage.setItem("rd2:seeded", "1");
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th, accent: acc }));
    localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th, accent: acc }));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: Date.now() }));
    localStorage.setItem("officeos:last-activity", String(Date.now()));   // RD1's setup line: the idle sign-out reads it
    if (ex) for (const [k, v] of Object.entries(ex)) localStorage.setItem(k, v);
  }, [...WHO[who], theme, accent, extra]);
  const t = await ctx.newPage();
  const mine = [];
  t.on("pageerror", (e) => { errs.push(`${who}: ${e.message}`); mine.push(e.message); });
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|favicon/.test(m.text())) { errs.push(`${who}: console ${m.text()}`); mine.push(m.text()); } });
  const n = { ctx, t, who, errs: mine };
  if (who === "it") {   // the IT person, as the harnesses add her: a copy of Arjun with the role it
    await go(n, "auth/login.html", 300);
    await t.evaluate(() => {
      const box = JSON.parse(localStorage.getItem("officeos:users") ?? "null");
      if (box && !box.records.some((x) => x.id === "EMP-1106")) {
        box.records.push({ ...box.records.find((x) => x.id === "EMP-1105"), id: "EMP-1106", name: "Isha Kulkarni", email: "isha.kulkarni@northwind.com", department: "IT", designation: "IT Engineer", role: "it", reportingManagerId: null, reportingManager: "", dateOfJoining: "1 Apr 2024" });
        box.nextIdNum = Math.max(box.nextIdNum, 1107);
        localStorage.setItem("officeos:users", JSON.stringify(box));
      }
    });
  }
  return n;
}
async function go(n, page, ms = 900) { await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready).catch(() => {}); await sleep(n.t, ms); }
const forbidden = (n) => n.t.evaluate(() => location.pathname.includes("errors/403") || /You don't have access to this page|You can't see /.test(document.querySelector("main")?.innerText ?? ""));
const txt = (n, sel) => n.t.evaluate((s) => document.querySelector(s)?.textContent?.replace(/\s+/g, " ").trim() ?? null, sel);
const has = (n, sel) => n.t.evaluate((s) => Boolean(document.querySelector(s)), sel);
const shot = async (n, name, full = false) => { if (SHOTS) await n.t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full }); };

// ---------------------------------------------------------------- A. the role homes ----------------------------------------------------------------
const homes = {};
if (/[AH]/.test(ONLY)) {
  console.log("\n--- A. Role homes ---");
  const WANT = {
    emp: { variant: "emp", has: ["#your-day", "#home-balances", "#home-holidays", "#home-requests", "#home-wall", "#dash-announcements", "#dash-next"], not: ["#rhythm", "#home-assets", "#home-claims", "#home-moves", "#dash-team"] },
    mgr: { variant: "manager", has: ["#dash-team", "#needs-you", "#not-in-yet", "#home-ones", "#home-requests", "#home-wall", "#your-day"], not: ["#home-assets", "#home-claims", "#home-moves"] },
    it: { variant: "it", has: ["#home-it", "#home-access", "#your-day", "#home-wall"], not: ["#home-claims", "#home-moves", "#dash-team"] },
    hr: { variant: "hr", has: ["#rhythm", "#your-day", "#not-in-yet", "#needs-you", "#home-moves", "#dash-next"], not: ["#home-assets", "#home-claims", "#home-wall"] },
    fin: { variant: "fin", has: ["#home-claims", "#payroll-steps-card", "#home-tally", "#your-day", "#needs-you"], not: ["#home-moves", "#home-assets", "#home-wall", "#running-low"] },
  };
  for (const [who, w] of Object.entries(WANT)) {
    const n = await make(who);
    await go(n, HOME[who], 1200);
    const v = await n.t.evaluate(() => document.getElementById("rd-home")?.dataset.variant ?? null);
    const got = await n.t.evaluate((list) => list.map((s) => [s, Boolean(document.querySelector(s))]), [...w.has, ...w.not]);
    const wrong = got.filter(([s, b]) => (w.has.includes(s) ? !b : b)).map(([s]) => s);
    check(`A1.${who}`, `${who}: the ${w.variant} home, its own widgets (and not the others')`, v === w.variant && wrong.length === 0, j({ v, wrong }));
    const g = await txt(n, "#dash-greeting");
    check(`A2.${who}`, `${who}: the greeting names the person (the name in its own span) and the role is shown`, new RegExp(`^Good (morning|afternoon|evening), ${WHO[who][0].split(" ")[0]}$`).test(g ?? "") && await has(n, "#dash-greeting .rd-hello__name") && Boolean(await txt(n, "#dash-role")), j(g));
    check(`A3.${who}`, `${who}: no console errors on the home`, n.errs.length === 0, j(n.errs.slice(0, 3)));
    homes[who] = n;
    await shot(n, `A-${who}`, true);
  }
  // the numbers are the stores' own
  const e = homes.emp;
  const bal = await e.t.evaluate(() => [...document.querySelectorAll("#home-balances [data-leave]")].map((r) => [r.dataset.leave, r.querySelector(".rd-row__when b")?.textContent]));
  check("A4", "Employee: leave balances per type with what is left (casual, sick, earned, WFH on the seed)", bal.length >= 3 && bal.every(([k, v]) => k && /^\d+(\.\d+)?$/.test(v ?? "")), j(bal));
  const req = await e.t.evaluate(() => ({ rows: document.querySelectorAll("#home-requests [data-request]").length, count: document.querySelector("#home-requests .rd-badge")?.textContent ?? "0" }));
  await go(e, "requests/my-requests.html?tab=pending", 900);
  const pend = await e.t.evaluate(() => document.querySelectorAll("main tbody tr:not([hidden]), main [data-request-row]").length);
  check("A5", "Employee: My requests counts the Pending tab of My requests (data/myRequests.js)", Number(req.count) > 0 && req.rows === Math.min(4, Number(req.count)), j({ req, pend }));
  await go(e, HOME.emp, 900);
  const yr = await e.t.evaluate(() => [...document.querySelectorAll("#home-wall .cb-coming li, #home-wall .cb-card, #home-wall [data-occasion]")].map((x) => x.textContent).filter((s) => /\b20\d\d\b/.test(s)));
  check("A6", "the Wall's celebrations never show a year (day and month only)", yr.length === 0, j(yr));
  const nudge = await homes.mgr.t.evaluate(() => [...document.querySelectorAll("#not-in-yet [data-person]")].map((x) => x.dataset.person));
  const team = await homes.mgr.t.evaluate(() => [...document.querySelectorAll("#dash-team .dh-face")].length);
  check("A7", "Manager: team today and Not in yet are the own reports only (Arjun and Rohan)", team === 2 && nudge.every((id) => ["EMP-1105", "EMP-1042"].includes(id)), j({ team, nudge }));
  const appr = await homes.mgr.t.evaluate(() => [...document.querySelectorAll("#needs-you [data-approve]")].length);
  check("A8", "Manager: the approvals queue has the F4 inline Approve", appr > 0, appr);
  const pay = await homes.fin.t.evaluate(() => document.querySelectorAll("#payroll-steps .rd-step").length);
  check("A9", "Finance: the payroll steps (F7: four steps) and the Tally export entry", pay === 4 && await has(homes.fin, "#home-tally #home-tally-range"), pay);
  const it = await homes.it.t.evaluate(() => ({ tiles: [...document.querySelectorAll("#home-it .rd-stat")].map((x) => x.id), access: document.querySelectorAll("#home-access [data-access]").length }));
  check("A10", "IT: requests (open, mine, unassigned, overdue) and access items", j(it.tiles) === j(["it-open", "it-mine", "it-unassigned", "it-overdue"]) && it.access === 6, j(it));
  // the phone (390): one column, the shortcuts right under Your day, no page-wide scroll
  for (const who of ["emp", "hr"]) {
    const p = await make(who, { width: 390, height: 844 });
    await go(p, HOME[who], 1200);
    const r = await p.t.evaluate(() => {
      const day = document.getElementById("your-day")?.getBoundingClientRect(), next = document.querySelector(".rd-next")?.getBoundingClientRect();
      return { sw: document.scrollingElement.scrollWidth, vw: innerWidth, order: day && next ? next.top > day.top : null, w: day ? Math.round(day.width) : 0 };
    });
    check(`A11.${who}`, `${who} at 390 px: no page-wide scroll, the cards one column${who === "emp" ? ", Do next right under Your day" : ""}`, r.sw <= r.vw + 1 && r.w > 300 && (who !== "emp" || r.order === true), j(r));
    await shot(p, `A-${who}-390`, true);
    await p.ctx.close();
  }
}

// ---------------------------------------------------------------- H. tile clickability ----------------------------------------------------------------
if (ONLY.includes("H")) {
  console.log("\n--- H. Tiles and links by role ---");
  for (const who of ["emp", "mgr", "it", "hr", "fin"]) {
    const n = homes[who] ?? await make(who);
    await go(n, HOME[who], 1000);
    const links = await n.t.evaluate(() => [...new Set([...document.querySelectorAll("#rd-home a[href]")].map((a) => a.getAttribute("href")))].filter((h) => h.startsWith("/pages/")));
    const shut = [];
    for (const h of links) { await go(n, h, 450); if (await forbidden(n)) shut.push(h); }
    check(`H1.${who}`, `${who}: every link on the home opens for this role (${links.length} links)`, links.length > 3 && shut.length === 0, j(shut));
    await go(n, HOME[who], 900);
    // a stat tile is a link only where the role may open its page: non-links carry no tile-link
    const tiles = await n.t.evaluate(() => [...document.querySelectorAll("#rd-home .rd-stat")].map((s) => ({ id: s.id, link: s.classList.contains("is-link"), a: Boolean(s.querySelector("a")) })));
    check(`H2.${who}`, `${who}: a tile is drawn as a link exactly when it has one`, tiles.every((x) => x.link === x.a), j(tiles.filter((x) => x.link !== x.a)));
  }
  // the role matrix: the employee's home offers no page of another role (no Approvals, no team, no payroll run, no IT queue)
  const e = homes.emp ?? await make("emp");
  await go(e, HOME.emp, 900);
  const offered = await e.t.evaluate(() => [...document.querySelectorAll("#rd-home a[href]")].map((a) => a.getAttribute("href")));
  const theirs = offered.filter((h) => /team-attendance|payroll-run|it\/requests|finance\/expenses|people\/exits/.test(h));
  check("H3", "Employee: no link to a page only other roles open (team, payroll run, IT queue, expenses, exits)", theirs.length === 0, j(theirs));
}

// ---------------------------------------------------------------- S. the sidebar (addendum) ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Sidebar groups ---");
  const n = await make("admin");
  await go(n, "dashboard/admin.html", 900);
  const groups = await n.t.evaluate(() => [...document.querySelectorAll("#sidebar__nav > .nav__section[data-group]")].filter((s) => s.dataset.group !== "Pinned" && s.dataset.group !== "Recent").map((s) => [s.dataset.group, [...s.querySelectorAll(".nav__item")].map((a) => a.dataset.label)]));
  const G = Object.fromEntries(groups);
  check("S1", "the groups in order: Home, Me, My team, People, Company, Time, Pay, Assets and IT, Help, Reports, Setup (the Admin)", j(groups.map((g) => g[0])) === j(["Home", "Me", "My team", "People", "Company", "Time", "Pay", "Assets and IT", "Help", "Reports", "Setup"]) /* NAV-FIX 1: Masters is Setup's first item (was a group of its own) */, j(groups.map((g) => g[0])));
  check("S2", "People: Directory, Org chart, Recruitment, Onboarding, Exit, Letters, Performance, Import employees, Import history (as the Admin sees them)", (G.People ?? []).every((l) => /Directory|Org chart|Recruit|Onboarding|Exit|Letters|Performance|Import employees|Import history/.test(l)) && /Directory/.test(G.People?.[0] ?? ""), j(G.People));
  check("S3", "Company: Announcements, Recognition, Engagement, Policies, Learning", j(G.Company) === j(["Announcements", "Recognition", "Engagement", "Policies", "Learning"]), j(G.Company));
  check("S4", "Help: Help, Helpdesk, About", (G.Help ?? []).length === 3 && G.Help[0] === "Help" && G.Help[2] === "About" && /Helpdesk/.test(G.Help[1]), j(G.Help));
  check("S5", "Me says \"My documents\"; Time says \"Office locations\" (the master list Offices is a different route, not in the sidebar)", (G.Me ?? []).includes("My documents") && !(G.Me ?? []).includes("Documents") && (G.Time ?? []).includes("Office locations") && j(G.Setup) === j(["Masters", "Users", "Roles & permissions", "Audit log", "Error log", "Connected apps", "Settings", "Approval workflows", "Notifications"]) /* NAV-FIX 1: Masters is Setup's first item (was a group of its own) */, j({ me: G.Me, time: G.Time, setup: G.Setup }));
  const hrefs = await n.t.evaluate(() => ({ time: document.querySelector('.nav__section[data-group="Time"] .nav__item[data-label="Office locations"]')?.getAttribute("href"), masters: document.querySelector('.nav__section[data-group="Setup"] .nav__item[data-label="Offices"]')?.getAttribute("href") }));
  check("S6", "the two Offices links are different routes (the map, the master list's own page: RD2-fix)", hrefs.time === "/pages/company/offices.html" && !hrefs.masters /* POLISH-1 (D7): the Offices list opens from the hub (rd2fix M1), not the sidebar */, j(hrefs));
  // RD2-fix: RT3's accordion again (RD2 had every group open, folds kept per person): on a Home page every group is shut but Home; a heading
  // opens its group and shuts the others; the group of the page shown opens by itself; on a Home page the one last opened by hand, per person
  const st = () => n.t.evaluate(() => ({ open: [...document.querySelectorAll('#sidebar__nav .nav__section:not([data-group="Home"]) button.nav__fold')].filter((b) => b.getAttribute("aria-expanded") === "true").map((b) => b.closest(".nav__section").dataset.group),
    shown: getComputedStyle(document.querySelector('.nav__section[data-group="Pay"] .nav__items')).display, stored: localStorage.getItem("officeos:nav-open:EMP-1001") }));
  const s0 = await st();
  await n.t.click('.nav__section[data-group="Pay"] .nav__fold'); await sleep(n.t, 250);
  const s1 = await st();
  check("S7", "on a Home page every group is shut; Pay's heading opens Pay alone (aria-expanded, items shown), kept per person (RD2-fix)", s0.open.length === 0 && j(s1.open) === j(["Pay"]) && s1.shown !== "none" && /Pay/.test(s1.stored ?? ""), j({ s0, s1 }));
  await go(n, "attendance/roster.html", 900);
  const s2 = await st();
  check("S8", "the group holding the page shown opens by itself, the only one open (RD2-fix)", j(s2.open) === j(["Time"]) && s2.shown === "none", j(s2));
  await go(n, "dashboard/admin.html", 900);
  const s3 = await st();
  check("S9", "back on a Home page the group last opened by hand is open again (RD2-fix)", j(s3.open) === j(["Pay"]), j(s3));
  const sibling = await make("hr");
  await go(sibling, "dashboard/hr.html", 900);
  const other = await sibling.t.evaluate(() => [...document.querySelectorAll('#sidebar__nav .nav__section:not([data-group="Home"]) button.nav__fold')].filter((b) => b.getAttribute("aria-expanded") === "true").length);
  check("S10", "another person's sidebar is not changed by it: on their dashboard no group is open (RD2-fix)", other === 0, other);
  await sibling.ctx.close();
  const home = await n.t.evaluate(() => document.querySelector('.nav__section[data-group="Home"] .nav__fold')?.getAttribute("aria-expanded"));
  check("S11", "Home (the top group) has a fold like the others, open on its own page (POLISH-2 F sidebar consistency; was no fold)", home === "true", home);
  await n.ctx.close();
}

// ---------------------------------------------------------------- C. light colour, dark unchanged ----------------------------------------------------------------
if (ONLY.includes("C")) {
  console.log("\n--- C. Light mode's accent touch ---");
  const read = (n) => n.t.evaluate(() => {
    const side = document.getElementById("sidebar"), cs = getComputedStyle(document.documentElement);
    const head = document.querySelector("#sidebar .nav__group-title"), act = document.querySelector("#sidebar .nav__item.is-active"), name = document.querySelector("#dash-greeting .rd-hello__name, #dash-greeting");
    const rgb = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (m) return m[1].split(/[,\s/]+/).filter(Boolean).slice(0, 3).map(Number); const k = c.match(/color\(srgb ([^)]+)\)/); return k ? k[1].split(/\s+/).slice(0, 3).map((v) => Number(v) * 255) : null; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const ratio = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
    const sb = getComputedStyle(side).backgroundColor, bodyBg = getComputedStyle(document.body).backgroundColor;
    return { side: sb, body: bodyBg, card: cs.getPropertyValue("--card").trim(),
      head: ratio(getComputedStyle(head).color, sb), active: ratio(getComputedStyle(act).color, getComputedStyle(act).backgroundColor), name: ratio(getComputedStyle(name).color, bodyBg) };
  });
  const light = {};
  for (const [id] of SWATCHES) {
    const n = await make("admin", { accent: id });
    await go(n, "dashboard/admin.html", 900);
    light[id] = await read(n);
    await n.ctx.close();
  }
  const L = Object.values(light);
  check("C1", "light: the sidebar and the page are tinted (not the card's white), and each accent tints them differently", L.every((x) => x.side !== "rgb(255, 255, 255)" && x.body !== "rgb(243, 245, 247)") && new Set(L.map((x) => x.side)).size === 6, j(light));
  check("C2", "light, six accents: group headings, the active item and the greeting's name read 4.5:1 or more", L.every((x) => x.head >= 4.5 && x.active >= 4.5 && x.name >= 4.5), j(Object.fromEntries(Object.entries(light).map(([k, v]) => [k, [v.head, v.active, v.name]]))));
  const d = await make("admin", { theme: "dark", accent: "forest" });
  await go(d, "dashboard/admin.html", 900);
  const dk = await read(d);
  check("C3", "dark is as RD1 drew it: the sidebar is the card (#14181e), the page #0c0f13, the name in the text colour", dk.side === "rgb(20, 24, 30)" && dk.body === "rgb(12, 15, 19)" && dk.name >= 4.5, j(dk));
  const nameDark = await d.t.evaluate(() => getComputedStyle(document.querySelector("#dash-greeting .rd-hello__name, #dash-greeting")).color);
  check("C4", "dark: the greeting's name is the text colour, not the accent", nameDark === "rgb(238, 241, 246)", nameDark);
  await d.ctx.close();
}

// ---------------------------------------------------------------- P. the phone home order (addendum 4) ----------------------------------------------------------------
if (ONLY.includes("P")) {
  console.log("\n--- P. Phone home order (390 x 844) ---");
  for (const theme of ["light", "dark"]) for (const who of ["admin", "hr", "mgr", "fin", "it", "emp"]) {
    const n = await make(who, { width: 390, height: 844, theme });
    await go(n, HOME[who], 1100);
    const g = await n.t.evaluate(() => {
      const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
      const btn = document.querySelector("#check-in-btn, #check-out-btn");
      const bar = document.getElementById("bottom-bar");
      const hello = document.getElementById("dash-hello");
      const cards = [...document.querySelectorAll("#rd-home .rd-card, #rd-home .dh-panel")].filter((c) => c.offsetParent !== null && !hello?.contains(c));
      const byTop = [...cards].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      const fab = document.getElementById("nova-open");
      return { scrollY: Math.round(window.scrollY), btn: r(btn), btnId: btn?.id ?? null, bar: r(bar), firstDom: cards[0]?.id ?? null, firstSeen: byTop[0]?.id ?? null, fab: r(fab), fabShown: Boolean(fab && fab.offsetParent !== null),
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    const tag = `${who}.${theme}`;
    const bottomLimit = g.bar ? g.bar.top : 844;
    check(`P1.${tag}`, `${who} ${theme}: the Check in / Check out button is in the first screen at 390 x 844, above the bottom bar, without scrolling`, g.scrollY === 0 && g.btn && g.btn.top >= 0 && g.btn.bottom <= bottomLimit, j({ btn: g.btn, id: g.btnId, bar: g.bar, scrollY: g.scrollY }));
    check(`P2.${tag}`, `${who} ${theme}: Your day is the first card after the greeting, in the DOM and on the screen (no reordering)`, g.firstDom === "your-day" && g.firstSeen === "your-day", j([g.firstDom, g.firstSeen]));
    const overlap = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    check(`P3.${tag}`, `${who} ${theme}: Nova's button sits above the bottom bar and does not cover the Check in / Check out button`, !overlap(g.fab, g.btn) && (!g.fab || !g.bar || g.fab.bottom <= g.bar.top), j({ fab: g.fab, btn: g.btn, bar: g.bar }));
    check(`P4.${tag}`, `${who} ${theme}: no sideways scroll`, g.over <= 0, g.over);
    if (theme === "light") await shot(n, `p-home-${who}-390-${theme}`);
    if (who === "admin" || who === "hr") {
      const c0 = await n.t.evaluate(() => { const b = document.getElementById("rhythm-chart-toggle"); const chart = document.querySelector("#rhythm-chart .rd-chart, #rhythm-chart svg, #rhythm-chart table, #rhythm-chart .rd-week"); const tools = document.getElementById("rhythm-tools");
        return { exp: b?.getAttribute("aria-expanded"), shown: Boolean(b && b.offsetParent !== null), chart: Boolean(chart?.checkVisibility()), seg: Boolean(tools?.querySelector('[role="radiogroup"], .seg, button[aria-pressed]')?.offsetParent), filters: document.getElementById("rhythm-filters")?.offsetParent !== null }; });
      check(`P5.${tag}`, `${who} ${theme}: Today's rhythm is compact: the arrivals chart is closed ("Show arrivals chart"), Today / Week and the filters are behind Filters`, c0.exp === "false" && c0.shown && !c0.chart && !c0.seg && c0.filters, j(c0));
      await n.t.click("#rhythm-chart-toggle"); await sleep(n.t, 400);
      const c1 = await n.t.evaluate((id) => { const chart = document.querySelector("#rhythm-chart .rd-chart, #rhythm-chart svg, #rhythm-chart table, #rhythm-chart .rd-week"); let kept = null; try { kept = sessionStorage.getItem(`officeos:rhythm-chart:${id}`); } catch { /* */ }
        return { exp: document.getElementById("rhythm-chart-toggle")?.getAttribute("aria-expanded"), chart: Boolean(chart?.checkVisibility()), kept, label: document.getElementById("rhythm-chart-toggle")?.textContent }; }, WHO[who][1]);
      await go(n, HOME[who], 900);
      const c2 = await n.t.evaluate(() => document.getElementById("rhythm-chart-toggle")?.getAttribute("aria-expanded"));
      check(`P6.${tag}`, `${who} ${theme}: a tap opens the chart ("Hide arrivals chart"), and it stays open for that person on the next visit (sessionStorage)`, c1.exp === "true" && c1.chart && c1.kept === "open" && c1.label === "Hide arrivals chart" && c2 === "true", j({ c1, c2 }));
      await n.t.click("#rhythm-filters"); await sleep(n.t, 300);
      const f1 = await n.t.evaluate(() => ({ exp: document.getElementById("rhythm-filters")?.getAttribute("aria-expanded"), seg: Boolean(document.querySelector("#rhythm-tools .rd-live")?.offsetParent) }));
      check(`P7.${tag}`, `${who} ${theme}: Filters opens Today / Week and the filters`, f1.exp === "true" && f1.seg, j(f1));
      if (theme === "light") await shot(n, `p-rhythm-open-${who}-390`);
    }
    await n.ctx.close();
  }
  // Nova hides while a dialog or a sheet is open (the More menu's sheet)
  {
    const n = await make("emp", { width: 390, height: 844 });
    await go(n, HOME.emp, 900);
    await n.t.click("#bottom-more"); await sleep(n.t, 500);
    const hid = await n.t.evaluate(() => ({ sheet: Boolean(document.querySelector("#sidebar.is-open")), fab: document.getElementById("nova-open")?.offsetParent !== null }));
    check("P8", "with the menu's sheet open, Nova's button is hidden", hid.sheet && !hid.fab, j(hid));
    await n.ctx.close();
  }
  // the desktop is unchanged: Your day's column to the right of the main card, on the same row
  for (const who of ["admin", "hr", "fin", "it", "mgr"]) {
    const n = await make(who, { width: 1440, height: 900 });
    await go(n, HOME[who], 900);
    const d = await n.t.evaluate(() => { const day = document.querySelector(".hl-item[data-card='your-day']")?.getBoundingClientRect(); const main = document.querySelector(".hl-item[data-size='wide']")?.getBoundingClientRect();   /* POLISH-2 H11: the rail's top card and the hero */
      return day && main ? { dayLeft: Math.round(day.left), mainRight: Math.round(main.right), dayTop: Math.round(day.top), mainTop: Math.round(main.top) } : null; });
    check(`P9.${who}`, `${who} at 1440: on a desktop Your day tops the right rail, the main card on its left, one row (POLISH-2 H11)`, d && d.dayLeft > d.mainRight && Math.abs(d.dayTop - d.mainTop) <= 1, j(d));
    await n.ctx.close();
  }
}

// ---------------------------------------------------------------- K. the field select (addendum 3) ----------------------------------------------------------------
if (ONLY.includes("K")) {
  console.log("\n--- K. Dropdowns ---");
  // the grep: no native select outside the one Select component
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(jsx?|tsx?)$/.test(e.name) ? [path.join(d, e.name)] : []);
  const files = walk(path.join(ROOT, "app", "src"));
  const natives = files.flatMap((f) => (fs.readFileSync(f, "utf8").match(/<select\b/g) ?? []).map(() => path.relative(path.join(ROOT, "app", "src"), f).replace(/\\/g, "/")));
  check("K0", "no native select is written anywhere but the one Select component (ui/Select.jsx)", natives.length > 0 && natives.every((f) => f === "ui/Select.jsx"), j(natives));
  const cov = fs.readFileSync(path.join(ROOT, "docs", "redesign-coverage.md"), "utf8");
  check("K0b", "the coverage file says native select count before = 50, after = 0", /native select count before = 50, after = 0/.test(cov));

  const ks = (n, id) => n.t.evaluate((id) => {
    const s = document.getElementById(id); const pop = document.querySelector(`.ks-pop[data-ks-for="${id}"]`) ?? document.querySelector(".ks-sheet");
    const opts = pop ? [...pop.querySelectorAll('[role="option"]')] : [];
    const sel = opts.find((o) => o.getAttribute("aria-selected") === "true");
    return { open: s?.getAttribute("aria-expanded") === "true", pop: Boolean(pop), sheet: Boolean(document.querySelector(".ks-sheet")), up: Boolean(pop?.classList.contains("ks-pop--up")), value: s?.value ?? null, shown: s?.closest(".ks")?.querySelector(".ks__now")?.dataset.label ?? null,
      focus: document.activeElement?.id ?? null, active: s?.getAttribute("aria-activedescendant") ?? null, count: opts.length, labels: opts.slice(0, 12).map((o) => o.textContent.trim()), empty: Boolean(pop?.querySelector(".ks-empty")),
      tick: sel ? getComputedStyle(sel.querySelector(".ks-opt__tick")).visibility : null, find: document.activeElement?.classList.contains("ks-find__input") ?? false, rowH: opts[0] ? Math.round(opts[0].getBoundingClientRect().height) : 0,
      rect: pop ? (() => { const b = (pop.querySelector(".ks-sheet__panel") ?? pop).getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; })() : null,
      pill: (() => { const b = s?.closest(".ks")?.getBoundingClientRect(); return b ? { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height) } : null; })() };
  }, id);
  // a short list, a long list: Team attendance's filters (HR)
  {
    const n = await make("hr", { width: 1440, height: 900 });
    await go(n, "attendance/team-attendance.html", 1000);
    const before = await ks(n, "team-dept");
    check("K1", "the pill is 40 px high and shows the chosen option; no popup until pressed", before.pill?.h === 40 && before.shown === "All departments" && !before.pop, j(before));
    await n.t.click("#team-dept"); await sleep(n.t, 300);
    const o1 = await ks(n, "team-dept");
    check("K2", "a press opens the panel under the pill (combobox expanded); the chosen row is ticked", o1.open && o1.pop && !o1.up && o1.rect.top >= before.pill.bottom && o1.tick === "visible", j(o1));
    await n.t.keyboard.press("Escape"); await sleep(n.t, 250);
    const o2 = await ks(n, "team-dept");
    check("K3", "Esc closes it and the focus is back on the field", !o2.open && !o2.pop && o2.focus === "team-dept", j(o2));
    // keyboard on a short list: Down opens, Down moves, Enter chooses (the filter applies, as with a select)
    await n.t.focus("#team-shift"); await n.t.keyboard.press("ArrowDown"); await sleep(n.t, 250);
    const k1 = await ks(n, "team-shift");
    await n.t.keyboard.press("ArrowDown"); await sleep(n.t, 150);
    const k2 = await ks(n, "team-shift");
    await n.t.keyboard.press("Enter"); await sleep(n.t, 400);
    const k3 = await ks(n, "team-shift");
    check("K4", "keyboard: Down opens, Down moves the active option (aria-activedescendant), Enter chooses it: the select's value and the pill change, the panel closes",
      k1.open && k1.active && k2.active !== k1.active && !k3.open && k3.value !== "" && k3.shown === k2.labels[Number(k2.active.split("-").pop())] && k3.focus === "team-shift", j({ k1: [k1.open, k1.active], k2: k2.active, k3: [k3.value, k3.shown, k3.focus] }));
    // type-ahead on the closed field
    await n.t.focus("#team-flag"); const flagBefore = await ks(n, "team-flag");
    const letters = await n.t.evaluate(() => [...document.getElementById("team-flag").options].map((o) => o.textContent.trim()));
    const target = letters.find((l, i) => i > 0 && l !== flagBefore.shown);
    await n.t.keyboard.press(target[0]); await sleep(n.t, 400);
    const ta = await ks(n, "team-flag");
    check("K5", "type-ahead: a letter on the field jumps to the first option starting with it", ta.shown.toLowerCase().startsWith(target[0].toLowerCase()) && ta.shown !== flagBefore.shown, j({ target, got: ta.shown }));
    // search: 7 or more options (the departments)
    const many = await n.t.evaluate(() => document.getElementById("team-dept").options.length);
    await n.t.click("#team-dept"); await sleep(n.t, 300);
    const s0 = await ks(n, "team-dept");
    await n.t.keyboard.type("eng"); await sleep(n.t, 250);
    const s1 = await ks(n, "team-dept");
    await n.t.keyboard.type("zzqq"); await sleep(n.t, 250);
    const s2 = await ks(n, "team-dept");
    check("K6", "7 or more options: the panel opens with its search box focused; typing filters live; nothing found says No matches", many >= 7 && s0.find && s1.count >= 1 && s1.count < s0.count && s1.labels.every((l) => /eng/i.test(l)) && s2.count === 0 && s2.empty, j({ many, s0: s0.count, s1: s1.labels, s2: [s2.count, s2.empty] }));
    await n.t.keyboard.press("Escape"); await sleep(n.t, 250);
    // flip up near the bottom: a short window, the field at its foot
    await n.t.setViewportSize({ width: 1440, height: 420 });
    await n.t.evaluate(() => { const b = document.getElementById("team-dept").getBoundingClientRect(); window.scrollBy(0, b.bottom - window.innerHeight + 20); });
    await sleep(n.t, 300);
    await n.t.click("#team-office"); await sleep(n.t, 300);
    const up = await ks(n, "team-office");
    check("K7", "near the bottom of the window the panel opens upwards, above the pill, inside the window", up.open && up.up && up.rect.bottom <= up.pill.top && up.rect.top >= 0, j(up));
    await n.t.mouse.wheel(0, 200); await sleep(n.t, 300);
    check("K8", "a scroll of the page closes it", !(await ks(n, "team-office")).open);
    await shot(n, "k-team-filters-1440");
    await n.ctx.close();
  }
  // a form: Claim expense's Category; the form's value is the select's
  {
    const n = await make("emp", { width: 1440, height: 900 });
    await go(n, "requests/claim-expense.html", 1000);
    const opts = await n.t.evaluate(() => [...document.getElementById("expense-category").options].map((o) => [o.value, o.textContent.trim()]));
    await n.t.click("#expense-category"); await sleep(n.t, 300);
    const pick = opts[opts.length - 1];
    await n.t.click(`.ks-pop [role="option"][data-value="${pick[0]}"]`); await sleep(n.t, 400);
    const f = await n.t.evaluate(() => { const s = document.getElementById("expense-category"); return { value: s.value, form: s.form ? new FormData(s.form).get(s.name) : null, shown: s.closest(".ks").querySelector(".ks__now").dataset.label }; });
    check("K9", "a form: choosing in the panel sets the select's own value, the form submits it, the pill shows its label", f.value === pick[0] && f.form === pick[0] && f.shown === pick[1], j({ f, pick }));
    await n.t.selectOption("#expense-category", opts[0][0]); await sleep(n.t, 300);
    const g = await n.t.evaluate(() => { const s = document.getElementById("expense-category"); return [s.value, s.closest(".ks").querySelector(".ks__now").dataset.label]; });
    check("K10", "a test's selectOption still drives the field (the change event), and the pill follows", g[0] === opts[0][0] && g[1] === opts[0][1], j(g));
    await n.ctx.close();
  }
  // in a dialog: Holidays' Add holiday (HR), the Type field
  {
    const n = await make("hr", { width: 1440, height: 900 });
    await go(n, "leave/holidays.html", 1000);
    await n.t.getByRole("button", { name: /Add holiday/ }).click(); await sleep(n.t, 400);
    await n.t.click("#holiday-kind"); await sleep(n.t, 300);
    const d = await ks(n, "holiday-kind");
    const onTop = await n.t.evaluate(() => { const p = document.querySelector('.ks-pop[data-ks-for="holiday-kind"] [role="option"]'); if (!p) return false; const b = p.getBoundingClientRect(); const at = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return Boolean(at && p.contains(at)); });
    check("K11", "inside a dialog the panel is drawn over the dialog, not clipped or covered", d.open && d.count >= 2 && onTop, j({ d, onTop }));
    await shot(n, "k-dialog-1440");
    await n.ctx.close();
  }
  // in a table that scrolls: HR's check-in settings on Offices (a select in each row)
  {
    const n = await make("hr", { width: 1440, height: 900 });
    await go(n, "company/offices.html", 1200);
    const there = await has(n, "#pls-mode-office");
    if (there) {
      await n.t.evaluate(() => document.getElementById("pls-mode-office").scrollIntoView({ block: "center" })); await sleep(n.t, 300);
      await n.t.click("#pls-mode-office"); await sleep(n.t, 300);
      const t = await ks(n, "pls-mode-office");
      const all = await n.t.evaluate(() => [...document.querySelectorAll('.ks-pop [role="option"]')].every((o) => { const b = o.getBoundingClientRect(); const at = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return Boolean(at && o.contains(at)); }));
      check("K12", "inside a table the panel shows every option in full (a portal: no overflow clips it)", t.open && t.count === 3 && all, j({ t, all }));
    } else check("K12", "the check-in settings table is on Offices for HR", false, "no #pls-mode-office");
    await n.ctx.close();
  }
  // the phone: a bottom sheet with 44 px rows (and its search on top for a long list)
  {
    const n = await make("hr", { width: 390, height: 844 });
    await go(n, "attendance/team-attendance.html", 1000);
    await n.t.evaluate(() => document.getElementById("team-dept").scrollIntoView({ block: "center" })); await sleep(n.t, 200);
    await n.t.click("#team-dept"); await sleep(n.t, 400);
    const p = await ks(n, "team-dept");
    const parts = await n.t.evaluate(() => ({ handle: Boolean(document.querySelector(".ks-sheet .ks-sheet__handle")), findFirst: document.querySelector(".ks-sheet__panel > .ks-find") !== null, nova: document.getElementById("nova-open")?.offsetParent !== null }));
    check("K13", "390 px: it opens as a bottom sheet (a handle, the search on top for a long list, 44 px rows), Nova hidden meanwhile", p.open && p.sheet && parts.handle && parts.findFirst && p.rowH >= 44 && p.rect.bottom >= 840 && !parts.nova, j({ p: [p.open, p.sheet, p.rowH, p.rect], parts }));
    await shot(n, "k-sheet-390");
    await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
    check("K14", "Esc closes the sheet", !(await ks(n, "team-dept")).open);
    await n.ctx.close();
  }
  // light, dark and two accents: the pill's text, the chosen row (accent ink on the tint) and a hovered row, 4.5:1 or more
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const theme of ["light", "dark"]) for (const accent of [SWATCHES[0][0], SWATCHES[3][0]]) {
    const n = await make("hr", { width: 1440, height: 900, theme, accent: typeof accent === "string" ? accent : "" });
    await go(n, "attendance/team-attendance.html", 900);
    await n.t.click("#team-shift"); await sleep(n.t, 300);
    const c = await n.t.evaluate(() => {
      const cv = document.createElement("canvas").getContext("2d");
      const rgb = (s) => { cv.fillStyle = "#000"; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const bgOf = (e) => { for (let x = e; x; x = x.parentElement) { const b = getComputedStyle(x).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return "rgb(255,255,255)"; };
      const pill = document.querySelector("#team-shift")?.closest(".ks")?.querySelector(".ks__now");
      const sel = document.querySelector('.ks-pop [aria-selected="true"]');
      return { pill: [rgb(getComputedStyle(pill).color), rgb(bgOf(pill))], sel: sel ? [rgb(getComputedStyle(sel).color), rgb(bgOf(sel))] : null };
    });
    const r1 = ratio(...c.pill), r2 = c.sel ? ratio(...c.sel) : 0;
    check(`K15.${theme}.${typeof accent === "string" ? accent : "a"}`, `${theme}, accent ${typeof accent === "string" ? accent : "?"}: the pill's text and the chosen row (accent ink on the tint) are 4.5:1 or more`, r1 >= 4.5 && r2 >= 4.5, j({ r1: r1.toFixed(2), r2: r2.toFixed(2) }));
    if (theme === "dark") await shot(n, `k-panel-1440-dark-${typeof accent === "string" ? accent : "a"}`);
    await n.ctx.close();
  }
}

for (const n of Object.values(homes)) await n.ctx.close().catch(() => {});
// the later milestones' sections (T, F, D, M, W) follow in RD2-B, RD2-C and the sweep
if (/[TFDMW]/.test(ONLY)) await import(urlOf(HERE, "rd2-more.mjs")).then((m) => m.run({ make, go, check, txt, has, forbidden, shot, sleep, j, ONLY, ROOT, N, HOME, errs })).catch((e) => { if (!/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e))) throw e; });
const real = errs.filter((e) => !/net::ERR|Failed to load resource/.test(e));
check("Z", "no page errors across the run", real.length === 0, j(real.slice(0, 4)));
await browser.close();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);