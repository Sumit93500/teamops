// RT4b's harness (bundled Chromium, headless): exports, filters, reports for every module, the payslip and settlement PDFs, Nova on a phone,
// the Pulse bars mark and the check-in banner, read by meaning (words, attributes, stored records, file bytes, computed styles), never by pixels.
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
//   N  Nova on a phone hides while the page scrolls down and while a text field has focus, back on scroll up and blur; the Pulse bars mark
//      (button, panel, favicon) and its states; reduced motion
//   D  Do next hides when empty (the plan with nothing left, the rule that draws it, and every dashboard)
//   B  the check-in banner: the day arc and marker, amber when not checked in, one green ripple on check-in, calm when checked out, the
//      minute's move by transform, paused in a hidden tab, nothing moving under reduced motion, hero heights within their pins, contrast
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
    j(hf[0]) === j(hh) && hh.includes("Employment type") && hh.includes("Status") && viewers.every((v) => !v.heads.includes("Status") && !v.heads.includes("Employment type") && !v.tools.export && v.off === "permission" && v.tools.filters), j({ hh, hf: hf[0], viewers }));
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
  check("R2", "the Reports page: grouped module by module, each group in its module's colour, every card names its module", list.groups.length >= 6 && list.groups.every((g) => g.dom && g.n > 0) && new Set(list.groups.map((g) => g.dot)).size >= 4 && list.cards.every((c) => c.module), j(list.groups));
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
  count: document.querySelector("[data-probe-bar] .tx-count")?.textContent ?? null, stored: localStorage.getItem(`officeos:filters:${JSON.parse(localStorage.getItem("officeos:session")).employeeId}:${k}`) }), KEY);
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
  check("F8", "remembered per person (officeos:filters:<employeeId>:inbox-pending): the two chips come back after a reload; HR starts with none; one Clear removes them and the stored record",
    back.chips.length === 2 && JSON.parse(back.stored ?? "{}").type?.in?.[0] === typesNow[0] && other.chips.length === 0 && other.stored === null && gone.chips.length === 0 && gone.stored === null && gone.of === null, j({ back, other, gone }));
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

