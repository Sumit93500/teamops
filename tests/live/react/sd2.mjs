// SD2's harness (msedge, headless): page headers, the dashboards' redesign, the motion system and Nova's redesign. Read by meaning
// (words, attributes, boxes, running animations), never by pixels.
// usage: node sd2.mjs <app dist> <repo root> <shots dir>   [ONLY=ACGKMNXZ]
// Clock: Fri 27 Nov 2026 10:00 IST. The IT person is made in the test (Isha Kulkarni, EMP-1106), as sd1.mjs does.
//   A  the greeting on exactly one route per role (its home); every other page framed by a dashboard has its PageHeader; the IT desk
//      its own title and numbers
//   C  ONE ACTION, ONE PLACE: no destination twice across the hero, Needs you, the cards' links and the tiles; Mark attendance only in
//      the hero; three announcements at most (six stored); every role's top pages one click away
//   G  the grid: rows aligned and of equal height at 1280; one column in a fixed order at 768; priority order at 412
//   K  the numbers: their area's colour and ring; the count-up shows the final value from the first paint and leaves nothing behind
//   M  motion: none at all with data-motion="off", with prefers-reduced-motion and after the person's "Reduce motion" switch (kept per
//      person); with motion on, everything but the two ambient loops ends within 600 ms; motion.css animates only transform and
//      opacity and every animation lasts 600 ms or less; no layout shift on a dashboard; the ambient loops rest while the tab is hidden
//   N  Nova: the 72 px orb, the online dot, the one-time label (remembered), the 440 px panel and the side panel, suggestion cards in two
//      columns, the typing row before each answer (always cleared), Enter and Shift+Enter, the leave bars card, times and avatars,
//      the phone's full screen
//   X  the review set: every dashboard, the IT desk, Nova (panel, expanded) and one page of each kind, at 412, 768 and 1280, light and
//      dark: no sideways scroll, no ISO date or record id on a dashboard; shots
//   Z  contrast of the new pieces (domain chips, pills, rows, numbers, hero, the IT strip, Nova) in both themes; no page or console errors
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const { settled } = await import(new URL("file:///" + path.join(EDGE, "..", "..", "lib", "settled.mjs").replace(/\\/g, "/")).href);   // CI-FIX 2: wait for the page to come to rest, not a fixed time
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ACGKMNXZ";
const PORT = process.env.PORT ?? "9966";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"], it: ["Isha Kulkarni", "EMP-1106"] };
const LANDING = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", emp: "dashboard/employee.html", mgr: "dashboard/employee.html", it: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 500)}` : ""}`); };
const errs = [];
const NOW = "2026-11-27T10:00:00+05:30";
const j = JSON.stringify;
const ISO = /\b20\d\d-\d\d-\d\d\b/, IDS = /\b(?:EMP|ITR|AN|ANN|WT|PT|LV|RG|EXP)-\d+\b/;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const path_ = (t) => new URL(t.url()).pathname;
const text = (t, sel) => t.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, " ").trim() ?? null, sel);
const SHOT = async (t, name, full = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full }); } catch {} };

async function make(who, { width = 1280, theme = "light", motion = false, reduced = false, sidebar = "collapsed" } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, ...(reduced ? { reducedMotion: "reduce" } : {}) });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date(NOW));
  await ctx.addInitScript(([th, w, sb]) => {
    if (localStorage.getItem("sd2:seeded")) return;
    localStorage.clear();
    localStorage.setItem("sd2:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    if (sb) localStorage.setItem("officeos:sidebar", JSON.stringify(sb));
    if (w) localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 }));
    for (const id of ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1105", "EMP-1029", "EMP-1106"]) localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th }));
  }, [theme, WHO[who] ?? null, sidebar]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  await t.goto(N + "/pages/auth/login.html"); await t.waitForLoadState("load");
  const n = { ctx, t, who };
  await addIt(n);
  return n;
}
async function go(n, page, who) {
  if (who) await n.t.evaluate((w) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 })); }, WHO[who]);
  await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450); await settled(n.t);
}
async function addIt(n) {
  await go(n, "dashboard/employee.html", "emp");
  await n.t.evaluate(() => {
    const box = JSON.parse(localStorage.getItem("officeos:users"));
    if (!box.records.some((x) => x.id === "EMP-1106")) box.records.push({ ...box.records.find((x) => x.id === "EMP-1105"), id: "EMP-1106", name: "Isha Kulkarni", email: "isha.kulkarni@northwind.com", department: "IT", designation: "IT Engineer", role: "it", reportingManagerId: null, reportingManager: "", dateOfJoining: "1 Apr 2024" });
    box.nextIdNum = Math.max(box.nextIdNum, 1107);
    localStorage.setItem("officeos:users", JSON.stringify(box));
  });
}
// every place a dashboard sends you, by where it is drawn
const places = (t) => t.evaluate(() => {
  const href = (a) => new URL(a.href).pathname + new URL(a.href).search;
  return {
    hero: [...document.querySelectorAll("#dash-hello a[href], #dash-waiting-all")].map(href),   // FIN (A4): the approvals block under the greeting links to the inbox
    items: [...document.querySelectorAll("#dash-attention a[href]")].map(href),
    cards: [...document.querySelectorAll("#dash-announcements-all, #dash-team-all")].map(href),
    tiles: [...document.querySelectorAll("#dash-next a[href]")].map(href),
  };
});

