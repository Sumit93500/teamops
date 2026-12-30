// RT4b's harness (bundled Chromium, headless): exports, filters, reports for every module, the payslip and settlement PDFs, Nova on a phone,
// NovaMark (ROUNDB: the orb and the N again) and the check-in banner (ROUNDB: v2), read by meaning (words, attributes, stored records, file bytes, computed styles), never by pixels.
// usage: node rt4b.mjs <app dist> <repo root> <shots dir>   [ONLY=TXRPFNDBSE]
//   T  every table: the shared Table has Filters and Export (or a stated exempt reason, or the page's own permission keeps Export away);
//      every hand-drawn table states both reasons; swept over every page as Admin, HR and an employee; the exempt ones listed
//   X  exports: .xlsx numbers as numbers, dates as dates, money in the Indian format, the header frozen; CSV with a BOM, only the columns
//      shown and only the rows the filters leave; PDF title, filters, date, exported-by, "Page x of y", the © footer, the rupee sign;
//      columns a viewer doesn't see never reach their file; one audit row export-created (table, format, count; no data)
//   R  every permission module has a report; the Reports page module by module (sidebar order, colours, search, filters, saved filters);
//      every report opens as a table with Export and Filters
//   P  the payslip and the final settlement: Download PDF is exactly one A4 page, the same footer; the print check (payslip, one report)
//   F  Approvals: Filters by Request type, Requested by, Details and Waiting, and combined; chips, "N of M", one Clear; ROLE SAFETY (the
//      manager's names are their team's, an employee's only their own); remembered per person; the export follows the filters; the phone sheet
//   N  Nova on a phone hides while the page scrolls down and while a text field has focus, back on scroll up and blur; NovaMark
//      (ROUNDB: the orb and the N; button, panel, favicon) and its states; reduced motion
//   D  Do next hides when empty (the plan with nothing left, the rule that draws it, and every dashboard)
//   B  the check-in banner (ROUNDB: v2): the aurora and its colours by the office time, the hours ring (draws in once, counts up, amber at 0,
//      once a minute, muted when out), the Check in button's breathe, the check-in moment once, paused in a hidden tab, nothing moving
//      under reduced motion, hero heights within their pins, the greeting's contrast in every period and state, transform and opacity only (B12 alone reads pixels: the brightest under the hidden greeting)
//   S  the changed screens at 1280 and 412, light and dark (a sheet of four per screen); no sideways scroll
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node rt4b.mjs --fixture <repo root> <file>). Today is Wednesday
// 23 December 2026, 10:00 IST (the settlement: 30 December, from py2.mjs's fixture).
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const VIEW = "2026-12-23";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ARJUN = "EMP-1105";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  const NOW = at(VIEW, 10);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  globalThis.sessionStorage = globalThis.localStorage;
  const url = (p) => new URL("file:///" + path.resolve(ROOT, p).replace(/\\/g, "/")).href;
  const imp = (p) => import(url(path.join("assets", "js", p)));
  const S = await imp("data/store.js"), RP = await imp("data/reporting.js"), R = await imp("data/reports.js"), F = await imp("data/reports-ft1.js"), P = await imp("config/permissions.js");
  const OF = await imp("data/offices-store.js");
  S.getAllUsers();
  const store = Object.fromEntries(mem);
  const team = RP.directReportsOf(SNEHA).map((u) => S.getUser(u.id)?.name ?? u.name);
  const mods = Object.keys(P.PERMISSIONS), cov = F.REPORT_COVERAGE, defs = R.reportDefinitions();
  const coverage = { modules: mods.length, without: mods.filter((m) => !(cov[m]?.reports ?? []).length), unknown: Object.values(cov).flatMap((c) => c.reports ?? []).filter((id) => !defs.some((d) => d.id === id)),
    exceptions: mods.filter((m) => cov[m]?.none), reports: defs.length, perModule: Object.fromEntries(mods.map((m) => [m, cov[m]?.reports ?? []])) };
  // Do next with nothing left: the employee's plan when every tile's page is offered above (ui/dashConfig.js, in node)
  mem.set("officeos:session", JSON.stringify({ userLabel: "Arjun Kapoor", employeeId: ARJUN, signedInAt: 1790000000000 }));
  const D = await import(url("app/src/ui/dashConfig.js"));
  const c = D.dashCounts("emp", ARJUN);
  const tiles = D.dashTiles("emp", c, Infinity).map((t) => t.href);
  const dash = { tiles: tiles.length, full: D.dashPlan("emp", c, {}).tiles.length, empty: D.dashPlan("emp", c, { hero: tiles }).tiles.length };
  const head = OF.headOffice();
  // the settlement: py2.mjs's fixture (FS-1 approved; viewed 30 December 2026)
  const tmp = OUTFILE.replace(/\.json$/, "-py2.json");
  execFileSync(process.execPath, [path.join(HERE, "py2.mjs"), "--fixture", ROOT, tmp], { stdio: "inherit" });
  const py2 = JSON.parse(fs.readFileSync(tmp, "utf8"));
  const settled = Object.fromEntries(Object.entries(py2.settled).filter(([k]) => k.startsWith("officeos:")));
  fs.writeFileSync(OUTFILE, JSON.stringify({ store, team, coverage, dash, head: { lat: head.lat, lng: head.lng }, settled }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const { unzipSync, strFromU8 } = createRequire(path.join(ROOT, "app", "package.json"))("fflate");
const ONLY = process.env.ONLY ?? "TXRPFNDBSE";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-rt4b.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN] };
const LANDING = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", mgr: "dashboard/employee.html", emp: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w <= 560 ? { viewport: { width: w, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = false) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1);
const GEO = { latitude: FX.head.lat + 0.0002, longitude: FX.head.lng, accuracy: 20 };

async function make(who, { width = 1280, theme = "light", st = FX.store, clock = `${VIEW}T10:00:00+05:30`, geo = false, motion = false, reduced = false, install = false } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true, ...(reduced ? { reducedMotion: "reduce" } : {}), ...(geo ? { permissions: ["geolocation"], geolocation: GEO } : {}) });
  await useLocalFonts(ctx, { motion });
  if (install) await ctx.clock.install({ time: new Date(clock) }); else await ctx.clock.setFixedTime(new Date(clock));
  await ctx.addInitScript(([th, s]) => {
    if (localStorage.getItem("rt4b:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("rt4b:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:festival-themes", JSON.stringify({ version: 1, all: false, off: [] }));   // ROUNDC (block 2): the real clock meets Christmas (22 to 25 Dec); this harness reads the part of the day's aurora (festivals.mjs the themes)
  }, [theme, st]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, theme, width };
  await go(n, "auth/login.html");
  if (who) await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
  n.who = who;
}
async function go(n, page, ms = 500) {
  await n.t.evaluate(() => localStorage.setItem("officeos:last-activity", String(Date.now()))).catch(() => {});   // RD1 setup only: QA-FIX2's idle sign-out reads a clock jump as idle
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms);
}

