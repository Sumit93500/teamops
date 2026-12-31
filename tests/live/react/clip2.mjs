// Round C fixes: nothing clipped inside a word at a laptop width (design/roundb.css the sidebar's head and the banner's greeting row, docs/design.md),
// read on the real pages (bundled Chromium, headless).
// usage: node clip2.mjs <app dist> <repo root> <shots dir>   [ONLY=SGWXE]   [REPORT=1 prints every finding of the sweep and fails nothing]
//   S  the sidebar's head, for every role (Admin, HR, Finance, Manager, Employee, and a made-up longest label) at 900, 1024, 1100, 1280, 1618 and 1920,
//      light and dark, open and the rail: the product's name on ONE line and whole (no word broken, no ellipsis), the role chip whole beside it or
//      under it (never over the toggle), nothing wider than the sidebar; the rail shows the mark only
//   G  the dashboard's greeting at 1024 (and 900, 1100, 1280): the longest festival greeting ("Happy Janmashtami, Priya") and the plain one,
//      whole (nothing cut off; it wraps to a second line or the worked time moves under it first), the banner no taller than ci3 allows
//      (at 1280 and 412 its height is the same as before), the worked time not over the greeting
//   W  the sweep: every dashboard, Approvals, Directory, Audit log, Reports, Settings, Help, My attendance, My leave and Payslips as each of the
//      five roles at 900, 1024, 1100, 1280 and 1618: no text clipped by an overflow:hidden box that is not an ellipsis (a word cut in the
//      middle), no element wider than its card, no sideways scroll of the page; the list of what is intentional is INTENT below
//   X  the screens: the sidebar's head per role (6) light and dark, the banner at 1024 and 900 on Janmashtami light and dark (16)
//   E  no page or console error
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "SGWXE";
const REPORT = Boolean(process.env.REPORT);
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], mgr: ["Sneha Rao", "EMP-1029"], emp: ["Arjun Kapoor", "EMP-1105"] };
const ROLES = Object.keys(WHO);
const DASH = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", mgr: "dashboard/employee.html", emp: "dashboard/employee.html" };
const WIDTHS = [900, 1024, 1100, 1280, 1618];
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { if (REPORT) return; cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 1200)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);

// who, a date (the real clock is faked to it), a width, a theme, the sidebar open or the rail, a made-up longest role label
async function make(who, { width = 1280, theme = "light", clock = "2026-09-28T10:00:00+05:30", side = "expanded", customLabel = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(clock));
  await ctx.addInitScript(([w, th, sd, fest]) => {
    if (sessionStorage.getItem("clip2:seeded")) return;
    sessionStorage.setItem("clip2:seeded", "1"); localStorage.clear();
    localStorage.setItem("officeos:theme", JSON.stringify(th));
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 }));
    localStorage.setItem("officeos:sidebar", JSON.stringify(sd));
    localStorage.setItem("officeos:festival-themes", JSON.stringify(fest));
  }, [WHO[who], theme, side, { version: 1, all: true, off: [] }]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  return { ctx, t, who };
}
async function go(n, page, ms = 450) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms);
  if (customLabel(n)) await n.t.evaluate((l) => { const e = document.querySelector("#sidebar-role"); if (e) e.textContent = l; }, customLabel(n));
}
const customLabel = (n) => n.custom ?? null;
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1);