// ---------- A ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. The greeting on the home route only ---");
  const n = await make("emp");
  const ROUTES = ["dashboard/admin.html", "dashboard/hr.html", "dashboard/finance.html", "dashboard/employee.html", "it/dashboard.html", "leave/my-leave.html", "tasks/my-todo.html", "help/help.html"];
  for (const who of Object.keys(WHO)) {
    const hits = [];
    for (const r of ROUTES) {
      await go(n, r, who);
      if (path_(n.t).endsWith(r) && (await n.t.locator("#dash-greeting").count())) hits.push(r);
    }
    check(`A1.${who}`, `${WHO[who][0]}: the greeting is on exactly one route, the home one (${LANDING[who]})`, j(hits) === j([LANDING[who]]), j(hits));
  }
  await go(n, "dashboard/hr.html", "admin");
  check("A2", "the Admin on the HR dashboard (not their home): the PageHeader \"HR dashboard\", no greeting, no Mark attendance", (await text(n.t, "main .ds-page-header__title")) === "HR dashboard" && (await n.t.locator("#dash-greeting, #dash-mark").count()) === 0, await text(n.t, "main .ds-page-header__title"));
  await go(n, "it/dashboard.html", "admin");
  check("A3", "the IT desk: its own title and one line, then its numbers strip; no greeting", (await text(n.t, "main h1")) === "IT desk" && (await n.t.locator("main .ds-page-header__subtitle").count()) === 1 && (await n.t.locator("#it-numbers [data-kpi]").count()) === 6 /* FIN A5: Assets to assign */ && (await n.t.locator("#dash-hello").count()) === 0);
  await go(n, "dashboard/employee.html", "hr");
  check("A4", "HR on the Employee dashboard: \"My dashboard\" as a PageHeader", (await text(n.t, "main .ds-page-header__title")) === "My dashboard" && (await n.t.locator("#dash-greeting").count()) === 0);
  await n.ctx.close();
}

// ---------- C ----------
const TOP = {
  admin: ["/pages/requests/approvals-inbox.html", "/pages/users/users-list.html", "/pages/access/roles-list.html", "/pages/it/dashboard.html", "/pages/payroll/payroll-run.html", "/pages/inventory/items.html", "/pages/announcements/announcements.html"],   // RT4a: 6 tiles at most: Settings is in the sidebar
  hr: ["/pages/requests/approvals-inbox.html", "/pages/leave/leave-approvals.html", "/pages/users/users-list.html", "/pages/attendance/team-attendance.html", "/pages/announcements/announcements.html"],   // RT4a: 6 tiles at most: Shifts, Import employees, Export data are in the sidebar
  fin: ["/pages/requests/approvals-inbox.html", "/pages/payroll/payroll-run.html", "/pages/finance/expenses.html", "/pages/payroll/salary-structure.html", "/pages/finance/tax-deductions.html", "/pages/system/export-data.html"],
  emp: ["/pages/leave/apply-leave.html", "/pages/tasks/my-todo.html", "/pages/requests/my-requests.html", "/pages/requests/claim-expense.html", "/pages/payroll/payslips.html", "/pages/attendance/my-attendance.html"],
  mgr: ["/pages/requests/approvals-inbox.html", "/pages/attendance/team-attendance.html", "/pages/leave/team-leave.html", "/pages/tasks/team.html", "/pages/leave/apply-leave.html", "/pages/tasks/my-todo.html"],
  it: ["/pages/it/requests.html", "/pages/it/licences.html", "/pages/it/offboarding.html", "/pages/leave/apply-leave.html", "/pages/tasks/my-todo.html"],
};
if (ONLY.includes("C")) {
  console.log("\n--- C. One action, one place ---");
  const n = await make("emp");
  for (const who of Object.keys(TOP)) {
    await go(n, LANDING[who], who);
    const p = await places(n.t);
    const all = [...p.hero, ...p.items, ...p.cards, ...p.tiles];
    const twice = all.filter((h, i) => all.indexOf(h) !== i);
    check(`C1.${who}`, `${WHO[who][0]}: no destination twice across the hero, Needs you, the cards and the tiles`, twice.length === 0, j(twice));
    const reach = new Set(all.map((h) => h.split("?")[0]));
    // POLISH-2 H2: a card's own rows count too (IT's Access card lists the leavers with no offboarding, so Needs you doesn't)
    for (const h of await n.t.evaluate(() => [...document.querySelectorAll("#home-access a")].map((a) => a.getAttribute("href").split("?")[0]))) reach.add(h);
    // RD1: the Admin home has no Do next (design-ref): its top pages are one click away in the sidebar
    if (who === "admin") for (const h of await n.t.evaluate(() => [...document.querySelectorAll("#sidebar__nav a.nav__item")].map((a) => a.getAttribute("href").split("?")[0]))) reach.add(h);
    const missing = TOP[who].filter((h) => !reach.has(h));
    check(`C2.${who}`, `${WHO[who][0]}: every top page one click away`, missing.length === 0, j(missing));
    check(`C3.${who}`, `${WHO[who][0]}: Mark attendance only in the hero, never a tile or a Needs you line`, ![...p.tiles, ...p.items, ...p.cards].some((h) => h.includes("mark-attendance")), j(p.tiles));
  }
  await go(n, LANDING.emp, "emp");
  check("C4", "an employee not checked in: the Check in button in Your day (CI1; RD2: the role homes' Your day card, was the hero)", (await n.t.locator("#your-day #check-in-btn").count()) === 1 && /Check in/.test(await text(n.t, "#check-in-btn") ?? ""));
  await go(n, LANDING.mgr, "mgr");
  check("C5", "a manager checked in at 09:20: \"Checked in at 9:20 AM ✓\" in office time, and the Check out button in the hero (CI1)", /^Checked in at 9:20 AM( ✓)?$/.test(await text(n.t, "#dash-today") ?? "") /* RD2: RD1's Your day draws no tick */ && /Check out/.test(await text(n.t, "#your-day #check-out-btn") ?? ""), await text(n.t, "#dash-today"));
  // six live announcements stored: three are shown, pinned first
  await n.t.evaluate(() => {
    const post = (i, pinned) => ({ id: `AN-${i}`, title: `Notice number ${i}`, body: "Body text.", audience: "everyone", pinned, expiresOn: null, postedBy: "EMP-1003", postedAt: `2026-11-2${i % 7}T05:00:00.000Z`, editedBy: null, editedAt: null, endedBy: null, endedAt: null });
    localStorage.setItem("officeos:announcements", JSON.stringify({ version: 1, next: { post: 7, notice: 1 }, posts: [1, 2, 3, 4, 5, 6].map((i) => post(i, i === 2)), notices: [] }));
  });
  await go(n, LANDING.emp, "emp");
  const posts = await n.t.evaluate(() => [...document.querySelectorAll("#dash-announcements .dh-post")].map((p) => [p.querySelector(".dh-post__title").textContent, p.classList.contains("is-pinned"), Math.round(p.getBoundingClientRect().height)]));
  check("C6", "six stored, three shown, the pinned one first, each one line (a fixed height)", posts.length === 3 && posts[0][1] && posts[0][0] === "Notice number 2" && posts.every((x) => x[2] <= 46), j(posts));
  check("C7", "View all goes to Announcements (the only place it is offered)", (await n.t.getAttribute("#dash-announcements-all", "href")) === "/pages/announcements/announcements.html" && !(await places(n.t)).tiles.some((h) => h.includes("announcements")));
  await n.ctx.close();
}