// ---------- the files: a table's tools, a download, CSV, XLSX and PDF read back ----------
// marks the tools of the table whose key is `key` (data-probe-bar) and says what they hold
const tools = (t, key) => t.evaluate((k) => {
  document.querySelectorAll("[data-probe-bar]").forEach((e) => e.removeAttribute("data-probe-bar"));
  const tb = document.querySelector(`table[data-tx-table="${k}"]`);
  const host = tb?.closest(".table-wrap")?.parentElement;
  const bar = host?.querySelector(":scope > .tx-bar, :scope > .table__toolbar .tx-bar, :scope > * > .tx-bar");
  if (bar) bar.setAttribute("data-probe-bar", k);
  return { table: Boolean(tb), filters: Boolean(bar?.querySelector(".tx-btn--filters")), export: Boolean(bar?.querySelector(".tx-btn--export")) };
}, key);
async function download(t, key, format) {
  await tools(t, key);
  await t.click(`[data-probe-bar] .tx-btn--export`); await sleep(t, 150);
  const [dl] = await Promise.all([t.waitForEvent("download", { timeout: 20000 }), t.click(`[data-probe-bar] [role=menuitem][data-format="${format}"]`)]);
  const file = await dl.path();
  return { name: dl.suggestedFilename(), buf: fs.readFileSync(file) };
}
function csvRows(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\r") { /* CRLF */ } else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function readXlsx(buf) {
  const files = unzipSync(new Uint8Array(buf));
  const sheet = strFromU8(files["xl/worksheets/sheet1.xml"]), styles = strFromU8(files["xl/styles.xml"]);
  const cells = [...sheet.matchAll(/<c r="([A-Z]+)(\d+)"([^>]*)>([\s\S]*?)<\/c>/g)].map(([, col, r, attrs, body]) => ({ col, row: Number(r), s: (/ s="(\d+)"/.exec(attrs) ?? [])[1] ?? "0", t: (/ t="(\w+)"/.exec(attrs) ?? [])[1] ?? "n",
    v: (/<v>([^<]*)<\/v>/.exec(body) ?? [])[1] ?? null, text: (/<t[^>]*>([^<]*)<\/t>/.exec(body) ?? [])[1] ?? null }));
  return { cells, frozen: /<pane ySplit="1"[^>]*state="frozen"/.test(sheet), cols: (sheet.match(/<col /g) ?? []).length, styles };
}
// a PDF's words, page by page: the content streams inflated, each font's ToUnicode map applied to its <glyph ids>
function readPdf(buf) {
  const s = buf.toString("latin1");
  const objs = new Map();
  for (const m of s.matchAll(/(\d+) 0 obj\s*([\s\S]*?)\bendobj/g)) {
    const body = m[2], si = body.indexOf("stream");
    let dict = body, data = null;
    if (si >= 0 && /^stream\r?\n/.test(body.slice(si))) {
      dict = body.slice(0, si);
      const start = si + (body[si + 6] === "\r" ? 8 : 7), end = body.lastIndexOf("endstream");
      let raw = Buffer.from(body.slice(start, end).replace(/\r?\n$/, ""), "latin1");
      if (/\/FlateDecode/.test(dict)) { try { raw = zlib.inflateSync(raw); } catch { raw = Buffer.alloc(0); } }
      data = raw.toString("latin1");
    }
    objs.set(Number(m[1]), { dict, data });
  }
  const cmap = (txt) => {
    const map = new Map();
    const u = (h) => String.fromCharCode(...h.match(/.{4}/g).map((x) => parseInt(x, 16)));
    for (const b of txt.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const [, a, d] of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) map.set(parseInt(a, 16), u(d.padStart(4, "0")));
    for (const b of txt.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) for (const [, a, z, d] of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) { const base = parseInt(d, 16); for (let g = parseInt(a, 16); g <= parseInt(z, 16); g++) map.set(g, String.fromCharCode(base + g - parseInt(a, 16))); }
    return map;
  };
  const fontMaps = new Map();   // font object number -> Map
  for (const [num, o] of objs) { const m = /\/ToUnicode (\d+) 0 R/.exec(o.dict); if (m && objs.get(Number(m[1]))?.data) fontMaps.set(num, cmap(objs.get(Number(m[1])).data)); }
  const names = new Map();      // /F1 -> Map
  for (const [, o] of objs) for (const fm of o.dict.matchAll(/\/Font\s*<<([^>]*)>>/g)) for (const [, nm, ref] of fm[1].matchAll(/\/(\w+) (\d+) 0 R/g)) if (fontMaps.has(Number(ref))) names.set(nm, fontMaps.get(Number(ref)));
  const pages = [...objs.values()].filter((o) => /\/Type\s*\/Page\b(?!s)/.test(o.dict));
  const textOf = (data) => {
    let font = null; const out = [];
    for (const m of data.matchAll(/\/(\w+)\s+[\d.]+\s+Tf|<([0-9A-Fa-f]*)>\s*Tj|\(((?:\\.|[^\\)])*)\)\s*Tj|\[([^\]]*)\]\s*TJ/g)) {
      if (m[1]) { font = names.get(m[1]) ?? null; continue; }
      const hexes = m[2] !== undefined ? [m[2]] : m[4] !== undefined ? [...m[4].matchAll(/<([0-9A-Fa-f]*)>/g)].map((x) => x[1]) : [];
      if (m[3] !== undefined) { out.push(m[3].replace(/\\(.)/g, "$1")); continue; }
      out.push(hexes.map((h) => (font ? (h.match(/.{4}/g) ?? []).map((g) => font.get(parseInt(g, 16)) ?? "").join("") : "")).join(""));
    }
    return out.join(" ");
  };
  return pages.map((p) => { const refs = [...(/\/Contents\s*(\[[^\]]*\]|\d+ 0 R)/.exec(p.dict)?.[1] ?? "").matchAll(/(\d+) 0 R/g)].map((x) => Number(x[1])); return refs.map((r) => textOf(objs.get(r)?.data ?? "")).join(" "); });
}
const auditExports = (t) => t.evaluate(() => { const out = []; for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)) ?? ""; if (v.includes("export-created")) { try { const x = JSON.parse(v); const list = Array.isArray(x) ? x : x.list ?? x.events ?? []; for (const e of list) if (e?.kind === "export-created") out.push(e); } catch {} } } return out; });
const heads = (t, key) => t.evaluate((k) => [...document.querySelectorAll(`table[data-tx-table="${k}"] thead th`)].filter((th) => !th.hidden).map((th) => th.querySelector(".sort-btn")?.childNodes[0]?.textContent?.trim() || th.textContent.replace(/[▲▼]/g, "").trim()), key);
const colTexts = (t, key, label) => t.evaluate(([k, l]) => {
  const tb = document.querySelector(`table[data-tx-table="${k}"]`); if (!tb) return null;
  const ths = [...tb.querySelectorAll("thead th")], i = ths.findIndex((th) => th.textContent.replace(/[▲▼]/g, "").trim().startsWith(l));
  return [...tb.querySelectorAll("tbody tr")].filter((tr) => tr.children.length > 1).map((tr) => tr.children[i]?.textContent.replace(/\s+/g, " ").trim() ?? "");
}, [key, label]);

