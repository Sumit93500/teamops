// Round C's tabs harness (bundled Chromium, headless): the open-page tabs' Tab options chevron shows ONLY while the tabs overflow the row,
// and each tab's own menu (right-click, a long press on touch, Shift+F10 or the context-menu key) keeps Close tab / Close other tabs /
// Close all tabs reachable. Read by meaning (attributes, boxes, computed styles, stored records).
// usage: node tabs2.mjs <app dist> <repo root> <shots dir>   [ONLY=OMSE]
//   O  overflow: 3 tabs at 1440 -> no chevron and its width not reserved; 8 tabs at 900 -> the chevron (Open tabs list with the current
//      page marked, Close all tabs), the active tab in view, the fade at the clipped edge, no layout shift; closing back to 3 -> no chevron;
//      a resize measures again
//   M  the tab's menu: right-click, Shift+F10, the context-menu key and a long press open it; arrows, Esc (focus back on the tab); Close
//      tab, Close other tabs (the tab shown first when the page shown goes), Close all tabs (the Dashboard stays, its Close tab disabled);
//      the unsaved-changes guard as before; nothing new stored
//   S  screens: 1440 (no chevron), 900 (the chevron and the fade), the menu open; light and dark
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node tabs2.mjs --fixture <repo root> <file>). Today is Thursday
// 24 December 2026, 10:00 IST.
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const VIEW = "2026-12-24";
const AARAV = "EMP-1001";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const NOW = Date.UTC(2026, 11, 24, 10, 0) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  globalThis.sessionStorage = globalThis.localStorage;
  const S = await import(new URL("file:///" + path.resolve(ROOT, "assets/js/data/store.js").replace(/\\/g, "/")).href);
  S.getAllUsers();
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem) }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "OMSE";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-tabs2.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const DASH = "dashboard/admin.html";
const PAGES = ["users/directory.html", "system/audit-log.html", "leave/my-leave.html", "attendance/my-attendance.html", "account/place-request.html", "requests/approvals-inbox.html", "account/my-profile.html"];

