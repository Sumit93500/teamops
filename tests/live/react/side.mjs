// S1's harness (msedge, headless): the collapsible desktop sidebar. Read by meaning (attributes, labels, sizes, focus,
// computed colours), never by pixels. usage: node side.mjs <app dist> <repo root> <shots dir>   [ONLY=DTARKLCWE]
// Fixed clock Mon 28 Sep 2026 10:00 IST, fresh storage each.
//   D  defaults with no choice: 1440 and 1280 expanded, 1279 and 1024 collapsed; 412 keeps the drawer (no toggle) even with
//      "expanded" stored
//   T  the toggle: label and aria-expanded, collapses and expands, focus stays, the choice stored and applied after a reload;
//      the head script marks <html> before any of the app's js runs (no flash); with no choice the width follows the window
//   A  collapsed: every item has a name, its label as a chip on hover AND keyboard focus, the active item marked, group
//      headings hidden, the brand only its mark (its name kept for screen readers), the count on the icon; expanded: every
//      item's icon and label, the headings, the brand's name, the avatar and name, the count pill, aria-current
//   R  every role (admin, hr, fin, emp, a manager): expanded shows every item the role's nav has, the same ones as collapsed
//   K  keyboard: Tab order brand, toggle, the first item; Enter and Space toggle with focus kept
//   L  layout: no sideways scroll at 1440 / 1280 / 1024 in both states on wide pages; a chart and a table re-measure when
//      toggled; the width moves smoothly (0.2 s) and not at all with reduced motion
//   C  contrast of the new pairs on the sidebar (labels, headings, the person's lines, the toggle, the count)
//   M  RT3: the sidebar by module: per role the groups in order and exactly the pages offered before the regrouping (rt3-nav.json), no empty
//      group, Home fixed, no neighbouring groups in one colour, every master list and form one click away from Masters, the open group
//      remembered, the rail's group buttons, Home open in the phone drawer
//   W  shots: 1440 / 1280 / 1024 both states, light and dark; 412 with the drawer open
//   E  no page or console errors
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const { settled, until } = await import(new URL("file:///" + path.join(EDGE, "..", "..", "lib", "settled.mjs").replace(/\\/g, "/")).href);   // CI-FIX 2: wait for the page to come to rest, not a fixed time
const [DIST, , SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "DTARKLCMWE";   // RT3: M
fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const srvN = spawn("python", [path.join(HERE, "spa-serve.py"), "9974", DIST], { stdio: "ignore" });
const stop = () => { try { srvN.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = "http://127.0.0.1:9974";
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(16)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 700)}` : ""}`); };
const j = JSON.stringify;
const errs = [];
const PAGE = "dashboard/admin.html";

async function open(who, page, { width = 1280, theme = "light", side = null, motion = "no-preference", blockJs = false } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", reducedMotion: motion });
  await useLocalFonts(ctx, { motion: true });   // SD2: this harness tests motion itself, so it keeps it on
  await ctx.clock.setFixedTime(new Date("2026-09-28T10:00:00+05:30"));
  await ctx.addInitScript(([w, th, sd]) => {
    if (sessionStorage.getItem("u-set")) return;
    sessionStorage.setItem("u-set", "1"); localStorage.clear();
    localStorage.setItem("officeos:theme", JSON.stringify(th));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 }));
    if (sd) localStorage.setItem("officeos:sidebar", JSON.stringify(sd));
  }, [WHO[who], theme, side]);
  if (blockJs) await ctx.route(/\/assets\/.*\.js$/, (r) => r.abort());
  const t = await ctx.newPage();
  if (!blockJs) {
    t.on("pageerror", (e) => errs.push(`${who} ${page}: ${e.message}`));
    t.on("console", (m) => { if (m.type() === "error") errs.push(`${who} ${page}: console ${m.text()}`); });
  }
  await t.goto(N + "/pages/" + page); await t.waitForLoadState("load");
  if (!blockJs) { await t.evaluate(() => document.fonts.ready); await t.waitForTimeout(400); await settled(t); }
  return { ctx, t };
}
const settle = (t, ms = 350) => t.waitForTimeout(ms);
const state = (t) => t.evaluate(() => {
  const b = document.getElementById("sidebar-toggle"), s = document.getElementById("sidebar");
  return { wide: document.documentElement.hasAttribute("data-nav-wide"), width: Math.round(s.getBoundingClientRect().width),
    label: b?.getAttribute("aria-label") ?? null, expanded: b?.getAttribute("aria-expanded") ?? null, shown: b ? getComputedStyle(b).display !== "none" : false,
    stored: JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.startsWith("officeos:sidebar:")) ?? "officeos:sidebar") ?? "null") /* RD1: the choice is kept per person, "officeos:sidebar:<id>" */, focus: document.activeElement?.id || document.activeElement?.className || null };
});
const vis = (t, sel) => t.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden"; }), sel);