// ---------------------------------------------------------------- T. every table ----------------------------------------------------------------
if (ONLY.includes("T")) {
  console.log("\n--- T. Every table: Export and Filters, or a stated reason ---");
  const src = path.join(ROOT, "app", "src");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.jsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
  const files = walk(src).map((f) => [path.relative(src, f).replace(/\\/g, "/"), fs.readFileSync(f, "utf8")]);
  const shared = files.flatMap(([f, s]) => [...s.matchAll(/<Table\b([\s\S]*?)\/>/g)].map((m) => ({ f, attrs: m[1] })));
  const exempt = shared.filter((x) => /exportExempt=|filterExempt=/.test(x.attrs)).map((x) => ({ f: x.f, export: (/exportExempt="([^"]+)"/.exec(x.attrs) ?? [])[1] ?? null, filter: (/filterExempt="([^"]+)"/.exec(x.attrs) ?? [])[1] ?? null }));
  const raw = files.filter(([f]) => f !== "components/Table.jsx" && f.endsWith(".jsx")).flatMap(([f, s]) => [...s.matchAll(/<table\b([^>]*)>/g)].map((m) => ({ f, ex: (/data-export-exempt="([^"]+)"/.exec(m[1]) ?? [])[1] ?? null, fx: (/data-filter-exempt="([^"]+)"/.exec(m[1]) ?? [])[1] ?? null })));
  const rawBad = raw.filter((r) => !r.ex || !r.fx);
  console.log(`   shared Tables in the source: ${shared.length}; with an exempt reason: ${exempt.length}; hand-drawn <table>s: ${raw.length}`);
  for (const e of exempt) console.log(`   exempt  ${e.f}: ${e.export ? `Export: "${e.export}"` : ""}${e.export && e.filter ? "; " : ""}${e.filter ? `Filters: "${e.filter}"` : ""}`);
  check("T1", `the source: every shared Table's exempt reason is words (${exempt.length} exempt of ${shared.length}), and every hand-drawn table states both reasons (${raw.length})`,
    shared.length >= 90 && exempt.every((e) => (e.export ?? e.filter ?? "").length >= 12) && rawBad.length === 0, j(rawBad.slice(0, 6)));
  const ids = new Set();
  for (const f of [path.join(ROOT, "assets", "js", "config", "routes.js"), path.join(src, "routes.js")]) for (const m of fs.readFileSync(f, "utf8").matchAll(/"([a-z0-9-]+\/[a-z0-9-]+\.html)"/g)) ids.add(m[1]);
  const pages = [...ids].filter((p) => !/^(auth|errors)\//.test(p)).sort();
  const seen = { shared: new Set(), raw: new Set() }, bad = [], reasons = new Map();
  for (const who of ["admin", "hr", "emp"]) {
    const n = await make(who);
    for (const p of pages) {
      await go(n, p, 450);
      const r = await n.t.evaluate(() => [...document.querySelectorAll("main table, .content table, table")].map((tb) => {
        const host = tb.closest(".table-wrap")?.parentElement;
        const bar = host?.querySelector(":scope > .tx-bar, :scope > .table__toolbar .tx-bar, :scope > * > .tx-bar");
        return { key: tb.dataset.txTable ?? null, id: tb.id || tb.className, ex: tb.dataset.exportExempt ?? null, fx: tb.dataset.filterExempt ?? null, off: tb.dataset.exportOff ?? null,
          filters: Boolean(bar?.querySelector(".tx-btn--filters")), export: Boolean(bar?.querySelector(".tx-btn--export")) };
      }));
      for (const x of r) {
        if (x.key) {
          seen.shared.add(`${p} ${x.key}`);
          if (!(x.filters || x.fx) || !(x.export || x.ex || x.off)) bad.push(`${who} ${p} ${x.key}: filters ${x.filters} export ${x.export}`);
          if (x.ex || x.fx) reasons.set(`${p} ${x.key}`, `${x.ex ? `Export: ${x.ex}` : ""}${x.ex && x.fx ? "; " : ""}${x.fx ? `Filters: ${x.fx}` : ""}`);
        } else {
          seen.raw.add(`${p} ${x.id}`);
          if (!x.ex || !x.fx) bad.push(`${who} ${p} hand-drawn ${x.id}: no stated reason`);
          else reasons.set(`${p} ${x.id}`, `hand-drawn; Export: ${x.ex}; Filters: ${x.fx}`);
        }
      }
    }
    await n.ctx.close();
  }
  console.log(`   swept ${pages.length} pages as Admin, HR and an employee: ${seen.shared.size} shared tables, ${seen.raw.size} hand-drawn`);
  for (const [k, v] of [...reasons].sort()) console.log(`   exempt  ${k}: ${v}`);
  check("T2", `the sweep: every shared table drawn has Filters and Export (or its reason, or the page's own permission keeps Export away), every hand-drawn one its two reasons (${seen.shared.size} + ${seen.raw.size})`,
    bad.length === 0 && seen.shared.size >= 45, j(bad.slice(0, 12)));
}

// ---------------------------------------------------------------- X. the files ----------------------------------------------------------------
if (ONLY.includes("X")) {
  console.log("\n--- X. Exports: Excel, CSV, PDF ---");
  const n = await make("admin");
  await go(n, "finance/expenses.html", 700);
  const key = await n.t.evaluate(() => document.querySelector("table[data-tx-table]")?.dataset.txTable ?? null);
  const shownHeads = (await heads(n.t, key)).filter((h) => h && h !== "Actions");
  const x = await download(n.t, key, "xlsx");
  const book = readXlsx(x.buf);
  const header = book.cells.filter((c) => c.row === 1);
  const money = book.cells.filter((c) => c.s === "2"), dates = book.cells.filter((c) => c.s === "3");
  check("X1", "Excel: a real .xlsx (opens as a zip with a sheet), named after the table and today", /\.xlsx$/.test(x.name) && /2026-12-23/.test(x.name) && book.cells.length > 0, x.name);
  check("X2", "Excel: money cells are numbers (no ₹ text) in the Indian money format; dates are dates (serial days, dd mmm yyyy)",
    money.length > 0 && money.every((c) => c.t === "n" && Number.isFinite(Number(c.v))) && dates.length > 0 && dates.every((c) => c.t === "n" && Number(c.v) > 40000 && Number(c.v) < 50000)
      && /formatCode="\[&gt;=10000000\]&quot;₹&quot;##\\,##\\,##\\,##0\.00/.test(book.styles) && /formatCode="dd mmm yyyy"/.test(book.styles), j({ money: money.slice(0, 2), dates: dates.slice(0, 2) }));
  check("X3", "Excel: the header row is frozen, bold (its own style), widths set, and it is the columns shown (no Actions)",
    book.frozen && header.every((c) => c.s === "1") && book.cols === header.length && j(header.map((c) => c.text)) === j(shownHeads), j([header.map((c) => c.text), shownHeads]));
  const c = await download(n.t, key, "csv");
  const text = c.buf.toString("utf8");
  const rows = csvRows(text.replace(/^\uFEFF/, ""));
  const shownN = await n.t.evaluate((k) => { const tb = document.querySelector(`table[data-tx-table="${k}"]`); const m = /(\d+) of (\d+)/.exec(document.querySelector(".tx-of")?.textContent ?? ""); return m ? Number(m[1]) : null; }, key);
  const tableRows = await n.t.evaluate((k) => document.querySelectorAll(`table[data-tx-table="${k}"] tbody tr`).length, key);
  // this table keeps the old site's CSV byte for byte (oldExport: its money in figures, the department from the person's cell); Approvals (F7) is the shown-columns proof
  check("X4", "CSV: starts with a BOM, lines end CRLF, one line per row shown, every column shown in it", c.buf[0] === 0xef && c.buf[1] === 0xbb && c.buf[2] === 0xbf && /\r\n/.test(text)
    && rows.length - 1 === tableRows && shownHeads.every((h) => rows[0].some((x) => x.startsWith(h))), j([rows[0], shownHeads, rows.length - 1, tableRows, shownN]));
  const p = await download(n.t, key, "pdf");
  const pages = readPdf(p.buf), all = pages.join(" ");
  const title = await n.t.evaluate(() => document.querySelector("main h1, h1")?.textContent.trim());
  check("X5", "PDF: the title, \"Filters: none\", \"Exported on … by Aarav Mehta · N rows\", the rupee sign in the figures", all.includes(title) && /Filters: none/.test(all) && /Exported on .*by Aarav Mehta · \d+ rows/.test(all) && /₹/.test(all), all.slice(0, 400));
  check("X6", "PDF: every page has \"Page x of y\" and the © footer; the header row on each page", pages.length >= 1 && pages.every((pg, i) => pg.includes(`Page ${i + 1} of ${pages.length}`) && /© 2026 .* · OfficeOS/.test(pg) && pg.includes(shownHeads[0])), j(pages.map((pg) => pg.slice(-160))));
  const audit = await auditExports(n.t);
  check("X7", "each export leaves ONE audit row export-created: the table, the format, the count; no data from the rows", audit.length === 3 && audit.every((e) => /^[\w-]+: (xlsx|csv|pdf), \d+ rows?$/.test(e.detail) && e.actorId === AARAV)
    && ["xlsx", "csv", "pdf"].every((f) => audit.some((e) => e.detail.includes(`: ${f},`))), j(audit));
  // the lazy PDF libraries: the entry chunk doesn't hold jsPDF
  const entry = fs.readdirSync(path.join(DIST, "assets")).filter((f) => /^index-.*\.js$/.test(f)).map((f) => fs.readFileSync(path.join(DIST, "assets", f), "utf8")).join("");
  const fontData = (/INTER_REGULAR = "([A-Za-z0-9+/]{60})/.exec(fs.readFileSync(path.join(ROOT, "app", "src", "ui", "pdfFont.js"), "utf8")) ?? [])[1];
  check("X8", "the PDF libraries load only when a PDF is asked for (jsPDF, autotable and the font's data are not in the entry chunk)", entry.length > 0 && Boolean(fontData) && !entry.includes(fontData) && !/AcroForm|autoTableSetDefaults|applyPlugin\(/.test(entry), fontData);
  await n.ctx.close();
  // (e) a column a viewer doesn't see never reaches their file: HR's Directory has Employment type and Status and exports them; Finance and an
  // employee see neither, and no Export (the directory's own export:employees permission; no new permission)
  const h = await make("hr"); await go(h, "users/directory.html", 700);
  const hh = (await heads(h.t, "dir-table")).filter((x) => x);
  const hf = csvRows((await download(h.t, "dir-table", "csv")).buf.toString("utf8").replace(/^\uFEFF/, ""));
  await h.ctx.close();
  const viewers = [];
  for (const who of ["fin", "emp"]) { const v = await make(who); await go(v, "users/directory.html", 700); viewers.push({ who, heads: await heads(v.t, "dir-table"), tools: await tools(v.t, "dir-table"), off: await v.t.getAttribute("table[data-tx-table='dir-table']", "data-export-off") }); await v.ctx.close(); }
  check("X9", "a column a viewer can't see is never exported: HR's file has Employment type and Status (as drawn for HR); Finance and an employee see neither and get no Export",
    // ROUNDB: the menu's CSV is Directory's own file (one Export per table), which adds the file-only Work phone after Work email
    j(hf[0].filter((x) => x !== "Work phone")) === j(hh) && hh.includes("Employment type") && hh.includes("Status") && viewers.every((v) => !v.heads.includes("Status") && !v.heads.includes("Employment type") && !v.tools.export && v.off === "permission" && v.tools.filters), j({ hh, hf: hf[0], viewers }));
}

// ---------------------------------------------------------------- R. reports ----------------------------------------------------------------
if (ONLY.includes("R")) {
  console.log("\n--- R. A report for every module ---");
  const C = FX.coverage;
  check("R1", `every permission module has a report (${C.modules} modules, ${C.reports} reports); no exception left; every id is a real report`, C.without.length === 0 && C.exceptions.length === 0 && C.unknown.length === 0, j(C));
  const n = await make("admin");
  await go(n, "reports/reports.html", 700);
  const list = await n.t.evaluate(() => ({ groups: [...document.querySelectorAll(".rep-mod")].map((s) => ({ g: s.dataset.group, dom: s.dataset.dom, dot: getComputedStyle(s.querySelector(".rep-mod__dot")).backgroundColor, n: s.querySelectorAll(".rep-card").length })),
    cards: [...document.querySelectorAll(".rep-card")].map((a) => ({ id: a.dataset.report, href: a.getAttribute("href"), module: a.dataset.module })), count: document.querySelector("#rep-count")?.textContent,
    sidebar: [...document.querySelectorAll(".sidebar [data-group], .sidebar .sb-group__title, .sidebar .nav-group__label")].map((e) => e.dataset.group ?? e.textContent.trim()) }));
  const order = list.groups.map((g) => g.g);
  check("R2", "the Reports page: grouped module by module, every card names its module (RD1: one calm colour, no per-module colours; was each group in its module's colour)", list.groups.length >= 6 && list.groups.every((g) => g.dom && g.n > 0) && list.cards.every((c) => c.module), j(list.groups));
  await n.t.fill("#rep-search", "payroll"); await sleep(n.t, 200);
  const found = await n.t.evaluate(() => [document.querySelectorAll(".rep-card").length, document.querySelector("#rep-count").textContent]);
  await n.t.click("#rep-list-save"); await sleep(n.t, 200);
  await go(n, "reports/reports.html", 500);
  const kept = await n.t.evaluate(() => [document.querySelector("#rep-search").value, document.querySelectorAll(".rep-card").length, localStorage.getItem("officeos:filters:EMP-1001:reports-list")]);
  await n.t.click("#rep-list-clear"); await sleep(n.t, 200);
  const cleared = await n.t.evaluate(() => [document.querySelector("#rep-search").value, localStorage.getItem("officeos:filters:EMP-1001:reports-list")]);
  check("R3", "search narrows the list (\"N of M reports\"); Save keeps it for the person, Clear saved forgets it", found[0] > 0 && found[0] < list.cards.length && / of \d+ reports/.test(found[1]) && kept[0] === "payroll" && kept[1] === found[0] && kept[2] && cleared[0] === "" && cleared[1] === null, j([found, kept, cleared]));
  const bad = [];
  const runAll = async (m, cards) => { for (const c of cards) {
    await m.t.goto(N + c.href); await m.t.waitForLoadState("load"); await sleep(m.t, 300);
    const r = await m.t.evaluate(() => ({ table: Boolean(document.querySelector("table#rep-table[data-tx-table]")), err: document.querySelector("#rep-error")?.textContent ?? null }));
    const tl = r.table ? await tools(m.t, (await m.t.getAttribute("table#rep-table", "data-tx-table"))) : {};
    if (!r.table || !tl.export || !tl.filters) bad.push(`${m.who} ${c.id}: ${j({ ...r, ...tl })}`);
  } };
  await runAll(n, list.cards);
  await n.ctx.close();
  const hr = await make("hr"); await go(hr, "reports/reports.html", 700);
  const hrCards = (await hr.t.evaluate(() => [...document.querySelectorAll(".rep-card")].map((a) => ({ id: a.dataset.report, href: a.getAttribute("href") })))).filter((c) => !list.cards.some((x) => x.id === c.id));
  await runAll(hr, hrCards);
  await hr.ctx.close();
  console.log(`   opened ${list.cards.length} reports as Admin and ${hrCards.length} more as HR; groups in order: ${order.join(", ")}`);
  check("R4", `every report opens as a full table with Export and Filters, none chart-only (${list.cards.length + hrCards.length} opened)`, bad.length === 0 && list.cards.length >= 60, j(bad.slice(0, 8)));
}

// ---------------------------------------------------------------- P. payslip and settlement PDFs ----------------------------------------------------------------
const pdfPages = async (t) => { await t.emulateMedia({ media: "print" }); const pdf = (await t.pdf({ format: "A4", printBackground: true })).toString("latin1"); await t.emulateMedia({ media: "screen" }); return (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length; };
if (ONLY.includes("P")) {
  console.log("\n--- P. Payslip and settlement: one A4 page ---");
  const n = await make("emp");
  await go(n, "payroll/payslip-view.html", 700);
  const btn = await n.t.evaluate(() => { const b = document.querySelector("#payslip-pdf"), p = document.querySelector("#payslip-print"); return b && p ? [b.textContent.trim(), b.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING ? "before print" : "after"] : null; });
  const [dl] = await Promise.all([n.t.waitForEvent("download", { timeout: 20000 }), n.t.click("#payslip-pdf")]);
  const slip = readPdf(fs.readFileSync(await dl.path()));
  check("P1", "the payslip: \"Download PDF\" beside Print; the file is exactly one A4 page: title, company, net pay in ₹, \"Page 1 of 1\", the © footer",
    j(btn) === j(["Download PDF", "before print"]) && slip.length === 1 && /Payslip/.test(slip[0]) && /₹/.test(slip[0]) && /Page 1 of 1/.test(slip[0]) && /© 2026 .* · OfficeOS/.test(slip[0]) && /\.pdf$/.test(dl.suggestedFilename()), j([btn, slip.length, (slip[0] ?? "").slice(0, 300)]));
  check("P2", "print check: the payslip still prints on one A4 page", (await pdfPages(n.t)) === 1);
  await n.ctx.close();
  const s = await make("hr", { st: FX.settled, clock: "2026-12-30T15:00:00+05:30" });
  await go(s, "payroll/settlement.html?id=FS-1", 800);
  const sb = await s.t.$("#settlement-pdf");
  let sp = [];
  if (sb) { const [d2] = await Promise.all([s.t.waitForEvent("download", { timeout: 20000 }), s.t.click("#settlement-pdf")]); sp = readPdf(fs.readFileSync(await d2.path())); }
  check("P3", "the final settlement: \"Download PDF\", exactly one A4 page, the same footer and page line", Boolean(sb) && sp.length === 1 && /settlement/i.test(sp[0]) && /₹/.test(sp[0]) && /Page 1 of 1/.test(sp[0]) && /© 2026 .* · OfficeOS/.test(sp[0]), j([Boolean(sb), sp.length, (sp[0] ?? "").slice(0, 300)]));
  await s.ctx.close();
  const r = await make("admin"); await go(r, "reports/reports.html?id=leave-balances", 700);
  const printed = await pdfPages(r.t);
  await r.t.emulateMedia({ media: "print" });
  const hidden = await r.t.evaluate(() => [...document.querySelectorAll(".tx-bar")].every((b) => getComputedStyle(b).display === "none"));
  await r.t.emulateMedia({ media: "screen" });
  check("P4", "print check: a report prints (the table's Filters and Export are not printed)", printed >= 1 && hidden, j([printed, hidden]));
  await r.ctx.close();
}

// ---------------------------------------------------------------- F. Approvals filters ----------------------------------------------------------------
const INBOX = "requests/approvals-inbox.html", KEY = "inbox-pending";
const openFilters = async (t) => { await tools(t, KEY); if (!(await t.$("[data-probe-bar] .tx-pop--panel"))) { await t.click("[data-probe-bar] .tx-btn--filters"); await sleep(t, 250); } };
const closeFilters = async (t) => { if (await t.$("[data-probe-bar] .tx-pop--panel")) { await t.click("[data-probe-bar] .tx-panel__foot .tx-btn--primary"); await sleep(t, 200); } };
const fieldOptions = (t, legend) => t.evaluate((l) => { const fs2 = [...document.querySelectorAll("[data-probe-bar] .tx-field")].find((f) => f.querySelector(".tx-field__label")?.textContent.startsWith(l)); return fs2 ? [...fs2.querySelectorAll(".tx-check__text")].map((x) => x.textContent) : null; }, legend);
const tick = (t, legend, value) => t.evaluate(([l, v]) => { const f = [...document.querySelectorAll("[data-probe-bar] .tx-field")].find((x) => x.querySelector(".tx-field__label")?.textContent.startsWith(l)); const lab = [...f.querySelectorAll(".tx-check")].find((x) => x.querySelector(".tx-check__text").textContent === v); lab.querySelector("input").click(); }, [legend, value]);
const state = (t) => t.evaluate((k) => ({ rows: document.querySelectorAll(`table[data-tx-table="${k}"] tbody tr`).length, of: document.querySelector(".tx-of")?.textContent ?? null, chips: [...document.querySelectorAll(".tx-chip")].map((c) => c.textContent.replace("×", "").trim()),
  count: document.querySelector("[data-probe-bar] .tx-count")?.textContent ?? null, stored: sessionStorage.getItem(`officeos:filters:${JSON.parse(localStorage.getItem("officeos:session")).employeeId}:${k}`), local: localStorage.getItem(`officeos:filters:${JSON.parse(localStorage.getItem("officeos:session")).employeeId}:${k}`) }), KEY);   // FIN (B7): the session only
const waitDays = (w) => { const m = /^(\d+) days?$/.exec(String(w ?? "")); return m ? Number(m[1]) : /min|hour|Just now/.test(String(w ?? "")) ? 0 : null; };
if (ONLY.includes("F")) {
  console.log("\n--- F. Approvals: the first proof of Filters ---");
  const n = await make("admin");
  await go(n, INBOX, 700);
  await openFilters(n.t);
  const panel = await n.t.evaluate(() => [...document.querySelectorAll("[data-probe-bar] .tx-field")].map((f) => [f.querySelector(".tx-field__label").textContent, f.dataset.txKind ?? (f.querySelector("input[type=search]") ? "text" : f.querySelector("input[type=number]") ? "range" : f.querySelector("input[type=date]") ? "date" : "?")]));
  check("F1", "the Filters panel: Request type (a choice), Requested by (people), Details (text), Waiting (days, from-to); nothing for Actions", j(panel) === j([["Request type", "choice"], ["Requested by", "people"], ["Details", "text"], ["Waiting (days)", "range"]]), j(panel));
  const all = (await state(n.t)).rows;
  const types = await fieldOptions(n.t, "Request type");
  await tick(n.t, "Request type", types[0]); await sleep(n.t, 200);
  const t1 = await state(n.t), typeCol = await colTexts(n.t, KEY, "Type");
  check("F2", `by Request type ("${types[0]}"): only those rows; a chip, "N of M", Filters shows 1`, t1.rows > 0 && t1.rows < all && typeCol.every((x) => x === types[0]) && t1.chips.length === 1 && t1.of === `${t1.rows} of ${all}` && t1.count === "1", j({ t1, typeCol, all }));
  await n.t.click("[data-probe-bar] .tx-panel__foot .tx-btn--ghost"); await sleep(n.t, 200);
  const people = await fieldOptions(n.t, "Requested by");
  await tick(n.t, "Requested by", people[0]); await sleep(n.t, 200);
  const t2 = await state(n.t), byCol = await colTexts(n.t, KEY, "Requested by");
  check("F3", `by Requested by ("${people[0]}"): only theirs`, t2.rows > 0 && byCol.every((x) => x.includes(people[0])) && t2.chips.length === 1, j({ t2, byCol }));
  await n.t.click("[data-probe-bar] .tx-panel__foot .tx-btn--ghost"); await sleep(n.t, 200);
  const details = await colTexts(n.t, KEY, "Details");
  const word = (details.find((d) => d.split(" ").some((w) => w.length >= 5)) ?? "").split(" ").find((w) => w.length >= 5)?.replace(/[^A-Za-z]/g, "").slice(0, 5) ?? "leave";
  await n.t.fill("[data-probe-bar] .tx-field input[type=search]:not(.tx-input--find)", word.toLowerCase()); await sleep(n.t, 250);
  const t3 = await state(n.t), dCol = await colTexts(n.t, KEY, "Details");
  check("F4", `by Details (contains "${word.toLowerCase()}", any case)`, t3.rows > 0 && dCol.every((x) => x.toLowerCase().includes(word.toLowerCase())) && t3.chips.length === 1, j({ t3, dCol }));
  await n.t.click("[data-probe-bar] .tx-panel__foot .tx-btn--ghost"); await sleep(n.t, 200);
  const waits = (await colTexts(n.t, KEY, "Waiting")).map(waitDays).filter((x) => x !== null).sort((a, b) => a - b);
  const lo = waits[0], hi = waits[Math.floor(waits.length / 2)];
  await n.t.fill("[data-probe-bar] input[aria-label='Waiting (days) from']", String(lo)); await n.t.fill("[data-probe-bar] input[aria-label='Waiting (days) to']", String(hi)); await sleep(n.t, 250);
  const t4 = await state(n.t), wCol = (await colTexts(n.t, KEY, "Waiting")).map(waitDays);
  check("F5", `by Waiting (${lo} to ${hi} days): the chip says "Waiting: ${lo} to ${hi} days"`, t4.rows > 0 && wCol.every((d) => d !== null && d >= lo && d <= hi) && t4.chips.some((c) => c === `Waiting: ${lo} to ${hi} days`), j({ t4, wCol, waits }));
  // combined: a type and the waiting range
  const typesNow = await fieldOptions(n.t, "Request type");
  await tick(n.t, "Request type", typesNow[0]); await sleep(n.t, 250);
  const t5 = await state(n.t);
  const comb = (await colTexts(n.t, KEY, "Type")).every((x) => x === typesNow[0]) && (await colTexts(n.t, KEY, "Waiting")).map(waitDays).every((d) => d >= lo && d <= hi);
  await closeFilters(n.t);
  await SHOT(n.t, "F-two-chips-1280-light");
  check("F6", "combined (a type AND the waiting range): both hold; two chips, Filters shows 2", comb && t5.chips.length === 2 && t5.count === "2" && t5.of === `${t5.rows} of ${all}`, j(t5));
  // the export follows the filters (the rows left, the columns shown)
  const csv = csvRows((await download(n.t, KEY, "csv")).buf.toString("utf8").replace(/^\uFEFF/, ""));
  const shownH = (await heads(n.t, KEY)).filter((h) => h && h !== "Actions");
  check("F7", "the export follows the filters: exactly the rows left, only the columns shown (no Actions)", csv.length - 1 === t5.rows && j(csv[0]) === j(shownH) && csv.slice(1).every((r) => r[csv[0].indexOf("Type")] === typesNow[0]), j({ head: csv[0], rows: csv.length - 1, shown: t5.rows }));
  // remembered for this person; another person starts clean
  await go(n, INBOX, 600); await tools(n.t, KEY);
  const back = await state(n.t);
  await as(n, "hr"); await go(n, INBOX, 600); await tools(n.t, KEY);
  const other = await state(n.t);
  await as(n, "admin"); await go(n, INBOX, 600); await tools(n.t, KEY);
  await n.t.click(".tx-chips-row .tx-clear"); await sleep(n.t, 250);
  const gone = await state(n.t);
  check("F8", "remembered per person for this tab's session (FIN B7: sessionStorage officeos:filters:<employeeId>:inbox-pending, never localStorage): the two chips come back after a reload; HR starts with none; one Clear removes them and the stored record",
    back.chips.length === 2 && JSON.parse(back.stored ?? "{}").type?.in?.[0] === typesNow[0] && back.local === null && other.chips.length === 0 && other.stored === null && gone.chips.length === 0 && gone.stored === null && gone.of === null, j({ back, other, gone }));
  await n.ctx.close();
  // ROLE SAFETY: choices only from the rows this viewer sees
  const m = await make("mgr"); await go(m, INBOX, 700); await openFilters(m.t);
  const mPeople = (await fieldOptions(m.t, "Requested by")) ?? [], mTypes = (await fieldOptions(m.t, "Request type")) ?? [];
  const mRowsBy = await colTexts(m.t, KEY, "Requested by"), mRowsType = await colTexts(m.t, KEY, "Type");
  await m.ctx.close();
  const e = await make("emp"); await go(e, INBOX, 700);
  const eTools = await tools(e.t, KEY);
  let ePeople = [];
  if (eTools.filters) { await openFilters(e.t); ePeople = (await fieldOptions(e.t, "Requested by")) ?? []; }
  await e.ctx.close();
  check("F9", `role safety: the manager's Requested by lists only their team (${mPeople.length} names, all in their ${FX.team.length} reports) and only names in their own rows; their types only the ones they see`,
    mPeople.length > 0 && mPeople.every((p) => FX.team.includes(p) && mRowsBy.some((r) => r.includes(p))) && mTypes.every((x) => mRowsType.includes(x)) && people.some((p) => !FX.team.includes(p)), j({ mPeople, team: FX.team, mTypes, mRowsType }));
  check("F10", "role safety: an employee's list holds only their own name (or nothing)", ePeople.every((p) => p === "Arjun Kapoor"), j(ePeople));
  // the phone: a bottom sheet over a scrim at 412
  const ph = await make("admin", { width: 412 }); await go(ph, INBOX, 700); await openFilters(ph.t);
  const sheet = await ph.t.evaluate(() => { const p = document.querySelector("[data-probe-bar] .tx-pop--panel"), r = p?.getBoundingClientRect(); return r ? { pos: getComputedStyle(p).position, left: Math.round(r.left), right: Math.round(window.innerWidth - r.right), bottom: Math.round(window.innerHeight - r.bottom), scrim: getComputedStyle(document.querySelector(".tx-scrim")).position, onTop: [...p.querySelectorAll(".tx-panel__foot button")].every((btn) => { const q = btn.getBoundingClientRect(); return btn.contains(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)); }) } : null; });   // Clear and Done are never under Nova's button
  await SHOT(ph.t, "F-sheet-412-light");
  check("F11", "on a phone (412) the panel is a bottom sheet across the screen, over a scrim; nothing (Nova's button) covers Clear or Done", sheet && sheet.pos === "fixed" && sheet.left <= 1 && sheet.right <= 1 && Math.abs(sheet.bottom) <= 1 && sheet.scrim === "fixed" && sheet.onTop, j(sheet));
  await ph.ctx.close();
}

// ---------------------------------------------------------------- N. Nova on a phone, NovaMark -----------------------------------------------------------------
const tuck = (t) => t.evaluate(() => { const l = document.querySelector(".nova-launch"), f = document.querySelector("#nova-open"); return l ? { tucked: l.classList.contains("is-tucked"), opacity: getComputedStyle(f).opacity, vis: getComputedStyle(f).visibility, events: getComputedStyle(f).pointerEvents, dur: getComputedStyle(f).transitionDuration } : null; });
if (ONLY.includes("N")) {
  console.log("\n--- N. Nova: the phone tuck and NovaMark ---");
  const n = await make("emp", { width: 412, motion: true });
  await go(n, LANDING.emp, 700);
  const t0 = await tuck(n.t);
  await n.t.evaluate(() => window.scrollBy(0, 500)); await sleep(n.t, 400);
  const down = await tuck(n.t);
  await n.t.evaluate(() => window.scrollBy(0, -200)); await sleep(n.t, 400);
  const up = await tuck(n.t);
  check("N1", "on a phone the button steps aside while the page scrolls down (fades out, can't be pressed) and comes back on scroll up", t0 && !t0.tucked && t0.opacity === "1" && down.tucked && down.opacity === "0" && down.vis === "hidden" && down.events === "none" && !up.tucked && up.opacity === "1", j([t0, down, up]));
  await go(n, "leave/apply-leave.html", 700);
  // FIN (C13): the apply page is longer (balances on top) and its first field is below the fold: bring it into view as a tap would, scroll
  // back up a little (the button returns), then focus it in place
  await n.t.evaluate(() => document.querySelector("main input:not([type=checkbox]):not([type=radio]), main textarea").scrollIntoView({ block: "center", behavior: "instant" })); await sleep(n.t, 300);
  await n.t.evaluate(() => window.scrollBy(0, -40)); await sleep(n.t, 400);
  await n.t.evaluate(() => document.querySelector("main input:not([type=checkbox]):not([type=radio]), main textarea").focus({ preventScroll: true })); await sleep(n.t, 300);
  const focused = await tuck(n.t);
  await n.t.evaluate(() => document.activeElement.blur()); await sleep(n.t, 400);
  const blurred = await tuck(n.t);
  check("N2", "while a text field has focus the button steps aside; on blur it comes back", focused.tucked && focused.opacity === "0" && !blurred.tucked && blurred.opacity === "1", j([focused, blurred]));
  await n.t.click("#nova-open"); await sleep(n.t, 400);
  await n.t.focus("#nova-panel textarea, #nova-panel input"); await sleep(n.t, 300);
  const inNova = await n.t.evaluate(() => document.querySelector(".nova-launch").classList.contains("is-tucked"));
  check("N3", "a field inside Nova itself doesn't hide it", !inNova);
  await n.ctx.close();
  const r = await make("emp", { width: 412, motion: true, reduced: true });
  await go(r, LANDING.emp, 600);
  await r.t.evaluate(() => window.scrollBy(0, 500)); await sleep(r.t, 300);
  const rd = await tuck(r.t);
  check("N4", "under reduced motion: it still steps aside, with no fade (no transition)", rd.tucked && rd.opacity === "0" && rd.dur.split(",").every((d) => parseFloat(d) === 0), j(rd));
  await r.ctx.close();
  const w = await make("emp", { motion: true });
  await go(w, LANDING.emp, 600);
  const wide = await tuck(w.t);
  await w.t.evaluate(() => window.scrollBy(0, 600)); await sleep(w.t, 300);
  const wideDown = await tuck(w.t);
  check("N5", "at 1280 the button stays (the tuck is a phone's)", !wide.tucked && !wideDown.tucked && wideDown.opacity === "1", j([wide, wideDown]));
  await w.t.evaluate(() => window.scrollTo(0, 0));
  // ROUNDB: NovaMark is RT4a's orb with the flowing N again (RT4b's Pulse bars went); N6-N9 read the orb
  const mark = await w.t.evaluate(() => {
    const m = document.querySelector("#nova-open .nova-mark"), svg = m.querySelector("svg"), orb = m.querySelector(".nova-mark__orb"), n = m.querySelector(".nova-mark__n"), halo = m.querySelector(".nova-mark__halo");
    return { vb: svg.getAttribute("viewBox"), r: orb?.getAttribute("r"), n: n?.getAttribute("d")?.slice(0, 6), ink: n ? getComputedStyle(n).stroke : null, nOn: n ? getComputedStyle(n).opacity : null, halo: halo ? getComputedStyle(halo).animationName : null,
      bars: getComputedStyle(m.querySelector(".nova-mark__bars")).opacity, dots: getComputedStyle(m.querySelector(".nova-mark__dots")).opacity, rects: m.querySelectorAll("rect").length, state: m.dataset.state };
  });
  check("N6", "NovaMark (ROUNDB: the orb again): the accent orb (48 viewBox, r 18) with the flowing N; idle: the halo breathes, no bars, no dots",
    mark.vb === "0 0 48 48" && mark.r === "18" && mark.n === "M16 31" && mark.nOn === "1" && mark.halo === "nm-breathe" && mark.bars === "0" && mark.dots === "0" && mark.rects === 12 && mark.state === "idle", j(mark));
  const states = await w.t.evaluate(() => {
    const m = document.querySelector("#nova-open .nova-mark");
    const read = (cls) => { m.className = `nova-mark nova-mark--${cls}`; const st = (s) => getComputedStyle(m.querySelector(s)); return { bars: st(".nova-mark__bars").opacity, n: st(".nova-mark__n").opacity, dots: st(".nova-mark__dots").opacity,
      bar: [...m.querySelectorAll(".nova-mark__bar")].map((b) => [getComputedStyle(b).animationName, parseFloat(getComputedStyle(b).animationDelay)]), dot: [...m.querySelectorAll(".nova-mark__dots circle")].map((c) => getComputedStyle(c).animationName) }; };
    const out = { listening: read("listening"), thinking: read("thinking") };
    m.className = "nova-mark nova-mark--idle";
    return out;
  });
  const L = states.listening, T = states.thinking;
  check("N7", "listening: the ring of twelve bars moving in turn (each a little later); thinking: three dots in place of the N (ROUNDB: back from RT4b's bars)",
    L.bars === "1" && L.bar.length === 12 && L.bar.every(([a]) => a === "nm-bar") && L.bar.every(([, d], i, a) => i === 0 || d > a[i - 1][1]) && T.n === "0" && T.dots === "1" && T.dot.length === 3 && T.dot.every((a) => a === "nm-dot"), j(states));
  await w.t.click("#nova-open"); await sleep(w.t, 400);
  const panelMark = await w.t.evaluate(() => [document.querySelector("#nova-panel .nova-head .nova-mark .nova-mark__n")?.getAttribute("d")?.slice(0, 6) ?? null, document.querySelector("#nova-favicon")?.getAttribute("href") ?? ""]);
  const fav = decodeURIComponent(panelMark[1]);
  check("N8", "the panel's header and the favicon are the orb and the N too (ROUNDB: no bars)", panelMark[0] === "M16 31" && /viewBox="0 0 48 48"/.test(fav) && /<circle cx="24" cy="24" r="22"/.test(fav) && fav.includes("<path d=\"M16 31") && !fav.includes("<rect"), j([panelMark[0], fav.slice(0, 200)]));
  await w.ctx.close();
  const rm = await make("emp", { motion: true, reduced: true }); await go(rm, LANDING.emp, 500);
  const still = await rm.t.evaluate(() => { const m = document.querySelector("#nova-open .nova-mark"); const all = () => [...m.querySelectorAll("*")].map((e) => getComputedStyle(e).animationName).filter((a) => a !== "none");
    const out = []; for (const s of ["idle", "listening", "thinking"]) { m.className = `nova-mark nova-mark--${s}`; out.push([s, all()]); } m.className = "nova-mark nova-mark--idle"; return out; });
  check("N9", "under reduced motion the mark stands still in every state (ROUNDB: the halo, the bars and the dots)", still.every(([, a]) => a.length === 0), j(still));
  await rm.ctx.close();
}

// ---------------------------------------------------------------- D. Do next when empty ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. Do next hides when empty ---");
  check("D1", `the plan: with every tile's page offered above, Do next has no tile left (the employee's ${FX.dash.tiles} tiles; ${FX.dash.full} on their own dashboard)`, FX.dash.tiles > 0 && FX.dash.full > 0 && FX.dash.empty === 0, j(FX.dash));
  const frame = fs.readFileSync(path.join(ROOT, "app", "src", "ui", "DashFrame.jsx"), "utf8");
  const roleHome = fs.readFileSync(path.join(ROOT, "app", "src", "ui", "RoleHome.jsx"), "utf8");   // RD2: the role homes draw their own Do next
  check("D2", "the rule that draws it: the Do next card only when a tile is left (DashFrame.jsx; RD1: and not on the Admin's new home; RD2: ui/RoleHome.jsx the same)", /\{plan\.tiles\.length > 0 && (!rd1 && )?(!rd2 && )?<div className="dh-cell dh-cell--next"><Tiles tiles=\{plan\.tiles\} \/><\/div>\}/.test(frame)
    && /plan\.tiles\.length > 0 \? <div className="rd-next"><Tiles tiles=\{plan\.tiles\} \/><\/div> : null/.test(roleHome));
  const rows = [];
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) { const n = await make(who); await go(n, LANDING[who], 500); rows.push([who, await n.t.evaluate(() => [Boolean(document.querySelector("#dash-next")), document.querySelectorAll("#dash-next .dh-tile").length])]); await n.ctx.close(); }
  check("D3", "every dashboard: the Do next card is there only with tiles in it (never an empty card)", rows.every(([, [card, n]]) => card === n > 0), j(rows));
}

// ---------------------------------------------------------------- B. the check-in banner ----------------------------------------------------------------
// ROUNDB: the banner v2 (ui/heroBanner.jsx, design/roundb.css): the aurora, the hours ring, the Check in button's breathe, the check-in moment.
// ROUNDC: banner v3: the worked time ("0h 28m") in place of the hours ring, the aurora quicker (10, 13, 16 s; out 40, 50, 60 s); banner3.mjs reads the rest.
// B1-B12 read it (RT4b's day arc, marker and roster dots went; their checks moved here).
const parse = (c) => { const x = String(c).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return x ? [x[1] * 255, x[2] * 255, x[3] * 255].map(Math.round) : (String(c).match(/[\d.]+/g) ?? []).slice(0, 3).map(Number); };
const banner = (t) => t.evaluate(() => {
  const h = document.querySelector("#dash-hello"); if (!h) return null;
  const au = h.querySelector(".hb-aurora"), time = h.querySelector(".hb-time");   // ROUNDC: the worked time in place of the hours ring
  const btn = h.querySelector("#check-in-btn"), tim = (a) => (a ? [a.animationName, a.effect.getTiming().duration, a.effect.getTiming().iterations] : null);
  const running = h.getAnimations({ subtree: true }).filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty);
  return { state: h.dataset.banner, period: h.dataset.period, auPeriod: au?.dataset.period, sets: au ? au.querySelectorAll(".hb-set").length : 0, fields: au ? au.querySelectorAll(".hb-field").length : 0,
    on: [...(au?.querySelectorAll(".hb-set.is-on") ?? [])].map((s) => s.dataset.set), scrim: Boolean(au?.querySelector(".hb-scrim")), setFade: au ? getComputedStyle(au.querySelector(".hb-set")).transition : null,
    flow: [...(au?.querySelectorAll(".hb-set.is-on .hb-field") ?? [])].map((f) => tim(f.getAnimations()[0])),
    time: time ? { state: time.dataset.state, worked: Number(time.dataset.worked), v: time.querySelector(".hb-time__v")?.textContent ?? null, due: time.querySelector(".hb-time__due")?.textContent ?? null, opacity: getComputedStyle(time).opacity,
      dueColor: time.querySelector(".hb-time__due") ? getComputedStyle(time.querySelector(".hb-time__due")).color : null, sr: time.querySelector(".visually-hidden")?.textContent ?? null } : null, ring: Boolean(h.querySelector(".hb-ring")),
    breathe: btn ? ((b, g) => [b.animationName, b.animationDuration, b.animationIterationCount, g.animationName, getComputedStyle(btn).transform])(getComputedStyle(btn, "::before"), getComputedStyle(btn, "::after")) : null,
    moment: h.hasAttribute("data-moment"), running, old: Boolean(h.querySelector(".b4-deco, .dh-mesh, .b4-ripple")), height: Math.round(h.getBoundingClientRect().height) };
});
const AMBER = [255, 196, 107];
// a PNG's pixels (8-bit RGB or RGBA, as the browser writes them) for the greeting's contrast, read under the words with the words hidden
function pngPixels(buf) {
  let p = 8, w = 0, h = 0, type = 6; const idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), kind = buf.toString("ascii", p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (kind === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; } else if (kind === "IDAT") idat.push(data); else if (kind === "IEND") break; p += 12 + len; }
  const bpp = type === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c), pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      out[y * stride + x] = (src[x] + [0, a, b, (a + b) >> 1, pr][f]) & 255;
    }
  }
  return { w, h, bpp, px: out };
}
const lumOf = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
// the greeting's worst contrast on the banner: the words hidden, the loops stopped at four points of their cycle, the brightest pixel under the words
async function greetingContrast(t) {
  const box = await t.evaluate(() => {
    const s = document.createElement("style"); s.id = "probe-hide"; s.textContent = "#dash-hello h1, #dash-hello .dh-wave { visibility: hidden !important; }"; document.head.append(s);
    const r = document.querySelector("#dash-greeting").getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height, ink: getComputedStyle(document.querySelector("#dash-greeting")).color };
  });
  let worst = 0;
  for (const k of [0, 0.25, 0.5, 0.75]) {
    await t.evaluate((k) => { for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) { const d = a.effect.getTiming().duration; if (a.effect.getTiming().iterations === Infinity) { a.pause(); a.currentTime = k * d; } else a.finish(); } }, k);
    await t.waitForTimeout(60);
    const img = pngPixels(await t.screenshot({ clip: { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) } }));
    for (let i = 0; i < img.px.length; i += img.bpp) worst = Math.max(worst, lumOf([img.px[i], img.px[i + 1], img.px[i + 2]]));
  }
  await t.evaluate(() => { document.querySelector("#probe-hide")?.remove(); for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) if (a.playState === "paused") a.play(); });
  const ink = lumOf(parse(box.ink));
  return Math.round(((Math.max(ink, worst) + 0.05) / (Math.min(ink, worst) + 0.05)) * 100) / 100;
}
// shows a part of the day's colours at once (the set and its scrim, no cross-fade): the states are real, the period is set by hand here
// (B2 reads the period from the office time itself)
const showPeriod = (t, p) => t.evaluate((p) => { const h = document.querySelector("#dash-hello"), au = h.querySelector(".hb-aurora"); h.dataset.period = p; au.dataset.period = p;
  for (const s of au.querySelectorAll(".hb-set")) { s.style.transition = "none"; s.classList.toggle("is-on", s.dataset.set === p); } }, p);