// ---------------------------------------------------------------- the sidebar's head ----------------------------------------------------------------
const headOf = (t) => t.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left * 10) / 10, y: Math.round(b.top * 10) / 10, r: Math.round(b.right * 10) / 10, b: Math.round(b.bottom * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 }; };
  const sb = document.querySelector("#sidebar"), nm = document.querySelector(".sidebar__brand-name"), role = document.querySelector("#sidebar-role"), tg = document.querySelector("#sidebar-toggle"), head = document.querySelector(".sidebar__head");
  // the name's lines: the top of every character box (a broken word shows as a second line)
  const lines = (e) => { if (!e) return null; const tops = new Set(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { for (let i = 0; i < n.length; i++) { const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const b = rg.getBoundingClientRect(); if (b.width) tops.add(Math.round(b.top)); } } return tops.size; };
  const shown = (e) => (e ? getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0 : false);
  return { sb: r(sb), name: r(nm), nameText: nm?.textContent ?? null, nameLines: shown(nm) ? lines(nm) : 0, nameShown: shown(nm), nameClip: nm ? nm.scrollWidth > nm.clientWidth + 1 : false, nameEllipsis: nm ? getComputedStyle(nm).textOverflow : null,
    role: r(role), roleShown: shown(role), roleText: role?.textContent ?? null, roleClip: role ? role.scrollWidth > role.clientWidth + 1 : false, toggle: r(tg), toggleShown: shown(tg), head: r(head), wide: document.documentElement.hasAttribute("data-nav-wide"),
    mark: r(document.querySelector(".sidebar__brand .sidebar__logo"))   /* RD1: the company's mark (design-ref), was the product's .office-mark */, over: sb ? sb.scrollWidth > sb.clientWidth + 1 : false };
});
const COMPANY = "Northwind Technologies";   // RD1: the sidebar's head shows the company's short name (design-ref), not the product
const LONGEST = "Senior Finance Controller";   // a made-up role label longer than any the app has

async function sectionS() {
  const bad = [], rows = [];
  for (const theme of ["light", "dark"]) {
    for (const side of ["expanded", "collapsed"]) {
      for (const who of [...ROLES, "longest"]) {
        const n = await make(who === "longest" ? "hr" : who, { theme, side });
        if (who === "longest") n.custom = LONGEST;
        for (const w of [900, 1024, 1100, 1280, 1618, 1920]) {
          await n.t.setViewportSize({ width: w, height: 900 });
          await go(n, DASH[who === "longest" ? "hr" : who], 250);
          const h = await headOf(n.t); rows.push([theme, side, who, w, h]);
          const tag = `${theme}/${side}/${who}/${w}`;
          if (h.wide) {
            if (!h.nameShown || h.nameLines < 1 || h.nameLines > 2 || h.nameClip || h.nameText !== COMPANY)   /* RD1: the company's name, whole on one or two lines (was "OfficeOS" on one) */ bad.push(`${tag} name: lines ${h.nameLines}, clip ${h.nameClip}, ${h.nameText}`);
            if (h.roleShown && (h.roleClip && who !== "longest")) bad.push(`${tag} role clipped`);
            if (h.roleShown && h.toggleShown && h.role.x < h.toggle.r && h.role.r > h.toggle.x && h.role.y < h.toggle.b && h.role.b > h.toggle.y) bad.push(`${tag} role over the toggle`);
            if (h.roleShown && h.role.r > h.sb.r + 0.5) bad.push(`${tag} role outside the sidebar`);
            if (h.over) bad.push(`${tag} sidebar scrolls sideways`);
          } else if (h.nameShown && h.name.w > 2) bad.push(`${tag} the rail shows the name`);
        }
        await n.ctx.close();
      }
    }
  }
  if (REPORT) { for (const b of bad) console.log("S  " + b); console.log(`S  ${rows.length} reads, ${bad.length} bad`); }
  const cat = (re) => bad.filter((b) => re.test(b));
  check("S1", `the sidebar's head, open, for Admin, HR, Finance, Manager, Employee and a made-up longest role label at 900, 1024, 1100, 1280, 1618 and 1920 (light and dark): ${rows.filter((r) => r[1] === "expanded").length} reads, the company's name whole on one or two lines (RD1, was "OfficeOS" on ONE line: no word broken, no ellipsis, nothing cut)`, cat(/ name:/).length === 0 && rows.some((r) => r[1] === "expanded" && r[4].nameLines >= 1), cat(/ name:/).slice(0, 6).join(" | "));
  check("S2", "the role chip: whole (not cut) beside the name or under it, never over the toggle, never outside the sidebar, the sidebar never scrolls sideways", cat(/role|scrolls/).length === 0 && rows.some((r) => r[1] === "expanded" && r[4].roleShown), cat(/role|scrolls/).slice(0, 6).join(" | "));
  check("S3", "the rail (collapsed): the mark only, no name, no chip, at every width", cat(/rail/).length === 0 && rows.filter((r) => r[1] === "collapsed").every((r) => !r[4].roleShown && r[4].mark && r[4].mark.w > 20), cat(/rail/).slice(0, 4).join(" | "));
  const wrapped = rows.filter((r) => r[1] === "expanded" && r[4].roleShown && r[4].role.y > r[4].name.b - 2).length, beside = rows.filter((r) => r[1] === "expanded" && r[4].roleShown && r[4].role.y <= r[4].name.b - 2).length;
  check("S4", `RD1: the chip sits in the account card under the person's name, below the head (${beside} reads beside the company's name, ${wrapped} under), and is never narrower than its words (Finance Manager and the longest label whole)`, wrapped > 0 && beside === 0 && rows.filter((r) => r[1] === "expanded" && ["fin", "longest"].includes(r[2])).every((r) => !r[4].roleClip), j({ wrapped, beside }));
  return { bad, rows };
}

