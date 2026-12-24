// CH2's harness (bundled Chromium, headless): the shared chart layer, read by meaning (words, classes, computed styles, stored records,
// file bytes), never by pixels. usage: node ch2.mjs <app dist> <repo root> <shots dir>   [ONLY=ALFTDECKHPSE]
//   A  the audit's fix: the asset's book value is a line (no area fill); the other charts keep their types
//   L  one layer, hand-built SVG: no Recharts anywhere; a light grid, a baseline, round ticks, rounded data ends, a pattern per series;
//      series colours 3:1 and labels 4.5:1 on the card, light and dark, for the default accent and two chosen ones
//   F  formats: Indian money (₹9,65,500 in words and tables; ₹2.5 L / ₹3.4 Cr on a money axis), percent to one decimal, short dates
//   T  tooltips: hover, keyboard focus and arrows, a tap at 412; the tooltip says what the table says, and never a row a date range hides
//   D  draw-in: once per chart per session, when it comes into view; transform / rt2-draw only; paused while the tab is hidden; none
//      under reduced motion; no layout jump
//   E  empty: "No data for this period", an icon and the next step; the loading skeleton while the drawing loads
//   C  the chart card: title, subtitle, period chip, Export (the chart's own figures; one export-created audit row)
//   K  KPI tiles: a sparkline and a delta chip (Admin's Present today, Finance's Payroll)
//   H  the heat grid, month by day: My attendance (own days, six kinds with marks), HR (people on leave per day); keyboard; phone
//   P  phone: one column, no sideways scroll, labels 11 px and up
//   S  the changed chart pages at 1280 and 412, light and dark: "N of M"
//   E2 no page or console error
// The two mutant probes' anchors: F1 (the money axis shows raw numbers) and T5 (a tooltip leaks a hidden row's value).
// Today is Monday 28 September 2026, 10:00 IST, the seed's data.
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ALFTDECKHPS";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w <= 560 ? { viewport: { width: w, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"] };
const PAGES = { admin: "/pages/dashboard/admin.html", fin: "/pages/dashboard/finance.html", hr: "/pages/dashboard/hr.html", att: "/pages/attendance/my-attendance.html", gallery: "/gallery", items: "/pages/inventory/items.html" };

async function open(who, url, { width = 1280, theme = "light", motion = false, reduced = false, accent = null, route = null } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true, ...(reduced ? { reducedMotion: "reduce" } : {}) });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date("2026-09-28T10:00:00+05:30"));
  if (route) await route(ctx);
  await ctx.addInitScript(([th, u, ac]) => {
    if (sessionStorage.getItem("ch2-set")) return;
    sessionStorage.setItem("ch2-set", "1"); localStorage.clear();
    localStorage.setItem("officeos:theme", JSON.stringify(th));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: u[0], employeeId: u[1], signedInAt: 1790000000000 }));
    if (ac) localStorage.setItem(`officeos:prefs:${u[1]}`, JSON.stringify({ theme: th, accent: "custom", accentHex: ac }));
  }, [theme, WHO[who], accent]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${url} ${width} ${theme}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/favicon/.test(m.text())) errs.push(`${url} ${width} ${theme}: console ${m.text()}`); });
  await t.goto(N + url); await t.waitForLoadState("load");
  await t.evaluate(() => document.fonts.ready);
  await t.waitForFunction(() => !document.querySelector(".ds-chart__loading"), null, { timeout: 15000 }).catch(() => {});
  await t.waitForTimeout(400);
  return { ctx, t };
}
const rows = (t, id) => t.evaluate((id) => [...document.querySelectorAll(`#${id} .ds-chart__table tbody tr`)].map((r) => [...r.cells].map((c) => c.textContent)), id);
const tipText = (t, id) => t.evaluate((id) => { const x = document.querySelector(`#${id} .ds-plot__tip`); return x ? [x.querySelector(".ds-plot__tip-title")?.textContent, [...x.querySelectorAll(".ds-plot__tip-value")].map((v) => v.textContent)] : null; }, id);
// colours: rgb(), rgba() and color(srgb r g b) (what color-mix computes to)
const LUM = `(() => {
  const parse = (s) => { let m = /rgba?\\(([^)]+)\\)/.exec(s); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return p.slice(0, 3); }
    m = /color\\(srgb ([^)]+)\\)/.exec(s); if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return p.slice(0, 3).map((v) => v * 255); } return null; };
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const colourOf = (v, prop = "color") => { const s = document.createElement("span"); s.style[prop] = v; document.body.append(s); const c = getComputedStyle(s)[prop]; s.remove(); return parse(c); };
  return { parse, ratio, colourOf };
})()`;

