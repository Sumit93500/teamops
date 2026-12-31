// RT2's Back harness: every detail, edit and create page shows a history-aware "Back to <page>" (shell/BackLink.jsx, shell/backNav.js).
// Coverage: every routed page that isn't top-level is opened (by the first role that may open it) and must show Back: a 44 px target,
// "Back to ..." as its accessible name, first in the keyboard order of the page. Then the journeys: a dashboard to a detail page and back;
// a list's search, filter, page and scroll restored; a deep link goes to the parent; Save returns by replacing the form (the browser's
// back doesn't reopen it); a dirty form asks "Leave without saving?" (Back, the browser's back, Alt+Left), a clean one doesn't; reduced
// motion; Find a page's recent pages; admin, hr, fin and emp at 1280 and 412.
// usage: node back.mjs <app dist> <repo root> <shots dir>   [ONLY=CJLDSFKRPW]
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, , SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "CJLDSFKRPW";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], mgr: ["Sneha Rao", "EMP-1029"], emp: ["Ananya Iyer", "EMP-1017"] };
const HOME = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", mgr: "dashboard/employee.html", emp: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 700)}` : ""}`); };
const j = JSON.stringify;
const errs = [];
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`) }); } catch {} };

async function make(who, { width = 1280, reduced = "no-preference", motion = false } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", reducedMotion: reduced });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date("2026-09-28T10:00:00+05:30"));
  await ctx.addInitScript(([l, id]) => {
    if (sessionStorage.getItem("back:set")) return;
    sessionStorage.setItem("back:set", "1"); localStorage.clear();
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 }));
  }, WHO[who]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  return { ctx, t, who, id: WHO[who][1] };
}
const go = async (n, page) => { await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500); };
const here = (n) => n.t.evaluate(() => location.pathname.replace("/pages/", "") + location.search);
const backInfo = (t) => t.evaluate(() => {
  const b = document.querySelector("#main [data-back-link]");
  if (!b) return null;
  const r = b.getBoundingClientRect();
  const focusables = [...document.querySelectorAll("#main a[href], #main button, #main input, #main select, #main textarea, #main [tabindex]")]
    .filter((e) => !e.disabled && e.tabIndex >= 0 && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && !e.closest("[inert]"));
  return { label: b.getAttribute("aria-label") ?? "", text: b.innerText.trim(), h: Math.round(r.height), w: Math.round(r.width), first: focusables[0] === b, visible: r.width > 0 && r.height > 0 };
});
const clickBack = async (n) => { await n.t.locator("#main [data-back-link]").first().click(); await sleep(n.t, 600); };
const SEL_DIALOG = ".modal.is-open, [role=alertdialog], [role=dialog][aria-modal=true]";

// ---------------------------------------------------------------- C. coverage ----------------------------------------------------------------
if (ONLY.includes("C")) {
  console.log("\n--- C. Every detail, edit and create page has Back ---");
  const ns = {};
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) { ns[who] = await make(who); await go(ns[who], HOME[who]); }
  const pages = (await ns.admin.t.evaluate(() => window.__officeosPages?.() ?? [])).filter((p) => !p.top && !/^errors\//.test(p.page));
  const missed = [], unopened = [], redirects = [];
  for (const { page } of pages) {
    let ok = null, opened = false;
    for (const who of ["admin", "hr", "fin", "mgr", "emp"]) {
      const n = ns[who];
      await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await sleep(n.t, 450);
      const p = await here(n);
      if (/^errors\/|^auth\//.test(p)) continue;   // this role may not open it; the next one tries
      if (p.split("?")[0] !== page) { redirects.push(`${page} > ${p}`); opened = "redirect"; break; }   // an old URL that opens another page
      opened = true;
      const b = await backInfo(n.t);
      ok = b && b.visible && (/^Back to \S/.test(b.label) || b.label === "All masters" /* POLISH-1 (D7): a master list goes back to All masters */) && b.h >= 44 && b.first ? true : `${page} as ${who}: ${j(b)}`;
      break;
    }
    if (!opened) unopened.push(page);
    else if (opened !== "redirect" && ok !== true) missed.push(ok);
  }
  const M = pages.length - unopened.length - redirects.length, Nn = M - missed.length;
  console.log(`      pages checked ${Nn} of ${M} (${unopened.length} that no role may open: ${unopened.join(", ") || "none"}; ${redirects.length} old URLs that open another page: ${redirects.join(", ") || "none"})`);
  check("C1", `pages checked ${Nn} of ${M}: every detail, edit and create page shows Back (44 px, "Back to ...", first in the keyboard order)`, M > 0 && Nn === M, missed.slice(0, 8).join(" | "));
  check("C2", "at least 20 such pages are routed (the count is real)", M >= 20, M);
  // the parent tree has no loop: following Back from a deep link only ever goes up, and reaches a top-level page
  const loops = [];
  for (const { page } of pages.slice(0, 80)) {
    const n = ns.admin; const seen = new Set([page]);
    await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await sleep(n.t, 300);
    for (let k = 0; k < 6; k++) {
      const b = await backInfo(n.t);
      if (!b) break;
      // found in FIN's loaded run: the next page is read only once the old Back link has gone (else it can read the page being left)
      const was = await n.t.$("#main [data-back-link]");
      await was.click(); await n.t.waitForFunction((e) => !e.isConnected, was, { timeout: 4000 }).catch(() => {}); await sleep(n.t, 350);
      const p = (await here(n)).split("?")[0];
      if (seen.has(p)) { loops.push(`${page}: ${[...seen].join(" > ")} > ${p}`); break; }
      seen.add(p);
    }
  }
  check("C3", "no loop: Back from any deep link goes up and ends on a page without Back", loops.length === 0, loops.slice(0, 4).join(" | "));
  for (const n of Object.values(ns)) await n.ctx.close();
}

// ---------------------------------------------------------------- J. dashboard -> detail -> Back ----------------------------------------------------------------
if (ONLY.includes("J")) {
  console.log("\n--- J. A dashboard tile to a detail page, then Back ---");
  const n = await make("admin"); await go(n, HOME.admin);   // POLISH-2 (H2): HR's home links only to sidebar pages now; the Admin's has Add employee
  const link = await n.t.evaluate(() => {
    const top = new Set((window.__officeosPages?.() ?? []).filter((p) => p.top).map((p) => p.page));
    const a = [...document.querySelectorAll("#main a[href^='/pages/']")].find((x) => !top.has(x.getAttribute("href").replace("/pages/", "").split(/[?#]/)[0]) && x.getClientRects().length);
    return a ? a.getAttribute("href") : null;
  });
  check("J0", `the Admin dashboard links to a detail page (${link})`, Boolean(link), link);
  if (link) {
    await n.t.locator(`#main a[href='${link}']`).first().click(); await sleep(n.t, 700);
    const b = await backInfo(n.t);
    check("J1", "the detail page's Back names the dashboard", b && /^Back to /.test(b.label), j(b));
    await clickBack(n);
    check("J2", "Back returns to the dashboard", (await here(n)) === HOME.admin, await here(n));
  }
  await n.ctx.close();
}