// ---------- D ----------
if (ONLY.includes("D")) {
  console.log("\n--- D. Defaults (no choice stored) ---");
  for (const [w, wide] of [[1440, false], [1280, false], [1279, false], [1024, false]]) {   // POLISH-1 (D6): the rail is the default at every width (was expanded from 1280)
    const n = await open("admin", PAGE, { width: w });
    const s = await state(n.t);
    check(`D1.${w}`, `${w}: ${wide ? "expanded (252 px, RD1; RT2: 264), \"Collapse sidebar\", aria-expanded true" : "collapsed (76 px, RT2), \"Expand sidebar\", aria-expanded false"}`,
      s.wide === wide && s.width === (wide ? 252 : 76) /* RD1: 252 (design-ref), was 264 */ && s.label === (wide ? "Collapse sidebar" : "Expand sidebar") && s.expanded === String(wide) && s.shown && s.stored === null, j(s));
    await n.ctx.close();
  }
  for (const side of [null, "expanded"]) {
    const n = await open("admin", PAGE, { width: 412, side });
    const s = await state(n.t);
    await n.t.click(".topbar__menu-toggle:visible, #bottom-more:visible" /* RD1: under 640 px the bottom bar's More opens the menu */); await settle(n.t);
    const drawer = await n.t.evaluate(() => { const s = document.getElementById("sidebar"); return { open: s.classList.contains("is-open"), width: Math.round(s.getBoundingClientRect().width),
      labels: [...s.querySelectorAll(".nav__trigger-label, .nav__group-title" /* RD1: no section buttons; the group titles */)].filter((l) => l.getBoundingClientRect().width > 0).length }; });
    check(`D2.${side ?? "none"}`, `412${side ? " with \"expanded\" stored" : ""}: no toggle; the drawer opens as before (its section labels shown)`, !s.shown && drawer.open && drawer.labels > 3 && drawer.width > 300, j([s, drawer]));
    await n.ctx.close();
  }
}

// ---------- T ----------
if (ONLY.includes("T")) {
  console.log("\n--- T. The toggle and the choice ---");
  let n = await open("admin", PAGE, { width: 1280 });
  await n.t.click("#sidebar-toggle"); await settle(n.t);
  let s = await state(n.t);
  // POLISH-1 (D6): the rail is the default, so the toggle first expands it, then collapses it (was: collapses, then expands)
  check("T1", "1280: the toggle expands the rail (252 px), says \"Collapse sidebar\", aria-expanded true; stored \"expanded\"; focus on the toggle",
    s.wide && s.width === 252 && s.label === "Collapse sidebar" && s.expanded === "true" && s.stored === "expanded" && s.focus === "sidebar-toggle", j(s));
  await n.t.reload(); await n.t.waitForLoadState("load"); await settle(n.t, 400); await settled(n.t);
  s = await state(n.t);
  check("T2", "after a reload: still expanded", s.wide && s.width === 252 && s.stored === "expanded", j(s));
  await n.t.click("#sidebar-toggle"); await settle(n.t);
  s = await state(n.t);
  check("T3", "the toggle collapses it again (76 px); stored \"collapsed\"", !s.wide && s.width === 76 && s.label === "Expand sidebar" && s.stored === "collapsed", j(s));
  await n.ctx.close();
  n = await open("admin", PAGE, { width: 1024, side: "expanded" });
  s = await state(n.t);
  check("T4", "1024 with \"expanded\" chosen: expanded (the choice wins over the width)", s.wide && s.width === 252 /* RD1: was 264 */, j(s));
  await n.ctx.close();
  n = await open("admin", PAGE, { width: 1440, side: "collapsed" });
  s = await state(n.t);
  check("T5", "1440 with \"collapsed\" chosen: collapsed", !s.wide && s.width === 76, j(s));
  await n.ctx.close();
  for (const [w, side, wide] of [[1440, null, false /* POLISH-1 (D6): the rail by default */], [1440, "collapsed", false], [1024, null, false], [1024, "expanded", true]]) {
    n = await open("admin", PAGE, { width: w, side, blockJs: true });
    const before = await n.t.evaluate(() => ({ wide: document.documentElement.hasAttribute("data-nav-wide"), app: typeof window.__vite_plugin_react_preamble_installed__, root: document.querySelectorAll("#root > :not(#boot)").length /* POLISH-2 H4: the loading shape may stand there */,
      width: getComputedStyle(document.documentElement).getPropertyValue("--sidebar-width").trim() }));
    check(`T6.${w}.${side ?? "none"}`, `before any app js runs (${w}, ${side ?? "no choice"}): <html> is already ${wide ? "expanded" : "collapsed"} (no flash)`, before.wide === wide && before.root === 0, j(before));
    await n.ctx.close();
  }
  n = await open("admin", PAGE, { width: 1440 });
  await n.t.setViewportSize({ width: 1100, height: 900 }); await settle(n.t);
  const narrow = await state(n.t);
  await n.t.setViewportSize({ width: 1300, height: 900 }); await settle(n.t);
  const wider = await state(n.t);
  check("T7", "no choice: the rail at any width (1100 and 1300; POLISH-1 D6: was expanded from 1280), nothing stored", !narrow.wide && narrow.width === 76 && !wider.wide && wider.width === 76 && wider.stored === null, j([narrow, wider]));
  await n.t.click("#sidebar-toggle"); await settle(n.t);   // POLISH-1 (D6): one press expands the default rail (was two: collapse, expand)
  await n.t.setViewportSize({ width: 1100, height: 900 }); await settle(n.t);
  s = await state(n.t);
  check("T8", "once expanded by the person, it stays expanded at 1100", s.wide && s.width === 252 /* RD1: was 264 */ && s.stored === "expanded", j(s));
  await n.ctx.close();
}

