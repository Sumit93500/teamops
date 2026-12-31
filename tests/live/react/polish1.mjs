// POLISH-1: the round's own checks (presentation and safety; no feature changes).
//   usage: node polish1.mjs <app dist> <repo root> <shots dir>   [ONLY=NRIDAESTBFHK] [PORT=9962]
//   N  Nova never covers a control: at 390 and 859 on Settings, the Admin home and Users, top and bottom of the page, no button, link or
//      field under the Nova button
//   R  the desktop rail (the default; 76 px): one icon per section, a flyout on press with the section's pages and the page shown highlighted,
//      Esc closes and gives focus back, Right opens and focuses the first page; Expand widens to 252 px and is kept per person; reachability:
//      for every role the rail holds exactly the pages the expanded sidebar holds (none hidden), and the master lists are in the search
//   I  icons: in the expanded sidebar no two items share an icon (every role)
//   D  Demo tools: Settings -> Demo tools resets only after typing RESET; Users has no Reset button any more
//   A  Add employee opens blank (no sample names in the fields or as placeholders)
//   E  a page that throws shows "Something went wrong" with Reload, inside the shell (the sidebar stays)
//   S  sign-in: the email focused, a wrong password says "Email or password is incorrect." with the attempts left, initials on the role cards
//   T  the date field: the calendar opens from its button, arrows and Enter pick, Esc closes and gives focus back, typing still works
//   B  the workspace tabs: links (the shown one aria-current), each with its icon, Alt+Left moves a tab, the menu has Close tabs to the right
//   F  list pages on a phone: the filters behind one Filters button with the number in use
//   H  Settings: a vertical section list on a wide screen, a dropdown on a phone, no sideways scroll
//   K  the Admin home: Your day a strip under the greeting, no "N behind expected" banner
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "NRIDAESTBFHK";
const PORT = process.env.PORT ?? "9962";
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 500)}` : ""}`); };
const j = JSON.stringify;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { emp: ["Arjun Kapoor", "EMP-1105"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], admin: ["Aarav Mehta", "EMP-1001"] };
const HOME = { emp: "dashboard/employee.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", admin: "dashboard/admin.html" };
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { width = 1440, height = 900, theme = "light", side = null, init = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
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
const go = async (n, p, ms = 900) => { await n.t.goto(`${N}/pages/${p}`); await sleep(n.t, ms); };

// ---------------------------------------------------------------- N. Nova ----------------------------------------------------------------
if (ONLY.includes("N")) {
  console.log("\n--- N. Nova never covers a control ---");
  for (const width of [390, 859]) {
    for (const p of ["system/settings.html", "dashboard/admin.html", "users/users-list.html"]) {
      const n = await make("admin", { width });
      await go(n, p, 1400); await sleep(n.t, 800);   // the dock slides in (160 ms) once the page's late rows are drawn
      const hits = [];
      for (const where of ["top", "bottom"]) {
        if (where === "bottom") { await n.t.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(n.t, 900); }
        hits.push(...await n.t.evaluate((w) => {
          const fab = document.querySelector(".nova-launch .nova-fab") ?? document.querySelector(".nova-launch");   // the button itself (a list would match the container first, whose box ignores the dock's slide)
          if (!fab) return [`${w}: no Nova button`];
          const r = fab.getBoundingClientRect(), out = [];
          for (const fx of [0.2, 0.5, 0.8]) for (const fy of [0.2, 0.5, 0.8]) {
            const x = r.left + r.width * fx, y = r.top + r.height * fy;
            if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
            for (const el of document.elementsFromPoint(x, y)) {
              if (el.closest(".nova-launch, .nova-panel, #bottom-bar, .bbar")) continue;
              const c = el.closest("button, a[href], input, select, textarea, [role=button]");
              if (c && c.closest("#main") && c.getClientRects().length) { out.push(`${w}: ${c.tagName.toLowerCase()} "${(c.textContent || c.getAttribute("aria-label") || "").trim().slice(0, 30)}"`); break; }
            }
          }
          return out;
        }, where));
      }
      check(`N.${width}.${p.split("/")[1].replace(".html", "")}`, `${width} px, ${p}: Nova's button covers no button, link or field (top and bottom)`, hits.length === 0, j([...new Set(hits)]));
      if (SHOTS && p === "system/settings.html") await n.t.screenshot({ path: path.join(SHOTS, `nova-${width}-settings.png`) });
      await n.ctx.close();
    }
  }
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
    check(`R7.${who}`, `${who}: every page of the expanded sidebar is in the rail (a flyout, Show all or More): ${full.length} pages, none hidden`, full.length > 5 && lost.length === 0 && extra.length === 0, j({ lost, extra }));
  }
  const m = await make("admin", { width: 1440 });
  await go(m, HOME.admin, 1200);
  await m.t.keyboard.press("Control+k"); await sleep(m.t, 400);
  await m.t.keyboard.type("Departments"); await sleep(m.t, 500);
  const found = await m.t.evaluate(() => [...document.querySelectorAll("[role=option], .nav__find-list a, .cmdk a, .cmdk [role=option]")].map((e) => e.textContent.trim()).filter((x) => /Departments/i.test(x)).length);
  check("R8", "a master list (Departments) is found with Ctrl+K although the sidebar lists only All masters", found > 0, found);
  await m.ctx.close();
  // Employee: about twelve everyday pages, the rest under More
  const e = await make("emp", { width: 1440 });
  await go(e, HOME.emp, 1200);
  const emp = await e.t.evaluate(() => ({ more: Boolean(document.getElementById("rail-btn-more")), shown: [...document.querySelectorAll("#sidebar .rail-fly:not(#rail-fly-more) a.nav__item")].filter((a) => !a.closest("[hidden]") || a.closest(".rail-fly")).length }));
  check("R9", "the Employee's rail: about twelve everyday pages and one More for the rest", emp.more && emp.shown >= 8 && emp.shown <= 16, j(emp));
  await e.ctx.close();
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
    await n.t.evaluate((h) => document.querySelector(`#sidebar a[href="/pages/${h}"]`)?.click(), p); await sleep(n.t, 800);
    if (!(await n.t.evaluate((h) => location.pathname.endsWith(h), p))) await go(n, p, 900);
  }
  const t = await n.t.evaluate(() => ({ list: document.querySelector("#open-tabs .otabs__list")?.getAttribute("role"), tabs: [...document.querySelectorAll("#open-tabs .otab__link")].map((l) => [l.getAttribute("role"), l.getAttribute("aria-current"), l.tabIndex]),
    icons: document.querySelectorAll("#open-tabs .otab:not(.is-pinned) .otab__icon svg").length, hint: Boolean(document.querySelector(".otabs__hint")), home: document.querySelector("#open-tabs .otab--home .otab__link")?.title }));
  const roving = t.tabs.filter((x) => x[2] === 0).length === 1;
  check("B1", "links, not ARIA tabs (one aria-current, one in the Tab order), each with an icon; Home's tooltip says it stays (no text beside the row)", t.list === null && t.tabs.every((x) => x[0] === null) && t.tabs.filter((x) => x[1] === "page").length === 1 && roving && t.icons === t.tabs.length - 1 && !t.hint && /pinned/.test(t.home ?? ""), j(t));
  const order = () => n.t.evaluate(() => [...document.querySelectorAll("#open-tabs .otab")].map((e) => e.dataset.tab));
  const before = await order();
  await n.t.focus('#open-tabs .otab[data-tab="attendance/team-attendance.html"] .otab__link'); await n.t.keyboard.press("Alt+ArrowLeft"); await sleep(n.t, 400);
  const after = await order();
  check("B2", "Alt+Left moves the focused tab one place left (Home stays first), the page unchanged", after[0] === before[0] && after.indexOf("attendance/team-attendance.html") === before.indexOf("attendance/team-attendance.html") - 1 && (await n.t.evaluate(() => location.pathname.endsWith("attendance/team-attendance.html"))), j({ before, after }));
  await n.t.click('#open-tabs .otab[data-tab="users/users-list.html"] .otab__link', { button: "right" }); await sleep(n.t, 300);
  const items = await n.t.evaluate(() => [...document.querySelectorAll("#tab-menu .otabs-menu__item")].map((b) => b.textContent));
  await n.t.click("#tab-menu-right"); await sleep(n.t, 900);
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
  const n = await make("admin", { width: 1440 });
  await go(n, HOME.admin, 1400);
  const k = await n.t.evaluate(() => { const day = document.getElementById("your-day"), grid = document.querySelector(".rd-grid--top"), hello = document.getElementById("dash-hello");
    return { strip: day?.classList.contains("rd-day--strip"), order: Boolean(day && grid && hello && (hello.compareDocumentPosition(day) & 4) && (day.compareDocumentPosition(grid) & 4)), banner: Boolean(document.getElementById("arrivals-behind")),
      notin: Boolean(document.getElementById("not-in-yet")), h: Math.round(day?.getBoundingClientRect().height ?? 0) }; });
  check("K1", "Your day is a strip between the greeting and the cards; no \"N behind expected\" banner; Not in yet stays", k.strip && k.order && !k.banner && k.notin && k.h < 320, j(k));
  await n.ctx.close();
}

await browser.close();
const real = errs.filter((e) => !/Test crash on /.test(e));
check("Z1", "no page errors (the test crash aside)", real.length === 0, j(real.slice(0, 5)));
console.log(`\npolish1: passed ${passed}, failed ${failed}\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);