// ---------------------------------------------------------------- L. a list's state restored ----------------------------------------------------------------
if (ONLY.includes("L")) {
  console.log("\n--- L. A list's search, filter, page and scroll come back ---");
  const n = await make("admin"); await go(n, "users/users-list.html");
  const search = n.t.locator("#main input[type=search]").first();
  await search.fill("a"); await sleep(n.t, 500);
  const sel = n.t.locator("#main select").first();
  const opts = await sel.evaluate((s) => [...s.options].map((o) => o.value).filter(Boolean));
  if (opts.length) { await sel.selectOption(opts[0]); await sleep(n.t, 400); }
  const nextPage = n.t.locator("#main .pagination button:not([disabled]), #main [aria-label='Next page']:not([disabled])").last();
  const paged = (await nextPage.count()) > 0;
  if (paged) { await nextPage.click().catch(() => {}); await sleep(n.t, 400); }
  await n.t.evaluate(() => window.scrollTo(0, 260)); await sleep(n.t, 500);
  const before = await n.t.evaluate(() => ({ q: document.querySelector("#main input[type=search]")?.value, f: document.querySelector("#main select")?.value, y: Math.round(scrollY),
    pg: document.querySelector("#main [aria-current=page]")?.textContent ?? "" }));
  const row = n.t.locator("#main table a[href*='user-profile']").first();
  check("L0", "the list shows a person to open", (await row.count()) > 0);
  await row.click(); await sleep(n.t, 700);
  const b = await backInfo(n.t);
  check("L1", "the profile's Back names the list (in-app origin)", b && /^Back to Users/.test(b.label), j(b));
  await clickBack(n); await sleep(n.t, 500);
  const after = await n.t.evaluate(() => ({ q: document.querySelector("#main input[type=search]")?.value, f: document.querySelector("#main select")?.value, y: Math.round(scrollY),
    pg: document.querySelector("#main [aria-current=page]")?.textContent ?? "" }));
  check("L2", "Back restores the search and the filter", after.q === before.q && after.f === before.f, j({ before, after }));
  check("L3", "Back restores the page number and the scroll", after.pg === before.pg && Math.abs(after.y - before.y) <= 40, j({ before, after, paged }));
  await n.ctx.close();
}

