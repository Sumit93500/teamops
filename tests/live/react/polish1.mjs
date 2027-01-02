// POLISH-1: the round's own checks (presentation and safety; no feature changes).
//   usage: node polish1.mjs <app dist> <repo root> <shots dir>   [ONLY=NRCIDAESTBFHKULJP] [PART=1440+1920 | data, for J; look | keys, for P] [PORT=9962]
//   N  Nova is never hidden (NAV-FIX 1): every role's home and pages with and without a Save bar at 1025, 1366, 1440 and 390: the whole button
//      inside the window, above the bars, and a click opens Nova
//   R  the desktop rail (the default; 76 px): one icon per section, a flyout on press with the section's pages and the page shown highlighted,
//      Esc closes and gives focus back, Right opens and focuses the first page; Expand widens to 252 px and is kept per person; reachability:
//      for every role the rail holds exactly the pages the expanded sidebar holds (none hidden), and the master lists are in the search
//   C  sidebar consistency (POLISH-2 F), per role, expanded and in the rail's panels: two pages or more = a heading with the chevron (it opens and
//      shuts); one page = one link row under the section's name, no heading; nothing with a heading, loose items and no chevron
//   I  icons: in the expanded sidebar no two items share an icon (every role)
//   D  Demo tools: Settings -> Demo tools resets only after typing RESET; Users has no Reset button any more
//   A  Add employee opens blank (no sample names in the fields or as placeholders)
//   E  a page that throws shows "Something went wrong" with Reload, inside the shell (the sidebar stays)
//   S  sign-in: the email focused, a wrong password says "Email or password is incorrect." with the attempts left, initials on the role cards
//   T  the date field: the calendar opens from its button, arrows and Enter pick, Esc closes and gives focus back, typing still works
//   B  the workspace tabs: ARIA tabs that are links (POLISH-2 F1; the shown one aria-selected and aria-current), each with its icon, Alt+Left moves a tab, the menu has Close tabs to the right
//   F  list pages on a phone: the filters behind one Filters button with the number in use
//   H  Settings: a vertical section list on a wide screen, a dropdown on a phone, no sideways scroll
//   K  the Admin home: Today's rhythm first and inside the first screen, Your day the right-hand card, Not in yet under it (ADMIN-HOME-FIX), no "N behind expected" banner
//   L  the Error log (POLISH-2 E): the boundary, a script error and a rejected promise each write a row; the page (Admin only), copy, filter, typed Clear; no request
//   J  the home layout (POLISH-2 H11), six roles at 390, 768, 1280, 1440, 1600 and 1920: Check in high up, the hero first, no blank blocks, order, no shift, the same places twice, other data
//   P  POLISH-2 H, a check per item: demo data, a request once per home, empty states, the loading shape, tables, numbers, header and colours, keyboard, tour
//   U  every old address still works (POLISH-2 A2): each page of the old site's pages/, the old query forms and moved pages, and an unknown address
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "NRCIDAESTBFHKULJP";
const PORT = process.env.PORT ?? "9962";
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 4000)}` : ""}`); };
const j = JSON.stringify;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const { settled, until } = await import(urlOf(HERE, "../../lib/settled.mjs"));   // CI-FIX 2: wait for the page to come to rest, not a fixed time
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { mgr: ["Sneha Rao", "EMP-1029"], emp: ["Arjun Kapoor", "EMP-1105"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], admin: ["Aarav Mehta", "EMP-1001"] };
const HOME = { emp: "dashboard/employee.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", admin: "dashboard/admin.html" };
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { width = 1440, height = 900, theme = "light", side = null, init = null, motion = false, fonts } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion, fonts });
  await ctx.clock.setFixedTime(new Date("2026-12-30T12:14:00+05:30"));
  await ctx.addInitScript(([w, label, id, th, sd, extra]) => {
    try { if (localStorage.getItem("p1:seeded")) return; } catch { return; }
    localStorage.clear(); localStorage.setItem("p1:seeded", "1"); localStorage.setItem("officeos:theme", th);
    if (sd) localStorage.setItem("officeos:sidebar", JSON.stringify(sd));
    if (w) { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: Date.now() })); localStorage.setItem("officeos:last-activity", String(Date.now())); }
    if (extra) for (const [k, v] of Object.entries(extra)) sessionStorage.setItem(k, v);
  }, [who, ...(WHO[who] ?? ["", ""]), theme, side, init]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  return { ctx, t, who };
}
const ADD_IT = () => {   // the IT person, as rd2.mjs adds her: a copy of Arjun with the role it
  const b = JSON.parse(localStorage.getItem("officeos:users")); b.records.push({ ...b.records.find((x) => x.id === "EMP-1105"), id: "EMP-1106", name: "Isha Kulkarni", email: "isha.kulkarni@northwind.com", department: "IT", designation: "IT Engineer", role: "it", reportingManagerId: null, reportingManager: "", dateOfJoining: "1 Apr 2024" });
  b.nextIdNum = 1107; localStorage.setItem("officeos:users", JSON.stringify(b)); localStorage.setItem("officeos:session", JSON.stringify({ userLabel: "Isha Kulkarni", employeeId: "EMP-1106", signedInAt: Date.now() }));
};
const go = async (n, p, ms = 900) => { await n.t.goto(`${N}/pages/${p}`); await sleep(n.t, ms); await settled(n.t); };

// ---------------------------------------------------------------- N. Nova ----------------------------------------------------------------
// NAV-FIX 1 (was POLISH-1 D5: docked to a sliver at the edge over any control or text): the closed button is never hidden. Every role's home
// and a sample of pages, one with a Save bar in a card's footer, two with a form's own bar; at 390 every page has the tab bar
if (ONLY.includes("N")) {
  console.log("\n--- N. Nova is never hidden ---");
  const LOOK = ["admin", "hr", "fin", "mgr", "emp", "it"].map((w) => [w, HOME[w] ?? HOME.emp, "home"]);
  const PAGES = [...LOOK, ["admin", "users/users-list.html"], ["admin", "system/settings.html", "bar"], ["admin", "users/user-form.html", "bar"], ["emp", "leave/apply-leave.html", "bar"], ["emp", "requests/claim-expense.html", "bar"], ["emp", "attendance/my-attendance.html"]];
  const nova = (t) => t.evaluate(() => {
    const fab = document.querySelector("#nova-open"), launch = fab?.closest(".nova-launch"); if (!fab) return { ok: false, why: "no button" };
    const r = fab.getBoundingClientRect(), cs = getComputedStyle(fab), ls = getComputedStyle(launch), why = [];
    if (!(r.width >= 40 && r.left >= 0 && r.top >= 0 && r.right <= document.documentElement.clientWidth && r.bottom <= innerHeight)) why.push("not whole inside the window");
    for (const s of [cs, ls]) { if (s.transform !== "none" || s.translate !== "none") why.push("moved"); if (s.visibility !== "visible" || s.display === "none" || Number(s.opacity) < 1) why.push("hidden"); }
    for (const [x, y] of [[0.5, 0.5], [0.15, 0.5], [0.85, 0.5], [0.5, 0.15], [0.5, 0.85]]) if (!fab.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))) why.push("something is over it");
    const bars = [...document.querySelectorAll("#main :is(form > .ds-form-actions, form.card > .card__footer, .perf-sticky), .bbar")].map((e) => e.getBoundingClientRect()).filter((b) => b.width && b.top < innerHeight && b.bottom > innerHeight - 24 - (innerWidth < 640 ? 62 : 0));   // stuck at the floor (on a phone: the tab bar's top), or at rest within 24 px of it; higher up a bar passes under like any content
    if (bars.some((b) => b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top)) why.push("over an action bar or the tab bar");
    return { ok: !why.length, why: [...new Set(why)], box: [r.left, r.top, r.right, r.bottom].map(Math.round), bars: bars.length };
  });
  await Promise.all([1025, 1366, 1440, 390].map(async (width) => {
    for (const who of ["admin", "hr", "fin", "mgr", "emp", "it"]) {
      const n = await make(who === "it" ? "emp" : who, { width, height: width === 390 ? 844 : 800 });
      if (who === "it") { await go(n, HOME.emp, 300); await n.t.evaluate(ADD_IT); }
      for (const [, p, kind] of PAGES.filter((x) => x[0] === who)) {
        await go(n, p, 700);
        const top = await nova(n.t);
        await n.t.click("#nova-open"); const opens = await until(n.t, () => document.getElementById("nova-panel")?.checkVisibility(), null, 5000);
        await n.t.keyboard.press("Escape"); await until(n.t, () => !document.getElementById("nova-panel"), null, 5000); await sleep(n.t, 250);
        // mid-page and at the end (on a phone it steps aside while scrolling down and is back on the way up: RT4b)
        const later = [];
        for (const y of [500, 1e6]) { await n.t.evaluate((y) => window.scrollTo(0, y), y); await sleep(n.t, 250); if (width === 390) { await n.t.evaluate(() => window.scrollBy(0, -40)); await sleep(n.t, 350); } later.push(await nova(n.t)); }
        check(`N.${width}.${who}.${p.split("/")[1].replace(".html", "")}`, `${width} px, ${who}, ${p}: Nova's whole button is inside the window, not moved, hidden or covered${kind === "bar" ? ", above the Save bar" : ""}${width === 390 ? ", above the tab bar" : ""}, at the top, mid-page and at the end; a click opens Nova`,
          top.ok && later.every((x) => x.ok) && opens && (kind !== "bar" || top.bars > 0), j({ top, later, opens }));
      }
      if (who === "admin") {   // the bar on two or three lines (other fonts, a longer message): the button rises with it, and comes down again
        await go(n, "system/settings.html", 700); const low = await nova(n.t);
        await n.t.addStyleTag({ content: "#main form > .ds-form-actions { min-height: 170px; }" }); await sleep(n.t, 300); const high = await nova(n.t);
        check(`N.${width}.tall`, `${width} px: a Save bar that grows to 170 px lifts Nova above it`, low.ok && high.ok && high.box[3] < low.box[3], j({ low, high }));
      }
      if (SHOTS && who === "emp") await n.t.screenshot({ path: path.join(SHOTS, `nova-${width}.png`) });
      await n.ctx.close();
    }
  }));
}

