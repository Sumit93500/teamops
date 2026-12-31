// RT3's harness (bundled Chromium, headless): the last of the old look, the phone's tab strips and long emails, Nova clear of the page, the
// sidebar's fade once a session, ticket ids padded in the audit log, the gratuity-years setting, and the RULE 1 hook. Read by meaning
// (computed styles, attributes, boxes, what the stores hold), never by pixels.
// usage: node rt3.mjs <app dist> <repo root> <shots dir>   [ONLY=HLPOFAGVE]   env PORT (default 9978), HOOK (the hook script)
//   H  the RULE 1 hook blocks python -c and python - (Bash and PowerShell) and lets a script file run
//   L  every page, light and dark, as the first role that may open it: no white or old-blue surfaces, no old shadows, a StatusPill on every
//      request status, the shared tabs and tables, a Back control below the top level, the motion layer (documented exceptions below)
//   P  412: a tab strip that scrolls shows an edge fade where tabs wait and keeps the picked tab in view; a long email is cut, whole on tap
//   O  Nova: at 412 the button floats at the bottom right over a band under the content (RT4a; it sat in the top bar before); at 1280 its hint
//      shows only on hover or focus (Team leave's columns)
//   F  the sidebar's fade plays once a session, on the first paint; not on a reload or another page
//   A  the audit log shows a ticket id as HD-0001; the row itself keeps HD-1
//   G  the gratuity-years setting on Payroll inputs > Settlements (HR saves it; Finance reads it)
//   V  the eight RT2 screens and Team leave at 1280 and 412: no sideways scroll; nothing under Nova at 412; at 1280 the hint is hidden
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node rt3.mjs --fixture <repo root> <file>). Today is 17 December 2026 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-17";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105", ANANYA = "EMP-1017";
const LONG = "rohan.gupta.platform.engineering@northwind-technologies.example.in";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const NOW = Date.UTC(2026, 11, 17, 10, 0) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), HD = await imp("data/helpdesk.js");
  const must = (r, what) => { if (!r || r.ok === false) throw new Error(`${what}: ${r?.error}`); return r.record ?? r; };
  S.getAllUsers();
  const t = must(HD.createTicket(ROHAN, { category: "Benefits", subject: "Health cover", description: "Who is covered?" }, null, VIEW), "ticket");
  must(S.updateUser(AARAV, ROHAN, { email: LONG }), "long email");
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem), info: { ticket: t.id } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync, spawnSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "HLPOFAGVE";
const PORT = process.env.PORT ?? "9978";
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const j = JSON.stringify;

// ---------- H: the hook (no browser) ----------
if (ONLY.includes("H")) {
  console.log("\n--- H. The RULE 1 hook ---");
  // the hook is the workspace's (Target/.claude), outside the repo: found above the repo root, or named by HOOK; elsewhere (CI) H is skipped
  const up = (d) => [d, ...(path.dirname(d) !== d ? up(path.dirname(d)) : [])];
  const HOOK = process.env.HOOK ?? [...up(path.resolve(ROOT)), "C:/Users/ASUS/Desktop/Target"].map((d) => path.join(d, ".claude", "hooks", "rule1-python.cjs")).find((f) => fs.existsSync(f)) ?? null;
  const SETTINGS = HOOK && path.resolve(path.dirname(HOOK), "..", "settings.json");
  if (!HOOK) console.log("SKIP  H          the workspace's hook isn't on this machine (the repo doesn't carry it)");
  else {
    const P = "py" + "thon", run = (tool, command) => spawnSync(process.execPath, [HOOK], { input: j({ tool_name: tool, tool_input: { command } }), encoding: "utf8" });
    const blocked = [["Bash", `${P} -c "print(1)"`], ["PowerShell", `${P} -c 'import os'`], ["Bash", `${P}3 -c "x"`], ["Bash", `py -c "x"`], ["Bash", `echo 1 | ${P} -`], ["Bash", `cat a.py | ${P} - arg`],
      ["Bash", `cd x && ${P} -I -c "x"`], ["PowerShell", `${P}.exe -c "x"`], ["Bash", `${P} - <<'EOF'\nprint(1)\nEOF`]];
    const allowed = [["Bash", `${P} tools/run-tests.py --react`], ["PowerShell", `${P} notes/rt3-wip/scripts/rt3gaterun.py only=py2`], ["Bash", "node -c x.js"], ["Bash", "git commit -m 'python-config'"], ["Read", `${P} -c "x"`], ["Bash", `${P} -m pip --version`]];
    const b = blocked.map(([tool, c]) => { const r = run(tool, c); return [c, r.status, /RULE 1: write a script file, never python -c or python -/.test(r.stderr)]; });
    const a = allowed.map(([tool, c]) => [c, run(tool, c).status]);
    check("H1", `blocked with exit 2 and the RULE 1 message: ${b.length} commands (-c, - as stdin, python3, py, .exe, Bash and PowerShell)`, b.every(([, s, m]) => s === 2 && m), j(b.filter(([, s, m]) => s !== 2 || !m)));
    check("H2", `let through: a script file, node -c, a word that only looks like it, another tool, python -m (${a.length})`, a.every(([, s]) => s === 0), j(a.filter(([, s]) => s !== 0)));
    const st = JSON.parse(fs.readFileSync(SETTINGS, "utf8")), hooks = st.hooks?.PreToolUse ?? [];
    check("H3", "settings.json runs it before Bash and PowerShell, with node", hooks.some((h) => /Bash/.test(h.matcher) && /PowerShell/.test(h.matcher) && h.hooks.some((x) => x.type === "command" && /^node /.test(x.command) && x.command.includes("rule1-python.cjs"))), j(hooks));
  }
}