// ---------- G ----------
if (ONLY.includes("G")) {
  console.log("\n--- G. The grid ---");
  const box = (t, sel) => t.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null; }, sel);
  const n = await make("mgr", { width: 1280 });
  await go(n, LANDING.mgr, "mgr");
  // RD2: the manager's role home (ui/RoleHome.jsx): the team and Needs you in the wide column, Your day and Do next beside them (was SD2's grid)
    const [needs, next, team, posts, day] = [await box(n.t, "#needs-you"), await box(n.t, "#dash-next"), await box(n.t, "#dash-team"), await box(n.t, "#dash-announcements"), await box(n.t, "#your-day")];
  check("G1", "1280 (RD2): the team then Needs you in the wide column; Your day then Do next beside them", needs && next && team && day && Math.abs(team[0] - needs[0]) <= 1 && team[1] < needs[1] && Math.abs(day[0] - next[0]) <= 1 && day[1] < next[1] && needs[0] < next[0], j([team, needs, day, next]));
  // FIN (A3): the team card has its own row; Reminders, Announcements and On site today share the next one, equal height (finr B2)
  const trio = await n.t.evaluate(() => [...document.querySelectorAll("#dash-trio > .fin-open")].filter((e) => e.children.length).map((e) => [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().height)]));
  const three = await n.t.evaluate(() => [...document.querySelectorAll(".rd-grid--three > *")].map((e) => Math.round(e.getBoundingClientRect().top)));
  const once = await n.t.evaluate(() => ["#home-ones", "#home-requests", "#home-wall", "#your-day", "#needs-you"].map((s) => document.querySelectorAll(s).length));
  check("G2", "1280 (POLISH-2 H11): 1:1s, my requests, the Wall, Your day and Needs you stand once each, the Wall under the team; no old rows of three", team && posts && once.every((x) => x === 1) && posts[1] > team[1] && three.length === 0 && trio.length === 0, j([team, posts, once, three, trio]));
  const kp = await box(n.t, ".dh-cell--kpis");
  check("G3", "1280 (POLISH-2 H11): the numbers span the main area, as the team does", kp && Math.abs(kp[0] - team[0]) <= 1 && Math.abs(kp[2] - team[2]) <= 1, j([kp, team]));
  const over = await n.t.evaluate(() => { const c = [...document.querySelectorAll(".hl > .hl-item")].filter((e) => e.offsetHeight > 0).map((e) => [e.dataset.card, e.getBoundingClientRect()]); return { n: c.length, hits: c.flatMap(([a, p], i) => c.slice(i + 1).filter(([, q]) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1).map(([b]) => `${a}/${b}`)) }; });
  check("G4", "1280 (POLISH-2 H11): every card of the home and the page is placed, and none lies over another (polish1 J: no blank blocks)", over.n >= 10 && over.hits.length === 0, j(over));
  await n.ctx.close();
  const order = async (w) => {
    const m = await make("mgr", { width: w });
    await go(m, LANDING.mgr, "mgr");
    const tops = await m.t.evaluate(() => ["#dash-hello", "#your-day", "#dash-next", "#needs-you", "#dash-team", "#dash-announcements"].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)) /* RD2: the role home's cards */);
    const lefts = await m.t.evaluate(() => ["#your-day", "#needs-you", "#dash-team", "#home-wall"].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().left)) /* RD2 */);
    await m.ctx.close();
    return { tops, lefts };
  };
  const o768 = await order(768), o412 = await order(412);
  // POLISH-2 H11: under 960 px of cards one column in priority order: hello, Your day, the team, Needs you, Do next, announcements
  const inOrder = (o) => [0, 1, 4, 3, 2, 5].map((i) => o.tops[i]), p768 = inOrder(o768), p412 = inOrder(o412);
  check("G5", "768 (POLISH-2 H11): one column in priority order (hello, Your day, the team, Needs you, Do next, announcements)", new Set(o768.lefts).size === 1 && p768.every((v, i, a) => i === 0 || v > a[i - 1]), j(o768));
  check("G6", "412 (POLISH-2 H11): one column in the same order,", new Set(o412.lefts).size === 1 && p412.every((v, i, a) => i === 0 || v > a[i - 1]), j(o412));
}

