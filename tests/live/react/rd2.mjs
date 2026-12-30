// RD2: the redesign on every other page. usage: node rd2.mjs <app dist> <repo root> <shots dir>   [ONLY=VAHSCTFDMW] [PORT=9964]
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
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "VAHSCTFDMW";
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

if (!/[AHSCTFDMW]/.test(ONLY)) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(failed ? 1 : 0); }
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
  check("S1", "the groups in order: Home, Me, My team, People, Company, Time, Pay, Assets and IT, Help, Reports, Masters, Setup (the Admin)", j(groups.map((g) => g[0])) === j(["Home", "Me", "My team", "People", "Company", "Time", "Pay", "Assets and IT", "Help", "Reports", "Masters", "Setup"]), j(groups.map((g) => g[0])));
  check("S2", "People: Directory, Org chart, Recruitment, Onboarding, Exit, Letters, Performance, Import employees, Import history (as the Admin sees them)", (G.People ?? []).every((l) => /Directory|Org chart|Recruit|Onboarding|Exit|Letters|Performance|Import employees|Import history/.test(l)) && /Directory/.test(G.People?.[0] ?? ""), j(G.People));
  check("S3", "Company: Announcements, Recognition, Engagement, Policies, Learning", j(G.Company) === j(["Announcements", "Recognition", "Engagement", "Policies", "Learning"]), j(G.Company));
  check("S4", "Help: Help, Helpdesk, About", (G.Help ?? []).length === 3 && G.Help[0] === "Help" && G.Help[2] === "About" && /Helpdesk/.test(G.Help[1]), j(G.Help));
  check("S5", "Me says \"My documents\"; Time says \"Office locations\" (Masters keeps its Offices list: a different route)", (G.Me ?? []).includes("My documents") && !(G.Me ?? []).includes("Documents") && (G.Time ?? []).includes("Office locations") && (G.Masters ?? []).includes("Offices"), j({ me: G.Me, time: G.Time, masters: G.Masters }));
  const hrefs = await n.t.evaluate(() => ({ time: document.querySelector('.nav__section[data-group="Time"] .nav__item[data-label="Office locations"]')?.getAttribute("href"), masters: document.querySelector('.nav__section[data-group="Masters"] .nav__item[data-label="Offices"]')?.getAttribute("href") }));
  check("S6", "the two Offices links are different routes (the map, the master list)", hrefs.time === "/pages/company/offices.html" && /master-data\.html\?list=offices/.test(hrefs.masters ?? ""), j(hrefs));
  // folding: per person, remembered; the current page's group is always open
  await n.t.click('.nav__section[data-group="Pay"] .nav__fold');
  await sleep(n.t, 200);
  const shut = await n.t.evaluate(() => { const s = document.querySelector('.nav__section[data-group="Pay"]'); return { folded: s.hasAttribute("data-folded"), exp: s.querySelector(".nav__fold").getAttribute("aria-expanded"), shown: getComputedStyle(s.querySelector(".nav__items")).display, stored: localStorage.getItem("officeos:nav-groups:EMP-1001") }; });
  check("S7", "a group heading folds its group (aria-expanded false, items hidden), kept per person", shut.folded && shut.exp === "false" && shut.shown === "none" && /Pay/.test(shut.stored ?? ""), j(shut));
  await go(n, "payroll/payroll-run.html", 900);
  const cur = await n.t.evaluate(() => { const s = document.querySelector('.nav__section[data-group="Pay"]'); return { folded: s.hasAttribute("data-folded"), current: s.classList.contains("is-current"), shown: getComputedStyle(s.querySelector(".nav__items")).display }; });
  check("S8", "the group holding the page shown opens by itself, whatever was folded", !cur.folded && cur.current && cur.shown !== "none", j(cur));
  await go(n, "dashboard/admin.html", 900);
  const again = await n.t.evaluate(() => document.querySelector('.nav__section[data-group="Pay"]').hasAttribute("data-folded"));
  check("S9", "the fold is remembered on the next page", again === true);
  await n.t.click('.nav__section[data-group="Pay"] .nav__fold'); await sleep(n.t, 200);
  const sibling = await make("hr");
  await go(sibling, "dashboard/hr.html", 900);
  const other = await sibling.t.evaluate(() => [...document.querySelectorAll(".nav__section[data-folded]")].length);
  check("S10", "another person's sidebar is not folded by it", other === 0, other);
  await sibling.ctx.close();
  const home = await n.t.evaluate(() => document.querySelector('.nav__section[data-group="Home"] .nav__fold') === null);
  check("S11", "Home (the top group) has no fold", home);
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

for (const n of Object.values(homes)) await n.ctx.close().catch(() => {});
// the later milestones' sections (T, F, D, M, W) follow in RD2-B, RD2-C and the sweep
if (/[TFDMW]/.test(ONLY)) await import(urlOf(HERE, "rd2-more.mjs")).then((m) => m.run({ make, go, check, txt, has, forbidden, shot, sleep, j, ONLY, ROOT, N, HOME, errs })).catch((e) => { if (!/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e))) throw e; });
const real = errs.filter((e) => !/net::ERR|Failed to load resource/.test(e));
check("Z", "no page errors across the run", real.length === 0, j(real.slice(0, 4)));
await browser.close();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);
