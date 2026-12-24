// Round C's z-order harness (bundled Chromium, headless): every popup of the top bar paints ABOVE the open-page tab row (Sumit's screenshot:
// the Appearance popover cut at its top by .otabs at 1618 px), fits the window with its own scroll, and leaves the tab row showing where it
// doesn't cover it. Read by meaning (document.elementFromPoint, boxes, computed styles).
// usage: node zorder.mjs <app dist> <repo root> <shots dir>   [ONLY=PHSE]
//   P  Appearance, the bell, the account menu and the search list at 900, 1280 and 1618 px, with 2 tabs and with 8 tabs: the popup's top-left
//      and top-right inside corners hit the popup (never .otabs), it is wholly inside the viewport, and the tab row beside it still hits
//      the tab row; the order is the token scale's (tab row --z-tabrow under the top bar's --z-sticky, the rail above the top bar)
//   H  a short laptop (1366 x 650): each popup's height is capped at the window less the top bar and 16 px, with its own scroll
//   S  screens: each popup open with the tabs showing, 1618 x 900 and 1366 x 650, light and dark
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node zorder.mjs --fixture <repo root> <file>). Today is Thursday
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
const ONLY = process.env.ONLY ?? "PHSE";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-zorder.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(12)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const DASH = "dashboard/admin.html";
const PAGES = ["users/directory.html", "system/audit-log.html", "leave/my-leave.html", "attendance/my-attendance.html", "account/place-request.html", "requests/approvals-inbox.html", "account/my-profile.html"];
// each popup: how it opens and the element that is it
const POPS = [
  ["appearance", async (t) => t.click('.topbar button[aria-label="Appearance"]'), ".topbar .dropdown.is-open > .dropdown__menu.theme-menu"],
  ["bell", async (t) => t.click(".topbar .topbar__icon-btn--dot"), "#bell-panel .bell-panel__sheet"],   // the sheet holds the height cap and the scroll
  ["account", async (t) => t.click('.topbar button[aria-label="Account menu"]'), ".topbar .dropdown.is-open > .dropdown__menu"],
  ["search", async (t) => { await t.click("#topbar-search input"); await t.keyboard.type("a"); }, "#search-results:not([hidden])"],
];