// ---------- K ----------
if (ONLY.includes("K")) {
  console.log("\n--- K. The numbers ---");
  const n = await make("emp");
  await go(n, LANDING.emp, "emp");
  const k = await n.t.evaluate(() => [...document.querySelectorAll(".dh .stat")].map((s) => [s.dataset.stat, s.dataset.dom, !!s.querySelector(".dh-ring")]));
  check("K1", "the employee's numbers in their areas' colours: present (attendance, a ring), leave (a ring), payslip (money), requests (approvals)", j(k) === j([["requests", "approvals", false], ["balance", "leave", true], ["present", "attendance", true], ["payslip", "money", false]]) /* FIN A5: my requests and my balance first */, j(k));
  const finals = await n.t.evaluate(() => [...document.querySelectorAll(".dh .stat__value")].map((v) => v.innerText.trim()));
  await n.ctx.close();
  // with motion on: watch every value from its first appearance
  const m = await make("emp", { motion: true });
  await m.ctx.addInitScript(() => {
    window.__seen = [];
    const said = (v) => { const c = v.cloneNode(true); c.querySelectorAll("[aria-hidden='true']").forEach((x) => x.remove()); return c.textContent.trim(); };
    new MutationObserver(() => { for (const v of document.querySelectorAll(".dh .stat__value")) window.__seen.push([v.closest(".stat").dataset.stat, said(v)]); }).observe(document, { childList: true, subtree: true, characterData: true });
  });
  await m.t.goto(N + "/pages/" + LANDING.emp); await m.t.waitForLoadState("load");
  const during = await m.t.evaluate(() => document.querySelectorAll(".dh .cu__run").length);
  await sleep(m.t, 1500);
  const seen = await m.t.evaluate(() => window.__seen);
  const after = await m.t.evaluate(() => ({ runs: document.querySelectorAll(".dh .cu__run").length, counting: document.querySelectorAll(".dh .cu.is-counting").length, values: [...document.querySelectorAll(".dh .stat__value")].map((v) => v.innerText.trim()) }));
  const byStat = Object.fromEntries(["requests", "balance", "present", "payslip"].map((s, i) => [s, finals[i]]));   // FIN A5: the new order
  const wrong = seen.filter(([s, v]) => v !== byStat[s]);
  check("K2", "the count-up runs (a counting layer while it does)", during > 0, during);
  check("K3", "what is read (the value without its counting layer) is the final value from the very first appearance", seen.length > 0 && wrong.length === 0, j(wrong.slice(0, 4)));
  check("K4", "after it ends nothing in-between is left: no counting layer, the visible text is the final value", after.runs === 0 && after.counting === 0 && j(after.values) === j(finals), j([after, finals]));
  await m.ctx.close();
}