// ---------- A, L, F: the layer ----------
if (/[ALF]/.test(ONLY)) {
  const { ctx, t } = await open("fin", PAGES.fin);
  const s = await t.evaluate(() => {
    const f = document.getElementById("fin-monthly-chart");
    const any = [...document.querySelectorAll("[class]")].some((e) => String(e.getAttribute("class")).includes("recharts"));
    const bars = [...f.querySelectorAll(".ds-plot__bar")];
    return { any, svg: Boolean(f.querySelector("svg.ds-plot__svg")), grid: f.querySelectorAll(".ds-plot__gridline").length, axis: f.querySelectorAll(".ds-plot__axis").length,
      bars: bars.length, rounded: bars.every((b) => /Q/.test(b.getAttribute("d"))), fill: bars[0]?.getAttribute("fill"), pattern: Boolean(f.querySelector("pattern")),
      ticks: [...f.querySelectorAll(".ds-plot__tick--value")].map((x) => x.textContent), cats: [...f.querySelectorAll(".ds-plot__tick--cat")].map((x) => x.textContent),
      direct: f.querySelector(".ds-plot__direct")?.textContent, readout: f.querySelector(".ds-chart__readout")?.textContent,
      table: [...f.querySelectorAll(".ds-chart__table tbody tr")].map((r) => [...r.cells].map((c) => c.textContent)),
      dept: [...document.querySelectorAll("#fin-dept-bars .ds-plot__direct")].map((x) => x.textContent), deptTicks: [...document.querySelectorAll("#fin-dept-bars .ds-plot__tick--value")].map((x) => x.textContent) };
  });
  check("L1", "one layer: hand-built SVG, no Recharts class anywhere; a grid, a baseline, a pattern per series", !s.any && s.svg && s.grid >= 3 && s.axis === 1 && s.pattern && /^url\(#/.test(s.fill ?? ""), j(s));
  check("L2", "columns have rounded data ends (square at the baseline), one per month", s.bars === 6 && s.rounded, j([s.bars, s.rounded]));
  const MONEY_AXIS = /^₹0$|^₹\d+(\.\d{1,2})? (L|Cr)$/;
  check("F1", "the money axis is compact Indian: ₹0, ₹2.5 L … (one style), never raw numbers", s.ticks.length >= 3 && s.ticks.every((x) => MONEY_AXIS.test(x)) && s.ticks.some((x) => / L$/.test(x)) && s.deptTicks.every((x) => MONEY_AXIS.test(x)), j([s.ticks, s.deptTicks]));
  check("F2", "money in words and tables has full Indian grouping (₹9,65,500); the direct label is compact (₹9.7 L); months are short", s.table.length === 6 && s.table.every(([, v]) => /^₹\d{1,2}(,\d{2})*,\d{3}$|^₹\d{1,3}$/.test(v))
    && /₹\d+(,\d{2})*,\d{3}$/.test(s.readout) && /^₹\d+(\.\d)? L$/.test(s.direct ?? "") && s.cats.every((c) => /^[A-Z][a-z]{2} 2026$/.test(c)) && s.dept.every((x) => /^₹(\d{1,2},)*(\d{2},)?\d{1,3}$|^₹0$/.test(x)), j([s.table, s.readout, s.direct, s.cats, s.dept]));
  await ctx.close();
  // percent and dates on the gallery's samples
  const g = await open("admin", PAGES.gallery);
  const p = await g.t.evaluate(() => ({ legend: [...document.querySelectorAll("#g-donut-chart .ds-chart__legend-num")].map((x) => x.textContent), share: [...document.querySelectorAll("#g-donut-chart .ds-chart__table tbody tr")].map((r) => r.cells[2].textContent),
    labels: [...document.querySelectorAll("#g-donut-chart .ds-plot__share")].map((x) => x.textContent), days: [...document.querySelectorAll("#g-grouped-chart .ds-plot__tick--cat")].map((x) => x.textContent) }));
  check("F3", "percent to one decimal (legend, table, the ring's labels); short dates (22 Sep)", p.legend.length === 6 && [...p.legend, ...p.share, ...p.labels].every((x) => /^\d+\.\d%$/.test(x)) && p.days.every((d) => /^\d{1,2} Sep$/.test(d)), j(p));
  // L3: colours, light and dark, three accents
  for (const theme of ["light", "dark"]) for (const accent of [null, "#7c3aed", "#c2410c"]) {
    const c = await open("admin", PAGES.gallery, { theme, accent });
    const r = await c.t.evaluate((L) => {
      const { parse, ratio, colourOf } = eval(L);
      const card = parse(getComputedStyle(document.querySelector("#g-grouped")).backgroundColor);
      const series = [1, 2, 3, 4, 5, 6].map((k) => Math.round(ratio(colourOf(`var(--ds-chart-${k})`), card) * 100) / 100);
      const text = [".ds-plot__tick", ".ds-plot__direct", ".ds-chart__readout", ".ds-chart__legend li"].map((sel) => { const e = document.querySelector(`#g-donut-chart ${sel}, #g-grouped-chart ${sel}`); const st = getComputedStyle(e); return Math.round(ratio(parse(sel.startsWith(".ds-plot") ? st.fill : st.color), card) * 100) / 100; });
      return { series, text, card };
    }, LUM);
    check(`L3.${theme}.${accent ?? "default"}`, "series colours 3:1 or more on the card, labels 4.5:1 or more", r.series.every((x) => x >= 3) && r.text.every((x) => x >= 4.5), j(r));
    await c.ctx.close();
  }
  // A: the book value is a line
  const a = await open("fin", PAGES.items);
  const tags = await a.t.evaluate(() => [...document.querySelectorAll("a[href*='tag=']")].map((x) => new URL(x.href).searchParams.get("tag")).filter(Boolean).slice(0, 6));
  let line = null;
  for (const tag of tags) {
    await a.t.goto(`${N}${PAGES.items}?tag=${tag}`); await a.t.waitForTimeout(900);
    line = await a.t.evaluate(() => { const f = document.getElementById("book-value-chart"); return f ? { cls: f.className, areas: f.querySelectorAll(".ds-plot__area").length, lines: f.querySelectorAll(".ds-plot__line").length, label: f.querySelector(".ds-chart__plot")?.getAttribute("aria-label") } : null; });
    if (line) break;
  }
  check("A1", "the audit's fix: an asset's book value over time is a line, without an area fill", line && /ds-chart--line/.test(line.cls) && line.areas === 0 && line.lines >= 1 && /line chart/.test(line.label), j([tags, line]));
  await g.ctx.close(); await a.ctx.close();
}

// ---------- T: tooltips ----------
if (ONLY.includes("T")) {
  const { ctx, t } = await open("fin", PAGES.fin);
  await t.locator("#fin-monthly-chart").scrollIntoViewIfNeeded();
  const col = t.locator("#fin-monthly-chart .ds-plot__hit").nth(3);
  await col.hover(); await t.waitForTimeout(150);
  const table = await rows(t, "fin-monthly-chart");
  const h = await tipText(t, "fin-monthly-chart");
  check("T1", "hover: the tooltip names the month and its value, as the table does", h && h[0] === table[3][0] && h[1][0] === table[3][1], j([h, table[3]]));
  await t.mouse.move(5, 5); await t.waitForTimeout(150);
  check("T2", "the tooltip goes when the pointer leaves", (await tipText(t, "fin-monthly-chart")) === null);
  await t.focus("#fin-monthly-chart .ds-chart__plot"); await t.waitForTimeout(100);
  const k0 = await tipText(t, "fin-monthly-chart");
  await t.keyboard.press("ArrowLeft"); await t.waitForTimeout(100);
  const k1 = await tipText(t, "fin-monthly-chart");
  await t.keyboard.press("Tab"); await t.waitForTimeout(100);
  const k2 = await tipText(t, "fin-monthly-chart");
  check("T3", "keyboard: focus shows the tooltip (the point last picked), the arrows move it, leaving hides it", k0?.[0] === table[3][0] && k1?.[0] === table[2][0] && k1?.[1][0] === table[2][1] && k2 === null, j([k0, k1, k2]));
  // T4: every chart on the page: each point's tooltip is one of the table's rows
  const all = await t.evaluate(() => [...document.querySelectorAll(".ds-chart:not(.ds-chart--empty)")].map((f) => f.id).filter(Boolean));
  const bad = [];
  for (const id of all) {
    const tb = await rows(t, id);
    const n = await t.locator(`#${id} .ds-plot__hit`).count();
    for (let i = 0; i < n; i++) {
      await t.locator(`#${id} .ds-plot__hit`).nth(i).hover({ force: true }); await t.waitForTimeout(40);
      const x = await tipText(t, id);
      const row = tb.find((r) => r[0] === x?.[0]);
      if (!x || !row || !x[1].every((v, k) => row.slice(1).includes(v) || (row.length === 2 && k === 0 && v === row[1]))) bad.push([id, i, x, row]);
    }
  }
  check("T4", "every point's tooltip on the Finance dashboard is a row of its chart's table", all.length === 2 && !bad.length, j([all, bad.slice(0, 3)]));
  await ctx.close();
  // T5: a date range hides rows: the tooltip shows only the rows left
  const g = await open("admin", PAGES.gallery);
  await g.t.selectOption("#g-many-chart select", "7d"); await g.t.waitForTimeout(200);
  const tb7 = await rows(g.t, "g-many-chart");
  await g.t.focus("#g-many-chart .ds-chart__plot");
  await g.t.keyboard.press("Home"); await g.t.waitForTimeout(80); const first = await tipText(g.t, "g-many-chart");
  await g.t.keyboard.press("End"); await g.t.waitForTimeout(80); const last = await tipText(g.t, "g-many-chart");
  const hits = await g.t.locator("#g-many-chart .ds-plot__hit").count();
  const seen = [];
  for (let i = 0; i < Math.min(hits, 12); i++) { try { await g.t.locator("#g-many-chart .ds-plot__hit").nth(i).hover({ force: true, timeout: 3000 }); } catch { seen.push("no hover"); continue; } await g.t.waitForTimeout(30); seen.push((await tipText(g.t, "g-many-chart"))?.[0]); }
  const labels = tb7.map((r) => r[0]);
  check("T5", "a date range's hidden rows never reach the tooltip (Last 7 days: 22 to 28 Sep only)", tb7.length === 7 && first?.[0] === "22 Sep" && first?.[1][0] === `${tb7[0][1]} sign-ins` && last?.[0] === "28 Sep" && last?.[1][0] === `${tb7[6][1]} sign-ins`
    && hits === 7 && seen.every((s) => labels.includes(s)), j([labels, first, last, hits, seen]));
  await g.ctx.close();
  // T6: a tap at 412
  const p = await open("fin", PAGES.fin, { width: 412 });
  await p.t.locator("#fin-dept-bars").scrollIntoViewIfNeeded();
  await p.t.locator("#fin-dept-bars .ds-plot__hit").nth(0).tap(); await p.t.waitForTimeout(150);
  const tp = await tipText(p.t, "fin-dept-bars");
  const td = await rows(p.t, "fin-dept-bars");
  check("T6", "412: a tap shows the tooltip for that bar", tp?.[0] === td[0][0] && tp?.[1][0] === td[0][1], j([tp, td[0]]));
  await p.ctx.close();
}

// ---------- D: draw-in ----------
if (ONLY.includes("D")) {
  const { ctx, t } = await open("admin", PAGES.gallery, { motion: true });
  const below = await t.evaluate(() => document.querySelector("#g-grouped-chart .ds-plot")?.classList.contains("is-drawing"));
  await t.evaluate(() => document.getElementById("g-area").scrollIntoView({ block: "start", behavior: "instant" })); await t.waitForTimeout(200);
  const lines = await t.evaluate(() => ({ rv: document.querySelector("#g-area-chart .ds-plot__reveal")?.getAnimations().map((x) => x.animationName) ?? [],
    sweep: document.querySelector("#g-donut-chart .ds-plot__reveal--ring")?.getAnimations().map((x) => x.animationName) ?? [] }));
  await t.evaluate(() => document.getElementById("g-grouped").scrollIntoView({ block: "start", behavior: "instant" })); await t.waitForTimeout(200);
  const d0 = await t.evaluate(() => {
    const f = document.querySelector("#g-grouped-chart .ds-plot"), c = f?.querySelector(".ds-plot__col");
    const a = c ? c.getAnimations().map((x) => [x.animationName, x.effect.getTiming().duration, x.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((p) => !["offset", "easing", "composite", "computedOffset"].includes(p)))]) : [];
    return { drawing: f?.classList.contains("is-drawing"), a, h: document.getElementById("g-grouped").getBoundingClientRect().height, stagger: [...document.querySelectorAll("#g-grouped-chart .ds-plot__col")].map((x) => x.style.animationDelay) };
  });
  Object.assign(d0, lines);
  await t.evaluate(() => document.documentElement.setAttribute("data-tab-hidden", ""));
  const paused = await t.evaluate(() => getComputedStyle(document.querySelector("#g-grouped-chart .ds-plot__col")).animationPlayState);
  await t.evaluate(() => document.documentElement.removeAttribute("data-tab-hidden"));
  await t.waitForTimeout(1700);
  const d1 = await t.evaluate(() => ({ drawing: document.querySelector("#g-grouped-chart .ds-plot")?.classList.contains("is-drawing"), h: document.getElementById("g-grouped").getBoundingClientRect().height }));
  check("D1", "the first view draws in: columns grow (transform only, 560 ms), staggered; lines and the ring draw (rt2-draw)", below === false && d0.drawing && d0.a.length && d0.a.every(([n, dur, props]) => n === "m-grow-y" && dur === 560 && props.every((p) => p === "transform"))
    && d0.stagger.at(-1) === "160ms" && d0.stagger[0] === "0ms" && d0.rv.includes("rt2-draw") && d0.sweep.includes("rt2-draw"), j(d0));
  check("D2", "paused while the tab is hidden; the draw class goes once it is over; no layout jump", paused === "paused" && d1.drawing === false && Math.abs(d1.h - d0.h) < 0.5, j([paused, d1, d0.h]));
  // once per session: back to the gallery in the same tab (the app's own navigation) does not replay
  await t.evaluate(() => { history.pushState({}, "", "/pages/dashboard/admin.html"); dispatchEvent(new PopStateEvent("popstate")); });
  await t.waitForTimeout(600);
  await t.evaluate(() => { history.pushState({}, "", "/gallery"); dispatchEvent(new PopStateEvent("popstate")); });
  await t.waitForTimeout(500);
  await t.evaluate(() => document.getElementById("g-area").scrollIntoView({ block: "start", behavior: "instant" })); await t.waitForTimeout(90);
  const again = await t.evaluate(() => document.querySelector("#g-grouped-chart .ds-plot")?.classList.contains("is-drawing"));
  // a chart below the fold draws when it scrolls into view
  const below0 = await t.evaluate(() => document.querySelector("#g-long-cols-chart .ds-plot")?.classList.contains("is-drawing"));
  check("D3", "once per chart per session: coming back does not draw again", again === false, j(again));
  await ctx.close();
  const f = await open("fin", PAGES.fin, { motion: true });
  const fb = await f.t.evaluate(() => document.querySelector("#fin-dept-bars .ds-plot")?.classList.contains("is-drawing"));
  await f.t.locator("#fin-dept-bars").scrollIntoViewIfNeeded(); await f.t.waitForTimeout(120);
  const fa = await f.t.evaluate(() => document.querySelector("#fin-dept-bars .ds-plot")?.classList.contains("is-drawing"));
  check("D4", "a chart below the fold draws only when it comes into view (bars grow from the left)", fb === false && fa === true, j([below0, fb, fa]));
  await f.ctx.close();
  const r = await open("admin", PAGES.gallery, { motion: true, reduced: true });
  const rd = await r.t.evaluate(() => ({ drawing: document.querySelectorAll(".ds-plot.is-drawing").length, anims: document.querySelector("#g-grouped-chart .ds-plot__col")?.getAnimations().length, total: document.querySelector("#g-donut-chart .ds-chart__center strong")?.textContent }));
  check("D5", "reduced motion: nothing draws in, the donut's total is there at once", rd.drawing === 0 && rd.anims === 0 && rd.total === "124", j(rd));
  await r.ctx.close();
}

// ---------- E: empty state and skeleton ----------
if (ONLY.includes("E")) {
  const route = (ctx) => ctx.route(/\/assets\/plots-[^/]+\.js$/, async (rt) => { await new Promise((z) => setTimeout(z, 1500)); await rt.continue(); });
  const ctx = await browser.newContext({ ...size(1280), timezoneId: "Asia/Kolkata" });
  await useLocalFonts(ctx);
  await ctx.clock.setFixedTime(new Date("2026-09-28T10:00:00+05:30"));
  await route(ctx);
  await ctx.addInitScript((u) => { if (sessionStorage.getItem("s")) return; sessionStorage.setItem("s", "1"); localStorage.clear(); localStorage.setItem("officeos:session", JSON.stringify({ userLabel: u[0], employeeId: u[1], signedInAt: 1790000000000 })); }, WHO.admin);
  const t = await ctx.newPage();
  await t.goto(N + PAGES.gallery); await t.waitForSelector(".ds-chart__loading", { timeout: 8000 }).catch(() => {});
  const sk = await t.evaluate(() => { const l = document.querySelector(".ds-chart__loading"); return l ? [l.querySelectorAll(".ds-chart__skel i").length, l.getAttribute("role"), l.textContent] : null; });
  check("E1", "while the drawing loads: a skeleton of bars, a status for screen readers", sk && sk[0] === 5 && sk[1] === "status" && /Loading the chart/.test(sk[2]), j(sk));
  await t.waitForFunction(() => !document.querySelector(".ds-chart__loading"), null, { timeout: 15000 }).catch(() => {});
  const e = await t.evaluate(() => { const f = document.getElementById("g-empty-chart"); return [f.querySelector(".ds-chart__empty strong")?.textContent, f.querySelector(".ds-chart__next")?.textContent, Boolean(f.querySelector(".ds-chart__empty-icon svg")), f.querySelector(".ds-chart__empty")?.getAttribute("role")]; });
  check("E2", "empty: \"No data for this period\", an icon and the next step", e[0] === "No data for this period" && e[1]?.length > 10 && e[2] && e[3] === "status", j(e));
  await ctx.close();
}

// ---------- C: the chart card ----------
if (ONLY.includes("C")) {
  const { ctx, t } = await open("fin", PAGES.fin);
  const c = await t.evaluate(() => { const s = document.getElementById("fin-monthly"); return { title: s?.querySelector(".card__title")?.textContent, meta: document.getElementById("fin-monthly-meta")?.textContent, cls: s?.className, exp: Boolean(s?.querySelector(".tx-btn--export")), perm: s?.dataset.permission }; });
  check("C1", "the chart card: title, subtitle (its old id), Export; the old card's classes and permission kept", c.title === "Monthly payroll cost" && /^Gross pay, /.test(c.meta) && /\bcard\b/.test(c.cls) && /ds-chart-card/.test(c.cls) && c.exp && c.perm === "payroll:view", j(c));
  await t.click("#fin-monthly .tx-btn--export");
  const [dl] = await Promise.all([t.waitForEvent("download"), t.click('#fin-monthly .tx-menu__item[data-format="csv"]')]);
  const csv = fs.readFileSync(await dl.path(), "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const table = await rows(t, "fin-monthly-chart");
  const audit = await t.evaluate(() => Object.keys(localStorage).filter((k) => /audit/.test(k)).map((k) => localStorage.getItem(k)).join("\n").match(/[^{}]*export-created[^{}]*/g) ?? []);
  check("C2", "Export writes the chart's own figures (a CSV row per month) and one export-created audit row (no figures)", csv[0] === "Month,Gross pay" && csv.length === table.length + 1 && csv[1].startsWith(table[0][0])
    && /^monthly-payroll-cost-2026-09-28\.csv$/.test(dl.suggestedFilename()) && audit.length === 1 && /monthly-payroll-cost: csv, 6 rows/.test(audit[0]) && !/9,65,500|965500/.test(audit[0]), j([csv.slice(0, 3), dl.suggestedFilename(), audit]));
  await ctx.close();
  const a = await open("emp", PAGES.att);
  const chip = await a.t.evaluate(() => document.querySelector("#attendance-heat-card .ds-chart-card__period")?.textContent);
  check("C3", "a period chip on the card (My attendance: 6 months)", chip === "6 months", chip);
  await a.ctx.close();
}

// ---------- K: KPI tiles ----------
if (ONLY.includes("K")) {
  const a = await open("admin", PAGES.admin);
  const k = await a.t.evaluate(() => { const s = document.querySelector('[data-stat="present"]'); return { spark: s?.querySelector(".stat__spark path.stat__spark-line")?.getAttribute("d")?.split("L").length, label: s?.querySelector(".stat__spark")?.getAttribute("aria-label"), chip: s?.querySelector(".stat__chip")?.textContent, dir: s?.querySelector(".stat__chip")?.dataset.delta }; });
  check("K1", "Admin's Present today: a sparkline of the working days' rates (named in words) and a delta chip", k.spark >= 5 && /^Attendance rate, /.test(k.label) && /(pts on the day before|Same as the day before)$/.test(k.chip) && ["up", "down", "flat"].includes(k.dir), j(k));
  await a.ctx.close();
  const f = await open("fin", PAGES.fin);
  const p = await f.t.evaluate(() => { const s = document.querySelector('[data-stat="payroll"]'); return { spark: Boolean(s?.querySelector(".stat__spark")), chip: s?.querySelector(".stat__chip")?.textContent, label: s?.querySelector(".stat__spark")?.getAttribute("aria-label") }; });
  check("K2", "Finance's Payroll: a sparkline of gross pay per month and its change on the month before", p.spark && /(\d+\.\d% on [A-Z][a-z]{2}|Same as [A-Z][a-z]{2})$/.test(p.chip ?? "") && /^Gross pay per month, /.test(p.label), j(p));
  await f.ctx.close();
}

// ---------- H: the heat grid ----------
if (ONLY.includes("H")) {
  for (const width of [1280, 412]) {
    const { ctx, t } = await open("emp", PAGES.att, { width });
    const h = await t.evaluate(() => {
      const g = document.getElementById("attendance-heat");
      const rowsEl = [...g.querySelectorAll(".ds-heat__row:not(.ds-heat__row--head)")];
      const sep = rowsEl.at(-1);
      const kinds = [...new Set([...g.querySelectorAll(".ds-heat__grid .ds-heat__cell")].map((c) => c.dataset.kind))];
      const kindLook = Object.fromEntries([...g.querySelectorAll(".ds-heat__legend .ds-heat__cell")].map((c) => [c.dataset.kind, getComputedStyle(c).backgroundImage !== "none" ? "mark" : getComputedStyle(c).backgroundColor]));
      const card = g.closest(".card").getBoundingClientRect();
      return { months: rowsEl.map((r) => r.querySelector(".ds-heat__month").textContent), sep: sep.querySelectorAll(".ds-heat__cell").length, kinds, kindLook,
        legend: [...g.querySelectorAll(".ds-heat__legend li")].map((l) => l.textContent), fits: g.getBoundingClientRect().right <= card.right + 1, scroll: document.documentElement.scrollWidth <= innerWidth,
        small: Math.min(...[...g.querySelectorAll(".ds-heat__month, .ds-heat__day, .ds-heat__legend li")].filter((e) => e.textContent.trim()).map((e) => parseFloat(getComputedStyle(e).fontSize))),
        read: g.querySelector(".ds-heat__read").textContent, labels: [...sep.querySelectorAll(".ds-heat__cell")].every((c) => (c.getAttribute("aria-label") ?? "").includes(": ")) };
    });
    check(`H1.${width}`, "My attendance: six months by day (Apr to Sep), Sep's 28 days so far, each named; six kinds in the legend, late/half/leave/absent marked, not colour alone; fits, 11 px and up",
      h.months.length === 6 && h.months[0].startsWith("Apr") && h.months[5] === "Sep" && h.sep === 28 && h.labels && h.legend.length === 6 && ["late", "half", "leave", "absent"].every((k) => h.kindLook[k] === "mark")
      && h.fits && h.scroll && h.small >= 11 && /^Latest: 28 Sep 2026: /.test(h.read), j(h));
    if (width === 1280) {
      await t.focus("#attendance-heat .ds-heat__grid"); await t.keyboard.press("ArrowLeft"); await t.waitForTimeout(80);
      const r1 = await t.evaluate(() => [document.querySelector("#attendance-heat .ds-heat__read").textContent, document.querySelector("#attendance-heat .ds-heat__tip")?.textContent]);
      await t.keyboard.press("ArrowUp"); await t.waitForTimeout(80);
      const r2 = await t.evaluate(() => document.querySelector("#attendance-heat .ds-heat__read").textContent);
      check("H2", "keyboard: one Tab stop, the arrows move a day (27 Sep) and a month (27 Aug), with the tooltip", /^27 Sep 2026: /.test(r1[0]) && r1[1] === r1[0] && /^27 Aug 2026: /.test(r2), j([r1, r2]));
    }
    await ctx.close();
  }
  const { ctx, t } = await open("hr", PAGES.hr);
  const want = await t.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("officeos:leave-requests") ?? "null");
    const list = (raw?.records ?? raw ?? []).filter((r) => r.status === "approved");
    const out = {};
    for (const c of document.querySelectorAll("#leave-heat .ds-heat__grid .ds-heat__cell")) { const d = c.dataset.date; out[d] = list.filter((r) => r.from <= d && d <= r.to).length; }
    const shown = Object.fromEntries([...document.querySelectorAll("#leave-heat .ds-heat__grid .ds-heat__cell")].map((c) => [c.dataset.date, Number((/: (\d+)/.exec(c.getAttribute("aria-label")) ?? [0, 0])[1])]));
    const zero = [...document.querySelectorAll("#leave-heat .ds-heat__grid .ds-heat__cell")].filter((c) => c.dataset.level === "0").length;
    return { out, shown, zero, names: /Arjun|Ananya|Priya/.test(document.getElementById("leave-heat").textContent) };
  });
  const mism = Object.keys(want.out).filter((d) => want.out[d] !== want.shown[d]);
  check("H3", "HR: people on approved leave each day, the store's counts, no names", Object.keys(want.out).length > 150 && !mism.length && want.zero > 0 && !want.names, j([mism.slice(0, 5), Object.keys(want.out).length]));
  await ctx.close();
}