// ---------- A ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. Collapsed and expanded, item by item ---");
  let n = await open("admin", PAGE, { width: 1280, side: "collapsed" });
  const names = await n.t.evaluate(() => [...document.querySelectorAll(".sidebar__brand, #sidebar-toggle, #sidebar__nav .rail__btn, #sidebar__nav .rail__pin" /* POLISH-1 (D6): a button per section, its pages in a flyout (RD1: every item) */)]
    .map((e) => (e.getAttribute("aria-label") || e.textContent || "").replace(/\s+/g, " ").trim()));
  // ROUNDB: the brand is OfficeOS's mark, a link to the Dashboard (the company's name left the sidebar)
  check("A1", "collapsed: every rail button and link has a name (the brand: OfficeOS, to the Dashboard)", names.length >= 7 /* POLISH-1: section buttons (was > 8 items) */ && names.every(Boolean) && /^Northwind Technologies.*, go to Home$/.test(names[0]) /* RD1: the company's mark, to Home (design-ref) */, j(names));
  const chip = (sel, i = 0) => n.t.evaluate(([sel, i]) => getComputedStyle(document.querySelectorAll(sel)[i], "::before").content, [sel, i]);
  await n.t.locator("#sidebar__nav .rail__btn").nth(1).hover(); await settle(n.t, 80);   // POLISH-1 (D6): a section button (the flyout opens only after a rest)
  const hoverChip = await n.t.evaluate(() => { const b = document.querySelectorAll("#sidebar__nav .rail__btn")[1], f = document.getElementById(b.getAttribute("aria-controls"));   // ADMIN-HOME-FIX 5b: pointing opens the flyout at once; its title is the label
    return f && !f.hidden ? `"${f.querySelector(".rail-fly__title")?.textContent}"` : "none"; });
  await n.t.mouse.move(900, 600); await settle(n.t, 400);
  await n.t.evaluate(() => document.activeElement?.blur());
  await n.t.focus("#sidebar-toggle"); await n.t.keyboard.press("Tab");
  const focused = await n.t.evaluate(() => document.activeElement?.getAttribute("data-label"));
  const focusChip = await n.t.evaluate(() => getComputedStyle(document.activeElement, "::before").content);
  const toggleChip = await (async () => { await n.t.hover("#sidebar-toggle"); await settle(n.t, 80); return chip("#sidebar-toggle"); })();
  check("A2", "collapsed: the label shows on hover (the flyout's title, ADMIN-HOME-FIX 5b; was a chip), on keyboard focus (the first item), and on the toggle", hoverChip !== "none" && hoverChip.length > 2 && focused && focusChip === `"${focused}"` && toggleChip === "\"Expand sidebar\"", j([hoverChip, focused, focusChip, toggleChip]));
  const marks = await n.t.evaluate(() => { const a = document.querySelector("#sidebar__nav .rail__item.is-current .rail__btn"), o = document.querySelector("#sidebar__nav .rail__item:not(.is-current) .rail__btn");   // POLISH-1 (D6): the section of the page shown
    return { current: a?.getAttribute("aria-current"), activeBg: getComputedStyle(a).backgroundColor, otherBg: getComputedStyle(o).backgroundColor }; });
  check("A3", "collapsed: the active section is marked (aria-current, its own background)", marks.current === "true" /* POLISH-1: a section (was the item, "page") */ && marks.activeBg !== marks.otherBg && marks.activeBg !== "rgba(0, 0, 0, 0)", j(marks));
  const headings = await vis(n.t, "#sidebar__nav .nav__group-title");
  const brand = await n.t.evaluate(() => ({ name: Math.round(document.querySelector(".sidebar__brand-name").getBoundingClientRect().width), mark: Math.round(document.querySelector(".sidebar__brand .office-mark, .sidebar__brand .sidebar__logo" /* RD1: the company's mark */).getBoundingClientRect().width) }));   // ROUNDB: OfficeOS's mark
  const count = await n.t.evaluate(() => { const c = document.querySelector("#sidebar__nav .rail__btn .rail__dot, #sidebar__nav .rail__pin .rail__dot"), b = c?.closest("button, a"), i = b?.getBoundingClientRect(), r = c?.getBoundingClientRect();   // POLISH-1 (D6): a dot on the section's icon; the number in its name
    return c ? { text: (/(\d+)/.exec(b.getAttribute("aria-label") ?? "") ?? [])[1] ?? "", w: Math.round(r.width), inside: r.left >= i.left - 1 && r.right <= i.right + 1 && r.top >= i.top - 1 } : null; });
  const profile = await vis(n.t, ".sidebar__user-name, .sidebar__user-email, #sidebar-signout");   // ROUNDB: the user card's words and button (the rail: the face only)
  const avatar = await vis(n.t, ".topbar .avatar, .topbar [aria-haspopup] .avatar, .topbar__avatar");
  check("A4", "collapsed: no group headings; the brand is its mark only; the count is a small number on the icon; the person's avatar stays in the header",
    headings.every((v) => !v) && brand.name <= 1 && brand.mark >= 28 && count && Number(count.text) > 0 && count.w <= 24 && count.inside && profile.every((v) => !v) && avatar.some(Boolean), j([brand, count, profile, avatar]));
  await n.ctx.close();
  n = await open("admin", PAGE, { width: 1280, side: "expanded" });   // POLISH-1 (D6): the rail is the default; this reads the expanded list
  const ex = await n.t.evaluate(() => {
    const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
    const items = [...document.querySelectorAll("#sidebar__nav a.nav__item")];
    const open = items.filter((a) => !a.closest("[data-folded]"));   // RT2: one group open at a time; folded groups' items wait for their group
    return { items: items.length, open: open.length, folded: document.querySelectorAll("#sidebar__nav [data-folded]").length, labelled: items.filter((a) => shown(a) && a.innerText.trim() && a.getBoundingClientRect().width > 150 && shown(a.querySelector("svg"))).length,
      headings: [...document.querySelectorAll("#sidebar__nav .nav__section:not(.nav__section--single) .nav__group-title")].filter(shown).map((h) => h.textContent),
      triggers: [...document.querySelectorAll("#sidebar__nav .nav__trigger")].filter(shown).length,
      brand: Math.round(document.querySelector(".sidebar__brand-name").getBoundingClientRect().width), person: document.querySelector("#sidebar-user")?.innerText.replace(/\s+/g, " ").trim(),   // ROUNDB: the user card
      avatar: shown(document.querySelector(".sidebar__user-face")), count: document.querySelector("[data-count-waiting] .nav__count")?.textContent,
      active: document.querySelector("#sidebar__nav [aria-current=page]")?.innerText.trim() };
  });
  check("A5", "expanded: every item of the open group shows its icon and label (RT2: the others are folded); the group headings; no section buttons; the brand's name; the avatar and name; the count; Dashboard current",
    ex.items > 20 && ex.open > 0 && ex.folded > 0 /* RD2-fix: RT3's accordion again (RD1 had every group open) */ && ex.labelled === ex.open && ex.headings.length >= 4 && ex.triggers === 0 && ex.brand > 40 /* ROUNDB: "OfficeOS" (60 px), not the company's name */ && /^(AM )?Aarav Mehta( aarav\.mehta@northwind\.com| Admin)$/.test(ex.person) /* POLISH-1 (D16): the initials are drawn by CSS (data-initials), not text */ /* RD1: the card shows the name and role (design-ref); the email is in its menu */ && ex.avatar && Number(ex.count) > 0 && /^(Dashboard|Home)$/.test(ex.active) /* RD1: the first item is Home */, j(ex));
  await n.ctx.close();
}

