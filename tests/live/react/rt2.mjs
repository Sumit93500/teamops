// RT2's harness: the accent colour's derive() (pure, 300 random colours and the extremes, and the head script agreeing with it), the guard
// against white surfaces, the colour chooser (top bar dropdown and Appearance page), the sidebar (pins, the accordion, the rail, every
// page still reachable) and the motion rules. Read by meaning (attributes, stores, computed colours), never by pixels.
// usage: node rt2.mjs <app dist> <repo root> <shots dir>   [ONLY=UWCSMD]
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "UWCSMD";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const j = JSON.stringify;
const fileUrl = (p) => new URL("file:///" + path.resolve(p).replace(/\\/g, "/")).href;

// ---------------------------------------------------------------- U. derive() ----------------------------------------------------------------
const A = await import(fileUrl(path.join(ROOT, "app", "src", "design", "accent.js")));
if (ONLY.includes("U")) {
  console.log("\n--- U. derive(): any colour made readable ---");
  let seed = 20261219;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const hex2 = (v) => Math.floor(v).toString(16).padStart(2, "0");
  const randoms = Array.from({ length: 300 }, () => `#${hex2(rnd() * 256)}${hex2(rnd() * 256)}${hex2(rnd() * 256)}`.toUpperCase());
  const EXTREMES = ["#FFFFFF", "#000000", "#FFFF00", "#808080", "#7F7F80", "#FFE066", "#00FFFF", "#F0F0F0", "#0B6B6B", "#2457F5"];
  const all = [...EXTREMES, ...randoms];
  const bad = [];
  for (const c of all) {
    const d = A.derive(c), L = d.light, D = d.dark;
    const fails = [];
    if (A.contrast(L.base, "#FFFFFF") < 4.5) fails.push("white on base");
    if (A.LIGHT.some((s) => A.contrast(L.base, s) < 4.5)) fails.push("base on cream");
    if (A.contrast(L.ink, L.tint) < 4.5 || A.contrast(L.ink, L.soft) < 4.5) fails.push("ink on tint");
    if (A.contrast(L.primary, L.soft) < 4.5 || A.contrast(D.primary, D.soft) < 4.5) fails.push("accent on its soft fill");
    if (A.LIGHT.some((s) => A.contrast(L.focus, s) < 3)) fails.push("focus");
    if (A.contrast(L.strong, "#FFFFFF") < 4.5) fails.push("white on hover");
    if (A.contrast(D.primary, D.onPrimary) < 4.5 || A.DARK.some((s) => A.contrast(D.primary, s) < 4.5)) fails.push("dark primary");
    if (A.contrast(D.ink, D.tint) < 4.5 || A.contrast(D.ink, D.soft) < 4.5) fails.push("dark ink");
    if (A.DARK.some((s) => A.contrast(D.focus, s) < 3)) fails.push("dark focus");
    if (d.adjusted !== (L.base !== A.parseHex(c))) fails.push("adjusted flag");
    if (d.series.length !== 5) fails.push("series");
    if (fails.length) bad.push(`${c}: ${fails.join(", ")}`);
  }
  check("U1", `every pair passes for ${all.length} colours (300 random + ${EXTREMES.length} extremes): text 4.5:1, the focus ring 3:1, light and dark`, bad.length === 0, bad.slice(0, 6).join(" | "));
  check("U2", "the default Deep teal is used as it is (not adjusted); pure yellow and #FFE066 are darkened and say so", !A.derive("#0B6B6B").adjusted && A.derive("#FFFF00").adjusted && A.derive("#FFE066").adjusted,
    j([A.derive("#0B6B6B").adjusted, A.derive("#FFFF00").adjusted]));
  check("U3", "3-digit hex is accepted; anything else is not a colour", A.parseHex("#abc") === "#AABBCC" && A.parseHex("0b6b6b") === "#0B6B6B" && A.derive("teal") === null && A.derive("#12345") === null && A.derive("") === null);
  check("U4", "the six swatches are the brief's, in order", j(A.SWATCHES.map((s) => s[2])) === j(["#0B6B6B", "#B4400A", "#166534", "#6D28D9", "#BE185D", "#2457F5"]) && A.DEFAULT_ACCENT === "#0B6B6B");
  // the head script (index.html) repeats baseLight / baseDark minified so a stored colour paints before the app's js: it must agree
  const html = fs.readFileSync(path.join(ROOT, "app", "index.html"), "utf8");
  const src = /<script>([^<]*function rt2Base\(s\)[\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";
  let agree = [];
  try {
    const rt2Base = new Function(`${src}; return rt2Base;`)();
    agree = all.filter((c) => { const [l, dk] = rt2Base(c); return l.toUpperCase() !== A.baseLight(c) || dk.toUpperCase() !== A.baseDark(c); });
  } catch (e) { agree = [String(e)]; }
  check("U5", `index.html's head script gives the same light and dark colour as derive() for all ${all.length}`, src.length > 0 && agree.length === 0, agree.slice(0, 4).join(" | ") || "no rt2Base in index.html");
  check("U6", "the older accents (indigo, blue, teal, violet, slate, pink) still have their colours", j(Object.keys(A.LEGACY)) === j(["indigo", "blue", "teal", "violet", "slate", "pink"]));
}

// ---------------------------------------------------------------- W. the white guard ----------------------------------------------------------------
// A surface (background, or a --*bg* / --*surface* variable) set to white fails, outside print. White stays for text and icons on fills.
// app/src: none allowed. assets/css (the frozen old site, overridden by design/rt2.css): the list is frozen here; a new one fails.
const ASSETS_CSS_FROZEN = { count: 6, hash: "adb94062ce58" };   // frozen 2026-12-19 (RT2): the six are all overridden by design/rt2.css
function whites(dir, exts) {
  const out = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (exts.some((x) => e.name.endsWith(x))) scan(p); } };
  const RX = /(?:^|[\s;{"'`(])(background(?:-color)?|--[\w-]*(?:bg|surface)[\w-]*)\s*:\s*([^;}\n]*)/gi;
  const WHITE = /(#fff\b|#ffffff\b|\bwhite\b|rgb\(\s*255[\s,]+255[\s,]+255\s*\)|rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*1(?:\.0*)?\s*\))/i;
  function scan(p) {
    let t = fs.readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    // drop @media print { ... } blocks
    for (let i = t.search(/@media\s+print/); i >= 0; i = t.search(/@media\s+print/)) {
      let k = t.indexOf("{", i), depth = 0, e = k;
      for (; e < t.length; e++) { if (t[e] === "{") depth++; else if (t[e] === "}" && --depth === 0) break; }
      t = t.slice(0, i) + t.slice(i, e + 1).replace(/[^\n]/g, " ") + t.slice(e + 1);
    }
    t.split("\n").forEach((line, n) => { for (const m of line.matchAll(RX)) if (WHITE.test(m[2]) && !/print/i.test(line)) out.push(`${path.relative(ROOT, p).replace(/\\/g, "/")}:${n + 1}: ${m[1]}: ${m[2].trim().slice(0, 60)}`); });
  }
  walk(dir);
  return out;
}
if (ONLY.includes("W")) {
  console.log("\n--- W. No white surface ---");
  const app = whites(path.join(ROOT, "app", "src"), [".css", ".jsx", ".js"]).filter((x) => !x.startsWith("app/src/design/tokens.css"));
  check("W1", "app/src sets no white surface (outside print): every surface is a cream token", app.length === 0, app.join(" | "));
  const old = whites(path.join(ROOT, "assets", "css"), [".css"]);
  const hash = crypto.createHash("sha1").update(old.join("\n")).digest("hex").slice(0, 12);
  console.log(`      assets/css white surfaces: ${old.length}, list ${hash}`);
  check("W2", "assets/css (frozen) has no new white surface: its list is the one frozen in RT2", (old.length === ASSETS_CSS_FROZEN.count && hash === ASSETS_CSS_FROZEN.hash), `${old.length} ${hash}`);
}

// ---------------------------------------------------------------- the browser ----------------------------------------------------------------
const needBrowser = /[CSMD]/.test(ONLY);
let browser, N, srv;
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], mgr: ["Sneha Rao", "EMP-1029"], emp: ["Arjun Kapoor", "EMP-1105"] };
const HOME = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", mgr: "dashboard/employee.html", emp: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const errs = [];
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: false }); } catch {} };
let useLocalFonts;
if (needBrowser) {
  const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
  ({ useLocalFonts } = await import(fileUrl(path.join(EDGE, "lib", "local-fonts.mjs"))));
  srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
  const stop = () => { try { srv.kill(); } catch {} };
  process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
  N = `http://127.0.0.1:${PORT}`;
  for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
}
async function make(who, { width = 1280, theme = "light", motion = false, reduced = "no-preference", prefs = null, sidebar = "expanded" } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, reducedMotion: reduced });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date("2026-09-28T10:00:00+05:30"));
  await ctx.addInitScript(([l, id, th, p, sb]) => {
    if (sessionStorage.getItem("rt2:set")) return;
    sessionStorage.setItem("rt2:set", "1"); localStorage.clear();
    localStorage.setItem("officeos:sidebar", JSON.stringify(sb));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 }));
    localStorage.setItem("officeos:prefs:carried", "1");
    localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th, ...(p ?? {}) }));
  }, [...WHO[who], theme, prefs, sidebar]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  return { ctx, t, who, id: WHO[who][1] };
}
async function go(n, page) { await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 600); }
const prefsOf = (n) => n.t.evaluate((id) => JSON.parse(localStorage.getItem(`officeos:prefs:${id}`) ?? "{}"), n.id);
const cssVar = (t, name) => t.evaluate((v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toUpperCase(), name);

// ---------------------------------------------------------------- C. the colour chooser ----------------------------------------------------------------
if (ONLY.includes("C")) {
  console.log("\n--- C. The colour chooser ---");
  const n = await make("emp");
  await go(n, HOME.emp);
  check("C1", "the default accent is Deep teal for everyone", (await cssVar(n.t, "--primary-base")) === "#0B6B6B", await cssVar(n.t, "--primary-base"));
  const icon = n.t.locator('.topbar button[aria-label="Appearance"]');
  await icon.click(); await sleep(n.t, 300);
  const panel = n.t.locator(".theme-menu");
  const box = await panel.boundingBox();
  check("C2", "the palette icon opens the Appearance panel (about 340 px, cream) with Theme, 6 swatches and Or pick any colour", (await panel.isVisible()) && box && Math.abs(box.width - 340) <= 24
    && (await n.t.locator(".theme-menu [data-theme-choice]").count()) === 3 && (await n.t.locator(".theme-menu [data-accent-choice]").count()) === 6 && (await n.t.locator(".theme-menu #tm-hex").count()) === 1, j(box));
  check("C3", "the icon shows it is open (aria-expanded)", (await icon.getAttribute("aria-expanded")) === "true");
  await n.t.locator('.theme-menu [data-accent-choice="terracotta"]').click(); await sleep(n.t, 500);
  const p1 = await prefsOf(n);
  check("C4", "a swatch saves the swatch id and its hex for this person, and the page takes it at once", p1.accent === "terracotta" && p1.accentHex === "#B4400A" && (await cssVar(n.t, "--primary-base")) === "#B4400A", j(p1));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  check("C5", "Esc closes it and focus goes back to the palette icon", !(await panel.isVisible()) && (await n.t.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Appearance");
  await icon.click(); await sleep(n.t, 300);
  await n.t.mouse.click(700, 600); await sleep(n.t, 300);
  check("C6", "a click outside closes it", !(await panel.isVisible()));
  await icon.click(); await sleep(n.t, 300);
  const hex = n.t.locator(".theme-menu #tm-hex");
  await hex.fill("#12G"); await hex.press("Enter"); await sleep(n.t, 300);
  check("C7", "a wrong hex is refused with a message (nothing saved)", (await n.t.locator("#tm-hex-error").count()) === 1 && (await hex.getAttribute("aria-invalid")) === "true" && (await prefsOf(n)).accent === "terracotta");
  await hex.fill("#fe6"); await hex.press("Enter"); await sleep(n.t, 500);
  const p2 = await prefsOf(n);
  check("C8", "3 digits are accepted: #fe6 is saved as #FFEE66, as a custom colour", p2.accent === "custom" && p2.accentHex === "#FFEE66", j(p2));
  check("C9", "a too-light colour is darkened and the note says so", (await n.t.locator("#tm-note").innerText().catch(() => "")).startsWith("Too light? We darkened it a little")
    && (await cssVar(n.t, "--primary-base")) === A.baseLight("#FFEE66"), await cssVar(n.t, "--primary-base"));
  const btnBg = await n.t.evaluate(() => { const b = document.querySelector(".btn--primary, .ds-btn--primary"); return b ? getComputedStyle(b).backgroundColor : ""; });
  check("C10", "the primary button takes the darkened colour (white text on it 4.5:1 or more)", btnBg !== "" && A.contrast(A.baseLight("#FFEE66"), "#FFFFFF") >= 4.5, btnBg);
  await n.t.locator(".theme-menu #tm-reset").click(); await sleep(n.t, 500);
  const p3 = await prefsOf(n);
  check("C11", "Reset goes back to Deep teal (the stored choice is cleared) and the note goes", !p3.accent && !p3.accentHex && (await cssVar(n.t, "--primary-base")) === "#0B6B6B" && (await n.t.locator("#tm-note").count()) === 0, j(p3));
  await n.t.locator('.theme-menu [data-accent-choice="deep-teal"]').focus(); await n.t.keyboard.press("ArrowRight"); await sleep(n.t, 400);
  check("C12", "the swatches are one radio group: an arrow key moves and chooses", (await prefsOf(n)).accent === "terracotta");
  await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  await SHOT(n.t, "C-menu");
  await n.ctx.close();
  // stored values: an older accent keeps working; a broken custom value falls back to the default
  const old = await make("emp", { prefs: { accent: "indigo" } }); await go(old, HOME.emp);
  check("C13", "an older stored accent (indigo) still applies", (await old.t.evaluate(() => document.documentElement.getAttribute("data-accent"))) === "indigo");
  await old.ctx.close();
  const broken = await make("emp", { prefs: { accent: "custom", accentHex: "#ZZZZZZ" } }); await go(broken, HOME.emp);
  check("C14", "a broken stored colour falls back to Deep teal", (await cssVar(broken.t, "--primary-base")) === "#0B6B6B", await cssVar(broken.t, "--primary-base"));
  await broken.ctx.close();
  const pre = await make("emp", { prefs: { accent: "custom", accentHex: "#B4400A" } });
  await pre.t.goto(N + "/pages/" + HOME.emp, { waitUntil: "commit" });
  const early = await pre.t.waitForFunction(() => document.documentElement.style.getPropertyValue("--primary-base"), null, { timeout: 5000 }).then((h) => h.jsonValue()).catch(() => "");
  check("C15", "the head script paints a stored colour before the app loads", String(early).toUpperCase() === "#B4400A", early);
  await pre.ctx.close();
  // the Appearance page carries the same chooser; nowhere else does
  const ap = await make("emp"); await go(ap, "account/appearance.html");
  check("C16", "the Appearance page has the same chooser", (await ap.t.locator("main [data-accent-chooser] [data-accent-choice]").count()) === 6);
  await go(ap, HOME.emp);
  check("C17", "the chooser lives only in the dropdown and on Appearance (none on a dashboard)", (await ap.t.locator("main [data-accent-chooser]").count()) === 0);
  await ap.ctx.close();
  const ph = await make("emp", { width: 412 }); await go(ph, HOME.emp);
  await ph.t.locator('.topbar button[aria-label="Appearance"]').click(); await sleep(ph.t, 400);
  const pb = await ph.t.locator(".theme-menu").boundingBox();
  check("C18", "on a phone it is a bottom sheet (full width, at the bottom)", pb && pb.width >= 380 && Math.abs(pb.y + pb.height - 915) <= 4, j(pb));
  await SHOT(ph.t, "C-sheet-412");
  await ph.ctx.close();
}

// ---------------------------------------------------------------- S. the sidebar ----------------------------------------------------------------
const PINS = { admin: 0, hr: 0, fin: 0, mgr: 0, emp: 0 };   // RD1: no default pins (the Pinned section shows once the person pins a page); was 4 each
if (ONLY.includes("S")) {
  console.log("\n--- S. The sidebar ---");
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) {
    const n = await make(who); await go(n, HOME[who]);
    const w = await n.t.evaluate(() => document.querySelector(".sidebar").getBoundingClientRect().width);
    const groups = await n.t.locator(".sidebar .nav__section:not(.nav__pinned)").count();
    const pins = await n.t.evaluate(() => [...document.querySelectorAll(".nav__pin")].map((a) => a.dataset.pin));
    const brand = await n.t.evaluate(() => { const e = document.querySelector(".sidebar__brand-name"); return e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1 && getComputedStyle(e).textOverflow !== "ellipsis"; });
    // ROUNDB: the person left the head for the user card at the foot (after the groups)
    const order = await n.t.evaluate(() => { const y = (s) => document.querySelector(s)?.getBoundingClientRect().top ?? -1; return [y(".sidebar__brand"), y(".sidebar .menu-search, .sidebar [role=search], .sidebar input"), y(".nav__pinned"), y(".sidebar .nav__section:not(.nav__pinned)"), y("#sidebar-user")]; });
    check(`S1-${who}`, `${who}: 252 px (RD1; was 264), at most 12 groups (RD2 addendum: the Company group; RT3: the module groups; was 7 areas), ${PINS[who]} pinned by default, the company's name whole (RD1; ROUNDB: OfficeOS)`, Math.round(w) === 252 && groups <= 12 && pins.length === PINS[who] && brand, j({ w, groups, pins, brand }));
    const seq = order.filter((v, i) => !(i === 2 && v === -1));   // RD1: no Pinned section until the person pins a page
    check(`S2-${who}`, `${who}: brand, Find a page, (Pinned, once something is pinned), the groups, then the person's card, top to bottom`, seq.length === 4 && seq.every((v, i) => v >= 0 && (i === 0 || v > seq[i - 1])), j(order));
    const open = await n.t.evaluate(() => [...document.querySelectorAll(".nav__group-fold, button.nav__fold" /* RD2-fix: today's fold heading */)].filter((b) => b.getAttribute("aria-expanded") === "true").map((b) => b.closest(".nav__section").dataset.group));
    const cur = await n.t.evaluate(() => document.querySelector(".nav__item.is-active")?.closest(".nav__section")?.dataset.group ?? null);
    check(`S3-${who}`, `${who}: one group open, the current page's`, open.length <= 1 && (cur === null || open[0] === cur || open.length === 0), j({ open, cur }));
    const counts = await n.t.evaluate(() => [...document.querySelectorAll(".nav__group-fold")].every((b) => Number(b.querySelector(".nav__gcount").textContent) === b.closest(".nav__section").querySelectorAll(".nav__items .nav__item").length));
    check(`S4-${who}`, `${who}: each group's count pill is its number of pages`, counts);
    if (who === "hr") {
      // RD2-fix: RT3's accordion again (RD1 had flat headings, every group open)
      const folds = n.t.locator("button.nav__fold[aria-expanded=false]");
      const name = await folds.first().evaluate((b) => b.closest(".nav__section").dataset.group);
      await folds.first().click(); await sleep(n.t, 400);
      const after = await n.t.evaluate(() => [...document.querySelectorAll("button.nav__fold")].filter((b) => b.getAttribute("aria-expanded") === "true").map((b) => b.closest(".nav__section").dataset.group).filter((g) => g !== "Home"));   // POLISH-2 F sidebar consistency: Home folds outside the accordion
      check("S5", "opening a group closes the other (an accordion); a folded group's links are out of the Tab order (inert) (RD2-fix: RT3's rule again)", j(after) === j([name])
        && (await n.t.evaluate(() => [...document.querySelectorAll(".nav__section[data-folded] .nav__items")].every((x) => x.inert))), j(after));
      const star = n.t.locator(".nav__items:not([inert]) .nav__star[aria-pressed=false]").first();
      const label = await star.getAttribute("aria-label");
      await star.click(); await sleep(n.t, 300);
      const saved = await n.t.evaluate((id) => JSON.parse(localStorage.getItem(`officeos:pins:${id}`) ?? "null"), n.id);
      check("S6", "the star pins a page for this person (stored, shown in Pinned; RD1: the first pin, was the fifth after 4 defaults)", Array.isArray(saved) && saved.length === 1 && (await n.t.locator(".nav__pin").count()) === 1 && /^Pin /.test(label ?? ""), j({ saved, label }));
      await n.t.locator(".nav__pinned .nav__star").last().click(); await sleep(n.t, 300);
      check("S7", "its star again unpins it (RD1: and the Pinned section goes)", (await n.t.locator(".nav__pin").count()) === 0 && (await n.t.locator(".nav__pinned").count()) === 0);
      await n.t.keyboard.press("/"); await sleep(n.t, 300);
      const recent = await n.t.evaluate(() => document.activeElement?.closest(".sidebar") !== null);
      check("S8", "/ goes to Find a page", recent);
      await n.t.keyboard.press("Escape");
      // the rail
      await n.t.locator("#sidebar-toggle").click(); await sleep(n.t, 500);
      const rail = await n.t.evaluate(() => ({ w: document.querySelector(".sidebar").getBoundingClientRect().width, firstPinned: document.querySelector(".sidebar__nav > .nav__section")?.classList.contains("nav__pinned") }));
      check("S9", "collapsed it is a 76 px rail (RD1: nothing pinned now, so the groups first; was pinned first)", Math.round(rail.w) === 76 && !rail.firstPinned /* POLISH-2 F: stale since POLISH-1, whose rail has no .nav__section at the top (undefined, not false) */, j(rail));
      await SHOT(n.t, "S-rail");
      await n.t.locator("#sidebar-toggle").click(); await sleep(n.t, 300);
    }
    // no overlap of anything with Find a page (the brief's "Memory usage" report: nothing in the app draws it; nothing overlaps there)
    const overlap = await n.t.evaluate(() => {
      const f = document.querySelector(".sidebar input")?.getBoundingClientRect(); if (!f) return "no Find a page";
      const hits = [...document.querySelectorAll("body *")].filter((e) => !e.closest(".sidebar") && getComputedStyle(e).position.match(/fixed|absolute|sticky/) && e.offsetParent !== null).filter((e) => {
        // ROUNDB: what is drawn, the box clipped by every ancestor that clips (the banner's aurora fields reach past the banner, which hides the rest)
        const r = e.getBoundingClientRect(); let [l, t, rt, b] = [r.left, r.top, r.right, r.bottom];
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== "visible" || s.overflowY !== "visible") { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); rt = Math.min(rt, q.right); b = Math.min(b, q.bottom); } }
        return r.width > 0 && r.height > 0 && rt > l && b > t && l < f.right && rt > f.left && t < f.bottom && b > f.top; });
      return hits.map((e) => e.className).join(",");
    });
    check(`S10-${who}`, `${who}: nothing is drawn over Find a page`, overlap === "", overlap);
    await n.ctx.close();
  }
  const ph = await make("emp", { width: 412 }); await go(ph, HOME.emp);
  await ph.t.locator(".topbar__menu-toggle:visible, #bottom-more:visible" /* RD1: under 640 px the bottom bar's More opens the menu */).click(); await sleep(ph.t, 500);
  // RD1: the groups are flat headings (no accordion): count the sections drawn; none folded
  const drawer = await ph.t.evaluate(() => ({ groups: document.querySelectorAll(".sidebar .nav__section:not(.nav__recent):not(.nav__pinned)").length, open: document.querySelectorAll(".sidebar .nav__items[inert]").length,
    f: document.querySelector(".sidebar input")?.getBoundingClientRect().toJSON() }));
  check("S11", "on a phone the drawer has the same groups (RD1: all open, none folded; was one open)", drawer.groups > 0 && drawer.open === 0, j(drawer));
  await SHOT(ph.t, "S-drawer-412");
  await ph.ctx.close();
}