// ---------------------------------------------------------------- N. Nova on a phone, Pulse bars ----------------------------------------------------------------
const tuck = (t) => t.evaluate(() => { const l = document.querySelector(".nova-launch"), f = document.querySelector("#nova-open"); return l ? { tucked: l.classList.contains("is-tucked"), opacity: getComputedStyle(f).opacity, vis: getComputedStyle(f).visibility, events: getComputedStyle(f).pointerEvents, dur: getComputedStyle(f).transitionDuration } : null; });
if (ONLY.includes("N")) {
  console.log("\n--- N. Nova: the phone tuck and the Pulse bars ---");
  const n = await make("emp", { width: 412, motion: true });
  await go(n, LANDING.emp, 700);
  const t0 = await tuck(n.t);
  await n.t.evaluate(() => window.scrollBy(0, 500)); await sleep(n.t, 400);
  const down = await tuck(n.t);
  await n.t.evaluate(() => window.scrollBy(0, -200)); await sleep(n.t, 400);
  const up = await tuck(n.t);
  check("N1", "on a phone the button steps aside while the page scrolls down (fades out, can't be pressed) and comes back on scroll up", t0 && !t0.tucked && t0.opacity === "1" && down.tucked && down.opacity === "0" && down.vis === "hidden" && down.events === "none" && !up.tucked && up.opacity === "1", j([t0, down, up]));
  await go(n, "leave/apply-leave.html", 700);
  await n.t.focus("main input:not([type=checkbox]):not([type=radio]), main textarea"); await sleep(n.t, 300);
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
  const mark = await w.t.evaluate(() => {
    const m = document.querySelector("#nova-open .nova-mark"), svg = m.querySelector("svg"), orb = m.querySelector(".nova-mark__orb"), bars = [...m.querySelectorAll(".nova-mark__bar")];
    return { vb: svg.getAttribute("viewBox"), r: orb?.getAttribute("r"), orb: getComputedStyle(orb).fill, bar: getComputedStyle(bars[0]).fill, h: bars.map((b) => Number(b.getAttribute("height"))), wd: bars.map((b) => Number(b.getAttribute("width"))), x: bars.map((b) => Number(b.getAttribute("x"))),
      rx: bars.map((b) => b.getAttribute("rx")), mid: bars.map((b) => Number(b.getAttribute("y")) + Number(b.getAttribute("height")) / 2), anim: bars.map((b) => b.getAnimations().length), state: m.dataset.state };
  });
  check("N6", "Pulse bars: an accent circle (112 viewBox) with five white rounded bars 32/56/76/56/32 tall, 8 wide, 6 apart, centred; idle is still",
    mark.vb === "0 0 112 112" && mark.r === "56" && j(mark.h) === j([32, 56, 76, 56, 32]) && mark.wd.every((x) => x === 8) && mark.x.slice(1).every((x, i) => x - mark.x[i] === 14) && mark.rx.every((x) => x === "4") && mark.mid.every((y) => y === 56)
      && mark.state === "idle" && mark.anim.every((x) => x === 0) && mark.orb !== mark.bar, j(mark));
  const states = await w.t.evaluate(() => {
    const m = document.querySelector("#nova-open .nova-mark");
    const read = (cls) => { m.className = `nova-mark nova-mark--${cls}`; const bars = [...m.querySelectorAll(".nova-mark__bar")]; return bars.map((b) => { const s = getComputedStyle(b); return [s.animationName, s.animationDuration, s.animationDelay]; }); };
    const out = { listening: read("listening"), thinking: read("thinking") };
    m.className = "nova-mark nova-mark--idle";
    return out;
  });
  const lDur = new Set(states.listening.map((x) => x[1])), tDel = states.thinking.map((x) => parseFloat(x[2]));
  check("N7", "listening: the bars move out of step (each its own pace); thinking: one ripple left to right (each bar a little later)",
    states.listening.every((x) => x[0] === "nb-listen") && lDur.size >= 4 && states.thinking.every((x) => x[0] === "nb-think") && tDel.every((d, i) => i === 0 || d > tDel[i - 1]), j(states));
  await w.t.click("#nova-open"); await sleep(w.t, 400);
  const panelMark = await w.t.evaluate(() => [document.querySelectorAll("#nova-panel .nova-head .nova-mark__bar").length, document.querySelector("#nova-favicon")?.getAttribute("href") ?? ""]);
  const fav = decodeURIComponent(panelMark[1]);
  check("N8", "the panel's header and the favicon are the Pulse bars too (five bars on the accent circle)", panelMark[0] === 5 && /viewBox="0 0 112 112"/.test(fav) && (fav.match(/<rect /g) ?? []).length === 5 && /<circle cx="56" cy="56" r="56"/.test(fav), j([panelMark[0], fav.slice(0, 200)]));
  await w.ctx.close();
  const rm = await make("emp", { motion: true, reduced: true }); await go(rm, LANDING.emp, 500);
  const still = await rm.t.evaluate(() => { const m = document.querySelector("#nova-open .nova-mark"); m.className = "nova-mark nova-mark--listening"; const a = [...m.querySelectorAll(".nova-mark__bar")].map((b) => getComputedStyle(b).animationName); m.className = "nova-mark nova-mark--idle"; return a; });
  check("N9", "under reduced motion the bars stand still in every state", still.every((x) => x === "none"), j(still));
  await rm.ctx.close();
}

// ---------------------------------------------------------------- D. Do next when empty ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. Do next hides when empty ---");
  check("D1", `the plan: with every tile's page offered above, Do next has no tile left (the employee's ${FX.dash.tiles} tiles; ${FX.dash.full} on their own dashboard)`, FX.dash.tiles > 0 && FX.dash.full > 0 && FX.dash.empty === 0, j(FX.dash));
  const frame = fs.readFileSync(path.join(ROOT, "app", "src", "ui", "DashFrame.jsx"), "utf8");
  check("D2", "the rule that draws it: the Do next card only when a tile is left (DashFrame.jsx)", /\{plan\.tiles\.length > 0 && <div className="dh-cell dh-cell--next"><Tiles tiles=\{plan\.tiles\} \/><\/div>\}/.test(frame));
  const rows = [];
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) { const n = await make(who); await go(n, LANDING[who], 500); rows.push([who, await n.t.evaluate(() => [Boolean(document.querySelector("#dash-next")), document.querySelectorAll("#dash-next .dh-tile").length])]); await n.ctx.close(); }
  check("D3", "every dashboard: the Do next card is there only with tiles in it (never an empty card)", rows.every(([, [card, n]]) => card === n > 0), j(rows));
}