// ---------------------------------------------------------------- R. the rail ----------------------------------------------------------------
if (ONLY.includes("R")) {
  console.log("\n--- R. The desktop rail, its flyouts, and every page reachable ---");
  const n = await make("admin", { width: 1440 });
  await go(n, "attendance/roster.html", 1200);
  const base = await n.t.evaluate(() => ({ wide: document.documentElement.hasAttribute("data-nav-wide"), w: Math.round(document.getElementById("sidebar")?.getBoundingClientRect().width ?? 0), btns: [...document.querySelectorAll("#sidebar .rail__btn")].map((b) => b.id) }));
  check("R1", "1440, nothing chosen: the rail is the default (about 76 px), one icon per section (at most 8, with pinned pages above)", !base.wide && base.w >= 64 && base.w <= 90 && base.btns.length >= 5 && base.btns.length <= 9, j(base));
  await n.t.click("#rail-btn-time"); await sleep(n.t, 300);
  const fly = await n.t.evaluate(() => { const f = document.getElementById("rail-fly-time"); const cur = f?.querySelector('[aria-current="page"]'); return { open: f && !f.hidden, exp: document.getElementById("rail-btn-time")?.getAttribute("aria-expanded"), links: f ? [...f.querySelectorAll("a.nav__item")].filter((a) => a.getClientRects().length).length : 0, cur: cur?.getAttribute("href") ?? null }; });
  check("R2", "pressing Time opens its flyout (aria-expanded), its pages listed, the page shown (Roster) highlighted", fly.open && fly.exp === "true" && fly.links >= 3 && /attendance\/roster\.html$/.test(fly.cur ?? ""), j(fly));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  const esc = await n.t.evaluate(() => ({ open: !document.getElementById("rail-fly-time")?.hidden, focus: document.activeElement?.id }));
  check("R3", "Esc closes it and gives focus back to the Time icon", !esc.open && esc.focus === "rail-btn-time", j(esc));
  await n.t.keyboard.press("ArrowRight"); await sleep(n.t, 250);
  const kb = await n.t.evaluate(() => ({ open: !document.getElementById("rail-fly-time")?.hidden, inFly: Boolean(document.activeElement?.closest("#rail-fly-time")) }));
  check("R4", "Right on the icon opens the flyout with focus on its first page", kb.open && kb.inFly, j(kb));
  await n.t.mouse.click(900, 500); await sleep(n.t, 250);
  check("R5", "a press outside closes it", await n.t.evaluate(() => document.getElementById("rail-fly-time")?.hidden === true));
  await n.t.click("#sidebar-toggle"); await sleep(n.t, 500);
  const wide = await n.t.evaluate(() => ({ wide: document.documentElement.hasAttribute("data-nav-wide"), w: Math.round(document.getElementById("sidebar")?.getBoundingClientRect().width ?? 0), kept: localStorage.getItem("officeos:sidebar:EMP-1001") ?? localStorage.getItem("officeos:sidebar") }));
  check("R6", "Expand widens it to about 252 px, kept per person", wide.wide && wide.w >= 230 && wide.w <= 270 && /expanded/.test(wide.kept ?? ""), j(wide));
  await n.ctx.close();
  for (const who of ["admin", "hr", "fin", "emp"]) {
    const hrefs = async (side) => { const m = await make(who, { width: 1440, side }); await go(m, HOME[who], 1200);
      const h = await m.t.evaluate(() => [...new Set([...document.querySelectorAll("#sidebar a[href]")].map((a) => a.getAttribute("href").split("?")[0]).filter((h) => h.startsWith("/pages/")))].sort());
      await m.ctx.close(); return h; };
    const rail = await hrefs(null), full = await hrefs("expanded");
    const lost = full.filter((h) => !rail.includes(h)), extra = rail.filter((h) => !full.includes(h));
    check(`R7.${who}`, `${who}: every page of the expanded sidebar is in the rail (a flyout or More): ${full.length} pages, none hidden`, full.length > 5 && lost.length === 0 && extra.length === 0, j({ lost, extra }));
  }
  const m = await make("admin", { width: 1440 });
  await go(m, HOME.admin, 1200);
  await m.t.keyboard.press("Control+k"); await sleep(m.t, 400);
  await m.t.keyboard.type("Departments"); await sleep(m.t, 500);
  const found = await m.t.evaluate(() => [...document.querySelectorAll("[role=option], .nav__find-list a, .cmdk a, .cmdk [role=option]")].map((e) => e.textContent.trim()).filter((x) => /Departments/i.test(x)).length);
  check("R8", "a master list (Departments) is found with Ctrl+K although the sidebar lists only the hub", found > 0, found);
  await m.ctx.close();
  // Employee: about twelve everyday pages, the rest under More
  const e = await make("emp", { width: 1440 });
  await go(e, HOME.emp, 1200);
  const emp = await e.t.evaluate(() => ({ more: Boolean(document.getElementById("rail-btn-more")), shown: [...document.querySelectorAll("#sidebar .rail-fly:not(#rail-fly-more) a.nav__item")].filter((a) => !a.closest("[hidden]") || a.closest(".rail-fly")).length }));
  check("R9", "the Employee's rail: about twelve everyday pages and one More for the rest", emp.more && emp.shown >= 8 && emp.shown <= 16, j(emp));
  {   // ADMIN-HOME-FIX 5b: every page in the flyout (no Show all), open at once, closing with intent, the list scrolls under its title
    const x = await make("admin", { width: 1440, side: "expanded" }); await go(x, HOME.admin, 1200);
    const want = await x.t.evaluate(() => [...document.querySelectorAll('#sidebar__nav .nav__section[data-group="Assets and IT"] a.nav__item')].map((a) => a.getAttribute("href")));
    await x.ctx.close();
    const a = await make("admin", { width: 1440 }); await go(a, HOME.admin, 1200);
    const frame = () => a.t.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const isOpen = (k) => a.t.evaluate((k) => document.getElementById(`rail-fly-${k}`)?.hidden === false, k);
    const b = await a.t.locator("#rail-btn-assets").boundingBox();
    await a.t.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await frame();
    const atOnce = await isOpen("assets");
    const got = await a.t.evaluate(() => [...document.querySelectorAll("#rail-fly-assets a.nav__item")].map((l) => l.getAttribute("href")));
    const showAll = await a.t.evaluate(() => document.querySelectorAll(".rail-fly__all").length + [...document.querySelectorAll(".rail-fly")].filter((f) => /Show all/.test(f.textContent)).length);
    check("R10", `no "Show all": Admin's Assets and IT flyout lists every one of its ${want.length} pages (13 expected)`, showAll === 0 && want.length >= 13 && got.length === want.length && want.every((h) => got.includes(h)), j({ want: want.length, got: got.length, showAll }));
    check("R11", "pointing at an icon opens its flyout at once (within one frame: no delay)", atOnce);
    const last = await a.t.locator("#rail-fly-assets a.nav__item").last().boundingBox();
    const [x0, y0, x1, y1] = [b.x + b.width / 2, b.y + b.height / 2, last.x + 30, last.y + last.height / 2];
    let stayed = true;
    for (let i = 1; i <= 12; i++) { await a.t.mouse.move(x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * i) / 12); await sleep(a.t, 10);   /* CI-FIX: was 25; the pointer must not count as at rest (100 ms) on a slow runner */ if (!(await isOpen("assets"))) stayed = false; }
    await sleep(a.t, 300);
    check("R12", "moving the pointer straight from the icon to the panel's last page does not close it", stayed && (await isOpen("assets")));
    await a.t.mouse.move(900, 600); await sleep(a.t, 350);
    check("R13", "leaving the rail and the panel closes it (after a short wait)", !(await isOpen("assets")));
    const tb = await a.t.locator("#rail-btn-time").boundingBox(), ab = await a.t.locator("#rail-btn-assets").boundingBox();
    await a.t.mouse.move(ab.x + ab.width / 2, ab.y + ab.height / 2); await frame();
    await a.t.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await frame();
    const sw = await a.t.evaluate(() => ({ time: document.getElementById("rail-fly-time")?.hidden === false, assets: document.getElementById("rail-fly-assets")?.hidden === false, swap: document.getElementById("rail-fly-time")?.classList.contains("rail-fly--swap"), anim: getComputedStyle(document.getElementById("rail-fly-time")).animationName }));
    check("R14", "moving from one icon to another swaps the panel at once, with no fade", sw.time && !sw.assets && sw.swap && sw.anim === "none", j(sw));
    await a.ctx.close();
    const s = await make("admin", { width: 1440, height: 520 }); await go(s, HOME.admin, 1200);
    await s.t.click("#rail-btn-assets"); await sleep(s.t, 200);
    const sc = await s.t.evaluate(() => { const f = document.getElementById("rail-fly-assets"), l = f.querySelector(".rail-fly__scroll"), t = f.querySelector(".rail-fly__title"); const r = f.getBoundingClientRect();
      const before = { scrolls: l.scrollHeight > l.clientHeight + 4, fade: l.hasAttribute("data-below"), inside: r.top >= 0 && r.bottom <= innerHeight };
      l.scrollTop = l.scrollHeight; return new Promise((res) => requestAnimationFrame(() => res({ ...before, titleTop: Math.round(t.getBoundingClientRect().top - r.top), fadeAtEnd: l.hasAttribute("data-below") }))); });
    check("R15", "520 px tall: the list scrolls inside the panel, the title stays at its top, a fade shows while more is below and goes at the end", sc.scrolls && sc.fade && sc.inside && sc.titleTop < 20 && !sc.fadeAtEnd, j(sc));
    await s.ctx.close();
  }
  {   // CI-FIX: icon to icon. B opens within one frame and A closes, and B is STILL open after A's close timer has had its turn
    const a = await make("admin", { width: 1440 }); await go(a, HOME.admin, 1200);
    const frame = () => a.t.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const openNow = () => a.t.evaluate(() => [...document.querySelectorAll(".rail-fly")].filter((f) => !f.hidden).map((f) => f.id.replace("rail-fly-", "")));
    const box = async (k) => a.t.locator(`#rail-btn-${k}`).boundingBox();
    const mid = (b) => [b.x + b.width / 2, b.y + b.height / 2];
    const away = async () => { await a.t.mouse.move(900, 600); await sleep(a.t, 500); };
    const swap = async (from, to, p0, p1, steps) => {
      await away(); await a.t.mouse.move(...p0); await sleep(a.t, 300);
      const first = await openNow();
      await a.t.mouse.move(...p1, { steps }); await frame();
      const soon = await openNow();
      await sleep(a.t, 500); const later = await openNow();
      await sleep(a.t, 1200); const late = await openNow();
      return { from, to, first, soon, later, late, ok: j(first) === j([from]) && [soon, later, late].every((x) => j(x) === j([to])) };
    };
    const A = "time", UP = "me", DOWN = "assets";
    const ab = await box(A), ub = await box(UP), db = await box(DOWN);
    const got = [];
    for (const [to, b] of [[UP, ub], [DOWN, db]]) for (const steps of [1, 8]) got.push(await swap(A, to, mid(ab), mid(b), steps));
    // diagonal, but not toward the panel (leftward): from A's right part to the other icon's left part
    for (const [to, b] of [[UP, ub], [DOWN, db]]) got.push(await swap(A, to, [ab.x + ab.width - 6, mid(ab)[1]], [b.x + 6, mid(b)[1]], 1));
    check("R16", "moving from one rail icon to another (above and below, one jump and in steps, straight and away from the panel): the new panel within one frame, the old one gone, and it stays open",
      got.every((g) => g.ok), j(got.filter((g) => !g.ok).slice(0, 3)));
    // rightward onto the next icon (the direction of the panel): it may wait while the pointer is heading there, but not once the pointer rests
    await away(); const tb = await box("pay");
    await a.t.mouse.move(ab.x + 8, mid(ab)[1]); await sleep(a.t, 300);
    await a.t.mouse.move(tb.x + tb.width - 4, tb.y + 4, { steps: 3 }); await sleep(a.t, 600);
    const rest = await openNow(); await sleep(a.t, 1200); const restLate = await openNow();
    check("R17", "a pointer that comes to rest on another icon after moving toward the panel gets that icon's panel, and keeps it", j(rest) === j(["pay"]) && j(restLate) === j(["pay"]), j({ rest, restLate }));
    await a.ctx.close();
  }
  {   // POLISH-2 F: a click on an icon whose panel pointing opened keeps it open; a click on one a click opened closes it
    const a = await make("admin", { width: 1440 }); await go(a, HOME.admin, 1200);
    const isOpen = (k) => a.t.evaluate((k) => document.getElementById(`rail-fly-${k}`)?.hidden === false, k);
    const b = await a.t.locator("#rail-btn-time").boundingBox(), at = [b.x + b.width / 2, b.y + b.height / 2];
    await a.t.mouse.move(...at); await sleep(a.t, 250); const hovered = await isOpen("time");
    await a.t.mouse.down(); await a.t.mouse.up(); await sleep(a.t, 250); const kept = await isOpen("time");
    await a.t.mouse.move(900, 600); await sleep(a.t, 700); const stays = await isOpen("time");
    check("R18", "a click on an icon whose panel was opened by pointing keeps it open (and it stays when the pointer leaves, as any clicked panel)", hovered && kept && stays, j({ hovered, kept, stays }));
    await a.t.mouse.move(...at); await a.t.mouse.down(); await a.t.mouse.up(); await sleep(a.t, 250); const shut = !(await isOpen("time"));
    // opened by a click alone (the keyboard's focus stays off it: dispatched with no pointer over the icon)
    await a.t.mouse.move(900, 600); await sleep(a.t, 400);
    const byClick = async () => { await a.t.evaluate(() => document.getElementById("rail-btn-pay").click()); await sleep(a.t, 200); return isOpen("pay"); };
    const on = await byClick(), off = !(await byClick());
    check("R19", "a click on an icon whose panel was opened by a click closes it", shut && on && off, j({ shut, on, off }));
    await a.ctx.close();
  }
  await e.ctx.close();
}