// ---------- R ----------
if (ONLY.includes("R")) {
  console.log("\n--- R. Every role's items ---");
  for (const who of Object.keys(WHO)) {
    const links = async (side) => { const n = await open(who, PAGE.replace("admin", who === "admin" ? "admin" : who === "fin" ? "finance" : who === "hr" ? "hr" : "employee"), { width: 1280, side });
      const r = await n.t.evaluate(() => [...document.querySelectorAll("#sidebar__nav a")].map((a) => [a.getAttribute("href"), a.textContent.trim(), a.closest("[data-folded]") ? true : (() => { const b = a.getBoundingClientRect(); return b.width > 150 && b.height > 20; })()]));   // RT2: a folded group's items are drawn when it opens
      await n.ctx.close(); return r; };
    const [wide, rail] = [await links("expanded"), await links("collapsed")];
    check(`R1.${who}`, `${who}: expanded shows every item of the role's nav, labelled (${wide.length}), the same links as collapsed`,
      wide.length > 5 && wide.every((x) => x[1] && x[2]) && j([...new Set(wide.map((x) => x[0]))].sort()) === j([...new Set(rail.map((x) => x[0]))].sort()) /* POLISH-1 (D6): the same pages; the rail's order is its sections' */, j(wide.filter((x) => !x[2]).concat([[wide.length, rail.length]])));
  }
}