// ---------- M ----------
if (ONLY.includes("M")) {
  console.log("\n--- M. Motion ---");
  const running = (t) => t.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName ?? a.constructor.name));
  const settle = async (t) => { await t.click("#nova-open").catch(() => {}); await sleep(t, 900); };
  let n = await make("emp");
  await go(n, LANDING.emp, "emp"); await settle(n.t);
  check("M1", "data-motion=\"off\" (the harnesses'): not one animation runs, Nova open too", (await running(n.t)).length === 0 && (await n.t.getAttribute("html", "data-motion")) === "off", j(await running(n.t)));
  await n.ctx.close();
  n = await make("emp", { motion: true, reduced: true });
  await go(n, LANDING.emp, "emp"); await settle(n.t);
  check("M2", "prefers-reduced-motion: not one animation runs", (await running(n.t)).length === 0, j(await running(n.t)));
  await n.ctx.close();
  n = await make("emp", { motion: true });
  await go(n, LANDING.emp, "emp");
  await n.t.click(".topbar .avatar"); await sleep(n.t, 200);
  await n.t.click("#reduce-motion"); await sleep(n.t, 200);
  const sw = await n.t.evaluate(() => [document.querySelector("#reduce-motion").getAttribute("aria-checked"), document.documentElement.getAttribute("data-motion"), JSON.parse(localStorage.getItem("officeos:prefs:EMP-1105") ?? "{}").motion]);
  await go(n, LANDING.emp); await settle(n.t);
  check("M3", "the account menu's Reduce motion: on, kept for the person, and after a reload nothing runs", j(sw) === j(["true", "reduce", "reduce"]) && (await n.t.getAttribute("html", "data-motion")) === "reduce" && (await running(n.t)).length === 0, j([sw, await running(n.t)]));
  await n.ctx.close();
  n = await make("emp", { motion: true });
  await n.ctx.addInitScript(() => { window.__layoutShift = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__layoutShift += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  await n.t.goto(N + "/pages/" + LANDING.emp); await n.t.waitForLoadState("load");
  const early = await n.t.evaluate(() => document.getAnimations().length);
  await sleep(n.t, 1700);   // POLISH-2 H11: was 900; the hours chart is in the first screen now, and it draws once (640 ms) when its file has come
  const left = await n.t.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").map((a) => [a.animationName, a.effect.getTiming().iterations]));
  check("M4", "motion on: the page animates as it enters, and 1.7 s later only ambient loops still run (ROUNDB: the banner's aurora, the Check in button's breathe, NovaMark's halo)", early > 0 && left.length > 0 /* RT4b: before a check-in nothing loops at all (the banner is quiet) */ && left.every(([name, it]) => ["m-glow", "nm-breathe", "m-live", "hb-flow-a", "hb-flow-b", "hb-flow-c", "hb-breathe", "hb-glow", "rt2-float", "hb-rise", "hb-now", "hf-fall", "hf-twinkle", "hf-flicker", "hf-puff", "hf-wave", "hf-burst", "hf-drift", "hf-spin", "ds-halo"].includes(name) && it === Infinity /* ROUNDC (block 3): a FlowArea's peak halo (2.4 s, on its own layer) is ambient too */ /* ROUNDC (block 2): the festival looks' loops (snow, lights, diyas, powder, bands, fireworks, kites, dandiya, sparkles) are ambient too */ /* ROUNDC: banner v3's rising sparkles (hb-rise) loop too; block 1: the shift bar's NOW ring (hb-now) in place of the clock's second hand (hb-sec) */ /* ROUNDB: NovaMark idle breathes again (nm-breathe); the banner's aurora (hb-flow-a, -b, -c) and the Check in button's breathe (hb-breathe, hb-glow) replace b4-wave */ /* RT1: the banner's drifting shapes loop too; RT2: an empty state's icon floats; RT4b: the drift (m-drift-a, m-drift-b, m-spin-slow) became the roster dots' wave (b4-wave), NovaMark idle is still (nm-breathe went) */), j([early, left]));
  const shift = await n.t.evaluate(() => window.__layoutShift);
  check("M5", "no layout shift on the dashboard while it animates in (CLS under 0.01)", shift < 0.01, shift);
  // ROUNDB: the aurora always runs on the home dashboard (RT4b marked the banner checked in here to start its wave)
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(n.t, 100);
  const paused = await n.t.evaluate(() => [document.documentElement.hasAttribute("data-tab-hidden"), document.getAnimations().filter((a) => a.effect.getTiming().iterations === Infinity).map((a) => [a.animationName, a.playState]) /* ROUNDB: every loop still running (the aurora, the breathe, NovaMark's halo) rests */]);
  check("M6", "a hidden tab rests the ambient loops (paused; ROUNDB: the aurora, the Check in button's breathe and NovaMark's halo among them)", paused[0] && paused[1].length > 0 && paused[1].every(([, s]) => s === "paused") /* RD2: the role homes have no aurora hero (was: an hb-flow- among them) */, j(paused));
  await n.ctx.close();
  // motion.css itself: only transform and opacity, 600 ms at most (the two ambient loops aside)
  const css = fs.readFileSync(path.join(ROOT, "app", "src", "design", "motion.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  // RT2: rt2.css's motion is read with it; its exceptions are motion.md's: the drawn check mark (stroke-dashoffset), a sidebar group's
  // grid rows, colour fades (no layout moves), a hidden fold's visibility step, the toast's draining line and an empty icon's float
  const rt2css = fs.readFileSync(path.join(ROOT, "app", "src", "design", "rt2.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const both = css + "\n" + rt2css;
  const frames = [...both.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(([, name, body]) => [name, [...body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1])]);
  const badFrames = frames.filter(([name, props]) => props.some((p) => !["opacity", "transform"].includes(p) && !(name === "rt2-draw" && p === "stroke-dashoffset")));
  const transitions = [...both.matchAll(/transition(?:-property)?\s*:\s*([^;]+);/g)].map((x) => x[1].trim());
  const badTransitions = transitions.filter((v) => v !== "none" && !/^none\s*!important$/.test(v) && v.split(",").some((part) => !/^(transform|opacity)\b/.test(part.trim()) && !/^(grid-template-rows|background-color|color|border-color|fill|stroke|box-shadow|visibility 0s)\b/.test(part.trim())));   // RT2: the exceptions above
  const tokens = {}; for (const x of css.matchAll(/(--dur(?:-fast|-slow)?)\s*:\s*(\d+)ms/g)) if (!(x[1] in tokens)) tokens[x[1]] = Number(x[2]);   // the first: the on values (the off blocks set 0)
  const anims = [...both.matchAll(/animation\s*:\s*([^;]+);/g)].map((x) => x[1].trim()).filter((v) => !/^none/.test(v) && !/^rt2-(float|drain)\b/.test(v));   // RT2: the float loop and the toast's timer line
  const tooLong = anims.filter((v) => { const name = v.split(/\s+/)[0]; if (["m-glow", "m-live"].includes(name)) return false;   /* RT4b: the banner's drift rules went from motion.css (RT1's exception for m-drift-a, m-drift-b, m-spin-slow moved out with them) */ const ms = [...v.matchAll(/(\d+)ms/g)].map((x) => Number(x[1])); const vars = [...v.matchAll(/var\((--dur(?:-fast|-slow)?)\)/g)].map((x) => tokens[x[1]] ?? 9999); return [...ms, ...vars].some((d) => d > 600) || /\binfinite\b/.test(v); });
  check("M7", `motion.css + rt2.css: every @keyframes moves only transform and opacity (${frames.length} read)`, frames.length >= 10 && badFrames.length === 0, j(badFrames));
  check("M8", `motion.css + rt2.css: every transition is of transform or opacity, or one of RT2's colour / fold exceptions (${transitions.length} read)`, transitions.length > 0 && badTransitions.length === 0, j(badTransitions));
  check("M9", "motion.css: the durations are 120 / 220 / 420 ms, and every animation lasts 600 ms or less, none loops (the two ambient ones aside)", j(tokens) === j({ "--dur-fast": 120, "--dur": 220, "--dur-slow": 420 }) && tooLong.length === 0, j([tokens, tooLong]));
  check("M10", "motion.css: off under prefers-reduced-motion, data-motion=\"reduce\" and data-motion=\"off\"", /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/.test(css) && /:root\[data-motion="reduce"\] \*/.test(css) && /:root\[data-motion="off"\] \*/.test(css));
}

// ---------- N ----------
if (ONLY.includes("N")) {
  console.log("\n--- N. Nova ---");
  const n = await make("emp", { width: 1280 });
  await go(n, LANDING.emp, "emp");
  const fab = await n.t.evaluate(() => { const r = document.querySelector("#nova-open").getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), !!document.querySelector("#nova-open .nova-mark"), !!document.querySelector("#nova-open .nova-fab__dot"), document.querySelector(".nova-launch__label")?.getAttribute("data-label") ?? null]; });
  check("N1", "the launcher: a 52 px NovaMark (POLISH-1 D5: compact; was 72) (RT4a: no online dot; a badge only for an unread reply), and \"Ask Nova\" beside it the first time", j(fab) === j([52, 52, true, false, "Ask Nova"]) /* ADMIN-HOME-FIX: pin missed in POLISH-1 */, j(fab));
  await n.t.click("#nova-open"); await sleep(n.t, 300);
  const panel = await n.t.evaluate(() => { const r = document.querySelector("#nova-panel").getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), document.querySelector("#nova-title").textContent, document.querySelector(".nova-head__status").textContent.trim()]; });
  check("N2", "the panel: about 440 x 720 (no taller than 88% of the window), \"Nova\", \"Online · answers from your office data\"", panel[0] === 440 && panel[1] <= 0.88 * 900 && panel[1] >= 600 && panel[2] === "Nova" && panel[3] === "Online · answers from your office data", j(panel));
  const cards = await n.t.evaluate(() => [...document.querySelectorAll("#nova-log .nova-suggest__card")].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), c.querySelector(".nova-suggest__emoji")?.getAttribute("aria-hidden"), c.innerText.replace(/\s+/g, " ").trim()]; }));
  check("N3", "the role's suggestions as cards in two columns; the emoji is decorative and the words stay", cards.length >= 6 && new Set(cards.map((c) => c[0])).size === 2 && cards[0][1] === cards[1][1] && cards.every((c) => c[2] === "true") && cards.some((c) => /My leave balance$/.test(c[3])), j(cards.slice(0, 3)));
  await n.t.evaluate(() => { window.__typing = 0; new MutationObserver(() => { if (document.querySelector("#nova-typing")) window.__typing++; }).observe(document.querySelector("#nova-log"), { childList: true, subtree: true }); });
  await n.t.fill("#nova-input", "my leave balance"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 400);
  const typed = await n.t.evaluate(() => [window.__typing, !!document.querySelector("#nova-typing")]);
  check("N4", "a typing row comes before the answer, and it is gone once the answer is in", typed[0] > 0 && typed[1] === false, j(typed));
  const leave = await n.t.evaluate(() => { const m = [...document.querySelectorAll('#nova-log [data-from="nova"]')].at(-1); return [m.querySelectorAll(".nova-card--bars li").length, /Casual leave: \d+ days? left/.test(m.innerText), m.querySelector(".nova-msg__time")?.textContent, !!m.querySelector(".nova-orb")]; });
  check("N5", "the leave answer: bars for each kind, the words still there, its time (office time) and Nova's avatar", leave[0] >= 3 && leave[1] && /^\d{1,2}:\d\d (AM|PM)$/.test(leave[2] ?? "") && leave[3], j(leave));
  await n.t.fill("#nova-input", "first line"); await n.t.press("#nova-input", "Shift+Enter"); await n.t.keyboard.type("second line"); await sleep(n.t, 150);
  const multi = await n.t.evaluate(() => [document.querySelector("#nova-input").value, document.querySelectorAll('#nova-log [data-from="you"]').length]);
  check("N6", "Shift+Enter starts a new line and sends nothing; Enter sends", multi[0] === "first line\nsecond line" && multi[1] === 1, j(multi));
  await n.t.fill("#nova-input", "");
  await n.t.click("#nova-expand"); await sleep(n.t, 200);
  const side = await n.t.evaluate(() => { const r = document.querySelector("#nova-panel").getBoundingClientRect(); return [Math.round(r.width), Math.round(r.top), Math.round(r.height), document.querySelector("#nova-expand").getAttribute("aria-pressed")]; });
  check("N7", "Expand: a full-height side panel, about 520 px", side[0] === 520 && side[1] === 0 && side[2] === 900 && side[3] === "true", j(side));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  await go(n, LANDING.emp);
  check("N8", "the one-time label is remembered for the person: gone after the first open", (await n.t.locator(".nova-launch__label").count()) === 0 && (await n.t.evaluate(() => localStorage.getItem("officeos:nova-hinted:EMP-1105"))) === "1");
  await n.ctx.close();
  const p = await make("emp", { width: 412 });
  await go(p, LANDING.emp, "emp");
  await p.t.click("#nova-open"); await sleep(p.t, 300);
  const phone = await p.t.evaluate(() => { const r = document.querySelector("#nova-panel").getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), getComputedStyle(document.querySelector("#nova-expand")).display]; });
  // ROUNDC (NV2): the phone panel is a bottom sheet: the full width and most of the height (86 %), still no Expand
  check("N9", "a phone: a bottom sheet across the screen, no Expand", phone[0] === 412 && phone[1] >= 915 * 0.8 && phone[2] === "none", j(phone));
  await p.ctx.close();
}