const PERIODS = ["morning", "day", "evening", "night"];
// RD2 (ruled: the spec over look pins): the check-in banner is drawn on no home any more (RD1's Admin home, RD2's role homes in
// ui/RoleHome.jsx: RD1's hello and Your day card), so B is retired; B0 checks the banner is gone and Check in is in Your day.
const RD2_HERO_GONE = true;
if (ONLY.includes("B")) {
  const n = await make("emp", { geo: true });
  await go(n, LANDING.emp, 1100);
  const h = await n.t.evaluate(() => ({ aurora: document.querySelectorAll("#dash-hello .hb-aurora, #dash-hello .hb-time, #dash-hello .hb-ring").length, button: Boolean(document.querySelector("#your-day #check-in-btn")) }));
  await n.ctx.close();
  check("B0", "RD2: no check-in banner on the home (no aurora, worked time or ring in the hello); Check in is in RD1's Your day card", h.aurora === 0 && h.button, j(h));
}
if (ONLY.includes("B") && !RD2_HERO_GONE) {
  console.log("\n--- B. The check-in banner (ROUNDB: v2) ---");
  const n = await make("emp", { geo: true, motion: true });
  await go(n, LANDING.emp, 1100);
  const due = await banner(n.t);
  check("B1", "ROUNDB: the aurora behind the greeting: four parts of the day of three soft fields each, the scrim, the 10:00 set (morning) shown; the fields flow in 10, 13 and 16 s loops (ROUNDC); RT4b's arc, marker and dots gone",
    due.sets === 4 && due.fields === 12 && due.scrim && j(due.on) === j(["morning"]) && due.period === "morning" && due.auPeriod === "morning" && !due.old
      && j(due.flow) === j([["hb-flow-a", 10000, null], ["hb-flow-b", 13000, null], ["hb-flow-c", 16000, null]].map(([a, d]) => [a, d, Infinity])) , j(due));
  check("B3", "ROUNDC: not checked in: \"Not checked in yet\" in the warning amber where the hours ring was (the ring gone; no 0h 00m)",
    due.state === "due" && due.time && due.time.state === "due" && due.time.worked === 0 && due.time.due === "Not checked in yet" && j(parse(due.time.dueColor)) === j(AMBER) && !due.ring && due.time.v === null, j(due.time));
  check("B4", "ROUNDB: not checked in: the Check in button breathes (its face scales, 2.4 s loop) with a soft glow (opacity); the button's own box stays still",
    due.breathe && j(due.breathe) === j(["hb-breathe", "2.4s", "infinite", "hb-glow", "none"]), j(due.breathe));
  await n.t.click("#check-in-btn"); await sleep(n.t, 150);
  const moment = await n.t.evaluate(() => { const h = document.querySelector("#dash-hello"), v = h.querySelector(".hb-time__v"), b = h.querySelector(".ci-button");
    const tim = (a) => (a ? [a.animationName, a.effect.getTiming().duration, a.effect.getTiming().iterations] : null);
    return { on: h.hasAttribute("data-moment"), flash: tim(v?.getAnimations()[0]), ring: Boolean(h.querySelector(".hb-ring__glint, .hb-ring__tick")), ripple: b ? getComputedStyle(b, "::before").animationName : null, rippleMs: b ? getComputedStyle(b, "::before").animationDuration : null }; });
  await sleep(n.t, 1400);
  const inn = await banner(n.t);
  check("B5", "ROUNDC: the check-in moment plays once (about 900 ms): one ripple from the button and the worked time's numbers flash (the ring's glint and tick gone); then it rests (no moment, no breathe, 0h 00m)",
    moment.on && j(moment.flash) === j(["hb-flash", 900, 1]) && !moment.ring && moment.ripple === "hb-ripple" && moment.rippleMs === "0.9s"
      && inn.state === "in" && !inn.moment && !inn.running.some((a) => /^hb-(flash|ripple)$/.test(a)) && !inn.breathe && inn.time?.state === "in" && inn.time.v === "0h 00m", j({ moment, inn }));
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(n.t, 150);
  const paused = await n.t.evaluate(() => [document.documentElement.hasAttribute("data-tab-hidden"), document.querySelector("#dash-hello").getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === Infinity).map((a) => [a.animationName, a.playState])]);
  check("B6", "ROUNDB: a hidden tab rests the aurora (paused)", paused[0] && paused[1].length >= 12 && paused[1].every(([, s]) => s === "paused"), j(paused));
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  // later in the day the page opens with time worked: the worked time counts up once (ROUNDC: no ring to draw in)
  await n.t.evaluate((at) => localStorage.setItem("officeos:last-activity", String(at)), Date.parse(`${VIEW}T13:00:00+05:30`));   // RD1 setup only: QA-FIX2's idle sign-out reads the 3 h jump as idle
  await n.ctx.clock.setFixedTime(new Date(`${VIEW}T13:00:00+05:30`));
  await n.t.goto(N + "/pages/" + LANDING.emp);
  const count = await n.t.evaluate(() => new Promise((done) => { const seen = []; const t0 = performance.now(); const step = () => { const r = document.querySelector("#dash-hello .hb-time__v"); if (r && seen.at(-1) !== r.textContent) seen.push(r.textContent);
    if (performance.now() - t0 < 1600) requestAnimationFrame(step); else done({ seen }); };
    requestAnimationFrame(step); }));
  const mins = (s) => { const x = String(s).match(/(\d+)h (\d+)m/); return x ? Number(x[1]) * 60 + Number(x[2]) : NaN; };
  check("B2", "ROUNDC: the worked time counts up once to 3h 00m (180 minutes)",
    count.seen.length >= 3 && count.seen.at(-1) === "3h 00m" && mins(count.seen[0]) < 180 && count.seen.every((s, i, a) => i === 0 || mins(s) >= mins(a[i - 1])), j(count));
  await n.ctx.close();
  // the period follows the office time: morning, day, evening, night; a change is seen within a minute and cross-fades over 2 s
  const per = [];
  for (const [hm, want] of [["07:00", "morning"], ["12:00", "day"], ["17:30", "evening"], ["21:00", "night"], ["02:00", "night"]]) {
    const p = await make("emp", { clock: `${VIEW}T${hm}:00+05:30`, motion: true }); await go(p, LANDING.emp, 500);
    const b = await banner(p.t); const fill = await p.t.evaluate(() => getComputedStyle(document.querySelector("#dash-hello .hb-set.is-on .hb-field--1")).backgroundImage);
    per.push([hm, want, b.period, j(b.on), fill.slice(0, 60)]); await p.ctx.close();
  }
  const tk = await make("emp", { clock: `${VIEW}T10:59:30+05:30`, install: true, motion: true }); await go(tk, LANDING.emp, 500);
  const pre = await banner(tk.t); await tk.t.clock.runFor(61000); await sleep(tk.t, 100); const post = await banner(tk.t);
  await tk.ctx.close();
  check("B7", "ROUNDB: the aurora's colours follow the office time (morning warm, daytime the accent's tints, evening amber dusk, night indigo-teal), each its own; read again once a minute (10:59 -> 11:00), cross-fading over 2 s",
    per.every(([, want, got, on]) => got === want && on === j([want])) && new Set(per.slice(0, 4).map((x) => x[4])).size === 4 && pre.period === "morning" && post.period === "day" && j(post.on) === j(["day"]) && /opacity 2s/.test(post.setFade ?? ""), j({ per, pre: [pre.period, pre.on], post: [post.period, post.on, post.setFade] }));
  // checked out: the aurora slows to a drift, the worked time muted at the day's total
  const o = await make("emp", { geo: true, motion: true });
  await go(o, LANDING.emp, 700);
  await o.t.click("#check-in-btn"); await sleep(o.t, 1300);
  await o.ctx.clock.setFixedTime(new Date(`${VIEW}T17:00:00+05:30`));
  await go(o, LANDING.emp, 700);
  await o.t.click("#check-out-btn"); await sleep(o.t, 1300);
  const out = await banner(o.t);
  check("B8", "ROUNDC: checked out (5:00 PM): the worked time rests muted at the day's total, no breathe; the aurora slows to a drift (40, 50, 60 s)",
    out.state === "out" && out.time && out.time.state === "out" && out.time.worked > 0 && Number(out.time.opacity) < 1 && out.breathe?.[0] !== "hb-breathe" && j(out.flow.map((f) => f && f[1])) === j([40000, 50000, 60000]), j(out));
  await o.ctx.close();
  // while checked in the worked time moves once a minute
  const mn = await make("emp", { geo: true, install: true, motion: true });
  await go(mn, LANDING.emp, 700);
  await mn.t.click("#check-in-btn"); await sleep(mn.t, 1300);
  const before = await banner(mn.t);
  await mn.t.clock.runFor(61000); await sleep(mn.t, 100);
  const after = await banner(mn.t);
  check("B9", "ROUNDC: while checked in the worked time moves once a minute", before.time && after.time && after.time.worked === before.time.worked + 1 && after.time.v !== before.time.v, j([before.time, after.time]));
  await mn.ctx.close();
  // reduced motion: the final state drawn, nothing moving
  const rows = [];
  for (const opt of [{ reduced: true }, { prefs: "reduce" }]) {
    const r = await make("emp", { geo: true, motion: true, reduced: Boolean(opt.reduced) });
    if (opt.prefs) { await r.t.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^officeos:prefs:/.test(x)); const v = JSON.parse(localStorage.getItem(k) ?? "{}"); v.motion = "reduce"; localStorage.setItem(k, JSON.stringify(v)); }); }
    await go(r, LANDING.emp, 700);
    const rdue = await banner(r.t);
    await r.t.click("#check-in-btn"); await sleep(r.t, 150);
    const rin = await banner(r.t);
    await r.t.evaluate((at) => localStorage.setItem("officeos:last-activity", String(at)), Date.parse(`${VIEW}T13:00:00+05:30`));   // RD1 setup only (QA-FIX2's idle sign-out)
    await r.ctx.clock.setFixedTime(new Date(`${VIEW}T13:00:00+05:30`));   // 180 minutes worked: the number is there at once, no count-up
    await r.t.goto(N + "/pages/" + LANDING.emp); await sleep(r.t, 30);
    const first = await r.t.evaluate(() => document.querySelector("#dash-hello .hb-time__v")?.textContent ?? null);
    await sleep(r.t, 600);
    const settled = await banner(r.t);
    rows.push([opt.reduced ? "os" : "pref", rdue.running, rin.running, first, settled.time?.v, settled.time?.state === "in"]);
    await r.ctx.close();
  }
  check("B10", "ROUNDC: under reduced motion (and the Reduce motion choice) nothing in the banner moves: no aurora, no breathe, no moment, no count-up; the final state drawn (3h 00m at once)",
    rows.every(([, a, b, first, last, value]) => a.length === 0 && b.length === 0 && first === "3h 00m" && first === last && value), j(rows));
  // the heights (190 px at 1280, 360 at 412), no room taken, and the greeting's contrast in every period and state, light and dark; the screens
  const hs = [], cs = [], shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const h = await make("emp", { width, theme, geo: true, motion: true });
    await go(h, LANDING.emp, 1100);
    const room = () => h.t.evaluate(() => { const hero = document.querySelector("#dash-hello"), height = hero.getBoundingClientRect().height, bits = [...hero.querySelectorAll(innerWidth < 600 ? ".hb-aurora" : ".hb-aurora, .hb-time")], spots = bits.map((b) => [b, b.parentNode, b.nextSibling]), bar = hero.querySelector("#dash-shiftbar");
      for (const b of bits) b.remove(); const without = hero.getBoundingClientRect().height; for (const [b, p, nx] of spots.reverse()) p.insertBefore(b, nx);   /* ROUNDC: back in reverse */
      /* ROUNDC (block 1): the shift bar takes 20 px at most by design; the hero's pins are read without it */
      let barH = 0; if (bar) { const sp = [bar.parentNode, bar.nextSibling]; bar.remove(); barH = height - hero.getBoundingClientRect().height; sp[0].insertBefore(bar, sp[1]); }
      return { state: hero.dataset.banner, height: Math.round(height - barH), bar: Math.round(barH * 10) / 10, same: height === without }; });
    const round = async (state) => {
      hs.push([width, theme, await room()]);
      for (const p of PERIODS) { await showPeriod(h.t, p); await sleep(h.t, 80); cs.push([width, theme, state, p, await greetingContrast(h.t)]); const f = `B-${state}-${p}-${width}-${theme}`; try { await h.t.locator("#dash-hello").screenshot({ path: path.join(SHOTS, `${f}.png`) }); shots.push(f); } catch {} }
    };
    await round("due");
    await h.t.click("#check-in-btn"); await sleep(h.t, 1300);
    await round("in");
    await h.ctx.clock.setFixedTime(new Date(`${VIEW}T17:00:00+05:30`));
    await go(h, LANDING.emp, 700);
    await h.t.click("#check-out-btn"); await sleep(h.t, 1300);
    await round("out");
    await h.ctx.close();
  }
  const made = shots.filter((f) => fs.existsSync(path.join(SHOTS, `${f}.png`))).length;
  console.log(`   banner screens: ${made} of 48 (3 states x 4 parts of the day x 1280/412 x light/dark); the greeting's lowest contrast ${Math.min(...cs.map((r) => r[4]))}`);
  check("B11", "ROUNDC: no new height: the aurora and the worked time take no room in any state (on a phone the worked time is under the greeting, by design); the shift bar (block 1) 20 px at most; before a check-in the hero without the bar is within its pins (190 px at 1280, 360 at 412; once checked in the panel's session rows add their own height, as before), light and dark; the 48 banner screens made",
    hs.length === 12 && hs.every(([w, , s]) => s.same && s.bar <= 20 && (s.state !== "due" || s.height <= (w === 1280 ? 190 : 360))) && made === 48, j([hs, made]));
  check("B12", "ROUNDB: the greeting keeps 4.5:1 on the banner in every part of the day and every state, light and dark, at 1280 and 412 (the brightest pixel under the words, the loops at four points)",
    cs.length === 48 && cs.every((r) => r[4] >= 4.5), j(cs.filter((r) => r[4] < 4.6).concat([["min", Math.min(...cs.map((r) => r[4]))]])));
  const css = fs.readFileSync(path.join(ROOT, "app", "src", "design", "roundb.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const frames = [...css.matchAll(/@keyframes\s+(hb-[\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(([, name, body]) => [name, [...new Set([...body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]))]]);
  const hbRules = [...css.matchAll(/([^{}]*\.hb-[^{}]*|[^{}]*#check-in-btn[^{}]*|[^{}]*\.ci-button[^{}]*)\{([^{}]*)\}/g)].map((x) => x[2]);
  const names = [...new Set(hbRules.flatMap((b) => [...b.matchAll(/animation\s*:\s*([\w-]+)/g)].map((x) => x[1])))];
  const trans = hbRules.flatMap((b) => [...b.matchAll(/transition\s*:\s*([^;]+)/g)].map((x) => x[1].trim())).filter((v) => v !== "none");
  const old = fs.readFileSync(path.join(ROOT, "app", "src", "design", "rt4b.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  check("B13", "ROUNDC: the banner's motion is transform and opacity only (its ten keyframes: the clock's hb-sec went, the shift bar's hb-seg and hb-now came; the ring's rt2-draw gone with it); transitions of opacity; RT4b's b4- and nb- keyframes gone",
    frames.length === 10 /* ROUNDC (block 1): was 9 */ && frames.every(([, props]) => props.every((p) => p === "transform" || p === "opacity")) && names.every((a) => /^hb-/.test(a) || a === "none") && !names.includes("rt2-draw")
      && trans.every((v) => /^opacity\b/.test(v)) && !/@keyframes\s+(b4-|nb-)/.test(old), j({ frames, names, trans }));
}

// ---------------------------------------------------------------- S. the changed screens ----------------------------------------------------------------
// a sheet per screen: 1280 light, 1280 dark, 412 light, 412 dark side by side (shots/S-<screen>.png); the single shots beside it
const SCREENS = [
  ["inbox-panel", "admin", INBOX, async (n) => { await openFilters(n.t); const ty = await fieldOptions(n.t, "Request type"); if (ty?.length) await tick(n.t, "Request type", ty[0]); const pp = await fieldOptions(n.t, "Requested by"); if (pp?.length) await tick(n.t, "Requested by", pp[0]); await sleep(n.t, 300); }],
  ["inbox-chips", "admin", INBOX, async (n) => { await openFilters(n.t); const ty = await fieldOptions(n.t, "Request type"); if (ty?.length) await tick(n.t, "Request type", ty[0]); const pp = await fieldOptions(n.t, "Requested by"); if (pp?.length) await tick(n.t, "Requested by", pp[0]); await closeFilters(n.t); await n.t.evaluate(() => window.scrollTo(0, 0)); await sleep(n.t, 200); }],   // Done may scroll the page to reach it
  ["export-menu", "admin", "finance/expenses.html", async (n) => { const k = await n.t.evaluate(() => document.querySelector("table[data-tx-table]")?.dataset.txTable); await tools(n.t, k); await n.t.click("[data-probe-bar] .tx-btn--export"); await sleep(n.t, 300); }],
  ["reports", "admin", "reports/reports.html"], ["report", "admin", "reports/reports.html?id=leave-balances"], ["directory", "hr", "users/directory.html"],
  ["payslip", "emp", "payroll/payslip-view.html"], ["settlement", "hr", "payroll/settlement.html?id=FS-1", null, { st: FX.settled, clock: "2026-12-30T15:00:00+05:30" }],
  ["banner-due", "emp", LANDING.emp, null, { geo: true }], ["banner-in", "emp", LANDING.emp, async (n) => { await n.t.click("#check-in-btn"); await sleep(n.t, 800); }, { geo: true }],
  ["banner-out", "emp", LANDING.emp, async (n) => { await n.t.click("#check-in-btn"); await sleep(n.t, 800); await n.ctx.clock.setFixedTime(new Date(`${VIEW}T17:00:00+05:30`)); await go(n, LANDING.emp, 700); await n.t.click("#check-out-btn"); await sleep(n.t, 800); }, { geo: true }],
  ["admin-dash", "admin", LANDING.admin], ["nova-panel", "emp", LANDING.emp, async (n) => { await n.t.click("#nova-open"); await sleep(n.t, 500); }],
  ["nova-tucked", "emp", LANDING.emp, async (n) => { await n.t.evaluate(() => window.scrollBy(0, 500)); await sleep(n.t, 400); }],
];
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  const sheets = [], bad = [];
  const pick = process.env.SCREENS ? process.env.SCREENS.split(",") : null;
  for (const [name, who, page, act, opt] of SCREENS) {
    if (pick && !pick.includes(name)) continue;
    const shots = [];
    for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
      const n = await make(who, { width, theme, ...(opt ?? {}) });
      await go(n, page, 800);
      try { if (act) await act(n); } catch (e) { console.log(`   (${name} ${width} ${theme}: ${e.message.split("\n")[0]})`); }
      if (await sideways(n.t)) bad.push(`${name} ${width} ${theme}`);
      const f = `S-${name}-${width}-${theme}`;
      await SHOT(n.t, f);
      shots.push(f);
      await n.ctx.close();
    }
    sheets.push(name);
    // the sheet: four shots side by side, made by the browser itself
    const s = await browser.newContext({ viewport: { width: 2600, height: 1000 } }); const sp = await s.newPage();
    const img = (f) => `data:image/png;base64,${fs.readFileSync(path.join(SHOTS, `${f}.png`)).toString("base64")}`;
    await sp.setContent(`<body style="margin:0;display:flex;gap:8px;align-items:flex-start;background:#888">${shots.map((f) => `<figure style="margin:0"><figcaption style="font:14px sans-serif;color:#fff">${f}</figcaption><img src="${img(f)}" style="width:${/-412-/.test(f) ? 300 : 960}px"></figure>`).join("")}</body>`);
    await sp.waitForTimeout(200);
    await sp.screenshot({ path: path.join(SHOTS, `SHEET-${name}.png`), fullPage: true });
    await s.close();
  }
  console.log(`   sheets: ${sheets.length} (${sheets.length * 4} screens)`);
  check("S1", `no sideways page scroll on the ${sheets.length} changed screens at 1280 and 412, light and dark`, bad.length === 0, j(bad));
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Errors ---");
  check("E1", "no page error and no console error in the whole run", errs.length === 0, errs.slice(0, 3).join(" | "));
}
console.log(`\npassed ${passed}, failed ${failed}`);
await browser.close(); stop();
process.exit(failed ? 1 : 0);