// ---------------------------------------------------------------- B. the check-in banner ----------------------------------------------------------------
const parse = (c) => { const x = String(c).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return x ? [x[1] * 255, x[2] * 255, x[3] * 255].map(Math.round) : (String(c).match(/[\d.]+/g) ?? []).slice(0, 3).map(Number); };
const banner = (t) => t.evaluate(() => {
  const h = document.querySelector("#dash-hello"); if (!h) return null;
  const track = h.querySelector(".b4-arc__track"), mk = h.querySelector(".b4-mark"), x = h.querySelector(".b4-mark-x");
  const running = h.getAnimations({ subtree: true }).filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty);
  return { state: h.dataset.banner, arc: Boolean(track), d: track?.getAttribute("d"), stroke: track ? getComputedStyle(track).stroke : null, mark: mk ? getComputedStyle(mk).backgroundColor : null, t: Number(x?.dataset.t), tx: x?.style.transform,
    dotsAnim: [...h.querySelectorAll(".b4-dots__strip")].map((s) => getComputedStyle(s).animationName), strips: h.querySelectorAll(".b4-dots__strip").length, ripple: Boolean(h.querySelector(".b4-ripple")), running,
    mesh: Boolean(h.querySelector(".dh-mesh")), height: Math.round(h.getBoundingClientRect().height), dot: getComputedStyle(h.querySelector(".dh-chip__dot") ?? h).backgroundColor };
});
const AMBER = [245, 178, 92];
if (ONLY.includes("B")) {
  console.log("\n--- B. The check-in banner ---");
  const n = await make("emp", { geo: true, motion: true });
  await go(n, LANDING.emp, 900);
  const due = await banner(n.t);
  check("B1", "not checked in (10:00, past the 9:30 start): the day arc and the marker drawn, in the warning amber; the old mesh gone; the dots quiet",
    due.state === "due" && due.arc && /^M 2 96 Q 50 40 98 96$/.test(due.d) && j(parse(due.stroke)) === j(AMBER) && j(parse(due.mark)) === j(AMBER) && !due.mesh && due.strips === 12 && due.dotsAnim.every((a) => a === "none"), j(due));
  check("B2", "the marker sits at the office time between the shift's start and end (30 of 540 minutes), placed by transform", Math.abs(due.t - 30 / 540) < 0.002 && /^translateX\([\d.]+%\)$/.test(due.tx), j([due.t, due.tx]));
  await n.t.click("#check-in-btn"); await sleep(n.t, 120);
  const rip = await n.t.evaluate(() => { const r = document.querySelector("#dash-hello .b4-ripple"); const a = r?.getAnimations()[0]; return r ? { name: a?.animationName, it: a?.effect.getTiming().iterations, dur: a?.effect.getTiming().duration, color: getComputedStyle(r).backgroundColor } : null; });
  await sleep(n.t, 900);
  const inn = await banner(n.t);
  check("B3", "checking in: one calm green ripple from the status dot (once, 600 ms), then it rests; the arc back to white, the dots' wave starts",
    rip && rip.name === "b4-ripple" && rip.it === 1 && rip.dur === 600 && j(parse(rip.color)) === j([18, 166, 106]) && inn.state === "in" && !inn.running.includes("b4-ripple") && inn.dotsAnim.every((a) => a === "b4-wave") && j(parse(inn.stroke)) !== j(AMBER), j({ rip, inn }));
  const wave = await n.t.evaluate(() => [...document.querySelectorAll("#dash-hello .b4-dots__strip")].map((s) => { const a = s.getAnimations()[0]; return a ? [a.effect.getTiming().duration, a.effect.getTiming().iterations, a.effect.getTiming().delay] : null; }));
  check("B4", "the roster dots: a soft wave of light every 6 s, strip after strip (opacity only)", wave.every((w) => w && w[0] === 6000 && w[1] === Infinity) && wave.every((w, i) => i === 0 || w[2] > wave[i - 1][2]), j(wave.slice(0, 4)));
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(n.t, 150);
  const paused = await n.t.evaluate(() => [document.documentElement.hasAttribute("data-tab-hidden"), [...document.querySelectorAll("#dash-hello .b4-dots__strip")].map((s) => s.getAnimations()[0]?.playState)]);
  check("B5", "a hidden tab rests the wave (paused)", paused[0] && paused[1].every((s) => s === "paused"), j(paused));
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await n.ctx.close();
  // checked out: calm, muted, still
  const o = await make("emp", { geo: true, motion: true });
  await go(o, LANDING.emp, 700);
  await o.t.click("#check-in-btn"); await sleep(o.t, 900);
  await o.ctx.clock.setFixedTime(new Date(`${VIEW}T17:00:00+05:30`));
  await go(o, LANDING.emp, 700);
  await o.t.click("#check-out-btn"); await sleep(o.t, 900);
  const out = await banner(o.t);
  await SHOT(o.t, "B-out-1280-light");
  check("B6", "checked out (5:00 PM): calm, muted and still (no loop in the banner; the marker where the day stands)", out.state === "out" && out.running.filter((a) => a !== "b4-ripple").length === 0 && out.dotsAnim.every((a) => a === "none") && Math.abs(out.t - 450 / 540) < 0.002 && j(parse(out.stroke)) !== j(AMBER), j(out));
  await o.ctx.close();
  // the minute: the marker moves by transform, once a minute
  const mn = await make("emp", { install: true });
  await go(mn, LANDING.emp, 700);
  const before = await banner(mn.t);
  await mn.t.clock.runFor(61000); await sleep(mn.t, 100);
  const after = await banner(mn.t);
  const pct = (tx) => Number((/translateX\(([\d.]+)%\)/.exec(tx ?? "") ?? [])[1]);
  check("B7", "the marker moves once a minute, by transform only (one minute = 96/540 % of the banner's width)", Math.abs((pct(after.tx) - pct(before.tx)) - 96 / 540) < 0.002, j([before.tx, after.tx]));
  await mn.ctx.close();
  // reduced motion: the final state drawn, nothing moving, no ripple
  const r = await make("emp", { geo: true, motion: true, reduced: true });
  await go(r, LANDING.emp, 700);
  const rdue = await banner(r.t);
  await r.t.click("#check-in-btn"); await sleep(r.t, 300);
  const rin = await banner(r.t);
  const trans = await r.t.evaluate(() => getComputedStyle(document.querySelector("#dash-hello .b4-mark-x")).transitionDuration);
  check("B8", "under reduced motion nothing moves: no wave, no ripple, no glide; the arc, the marker and the state still drawn", rdue.state === "due" && rin.state === "in" && rin.running.length === 0 && rin.dotsAnim.every((a) => a === "none") && parseFloat(trans) === 0 && rin.arc, j({ rdue, rin, trans }));
  await r.ctx.close();
  // hero heights within the compact pins (190 at 1280, 360 at 412), contrast of the words in each state, light and dark
  const rows = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const h = await make("emp", { width, theme, geo: true });
    await go(h, LANDING.emp, 700);
    const read = async () => h.t.evaluate(() => {
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const p = (c) => { const x = String(c).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return x ? [x[1] * 255, x[2] * 255, x[3] * 255] : String(c).match(/[\d.]+/g).slice(0, 3).map(Number); };
      const hero = document.querySelector("#dash-hello"), a = lum(p(getComputedStyle(hero.querySelector("h1")).color)), b = lum(p(getComputedStyle(hero).backgroundColor));
      const height = hero.getBoundingClientRect().height, deco = hero.querySelector(".b4-deco"), next = deco?.nextSibling;
      deco?.remove(); const without = hero.getBoundingClientRect().height; if (deco) hero.insertBefore(deco, next);   // the drawing takes no room
      return { state: hero.dataset.banner, height: Math.round(height), same: height === without, ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 };
    });
    const s1 = await read(); await SHOT(h.t, `B-due-${width}-${theme}`);
    await h.t.click("#check-in-btn"); await sleep(h.t, 800);
    const s2 = await read(); await SHOT(h.t, `B-in-${width}-${theme}`);
    rows.push([width, theme, s1, s2]);
    await h.ctx.close();
  }
  check("B9", "no new height: the drawing takes no room in any state (the hero is as tall without it), and before a check-in the hero is within its pins (190 px at 1280, 360 at 412), light and dark",
    rows.every(([w, , a, b]) => a.same && b.same && a.height <= (w === 1280 ? 190 : 360)), j(rows));
  check("B10", "the greeting keeps 4.5:1 on the banner in each state, light and dark", rows.every(([, , a, b]) => a.ratio >= 4.5 && b.ratio >= 4.5), j(rows.map(([w, th, a, b]) => [w, th, a.ratio, b.ratio])));
  const css = fs.readFileSync(path.join(ROOT, "app", "src", "design", "rt4b.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const frames = [...css.matchAll(/@keyframes\s+(b4-[\w-]+|nb-[\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(([, name, body]) => [name, [...new Set([...body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]))]]);
  check("B11", "the banner's and the mark's motion is transform and opacity only", frames.length === 4 && frames.every(([, props]) => props.every((p) => p === "transform" || p === "opacity")), j(frames));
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