// FIN (25): the forms guard by class: no page's own rule on the sheet or the field (border, height, padding, overflow, background), every
// <Modal> with its actions in the fixed footer (forms-guard.mjs, also finr.mjs F25)
if (ONLY.includes("H")) {
  const G = await import(new URL("file:///" + path.join(HERE, "forms-guard.mjs").replace(/\\/g, "/")).href);
  const src = path.join(ROOT, "app", "src");
  const ov = G.privateOverrides(src), nf = G.modalsWithoutFooter(src);
  check("H4", "FIN: no private override of the sheet or the field, and every <Modal> has its fixed footer", ov.length === 0 && nf.length === 0, j({ ov, nf }));
}

const needsBrowser = /[LPOFAGVE]/.test(ONLY);
if (!needsBrowser) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(failed ? 1 : 0); }
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-rt3.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Ananya Iyer", ANANYA], arjun: ["Arjun Kapoor", ARJUN] };
const HOME = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", mgr: "dashboard/employee.html", emp: "dashboard/employee.html", arjun: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = false) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
async function make(who, { width = 1280, theme = "light", motion = false, seed = true } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T15:00:00+05:30`));
  await ctx.addInitScript(([th, st, l, id, seed]) => {
    if (localStorage.getItem("rt3:seeded")) return;
    localStorage.clear();
    if (seed) for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("rt3:seeded", "1");
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 }));
    localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th }));
  }, [theme, FX.store, ...WHO[who], seed]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  return { ctx, t, who, theme, width };
}
async function go(n, page) { await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500); }

// ---------- L: the look audit ----------
// Documented exceptions (docs/design.md, RT3): colours that ARE the design's tokens, and the shared components the scan can't tell from own ones.
const EXCEPT = {
  B: [[/rgb\((29, 78, 216|30, 64, 175)\)/, "the approvals domain colour (--dom-approvals, --dom-approvals-ink)"], [/acc__dot bg rgb\(36, 87, 245\)/, "the Ocean accent's own swatch"], [/ds-donut__dot bg rgb\(36, 87, 245\)/, "a chart series' key: a DonutList row's dot in the validated series blue (ROUNDC, block 3)"],
    [/swatch--(admin|emp) bg/, "a role's own swatch"], [/avatar--xl color rgb\(79, 70, 229\)/, "the Admin role's colour on the profile avatar"]],
  P: [[/#assets-table.* "Expired"/, "an asset's warranty state, not a request's status"]],
  X: [[/rs-grid/, "the roster's day grid"], [/ds-chart__table/, "a chart's own table"], [/pf-table/, "the profile's label-and-value list"]],
  U: [[/^(ds-segmented__option|ds-chart__toggle|pagination__btn( is-active)?|sel-button|acc__swatch|cd-layer|cd-cell__btn|cd-org__toggle|md-card|status-chip|ap-chip|tx-btn|tx-chip|tx-check|otab__|otabs__more|otabs-pop__|otabs-menu__|sidebar__brand|sidebar__user-|cb-send|cb-link|cb-quick__chip|cb-banner__close)/, "a shared component's own control"]],   // RT4b: tx-btn, tx-chip: the shared Table's Filters, Export and filter chips; ROUNDB: tx-check (Columns), the open-page tabs, the sidebar's head and user card, the celebrations; ROUNDC: otabs-menu__ (a tab's own menu)
};
const scan = (light) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05; };
  const desc = (e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${[...e.classList].slice(0, 3).map((c) => "." + c).join("")}`;
  const where = (e) => { const p = e.closest("[id], .sidebar, .topbar, .nova-launch, .nova-panel"); return p && p !== e ? `${desc(p)} > ${desc(e)}` : desc(e); };
  const rgba = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const OLD = [[36, 87, 245], [27, 69, 214], [227, 235, 255], [79, 70, 229], [99, 102, 241], [67, 56, 202], [37, 99, 235], [59, 130, 246], [29, 78, 216], [30, 64, 175]];
  const near = (c, o) => c && Math.abs(c[0] - o[0]) + Math.abs(c[1] - o[1]) + Math.abs(c[2] - o[2]) <= 6 && c[3] > 0.3;
  const layers = (s) => (s && s !== "none" ? s.split(/,(?![^(]*\))/).map((x) => x.trim()) : []);
  const probe = document.createElement("div"); document.body.appendChild(probe);
  const tok = new Set();
  for (const v of ["--ds-elev-1", "--ds-elev-2", "--ds-elev-3", "--ds-shadow-1", "--ds-shadow-2", "--ds-shadow-float", "--ds-shadow-lift", "--ds-shadow-accent", "--ds-elev-accent"]) { probe.style.boxShadow = `var(${v})`; layers(getComputedStyle(probe).boxShadow).forEach((l) => tok.add(l)); }
  probe.remove();
  const blur = (l) => { const nums = l.replace(/rgba?\([^)]*\)/, "").match(/-?[\d.]+px/g) ?? []; return Number.parseFloat(nums[2] ?? "0"); };
  const f = { W: [], B: [], S: [], P: [], T: [], X: [], U: [] };
  // RD1 (design-ref): the card surface is white in light mode (--card #fff); a white surface is flagged only where --card isn't white
  const cardWhite = /^#fff(fff)?$/i.test(getComputedStyle(document.documentElement).getPropertyValue("--card").trim());
  for (const e of [...document.querySelectorAll("body *")].filter((x) => !x.closest("svg") && vis(x))) {
    const s = getComputedStyle(e), bg = rgba(s.backgroundColor);
    if (!cardWhite && bg && bg[0] === 255 && bg[1] === 255 && bg[2] === 255 && bg[3] >= 0.9) f.W.push(where(e));
    for (const [k, v, w] of [["color", s.color, 1], ["bg", s.backgroundColor, 1], ["border-top", s.borderTopColor, s.borderTopWidth], ["border-right", s.borderRightColor, s.borderRightWidth], ["border-bottom", s.borderBottomColor, s.borderBottomWidth], ["border-left", s.borderLeftColor, s.borderLeftWidth]]) {
      if (k.startsWith("border") && Number.parseFloat(w) === 0) continue;
      const c = rgba(v); if (OLD.some((o) => near(c, o))) f.B.push(`${where(e)} ${k} ${v}`);
    }
    for (const l of layers(s.boxShadow)) {
      if (blur(l) <= 1 || tok.has(l) || /inset/.test(l)) continue;
      const c = rgba(l); if (!c) continue;
      if ((light && c[2] >= c[0] && Math.max(c[0], c[1], c[2]) < 140) || OLD.some((o) => near([c[0], c[1], c[2], 1], o))) f.S.push(`${where(e)}: ${l}`);
    }
  }
  const WORD = /^(Pending|Approved|Denied|Rejected|Declined|Withdrawn|Cancelled|Expired|In review|Waiting)$/;
  for (const e of document.querySelectorAll("#main td, #main .badge, #main .pill, #main [class*='pill'], #main [class*='badge'], #main [class*='status']")) {
    if (!vis(e) || e.closest(".status-pill, select, option, button, [role=tab], .filter, .chip, .ds-chip, th")) continue;
    const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (WORD.test(t)) f.P.push(`${where(e)} "${t}"`);
  }
  for (const e of document.querySelectorAll("#main [role=tablist]")) if (vis(e) && !e.classList.contains("tabs")) f.T.push(where(e));
  for (const e of document.querySelectorAll("#main table")) if (vis(e) && !e.classList.contains("table")) f.X.push(where(e));
  const SHARED = /(^|\s)(ds-btn|btn|tabs__tab|icon-btn|ds-icon-btn|m-press|stat__open|bell-feed__chip)(\s|$|--)/;   // FIN: the number that opens its rows, the bell's chips
  for (const e of document.querySelectorAll("#main button, #main a[role=button]")) {
    if (!vis(e) || SHARED.test(e.className)) continue;
    const s = getComputedStyle(e), bg = rgba(s.backgroundColor);
    if ((bg && bg[3] > 0.05) || Number.parseFloat(s.borderTopWidth) > 0) f.U.push(e.className || "(no class)");
  }
  const back = Boolean([...document.querySelectorAll("#main [data-back-link]")].find(vis));
  const first = document.querySelector(".content")?.firstElementChild;
  for (const k of Object.keys(f)) f[k] = [...new Set(f[k])];
  return { f, back, motion: first ? getComputedStyle(first).animationName : "(no .content)" };
};
if (ONLY.includes("L")) {
  console.log("\n--- L. The look audit: every page, light and dark ---");
  const left = [], keep = [], noBack = [], noMotion = [], used = new Set();
  let pagesSeen = 0;
  for (const theme of ["light", "dark"]) {
    const ctxs = {};
    for (const who of ["admin", "hr", "fin", "mgr", "emp"]) { ctxs[who] = await make(who, { theme, motion: true, seed: false }); await go(ctxs[who], HOME[who]); }
    let pages = await ctxs.admin.t.evaluate(() => (window.__officeosPages?.() ?? []).map((p) => ({ page: p.page, top: Boolean(p.top) })));
    pages = pages.filter((p) => !/^errors\/|^auth\//.test(p.page));
    pagesSeen = Math.max(pagesSeen, pages.length);
    for (const { page, top } of pages) {
      for (const who of Object.keys(ctxs)) {
        const { t } = ctxs[who];
        await t.goto(N + "/pages/" + page); await t.waitForLoadState("load"); await t.waitForTimeout(250);
        const here = await t.evaluate(() => location.pathname.replace("/pages/", ""));
        if (/^errors\/|^auth\//.test(here)) continue;
        if (here !== page.split("?")[0]) break;
        await t.waitForTimeout(450);
        const r = await t.evaluate(scan, theme === "light");
        for (const [cat, items] of Object.entries(r.f)) for (const it of items) {
          const ex = (EXCEPT[cat] ?? []).find(([re]) => re.test(it));
          if (ex) { keep.push(`${cat} ${it}`); used.add(ex[1]); } else left.push(`${theme} ${page} (${who}) ${cat}: ${it}`);
        }
        if (!top && !r.back) noBack.push(`${theme} ${page}`);
        if (!r.motion || r.motion === "none") noMotion.push(`${theme} ${page}`);
        break;
      }
    }
    for (const n of Object.values(ctxs)) await n.ctx.close();
  }
  check("L1", `every page (${pagesSeen}), light and dark: no white surface, old blue, old shadow, bare status, own tabs or tables, own button styles`, pagesSeen > 100 && left.length === 0, j(left.slice(0, 12)));
  check("L2", "below the top level every page has a Back control", noBack.length === 0, j(noBack));
  check("L3", "every page enters with the motion layer", noMotion.length === 0, j(noMotion));
  console.log(`      kept as the design's own (${keep.length} hits): ${[...used].join("; ")}`);
}

// ---------- P: the phone's tab strips and a long email ----------
if (ONLY.includes("P")) {
  console.log("\n--- P. 412: tab strips and a long email ---");
  // the strips that scroll at 412 (rt3strips.mjs over every page and role): My to-do's and My requests' tabs (in the page), the account pages' tabs (links)
  const strips = [];
  const STRIP = "#main .tabs, #main [role=tablist]";
  for (const [who, page, inPage] of [["admin", "tasks/my-todo.html", true], ["emp", "requests/my-requests.html", true], ["emp", "account/my-profile.html", false], ["emp", "account/notifications.html", false], ["hr", "attendance/team-attendance.html", true]]) {
    const n = await make(who, { width: 412 }); await go(n, page);
    const r = await n.t.evaluate(async ([sel, inPage]) => {
      const s = [...document.querySelectorAll(sel)].find((x) => x.scrollWidth > x.clientWidth + 1), wait = () => new Promise((ok) => setTimeout(ok, 350));
      if (!s) return null;
      const st = getComputedStyle(s), max = s.scrollWidth - s.clientWidth, sides = () => [s.hasAttribute("data-more-start"), s.hasAttribute("data-more-end")];
      const inside = (t) => { const a = s.getBoundingClientRect(), b = t.getBoundingClientRect(); return b.left >= a.left - 1 && b.right <= a.right + 1; };
      const pickedTab = () => s.querySelector('[aria-selected="true"], .is-active, [aria-current="page"]');
      const load = { sides: sides(), atLeft: s.scrollLeft, max, mask: st.maskImage || st.webkitMaskImage || "none", picked: pickedTab() ? inside(pickedTab()) : null };
      s.scrollLeft = max; await wait(); const end = sides();
      s.scrollLeft = 0; await wait(); const start = sides();
      let click = null;
      if (inPage) { const tabs = [...s.querySelectorAll('[role="tab"], .tabs__tab')], last = tabs.at(-1), y = window.scrollY; last.click(); await wait(); await wait(); click = { shown: inside(last), picked: last.getAttribute("aria-selected") === "true" || last.classList.contains("is-active"), still: Math.abs(window.scrollY - y) < 2 }; }
      return { load, end, start, click };
    }, [STRIP, inPage]);
    strips.push({ page, inPage, r });
    if (page === "requests/my-requests.html") await SHOT(n.t, "p-strip-412");
    await n.ctx.close();
  }
  const fadeOk = (x) => x.r && x.r.load.mask !== "none" && x.r.load.sides[0] === x.r.load.atLeft > 1 && x.r.load.sides[1] === x.r.load.atLeft < x.r.load.max - 1 && x.r.end[0] && !x.r.end[1] && !x.r.start[0] && x.r.start[1];
  check("P1", `412: every strip that scrolls (${strips.length}: My to-do, My requests, the account tabs, Team attendance's status pills) fades on the side where more tabs wait, and only there`, strips.length === 5 && strips.every(fadeOk), j(strips));
  check("P2", "412: the picked tab is in the strip on load (Notifications, the last account tab) and after a press (the strip moves, the page doesn't)", strips.every((x) => x.r && x.r.load.picked !== false && (!x.inPage || (x.r.click.shown && x.r.click.picked && x.r.click.still))) && strips[3].r?.load.sides[0] === true, j(strips.map((x) => [x.page, x.r?.load.picked, x.r?.click])));
  // a pill group (Team attendance's and Regularization's status filters) stays one line on a phone, never a tall wrapped blob
  const rows = [];
  for (const page of ["attendance/team-attendance.html", "attendance/regularization.html", "leave/leave-approvals.html", "requests/approvals-inbox.html"]) {
    const m = await make("hr", { width: 412 }); await go(m, page);
    rows.push([page, await m.t.evaluate(() => { const s = document.querySelector("#main .tabs--pill"); if (!s) return null; const t = s.querySelector(".tabs__tab"); return { h: Math.round(s.getBoundingClientRect().height), tab: Math.round(t.getBoundingClientRect().height), tops: new Set([...s.querySelectorAll(".tabs__tab")].map((x) => Math.round(x.getBoundingClientRect().top))).size }; })]);
    await m.ctx.close();
  }
  check("P4", "412: the status pills (Team attendance, Regularization, Leave approvals, Approvals) stay on one line (they scroll, never wrap)", rows.every(([, r]) => r && r.tops === 1 && r.h <= r.tab + 12), j(rows));
  const n = await make("admin", { width: 412 }); await go(n, "users/users-list.html");
  const box = () => n.t.evaluate((long) => { const e = [...document.querySelectorAll("#main .ds-person__sub")].find((x) => x.textContent.trim() === long); if (!e) return null; const card = e.closest("tr, li, .card, .ds-card, article") ?? e.parentElement; const a = e.getBoundingClientRect(), c = card.getBoundingClientRect();
    return { cut: e.scrollWidth > e.clientWidth + 1, inside: a.right <= c.right + 1 && a.left >= c.left - 1, title: e.getAttribute("title"), full: e.classList.contains("is-full"), lines: Math.round(a.height), sideways: document.scrollingElement.scrollWidth > window.innerWidth + 1 }; }, LONG);
  const before = await box();
  await n.t.locator("#main .ds-person__sub", { hasText: LONG }).first().tap().catch(() => {}); await sleep(n.t, 300);
  const after = await box();
  await SHOT(n.t, "p-email-412");
  check("P3", "412: a long email is cut inside its card with the whole of it in the title; a tap shows it whole, wrapped, still inside", Boolean(before) && before.cut && before.inside && before.title === LONG && !before.sideways && Boolean(after) && after.full && !after.cut && after.inside && after.lines > before.lines && !after.sideways, j({ before, after }));
  await n.ctx.close();
}

// ---------- O: Nova clear of the page ----------
const under = (t) => t.evaluate(() => {
  const fab = document.querySelector(".nova-launch .nova-fab"); if (!fab) return { fab: null };
  const r = fab.getBoundingClientRect(), hit = [];
  // the button lives in the sticky top bar: what scrolls under the bar is hidden by the bar, so only the bar's own things can be covered
  for (const e of document.querySelectorAll(".topbar *")) {
    if (e.closest(".nova-launch") || e.children.length > 0 && !/^(BUTTON|A|INPUT|SELECT|TH|TD)$/.test(e.tagName)) continue;
    const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) < 0.05) continue;
    if (!(e.textContent.trim() || /^(BUTTON|A|INPUT|SELECT|IMG)$/.test(e.tagName))) continue;
    const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    if (b.left < r.right - 1 && b.right > r.left + 1 && b.top < r.bottom - 1 && b.bottom > r.top + 1) hit.push(`${e.tagName.toLowerCase()}.${[...e.classList].slice(0, 2).join(".")} "${e.textContent.trim().slice(0, 30)}"`);
  }
  const bar = document.querySelector(".topbar").getBoundingClientRect();
  return { fab: [Math.round(r.left), Math.round(r.top), Math.round(r.width)], inBar: r.top >= bar.top - 1 && r.bottom <= bar.bottom + 1 && r.right <= window.innerWidth, hit };
});
// RT4a: what a person could press in the page under the (floating) Nova button
const endHit = (t) => t.evaluate(() => {
  const f = document.querySelector(".nova-launch .nova-fab").getBoundingClientRect();
  return [...document.querySelectorAll('#main a[href], #main button, #main input, #main select, #main textarea, #main summary, #main [role="button"], #main [role="tab"]')].filter((e) => {
    const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && b.width > 1 && b.height > 1 && b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top; }).map((e) => e.textContent.trim().slice(0, 24));
});
const hint = (t) => t.evaluate(() => { const l = document.querySelector(".nova-launch__label"); if (!l) return { label: false }; const s = getComputedStyle(l), b = l.getBoundingClientRect();
  const hit = [...document.querySelectorAll("#main th, #main td")].filter((e) => { const c = e.getBoundingClientRect(); return s.visibility !== "hidden" && Number(s.opacity) > 0.05 && c.left < b.right && c.right > b.left && c.top < b.bottom && c.bottom > b.top; }).map((e) => e.textContent.trim().slice(0, 24));
  return { label: true, shown: s.visibility !== "hidden" && Number(s.opacity) > 0.05, hit }; });