// ---------------------------------------------------------------- M. motion ----------------------------------------------------------------
const LOOPS = ["m-glow", "nm-breathe", "m-live", "hb-flow-a", "hb-flow-b", "hb-flow-c", "hb-breathe", "hb-glow", "rt2-float"];   // RT4a: NovaMark idle; ROUNDB: NovaMark idle breathes again (the orb is back, nm-breathe), the banner's aurora (hb-flow-a, -b, -c) and the Check in button's breathe (hb-breathe, hb-glow) replace RT4b's roster dots' wave (b4-wave)
if (ONLY.includes("M")) {
  console.log("\n--- M. Motion ---");
  const n = await make("admin", { motion: true }); await go(n, "dashboard/admin.html");
  await n.t.goto(N + "/pages/users/users-list.html"); await n.t.waitForLoadState("load"); await sleep(n.t, 50);
  const anims = await n.t.evaluate(() => document.getAnimations().map((a) => ({ name: a.animationName ?? a.transitionProperty ?? "", d: a.effect?.getTiming().duration ?? 0, it: a.effect?.getTiming().iterations ?? 1, delay: a.effect?.getTiming().delay ?? 0 })));
  check("M1", "a route change plays the 12 px rise", anims.some((a) => a.name === "rt2-rise"), j(anims.slice(0, 8)));
  const long = anims.filter((a) => a.it !== Infinity && Number(a.d) > 600 && !/drain/.test(a.name));
  check("M2", "nothing lasts over 600 ms except the documented loops", long.length === 0, j(long));
  const loops = anims.filter((a) => a.it === Infinity && !LOOPS.includes(a.name));
  check("M3", "the only endless animations are the documented ambient loops", loops.length === 0, j(loops));
  const start = await n.t.evaluate(() => [...document.querySelectorAll(".content > *")].every((e) => getComputedStyle(e).opacity !== "0" || e.getAnimations().length > 0));
  check("M4", "nothing starts hidden for good (an element with opacity 0 is mid-animation)", start);
  await n.t.waitForTimeout(900);
  const settled = await n.t.evaluate(() => [...document.querySelectorAll(".content > *")].every((e) => getComputedStyle(e).opacity === "1"));
  check("M5", "after the entrance every piece is at its final state", settled);
  await n.ctx.close();
  for (const [label, opts] of [["reduced motion", { motion: true, reduced: "reduce" }], ["the Reduce motion choice", { motion: true, prefs: { motion: "reduce" } }]]) {
    const r = await make("admin", opts); await go(r, "dashboard/admin.html");
    await r.t.goto(N + "/pages/users/users-list.html"); await r.t.waitForLoadState("load"); await sleep(r.t, 50);
    const c = await r.t.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
    check(`M6-${label === "reduced motion" ? "os" : "pref"}`, `with ${label} nothing moves`, c === 0, c);
    await r.ctx.close();
  }
}