// ---------------------------------------------------------------- D. a deep link goes to the parent ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. A deep link: Back goes to the parent ---");
  const n = await make("admin"); await go(n, "users/user-profile.html?id=EMP-1017");
  const b = await backInfo(n.t);
  check("D1", "a deep link's Back names the parent list", b && b.label === "Back to Users", j(b));
  await clickBack(n);
  check("D2", "and goes there", (await here(n)).startsWith("users/users-list.html"), await here(n));
  const e = await make("emp"); await go(e, "payroll/payslip-view.html");
  const eb = await backInfo(e.t);
  check("D3", "an employee's deep link to a payslip goes up to My payslips", eb && eb.label === "Back to My payslips", j(eb));
  await e.ctx.close();
  // a parent the person may not open gives way to the dashboard
  const f = await make("emp"); await go(f, "users/user-profile.html?id=EMP-1017");
  const fb = await backInfo(f.t);
  check("D4", "a parent the person may not open gives way to their dashboard", !fb || fb.label === "Back to Dashboard" || /^errors\//.test(await here(f)), j(fb));
  await f.ctx.close();
  await n.ctx.close();
}

// ---------------------------------------------------------------- S. Save returns, by replacing the form ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. After Save: a toast, back to the origin, the form not reopened ---");
  const n = await make("admin"); await go(n, HOME.admin);
  await go(n, "users/users-list.html");
  await n.t.goto(N + "/pages/users/user-profile.html?id=EMP-1017"); await n.t.waitForLoadState("load"); await sleep(n.t, 500);
  await go(n, "users/users-list.html");
  const edit = n.t.locator("#main a[href*='user-form'][href*='id=']").first();
  if (await edit.count()) {
    await edit.click(); await sleep(n.t, 700);
    const target = n.t.locator("#main form input:visible:not([readonly]):not([type=checkbox]):not([type=radio]):not([type=file])").first();
    const v = await target.inputValue();
    await target.fill(v); await target.press("End"); await target.type(" "); await target.press("Backspace");
    await n.t.locator("#main form button[type=submit]").first().click(); await sleep(n.t, 1600);
    const toast = await n.t.evaluate(() => document.querySelector(".toast")?.innerText ?? "");
    const at = await here(n);
    check("S1", "Save shows a toast and returns to the list", toast !== "" && at.startsWith("users/users-list.html"), j({ toast, at }));
    await n.t.goBack(); await sleep(n.t, 700);
    const prev = await here(n);
    check("S2", "the browser's back from there does not reopen the form", !prev.startsWith("users/user-form.html"), prev);
  } else check("S1", "the list has an Edit link", false);
  await n.ctx.close();
}