// ---------------------------------------------------------------- C. sidebar consistency ----------------------------------------------------------------
if (ONLY.includes("C")) {
  console.log("\n--- C. Every sidebar section by one rule (POLISH-2 F) ---");
  for (const [who, page] of [["admin", HOME.admin], ["hr", HOME.hr], ["fin", HOME.fin], ["mgr", HOME.emp], ["emp", HOME.emp]]) {
    const n = await make(who, { side: "expanded" }); await go(n, page, 1200);
    const s = await n.t.evaluate(() => [...document.querySelectorAll("#sidebar__nav > .nav__section:not(.nav__pinned)")].map((x) => { const btn = x.querySelector("button.nav__fold"), row = x.querySelector(".nav__item"), cs = getComputedStyle(row);
      return { g: x.dataset.group, links: x.querySelectorAll("a.nav__item").length, heading: Boolean(x.querySelector(".nav__group-title")), chevron: Boolean(btn?.querySelector("svg.icon")), exp: btn?.getAttribute("aria-expanded") ?? null, shut: "folded" in x.dataset,
        text: row.querySelector(".nav__label").textContent, icon: Boolean(row.querySelector("svg.icon")), tab: row.tabIndex, look: x.querySelectorAll("a.nav__item").length === 1 || !("folded" in x.dataset) ? [Math.round(row.getBoundingClientRect().height), cs.fontSize, cs.paddingLeft].join() : null }; }));
    const many = s.filter((x) => x.links > 1), one = s.filter((x) => x.links === 1), looks = [...new Set(s.map((x) => x.look).filter(Boolean))];
    check(`C1.${who}`, `${who}: ${many.length} sections of two pages or more, each a heading with the chevron, open or shut as it says`, many.length > 2 && many.every((x) => x.heading && x.chevron && (x.exp === "true") === !x.shut), j(many.filter((x) => !(x.heading && x.chevron))));
    check(`C2.${who}`, `${who}: ${one.length} one-page sections (${one.map((x) => x.g).join(", ") || "none"}), each one link under the section's name with an icon, no heading, the other rows' size`, one.every((x) => !x.heading && !x.chevron && x.text === x.g && x.icon && x.tab === 0) && looks.length === 1, j({ one, looks }));
    if (who === "admin") {   // Home folds too, and opens again on its own page; a one-page section shows its page and takes the keyboard
      const home = () => n.t.evaluate(() => document.querySelector('#sidebar__nav [data-group="Home"] .nav__fold').getAttribute("aria-expanded"));
      const h0 = await home(); await n.t.click('#sidebar__nav [data-group="Home"] .nav__fold'); await sleep(n.t, 200); const h1 = await home();
      await n.t.focus('#sidebar__nav [data-group="Setup"] .nav__fold'); await n.t.keyboard.press("Enter"); await sleep(n.t, 300); await n.t.keyboard.press("Tab"); await n.t.keyboard.press("Enter"); await sleep(n.t, 900);   // NAV-FIX 1: Masters is Setup's first page
      const m = await n.t.evaluate(() => { const a = document.querySelector('#sidebar__nav [data-group="Setup"] a.nav__item'); return { at: location.pathname, cur: a.getAttribute("aria-current"), on: a.classList.contains("is-active") }; }), h2 = await home();
      await go(n, HOME.admin, 900); const h3 = await home();
      check("C3", "Home starts open, folds by its heading, stays folded on another page and opens again on its own; Setup opens by the keyboard, Masters is its first page and shows it is the current one", h0 === "true" && h1 === "false" && h2 === "false" && h3 === "true" && /master-data\.html$/.test(m.at) && m.cur === "page" && m.on, j({ h0, h1, h2, h3, m }));
    }
    const r = await make(who); await go(r, page, 1200);
    const f = await r.t.evaluate(() => [...document.querySelectorAll(".rail-fly__group")].map((x) => ({ fly: x.closest(".rail-fly").id, g: x.dataset.group, links: [...x.querySelectorAll("a.nav__item")].map((l) => l.querySelector(".nav__label").textContent), heading: Boolean(x.querySelector(".rail-fly__head")) })));
    const total = (g) => s.find((x) => x.g === g)?.links ?? 0;
    check(`C4.${who}`, `${who}: in the rail's panels a one-page section is one link under its name, and no lone link has a heading`, f.length > 3 && f.every((x) => x.links.length > 1 || (!x.heading && (total(x.g) > 1 || x.links[0] === x.g))), j(f.filter((x) => x.links.length === 1)));
    if (who === "admin" || who === "hr") {   // NAV-FIX 1
      const MD = "/pages/system/master-data.html", full = ["Masters", "Users", "Roles & permissions", "Audit log", "Error log", "Connected apps", "Settings", "Approval workflows", "Notifications"];
      await go(n, page, 900);
      const wide = await n.t.evaluate(() => [...document.querySelectorAll('#sidebar__nav [data-group="Setup"] a.nav__item')].map((a) => [a.dataset.label, a.getAttribute("href")]));
      const fly = await r.t.evaluate(() => ({ title: document.querySelector("#rail-fly-admin .rail-fly__title")?.textContent, groups: [...document.querySelectorAll("#rail-fly-admin .rail-fly__group")].map((g) => [g.dataset.group, [...g.querySelectorAll("a.nav__item")].map((a) => [a.dataset.label, a.getAttribute("href")])]) }));
      const setup = fly.groups.find((g) => g[0] === "Setup")?.[1], reports = fly.groups.find((g) => g[0] === "Reports")?.[1] ?? [];
      check(`C5.${who}`, `${who}: Masters is the first page of Setup, in the sidebar and in the rail's Reports and setup panel, and nowhere else`, j(wide[0]) === j(["Masters", MD]) && j(setup) === j(wide) && fly.title === "Reports and setup" && j(fly.groups.map((g) => g[0])) === j(["Reports", "Setup"])
        && !reports.some((x) => x[1] === MD) && !s.some((x) => x.g === "Masters") && (who === "admin" ? j(wide.map((x) => x[0])) === j(full) : wide.length > 1), j({ wide, fly }));
    }
    await r.ctx.close(); await n.ctx.close();
  }
  {   // NAV-FIX 1: a person who may open Masters and nothing else in Setup (Arjun, given departments:edit as his own extra permission)
    const see = {};
    for (const side of ["expanded", null]) {
      const n = await make("emp", { side }); await go(n, HOME.emp, 500);
      await n.t.evaluate(() => { const b = JSON.parse(localStorage.getItem("officeos:users")); b.records.find((x) => x.id === "EMP-1105").grantPermissions = ["departments:edit"]; localStorage.setItem("officeos:users", JSON.stringify(b)); });
      await go(n, HOME.emp, 700);
      see[side ?? "rail"] = await n.t.evaluate(() => [...document.querySelectorAll('#sidebar [data-group="Setup"]')].map((x) => [x.querySelector(".nav__group-title")?.textContent ?? null, [...x.querySelectorAll("a.nav__item")].map((a) => a.dataset.label)]));
      await n.ctx.close();
    }
    check("C6", "a person with Masters only in Setup sees the Setup heading with just Masters, in the sidebar and in the rail", j(see) === j({ expanded: [["Setup", ["Masters"]]], rail: [["Setup", ["Masters"]]] }), j(see));
  }
}

// ---------------------------------------------------------------- I. icons ----------------------------------------------------------------
if (ONLY.includes("I")) {
  console.log("\n--- I. Every sidebar item has its own icon ---");
  for (const who of ["admin", "hr", "fin", "emp"]) {
    const n = await make(who, { width: 1440, side: "expanded" });
    await go(n, HOME[who], 1200);
    const r = await n.t.evaluate(() => { const items = [...document.querySelectorAll("#sidebar a.nav__item")].filter((a) => a.querySelector("svg path"));
      const by = new Map(); for (const a of items) { const d = [...a.querySelectorAll("svg path")].map((p) => p.getAttribute("d")).join("|"); by.set(d, [...(by.get(d) ?? []), a.textContent.trim()]); }
      return { n: items.length, dup: [...by.values()].filter((l) => l.length > 1) }; });
    check(`I.${who}`, `${who}: ${r.n} sidebar items, no two share an icon`, r.n > 5 && r.dup.length === 0, j(r.dup));
    await n.ctx.close();
  }
}

// ---------------------------------------------------------------- D. demo tools ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. Demo tools ---");
  const n = await make("admin", { width: 1440 });
  await go(n, "users/users-list.html", 1200);
  const usersReset = await n.t.evaluate(() => [...document.querySelectorAll("#main button")].some((b) => /reset demo data/i.test(b.textContent)));
  check("D1", "Users has no Reset demo data button any more", !usersReset);
  await go(n, "system/settings.html", 1200);
  const d = await n.t.evaluate(() => ({ card: Boolean(document.getElementById("demo-tools")), link: Boolean(document.querySelector('.settings__nav a[href="#demo-tools"]')), dis: document.getElementById("demo-reset")?.disabled }));
  await n.t.fill("#demo-reset-word", "reset"); const low = await n.t.evaluate(() => document.getElementById("demo-reset")?.disabled);
  await n.t.fill("#demo-reset-word", "RESET"); const on = await n.t.evaluate(() => document.getElementById("demo-reset")?.disabled);
  check("D2", "Settings -> Demo tools: its link, the Reset button off until RESET is typed (not reset in lower case)", d.card && d.link && d.dis === true && low === true && on === false, j({ d, low, on }));
  await n.ctx.close();
}

// ---------------------------------------------------------------- A. add employee ----------------------------------------------------------------
if (ONLY.includes("A")) {
  console.log("\n--- A. Add employee opens blank ---");
  const n = await make("admin", { width: 1440 });
  await go(n, "users/user-profile.html?id=EMP-1029", 900);
  await go(n, "users/user-form.html", 1200);
  const f = await n.t.evaluate(() => [...document.querySelectorAll("#main input:not([type=hidden]):not([disabled]):not([type=checkbox]):not([type=radio]):not([type=date])")].map((i) => ({ id: i.id, v: i.value, ph: i.placeholder })));
  const sample = f.filter((x) => /Sneha|Rao/.test(`${x.v} ${x.ph}`));
  const first = f.find((x) => /first/i.test(x.id)), last = f.find((x) => /last/i.test(x.id));
  check("A1", "after viewing Sneha Rao, Add employee has empty name fields and no sample-name placeholders", first && !first.v && last && !last.v && sample.length === 0, j({ first, last, sample }));
  await n.ctx.close();
}