async function make({ width = 1440, theme = "light", touch = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: "Asia/Kolkata", colorScheme: theme, ...(touch ? { hasTouch: true } : {}) });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T10:00:00+05:30`));
  await ctx.addInitScript(([th, s]) => {
    if (localStorage.getItem("tabs2:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("tabs2:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, FX.store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`console ${m.text()}`); });
  const n = { ctx, t, theme, width };
  await go(n, "auth/login.html");
  await t.evaluate(([id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: "Aarav Mehta", employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [AARAV, theme]);
  return n;
}
async function go(n, page, ms = 450) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms);
}
const here = (t) => t.evaluate(() => location.pathname.replace(/^\/pages\//, "") + location.search);
const tabsOf = (t) => t.evaluate(() => [...document.querySelectorAll("#open-tabs .otab")].map((li) => li.dataset.tab));
// the row as drawn: the chevron, the overflow, the strip against the row's content box, the fade, the active tab's box
const row = (t) => t.evaluate(() => {
  const nav = document.querySelector("#open-tabs"), s = nav?.querySelector(".otabs__strip"); if (!s) return null;
  const nb = nav.getBoundingClientRect(), sb = s.getBoundingClientRect(), pad = Number.parseFloat(getComputedStyle(nav).paddingRight);
  const act = s.querySelector(".otab.is-active")?.getBoundingClientRect();
  return { chevron: Boolean(nav.querySelector("#tab-options")), flag: nav.hasAttribute("data-overflow"), over: s.scrollWidth > s.clientWidth + 1, gap: Math.round(nb.right - pad - sb.right - (nav.querySelector(".otabs__hint") ? nav.querySelector(".otabs__hint").getBoundingClientRect().width + Number.parseFloat(getComputedStyle(nav).columnGap || "0") : 0)),   /* RD1: less the "Home stays pinned" hint at the row's end (design-ref) */
    fade: [s.classList.contains("fade-l"), s.classList.contains("fade-r")], mask: getComputedStyle(s).maskImage || getComputedStyle(s).webkitMaskImage, height: Math.round(nb.height),
    activeIn: act ? act.left >= sb.left - 1 && act.right <= sb.right + 1 : null, n: nav.querySelectorAll(".otab").length };
});
const menuOf = (t) => t.evaluate(() => { const m = document.querySelector("#tab-menu"); if (!m) return null;
  return { role: m.getAttribute("role"), label: m.getAttribute("aria-label"), items: [...m.querySelectorAll("[role=menuitem]")].map((b) => [b.textContent, b.disabled]), focus: document.activeElement?.id ?? null, inView: (() => { const r = m.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })() }; });
const keysOf = (t) => t.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("officeos:")).sort());

// ---------------------------------------------------------------- O. overflow ----------------------------------------------------------------
if (ONLY.includes("O")) {
  console.log("\n--- O. The chevron only on overflow ---");
  const a = await make({ width: 1440 });
  await go(a, DASH, 600);
  for (const p of PAGES.slice(0, 2)) await go(a, p);
  const three = await row(a.t);
  check("O1", "3 tabs at 1440: no Tab options chevron, and its width is not reserved (the strip reaches the row's end)", three && three.n === 3 && !three.chevron && !three.flag && !three.over && Math.abs(three.gap) <= 1 && j(three.fade) === j([false, false]), j(three));
  await a.t.setViewportSize({ width: 900, height: 900 }); await sleep(a.t, 300);
  for (const p of PAGES.slice(2)) await go(a, p);
  const eight = await row(a.t);
  check("O2", "8 tabs at 900: the chevron shows (they overflow), the active tab scrolled into view, the row fading at the clipped edge (a mask, no layout shift)",
    eight && eight.n === 8 && eight.chevron && eight.flag && eight.over && eight.activeIn && (eight.fade[0] || eight.fade[1]) && /gradient/.test(eight.mask ?? "") && eight.height === three.height, j({ three, eight }));
  await a.t.click("#tab-options"); await sleep(a.t, 250);
  const pop = await a.t.evaluate(() => { const p = document.querySelector("#tab-options-pop"); return p ? { title: p.querySelector("h2")?.textContent, rows: p.querySelectorAll(".otabs-pop__row").length, now: p.querySelector("[aria-current=page] .otabs-pop__now")?.textContent, all: p.querySelector("#tab-close-all")?.textContent } : null; });
  await a.t.keyboard.press("Escape"); await sleep(a.t, 150);
  check("O3", "Tab options: the Open tabs list (8) with the current page marked, and Close all tabs", pop && pop.title === "Open tabs (8)" && pop.rows === 8 && pop.now === "Showing" && pop.all === "Close all tabs", j(pop));
  // a resize measures again: wide enough, the chevron goes; narrow again, it comes back
  await a.t.setViewportSize({ width: 2560, height: 900 }); await sleep(a.t, 300);
  const wide = await row(a.t);
  await a.t.setViewportSize({ width: 900, height: 900 }); await sleep(a.t, 300);
  const narrow = await row(a.t);
  check("O4", "a resize measures again: 8 tabs at 2560 fit (no chevron), at 900 they overflow again (the chevron)", wide && !wide.over && !wide.chevron && narrow?.chevron && narrow.over, j({ wide, narrow }));
  // closing back to 3: the chevron goes
  for (const p of PAGES.slice(2).reverse()) { await a.t.click(`#open-tabs .otab[data-tab="${p}"] .otab__link`, { button: "middle" }); await sleep(a.t, 300); }
  const back = await row(a.t);
  check("O5", "closing back to 3 tabs (at 900): the chevron goes and the strip takes the whole row again", back && back.n === 3 && !back.chevron && !back.flag && !back.over && Math.abs(back.gap) <= 1, j(back));
  await a.ctx.close();
}