async function make({ width = 1618, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T10:00:00+05:30`));
  await ctx.addInitScript(([th, s]) => {
    if (localStorage.getItem("zorder:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("zorder:seeded", "1");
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
// the tab row with this many tabs: the Dashboard and then the pages, the last one shown
async function tabs(n, count) {
  await go(n, DASH, 500);
  for (const p of PAGES.slice(0, count - 1)) await go(n, p);
  return n.t.evaluate(() => document.querySelectorAll("#open-tabs .otab").length);
}
async function closeAll(t) { await t.keyboard.press("Escape"); await sleep(t, 150); await t.mouse.click(5, 300); await sleep(t, 200); }
// the popup as drawn against the tab row
const probe = (t, sel) => t.evaluate((sel) => {
  const el = document.querySelector(sel); if (!el) return null;
  const r = el.getBoundingClientRect(), row = document.querySelector("#open-tabs"), rr = row?.getBoundingClientRect();
  const hit = (x, y) => { const h = document.elementFromPoint(x, y); return h ? (el.contains(h) ? "popup" : h.closest(".otabs") ? "otabs" : h.closest(".topbar") ? "topbar" : (h.className?.baseVal ?? h.className ?? h.tagName).toString().slice(0, 40)) : null; };
  // the inside corners: in from a rounded corner far enough to be on the popup (a 22 px radius leaves its square corner empty)
  const cs0 = getComputedStyle(el), inset = (rad) => Math.ceil((Number.parseFloat(rad) || 0) * (1 - Math.SQRT1_2)) + 4;
  const corners = [hit(r.left + inset(cs0.borderTopLeftRadius), r.top + inset(cs0.borderTopLeftRadius)), hit(r.right - inset(cs0.borderTopRightRadius), r.top + inset(cs0.borderTopRightRadius))];
  // where the popup crosses the tab row's band: its own pixels there must be the popup's
  const band = rr && rr.height ? [Math.max(r.top + 6, rr.top + 4), Math.min(r.bottom - 6, rr.bottom - 4)] : null;
  const inBand = band && band[0] <= band[1] ? [hit(r.left + 8, (band[0] + band[1]) / 2), hit(r.right - 8, (band[0] + band[1]) / 2)] : [];
  // the tab row beside the popup: a point on its middle line, outside the popup, still the tab row
  let beside = "none-free";
  if (rr && rr.height) { for (let x = rr.left + 20; x < rr.right - 4; x += 40) { if (x >= r.left - 2 && x <= r.right + 2) continue; const h = document.elementFromPoint(x, rr.top + rr.height / 2); beside = h?.closest(".otabs") ? "otabs" : (h?.className?.toString().slice(0, 40) ?? "nothing"); break; } }
  const cs = getComputedStyle(el);
  return { box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], vw: innerWidth, vh: innerHeight, rowBox: rr ? [Math.round(rr.top), Math.round(rr.bottom)] : null,
    corners, inBand, beside, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, maxH: cs.maxHeight, oy: cs.overflowY,
    scroller: /auto|scroll/.test(cs.overflowY) || [...el.querySelectorAll("*")].some((c) => /auto|scroll/.test(getComputedStyle(c).overflowY)), scrollable: el.scrollHeight > el.clientHeight + 1 };
}, sel);
const order = (t) => t.evaluate(() => {
  const z = (s) => { const e = document.querySelector(s); return e ? Number.parseInt(getComputedStyle(e).zIndex, 10) : null; };
  return { topbar: z(".topbar"), tabrow: z("#open-tabs"), sticky: Number.parseInt(getComputedStyle(document.documentElement).getPropertyValue("--z-sticky"), 10),
    token: getComputedStyle(document.querySelector("#open-tabs") ?? document.body).zIndex === String(Number.parseInt(getComputedStyle(document.documentElement).getPropertyValue("--z-sticky"), 10) - 1) };
});

// ---------------------------------------------------------------- P. above the tab row ----------------------------------------------------------------
if (ONLY.includes("P")) {
  console.log("\n--- P. Every top-bar popup above the tab row ---");
  for (const width of [900, 1280, 1618]) {
    for (const count of [2, 8]) {
      const n = await make({ width });
      const shown = await tabs(n, count);
      if (width === 1618 && count === 2) {
        const o = await order(n.t);
        check("P0", "the order is the token scale's: the tab row one under --z-sticky, the top bar at --z-sticky", o.tabrow === o.sticky - 1 && o.topbar === o.sticky && o.token, j(o));
      }
      for (const [name, open, sel] of POPS) {
        await open(n.t); await sleep(n.t, 350);
        const p = await probe(n.t, sel);
        check(`P.${name}.${width}.${count}`, `${name} at ${width} px with ${shown} tabs: its top corners and its band over the tab row are the popup (never .otabs), wholly inside the window, the tab row beside it still the tab row`,
          shown === count && p && p.corners.every((c) => c === "popup") && p.inBand.every((c) => c === "popup") && p.inside && (p.beside === "otabs" || p.beside === "none-free"), j(p));
        await closeAll(n.t);
      }
      await n.ctx.close();
    }
  }
}

// ---------------------------------------------------------------- H. a short laptop ----------------------------------------------------------------
if (ONLY.includes("H")) {
  console.log("\n--- H. A short laptop screen (1366 x 650) ---");
  const n = await make({ width: 1366, height: 650 });
  await tabs(n, 8);
  for (const [name, open, sel] of POPS) {
    await open(n.t); await sleep(n.t, 350);
    const p = await probe(n.t, sel);
    const topbar = await n.t.evaluate(() => Math.round(document.querySelector(".topbar").getBoundingClientRect().height));
    const cap = Number.parseFloat(p?.maxH ?? "");
    // the cap: the window less the top bar and 16 px (the bell, placed under its button, by its own top: it still ends 16 px above the bottom)
    check(`H.${name}`, `${name}: wholly inside 1366 x 650, its height capped so it ends at least 16 px above the window's bottom (about the window less the top bar and 16 px), with its own scroll`,
      p && p.inside && p.corners.every((c) => c === "popup") && Number.isFinite(cap) && cap <= 650 - topbar - 16 + 8 && p.box[1] + cap <= 650 - 16 + 0.5 && p.scroller, j({ p, topbar }));
    await closeAll(n.t);
  }
  await n.ctx.close();
}

// ---------------------------------------------------------------- S. screens ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  let made = 0, wanted = 0;
  for (const [width, height] of [[1618, 900], [1366, 650]]) for (const theme of ["light", "dark"]) {
    const n = await make({ width, height, theme });
    await tabs(n, 8);
    for (const [name, open] of POPS) {
      wanted++;
      await open(n.t); await sleep(n.t, 400);
      const file = path.join(SHOTS, `zorder-${name}-${width}x${height}-${theme}.png`);
      await n.t.screenshot({ path: file, clip: { x: 0, y: 0, width, height } });
      if (fs.existsSync(file) && fs.statSync(file).size > 5000) made++;
      await closeAll(n.t);
    }
    await n.ctx.close();
  }
  check("S1", `screens: ${made} of ${wanted}`, made === wanted, `${made} of ${wanted}`);
}

// ---------------------------------------------------------------- E. errors ----------------------------------------------------------------
if (ONLY.includes("E")) {
  console.log("\n--- E. Errors ---");
  check("E1", "no page or console error", errs.length === 0, j(errs.slice(0, 6)));
}

await browser.close();
stop();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);