// ---------- P: phone ----------
if (ONLY.includes("P")) {
  const bad = [];
  for (const [who, url] of [["admin", PAGES.admin], ["fin", PAGES.fin], ["hr", PAGES.hr], ["emp", PAGES.att], ["admin", PAGES.gallery]]) {
    const { ctx, t } = await open(who, url, { width: 412 });
    const p = await t.evaluate(() => ({ scroll: document.documentElement.scrollWidth <= innerWidth, small: Math.min(99, ...[...document.querySelectorAll(".ds-plot__tick, .ds-plot__direct")].map((e) => parseFloat(getComputedStyle(e).fontSize))),
      cols: [...document.querySelectorAll(".ds-chart-card")].every((c) => c.getBoundingClientRect().width > innerWidth - 80) }));
    if (!(p.scroll && p.small >= 11 && p.cols)) bad.push([url, p]);
    await ctx.close();
  }
  check("P1", "412: chart cards one column, no sideways scroll, chart labels 11 px and up", !bad.length, j(bad));
}

// ---------- S: screens ----------
if (ONLY.includes("S")) {
  let made = 0, want = 0;
  const shots = [["admin", "admin", PAGES.admin], ["fin", "finance", PAGES.fin], ["hr", "hr", PAGES.hr], ["emp", "my-attendance", PAGES.att], ["admin", "gallery", PAGES.gallery]];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) for (const [who, name, url] of shots) {
    want++;
    const { ctx, t } = await open(who, url, { width, theme });
    await t.evaluate(() => document.querySelector(".topbar")?.style.setProperty("position", "static"));
    const f = path.join(SHOTS, `ch2-${name}-${width}-${theme}.png`);
    try { await t.screenshot({ path: f, fullPage: true }); if (fs.statSync(f).size > 20000) made++; } catch {}
    await ctx.close();
  }
  // the asset's line chart
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    want++;
    const { ctx, t } = await open("fin", PAGES.items, { width, theme });
    const tag = await t.evaluate(() => [...document.querySelectorAll("a[href*='tag=']")].map((x) => new URL(x.href).searchParams.get("tag"))[0]);
    await t.goto(`${N}${PAGES.items}?tag=${tag}`); await t.waitForTimeout(900);
    const el = await t.$("#dep-chart");
    const f = path.join(SHOTS, `ch2-asset-${width}-${theme}.png`);
    try { if (el) { await el.screenshot({ path: f }); made++; } } catch {}
    await ctx.close();
  }
  check("S", `the changed chart pages at 1280 and 412, light and dark: ${made} of ${want}`, made === want, `${made} of ${want}`);
}

check("E2", "no page or console errors", !errs.length, j(errs.slice(0, 6)));
await browser.close();
console.log(`\nch2: passed ${passed}, failed ${failed}; ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);