// ---------- K ----------
if (ONLY.includes("K")) {
  console.log("\n--- K. Keyboard ---");
  for (const side of ["expanded", "collapsed"]) {
    const n = await open("admin", PAGE, { width: 1280, side });
    await n.t.evaluate(() => document.querySelector(".sidebar__brand").focus());
    const order = [await n.t.evaluate(() => document.activeElement.className)];
    for (let i = 0; i < 2; i++) { await n.t.keyboard.press("Tab"); order.push(await n.t.evaluate(() => document.activeElement.id || document.activeElement.getAttribute("aria-label") || document.activeElement.innerText.trim())); }
    check(`K1.${side}`, `${side}: Tab goes brand, the toggle, then Find a page (expanded) or the first pinned page (collapsed) (SD1, RT2)`, order[0].includes("sidebar__brand") && order[1] === "sidebar-toggle" && (side === "expanded" ? order[2] === "menu-search" : order[2] === "rail-btn-home" /* POLISH-1 (D6): the rail's first section button */ /* RD1: no default pins; the rail starts with the Home group's first item */), j(order));   // RT2: in the rail the first pinned page (an admin's: Approvals) comes before the groups
    await n.t.focus("#sidebar-toggle"); await n.t.keyboard.press("Enter"); await settle(n.t);
    const a = await state(n.t);
    await n.t.keyboard.press("Space"); await settle(n.t);
    const b = await state(n.t);
    check(`K2.${side}`, `${side}: Enter toggles, Space toggles back, focus stays on the toggle`, a.wide === (side === "collapsed") && b.wide === (side === "expanded") && a.focus === "sidebar-toggle" && b.focus === "sidebar-toggle", j([a, b]));
    await n.ctx.close();
  }
}

// ---------- L ----------
if (ONLY.includes("L")) {
  console.log("\n--- L. Layout ---");
  const PAGES = ["dashboard/admin.html", "attendance/team-attendance.html", "users/users-list.html", "payroll/payroll-run.html", "system/reports.html", "system/audit-log.html", "inventory/items.html", "requests/approvals-inbox.html"];
  for (const w of [1440, 1280, 1024]) for (const side of ["expanded", "collapsed"]) {
    const bad = [];
    for (const p of PAGES) {
      const n = await open("admin", p, { width: w, side });
      const o = await n.t.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      if (o[0] > o[1]) bad.push([p, o]);
      await n.ctx.close();
    }
    check(`L1.${w}.${side}`, `${w}, ${side}: no sideways scroll on ${PAGES.length} wide pages`, bad.length === 0, j(bad));
  }
  const n = await open("admin", PAGE, { width: 1280, side: "expanded" });   // POLISH-1 (D6): start expanded, as before the rail default
  const measure = () => n.t.evaluate(() => { const svg = document.querySelector("#arrivals-chart .rd-arrivals__plot svg") /* POLISH-2 H11: a chart of the main area (Today's rhythm); the rail keeps its width */ ?? document.querySelector("main .ds-plot__svg")   /* ROUNDC: CH2 */, card = svg?.closest(".ds-card, .card, section");
    const tb = [...document.querySelectorAll("main table:not(.ds-chart__table)")].filter((x) => x.getBoundingClientRect().width > 0).at(-1), tw = tb.parentElement;
    return { chart: Math.round(svg.getBoundingClientRect().width), card: Math.round(card.getBoundingClientRect().width), table: Math.round(tb.getBoundingClientRect().width), wrap: Math.round(tw.getBoundingClientRect().width), main: Math.round(document.getElementById("main").getBoundingClientRect().width) }; });
  const a = await measure();
  await n.t.click("#sidebar-toggle"); await settle(n.t, 700);
  const b = await measure();
  check("L2", "toggled at 1280: main grows by 176 px (RD1: 252 - 76; RT2: 264 - 76 = 188); the chart and the table re-measure to fit (wider, inside their cards)",
    b.main - a.main === 176 /* RD1 */ && b.chart > a.chart + 50 && b.chart <= b.card && b.table > a.table + 50 && b.table <= b.wrap + 1, j([a, b]));
  const tr = await n.t.evaluate(() => [getComputedStyle(document.querySelector(".app")).transitionProperty, getComputedStyle(document.querySelector(".app")).transitionDuration]);
  await n.ctx.close();
  const m = await open("admin", PAGE, { width: 1280, motion: "reduce" });
  const tm = await m.t.evaluate(() => getComputedStyle(document.querySelector(".app")).transitionDuration);
  await m.ctx.close();
  // SD2 (the motion rules: no layout animation): the width changes at once, with or without reduced motion; the labels fade in instead
  check("L3", "the width changes at once (no layout animation), with or without reduced motion", tr[1].split(",").every((d) => parseFloat(d) === 0) && tm.split(",").every((d) => parseFloat(d) < 0.01), j([tr, tm]));   // the app's reduced-motion rule makes every duration 0.01 ms
}