// ---------- X ----------
const STATES = [
  ...Object.keys(LANDING).map((who) => [`dash-${who}`, who, async (n) => { await go(n, LANDING[who], who); }, true]),
  ["it-desk", "admin", async (n) => { await go(n, "it/dashboard.html", "admin"); }, true],
  ["nova-panel", "emp", async (n) => { await go(n, LANDING.emp, "emp"); await n.t.click("#nova-open"); await sleep(n.t, 250); }, false],
  ["nova-expanded", "mgr", async (n) => { await go(n, LANDING.mgr, "mgr"); await n.t.click("#nova-open"); await sleep(n.t, 200);
    for (const q of ["my leave balance", "Remind me to book the train"]) { await n.t.fill("#nova-input", q); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 250); }
    if (await n.t.isVisible("#nova-expand")) await n.t.click("#nova-expand"); await sleep(n.t, 200); }, false],
  ["page-list", "admin", async (n) => { await go(n, "users/users-list.html", "admin"); }, true],
  ["page-form", "admin", async (n) => { await go(n, "users/user-form.html", "admin"); }, true],
  ["page-detail", "admin", async (n) => { await go(n, "users/user-profile.html?id=EMP-1105", "admin"); }, true],
  ["page-wizard", "hr", async (n) => { await go(n, "people/import-employees.html", "hr"); }, true],
  ["page-modal", "hr", async (n) => { await go(n, "announcements/announcements.html", "hr"); await n.t.click("#post-open"); await sleep(n.t, 300); }, false],
  ["page-table", "hr", async (n) => { await go(n, "attendance/team-attendance.html", "hr"); }, true],
  ["page-charts", "admin", async (n) => { await go(n, "/gallery", "admin"); }, true],
];
let screens = 0;
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set: widths and themes ---");
  for (const [w, theme] of [[412, "light"], [768, "light"], [1280, "light"], [412, "dark"], [768, "dark"], [1280, "dark"]]) {
    const bad = [], words = [];
    for (const [name, who, setup, full] of STATES) {
      const n = await make(who, { width: w, theme });
      try { await setup(n); } catch (e) { bad.push(`${name}: couldn't be used (${String(e.message).split("\n")[0]})`); await n.ctx.close(); continue; }
      const r = await n.t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      if (!r) bad.push(`${name} scrolls sideways`);
      if (name.startsWith("dash-") || name === "it-desk") {
        const said = await n.t.evaluate(() => [...document.querySelectorAll("#dash-hello, .dh-grid, #it-numbers, main .ds-page-header")].map((e) => e.innerText).join(" | "));
        const m = said.match(ISO) ?? said.match(IDS);
        if (m) words.push(`${name}: ${m[0]}`);
      }
      await SHOT(n.t, `x-${name}-${who}-${w}-${theme}`, full);
      screens += 1;
      await n.ctx.close();
    }
    check(`X1.${w}.${theme}`, `${w}px ${theme}: ${STATES.length} screens and states, none scrolls sideways`, bad.length === 0, bad.join(" | "));
    check(`X2.${w}.${theme}`, `${w}px ${theme}: no ISO date or record id on a dashboard or the IT desk`, words.length === 0, words.join(" | "));
  }
  console.log(`screens shot: ${screens}`);
}