// ---------------------------------------------------------------- M. the tab's menu ----------------------------------------------------------------
if (ONLY.includes("M")) {
  console.log("\n--- M. The tab's own menu ---");
  const a = await make({ width: 1440 });
  await go(a, DASH, 600);
  for (const p of PAGES.slice(0, 4)) await go(a, p);   // 5 tabs, my-attendance shown
  const keys0 = await keysOf(a.t), raw0 = await a.t.evaluate((k) => sessionStorage.getItem(k), `officeos:tabs:${AARAV}`);   // RD1 (F9): the tabs are kept for the session
  // right-click
  await a.t.click(`#open-tabs .otab[data-tab="${PAGES[0]}"] .otab__link`, { button: "right" }); await sleep(a.t, 200);
  const rc = await menuOf(a.t);
  check("M1", "right-click on a tab opens its menu (role menu, \"Tab: <title>\"): Close tab, Close other tabs, Close all tabs; the first focused; on the screen",
    rc && rc.role === "menu" && /^Tab: /.test(rc.label) && j(rc.items) === j([["Close tab", false], ["Close other tabs", false], ["Close tabs to the right", false] /* POLISH-1 (D21) */, ["Close all tabs", false]]) && rc.focus === "tab-menu-close" && rc.inView, j(rc));
  await a.t.keyboard.press("ArrowDown"); const f1 = await a.t.evaluate(() => document.activeElement?.id);
  await a.t.keyboard.press("End"); const f2 = await a.t.evaluate(() => document.activeElement?.id);
  await a.t.keyboard.press("Escape"); await sleep(a.t, 150);
  const esc = await a.t.evaluate(() => ({ open: Boolean(document.querySelector("#tab-menu")), focus: document.activeElement?.closest(".otab")?.dataset.tab ?? null }));
  check("M2", "arrows and End move in the menu; Esc closes it and puts the focus back on its tab", f1 === "tab-menu-others" && f2 === "tab-menu-all" && !esc.open && esc.focus === PAGES[0], j({ f1, f2, esc }));
  // by keyboard: Shift+F10 and the context-menu key
  await a.t.focus(`#open-tabs .otab[data-tab="${PAGES[1]}"] .otab__link`);
  await a.t.keyboard.press("Shift+F10"); await sleep(a.t, 150);
  const kb1 = await menuOf(a.t);
  await a.t.keyboard.press("Escape"); await sleep(a.t, 100);
  await a.t.focus(`#open-tabs .otab[data-tab="${PAGES[1]}"] .otab__link`);
  await a.t.keyboard.press("ContextMenu"); await sleep(a.t, 150);
  const kb2 = await menuOf(a.t);
  check("M3", "the keyboard reaches it: Shift+F10 and the context-menu key on a focused tab open its menu, the first item focused", kb1?.focus === "tab-menu-close" && kb2?.focus === "tab-menu-close" && kb1.inView && kb2.inView, j({ kb1, kb2 }));
  // Close tab (from the keyboard menu): that tab goes, the page shown stays
  await a.t.keyboard.press("Enter"); await sleep(a.t, 400);
  const afterClose = { tabs: await tabsOf(a.t), at: await here(a.t) };
  check("M4", "Close tab closes that tab (not the page shown)", !afterClose.tabs.includes(PAGES[1]) && afterClose.tabs.length === 4 && afterClose.at === PAGES[3], j(afterClose));
  // the Dashboard's menu: Close tab disabled
  await a.t.click(`#open-tabs .otab[data-tab="${DASH}"] .otab__link`, { button: "right" }); await sleep(a.t, 200);
  const dm = await menuOf(a.t);
  await a.t.keyboard.press("Escape"); await sleep(a.t, 100);
  check("M5", "on the pinned Dashboard tab Close tab is disabled (the focus on Close other tabs)", dm && j(dm.items) === j([["Close tab", true], ["Close other tabs", false], ["Close tabs to the right", false] /* POLISH-1 (D21) */, ["Close all tabs", false]]) && dm.focus === "tab-menu-others", j(dm));
  // Close other tabs from a tab that isn't shown: that tab is shown, the Dashboard and it stay
  await a.t.click(`#open-tabs .otab[data-tab="${PAGES[2]}"] .otab__link`, { button: "right" }); await sleep(a.t, 200);
  await a.t.click("#tab-menu-others"); await sleep(a.t, 800);
  const others = { tabs: await tabsOf(a.t), at: await here(a.t) };
  check("M6", "Close other tabs: that tab is shown and stays with the Dashboard, the rest go", j(others.tabs) === j([DASH, PAGES[2]]) && others.at === PAGES[2], j(others));
  // Close all tabs from the menu: the Dashboard stays
  await a.t.click(`#open-tabs .otab[data-tab="${PAGES[2]}"] .otab__link`, { button: "right" }); await sleep(a.t, 200);
  await a.t.click("#tab-menu-all"); await sleep(a.t, 800);
  const all = { tabs: await tabsOf(a.t), at: await here(a.t) };
  const keys1 = await keysOf(a.t), raw1 = JSON.parse((await a.t.evaluate((k) => sessionStorage.getItem(k), `officeos:tabs:${AARAV}`)) ?? "null");   // RD1 (F9)
  check("M7", "Close all tabs: only the Dashboard stays, and it is shown", j(all.tabs) === j([DASH]) && all.at === DASH, j(all));
  // RD1 (F9): the record moved to sessionStorage and each tab gained its key (the page and its ?id= / ?list=)
  check("M8", "nothing new stored: the same officeos: keys, the tabs record { version: 1, tabs: [{ key, page, to, title, used }] } (RD1: sessionStorage)",
    j(keys0) === j(keys1) && JSON.parse(raw0).version === 1 && raw1?.version === 1 && raw1.tabs.every((t) => j(Object.keys(t).sort()) === j(["key", "page", "title", "to", "used"])), j({ added: keys1.filter((k) => !keys0.includes(k)), raw1 }));
  // the unsaved-changes guard: Close other tabs from the Dashboard while Apply for leave has unsaved text
  await go(a, PAGES[0]); await go(a, "leave/apply-leave.html", 600);
  await a.t.fill("#main form textarea", "Half a reason");
  await a.t.click(`#open-tabs .otab[data-tab="${PAGES[0]}"] .otab__link`, { button: "right" }); await sleep(a.t, 200);
  await a.t.click("#tab-menu-others"); await sleep(a.t, 400);
  const asked = await a.t.evaluate(() => /Leave without saving\?/.test(document.body.innerText));
  if (asked) { await a.t.click("button:has-text('Stay')"); await sleep(a.t, 300); }
  const kept = { tabs: await tabsOf(a.t), at: await here(a.t) };
  check("M9", "the unsaved-changes guard asks as before (Leave without saving?); Stay keeps the page and every tab", asked && kept.at === "leave/apply-leave.html" && j(kept.tabs) === j([DASH, PAGES[0], "leave/apply-leave.html"]), j({ asked, kept }));
  await a.ctx.close();
  // a long press on touch
  const tch = await make({ width: 1280, touch: true });
  await go(tch, DASH, 600); await go(tch, PAGES[0]); await go(tch, PAGES[1]);
  const box = await tch.t.evaluate((p) => { const r = document.querySelector(`#open-tabs .otab[data-tab="${p}"] .otab__link`).getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; }, PAGES[0]);
  const cdp = await tch.ctx.newCDPSession(tch.t);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x, y: box.y }] });
  await sleep(tch.t, 800);
  const during = await menuOf(tch.t);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(tch.t, 400);
  const lp = { menu: during, after: await menuOf(tch.t), at: await here(tch.t) };
  await tch.ctx.close();
  check("M10", "a long press on a tab (touch) opens its menu, and lifting the finger doesn't also open the page", lp.menu?.role === "menu" && lp.after?.role === "menu" && lp.at === PAGES[1], j(lp));
}