// ---------- C ----------
if (ONLY.includes("C")) {
  console.log("\n--- C. Contrast ---");
  for (const theme of ["light", "dark"]) for (const who of ["admin", "hr", "fin", "emp"]) {
    const n = await open(who, PAGE.replace("admin", { admin: "admin", hr: "hr", fin: "finance", emp: "employee" }[who]), { width: 1280, theme, side: "expanded" /* POLISH-1 (D6): toggled into the rail, as before */ });
    const r = await n.t.evaluate(() => {
      // rgb()/rgba(), or color(srgb r g b / a) with 0-1 channels (what color-mix() computes to)
      const rgb = (s) => { const n = (s.match(/[\d.]+/g) ?? []).map(Number); return s.startsWith("color(srgb") ? n.map((v, i) => (i < 3 ? v * 255 : v)) : n; };
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const over = (fg, bg) => (fg.length === 4 && fg[3] < 1 ? fg.slice(0, 3).map((c, i) => c * fg[3] + bg[i] * (1 - fg[3])) : fg.slice(0, 3));
      const bgOf = (e) => { for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c.length === 3 || (c.length === 4 && c[3] > 0)) return c.length === 4 && c[3] < 1 ? over(c, rgb(getComputedStyle(document.getElementById("sidebar")).backgroundColor)) : c.slice(0, 3); } return [255, 255, 255]; };
      const ratio = (e, prop = "color") => { const bg = bgOf(e), fg = over(rgb(getComputedStyle(e)[prop]), bg); const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x); return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100; };
      const q = (s) => document.querySelector(s);
      return { label: ratio(q("#sidebar__nav .nav__section:not(.nav__section--single) a.nav__item:not(.is-active)")), active: ratio(q("#sidebar__nav a.nav__item.is-active")),
        heading: ratio(q("#sidebar__nav .nav__section:not(.nav__section--single) .nav__group-title")), name: ratio(q(".sidebar__user-name")), role: ratio(q("#sidebar-role")),   // ROUNDB: the user card's name, the role chip
        brand: ratio(q(".sidebar__brand-name")), toggle: ratio(q("#sidebar-toggle")), count: q("[data-count-waiting] .nav__count") ? ratio(q("[data-count-waiting] .nav__count")) : 99,
        footer: ratio(q(".sidebar__user-email") ?? q("#sidebar-role") /* RD1: the card's second line is the role */) };   // ROUNDB: the footer is the user card (its email)
    });
    const low = Object.entries(r).filter(([k, v]) => v < (k === "toggle" ? 3 : 4.5));
    check(`C1.${who}.${theme}`, `${who}, ${theme}: sidebar text 4.5:1 or more, the toggle's icon 3:1 or more`, low.length === 0, j(r));
    await n.ctx.close();
  }
}