// ---------------------------------------------------------------- F. dirty and clean forms ----------------------------------------------------------------
if (ONLY.includes("F")) {
  console.log("\n--- F. A dirty form asks before leaving; a clean one doesn't ---");
  const n = await make("emp"); await go(n, "leave/my-leave.html");
  await go(n, "leave/apply-leave.html");
  const clean = await backInfo(n.t);
  await clickBack(n);
  check("F1", "a clean form: Back leaves at once (no question)", (await n.t.locator(SEL_DIALOG).count()) === 0 && (await here(n)) === "leave/my-leave.html", j({ clean, at: await here(n) }));
  await n.t.locator("#main a[href*='apply-leave']").first().click(); await sleep(n.t, 600);   // in the app, so the browser's back stays in it
  const reason = n.t.locator("#main form textarea").first();
  await reason.click(); await reason.type("Family function");
  await clickBack(n);
  const ask = await n.t.locator(SEL_DIALOG).innerText().catch(() => "");
  check("F2", "a dirty form: Back asks \"Leave without saving?\"", /Leave without saving\?/.test(ask), ask);
  await n.t.getByRole("button", { name: "Stay" }).click(); await sleep(n.t, 400);
  check("F3", "Stay keeps the form and what was typed", (await here(n)) === "leave/apply-leave.html" && (await reason.inputValue()) === "Family function");
  await n.t.goBack(); await sleep(n.t, 500);
  check("F4", "the browser's back button asks too", /Leave without saving\?/.test(await n.t.locator(SEL_DIALOG).innerText().catch(() => "")));
  await n.t.getByRole("button", { name: "Stay" }).click(); await sleep(n.t, 400);
  await n.t.keyboard.press("Alt+ArrowLeft"); await sleep(n.t, 500);
  const alt = await n.t.locator(SEL_DIALOG).count();
  // ROUNDB: exact, since the open-page tabs' close buttons ("Close My leave", "Close Apply for leave") also hold the word
  if (alt) {
    check("F5", "Alt+Left asks too", true);
    await n.t.getByRole("button", { name: "Leave", exact: true }).click(); await sleep(n.t, 600);
  } else check("F5", "Alt+Left asks too (headless Chromium may not map it to history back: then the page simply stays)", (await here(n)) === "leave/apply-leave.html", await here(n));
  if (!alt) { await clickBack(n); await n.t.getByRole("button", { name: "Leave", exact: true }).click(); await sleep(n.t, 600); }
  check("F6", "Leave goes back", (await here(n)) === "leave/my-leave.html", await here(n));
  await n.ctx.close();
}

// ---------------------------------------------------------------- K. accessible name and keyboard ----------------------------------------------------------------
if (ONLY.includes("K")) {
  console.log("\n--- K. Its name and the keyboard ---");
  const n = await make("admin"); await go(n, "users/users-list.html");
  await go(n, "users/user-profile.html?id=EMP-1017");
  await n.t.locator("#main").evaluate((m) => { m.setAttribute("tabindex", "-1"); m.focus(); });
  await n.t.keyboard.press("Tab");
  const f = await n.t.evaluate(() => ({ back: document.activeElement?.hasAttribute("data-back-link"), label: document.activeElement?.getAttribute("aria-label") }));
  check("K1", "Tab from the start of the page lands on Back first, named \"Back to ...\"", f.back && /^Back to /.test(f.label ?? ""), j(f));
  await n.t.keyboard.press("Enter"); await sleep(n.t, 600);
  check("K2", "Enter on it goes back", (await here(n)).startsWith("users/users-list.html"), await here(n));
  await n.ctx.close();
}