// ---------------------------------------------------------------- E. error boundary ----------------------------------------------------------------
if (ONLY.includes("E")) {
  console.log("\n--- E. A page that throws ---");
  const n = await make("admin", { width: 1440, init: { "officeos:test-crash": "/pages/users/users-list.html" } });
  await go(n, "users/users-list.html", 1400);
  const e = await n.t.evaluate(() => ({ box: document.getElementById("error-boundary")?.innerText ?? null, reload: Boolean(document.getElementById("error-boundary-reload")), side: Boolean(document.querySelector("#sidebar")), role: document.getElementById("error-boundary")?.getAttribute("role") }));
  check("E1", "the page's error shows \"Something went wrong\" with Reload, as an alert, and the sidebar stays", /Something went wrong/.test(e.box ?? "") && e.reload && e.side && e.role === "alert", j(e));
  await go(n, "leave/my-leave.html", 1000);
  check("E2", "another page is unaffected", await n.t.evaluate(() => !document.getElementById("error-boundary") && Boolean(document.querySelector("#main h1"))));
  await n.ctx.close();
}

// ---------------------------------------------------------------- S. sign-in ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Sign-in ---");
  const n = await make(null, { width: 1440 });
  await go(n, "auth/login.html", 1200);
  const s0 = await n.t.evaluate(() => ({ focus: document.activeElement?.id, inits: [...document.querySelectorAll(".auth-demo__init")].map((i) => i.textContent), ph: document.getElementById("password")?.placeholder, promise: document.getElementById("auth-promise")?.textContent ?? null,
    scroll: document.documentElement.scrollHeight <= document.documentElement.clientHeight + 1 }));
  check("S1", "the email field has focus; each role card has its initial; the password has a placeholder; the panel's promise line; no page scrollbar at 1440 x 900", s0.focus === "email" && s0.inits.length === 6 && s0.inits.every((x) => /^[A-Z]$/.test(x)) && Boolean(s0.ph) && /stays inside your company workspace/.test(s0.promise ?? "") && s0.scroll, j(s0));
  await n.t.keyboard.type("arjun.kapoor@northwind.com"); await n.t.press("#email", "Tab"); await n.t.keyboard.type("not-it-1"); await n.t.keyboard.press("Enter"); await sleep(n.t, 900);
  const s1 = await n.t.evaluate(() => ({ msg: document.getElementById("auth-message")?.textContent, role: document.getElementById("auth-message")?.getAttribute("role"), left: document.getElementById("auth-attempts")?.textContent }));
  check("S2", "a wrong password (Enter submits): one generic alert, \"Email or password is incorrect.\", and \"4 attempts left\"", s1.msg === "Email or password is incorrect." && s1.role === "alert" && /^4 attempts left/.test(s1.left ?? ""), j(s1));
  await n.ctx.close();
  const f = await make(null, { width: 1440 });
  await go(f, "auth/forgot-password.html", 900);
  await f.t.fill("#email", "someone@northwind.com"); await f.t.press("#email", "Enter"); await sleep(f.t, 900);
  const fs_ = await f.t.evaluate(() => ({ h1: document.querySelector("h1")?.textContent, resend: document.getElementById("auth-resend")?.textContent, dis: document.getElementById("auth-resend")?.disabled }));
  check("S3", "Check your email: the same answer for any address, a Resend button counting down", fs_.h1 === "Check your email" && /^Resend in 0:\d\d$/.test(fs_.resend ?? "") && fs_.dis === true, j(fs_));
  await f.ctx.close();
}

// ---------------------------------------------------------------- T. the date field ----------------------------------------------------------------
if (ONLY.includes("T")) {
  console.log("\n--- T. The date field ---");
  const n = await make("emp", { width: 1440 });
  await go(n, "leave/apply-leave.html", 1400);
  const id = await n.t.evaluate(() => document.querySelector('#main input[type="date"]')?.id);
  const name = await n.t.evaluate((i) => document.querySelector(`#${i} + .ds-date__btn`)?.getAttribute("aria-label"), id);
  await n.t.click(`#${id} + .ds-date__btn`); await sleep(n.t, 300);
  const open = await n.t.evaluate(() => ({ cal: Boolean(document.querySelector(".ds-cal[role=dialog]")), focus: document.activeElement?.dataset.date ?? null }));
  await n.t.keyboard.press("ArrowRight"); await n.t.keyboard.press("ArrowDown"); await n.t.keyboard.press("Enter"); await sleep(n.t, 300);
  const v = await n.t.inputValue(`#${id}`);
  check("T1", "the calendar opens from its named button with focus on a day; Right, Down and Enter pick that day into the real field", /^Choose a date for /.test(name ?? "") && open.cal && open.focus && v === "2027-01-07", j({ name, open, v }));
  await n.t.click(`#${id} + .ds-date__btn`); await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  const esc = await n.t.evaluate(() => ({ cal: Boolean(document.querySelector(".ds-cal")), focus: document.activeElement?.className }));
  await n.t.fill(`#${id}`, "2027-01-15");
  check("T2", "Esc closes it and gives focus back to the button; typing a date still works", !esc.cal && /ds-date__btn/.test(esc.focus ?? "") && (await n.t.inputValue(`#${id}`)) === "2027-01-15", j(esc));
  await n.t.click(`#${id} + .ds-date__btn`); await sleep(n.t, 200); await n.t.keyboard.press("PageUp"); await sleep(n.t, 150);   // back to the min's month (the field holds 15 Jan)
  const off = await n.t.evaluate(() => [...document.querySelectorAll(".ds-cal__day")].filter((b) => b.disabled).map((b) => b.dataset.date));
  const min = await n.t.evaluate((i) => document.getElementById(i).min, id);
  check("T3", "days before the field's min are switched off", min ? off.length > 0 && off.every((d) => d < min) : true, j({ min, off: off.slice(0, 3) }));
  await n.ctx.close();
}

// ---------------------------------------------------------------- B. tabs ----------------------------------------------------------------
if (ONLY.includes("B")) {
  console.log("\n--- B. The workspace tabs ---");
  const n = await make("admin", { width: 1440 });
  await go(n, HOME.admin, 1200);
  for (const p of ["users/users-list.html", "leave/leave-approvals.html", "attendance/team-attendance.html"]) {
    await n.t.evaluate((h) => document.querySelector(`#sidebar a[href="/pages/${h}"]`)?.click(), p); await sleep(n.t, 800); await settled(n.t);   // CI-FIX 2
    if (!(await n.t.evaluate((h) => location.pathname.endsWith(h), p))) await go(n, p, 900);
  }
  const t = await n.t.evaluate(() => ({ list: document.querySelector("#open-tabs .otabs__list")?.getAttribute("role"), tabs: [...document.querySelectorAll("#open-tabs .otab__link")].map((l) => [l.getAttribute("role"), l.getAttribute("aria-current"), l.tabIndex, l.getAttribute("aria-selected"), l.tagName]),
    icons: document.querySelectorAll("#open-tabs .otab:not(.is-pinned) .otab__icon svg").length, hint: Boolean(document.querySelector(".otabs__hint")), home: document.querySelector("#open-tabs .otab--home .otab__link")?.title }));
  const roving = t.tabs.filter((x) => x[2] === 0).length === 1;
  check("B1", "a tablist of links with role=tab (one aria-selected, the aria-current one; one in the Tab order), each with an icon; Home's tooltip is \"Home\" (POLISH-2 F1; was links without tab roles)", t.list === "tablist" && t.tabs.every((x) => x[0] === "tab" && x[4] === "A") && t.tabs.filter((x) => x[1] === "page").length === 1 && t.tabs.every((x) => (x[3] === "true") === (x[1] === "page")) && roving && t.icons === t.tabs.length - 1 && !t.hint && t.home === "Home", j(t));
  // POLISH-2 (F1): the arrows, Home and End move the focus and never the page; Enter follows the link; a fresh page doesn't start with the focus on a tab
  const at = () => n.t.evaluate(() => ({ tab: document.activeElement?.closest(".otab")?.dataset.tab ?? null, page: location.pathname }));
  await go(n, "attendance/team-attendance.html", 900);
  const fresh = await at(), all = await n.t.evaluate(() => [...document.querySelectorAll("#open-tabs .otab")].map((e) => e.dataset.tab)), here = fresh.page;
  await n.t.focus("#open-tabs .otab.is-active .otab__link");
  const seen = []; for (const k of ["Home", "ArrowRight", "End", "ArrowRight", "ArrowLeft", "Home", "ArrowRight"]) { await n.t.keyboard.press(k); seen.push(await at()); }
  await n.t.keyboard.press("Enter"); await sleep(n.t, 900);
  check("B1b", "arrows, Home and End move between the tabs without leaving the page, Enter opens the focused one; a fresh page keeps the focus at its start",
    fresh.tab === null && j(seen.map((x) => all.indexOf(x.tab))) === j([0, 1, all.length - 1, 0, all.length - 1, 0, 1]) && seen.every((x) => x.page === here) && (await at()).page.endsWith(all[1]), j({ fresh, all, seen, end: await at() }));
  const look = await n.t.evaluate(() => { const a = document.querySelector("#open-tabs .otab.is-active"), s = getComputedStyle(a, "::before"), w = [...document.querySelectorAll("#open-tabs .otab:not(.is-pinned)")].map((e) => Math.round(e.getBoundingClientRect().width));
    return { w, line: s.backgroundColor, left: s.left, ac: (() => { const p = document.createElement("i"); p.style.color = "var(--ds-primary)"; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; })() }; });
  check("B1c", "each tab is as wide as its title, 200 px at most; the accent line sits inside the shown tab", new Set(look.w).size > 1 && look.w.every((x) => x <= 200) && look.line === look.ac && look.left === "10px", j(look));
  await go(n, "attendance/team-attendance.html", 900);
  const order = () => n.t.evaluate(() => [...document.querySelectorAll("#open-tabs .otab")].map((e) => e.dataset.tab));
  const before = await order();
  await n.t.focus('#open-tabs .otab[data-tab="attendance/team-attendance.html"] .otab__link'); await n.t.keyboard.press("Alt+ArrowLeft"); await sleep(n.t, 400);
  const after = await order();
  check("B2", "Alt+Left moves the focused tab one place left (Home stays first), the page unchanged", after[0] === before[0] && after.indexOf("attendance/team-attendance.html") === before.indexOf("attendance/team-attendance.html") - 1 && (await n.t.evaluate(() => location.pathname.endsWith("attendance/team-attendance.html"))), j({ before, after }));
  await n.t.click('#open-tabs .otab[data-tab="users/users-list.html"] .otab__link', { button: "right" }); await sleep(n.t, 300);
  const items = await n.t.evaluate(() => [...document.querySelectorAll("#tab-menu .otabs-menu__item")].map((b) => b.textContent));
  await n.t.click("#tab-menu-right"); await sleep(n.t, 900); await until(n.t, () => location.pathname.endsWith("users-list.html")); await settled(n.t);   // CI-FIX 2
  const left = await order();
  check("B3", "the tab's menu has Close tabs to the right, which closes them (and shows the tab it was opened from)", items.includes("Close tabs to the right") && j(left) === j(["dashboard/admin.html", "users/users-list.html"]) && (await n.t.evaluate(() => location.pathname.endsWith("users/users-list.html"))), j({ items, left }));
  const x = await n.t.evaluate(() => { const a = document.querySelector("#open-tabs .otab.is-active .otab__x"); return a ? getComputedStyle(a).opacity : null; });
  check("B4", "the active tab shows its close button", x === "1", x);
  await n.ctx.close();
}