// ---------- W ----------
// ---------- M (RT3) ----------
// RT3: the sidebar by module. tests/live/react/rt3-nav.json holds, per role, the pages the sidebar offered before the regrouping (58b6b7d) and
// the new groups' order; the regrouped sidebar must offer exactly those pages (a page dropped or added is caught), in those groups.
if (ONLY.includes("M")) {
  console.log("\n--- M. The sidebar by module (RT3) ---");
  const FROZEN = JSON.parse(fs.readFileSync(path.join(HERE, "rt3-nav.json"), "utf8")).roles;
  const home = (who) => PAGE.replace("admin", who === "admin" ? "admin" : who === "fin" ? "finance" : who === "hr" ? "hr" : "employee");
  const read = (t) => t.evaluate(() => [...document.querySelectorAll('#sidebar__nav .nav__section:not([data-group="Pinned"])')].map((s) => ({ group: s.dataset.group,   /* the pinned links are not a group */ fixed: s.classList.contains("nav__section--fixed"),
    dom: s.querySelector(".nav__gtile")?.dataset.dom ?? s.dataset.dom ?? null, fold: Boolean(s.querySelector(".nav__group-fold, button.nav__fold")) /* RD2-fix: today's fold heading too */,
    colour: (() => { const g = s.querySelector(".nav__gtile"); return g ? getComputedStyle(g).backgroundColor : null; })(),
    items: [...s.querySelectorAll("a.nav__item")].map((a) => ({ href: a.getAttribute("href"), label: a.textContent.trim() })) })));
  const MASTERS = ["/pages/system/master-data.html", "/pages/system/master-data/departments.html", "/pages/system/master-data/designations.html"];   // RD2-fix (item 4): every list on its own page
  const LIST_PAGE = /^\/pages\/system\/master-data\/([a-z-]+)\.html$/;
  const MOVED = ["/pages/users/departments.html", "/pages/access/designations.html"];   // RD2-fix: reached from their list's own page, no longer in Masters
  for (const who of Object.keys(WHO)) {
    const n = await open(who, home(who), { width: 1280, side: "expanded" });
    const g = await read(n.t);
    const PL1_ADDED = ["/pages/help/policies.html", "/pages/company/about.html"], E_ADDED = { admin: ["/pages/system/error-log.html"] };   // POLISH-2 E: the Error log, beside the Audit log, for an Admin
      // PL1: Policies and About join Help and Learning, for everyone
    const want = { ...FROZEN[who], links: [...FROZEN[who].links, ...PL1_ADDED, ...(E_ADDED[who] ?? [])].filter((h) => !MOVED.includes(h)).sort() };   // RD2-fix: MOVED
    const pages = [...new Set(g.flatMap((x) => x.items.map((i) => i.href.split("?")[0].replace(LIST_PAGE, "/pages/system/master-data.html") /* RD2-fix: a list's page counts as the hub, as ?list= did */)))].sort();
    const groupsRD2 = want.groups.flatMap((x) => (x === "People" ? ["People", "Company"] : x === "Help and Learning" ? ["Help"] : [x]));   // RD2 addendum: the new Company group after People; "Help and learning" is "Help"
    check(`M1.${who}`, `${who}: the groups, in module order (${groupsRD2.length})`, j(g.map((x) => x.group)) === j(groupsRD2), j(g.map((x) => x.group)));
    check(`M2.${who}`, `${who}: exactly the ${want.links.length} pages the sidebar offered before the regrouping (none lost, none added)`, j(pages) === j(want.links),
      j({ lost: want.links.filter((h) => !pages.includes(h)), added: pages.filter((h) => !want.links.includes(h)) }));
    check(`M3.${who}`, `${who}: no empty group is drawn; Home first; every group of two pages or more has a fold, a one-page group none (POLISH-2 F sidebar consistency; was Home fixed open with no fold)`, g.every((x) => x.items.length > 0) && g[0].group === "Home" && g[0].fixed && g.every((x) => x.fold === (x.items.length > 1)) && g.slice(1).every((x) => !x.fixed) /* RD2-fix: RT3's rule again (RD1: no fold button anywhere) */,
      j(g.map((x) => [x.group, x.items.length, x.fixed, x.fold])));
    check(`M4.${who}`, `${who}: no group has a colour of its own (RD1: no per-module colours; RT3: no two neighbours alike)`, g.every((x) => x.colour === null), j(g.map((x) => [x.group, x.dom, x.colour])));
    if (who === "admin" || who === "hr") {
      const m = g.find((x) => x.group === "Masters");
      await n.t.goto(N + "/pages/system/master-data.html"); await n.t.waitForLoadState("load"); await settle(n.t, 600); await settled(n.t);
      const lists = [...new Set(await n.t.evaluate((re) => [...document.querySelectorAll("#main a[href]")].map((a) => new RegExp(re).exec(a.getAttribute("href"))?.[1]).filter(Boolean), LIST_PAGE.source))];
      check(`M5.${who}`, `${who}: Masters holds All masters only (POLISH-1 D7: the 17 lists left the sidebar); the hub page links every list (17) to its own page`,
        Boolean(m) && m.items.length === 1 && m.items[0].href === MASTERS[0] && m.items[0].label === "Masters" /* POLISH-2 F sidebar consistency; was "All masters" */ && lists.length === 17, j({ items: m?.items, lists }));
      if (who === "admin") {
        let opened = 0, bad = [];
        await n.t.goto(N + "/pages/system/master-data.html"); await n.t.waitForLoadState("load"); await settle(n.t, 600); await settled(n.t);   // the Masters group opens on its own page
        for (const key of lists) {
          await n.t.goto(N + "/pages/system/master-data.html"); await n.t.waitForLoadState("load"); await settle(n.t, 400); await settled(n.t);
          await n.t.locator(`#main a[href="/pages/system/master-data/${key}.html"]`).first().click(); await until(n.t, (k) => location.pathname === `/pages/system/master-data/${k}.html` && document.getElementById("md-panel"), key); await settled(n.t);   // POLISH-1 (D7): from the hub page (was the sidebar)
          const r = await n.t.evaluate((k) => ({ path: location.pathname, list: new URLSearchParams(location.search).get("list"), pressed: document.querySelector(`.md-card[data-list="${k}"]`)?.classList.contains("is-open") ? "true" : "false" /* RD2: QA-FIX2 D1 made the cards links; the open one is .is-open, no aria-pressed */,
            panel: Boolean(document.getElementById("md-panel")), active: document.querySelector("#sidebar__nav a.is-active")?.getAttribute("href") ?? "" }), key);
          if (r.path === `/pages/system/master-data/${key}.html` && r.panel && r.active === MASTERS[0] /* POLISH-1 (D7): All masters stays lit on a list's page */) opened++; else bad.push([key, r]);   // RD2-fix: the list's own page, its link highlighted (was the hub with ?list= and the card open)
        }
        check("M6", "every master list link on the hub opens the list's own page, with All masters highlighted in the sidebar (POLISH-1 D7)", opened === 17, j(bad.slice(0, 3)));
        for (const href of MOVED) {   // RD2-fix: the Departments and Designations pages are one link away on their list's page (were in Masters)
          await n.t.goto(N + MASTERS[href.includes("depart") ? 1 : 2]); await n.t.waitForLoadState("load"); await settle(n.t, 500); await settled(n.t);
          await n.t.locator(`#md-full-page a[href="${href}"]`).click(); await until(n.t, (h) => location.pathname === h, href);
          check(`M7${href.includes("depart") ? "a" : "b"}`, `the ${href.includes("depart") ? "Departments" : "Designations"} page opens from its master list's page (RD2-fix)`, new URL(n.t.url()).pathname === href, n.t.url());
        }
      }
    }
    await n.ctx.close();
  }
  // the open group is remembered per person; Home pages open the remembered one
  {
    const n = await open("admin", "dashboard/admin.html", { width: 1280, side: "expanded" });
    await n.t.locator('#sidebar__nav .nav__section[data-group="Pay"] .nav__fold').click(); await settle(n.t, 450);   // RD2-fix: RT3's accordion again (RD1 had none)
    await n.t.goto(N + "/pages/requests/approvals-inbox.html"); await n.t.waitForLoadState("load"); await settle(n.t, 600); await settled(n.t);
    const open1 = await n.t.evaluate(() => [...document.querySelectorAll(`#sidebar__nav .nav__section:not([data-folded]):not(.nav__recent):not([data-group="Pinned"])`)].map((s) => s.dataset.group));
    await n.t.reload(); await n.t.waitForLoadState("load"); await settle(n.t, 600); await settled(n.t);
    const open2 = await n.t.evaluate(() => [...document.querySelectorAll(`#sidebar__nav .nav__section:not([data-folded]):not(.nav__recent):not([data-group="Pinned"])`)].map((s) => s.dataset.group));
    await n.t.goto(N + "/pages/attendance/roster.html"); await n.t.waitForLoadState("load"); await settle(n.t, 600); await settled(n.t);
    const open3 = await n.t.evaluate(() => [...document.querySelectorAll(`#sidebar__nav .nav__section:not([data-folded]):not(.nav__recent):not([data-group="Pinned"])`)].map((s) => s.dataset.group));
    const stored = await n.t.evaluate(() => localStorage.getItem("officeos:nav-open:EMP-1001"));
    check("M8", "the group a person opens stays open on a Home page and after a reload; another group's page opens its own group (RD2-fix: RT3's rule again)", j(open1.filter((g) => g !== "Masters")) === j(["Home", "Pay"]) && j(open2.filter((g) => g !== "Masters")) === j(["Home", "Pay"]) && j(open3.filter((g) => g !== "Masters")) === j(["Home", "Time"]) /* POLISH-1 (D7): Masters holds one item (All masters), and a one-item group never folds */ && /Pay/.test(stored ?? ""), j({ open1, open2, open3, stored }));
    await n.ctx.close();
  }
  // the rail (76 px): a group icon per group, each named, with its chip; the phone drawer: Home open with no fold button
  {
    const n = await open("admin", "dashboard/admin.html", { width: 1280, side: "collapsed" });
    const r = await n.t.evaluate(() => [...document.querySelectorAll("#sidebar__nav .rail__btn, #sidebar__nav .rail__pin")].map((b) => [b.dataset.label, (b.getAttribute("aria-label") ?? b.dataset.label).replace(/(, \d+ waiting| \d+)$/, ""), Boolean(b.querySelector("svg"))]));   // POLISH-1 (D6): a button per section (design-ref sidebar-*-rail)
    check("M9", "the rail: every section a named button with an icon, its pages in a flyout (POLISH-1 D6; RD1: every item)", r.length >= 5 && r.every(([l, a, s]) => l && l === a && s), j(r.filter(([l, a, s]) => !(l && l === a && s)).concat([[r.length]])));
    await n.ctx.close();
    const p = await open("emp", "dashboard/employee.html", { width: 412 });
    await p.t.click(".topbar__menu-toggle:visible, #bottom-more:visible" /* RD1: under 640 px the bottom bar's More opens the menu */); await settle(p.t, 600);
    const d = await p.t.evaluate(() => { const h = document.querySelector('#sidebar__nav .nav__section[data-group="Home"]'); return { open: Boolean(h) && !h.classList.contains("is-folded") /* RD1: no accordion */, trigger: Boolean(h?.querySelector(".nav__trigger")),
      shown: [...(h?.querySelectorAll("a.nav__item") ?? [])].filter((a) => a.getBoundingClientRect().height > 20).length, title: h ? getComputedStyle(h.querySelector(".nav__group-title")).display : "" }; });
    check("M10", "the phone drawer: Home is open with its pages shown and no fold button", d.open && !d.trigger && d.shown >= 2 && d.title !== "none", j(d));
    await p.ctx.close();
  }
}

if (ONLY.includes("W")) {
  console.log("\n--- W. Shots ---");
  for (const theme of ["light", "dark"]) {
    for (const w of [1440, 1280, 1024]) for (const side of [null, w === 1024 ? "expanded" : "collapsed"]) {
      const n = await open("admin", PAGE, { width: w, theme, side });
      await n.t.screenshot({ path: path.join(SHOTS, `side-${w}-${side ?? "default"}-${theme}.png`) });
      await n.ctx.close();
    }
    const n = await open("admin", PAGE, { width: 412, theme });
    await n.t.click(".topbar__menu-toggle:visible, #bottom-more:visible" /* RD1: under 640 px the bottom bar's More opens the menu */); await settle(n.t);
    await n.t.screenshot({ path: path.join(SHOTS, `side-412-drawer-${theme}.png`) });
    await n.ctx.close();
  }
  check("W1", "shots written", fs.readdirSync(SHOTS).filter((f) => f.startsWith("side-")).length >= 14);
}

// ---------- E ----------
if (ONLY.includes("E")) check("E1", "no page or console errors", errs.length === 0, j(errs.slice(0, 5)));
await browser.close();
console.log(`\nside: passed ${passed}, failed ${failed}; ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);