// ---------------------------------------------------------------- S. screens ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  let made = 0, total = 0;
  const shot = async (t, f) => { total++; try { await t.screenshot({ path: path.join(SHOTS, `${f}.png`), clip: { x: 0, y: 0, width: t.viewportSize().width, height: 260 } }); made++; } catch {} };
  for (const theme of ["light", "dark"]) {
    const a = await make({ width: 1440, theme });
    await go(a, DASH, 600); for (const p of PAGES.slice(0, 2)) await go(a, p);
    await shot(a.t, `S-tabs-fit-1440-${theme}`);
    await a.t.click(`#open-tabs .otab.is-active .otab__link`, { button: "right" }); await sleep(a.t, 250);
    await shot(a.t, `S-tab-menu-1440-${theme}`);
    await a.t.keyboard.press("Escape");
    await a.t.setViewportSize({ width: 900, height: 900 });
    for (const p of PAGES.slice(2)) await go(a, p);
    await shot(a.t, `S-tabs-overflow-900-${theme}`);
    await a.ctx.close();
  }
  console.log(`   screens: ${made} of ${total}`);
  check("S1", `the screens made (${made} of ${total})`, made === total && total === 6);
}

if (ONLY.includes("E")) check("E1", "no page or console error", errs.length === 0, errs.slice(0, 6).join(" | "));
await browser.close();
stop();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);