if (ONLY.includes("O")) {
  console.log("\n--- O. Nova ---");
  const p = await make("hr", { width: 412 }); await go(p, "leave/team-leave.html");
  // RT4a: on a phone Nova floats at the bottom right (56 px) above the safe area, out of the top bar; an 88 px band under the content (screen
  // only) keeps the end of every page clear of it
  const spot = () => p.t.evaluate(() => {
    const f = document.querySelector(".nova-launch .nova-fab").getBoundingClientRect(), bar = document.querySelector(".topbar").getBoundingClientRect();
    const hit = [...document.querySelectorAll('#main a[href], #main button, #main input, #main select, #main textarea, #main summary, #main [role="button"], #main [role="tab"]')].filter((e) => {
      const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && b.width > 1 && b.height > 1 && b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top; }).map((e) => e.textContent.trim().slice(0, 24));
    return { w: Math.round(f.width), right: Math.round(document.documentElement.clientWidth - f.right), bottom: Math.round(window.innerHeight - f.bottom), inBar: f.top < bar.bottom && f.bottom > bar.top,
      band: getComputedStyle(document.querySelector(".main > .content")).paddingBottom, hit };
  });
  const top = await spot();
  await p.t.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight)); await sleep(p.t, 300);
  const scrolled = await spot();
  check("O1", "412 (RT4a): the Nova button floats at the bottom right (40 px on the phone, out of the top bar) over an 88 px band; scrolled to the end nothing to press is under it",
    top.w >= 40 && top.w <= 44 /* RD2 (addendum 4): smaller on the phone; was 56; POLISH-1: 44 at rest, 40 while scrolled */ && !top.inBar && top.right >= 8 && top.bottom >= 8 && parseInt(top.band, 10) >= 88 /* POLISH-2: at least the 88 px band (the rule is that nothing is under it) */ && !scrolled.inBar && scrolled.hit.length === 0, j({ top, scrolled }));
  await p.t.click(".topbar__menu-toggle:visible, #bottom-more:visible" /* RD1: under 640 px the bottom bar's More opens the menu */); await sleep(p.t, 500);
  check("O2", "412: the drawer hides it while open", await p.t.evaluate(() => getComputedStyle(document.querySelector(".nova-launch")).visibility === "hidden"));
  await SHOT(p.t, "o-nova-412"); await p.ctx.close();
  const d = await make("hr", { width: 1280 }); await go(d, "leave/team-leave.html");
  await d.t.evaluate(() => document.querySelector("#team-balances")?.scrollIntoView({ block: "end" })); await sleep(d.t, 400);
  const quiet = await hint(d.t);
  await d.t.hover(".nova-launch .nova-fab"); await sleep(d.t, 400);
  const hovered = await hint(d.t);
  await d.t.mouse.move(400, 300); await d.t.keyboard.press("Tab"); await sleep(d.t, 200);
  check("O3", "1280: the Ask Nova hint is hidden over Team leave's Work from home column; it shows on hover, beside the button", !quiet.label || (!quiet.shown && quiet.hit.length === 0 && hovered.shown), j({ quiet, hovered }));
  await d.ctx.close();
  // the reserved band (Sumit's ruling): above the phone layout the orb keeps floating, and scrolled to the end nothing a person can press is under it
  const ends = [];
  for (const [who, page] of [["admin", "system/audit-log.html"], ["hr", "leave/team-leave.html"], ["admin", "users/users-list.html"]]) {
    const m = await make(who, { width: 1280 }); await go(m, page);
    await m.t.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight)); await sleep(m.t, 400);
    ends.push([page, await m.t.evaluate(() => {
      const fab = document.querySelector(".nova-launch .nova-fab"); if (!fab) return { fab: null };
      const r = fab.getBoundingClientRect(), main = document.querySelector("#main");
      const hit = [...main.querySelectorAll('a[href], button, input, select, textarea, summary, [role="button"], [role="tab"], [tabindex]:not([tabindex="-1"])')].filter((e) => {
        const s = getComputedStyle(e), b = e.getBoundingClientRect();
        return s.visibility !== "hidden" && s.display !== "none" && b.width > 1 && b.height > 1 && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
      }).map((e) => `${e.tagName.toLowerCase()} "${(e.textContent || e.value || "").trim().slice(0, 24)}"`);
      return { fab: [Math.round(r.left), Math.round(r.top), Math.round(r.width)], floating: getComputedStyle(fab.closest(".nova-launch")).bottom !== "auto", band: getComputedStyle(main).paddingBottom, scrolls: document.scrollingElement.scrollHeight > window.innerHeight, hit };
    })]);
    await m.ctx.close();
  }
  check("O4", "1280: the orb still floats at the bottom right, and scrolled to the end nothing interactive on the Audit log, Team leave or Users is under it (the 72 px band under the content)", ends.every(([, x]) => x.fab && x.floating && parseInt(x.band, 10) >= 72 /* POLISH-2: 108 px since POLISH-1 */ && x.hit.length === 0), j(ends));
}

