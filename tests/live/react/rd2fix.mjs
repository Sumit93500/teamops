// RD2-fix: the sidebar's accordion again, the arrivals chart's labels, the light look, the master lists' own pages.
//   usage: node rd2fix.mjs <app dist> <repo root> <shots dir>   [ONLY=ACLM] [PORT=9958]
//   A  the sidebar: RT3's accordion (6c48a6b) in RD2's look and groups: shut by default per role, the page's group opens by itself (also after
//      navigation and a tab switch), a heading toggles with aria-expanded, one open at a time, kept per person across a reload; the rail and the
//      phone's More sheet unaffected
//   C  the arrivals chart (addendum 5): the y axis's round ticks, "Expected N" / "Actual N" at NOW never overlapping each other or the NOW
//      badge (1440, 1024), the "N behind" bracket, the table view's labels, contrast 4.5:1 light / dark x six accents, hidden in a shut phone chart
//   L  the look match: the dropdown (halo, panel shadow, search well, tick), the light sidebar's tint, dark unchanged
//   M  the master lists' own pages: 17 pages with their table, back link, breadcrumb, the old ?list= redirect, an unknown list, roles, tabs,
//      the sidebar's highlight, 390 px without sideways scroll, light and dark
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ACLM";
const PORT = process.env.PORT ?? "9958";
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 4000)}` : ""}`); };
const j = JSON.stringify;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const { settled, until } = await import(urlOf(HERE, "../../lib/settled.mjs"));   // CI-FIX 2: wait for the page to come to rest, not a fixed time
const { SWATCHES } = await import(urlOf(ROOT, "app/src/design/accent.js"));
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], admin: ["Aarav Mehta", "EMP-1001"] };
const HOME = { emp: "dashboard/employee.html", mgr: "dashboard/employee.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", admin: "dashboard/admin.html" };
const AT_TIME = "2026-12-30T12:14:00+05:30";
const HUB = "/pages/system/master-data.html";
const OWN = (key) => `/pages/system/master-data/${key}.html`;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { width = 1440, height = 900, theme = "light", accent = "", side = "expanded" } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(AT_TIME));
  await ctx.addInitScript(([label, id, th, acc, sd]) => {
    try { if (localStorage.getItem("rd2fix:seeded")) return; } catch { return; }
    localStorage.clear();
    localStorage.setItem("rd2fix:seeded", "1");
    localStorage.setItem("officeos:sidebar", JSON.stringify(sd));
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th, accent: acc }));
    localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th, accent: acc }));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: Date.now() }));
    localStorage.setItem("officeos:last-activity", String(Date.now()));
  }, [...WHO[who], theme, accent, side]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|favicon/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  return { ctx, t, who };
}
async function go(n, page, ms = 900) { await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready).catch(() => {}); await sleep(n.t, ms); await settled(n.t); }
const forbidden = (n) => n.t.evaluate(() => location.pathname.includes("errors/403") || /You don't have access to this page|You can't see /.test(document.querySelector("main")?.innerText ?? ""));
const where = (n) => n.t.evaluate(() => location.pathname);
const shot = async (n, name, full = false) => { if (SHOTS) await n.t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full }); };
const CONTRAST = `(() => {
  const rgb = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (m) return m[1].split(/[,\\s/]+/).filter(Boolean).slice(0, 3).map(Number); const k = c.match(/color\\(srgb ([^)]+)\\)/); return k ? k[1].split(/\\s+/).slice(0, 3).map((v) => Number(v) * 255) : null; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  window.__ratio = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
})()`;