// ---------- Z ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. Contrast ---");
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const probe = (t, sels, nonText) => t.evaluate(([sels, nonText]) => {
    const rgba = (css) => { const c = String(css).trim(); let m = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/.exec(c); if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255, m[4] === undefined ? 1 : +m[4]];
      m = /^rgba?\(([^)]+)\)$/.exec(c); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; } return [0, 0, 0, 1]; };
    const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; } }
      let out = [255, 255, 255]; for (const [r, g, b, a] of layers.reverse()) out = [r * a + out[0] * (1 - a), g * a + out[1] * (1 - a), b * a + out[2] * (1 - a)]; return out; };
    const out = [];
    for (const el of document.querySelectorAll(sels)) { if (!el.getClientRects().length) continue; out.push([el.className || el.id, rgba(getComputedStyle(el).color).slice(0, 3), bgOf(el), "text"]); }
    for (const el of document.querySelectorAll(nonText)) { if (!el.getClientRects().length) continue; const holder = el.closest(".dh-blob, .dh-ring, .ds-kpi__icon") ?? el.parentElement; out.push([`icon in ${holder.className}`, rgba(getComputedStyle(el).color).slice(0, 3), bgOf(holder), "icon"]); }
    return out;
  }, [sels, nonText]);
  const TEXT = "#dash-greeting, .dh-hero__role, .dh-chip, .shift-line__text strong, .shift-line__sub, .dh-h2, .dh-panel__link, .dh-row__text, .dh-tile__label, .dh-tile__count, .dh-post__title, .dh-post__date, .dh-pin, .dh-team__count strong, .dh-team__count span, .dh-face__name, .dh-face__avatar, .dh-empty, .dh .stat__label, .dh .stat__value, .dh .stat__delta, #it-numbers .ds-kpi__label, #it-numbers .ds-kpi__value, .nova-head h2, .nova-head__status, .nova-msg__text, .nova-suggest__card, .nova-msg__time, .nova-note, .nova-link, .nova-bar__label, .nova-bar__value, #nova-input";
  const ICONS = ".dh-blob .icon, .dh-ring .icon, #it-numbers .ds-kpi__icon .icon";
  for (const theme of ["light", "dark"]) {
    const low = [];
    let total = 0;
    for (const [who, page, nova] of [["mgr", LANDING.mgr, true], ["admin", LANDING.admin, false], ["fin", LANDING.fin, false], ["admin", "it/dashboard.html", false]]) {
      const n = await make(who, { theme });
      await go(n, page, who);
      if (nova) { await n.t.click("#nova-open"); await sleep(n.t, 250); await n.t.fill("#nova-input", "my leave balance"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 300); }
      const got = await probe(n.t, TEXT, ICONS);
      total += got.length;
      for (const [s, f, b, kind] of got) { const r = ratio(f, b); if (r < (kind === "icon" ? 3 : 4.5)) low.push(`${page} ${s} ${r.toFixed(2)}`); }
      await n.ctx.close();
    }
    check(`Z1.${theme}`, `${theme}: every word on the new pieces reaches 4.5:1 and every icon 3:1 (${total} read)`, total >= 60 && low.length === 0, j(low.slice(0, 6)));
    // every domain colour's pairs, from the tokens themselves: text (-ink) on its fill and on every surface 4.5:1; the colour (icons,
    // rings, lines) on its fill and on every surface 3:1; a count badge's text on the colour 4.5:1
    const z = await make("emp", { theme });
    await go(z, LANDING.emp, "emp");
    const pairs = await z.t.evaluate(() => {
      const probe = document.createElement("i"); document.body.append(probe);
      const rgb = (v) => { probe.style.color = ""; probe.style.color = v; const c = getComputedStyle(probe).color; const m = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/.exec(c); if (m) return [1, 2, 3].map((i) => +m[i] * 255); return c.match(/[\d.]+/g).slice(0, 3).map(Number); };
      const v = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      const out = [];
      for (const d of ["attendance", "leave", "tasks", "money", "approvals", "alert", "it", "neutral"]) {
        const dom = rgb(v(`--dom-${d}`)), soft = rgb(v(`--dom-${d}-soft`)), ink = rgb(v(`--dom-${d}-ink`));
        for (const s of ["--ds-surface-1", "--ds-surface-2", "--ds-bg"]) { out.push([`${d} ink on ${s}`, ink, rgb(v(s)), 4.5], [`${d} colour on ${s}`, dom, rgb(v(s)), 3]); }
        out.push([`${d} ink on its fill`, ink, soft, 4.5], [`${d} colour on its fill`, dom, soft, 3], [`text on ${d} (a count)`, rgb(getComputedStyle(document.documentElement).getPropertyValue("--dh-on-dom").trim() || "#fff"), dom, 4.5]);
      }
      probe.remove();
      return out;
    });
    const weak = pairs.filter(([, f, b, need]) => ratio(f, b) < need).map(([s, f, b]) => `${s} ${ratio(f, b).toFixed(2)}`);
    check(`Z2.${theme}`, `${theme}: every domain colour pair from the tokens (${pairs.length}) meets its contrast`, pairs.length === 72 && weak.length === 0, j(weak));
    await z.ctx.close();
  }
}

console.log("\n--- Errors ---");
check("Z9", "no page or console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
console.log(`\nsd2: passed ${passed}, failed ${failed}`);
await browser.close();
stop();
process.exit(failed ? 1 : 0);