// ---------- F: the sidebar's fade once a session ----------
if (ONLY.includes("F")) {
  console.log("\n--- F. The sidebar's fade ---");
  const n = await make("admin", { width: 1280, motion: true });
  // counted from the document's start (the root element isn't there yet when this runs, so the document is watched)
  await n.ctx.addInitScript(() => { window.__fades = 0; new MutationObserver((l) => { for (const m of l) if (m.target === document.documentElement && m.target.hasAttribute("data-nav-fade")) window.__fades += 1; }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-nav-fade"] }); });
  const anim = () => n.t.evaluate(() => ({ fades: window.__fades, on: document.documentElement.hasAttribute("data-nav-fade"), item: getComputedStyle(document.querySelector(".sidebar .nav__item")).animationName, key: sessionStorage.getItem("officeos:nav-faded") }));
  await n.t.goto(N + "/pages/dashboard/admin.html"); await n.t.waitForLoadState("load");
  await sleep(n.t, 900); const after1 = await anim();
  await n.t.evaluate(() => { window.__fades = 0; });
  await n.t.evaluate(() => [...document.querySelectorAll('#sidebar__nav a[href$="approvals-inbox.html"]')][0].click()); /* POLISH-2: the link may stand in the rail's flyout */ await sleep(n.t, 700); const page2 = await anim();
  await n.t.reload(); await n.t.waitForLoadState("load"); await sleep(n.t, 200); const reload = await anim();
  check("F1", "the first paint of a session marks the fade once, and it is over in under a second", after1.fades === 1 && !after1.on && after1.key === "1" && after1.item === "none", j(after1));
  check("F2", "another page and a reload in the same session: no fade (the labels don't animate)", page2.fades === 0 && reload.fades === 0 && page2.item === "none" && reload.item === "none", j({ page2, reload }));
  await n.ctx.close();
}

// ---------- A: ticket ids in the audit log ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. Ticket ids in the audit log ---");
  const n = await make("admin"); await go(n, "system/audit-log.html");
  const id = FX.info.ticket, label = `HD-${id.slice(3).padStart(4, "0")}`;
  const shown = await n.t.evaluate(() => [...document.querySelectorAll('#al-table tr[data-kind="helpdesk-ticket-raised"] .al-detail')].map((e) => e.textContent.trim()));
  const kept = ((await store(n.t, "audit-trail"))?.events ?? []).filter((e) => e.kind === "helpdesk-ticket-raised").map((e) => e.detail);
  await n.t.locator('#al-table tr[data-kind="helpdesk-ticket-raised"] .al-open').first().click(); await sleep(n.t, 400);
  const panel = await n.t.evaluate(() => document.querySelector("#al-panel .al-detail--full")?.textContent.trim() ?? "");
  check("A1", `the audit log shows the ticket as ${label}, in the row and its panel`, shown.length === 1 && shown[0] === `${label}: Benefits` && panel === `${label}: Benefits`, j({ shown, panel }));
  check("A2", `the stored row keeps ${id}`, kept.length === 1 && kept[0] === `${id}: Benefits`, j(kept));
  await n.ctx.close();
}

// ---------- G: the gratuity-years setting ----------
if (ONLY.includes("G")) {
  console.log("\n--- G. Gratuity years ---");
  const n = await make("hr"); await go(n, "payroll/payroll-inputs.html?tab=settlements");
  const read = () => n.t.evaluate(() => ({ card: Boolean(document.getElementById("gratuity-years-card")), options: [...document.querySelectorAll('input[name="gratuity-years"]')].map((i) => [i.value, i.checked, i.closest("label").textContent.trim()]),
    save: document.getElementById("gratuity-years-save")?.disabled ?? null }));
  const a = await read();
  check("G1", "HR sees the setting: Act rule (default) chosen, Completed years only offered, Save off until a change", a.card && j(a.options) === j([["act", true, "Act rule (default)"], ["completed", false, "Completed years only"]]) && a.save === true, j(a));
  await n.t.locator('input[name="gratuity-years"][value="completed"]').check(); await n.t.locator("#gratuity-years-save").click(); await sleep(n.t, 500);
  const b = await read(), box = await store(n.t, "settlements");
  check("G2", "saved: Completed years only is the rule; the settlements store keeps it; one audit row", b.options[1][1] && box?.gratuityYears === "completed" && ((await store(n.t, "audit-trail"))?.events ?? []).filter((e) => e.kind === "settlement-setting-changed" && /Gratuity years/.test(e.detail)).length === 1, j({ b, g: box?.gratuityYears }));
  await SHOT(n.t, "g-gratuity", true); await n.ctx.close();
}

// ---------- V: the eight RT2 screens and Team leave, 1280 and 412 ----------
if (ONLY.includes("V")) {
  console.log("\n--- V. Overlap: eight screens and Team leave ---");
  const EIGHT = [["fin", "payroll/payroll-run.html"], ["hr", "requests/approvals-inbox.html"], ["admin", "system/settings.html"], ["admin", "reports/reports.html"], ["hr", "helpdesk/queue.html"],
    ["emp", "engagement/engagement.html"], ["admin", "users/user-profile.html?id=EMP-1017"], ["emp", "requests/my-requests.html"], ["hr", "leave/team-leave.html"]];
  for (const width of [1280, 412]) {
    const bad = [];
    for (const [who, page] of EIGHT) {
      const n = await make(who, { width }); await go(n, page);
      const side = await n.t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
      if (width === 412) {
        // RT4a: Nova floats at the bottom right on a phone: out of the top bar, and scrolled to the end nothing in the page under it
        const u = await under(n.t); await n.t.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight)); await sleep(n.t, 300); const v = await under(n.t); const w = await endHit(n.t);
        if (side || u.inBar || v.inBar || w.length) bad.push([page, side, u, v, w]);
      } else {
        const h = await hint(n.t);
        if (side || (h.label && (h.shown || h.hit.length))) bad.push([page, side, h]);
      }
      await n.ctx.close();
    }
    check(`V-${width}`, `${width}: the eight RT2 screens and Team leave: no sideways scroll; ${width === 412 ? "Nova out of the top bar, and nothing to press under it at the end (RT4a)" : "the hint hidden until hover"}`, bad.length === 0, j(bad));
  }
}

if (ONLY.includes("E")) check("E1", "no page or console error", errs.length === 0, j(errs.slice(0, 6)));
await browser.close();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);