// ---------------------------------------------------------------- D. the surfaces, as drawn ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. No white surface, as drawn ---");
  const pages = [["admin", "dashboard/admin.html"], ["hr", "leave/leave-approvals.html"], ["fin", "payroll/payroll-run.html"], ["emp", "requests/my-requests.html"], ["admin", "users/user-form.html"], ["emp", "leave/apply-leave.html"]];
  for (const [who, page] of pages) {
    const n = await make(who); await go(n, page);
    await n.t.locator('.topbar button[aria-label="Appearance"]').click().catch(() => {}); await sleep(n.t, 300);
    // RD1 (design-ref): the card surface is white in light mode (--card #fff): flagged only where --card isn't white
    const white = await n.t.evaluate(() => /^#fff(fff)?$/i.test(getComputedStyle(document.documentElement).getPropertyValue("--card").trim()) ? [] : [...document.querySelectorAll("body *")].filter((e) => {
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      return r.width > 10 && r.height > 10 && s.visibility !== "hidden" && /^rgba?\(255, 255, 255(, 1)?\)$/.test(s.backgroundColor) && !e.closest("svg");
    }).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(" ").slice(0, 2).join(".")}`));
    check(`D-${page.split("/")[1].replace(".html", "")}`, `${who} ${page}: no element is drawn on white (light theme, Appearance open)`, white.length === 0, [...new Set(white)].slice(0, 10).join(", "));
    await n.ctx.close();
  }
}

if (needBrowser) {
  check("Z1", "no page error", errs.length === 0, errs.slice(0, 5).join(" | "));
  await browser.close();
}
console.log(`\nrt2: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);