// ---------------------------------------------------------------- the banner's greeting ----------------------------------------------------------------
const GREET_DATES = { plain: "2026-09-28T10:00:00+05:30", janmashtami: "2027-08-25T10:00:00+05:30", christmas: "2026-12-25T10:00:00+05:30" };
const greetOf = (t) => t.evaluate(() => {
  const g = document.querySelector("#dash-greeting"), h = document.querySelector("#dash-hello"), tim = document.querySelector(".hb-time"), head = document.querySelector(".dh-hero__head");
  if (!g || !h) return null;
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left * 10) / 10, y: Math.round(b.top * 10) / 10, r: Math.round(b.right * 10) / 10, b: Math.round(b.bottom * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 }; };
  const cut = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (a.scrollWidth > a.clientWidth + 1 && /hidden|clip/.test(s.overflowX)) return a.className || a.tagName; } return null; };
  // the greeting's text, measured by the box of its characters
  const rg = document.createRange(); rg.selectNodeContents(g); const tb = rg.getBoundingClientRect(), hb = h.getBoundingClientRect();
  return { text: g.textContent, g: r(g), text_r: Math.round(tb.right * 10) / 10, text_l: Math.round(tb.left * 10) / 10, hero: r(h), time: r(tim), head: r(head), timeShown: tim ? getComputedStyle(tim).display !== "none" : false, cutBy: cut(g),
    textCut: tb.right > hb.right + 0.5 || g.scrollWidth > g.clientWidth + 1, ellipsis: getComputedStyle(g).textOverflow, chip: document.querySelector("#dash-festival")?.textContent ?? null, lines: Math.round(tb.height / parseFloat(getComputedStyle(g).lineHeight || "1")) };
});
let GREET = null;
async function sectionG() {
  const out = {};
  for (const [k, clock] of Object.entries(GREET_DATES)) {
    for (const w of [900, 1024, 1100, 1280, 412]) {
      const n = await make("hr", { width: w, clock });   // Priya: the festival greeting "Happy Janmashtami, Priya"
      await go(n, DASH.hr, 700);
      out[`${k}/${w}`] = await greetOf(n.t); out[`${k}/${w}`].hbHeight = await n.t.evaluate(() => Math.round(document.querySelector("#dash-hello").getBoundingClientRect().height));
      out[`${k}/${w}`].sideways = await sideways(n.t);
      if (!REPORT && k === "janmashtami" && w === 1024) { await n.t.locator("#dash-hello").screenshot({ path: path.join(SHOTS, "greet-1024-light.png") }); }
      await n.ctx.close();
    }
  }
  const keys = Object.keys(out);
  const cut = keys.filter((k) => !out[k] || out[k].textCut || out[k].cutBy);
  check("G1", `the greeting whole (nothing cut off by its box, the banner or an ellipsis) on a plain day, Janmashtami (the longest, "Happy Janmashtami, Priya") and Christmas at 900, 1024, 1100, 1280 and 412: ${keys.length} banners`, cut.length === 0 && out["janmashtami/1024"]?.text === "Happy Janmashtami, Priya", j(cut));
  const over = keys.filter((k) => { const v = out[k]; if (!v || !v.time) return false; const sameRow = v.time.y < v.g.b - 1 && v.time.b > v.g.y + 1; return sameRow && v.time.x < v.text_r + 2; });
  check("G2", "the worked time never sits over the greeting (beside it past its last letter, or under it)", over.length === 0, j(over));
  check("G3", "the banner is no taller than before at 1280 and 412 (ci3's pins: 208 px plain and 230 px on a festival day at 1280; 407 at 412), and nothing scrolls sideways at any width", out["plain/1280"].hbHeight <= 209 && out["janmashtami/1280"].hbHeight <= 231 && out["christmas/1280"].hbHeight <= 231 && ["plain", "janmashtami", "christmas"].every((k) => out[`${k}/412`].hbHeight <= 408) && keys.every((k) => !out[k].sideways),
    j(["plain/1280", "janmashtami/1280", "plain/412", "janmashtami/412"].map((k) => [k, out[k].hbHeight])));
  check("G4", "at 1024 the greeting has room (RD2: Check in is in Your day, not under the greeting; was the check-in card under it), light and dark", out["janmashtami/1024"].g.w >= 240 && out["christmas/1024"].g.w >= 200, j([out["janmashtami/1024"].g, out["janmashtami/1024"].hero]));
  if (REPORT) { for (const [k, v] of Object.entries(out)) console.log("G ", k, j(v && { text: v.text, g: v.g, text_r: v.text_r, hero: v.hero && { r: v.hero.r, h: v.hero.h }, time: v.time, cutBy: v.cutBy, textCut: v.textCut, h: v.hbHeight, lines: v.lines })); }
  return out;
}