// ---------------------------------------------------------------- A. the sidebar's accordion ----------------------------------------------------------------
if (ONLY.includes("A")) {
  console.log("\n--- A. Sidebar accordion ---");
  const st = (n) => n.t.evaluate(() => {
    const secs = [...document.querySelectorAll("#sidebar__nav > .nav__section[data-group]")].filter((s) => !["Pinned", "Recent"].includes(s.dataset.group));
    return {
      open: secs.filter((s) => s.dataset.group !== "Home" /* POLISH-2 F sidebar consistency: Home has a fold too, outside the accordion */ && s.querySelector("button.nav__fold")?.getAttribute("aria-expanded") === "true").map((s) => s.dataset.group),
      folds: secs.filter((s) => s.querySelector("button.nav__fold")).length,
      shut: secs.filter((s) => s.hasAttribute("data-folded")).map((s) => s.dataset.group),
      inertShut: secs.filter((s) => s.hasAttribute("data-folded")).every((s) => s.querySelector(".nav__items")?.inert === true),
      hiddenShut: secs.filter((s) => s.hasAttribute("data-folded")).every((s) => getComputedStyle(s.querySelector(".nav__items")).display === "none" || s.querySelector(".nav__items").getClientRects().length === 0),
      chevrons: secs.filter((s) => s.querySelector("button.nav__fold")).every((s) => Boolean(s.querySelector("button.nav__fold .icon, button.nav__fold svg"))),
      homeOpen: secs.find((s) => s.dataset.group === "Home") ? !secs.find((s) => s.dataset.group === "Home").hasAttribute("data-folded") && Boolean(secs.find((s) => s.dataset.group === "Home").querySelector("button.nav__fold")) /* POLISH-2 F sidebar consistency: was no fold */ : null,
      active: document.querySelector("#sidebar .nav__item.is-active:not(.nav__pin)")?.dataset.label ?? null,
      activeGroup: document.querySelector("#sidebar .nav__item.is-active:not(.nav__pin)")?.closest(".nav__section")?.dataset.group ?? null,
    };
  });
  // A1: default per role, on each Home page: every multi-item group shut but Home, each with a chevron button
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) {
    const n = await make(who);
    await go(n, HOME[who], 900);
    const s = await st(n);
    check(`A1.${who}`, `${who}: on the Home page every group is shut (Home open, with a fold: POLISH-2 F sidebar consistency), each fold a button with a chevron`, s.open.length === 0 && s.homeOpen === true && s.chevrons && s.inertShut && s.hiddenShut && s.shut.length === s.folds - 1 /* Home is open */, j(s));
    await n.ctx.close();
  }
  {
    const n = await make("admin");
    await go(n, "attendance/roster.html", 900);
    const s1 = await st(n);
    check("A2", "the page's own group opens by itself, the only one open, its item highlighted", j(s1.open) === j(["Time"]) && s1.activeGroup === "Time", j(s1));
    // navigation inside the app: a link in another (shut) group is reached by opening it; the new page's group opens, the old one shuts
    await n.t.click('.nav__section[data-group="Pay"] button.nav__fold'); await sleep(n.t, 250);
    const s2 = await st(n);
    const exp = await n.t.evaluate(() => document.querySelector('.nav__section[data-group="Pay"] button.nav__fold').getAttribute("aria-expanded"));
    check("A3", "a heading toggles its group (aria-expanded true) and shuts the other one: one open at a time", j(s2.open) === j(["Pay"]) && exp === "true", j(s2));
    await n.t.click('.nav__section[data-group="Pay"] button.nav__fold'); await sleep(n.t, 250);
    const s3 = await st(n);
    check("A4", "pressed again it shuts (aria-expanded false); nothing open", s3.open.length === 0 && !s3.shut.includes("Home"), j(s3));
    await n.t.click('.nav__section[data-group="Pay"] button.nav__fold'); await sleep(n.t, 250);
    await sleep(n.t, 300);
    const payLink = n.t.locator('.nav__section[data-group="Pay"] .nav__items .nav__item:visible').first();
    const payHref = await payLink.getAttribute("href");
    await payLink.click();
    // CI-FIX 2: the page itself can take over 8 s to change on a slow machine (Payroll run works out the month): wait for it, then for rest
    const lit = ([h, g]) => { const a = document.querySelector("#sidebar .nav__item.is-active:not(.nav__pin)"), open = [...document.querySelectorAll("#sidebar__nav > .nav__section[data-group]")].filter((s) => s.dataset.group !== "Home" && s.querySelector("button.nav__fold")?.getAttribute("aria-expanded") === "true").map((s) => s.dataset.group); return (!h || a?.getAttribute("href") === h) && a?.closest(".nav__section")?.dataset.group === g && open.join() === g; };
    await until(n.t, lit, [payHref, "Pay"]); await settled(n.t);
    const s4 = { ...(await st(n)), payHref, path: await where(n) };
    check("A5", "after navigating by the sidebar the new page's group is the open one", j(s4.open) === j(["Pay"]) && s4.activeGroup === "Pay", j(s4));
    // a tab switch: the roster's tab again -> Time opens
    const rosterTab = n.t.locator('#open-tabs .otab[data-page*="attendance/roster"] .otab__link');
    if (await rosterTab.count()) {
      await rosterTab.first().click(); await until(n.t, lit, ["", "Time"]); await sleep(n.t, 900);   // CI-FIX 2
      const s5 = await st(n);
      check("A6", "a tab switch opens the shown page's group (Time) and shuts Pay", j(s5.open) === j(["Time"]), j(s5));
    } else check("A6", "a tab switch opens the shown page's group (the roster's tab exists)", false, "no roster tab");
    // persistence: on the Home page the group last opened by hand comes back after a reload, per person
    await go(n, "dashboard/admin.html", 900);
    await n.t.click('.nav__section[data-group="Reports"] button.nav__fold'); await sleep(n.t, 250);
    await n.t.reload(); await n.t.waitForLoadState("load"); await sleep(n.t, 900); await settled(n.t);
    const s6 = await st(n);
    const stored = await n.t.evaluate(() => localStorage.getItem("officeos:nav-open:EMP-1001"));
    check("A7", "after a reload the group opened by hand is open again (officeos:nav-open:<id>, as RT3)", j(s6.open) === j(["Reports"]) && /Reports/.test(stored ?? ""), j({ s6, stored }));
    await n.t.click('.nav__section[data-group="Reports"] button.nav__fold'); await sleep(n.t, 250);
    await n.t.reload(); await n.t.waitForLoadState("load"); await sleep(n.t, 900); await settled(n.t);
    const s7 = await st(n);
    check("A8", "shut by hand, it stays shut after a reload", s7.open.length === 0, j(s7));
    // keyboard: the heading is a real button, Enter toggles it
    await n.t.focus('.nav__section[data-group="Time"] button.nav__fold'); await n.t.keyboard.press("Enter"); await sleep(n.t, 250);
    const s8 = await st(n);
    check("A9", "the keyboard: Enter on a heading opens its group", j(s8.open) === j(["Time"]), j(s8));
    await shot(n, "A-admin-accordion");
    await n.ctx.close();
  }
  {
    // the collapsed rail at 1280: nothing folds, every item reachable, none inert; the flyout still opens
    const n = await make("admin", { width: 1280, side: "collapsed" });
    await go(n, "attendance/roster.html", 900);
    const r = await n.t.evaluate(() => ({ folded: document.querySelectorAll("#sidebar__nav .nav__section[data-folded]").length, inert: [...document.querySelectorAll("#sidebar__nav .nav__items")].filter((u) => u.inert).length,
      items: document.querySelectorAll("#sidebar__nav .nav__item").length, rail: document.documentElement.dataset.sidebar ?? document.body.dataset.sidebar ?? document.getElementById("sidebar")?.dataset.state ?? null }));
    check("A10", "the collapsed rail (1280): no group folds, no list inert, every item kept", r.folded === 0 && r.inert === 0 && r.items > 30, j(r));
    await n.ctx.close();
  }
  for (const width of [390, 412]) {
    // the phone's More sheet keeps RD2's folds per person: nothing folded at first
    const n = await make("admin", { width, height: 844 });
    await go(n, "dashboard/admin.html", 900);
    await n.t.click("#bottom-more"); await sleep(n.t, 500);
    const p = await n.t.evaluate(() => ({ folded: document.querySelectorAll("#sidebar__nav .nav__section[data-folded]").length, inert: [...document.querySelectorAll("#sidebar__nav .nav__items")].filter((u) => u.inert).length,
      shown: [...document.querySelectorAll("#sidebar__nav .nav__item")].filter((a) => a.getClientRects().length > 0).length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    check(`A11.${width}`, `phone ${width}: the More sheet is as RD2 drew it (no group folded at first, nothing inert, every item shown)`, p.folded === 0 && p.inert === 0 && p.shown > 30 && p.over <= 0, j(p));
    await n.ctx.close();
  }
}

// ---------------------------------------------------------------- C. the arrivals chart's labels ----------------------------------------------------------------
const chartRead = (n) => n.t.evaluate(() => {
  const r = (e) => { if (!e || !e.checkVisibility()) return null; const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right }; };
  const q = (s) => document.querySelector(`#arrivals-chart ${s}`);
  const exp = q(".rd-arrivals__label--exp"), act = q(".rd-arrivals__label--act"), now = q(".rd-arrivals__now b"), gap = q(".rd-arrivals__gap");
  const plot = q(".rd-arrivals__plot");
  const bgOf = (e) => getComputedStyle(e).backgroundColor;
  return { ticks: [...document.querySelectorAll("#arrivals-chart .rd-arrivals__yaxis span")].map((s) => Number(s.textContent)), grid: document.querySelectorAll("#arrivals-chart .rd-arrivals__grid--y").length,
    exp: r(exp), act: r(act), now: r(now), plot: r(plot), expText: exp?.textContent ?? null, actText: act?.textContent ?? null, gap: gap?.textContent?.trim() ?? null,
    tickColor: document.querySelector("#arrivals-chart .rd-arrivals__yaxis span") ? getComputedStyle(document.querySelector("#arrivals-chart .rd-arrivals__yaxis span")).color : null,
    cExp: exp ? window.__ratio(getComputedStyle(exp).color, bgOf(exp)) : 0, cAct: act ? window.__ratio(getComputedStyle(act).color, bgOf(act)) : 0,
    cTick: document.querySelector("#arrivals-chart .rd-arrivals__yaxis span") ? window.__ratio(getComputedStyle(document.querySelector("#arrivals-chart .rd-arrivals__yaxis span")).color, getComputedStyle(document.querySelector("#arrivals-chart").closest(".rd-card, .dh-panel, section") ?? document.body).backgroundColor) : 0,
    cGap: gap?.querySelector("b") ? window.__ratio(getComputedStyle(gap.querySelector("b")).color, bgOf(gap.querySelector("b"))) : 0 };
});
const overlap = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const vgap = (a, b) => (a && b ? Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) : 0);
if (ONLY.includes("C")) {
  console.log("\n--- C. Arrivals chart labels ---");
  for (const width of [1440, 1024]) {
    const n = await make("admin", { width });
    await n.ctx.addInitScript(CONTRAST);
    await go(n, "dashboard/admin.html", 1100);
    const c = await chartRead(n);
    const m = c.expText?.match(/Expected (\d+)/), a = c.actText?.match(/Actual (\d+)/);
    if (width === 1440) {
      check("C1", "the y axis: round ticks 0 / 5 / 10 for the seed at 12:14, each with a light gridline, in the muted text", j(c.ticks) === j([0, 5, 10]) && c.grid === 3, j({ ticks: c.ticks, grid: c.grid, color: c.tickColor }));
      check("C2", "the end labels say \"Expected 9\" and \"Actual 4\"; the bracket says \"5 behind\"", m?.[1] === "9" && a?.[1] === "4" && /^5 behind$/.test(c.gap ?? ""), j({ e: c.expText, a: c.actText, gap: c.gap }));
    }
    check(`C3.${width}`, `${width}: the labels overlap neither each other nor the NOW badge, at least 14 px apart`, c.exp && c.act && !overlap(c.exp, c.act) && !overlap(c.exp, c.now) && !overlap(c.act, c.now) && vgap(c.exp, c.act) >= 14, j({ exp: c.exp, act: c.act, now: c.now }));
    check(`C4.${width}`, `${width}: the labels stay inside the chart's box`, c.exp && c.act && c.plot && [c.exp, c.act].every((b) => b.top >= c.plot.top - 2 && b.bottom <= c.plot.bottom + 2), j({ exp: c.exp, act: c.act, plot: c.plot }));
    await shot(n, `C-chart-${width}`);
    if (width === 1440) {
      await n.t.click("#arrivals-as-table"); await sleep(n.t, 300);
      const foot = await n.t.evaluate(() => document.querySelector("#arrivals-table tfoot")?.textContent?.replace(/\s+/g, " ").trim() ?? null);
      check("C5", "the table view carries the same labels: \"Expected 9\", \"Actual 4\"", /Expected 9/.test(foot ?? "") && /Actual 4/.test(foot ?? ""), foot);
    }
    await n.ctx.close();
  }
  const bad = [];
  for (const theme of ["light", "dark"]) for (const [id] of SWATCHES) {
    const n = await make("admin", { theme, accent: id });
    await n.ctx.addInitScript(CONTRAST);
    await go(n, "dashboard/admin.html", 1000);
    const c = await chartRead(n);
    if (!(c.cExp >= 4.5 && c.cAct >= 4.5 && c.cTick >= 4.5 && c.cGap >= 4.5)) bad.push({ theme, id, e: c.cExp, a: c.cAct, t: c.cTick, g: c.cGap });
    await n.ctx.close();
  }
  check("C6", "contrast 4.5:1 or more for the end labels, the ticks and the bracket, light and dark x six accents", bad.length === 0, j(bad));
  {
    const n = await make("admin", { width: 390, height: 844 });
    await go(n, "dashboard/admin.html", 1100);
    const shut = await n.t.evaluate(() => [".rd-arrivals__label--exp", ".rd-arrivals__label--act", ".rd-arrivals__yaxis", ".rd-arrivals__gap"].map((s) => document.querySelector(`#arrivals-chart ${s}`)?.checkVisibility() ?? false));
    check("C7", "phone 390: with the chart shut the labels, ticks and bracket are hidden", shut.every((v) => v === false), j(shut));
    await n.t.click("#rhythm-chart-toggle"); await sleep(n.t, 400);
    await n.ctx.addInitScript(CONTRAST); await n.t.evaluate(CONTRAST);
    const c = await chartRead(n);
    check("C8", "phone 390: opened, the labels show without overlapping each other or the NOW badge, and no sideways scroll", c.exp && c.act && !overlap(c.exp, c.act) && !overlap(c.exp, c.now) && !overlap(c.act, c.now)
      && (await n.t.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, j({ exp: c.exp, act: c.act, now: c.now }));
    await shot(n, "C-chart-390");
    await n.ctx.close();
  }
}

// ---------------------------------------------------------------- L. the look match ----------------------------------------------------------------
if (ONLY.includes("L")) {
  console.log("\n--- L. Look match ---");
  for (const theme of ["light", "dark"]) {
    const n = await make("hr", { theme });
    await go(n, "attendance/team-attendance.html", 1000);
    await n.t.focus("#team-dept"); await sleep(n.t, 200);
    const halo = await n.t.evaluate(() => getComputedStyle(document.getElementById("team-dept").closest(".ks").querySelector(".ks__box")).boxShadow);
    await n.t.click("#team-dept"); await sleep(n.t, 350);
    const d = await n.t.evaluate(() => {
      const s = document.getElementById("team-dept"), box = s.closest(".ks"), pop = document.querySelector('.ks-pop[data-ks-for="team-dept"]');
      const find = pop?.querySelector(".ks-find__input"), sel = pop?.querySelector('[role="option"][aria-selected="true"]');
      const cs = getComputedStyle(document.documentElement);
      return { popShadow: pop ? getComputedStyle(pop).boxShadow : null, findBg: find ? getComputedStyle(find).backgroundColor : null,
        chip: cs.getPropertyValue("--chip").trim(), selWeight: sel ? getComputedStyle(sel).fontWeight : null, tick: sel ? getComputedStyle(sel.querySelector(".ks-opt__tick")).visibility : null };
    });
    check(`L1.${theme}`, `${theme}: the focused pill has its halo; open, the panel's layered shadow, a filled search well (the chip), a bold ticked row`,
      halo !== "none" && ((d.popShadow ?? "").match(/px, (rgba?|color)\(/g) ?? []).length >= 2 && d.findBg !== "rgba(0, 0, 0, 0)" && Number(d.selWeight) >= 600 && d.tick === "visible", j({ halo, ...d }));
    await shot(n, `L-dropdown-${theme}`);
    await n.ctx.close();
  }
  for (const theme of ["light", "dark"]) {
    const n = await make("admin", { theme });
    await go(n, "dashboard/admin.html", 1000);
    const s = await n.t.evaluate(() => ({ side: getComputedStyle(document.getElementById("sidebar")).backgroundColor, body: getComputedStyle(document.body).backgroundColor,
      fold: getComputedStyle(document.querySelector("#sidebar button.nav__fold .icon, #sidebar button.nav__fold svg")).opacity }));
    if (theme === "light") check("L2.light", "light: the sidebar and the page are tinted, the fold chevrons always shown", s.side !== "rgb(255, 255, 255)" && s.body !== "rgb(243, 245, 247)" && Number(s.fold) > 0.5, j(s));
    else check("L2.dark", "dark: the sidebar and page exactly as RD1 drew them (#14181e, #0c0f13)", s.side === "rgb(20, 24, 30)" && s.body === "rgb(12, 15, 19)", j(s));
    await shot(n, `L-admin-${theme}`);
    await n.ctx.close();
  }
}

// ---------------------------------------------------------------- M. the master lists' own pages ----------------------------------------------------------------
if (ONLY.includes("M")) {
  console.log("\n--- M. Master lists' own pages ---");
  const read = (n) => n.t.evaluate(() => ({ path: location.pathname, h1: document.querySelector("main h1")?.textContent?.trim() ?? null, table: Boolean(document.getElementById("md-table")), rows: document.querySelectorAll("main [data-entry]").length,
    panel: Boolean(document.getElementById("md-panel")), meta: document.getElementById("md-list-meta")?.textContent?.replace(/\s+/g, " ").trim() ?? null,
    back: (() => { const a = [...document.querySelectorAll("main a")].find((x) => /All masters/.test(x.textContent)); return a ? a.getAttribute("href") : null; })(),
    crumb: document.querySelector('main nav[aria-label*="readcrumb" i], main .breadcrumb, main .crumbs')?.textContent?.replace(/\s+/g, " ").trim() ?? null,
    active: document.querySelector("#sidebar .nav__item.is-active:not(.nav__pin)")?.dataset.label ?? null, cards: document.querySelectorAll("main #md-cards a, main .md-cards a").length,
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  const hr = await make("hr");
  await go(hr, HUB, 1000);
  const hrefs = await hr.t.evaluate(() => [...new Set([...document.querySelectorAll('main a[href^="/pages/system/master-data/"]')].map((a) => a.getAttribute("href")).filter((h) => /\/master-data\/[a-z-]+\.html$/.test(h)))]);
  const hub = await read(hr);
  check("M1", "the hub links its 17 list cards to the lists' own pages and draws no list panel", hrefs.length === 17 && !hub.panel && hub.active === "Masters" /* POLISH-2 F sidebar consistency: the link has the section name; was "All masters" */, j({ n: hrefs.length, hrefs, panel: hub.panel, active: hub.active }));
  const adm = await make("admin");
  await go(adm, HUB, 1000);
  const extra = await adm.t.evaluate(() => [...document.querySelectorAll("main [role=tab]")].map((b) => b.textContent.trim()));
  check("M2", "the hub keeps its Lists, Data quality and Seed pack tabs (the Admin)", ["Lists", "Data quality", "Seed pack"].every((l) => extra.includes(l)), j(extra));
  for (const [n, tag] of [[hr, "hr"], [adm, "admin"]]) {
    const bad = [];
    for (const h of hrefs) {
      await go(n, h, 700);
      const r = await read(n);
      if (!(r.path === h && r.table && r.panel && r.h1 && r.meta && /Built in|Editable/.test(r.meta) && /Last change: |No changes yet/.test(r.meta) && /Used by/i.test(r.meta) && r.back === HUB && (r.crumb ?? "").includes("Masters") && (r.crumb ?? "").includes(r.h1) && r.active === "Masters" /* POLISH-2 F sidebar consistency; was "All masters" */ /* POLISH-1 (D7): Masters shows only the hub; was r.h1 */))
        bad.push({ h, ...r });
    }
    check(`M3.${tag}`, `${tag}: every one of the 17 pages opens with its title, badge, last change, used by, breadcrumb, back link, table, and its sidebar item highlighted`, bad.length === 0, j(bad.slice(0, 3)));
  }
  // the back link
  await go(adm, OWN("grades"), 800);
  const arrived = async (p) => { await until(adm.t, (x) => location.pathname === x, p); await settled(adm.t); };   // CI-FIX 2
  await adm.t.locator("main a", { hasText: "All masters" }).first().click(); await arrived(HUB);
  const back = await read(adm);
  check("M4", "\"All masters\" goes back to the hub (cards drawn, Masters highlighted: POLISH-2 F sidebar consistency)", back.path === HUB && back.active === "Masters" && !back.panel, j(back));
  // the old ?list= links redirect, in place
  await go(adm, HUB, 600);
  const h0 = await adm.t.evaluate(() => history.length);
  await go(adm, `${HUB}?list=exit-reasons`, 900);
  const red = await adm.t.evaluate(() => ({ path: location.pathname, search: location.search, len: history.length, table: Boolean(document.getElementById("md-table")) }));
  check("M5", "the old ?list=exit-reasons opens /pages/system/master-data/exit-reasons.html, replacing the entry", red.path === OWN("exit-reasons") && red.search === "" && red.len === h0 + 1 && red.table, j({ h0, red }));
  // an unknown list
  await go(adm, OWN("no-such-list"), 900);
  const nf = await adm.t.evaluate(() => ({ path: location.pathname, links: document.querySelectorAll("main a[href]").length }));
  await go(adm, `${HUB}?list=no-such-list`, 900);
  const nf2 = await where(adm);
  check("M6", "an unknown list (own page or ?list=) gives the not-found page, with a way back", /errors\/404/.test(nf.path) && nf.links > 0 && /errors\/404/.test(nf2), j({ nf, nf2 }));
  // the roles: Finance and an Employee cannot open a list page
  for (const who of ["fin", "emp"]) {
    const n = await make(who);
    await go(n, OWN("grades"), 900);
    const f = await forbidden(n);
    const tab = await n.t.evaluate(() => Boolean(document.getElementById("md-table")));
    check(`M7.${who}`, `${who}: a master list's page is refused (no table)`, f && !tab, j({ f, tab }));
    await n.ctx.close();
  }
  // tabs: each list page its own workspace tab, keyed by its path
  await go(adm, HUB, 800);
  await adm.t.click(`main a[href="${OWN("grades")}"]`); await arrived(OWN("grades"));
  await adm.t.locator("main a", { hasText: "All masters" }).first().click(); await arrived(HUB);
  await adm.t.click(`main a[href="${OWN("offices")}"]`); await arrived(OWN("offices"));
  const tabs = await adm.t.evaluate(() => [...document.querySelectorAll("#open-tabs .otab")].map((t) => ({ key: t.dataset.tab, page: t.dataset.page, on: t.classList.contains("is-active"), text: t.textContent.replace(/[×\s]+/g, " ").trim() })));
  const tg = tabs.find((t) => /master-data\/grades\.html/.test(t.page ?? "")), to = tabs.find((t) => /master-data\/offices\.html/.test(t.page ?? ""));
  check("M8", "each list page is its own tab, keyed by its path: Grades and Offices side by side, Offices the active one", tg && to && tg.key !== to.key && /grades/.test(tg.key) && /offices/.test(to.key) && to.on && !tg.on, j(tabs));
  if (tg) { await adm.t.locator(`#open-tabs .otab[data-tab="${tg.key}"] .otab__link`).click(); await arrived(OWN("grades")); }
  const sw = await read(adm);
  check("M9", "switching to the Grades tab shows Grades, highlighted in the sidebar under an open Masters", sw.path === OWN("grades") && sw.active === "Masters" /* POLISH-2 F sidebar consistency; was "All masters" */ /* POLISH-1 (D7): was "Grades" */ && sw.table, j(sw));
  await adm.ctx.close(); await hr.ctx.close();
  // phone 390 and the themes
  for (const theme of ["light", "dark"]) for (const width of [390, 1440]) {
    const n = await make("hr", { width, height: width === 390 ? 844 : 900, theme });
    await go(n, OWN("leave-types"), 1000);
    const r = await read(n);
    check(`M10.${theme}.${width}`, `${theme} ${width}: a list page draws its list (rows) without sideways scroll`, r.path === OWN("leave-types") && r.rows > 0 && r.over <= 0 && Boolean(r.meta), j(r));
    await shot(n, `M-leave-types-${theme}-${width}`, width === 390);
    await n.ctx.close();
  }
}

check("Z1", "no page error or console error on the way", errs.length === 0, j(errs.slice(0, 5)));
await browser.close();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);