// ---------------------------------------------------------------- F. filters on a phone ----------------------------------------------------------------
if (ONLY.includes("F")) {
  console.log("\n--- F. List pages on a phone ---");
  const n = await make("admin", { width: 390, height: 844 });
  await go(n, "users/users-list.html", 1400);
  const f0 = await n.t.evaluate(() => ({ btn: Boolean(document.querySelector("[data-filter-toggle]")), panel: document.querySelector(".ds-filterbar-fold > .ds-filterbar")?.hidden, search: Boolean(document.querySelector(".ds-filterbar-fold__top input")),
    exports: [...document.querySelectorAll("#main button")].filter((b) => /export/i.test(b.textContent)).length, chips: document.querySelectorAll("#main [data-tx-status]").length, wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
  check("F1", "390: the search in view, the other filters behind one Filters button; one Export; no second row of status chips; no sideways scroll", f0.btn && f0.panel === true && f0.search && f0.exports === 1 && f0.chips === 0 && f0.wide, j(f0));
  await n.t.click("[data-filter-toggle]"); await sleep(n.t, 300);
  const dept = await n.t.evaluate(() => document.querySelector(".ds-filterbar-fold select")?.id);
  if (dept) await n.t.selectOption(`#${dept}`, { index: 1 }); await sleep(n.t, 300);
  const f1 = await n.t.evaluate(() => ({ open: document.querySelector("[data-filter-toggle]")?.getAttribute("aria-expanded"), count: document.querySelector(".ds-filterbar-fold__count")?.textContent ?? null }));
  check("F2", "Filters opens the panel (aria-expanded); a filter in use shows its number on the button", f1.open === "true" && f1.count === "1", j(f1));
  await n.ctx.close();
}

// ---------------------------------------------------------------- H. Settings ----------------------------------------------------------------
if (ONLY.includes("H")) {
  console.log("\n--- H. Settings sections ---");
  const w = await make("admin", { width: 1440 });
  await go(w, "system/settings.html", 1200);
  const h1 = await w.t.evaluate(() => { const nav = document.querySelector(".settings__nav"); const s = getComputedStyle(nav); return { dir: s.flexDirection, shown: nav.getClientRects().length > 0, pick: getComputedStyle(document.querySelector(".settings__pick")).display, sideways: nav.scrollWidth > nav.clientWidth + 1 }; });
  check("H1", "1440: a vertical list of sections (no dropdown, no sideways scroll)", h1.dir === "column" && h1.shown && h1.pick === "none" && !h1.sideways, j(h1));
  await w.ctx.close();
  const p = await make("admin", { width: 390, height: 844 });
  await go(p, "system/settings.html", 1200);
  const h2 = await p.t.evaluate(() => ({ nav: document.querySelector(".settings__nav")?.getClientRects().length ?? 0, sel: document.getElementById("settings-section")?.value, wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
  check("H2", "390: a Section dropdown instead of the list, no sideways scroll", h2.nav === 0 && h2.sel === "company-profile" && h2.wide, j(h2));
  await p.t.selectOption("#settings-section", "appearance"); await sleep(p.t, 1800);   // a long smooth scroll
  const top = await p.t.evaluate(() => Math.round(document.getElementById("appearance")?.getBoundingClientRect().top ?? 9999));
  check("H3", "choosing a section scrolls to it", top < 400, top);
  await p.ctx.close();
}

// ---------------------------------------------------------------- K. the Admin home ----------------------------------------------------------------
if (ONLY.includes("K")) {
  console.log("\n--- K. The Admin home ---");
  const n = await make("admin", { width: 1440, height: 900 });
  await go(n, HOME.admin, 1400);
  const k = await n.t.evaluate(() => { const R = (id) => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top + window.scrollY), r: Math.round(r.right), b: Math.round(r.bottom + window.scrollY) }; };
    return { rhythm: R("rhythm"), day: R("your-day"), notin: R("not-in-yet"), strip: Boolean(document.querySelector(".rd-day--strip")), banner: Boolean(document.getElementById("arrivals-behind")), vh: innerHeight }; });
  // ADMIN-HOME-FIX: f3a7570's desktop layout again (POLISH-1 D14's full-width Your day strip undone)
  check("K1", "1440 x 900: Today's rhythm comes before Your day (left, wide) and starts inside the first screen; Your day is the narrower right-hand card with Not in yet under it",
    k.rhythm && k.day && k.notin && !k.strip && k.rhythm.l < k.day.l && k.rhythm.r <= k.day.l && k.rhythm.t < k.vh - 200 && Math.abs(k.rhythm.t - k.day.t) <= 4 && (k.rhythm.r - k.rhythm.l) > (k.day.r - k.day.l) && k.notin.t >= k.day.b && Math.abs(k.notin.l - k.day.l) <= 2, j(k));
  check("K2", "no \"N behind expected\" banner (POLISH-1, kept)", !k.banner);
  await n.ctx.close();
  const p = await make("admin", { width: 390, height: 844 });
  await go(p, HOME.admin, 1400);
  const ph = await p.t.evaluate(() => { const t = (id) => Math.round((document.getElementById(id)?.getBoundingClientRect().top ?? 9e9) + window.scrollY); return { day: t("your-day"), rhythm: t("rhythm") }; });
  check("K3", "390: Your day still comes first, above Today's rhythm (the phone order RD2 addendum 4 set)", ph.day < ph.rhythm, j(ph));
  await p.ctx.close();
}

// ---------------------------------------------------------------- U. Old addresses ----------------------------------------------------------------
if (ONLY.includes("U")) {
  console.log("\n--- U. Every old address still works (POLISH-2 A2) ---");
  const files = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${d}/${e.name}`) : e.name.endsWith(".html") ? [`${d}/${e.name}`] : []));
  const old = files("pages").map((f) => f.slice("pages/".length));
  const n = await make("admin"), pages = [n.t, ...await Promise.all([1, 2, 3].map(() => n.ctx.newPage()))];
  await go(n, "account/help.html", 600);
  const visit = async (t, url) => {
    await t.goto(N + url); await t.waitForFunction(() => document.querySelector("main h1, main h2") && document.title, null, { timeout: 25000 } /* POLISH-2: was 8 s, too short with seven harnesses at once */).catch(() => {}); await sleep(t, 150);
    return { url, at: await t.evaluate(() => location.pathname + location.search), h: await t.evaluate(() => document.querySelector("main h1, main h2")?.textContent.trim() ?? "") };
  };
  const visitAll = async (urls) => { const out = [], q = [...urls]; await Promise.all(pages.map(async (t) => { while (q.length) out.push(await visit(t, q.shift())); })); return out; };
  // where an address may lead instead of itself: the two retired pages, and pages that send an Admin on because they aren't for a signed-in person or need an id
  const MOVED = { "attendance/mark-attendance.html": "/pages/dashboard/admin.html", "recruitment/candidates.html": "/pages/recruitment/job-openings.html?tab=candidates" };
  const got = await visitAll(old.map((p) => `/pages/${p}`));
  const wrong = got.filter((g) => { const p = g.url.slice("/pages/".length); return g.at !== (MOVED[p] ?? g.url) || !g.h; });
  check("U1", `each of the old site's ${old.length} pages opens on its own address with a heading (Mark attendance goes to the person's dashboard)`, old.length === 55 && !wrong.length, j(wrong));
  const LISTS = fs.readFileSync(path.join(ROOT, "app/src/routes.js"), "utf8").includes("masterListPage") ? ["departments", "designations", "grades", "employment-types", "document-types"] : [];
  const forms = [
    ["/", "/pages/dashboard/admin.html"], ["/index.html", "/pages/dashboard/admin.html"], ["/pages/recruitment/candidates.html", MOVED["recruitment/candidates.html"]],
    ...LISTS.map((l) => [`/pages/system/master-data.html?list=${l}`, `/pages/system/master-data/${l}.html`]), ["/pages/system/master-data.html?list=nope", "/pages/errors/404.html"],
    ...["users/user-profile.html?id=EMP-1042", "users/user-form.html?id=EMP-1042", "users/users-list.html?dept=Engineering", "access/role-editor.html?role=hr", "payroll/payroll-run.html?month=2026-11",
      "payroll/payslip-view.html?employee=EMP-1042", "account/my-requests.html?tab=leave", "finance/expenses.html?tab=claims", "inventory/items.html?tag=AST-0001", "inventory/stock-movements.html?stock=IT-1044", "inventory/vendors.html?state=active"]
      .filter((u) => old.includes(u.split("?")[0])).map((u) => [`/pages/${u}`, `/pages/${u}`]),
    ["/pages/no-such-page.html", "/pages/errors/404.html"], ["/no/such/page", "/pages/errors/404.html"],
  ];
  const at = new Map((await visitAll(forms.map(([u]) => u))).map((g) => [g.url, g]));
  const off = forms.filter(([u, to]) => at.get(u).at !== to || !at.get(u).h).map(([u]) => at.get(u));
  check("U2", `${forms.length} old links and query forms land where they should (the entry file, ?list=, ?id=, ?tab= ...; an unknown address on the 404 page)`, !off.length, j(off));
  await n.ctx.close();
  const out = await make(null); const o = [];
  for (const u of ["/", "/index.html", "/pages/users/users-list.html", "/pages/attendance/mark-attendance.html"]) o.push((await visit(out.t, u)).at);
  check("U3", "signed out, the old entry file and any old page lead to sign in", o.every((x) => x.startsWith("/pages/auth/login.html")), j(o));
  await out.ctx.close();
  const e = await make("emp"), f = [];
  for (const u of ["/pages/users/users-list.html", "/pages/access/roles-list.html", "/pages/system/master-data.html?list=grades", "/pages/attendance/mark-attendance.html"]) f.push((await visit(e.t, u)).at);
  check("U4", "an Employee's old bookmark of an Admin page still ends at 403, and Mark attendance at their own dashboard", j(f) === j([...Array(3).fill("/pages/errors/403.html"), "/pages/dashboard/employee.html"]), j(f));
  await e.ctx.close();
}

// ---------------------------------------------------------------- L. The Error log ----------------------------------------------------------------
if (ONLY.includes("L")) {
  console.log("\n--- L. The Error log (POLISH-2 E) ---");
  const LOG = "system/error-log.html", box = (n) => n.t.evaluate(() => JSON.parse(localStorage.getItem("officeos:error-log") ?? '{"records":[]}').records);
  const n = await make("admin", { init: { "officeos:test-crash": "/pages/leave/my-leave.html" } });
  await n.ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  const sent = []; n.t.on("request", (r) => { if (r.method() !== "GET") sent.push(`${r.method()} ${r.url()}`); });
  await go(n, LOG);
  const empty = await n.t.evaluate(() => ({ h: document.querySelector("main h1")?.textContent, text: document.querySelector("#el-table")?.closest(".card, section, div")?.innerText ?? "", clear: Boolean(document.querySelector("#el-clear")) }));
  check("L1", "an empty log says so, with no Clear or Copy to press", empty.h === "Error log" && /No errors recorded/.test(empty.text) && !empty.clear && (await box(n)).length === 0, j(empty));
  await go(n, "leave/my-leave.html?month=2026-12");
  let rows = await box(n);
  check("L2", "a page that fails to draw writes one row: its page without the query, the person's id, the build, a short stack", rows.length === 1 && rows[0].source === "page" && rows[0].route === "/pages/leave/my-leave.html" && rows[0].userId === "EMP-1001" && rows[0].build && rows[0].stack.split("\n").length <= 6 && /Test crash on/.test(rows[0].message), j(rows));
  await n.t.evaluate(() => { sessionStorage.removeItem("officeos:test-crash"); Promise.reject(new Error("Test crash on promise")); });
  await n.t.addScriptTag({ content: 'throw new Error("Test crash on window")' });   // a real script: the harness's own timers would swallow it
  await sleep(n.t, 400);
  rows = await box(n);
  check("L3", "a script error and a rejected promise each write a row", rows.some((r) => r.source === "window" && /on window/.test(r.message)) && rows.some((r) => r.source === "promise" && /on promise/.test(r.message)), j(rows.map((r) => [r.source, r.message])));
  await go(n, "dashboard/admin.html");
  const link = await n.t.evaluate(() => { const a = document.querySelector('a[href="/pages/system/error-log.html"]'); return a ? a.textContent.trim() : null; });
  await go(n, LOG);
  const shown = await n.t.evaluate(() => [...document.querySelectorAll("#el-table tbody tr[data-error]")].map((r) => r.innerText.replace(/\s+/g, " ")));
  const h = await make("hr", { side: "expanded" }); await go(h, HOME.hr, 1200);
  const hl = await h.t.evaluate(() => [...document.querySelectorAll("#sidebar a")].map((a) => a.getAttribute("href")).filter((x) => /-log\.html/.test(x)));
  await h.ctx.close();
  check("L4b", "HR (the audit log without the whole log) has the Audit log in the sidebar and no link to the Error log, which it can't open", j(hl) === j(["/pages/system/audit-log.html"]) && link === "Error log", j({ hl, link }));
  check("L4", "the page lists them, newest first, each with its kind, page and person", shown.length === 3 && shown.some((s) => /A page failed to draw/.test(s) && /my-leave/.test(s) && /Aarav Mehta/.test(s)), j({ shown, link }));
  await n.t.click(".el-open"); await sleep(n.t);
  await n.t.click("#el-copy-one"); await sleep(n.t);
  const clip = await n.t.evaluate(() => navigator.clipboard.readText()).catch((e) => e.message);
  check("L5", "Open shows a row whole and Copy puts it on the clipboard as text", /ER-\d+/.test(clip) && /Page: \/pages\//.test(clip) && /Build: /.test(clip) && await n.t.locator("#el-panel-kv").isVisible(), clip);
  await n.t.keyboard.press("Escape"); await sleep(n.t);
  await n.t.locator("#el-filters input").last().fill("promise"); await sleep(n.t, 500);
  check("L6", "the words filter narrows the list", await n.t.locator("#el-table tbody tr[data-error]").count() === 1);
  await n.t.locator("#el-filters input").last().fill(""); await sleep(n.t);
  await n.t.click("#el-clear"); await sleep(n.t);
  const off = await n.t.locator("#el-clear-go").isDisabled();
  await n.t.fill("#el-clear-word", "clear"); const still = await n.t.locator("#el-clear-go").isDisabled();
  await n.t.fill("#el-clear-word", "CLEAR"); await n.t.click("#el-clear-go"); await sleep(n.t, 500);
  check("L7", "Clear asks for the word CLEAR, then the log is empty", off && still && (await box(n)).length === 0 && await n.t.locator("#el-table tbody tr[data-error]").count() === 0);
  check("L8", "with no endpoint set nothing was sent anywhere", sent.length === 0, j(sent));
  await n.ctx.close();
  for (const who of ["hr", "fin", "mgr", "emp"]) {
    const o = await make(who); await go(o, LOG, 700);
    const s = await o.t.evaluate(() => ({ at: location.pathname, link: Boolean(document.querySelector('a[href="/pages/system/error-log.html"]')) }));
    check(`L9.${who}`, `${who}: the page goes to 403 and no menu links to it`, s.at === "/pages/errors/403.html" && !s.link, j(s));
    await o.ctx.close();
  }
}

// ---------------------------------------------------------------- J. the home layout (POLISH-2 H11) ----------------------------------------------------------------
if (ONLY.includes("J")) {
  console.log("\n--- J. one home layout: the main area and the right rail ---");
  const ROLES = ["admin", "hr", "fin", "mgr", "emp", "it"], HERO = { admin: "rhythm", hr: "rhythm", fin: "expenses", mgr: "team", it: "it-requests", emp: "needs-you|do-next" };   // an employee with nothing waiting: Do next leads
  // what the page shows, read from the drawn boxes; blank: the part of the layout above each column's last card that no card covers (the gaps between cards aside)
  const read = (t) => t.evaluate(() => {
    const hl = document.querySelector(".hl"), box = hl.getBoundingClientRect(), top0 = box.top + scrollY;
    const items = [...hl.children].filter((e) => e.offsetHeight > 0).map((e) => { const q = e.getBoundingClientRect(), i = e.firstElementChild.getBoundingClientRect(); return { id: e.dataset.card, size: e.dataset.size, col: e.dataset.col ?? "0", span: e.dataset.span ?? "1", x: q.left, r: q.right, t: q.top + scrollY - top0, b: i.bottom + scrollY - top0 }; });
    const lanes = [...new Map(items.filter((i) => i.span === "1").map((i) => [Math.round(i.x), [i.x, i.r]])).values()], holes = []; let area = 0;
    for (const [l, r] of lanes) { let end = 0; for (const i of items.filter((q) => q.x < (l + r) / 2 && q.r > (l + r) / 2).sort((a, b) => a.t - b.t)) { const gap = i.t - end; if (gap > 48) holes.push(`${Math.round(gap)} px before ${i.id}`); if (gap > 18) area += (gap - 18) * (r - l); end = Math.max(end, i.b); } }
    const mark = [...document.querySelectorAll("#your-day button")].find((b) => /check (in|out)/i.test(b.textContent)), p = [...hl.children].map((e) => Number(e.dataset.priority));
    return { cols: hl.dataset.cols, mark: mark ? Math.round(mark.getBoundingClientRect().bottom + scrollY) : null, holes, blank: Math.round((area / (box.width * document.documentElement.scrollHeight)) * 1000) / 10, order: p.every((x, i) => !i || x >= p[i - 1]),
      first: items.find((i) => i.col === "0" && i.t < 2) ?? null, rail: items.filter((i) => i.col === "rail").sort((a, b) => a.t - b.t)[0]?.id ?? null, dom1: items[0]?.id, wide: Math.max(0, ...items.filter((i) => i.col !== "rail" && i.size !== "full").map((i) => i.r)) - box.left,
      side: [Math.round(box.left - document.querySelector("#sidebar").getBoundingClientRect().right), Math.round(innerWidth - box.right)], over: document.documentElement.scrollWidth - innerWidth, places: items.map((i) => `${i.id}:${i.col}:${Math.round(i.t)}`).join(" "), cls: window.__cls ?? 0, needs: document.querySelectorAll("[data-need]").length, claims: document.querySelectorAll("#fin-approvals [data-claim-id]").length };
  });
  const open = async (who, width, height, change = null, fonts = undefined) => {
    const n = await make(who === "it" ? "emp" : who, { width, height, fonts });
    await n.t.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
    if (who === "it" || change) {
      await go(n, "dashboard/employee.html", 500);
      if (who === "it") await n.t.evaluate(ADD_IT);
      if (change) await n.t.evaluate(change);
    }
    await go(n, HOME[who === "mgr" || who === "it" ? "emp" : who], 400); await n.t.waitForSelector(".hl[data-cols]"); await sleep(n.t, 1900);
    await n.t.waitForFunction(() => ![...document.querySelectorAll(".hl-item")].some((e) => e.getAnimations().length), null, { timeout: 5000 }).catch(() => {});   // no card still sliding to its place
    await settled(n.t);   // CI-FIX 2: the fonts are there and nothing has moved for 300 ms
    return n;
  };
  const SIZES = [[390, 844], [768, 1024], [1280, 720], [1440, 900], [1600, 900], [1920, 1080]].filter(([w]) => !process.env.PART || process.env.PART.split("+").includes(String(w)));
  const report = [];
  const one = async (who, width, height) => {
    const n = await open(who, width, height), r = await read(n.t), tag = `${who}.${width}`;
    check(`J1.${tag}`, `${who} at ${width}: the Check in button ends inside the first ${height === 720 ? 720 : 900} px (${r.mark})`, r.mark !== null && r.mark <= (height === 720 ? 720 : 900), r.mark);
    if (width >= 1280) {
      check(`J2.${tag}`, `the hero card stands first in the main area${who === "emp" ? "" : " and spans it"}, Your day tops the rail`, HERO[who].split("|").includes(r.first?.id) && (who === "emp" || Math.abs(r.first.r - r.first.x - r.wide) < 2) && r.rail === "your-day", j([r.first, r.rail]));
      check(`J3.${tag}`, "no blank block over 48 px between cards in any column", r.holes.length === 0, j([r.holes, r.places]));
      check(`J4.${tag}`, `blank space inside the page flow: ${r.blank}% of the page (at most ${width >= 1600 ? 12 : 8}%)`, r.blank <= (width >= 1600 ? 12 : 8), r.blank);
    } else check(`J2.${tag}`, "one column, Your day first", r.cols === "1" && r.dom1 === "your-day", j([r.cols, r.dom1]));
    check(`J5.${tag}`, "the DOM (Tab) order is the priority order; no sideways scroll", r.order && r.over <= 0, j([r.order, r.over]));
    check(`J7.${tag}`, `layout shift ${r.cls.toFixed(4)} (under 0.02)`, r.cls < 0.02, r.cls);
    if (width === 1920) check(`J8.${tag}`, `the page is at most 1560 px wide, centred, with ${r.side.join(" and ")} px beside it (at most 180)`, r.side.every((s) => s <= 180) && Math.abs(r.side[0] - r.side[1]) <= 2, j(r.side));
    if (width === 1440) {
      await n.t.reload(); await n.t.waitForSelector(".hl[data-cols]"); await sleep(n.t, 1900); await settled(n.t); const again = await read(n.t);
      check(`J6.${tag}`, "a second load puts every card in the same place", again.places === r.places, j([r.places, again.places]));   // CI-FIX 2: both loads read at rest
      const f = await open(who, width, height, null, "delay:1500"), late = await read(f.t); await f.ctx.close();
      check(`J6b.${tag}`, "CI-FIX 2: with the web fonts 1.5 s late every card ends in the same place", late.places === r.places, j([r.places, late.places]));
      // CI-FIX 2: what went wrong on the slow runner: a card whose content comes late left the cards in other places for good
      const moved = await n.t.evaluate(async () => {
        const wait = (ms) => new Promise((x) => setTimeout(x, ms)), hl = document.querySelector(".hl"), at = () => [...hl.children].map((e) => `${e.dataset.card}:${e.dataset.col ?? 0}:${Math.round(e.offsetTop)}`).join(" "), was = at(), bad = [];
        const cards = [...hl.children].filter((e) => e.offsetHeight > 0 && e.firstElementChild.lastElementChild); let changed = 0;
        for (const e of cards) { const part = e.firstElementChild.lastElementChild; part.style.setProperty("display", "none", "important"); await wait(90); if (at() !== was) changed++; part.style.removeProperty("display"); await wait(150); if (at() !== was) bad.push([e.dataset.card, at()]); }
        return { cards: cards.length, changed, bad };
      });
      check(`J6c.${tag}`, `CI-FIX 2: a card whose content comes late (each of ${moved.cards} in turn; ${moved.changed} move others) leaves every card where it was`, moved.changed > 0 && moved.bad.length === 0, j(moved.bad.slice(0, 2)));
    }
    report.push(`${tag}: check-in ${r.mark}, blank ${r.blank}%, CLS ${r.cls.toFixed(4)}`);
    await n.ctx.close();
  };
  const jobs = SIZES.flatMap(([w, h]) => ROLES.map((who) => () => one(who, w, h)));
  // (viii) other data: the layout holds with nothing to show and with more
  const CASES = [
    ["mgr", "0 approvals", () => { for (const k of ["leave-requests", "regularizations", "expense-claims", "asset-requests"]) { const b = JSON.parse(localStorage.getItem(`officeos:${k}`)); for (const r of b.records) if (r.status === "pending") r.status = "cancelled"; localStorage.setItem(`officeos:${k}`, JSON.stringify(b)); } }, (r) => r.needs === 0],
    ["mgr", "6 approvals", () => { const b = JSON.parse(localStorage.getItem("officeos:leave-requests")), one = b.records.find((x) => x.status === "pending" && x.managerId === "EMP-1029" && x.stage === "manager"); const had = b.records.filter((x) => x.status === "pending" && x.managerId === "EMP-1029" && x.stage === "manager").length;
      for (let i = had; i < 6; i++) b.records.push({ ...one, id: `LV-${9000 + i}`, from: `2027-02-0${i + 1}`, to: `2027-02-0${i + 1}`, days: 1 }); localStorage.setItem("officeos:leave-requests", JSON.stringify(b)); }, (r) => r.needs === 4],
    ["mgr", "no team", () => { const b = JSON.parse(localStorage.getItem("officeos:users")); for (const u of b.records) if (u.reportingManagerId === "EMP-1029") u.reportingManagerId = "EMP-1001"; localStorage.setItem("officeos:users", JSON.stringify(b)); }, (r) => !r.places.includes("team:")],
    ["fin", "no claims", () => { const b = JSON.parse(localStorage.getItem("officeos:expense-claims")); b.records = []; localStorage.setItem("officeos:expense-claims", JSON.stringify(b)); }, (r) => r.claims === 0],
  ];
  if (!process.env.PART || process.env.PART.includes("data")) for (const [who, words, change, is] of CASES) for (const [w, h] of [[1440, 900], [1920, 1080]]) jobs.push(async () => {
    const n = await open(who, w, h, change), r = await read(n.t);
    check(`J9.${who}.${w}`, `${who}, ${words}, at ${w}: the case is on the page, no blank block, in order, no shift`, is(r) && r.holes.length === 0 && r.order && r.cls < 0.02 && r.mark !== null, j([r.needs, r.claims, r.holes, r.order, r.cls, r.mark, r.places]));
    await n.ctx.close();
  });
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));   // four pages at a time
  if (!process.env.PART || process.env.PART.split("+").includes("1280")) {   // POLISH-2 finish: the chart's resting label beside the wide menu
    const n = await make("admin", { width: 1280, height: 720, side: "expanded" }); await go(n, HOME.admin, 2200);
    const r = await n.t.evaluate(() => { const tip = document.querySelector("[data-tip]"), box = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; }; return tip && { words: tip.textContent, tip: box(tip), plot: box(tip.closest(".ds-plot")), menu: Math.round(document.querySelector(".sidebar").getBoundingClientRect().width) }; });
    check("J10", "at 1280 beside the wide menu the Attendance rate chart's label stays inside its plot", Boolean(r) && r.menu > 200 && r.tip[0] >= r.plot[0] - 1 && r.tip[1] <= r.plot[1] + 1, j(r));
    await n.ctx.close();
  }
  if (report.length) console.log(report.sort().join("\n"));
}

// ---------------------------------------------------------------- P. the polish items (POLISH-2 H) ----------------------------------------------------------------
if (ONLY.includes("P")) {
  console.log("\n--- P. demo data, empty states, loading, tables, numbers, colours, headers, keyboard, tour ---");
  const SRC = path.join(ROOT, "app/src"), walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.jsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
  const files = walk(SRC).map((f) => [path.relative(SRC, f).replace(/\\/g, "/"), fs.readFileSync(f, "utf8")]);
  const code = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  if (process.env.PART !== "keys") {
  // H1: the seed holds no test leftovers
  {
    const n = await make("admin"); await go(n, HOME.admin); await go(n, "requests/approvals-inbox.html"); await go(n, "system/audit-log.html");
    const bad = await n.t.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("officeos:")).flatMap((k) => (localStorage.getItem(k).match(/"[^"]*\b(QA|lorem|dummy|please ignore|test (data|entry|record|user|claim|leave))\b[^"]*"/gi) ?? []).map((w) => `${k}: ${w.slice(0, 80)}`)));
    check("P1", "H1: the demo data holds no test leftovers (QA, lorem, dummy, please ignore, test entries)", bad.length === 0, j(bad.slice(0, 6)));
    await n.ctx.close();
  }
  // H2: no request twice on one home
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) {
    const n = await make(who); await go(n, HOME[who === "mgr" ? "emp" : who], 1300);
    const twice = await n.t.evaluate(() => { const ids = [...document.querySelectorAll("#main [data-need], #main [data-claim-id], #main [data-request-id]")].filter((e) => e.getClientRects().length).map((e) => (e.dataset.need ?? e.dataset.claimId ?? e.dataset.requestId).replace(/^[a-zA-Z]+-(?=[A-Z]+-)/, "")); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    check(`P2.${who}`, `H2: ${who}'s home names no request twice`, twice.length === 0, j(twice));
    await n.ctx.close();
  }
  // H3: an empty state is the shared one
  const raw = files.filter(([f]) => !/EmptyState|Gallery|ui\/pay-/.test(f))   /* ui/pay-*: payroll, frozen until the payroll test */.flatMap(([f, t]) => (code(t).match(/<(p|div) className="[^"]*(text-muted|ds-hint|ds-empty|empty)[^"]*"[^>]*>\s*(Nobody|Nothing|None\.(?=<)|None yet|No [a-z ]+ (yet|match))[^<]*/g) ?? []).map((m) => `${f}: ${m.slice(0, 90)}`));
  check("P3", "H3: no page writes its own empty state (EmptyState or EmptyLine everywhere)", raw.length === 0, j(raw.slice(0, 6)));
  // H4: the waiting shape before the app has started, and no jump when it arrives
  {
    const shape = async (who, p, opts = {}) => {
      const n = await make(who, { motion: true }); if (opts.rm) await n.t.emulateMedia({ reducedMotion: "reduce" });
      await n.t.route("**/assets/index-*.js", () => {}); await n.t.goto(`${N}/pages/${p}`, { waitUntil: "commit" }); await sleep(n.t, 1300);
      const r = await n.t.evaluate(() => { const b = document.querySelector("#boot"), k = b?.querySelector(".sk"); return { shown: Boolean(b && getComputedStyle(b).display !== "none"), bones: b?.querySelectorAll(".sk").length ?? 0, hidden: b?.getAttribute("aria-hidden"), move: k ? getComputedStyle(k, "::after").animationName : null }; });
      await n.ctx.close(); return r;
    };
    const a = await shape("admin", "users/users-list.html"), b = await shape("admin", "users/users-list.html", { rm: true }), c = await shape(null, "auth/login.html");
    check("P4", "H4: while the app loads the page shows the shell's shape, shimmering, hidden from screen readers; still under reduced motion; not on the sign-in page", a.shown && a.bones >= 10 && a.hidden === "true" && a.move === "sk-shimmer" && b.shown && b.move === "none" && !c.shown, j([a, b, c]));
    for (const [who, p] of [["admin", "users/users-list.html"], ["fin", "finance/expenses.html"], ["hr", "leave/leave-approvals.html"]]) {
      const n = await make(who);
      await n.t.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
      await go(n, p, 1800);
      const r = await n.t.evaluate(() => [window.__cls, Boolean(document.querySelector("#boot"))]);
      check(`P5.${who}`, `H4: ${p}: the shape is gone and nothing jumped (layout shift ${r[0].toFixed(4)})`, r[0] < 0.02 && !r[1], j(r));
      await n.ctx.close();
    }
  }
  // H5: tables
  {
    const n = await make("admin"); await go(n, "users/users-list.html", 1300);
    const rowH = () => n.t.evaluate(() => Math.round(document.querySelector("#main table.table tbody tr").getBoundingClientRect().height));
    const roomy = await rowH();
    await n.t.click(".tx-btn--columns"); await n.t.locator("[data-compact-rows] input").check(); await sleep(n.t, 250); const tight = await rowH();
    await go(n, "system/audit-log.html"); const kept = await n.t.evaluate(() => [document.documentElement.hasAttribute("data-rows"), localStorage.getItem("officeos:rows:EMP-1001")]);
    await n.t.evaluate(() => localStorage.setItem("officeos:session", JSON.stringify({ userLabel: "Priya Nair", employeeId: "EMP-1003", signedInAt: Date.now() })));
    await go(n, "users/directory.html"); const other = await n.t.evaluate(() => document.documentElement.hasAttribute("data-rows"));
    check("P6", `H5: Compact rows in the Columns panel (${roomy} px to ${tight} px), kept for this person on every table, not for the next person`, tight < roomy - 15 && tight >= 32 && kept[0] && kept[1] === '"compact"' && !other, j([roomy, tight, kept, other]));
    await n.ctx.close();
    for (const [who, p] of [["admin", "users/users-list.html"], ["hr", "requests/approvals-inbox.html"]]) {
      const m = await make(who, { height: 700 }); await go(m, p, 1300);
      await m.t.evaluate(() => { const t = [...document.querySelectorAll("#main table.table")].find((x) => x.offsetWidth); window.scrollTo({ top: t.getBoundingClientRect().top + scrollY + 120, behavior: "instant" }); }); await sleep(m.t, 300);
      const r = await m.t.evaluate(() => { const th = [...document.querySelectorAll("#main table.table")].find((x) => x.offsetWidth).querySelector("th"), q = th.getBoundingClientRect(), hit = document.elementFromPoint(q.left + 12, q.top + q.height / 2); return { top: Math.round(q.top), bar: Math.round(document.querySelector("#open-tabs").getBoundingClientRect().bottom), hit: hit === th || th.contains(hit) }; });
      check(`P7.${who}`, `H5: ${p}: the table's header stays under the tab strip while the rows scroll`, Math.abs(r.top - r.bar) <= 2 && r.hit, j(r));
      await m.ctx.close();
    }
    const e = await make("fin"); await go(e, "finance/expenses.html", 1300);
    const x = await e.t.evaluate(() => { const rows = [...document.querySelectorAll("#expense-rows tr")], c = rows.map((r) => r.querySelector(".tx-clamp")).filter(Boolean), w = document.querySelector("#expense-rows").closest(".table-wrap").getBoundingClientRect(), act = rows[0].querySelector(".table__actions button:last-of-type").getBoundingClientRect();
      return { n: c.length, tall: c.filter((s) => s.getBoundingClientRect().height > parseFloat(getComputedStyle(s).lineHeight) * 2 + 2).length, cut: c.filter((s) => s.scrollHeight > s.clientHeight + 2 && s.title !== s.textContent).length, act: Math.round(w.right - act.right), rec: rows.map((r) => r.querySelector(".fv-old")).filter(Boolean).map((r) => [Boolean(r.querySelector("svg")), r.querySelector(".fp__name").textContent, Math.round(r.getBoundingClientRect().height)]) }; });
    check("P8", "H5: Expenses: a long note is two lines at most with all of it in the tooltip; every action is inside the card; a receipt is an icon and a file name on one line", x.n >= 3 && x.tall === 0 && x.cut === 0 && x.act >= 0 && x.rec.length > 0 && x.rec.every(([i, nm, h]) => i && nm && h < 30), j(x));
    await e.ctx.close();
  }
  // H6 b: one formatter (the payroll pages' own file is left out: frozen until the payroll test)
  const hand = files.filter(([f]) => !["ui/number.js", "ui/payroll.jsx", "pages/RatesRules.jsx"].includes(f)).flatMap(([f, t]) => (code(t).match(/[^\n]*(NumberFormat\(|toLocaleString\("en-IN"\)|toLocaleString\("en-IN", \{ m(in|ax)imumFraction)[^\n]*/g) ?? []).map((m) => `${f}: ${m.trim().slice(0, 90)}`));
  const num = await import(urlOf(ROOT, "app/src/ui/number.js")), fmt = await import(urlOf(ROOT, "app/src/components/charts/format.js")).catch(() => null);
  const ax = fmt ? [fmt.axisFormat("₹", [0, 500000, 1000000])(500000), fmt.axisFormat("₹", [0, 20000000])(20000000)] : null;
  check("P9", "H6: every number goes through ui/number.js: 9,62,717, ₹9.6 L, ₹3.4 Cr, and the chart axes read ₹5 L and ₹2 Cr", hand.length === 0 && num.grouped(962717) === "9,62,717" && num.rupees(962717) === "₹9,62,717" && num.rupeesShort(962717) === "₹9.6 L" && num.rupeesShort(34000000) === "₹3.4 Cr" && j(ax) === j(["₹5 L", "₹2 Cr"]), j([hand.slice(0, 5), num.grouped(962717), num.rupeesShort(962717), ax]));
  // H6 c, d: the header block and what red means
  {
    const PAGES = [["admin", "users/users-list.html"], ["admin", "attendance/team-attendance.html"], ["fin", "finance/expenses.html"], ["hr", "leave/leave-approvals.html"], ["emp", "leave/my-leave.html"], ["emp", "requests/my-requests.html"], ["emp", "requests/claim-expense.html"], ["admin", "system/audit-log.html"], ["admin", "users/user-profile.html?id=EMP-1105"], ["admin", "system/master-data/departments.html"], ["admin", "it/requests.html"], ["fin", "payroll/payroll-run.html"], ["hr", "documents/documents.html"], ["admin", "access/roles-list.html"]];
    const got = [];
    await Promise.all(["admin", "fin", "hr", "emp"].map(async (who) => { const n = await make(who); for (const [w, p] of PAGES) if (w === who) { await go(n, p, 1000);
      got.push([p, await n.t.evaluate(() => { const h = document.querySelector("#main .page-header, #main .ds-page-header"), t = h?.querySelector("h1"); if (!h || !t) return null; const s = getComputedStyle(t), be = getComputedStyle(h, "::before"), tile = h.querySelector(".rt2-head__tile"), sub = h.querySelector(".page-header__subtitle, .ds-page-header__subtitle"), acts = [...h.querySelectorAll(".btn, .ds-btn")].filter((b) => b.getClientRects().length), pri = acts.filter((b) => /--primary/.test(b.className));
        return { size: s.fontSize, tile: tile ? tile.offsetWidth : Math.round(parseFloat(be.width)), sub: Boolean(sub?.textContent.trim()), last: pri.length === 0 || acts.at(-1) === pri.at(-1), many: pri.length, right: acts.length ? Math.round(h.getBoundingClientRect().right - acts.at(-1).getBoundingClientRect().right) : 22 }; })]); } await n.ctx.close(); }));
    const off = got.filter(([, r]) => !r || r.size !== got[0][1]?.size || r.tile !== 48 || !r.sub || !r.last || r.many > 1 || r.right > 40);
    check("P10", `H6: ${got.length} pages share one header: the area's tile, a title of one size, a line about the page, one main action at the right end`, off.length === 0, j(off));
    const n = await make("admin"); await go(n, HOME.admin, 1300);
    const c = await n.t.evaluate(() => { const v = (name) => { const d = document.createElement("i"); d.style.color = `var(${name})`; document.body.append(d); const x = getComputedStyle(d).color; d.remove(); return x; };
      const chip = document.querySelector("#needs-you [data-overdue]"), btn = document.querySelector("#needs-you [data-approve]"); return { ac: v("--ds-primary"), bad: v("--bad-ink"), btn: btn && getComputedStyle(btn).backgroundColor, chip: chip && [getComputedStyle(chip).backgroundColor, getComputedStyle(chip).color], notes: [...document.querySelectorAll("#main .stat__delta--down")].map((e) => getComputedStyle(e).color) }; });
    check("P11", "H6: Approve wears the accent; the Overdue chip beside it has no fill; a note about what only waits or runs low is not red", c.btn === c.ac && c.chip?.[0] === "rgba(0, 0, 0, 0)" && c.chip[1] === c.bad && c.notes.length > 0 && c.notes.every((x) => x !== c.bad), j(c));
    await n.ctx.close();
  }
  }
  // H7: the skip link and the ring on every stop
  if (process.env.PART !== "look") for (const [who, p, theme] of [["admin", HOME.admin, "light"], ["emp", HOME.emp, "dark"], ["fin", "finance/expenses.html", "dark"], ["hr", "leave/leave-approvals.html", "light"]]) {
    const n = await make(who, { theme }); await go(n, p, 1500);
    await n.t.keyboard.press("Tab");
    const first = await n.t.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return [e.textContent, r.top >= 0 && r.left >= 0 && r.height > 20]; });
    const bare = [];
    for (let i = 0; i < 45; i++) {
      await n.t.keyboard.press("Tab");
      const r = await n.t.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; if (parseFloat(getComputedStyle(e, "::before").borderTopWidth) >= 2 && getComputedStyle(e, "::before").content !== "none") return null; let q = e.closest(".ks")?.querySelector(".ks__box") ?? e; for (let k = 0; k < 4 && q; k++, q = q.parentElement) { const s = getComputedStyle(q); if ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1.5) || /0px 0px 0px [1-9]/.test(s.boxShadow)) return null; } return `${e.tagName}.${e.className}#${e.id}`.slice(0, 80); });
      if (r) bare.push(r);
    }
    await n.t.evaluate(() => document.querySelector(".skip-link").focus()); await n.t.keyboard.press("Enter"); await sleep(n.t, 150);
    const at = await n.t.evaluate(() => document.activeElement.id); await n.t.keyboard.press("Tab"); const inMain = await n.t.evaluate(() => Boolean(document.activeElement.closest("#main")));
    check(`P12.${who}`, `H7: ${p}, ${theme}: the first Tab shows "Skip to main content", it goes to the page's content, and 45 more stops each show a focus ring`, first[0] === "Skip to main content" && first[1] && at === "main" && inMain && bare.length === 0, j([first, at, inMain, [...new Set(bare)]]));
    await n.ctx.close();
  }
  // NAV-FIX 1: with the tour's card up, an open flyout is whole and on top (the card waits), and the card is back when it closes
  if (process.env.PART !== "look") {
    const n = await make("admin", { width: 1025, height: 800 }); await n.t.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
    await go(n, HOME.admin, 400); await n.t.waitForSelector(".tour", { timeout: 6000 }).catch(() => {});
    const card = () => n.t.evaluate(() => { const e = document.querySelector(".tour"); return e ? [e.checkVisibility({ visibilityProperty: true }), e.dataset.step] : null; });
    await n.t.locator('[data-tour="next"]').click(); await sleep(n.t, 200);   // step 2, beside the menu: where the two meet
    const before = await card(), rows = {};
    for (const k of ["home", "me", "people", "time", "pay", "assets", "help", "admin"]) {
      await n.t.hover(`#rail-btn-${k}`); await until(n.t, (k) => document.getElementById(`rail-fly-${k}`)?.hidden === false, k, 5000); await sleep(n.t, 150);
      rows[k] = await n.t.evaluate((k) => [...document.querySelectorAll(`#rail-fly-${k} a.nav__item`)].filter((a) => { a.scrollIntoView({ block: "nearest" }); const r = a.getBoundingClientRect(); return !a.contains(document.elementFromPoint(r.right - 12, r.top + r.height / 2)); }).map((a) => a.dataset.label), k);
    }
    const during = await card(); await n.t.mouse.move(900, 650); await until(n.t, () => ![...document.querySelectorAll(".rail-fly")].some((f) => !f.hidden), null, 5000); await sleep(n.t, 150);
    const after = await card(); await n.t.locator('[data-tour="next"]').click(); await sleep(n.t, 150); const next = await card();
    check("P13b", "the tour's card covers no page of an open flyout; it is back when the flyout closes, and its steps go on", before?.[0] && before[1] === "menu" && Object.values(rows).every((x) => !x.length) && !during?.[0] && after?.[0] && after[1] === "menu" && next?.[1] === "find", j({ before, rows, during, after, next }));
    await n.ctx.close();
  }
  // H8: the tour (not by itself in an automated browser: these pages say they are not one)
  const person = async (who, opts) => { const n = await make(who, opts); await n.t.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false })); return n; };
  if (process.env.PART !== "look") for (const [who, width] of [["admin", 1440], ["hr", 1440], ["fin", 1440], ["mgr", 1440], ["emp", 1440], ["emp", 390]]) {
    const n = await person(who, { width, height: width === 390 ? 844 : 900 }); await go(n, HOME[who === "mgr" ? "emp" : who], 400); await n.t.waitForSelector(".tour", { timeout: 6000 }).catch(() => {});
    const seen = [];
    for (let i = 0; i < 3; i++) { seen.push(await n.t.evaluate(() => { const e = document.querySelector(".tour"), r = e?.getBoundingClientRect(); return e && [e.dataset.step, e.querySelector("p").textContent, r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, Boolean(document.querySelector(".tour-ring")), document.elementFromPoint(innerWidth - 40, 28)?.closest(".topbar") !== null]; })); await n.t.locator('[data-tour="next"]').click({ timeout: 3000 }).catch(() => {}); await sleep(n.t, 200); }
    const gone = await n.t.locator(".tour").count(); await go(n, HOME[who === "mgr" ? "emp" : who], 1900); const again = await n.t.locator(".tour").count();
    check(`P13.${who}.${width}`, `H8: ${who} at ${width}: home, menu, search and Nova, inside the screen, the page still usable; done once, not shown again`, j(seen.map((s) => s?.[0])) === j(["home", "menu", "find"]) && seen.every((s, i) => s[1] === `${i + 1} of 3` && s[2] && s[3] && s[4]) && gone === 0 && again === 0, j([seen, gone, again]));
    await n.ctx.close();
  }
  if (process.env.PART !== "look") {
    const n = await make("emp"); await go(n, HOME.emp, 2000); const auto = await n.t.locator(".tour").count();
    await go(n, "help/help.html"); await n.t.locator("#help-tour").focus(); await n.t.keyboard.press("Enter"); await n.t.waitForSelector(".tour", { timeout: 6000 }).catch(() => {}); await sleep(n.t, 200);
    const f = await n.t.evaluate(() => document.activeElement.dataset.tour ?? null);
    await n.t.keyboard.press("Enter"); await sleep(n.t, 150); const two = await n.t.evaluate(() => document.querySelector(".tour")?.dataset.step ?? null);
    await n.t.keyboard.press("Tab"); const out = []; for (let i = 0; i < 3; i++) { out.push(await n.t.evaluate(() => Boolean(document.activeElement.closest(".tour")))); await n.t.keyboard.press("Tab"); }
    await n.t.keyboard.press("Escape"); await sleep(n.t, 150); const left = await n.t.locator(".tour").count();
    check("P14", "H8: Help opens it again with the keyboard, the focus on Next; Enter goes on, Tab leaves the card (no trap), Esc ends it; it never opens by itself in an automated browser", auto === 0 && f === "next" && two === "menu" && out.includes(false) && left === 0, j([auto, f, two, out, left]));
    await n.ctx.close();
  }
}

await browser.close();
const real = errs.filter((e) => !/Test crash on /.test(e));
check("Z1", "no page errors (the test crash aside)", real.length === 0, j(real.slice(0, 5)));
console.log(`\npolish1: passed ${passed}, failed ${failed}\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);