// ---------------------------------------------------------------- the sweep ----------------------------------------------------------------
const PAGES = { dashboards: ["dashboard/admin.html", "dashboard/hr.html", "dashboard/finance.html", "dashboard/employee.html"],
  others: ["requests/approvals-inbox.html", "users/users-list.html", "system/audit-log.html", "system/reports.html", "system/settings.html", "help/help.html", "attendance/my-attendance.html", "leave/my-leave.html", "payroll/payslips.html"] };
const sweepOf = (t) => t.evaluate(() => {
  const vw = document.documentElement.clientWidth, out = [];
  const name = (e) => (e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
  const hidden = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === "none" || s.visibility === "hidden" || a.classList?.contains("visually-hidden") || a.getAttribute("aria-hidden") === "true" && a.tagName === "svg") return true; } return false; };
  const all = [...document.querySelectorAll("body *")];
  for (const e of all) {
    if (["SCRIPT", "STYLE", "svg", "path", "g", "circle", "rect", "line", "text", "tspan"].includes(e.tagName) || e.closest("svg")) continue;
    const b = e.getBoundingClientRect(); if (b.width <= 2 || b.height <= 2 || hidden(e)) continue;
    const s = getComputedStyle(e), ox = s.overflowX;
    // 1 a box that hides its own overflow while its content is wider
    if (/hidden|clip/.test(ox) && e.scrollWidth > e.clientWidth + 1 && (e.textContent ?? "").trim()) {
      out.push({ kind: s.textOverflow === "ellipsis" ? "ellipsis" : "clipped", el: name(e), text: (e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 60), sw: e.scrollWidth, cw: e.clientWidth, anc: name(e.parentElement ?? e) });
    }
    // 2 an element wider than its card (a box with its own border or background that holds it), and not scrolled by an auto-overflow box
    if (!/fixed|sticky/.test(s.position)) {
      const card = e.parentElement; if (!card || card === document.body) continue;
      const cs = getComputedStyle(card), cb = card.getBoundingClientRect();
      const boxy = /rgba?\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) === false || parseFloat(cs.borderTopWidth) > 0;
      if (boxy && b.right > cb.right + 1.5 && !/auto|scroll/.test(cs.overflowX) && cs.display !== "contents" && !(s.position === "absolute")) out.push({ kind: "wider", el: name(e), text: (e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40), over: Math.round(b.right - cb.right), anc: name(card) });
    }
    // 3 beyond the viewport
    if (b.right > vw + 1 && !/fixed/.test(s.position) && !e.closest("[style*='translate'], .nova-launch[data-docked]") /* POLISH-1 (N): Nova steps half aside at the edge where the content would be under it */) { let sc = false; for (let a = e.parentElement; a; a = a.parentElement) { if (/auto|scroll|hidden|clip/.test(getComputedStyle(a).overflowX) && a !== document.documentElement && a !== document.body) { sc = true; break; } } if (!sc) out.push({ kind: "offscreen", el: name(e), text: (e.textContent ?? "").trim().slice(0, 40), over: Math.round(b.right - vw) }); }
  }
  // 4 a word broken across two lines (overflow-wrap: anywhere or break-all cutting it in the middle): only text that wraps is read word by word
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let tn; const wb = [];
  while ((tn = tw.nextNode())) {
    const pe = tn.parentElement; if (!pe || /^(SCRIPT|STYLE)$/.test(pe.tagName) || pe.closest("svg") || hidden(pe)) continue;
    const txt = tn.textContent; if (txt.trim().length < 5) continue;
    const rg = document.createRange(); rg.selectNodeContents(tn); const rs = rg.getClientRects(); if (rs.length < 2) continue;
    const re = /[^\s\-\/.,:;()]{4,}/g; let m;
    while ((m = re.exec(txt))) { rg.setStart(tn, m.index); rg.setEnd(tn, m.index + m[0].length); const tops = new Set([...rg.getClientRects()].filter((q) => q.width > 0.5).map((q) => Math.round(q.top / 4))); if (tops.size > 1) { wb.push({ kind: "wordbreak", el: name(pe), text: m[0], anc: name(pe.parentElement ?? pe) }); break; } }
  }
  out.push(...wb);
  return { page: document.scrollingElement.scrollWidth > vw + 1 ? [document.scrollingElement.scrollWidth, vw] : null, items: out };
});
const SWEEP = [];
async function sectionW() {
  for (const who of ROLES) for (const w of WIDTHS) {
    const n = await make(who, { width: w });
    for (const page of [...PAGES.dashboards, ...PAGES.others]) {
      await go(n, page, 450);
      const url = new URL(n.t.url()).pathname.replace(/^\/pages\//, "");
      const r = await sweepOf(n.t);
      SWEEP.push({ who, w, page, url, ...r });
    }
    await n.ctx.close();
  }
  if (REPORT) {
    const seen = new Map();
    for (const s of SWEEP) { if (s.page) console.log(`W  PAGE-SCROLL ${s.who} ${s.w} ${s.url} ${j(s.page)}`);
      for (const it of s.items) { if (it.kind === "ellipsis" && !process.env.ELL) continue; const key = `${it.kind} ${it.el} ${it.text} @${s.url}`; if (!seen.has(key)) seen.set(key, []); seen.get(key).push(`${s.who}/${s.w}`); } }
    for (const [k, v] of seen) console.log("W ", k, "<-", v.slice(0, 6).join(","), v.length > 6 ? `(+${v.length - 6})` : "");
    console.log(`W  ${SWEEP.length} page reads; ellipsis (intentional) ${SWEEP.reduce((a, s) => a + s.items.filter((i) => i.kind === "ellipsis").length, 0)}`);
  }
  const items = SWEEP.flatMap((r) => r.items.map((i) => ({ ...i, who: r.who, w: r.w, url: r.url })));
  const bad = items.filter((i) => i.kind !== "ellipsis"), ell = items.filter((i) => i.kind === "ellipsis");
  const roles = new Set(SWEEP.map((r) => r.who)), widths = new Set(SWEEP.map((r) => r.w)), urls = new Set(SWEEP.map((r) => r.url));
  check("W1", `the sweep read ${SWEEP.length} pages: ${roles.size} roles x ${widths.size} widths (${[...widths].join(", ")}) x ${PAGES.dashboards.length + PAGES.others.length} pages (every dashboard, Approvals, Directory, Audit log, Reports, Settings, Help, My attendance, My leave, Payslips; ${urls.size} different pages after the redirects)`, SWEEP.length === 5 * 5 * 13 && urls.size >= 12, `${SWEEP.length} reads, ${urls.size} pages`);
  check("W2", "no text is clipped by a box that hides its overflow (apart from an ellipsis), no word is broken across two lines, no element is wider than its card, none sits past the window's edge", bad.length === 0, j(bad.slice(0, 6).map((i) => [i.kind, i.el, i.text, i.url, i.who + "/" + i.w])));
  check("W3", "no page scrolls sideways at any of the widths, for any of the roles", SWEEP.every((r) => !r.page), j(SWEEP.filter((r) => r.page).slice(0, 4).map((r) => [r.url, r.who, r.w, r.page])));
  const unknown = ell.filter((i) => !INTENT.some(([re]) => re.test(i.el)));
  check("W4", `an ellipsis is only where it is meant (${[...new Set(ell.map((i) => i.el))].length} kinds read; INTENT lists them with the reason): ${unknown.length} not listed`, unknown.length === 0, j([...new Set(unknown.map((i) => i.el + " | " + i.text))].slice(0, 6)));
}
// what is cut with an ellipsis ON PURPOSE (the whole text is on a tooltip, a click or the page it opens); anything else with an ellipsis is a finding
const INTENT = [
  [/^span\.table__user-sub/, "POLISH-2: the email under a name in a home's narrow table; the whole of it in its title and on the person's page"],
  [/sidebar__user-email/, "the sidebar's email: one line, a click shows it whole (.is-full)"],
  [/topbar__company/, "the top bar's company name at 900 and 1024: one line, the name is the link's label"],
  [/dh-post__title/, "an announcement's title on the dashboard: one line each in a list, the page it opens has it whole"],
  [/ds-donut__name/, "a donut's slice name beside its figure: one line each; the tooltip has the name whole"],
  [/ks__now/, "a dropdown's chosen value (RD2, addendum 3): one line, as the native select it draws cut it; the open list shows every option whole"],
];

// ---------------------------------------------------------------- the screens ----------------------------------------------------------------
async function sectionX() {
  const want = [], got = [];
  for (const theme of ["light", "dark"]) {
    for (const who of [...ROLES, "longest"]) {
      const f = path.join(SHOTS, `sidebar-head-${who}-${theme}.png`); want.push(f);
      const n = await make(who === "longest" ? "hr" : who, { theme, width: 1280 }); if (who === "longest") n.custom = LONGEST;
      await go(n, DASH[who === "longest" ? "hr" : who], 500);
      await n.t.locator(".sidebar__head").screenshot({ path: f }); got.push(f); await n.ctx.close();
    }
    for (const w of [1024, 900]) {
      const f = path.join(SHOTS, `banner-${w}-janmashtami-${theme}.png`); want.push(f);
      const n = await make("hr", { theme, width: w, clock: GREET_DATES.janmashtami }); await go(n, DASH.hr, 800);
      await n.t.locator("#dash-hello").screenshot({ path: f }); got.push(f); await n.ctx.close();
    }
  }
  const ok = want.filter((f) => fs.existsSync(f) && fs.statSync(f).size > 2000).length;
  check("X1", `screens: the sidebar's head per role (Admin, HR, Finance, Manager, Employee, the longest label) light and dark, and the banner at 1024 and 900 on Janmashtami light and dark: ${ok} of ${want.length}`, ok === want.length && want.length === 16, `${ok} of ${want.length}`);
}
if (ONLY.includes("S")) await sectionS();
if (ONLY.includes("G")) await sectionG();
if (ONLY.includes("W")) await sectionW();
if (ONLY.includes("X")) await sectionX();
if (ONLY.includes("E")) check("E1", "no page or console error", errs.length === 0, errs.slice(0, 5).join(" | "));
await browser.close(); stop();
if (!REPORT) console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);