// ---------------------------------------------------------------- R. reduced motion ----------------------------------------------------------------
if (ONLY.includes("R")) {
  console.log("\n--- R. Reduced motion ---");
  for (const [k, opts] of [["on", { motion: true }], ["reduce", { motion: true, reduced: "reduce" }]]) {
    const n = await make("admin", opts); await go(n, "users/user-profile.html?id=EMP-1017");
    const tr = await n.t.evaluate(() => getComputedStyle(document.querySelector("#main [data-back-link] .ds-backlink__arrow") ?? document.body).transitionDuration);
    check(`R-${k}`, k === "on" ? "the arrow's 3 px nudge is animated with motion on" : "with reduced motion the arrow doesn't animate", k === "on" ? tr !== "0s" : tr === "0s", tr);
    await n.ctx.close();
  }
}

// ---------------------------------------------------------------- P. Find a page: the last 5 pages first ----------------------------------------------------------------
if (ONLY.includes("P")) {
  console.log("\n--- P. Find a page lists the recent pages first ---");
  const n = await make("hr"); await go(n, HOME.hr);
  const trail = ["leave/leave-approvals.html", "leave/team-leave.html", "attendance/team-attendance.html", "users/directory.html", "calendar/calendar.html", "leave/my-leave.html"];
  for (const p of trail) { await n.t.locator(`.sidebar a[href='/pages/${p}']`).first().click({ force: true }).catch(async () => { await go(n, p); }); await sleep(n.t, 450); }
  await n.t.locator("#menu-search").focus(); await sleep(n.t, 300);
  const list = await n.t.evaluate(() => ({ label: document.querySelector("#menu-search-results")?.getAttribute("aria-label"), items: [...document.querySelectorAll("#menu-search-results [role=option] a")].map((a) => a.getAttribute("href").replace("/pages/", "")) }));
  check("P1", "the empty box lists the recent pages, newest first, at most 5", list.label === "Recent pages" && list.items.length >= 1 && list.items.length <= 5, j(list));
  const stored = await n.t.evaluate((id) => JSON.parse(localStorage.getItem(`officeos:recent:${id}`) ?? "null"), n.id);
  check("P2", "they are kept for this person", Array.isArray(stored) && stored.length >= 1 && stored.length <= 5, j(stored));
  await n.t.keyboard.press("Escape");
  await n.t.locator('.topbar button[aria-label="Account menu"]').click(); await sleep(n.t, 300);
  await n.t.getByRole("button", { name: /Sign out/ }).first().click().catch(async () => { await n.t.getByRole("link", { name: /Sign out/ }).first().click(); }); await sleep(n.t, 800);
  const gone = await n.t.evaluate((id) => localStorage.getItem(`officeos:recent:${id}`), n.id);
  check("P3", "signing out clears them", gone === null, gone);
  await n.ctx.close();
}

// ---------------------------------------------------------------- W. each role, both widths ----------------------------------------------------------------
if (ONLY.includes("W")) {
  console.log("\n--- W. admin, hr, fin and emp at 1280 and 412 ---");
  const DETAIL = { admin: "users/user-profile.html?id=EMP-1017", hr: "users/user-profile.html?id=EMP-1017", fin: "payroll/rates-rules.html", emp: "payroll/payslip-view.html" };
  for (const who of ["admin", "hr", "fin", "emp"]) for (const w of [1280, 412]) {
    const n = await make(who, { width: w }); await go(n, HOME[who]); await go(n, DETAIL[who]);
    const b = await backInfo(n.t);
    check(`W-${who}-${w}`, `${who} at ${w}: Back is there, 44 px, named, first`, b && b.visible && b.h >= 44 && /^Back to /.test(b.label) && b.first, j(b));
    await SHOT(n.t, `W-${who}-${w}`);
    await n.ctx.close();
  }
}

check("Z1", "no page error", errs.length === 0, errs.slice(0, 5).join(" | "));
await browser.close();
console.log(`\nback: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);