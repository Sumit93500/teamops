// React round 2's shell parity check (msedge, headless). usage: node shell.mjs <app dist> <pristine tree> <shots dir> [ONLY=letters]
// The old page after app.js has drawn its shell, against the new app's shell, same session and fixed clock (Mon 28 Sep 2026 10:00 IST).
//   D  the drawn shell at 1280, for Admin, HR, Finance, Employee (Arjun) and a manager (Sneha) on their landing page, My leave and one more
//      page: the sidebar (brand, the person's name and designation, each section's button, title, links with their page, which is
//      current, the waiting count), Sign out, the footer's chip, the topbar's title, the actions in order (name, title, dot), the
//      avatar, <html data-role> and data-nav-drawn.
//   R  the rail: a section's button clicked opens its flyout (is-open, aria-expanded, the panel's top) and Esc closes it; ArrowDown
//      moves between the rail's stops; the same on both.
//   Q  search as Admin and as Arjun: the results for "le", "pay", "arj", "zzz" (labels, where, page), the first one active; Enter opens it.
//   T  the Appearance menu: opens, its pressed choices; Dark and then Teal applied on both (<html data-theme>, data-accent, the menu).
//   N  router navigation (new only): a sidebar link opens its page without a full load; Back returns; the topbar title and the
//      current item follow; no static text in the topbar or sidebar changes after the first paint (a MutationObserver from the start).
//   F  no role-colour flash (new only): the topbar's background on the first frame equals the settled one, as Employee on an
//      HR-marked page and as HR on an Admin-marked page.
//   S  shots: My leave and the Admin dashboard, Admin and Arjun, at 1280 and 412, light and dark, old and new.
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const DIST = process.argv[2], PRIST = process.argv[3], SHOTS = process.argv[4], ONLY = process.env.ONLY ?? "DRQTNFS";
fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const srvN = spawn("python", [path.join(HERE, "spa-serve.py"), "9975", DIST], { stdio: "ignore" });
const srvO = spawn("python", [path.join(EDGE, "lib", "serve.py"), "9976", PRIST], { stdio: "ignore" });
const stop = () => { try { srvN.kill(); srvO.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = "http://127.0.0.1:9975", O = "http://127.0.0.1:9976";
for (const u of [N + "/", O + "/pages/errors/404.html"]) { for (let i = 0; i < 60; i++) { try { if ((await fetch(u)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); } }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"] };
const PAGES = { admin: ["dashboard/admin.html", "leave/my-leave.html", "users/users-list.html"], hr: ["dashboard/hr.html", "leave/my-leave.html", "leave/leave-approvals.html"],
  fin: ["dashboard/finance.html", "leave/my-leave.html", "payroll/payroll-run.html"], emp: ["dashboard/employee.html", "leave/my-leave.html", "requests/my-requests.html"],
  mgr: ["dashboard/employee.html", "leave/my-leave.html", "leave/team-leave.html"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const SIZES = { 412: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA }, 1280: { viewport: { width: 1280, height: 900 } } };
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
// D2a's ruled branding (2026-11-12): the app shows the company (data/company.js) where the old pages show "OfficeOS". It is applied
// to the OLD side only, and only to these fields; everything else still has to match exactly:
//   the sidebar's brand "O OfficeOS" -> the company's mark + name; the header's "Workspace / page" -> "<company> / page";
//   at 412 the header's company mark ("About <company>") after the menu button (not on a detail page, where the back arrow is);
//   the sign-in pages' brand panel "O OfficeOS ..." -> "N <company> ..."; the tab title "page | OfficeOS" -> "page | <company>".
const COMPANY = "Northwind Technologies Pvt. Ltd.";
// L2 (ruled): Offices is the last item of the sidebar's Attendance section, for every role.
const OFFICES_ITEM = ["Offices", "/pages/company/offices.html", false, null, null, "icon", "M12 22s7-6.2 7-12a7 "];
const withoutMark = (s) => (s.items ? { ...s, items: s.items.filter((it) => !/mark-attendance\.html/.test(it[1] ?? "")) } : s);   // CI1: the app has no Mark attendance page
const withOffices = (sections) => sections?.map((s) => withoutMark(s.title === "Attendance" ? { ...s, items: [...s.items, OFFICES_ITEM] } : s));
// F2 (the brief, item 5): the placeholder pages are out of the sidebar and the search (app/src/shell/placeholders.js; their URLs
// show "This section is being rebuilt.", f2.mjs P): the old side's links to them are read past, and a section left empty with them.
const F2_PLACE = /^\/pages\/(announcements\/announcements|recruitment\/(job-openings|candidates)|system\/(reports|audit-log|backup)|access\/(delegation|approval-workflows)|account\/(notifications|sessions))\.html/;
const withoutPlaceholders = (sections) => sections?.map((s) => { const items = s.items.filter((it) => !F2_PLACE.test(it[1] ?? ""));
  // a group F2 left with one item is drawn as a single link by the app's own rule (the Admin's System: Settings): read past on both sides
  return items.length === 1 && s.items.length > 1 ? { title: s.title, f2: true } : { ...s, items }; }).filter((s) => s.f2 || s.items.length);
const f2Singles = (old, nw) => { const titles = (old.sections ?? []).filter((s) => s.f2).map((s) => s.title);
  return { ...nw, sections: nw.sections?.map((s) => (titles.includes(s.title) ? { title: s.title, f2: true } : s)) }; };
const ruledShell = (s) => ({ ...s, brand: s.brand === "O OfficeOS" ? `N${COMPANY}` : s.brand, crumbs: s.crumbs?.replace(/^Workspace\//, `${COMPANY}/`), sections: withoutPlaceholders(withOffices(s.sections)) });
// CV1: My visits and Team visits are the app's own sidebar items (the old site has none): read past on the app's side; cv1.mjs S checks who sees them
// AS2: the inventory pages are real in the app. HR and Finance open four of them there (assets:view-all, stock:view) where the old site sends them to 403, so those links are read past on the app's side for them
const AS2_PAGES = /^\/pages\/inventory\/(items|stock-movements|asset-assignment|vendors)\.html/;
const withoutAs2 = (s, who, od) => (who === "hr" || who === "fin" ? { ...s, sections: s.sections?.map((x) => { if (!x.items) return x; const kept = x.items.filter((it) => !AS2_PAGES.test(it[1] ?? "")); if (kept.length === x.items.length) return x; /* the group left with My assets alone is drawn by the app's one-item rule, which is not the old site's group: the old section stands for it */ const o = od.sections?.find((y) => y.title === x.title); return o && JSON.stringify(o.items.map((it) => it[1])) === JSON.stringify(kept.map((it) => it[1])) ? o : { ...x, items: kept }; }) } : s);
// IT2: the IT desk's own sidebar group and Complete details (Assets & inventory, for assets:manage) are the app's: read past on the app's side
const withoutIt2 = (s) => ({ ...s, sections: s.sections?.filter((x) => x.title !== "IT desk").map((x) => (x.items ? { ...x, items: x.items.filter((it) => !/\/inventory\/complete-details\.html/.test(it[1] ?? "") && !I1_PAGE.test(it[1] ?? "")) } : x)).filter((x) => !x.items || x.items.length > 0) });   // I2: a group left empty by that (System holds only Export data for HR and Finance) is the app's own too
// I1: Import employees, Import history (People) and Export pay details (Payroll) are the app's own pages: read past on the app's side
const I1_PAGE = /\/pages\/(people\/import-(employees|history)|payroll\/export-pay|tasks\/(my-todo|team)|inventory\/import-(assets|stock)|it\/import-licences|leave\/import-balances|attendance\/(import-corrections|requests|roster|bulk)|system\/export-data)\.html/;   // TD1: and the to-do pages   // I2: and the next import pages and Export data   // AT1: Attendance requests, Roster, Bulk attendance
const CV1_VISITS = /^\/pages\/visits\/(my|team)-visits\.html/;
const withoutVisits = (s) => ({ ...s, sections: s.sections?.map((x) => (x.items ? { ...x, items: x.items.filter((it) => !CV1_VISITS.test(it[1] ?? "")) } : x)) });
// SD1 (the brief, A): the sidebar is grouped by area (app/src/shell/appNav.js SD1_GROUPS: Main, My work, Time & Attendance, Money, People,
// IT & Assets, System), so a group's button, title and order are no longer the old site's. D compares the links as one list sorted by page:
// each link's words (with the waiting count), page, current and aria-current. A link's icon and data-label follow its group (a one-link
// group draws the group's icon), so they are read past too. The groups themselves are checked in react/sd1.mjs N.
// The app's own links are read past on the app's side: Announcements and Help (SD1), My/Team visits (CV1), the import and export pages
// (I1, I2), the to-do pages (TD1), the IT pages and Complete details (IT2), and for HR and Finance the inventory pages (AS2).
const SD1_OWN = /^\/pages\/(announcements\/announcements|help\/help|it\/[a-z-]+|inventory\/complete-details)\.html/;
// MG1 (CI2 ruling 5): My locations is a sidebar link (Time & Attendance); the old site has no such link: read past on the app's side
const MG1_OWN = /^\/pages\/account\/my-locations\.html/;
// TE1: Petty cash and Budgets (the Money group) are the app's own pages (checked in react/te1.mjs S): read past on the app's side
const TE1_OWN = /^\/pages\/finance\/(petty-cash|budgets)\.html/;
// CH1: Letters (the People group, HR and the Admin) is the app's own page (checked in react/ch1.mjs S): read past on the app's side
const CH1_OWN = /^\/pages\/users\/letters\.html/;
// CD1: Calendar, Directory, Org chart and Reports are the app's own sidebar links (checked in react/cd1.mjs): read past on the app's side
const CD1_OWN = /^\/pages\/(calendar\/calendar|users\/directory|users\/org-chart|reports\/reports)\.html/;
// OX1: Documents, My onboarding, Onboarding and Exit are the app's own sidebar links (checked in react/ox1.mjs): read past on the app's side
const OX1_OWN = /^\/pages\/(documents\/documents|account\/my-onboarding|people\/(onboarding|exits))\.html/;
// HD1: Helpdesk queue and Learning are the app's own sidebar links (checked in react/hd1.mjs): read past on the app's side
const HD1_OWN = /^\/pages\/(helpdesk\/queue|learning\/learning)\.html/;
// EN1: Recognition and Engagement too (checked in react/en1.mjs)
const EN1_OWN = /^\/pages\/(recognition\/recognition|engagement\/engagement)\.html/;
// RC1: the recruitment pages are the app's own too (checked in react/rc1.mjs)
// PY1: Payroll inputs is the app's own page (react/py1.mjs)
const PY1_OWN = /^\/pages\/payroll\/payroll-inputs\.html/;
const RC1_OWN = /^\/pages\/recruitment\/(job-openings|my-openings|my-interviews|my-referrals)\.html/;
// AD2: Approval workflows, Notifications and Attendance sources are the app's own pages too (checked in react/ad2.mjs)
const AD2_OWN = /^\/pages\/(access\/approval-workflows|system\/notifications|system\/master-data|attendance\/attendance-sources|account\/notifications)\.html/;
// AD1: the Report catalog and the Audit log are the app's own pages too (checked in react/ad1.mjs); the old site's Audit log is a sample page
const AD1_OWN = /^\/pages\/system\/(report-catalog|audit-log|error-log)\.html/;   // error-log: POLISH-2 E (polish1.mjs E)
// PM1: Performance too (checked in react/pm1.mjs)
const PM1_OWN = /^\/pages\/performance\/performance\.html/;
// FT1: Connected apps is the app's own Admin page (checked in react/ft1.mjs)
const FT1_OWN = /^\/pages\/system\/connected-apps?\.html/;
// PL1: Policies and About join Help and Learning for everyone (checked in react/pl1.mjs)
const PL1_OWN = /^\/pages\/(help\/policies|company\/about)\.html/;
const sd1Links = (sections, drop) => (sections ?? []).flatMap((x) => x.items ?? []).filter((it) => !drop(it[1] ?? "")).map((it) => it.slice(0, 4)).sort((a, b) => (a[1] + a[0]).localeCompare(b[1] + b[0]));
// RD2-fix (approved): each master list opens its own page, /pages/system/master-data/<list>.html (rd2fix.mjs M); Masters no longer links
// the Departments and Designations full pages (reached from their list's page): read past both on both sides
const RD2FIX_MASTERS = /^\/pages\/(system\/master-data\/[a-z-]+|users\/departments|access\/designations)\.html/;
const sd1Old = (raw) => ({ ...ruledShell(raw), sections: sd1Links(withOffices(raw.sections), (p) => F2_PLACE.test(p) || RD2FIX_MASTERS.test(p)) });
const sd1New = (raw, who) => ({ ...raw, sections: sd1Links(raw.sections, (p) => SD1_OWN.test(p) || MG1_OWN.test(p) || TE1_OWN.test(p) /* TE1 */ || CH1_OWN.test(p) /* CH1 */ || CD1_OWN.test(p) /* CD1 */ || OX1_OWN.test(p) /* OX1 */ || HD1_OWN.test(p) /* HD1 */ || PM1_OWN.test(p) /* PM1 */ || FT1_OWN.test(p) /* FT1 */ || PL1_OWN.test(p) /* PL1 */ || EN1_OWN.test(p) /* EN1 (behaviour) */ || AD1_OWN.test(p) /* AD1 */ || AD2_OWN.test(p) /* AD2 (behaviour) */ || RD2FIX_MASTERS.test(p) /* RD2-fix */ || RC1_OWN.test(p) /* RC1 (behaviour) */ || PY1_OWN.test(p) /* PY1 (behaviour) */ || CV1_VISITS.test(p) || I1_PAGE.test(p) || ((who === "hr" || who === "fin") && AS2_PAGES.test(p))).map(([x, ...rest]) => [RD2_NAMES[x] ?? x, ...rest]) });
// RD2 addendum (ruled): Time's Offices is "Office locations" and Me's Documents is "My documents" in the app's sidebar; the same pages
const RD2_NAMES = { "Office locations": "Offices", "My documents": "Documents" };
const ruledPhone = (s) => (s.toggle?.[0] ? { ...s, shown: [s.shown[0], `About ${COMPANY}`, ...s.shown.slice(1)] } : s);
// L1 (ruled): the brand panel's "© 2026 OfficeOS. All rights reserved." line is gone; the footer says "© <year> <company> · Powered by OfficeOS"
const ruledAuth = (s) => ({ ...s, text: s.text?.replace(/^O OfficeOS /, `N ${COMPANY} `).replace(/ © 2026 OfficeOS\. All rights reserved\./, ""), title: s.title?.replace(/\| OfficeOS$/, `| ${COMPANY}`) });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(9)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const j = JSON.stringify;

async function open(base, who, page, width = 1280, theme = "light", init = null) {
  const ctx = await browser.newContext({ ...SIZES[width], timezoneId: "Asia/Kolkata" });
  await useLocalFonts(ctx);
  await ctx.clock.setFixedTime(new Date("2026-09-28T10:00:00+05:30"));
  await ctx.addInitScript(([w, th]) => {
    if (sessionStorage.getItem("shell-set")) return;
    sessionStorage.setItem("shell-set", "1");
    localStorage.clear();
    localStorage.setItem("officeos:asset-requests", JSON.stringify({ version: 1, nextNum: 3, records: [{ id: "ARQ-1", userId: "EMP-1105", assetType: "laptop", reason: "My laptop is over 3 years old and too slow for builds", replacesTag: "AST-0188", status: "cancelled", stage: "done", managerId: "EMP-1029", appliedOn: "2026-09-17", assetTag: null, history: [{ stage: "manager", byUserId: "EMP-1105", decision: "applied", at: "2026-09-17T04:45:00.000Z", note: "" }, { stage: "done", byUserId: "EMP-1105", decision: "cancelled", at: "2026-09-18T04:45:00.000Z", note: "" }] }, { id: "ARQ-2", userId: "EMP-1017", assetType: "monitor", reason: "A second monitor for the weekly sales reports", replacesTag: null, status: "cancelled", stage: "done", managerId: null, appliedOn: "2026-09-24", assetTag: null, history: [{ stage: "manager", byUserId: "EMP-1017", decision: "applied", at: "2026-09-24T07:10:00.000Z", note: "" }, { stage: "done", byUserId: "EMP-1017", decision: "cancelled", at: "2026-09-25T07:10:00.000Z", note: "" }] }] }));   // IT2 (behaviour): the old asset-request chain is closed in the app (nothing of it waits), so both sides start with its two seed requests cancelled
    localStorage.setItem("officeos:theme", JSON.stringify(th));
    localStorage.setItem("officeos:sidebar", JSON.stringify("collapsed"));   // S1: the rail (1280 opens expanded by default; side.mjs checks that)
    if (w) localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 }));
  }, [WHO[who] ?? null, theme]);
  if (init) await ctx.addInitScript(init);
  const t = await ctx.newPage();
  const errs = []; t.on("pageerror", (e) => errs.push(e.message)); t.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  await t.goto(base + "/pages/" + page); await t.waitForLoadState("load");
  await t.evaluate(() => document.fonts.ready); await t.waitForTimeout(350);
  return { ctx, t, errs };
}

const readShell = (t) => t.evaluate(() => {
  const tx = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : null);
  const sb = document.querySelector(".sidebar"), top = document.querySelector(".topbar");
  const path = (a) => new URL(a.href, location.href).pathname + new URL(a.href, location.href).search;
  const actions = [...top.querySelector(".topbar__actions").children].filter((c) => c.id !== "topbar-help").map((c) => {   // FIN (F24): the app's Help icon (finr B checks it)
    const b = c.matches("button") ? c : c.querySelector(":scope > button");
    return { tag: c.className || c.tagName, label: b.getAttribute("aria-label"), title: b.getAttribute("title"), dot: b.hasAttribute("data-waiting"), popup: b.getAttribute("aria-haspopup") };
  });
  return {
    role: document.documentElement.dataset.role, drawn: document.documentElement.hasAttribute("data-nav-drawn"),
    brand: tx(sb.querySelector(".sidebar__brand")), profile: tx(sb.querySelector(".nav__profile")),
    sections: [...sb.querySelectorAll(".nav__section")].map((s) => ({
      cls: [...s.classList].sort().join(" "), trigger: s.querySelector(".nav__trigger") ? [s.querySelector(".nav__trigger").getAttribute("aria-label"), s.querySelector(".nav__trigger").getAttribute("aria-expanded")] : null,
      title: tx(s.querySelector(".nav__group-title")),
      items: [...s.querySelectorAll(".nav__panel a, .nav__items > .nav__row > a.nav__item" /* RD1: no accordion panels; the rows */)].map((a) => [tx(a), path(a), a.classList.contains("is-active"), a.getAttribute("aria-current"), a.dataset.label ?? null, a.querySelector("svg").getAttribute("class"), a.querySelector("svg path").getAttribute("d").slice(0, 20)]),
    })),
    signout: tx(sb.querySelector(".nav__signout")), footer: sb.querySelector(".sidebar__footer") ? [sb.querySelector(".sidebar__footer").getAttribute("aria-label"), tx(sb.querySelector(".sidebar__footer-text"))] : null,
    crumbs: tx(top.querySelector(".topbar__left")), actions,
    avatar: [tx(top.querySelector(".avatar")) || top.querySelector(".avatar").dataset.initials /* POLISH-1 (D16): initials by CSS */, top.querySelector(".avatar").getAttribute("title")],
    account: [...top.querySelectorAll(".dropdown:last-child .dropdown__item")].map((a) => [tx(a), a.href ? path(a) : null]),
    search: [top.querySelector(".topbar__search input").getAttribute("placeholder"), tx(top.querySelector(".topbar__search kbd"))],
  };
});
function compare(n, label, a, b) {
  const diff = Object.keys(a).filter((k) => j(a[k]) !== j(b[k]));
  check(n, label, diff.length === 0, diff.length ? diff.map((k) => `${k}: old ${j(a[k])} new ${j(b[k])}`).join(" ; ") : `${a.sections?.length ?? ""} sections, ${a.actions?.length ?? ""} actions, "${a.crumbs ?? ""}"`);
}

if (ONLY.includes("D")) {
  console.log("--- D. The drawn shell at 1280 ---");
  for (const who of Object.keys(PAGES)) for (const page of PAGES[who]) {
    const o = await open(O, who, page), n = await open(N, who, page);
    const od = sd1Old(await readShell(o.t));   // SD1: the links as one list (above)
    // ROUNDB (RT4c, ruled): the sidebar's brand, profile row, Sign out and footer became OfficeOS's head and one user card: read past
    // here on both sides; roundb.mjs H and U check them
    const rb = (s) => ({ ...s, brand: "ROUNDB", profile: "ROUNDB", signout: "ROUNDB", footer: "ROUNDB" });
    compare(`D.${who}.${page.split("/")[1].replace(".html", "")}`, `${who} on ${page}`, rb(od), rb(sd1New(await readShell(n.t), who)));
    if (o.errs.length || n.errs.length) check(`D.${who}.err`, "no page errors", false, j([o.errs, n.errs]));
    await o.ctx.close(); await n.ctx.close();
  }
}

if (ONLY.includes("R")) {
  console.log("\n--- R. The rail ---");
  const o = await open(O, "admin", "leave/my-leave.html"), n = await open(N, "admin", "leave/my-leave.html");
  // RD1: the rail has no flyouts any more (design-ref sidebar-*-rail.png, ruled: spec over look pins): every item is its own icon link, its
  // label in a chip beside it on hover or keyboard focus, Esc hides the chip. R1 and R2 check that on the new app (the old rail's flyout
  // steps are no longer compared).
  if (await n.t.evaluate(() => document.documentElement.hasAttribute("data-nav-wide"))) { await n.t.click("#sidebar-toggle"); await n.t.waitForTimeout(300); }
  const first = n.t.locator("#sidebar__nav .rail__btn").first();   // POLISH-1 (D6), POLISH-2: the rail's icons are its sections (polish1.mjs checks the flyouts)
  await first.focus(); await n.t.waitForTimeout(150);
  const chip = await first.evaluate((e) => [e.dataset.label, getComputedStyle(e, "::before").content, document.activeElement === e]);
  await n.t.keyboard.press("Escape"); await n.t.waitForTimeout(150);
  const gone = await first.evaluate((e) => getComputedStyle(e, "::before").content);
  await n.t.keyboard.press("Tab"); await n.t.waitForTimeout(150);
  const next = await n.t.evaluate(() => [document.activeElement?.matches(".rail__btn, .rail__pin"), getComputedStyle(document.activeElement, "::before").content]);
  check("R1", "RD1: the rail's items are links reached by Tab, each with its label chip on focus; Esc hides it until focus moves", chip[2] && chip[1] === `"${chip[0]}"` && (gone === "none" || gone === "normal") && next[0] && next[1] !== "none", j({ chip, gone, next }));
  const head = await n.t.evaluate(() => { const s = document.querySelector("#sidebar__nav .nav__section:not(.nav__recent)"); return [s?.dataset.group, s?.querySelector("a.nav__item")?.dataset.label]; });
  check("R2", "RT3: the rail's first group is Home and it starts with Dashboard", head[0] === "Home" && head[1] === "Dashboard", j(head));
  await o.ctx.close(); await n.ctx.close();
}

if (ONLY.includes("Q")) {
  console.log("\n--- Q. Search ---");
  for (const who of ["admin", "emp"]) {
    const o = await open(O, who, "leave/my-leave.html"), n = await open(N, who, "leave/my-leave.html");
    const res = async (t, q) => {
      await t.fill(".topbar__search input", q); await t.waitForTimeout(250);   // HD1: the search waits 90 ms before it lists; 100 ms read the last word's list under load
      // SD1: a result's second line is now its sidebar group (a page) or department (a person), so only its name is compared; the
      // person's own requests (a new kind) are read past on the app's side; sd1.mjs S checks both
      return t.evaluate(() => { const l = document.getElementById("search-results"); const all = [...l.children], act0 = all.find((c) => c.classList.contains("is-active")); const kept = all.filter((c) => !c.querySelector("[data-kind=request],[data-kind=approval],[data-kind=employee],[data-kind=letter]") && c.getAttribute("role") !== "presentation" && !/\/users\/(user-profile|directory)\.html/.test(c.getAttribute("href") ?? "")); const act1 = act0 && kept.includes(act0) ? act0 : kept[0]; /* CD1: a People hit read past may have been the active one */ return [l.hidden, kept.map((c) => [(c.firstElementChild ?? c).textContent.trim().replace(/^No results$/, "No matches"), c.getAttribute("href"), c === act1 && Boolean(act0), c.getAttribute("role")])]; });
    };
    for (const q of ["le", "pay", "arj", "zzz"]) {
      let [a0, b] = [await res(o.t, q), await res(n.t, q)];
      b = [b[0], b[1].filter(([, h]) => !h || !(I1_PAGE.test(new URL(h, "http://x/pages/leave/").pathname) || CD1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) || OX1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* OX1 */ || HD1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* HD1 */ || PM1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* PM1 */ || EN1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* EN1 */ || AD1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* AD1 */ || AD2_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* AD2 */ || RC1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* RC1 */ || PY1_OWN.test(new URL(h, "http://x/pages/leave/").pathname) /* PY1 */ || SD1_OWN.test(new URL(h, "http://x/pages/leave/").pathname)))];   // I1: the app's own import and export pages read past (SD1: and Announcements, Help)
      const a = [a0[0], a0[1].filter(([, h]) => !h || !F2_PLACE.test(new URL(h, "http://x/pages/leave/").pathname))];   // F2: placeholder pages read past
      if (a[1].length < a0[1].length || b[1].length < a[1].length) { const k = Math.min(a[1].length, b[1].length); a[1] = a[1].slice(0, k); b = [b[0], b[1].slice(0, k)]; }   // F2 (I1: either side shortened)   // F2: the result limit lets later matches in where they were
      const norm = (r) => j([r[0], r[1].map(([x, h, act, role]) => [x, h ? new URL(h, "http://x/pages/leave/").pathname + new URL(h, "http://x/pages/leave/").search : null, act, role])]);
      // RT3: the app lists pages in its sidebar's order (Home, Me, My team, People, Time ...), so where the old order differs the new one is pinned
      const RT3_Q = { "admin.le": ["My leave", "Team leave", "Letters"] /* RD2: the Company group (Learning) now comes before Time, so Leave approvals falls past the old list's length */ }, pin = RT3_Q[`${who}.${q}`];
      if (pin) check(`Q.${who}.${q}`, `${who} searches "${q}" (RT3: the new group order)`, j(b[1].map(([x]) => x)) === j(pin) && b[1][0][2] === true && a[1][0][0] === b[1][0][0], `old ${norm(a)} new ${norm(b)}`);
      else check(`Q.${who}.${q}`, `${who} searches "${q}"`, norm(a) === norm(b), norm(a) === norm(b) ? `${b[1].length} results` : `old ${norm(a)} new ${norm(b)}`);
    }
    await o.t.fill(".topbar__search input", "pay"); await n.t.fill(".topbar__search input", "pay"); await n.t.waitForTimeout(250);   // CD1: the search waits 90 ms before it lists
    await o.t.keyboard.press("ArrowDown"); await n.t.keyboard.press("ArrowDown");
    await Promise.all([o.t.keyboard.press("Enter"), n.t.keyboard.press("Enter")]); await o.t.waitForTimeout(700); await n.t.waitForTimeout(300);
    check(`Q.${who}.enter`, `${who}: ArrowDown + Enter on "pay" opens the same page`, new URL(o.t.url()).pathname === new URL(n.t.url()).pathname, [o.t.url(), n.t.url()].join(" | "));
    await o.ctx.close(); await n.ctx.close();
  }
}

if (ONLY.includes("T")) {
  console.log("\n--- T. The Appearance menu ---");
  const o = await open(O, "hr", "leave/my-leave.html"), n = await open(N, "hr", "leave/my-leave.html");
  const st = (t) => t.evaluate(() => ({ open: document.querySelector(".theme-menu").closest(".dropdown").classList.contains("is-open"), theme: document.documentElement.dataset.theme ?? null, accent: document.documentElement.dataset.accent ?? null,
    pressed: [...document.querySelectorAll(".theme-menu [aria-pressed='true'], .theme-menu [role='radio'][aria-checked='true']")].map((b) => b.textContent || b.getAttribute("aria-label")) /* RT2: the swatches are radios */, current: document.querySelector(".theme-menu__current").textContent }));
  const steps = async (t) => {
    const out = [];
    await t.click('button[aria-label="Appearance"]'); await t.waitForTimeout(100); out.push(await st(t));
    await t.click('[data-theme-choice="dark"]'); await t.waitForTimeout(100); out.push(await st(t));
    await t.click((await t.$('[data-accent-choice="deep-teal"]')) ? '[data-accent-choice="deep-teal"]' : '[data-accent-choice="teal"]'); await t.waitForTimeout(100); out.push(await st(t));   // RT2: the new swatches
    await t.keyboard.press("Escape"); await t.waitForTimeout(100); out.push(await st(t), await t.evaluate(() => document.activeElement.getAttribute("aria-label")));
    return out;
  };
  // RT2: the new chooser (6 new swatches, a custom colour, its own wording) is compared by shape: open or not, the theme, how many
  // choices are pressed, where focus goes on Esc; its words and accent names are read past (rt2.mjs C checks the chooser)
  const shapeT = (r) => j(r.map((x) => (x && typeof x === "object" ? { open: x.open, theme: x.theme, pressed: x.pressed.length } : x)));
  const [a, b] = [await steps(o.t), await steps(n.t)];
  check("T1", "open, Dark, Teal (RT2: Deep teal), Esc: the same states", shapeT(a) === shapeT(b), shapeT(a) === shapeT(b) ? j(b) : `old ${j(a)} new ${j(b)}`);
  await o.ctx.close(); await n.ctx.close();
}

if (ONLY.includes("N")) {
  console.log("\n--- N. Router navigation and no text rewritten after paint (new only) ---");
  const watch = () => {
    window.__rewrites = []; window.__marker = "kept";
    new MutationObserver((ms) => ms.forEach((m) => {
      const el = m.target.nodeType === 3 ? m.target.parentElement : m.target;
      if (el?.closest?.(".topbar, .sidebar") && m.type === "characterData") window.__rewrites.push(el.className + ": " + m.oldValue + " -> " + m.target.data);
    })).observe(document, { subtree: true, characterData: true, characterDataOldValue: true });
  };
  const n = await open(N, "emp", "leave/my-leave.html", 1280, "light", watch);
  await n.t.evaluate(() => document.querySelector('.sidebar a[href="/pages/requests/my-requests.html"]').click()); await n.t.waitForTimeout(250);   // inside a closed flyout
  const after = await n.t.evaluate(() => [location.pathname, window.__marker, document.querySelector(".topbar__left strong").textContent, document.querySelector(".nav__item.is-active")?.getAttribute("href"), document.title]);
  check("N1", "a sidebar link opens its page through the router (no full load)", after[0] === "/pages/requests/my-requests.html" && after[1] === "kept" && after[3] === after[0], j(after));
  await n.t.goBack(); await n.t.waitForTimeout(250);
  const back = await n.t.evaluate(() => [location.pathname, window.__marker, document.querySelector(".topbar__left strong").textContent, document.title, document.querySelector("main h1").textContent]);
  check("N2", "Back returns to My leave, still without a full load", back[0] === "/pages/leave/my-leave.html" && back[1] === "kept" && back[2] === "My leave" && back[4] === "My leave", j(back));
  const rw = await n.t.evaluate(() => window.__rewrites);
  const rwOther = rw.filter((x) => !/^: (My leave|My requests) -> (My leave|My requests)$/.test(x));   // CI1: the shell stays mounted, so the title the navigation itself changes is rewritten in the same commit as the page
  check("N3", "no text in the topbar or sidebar rewritten in place after paint (but the page title the navigation itself changes)", rwOther.length === 0, j(rwOther.slice(0, 5)));
  check("N4", "no page errors", !n.errs.length, j(n.errs));
  await n.ctx.close();
}

if (ONLY.includes("F")) {
  console.log("\n--- F. No role-colour flash (new only) ---");
  for (const [who, page] of [["emp", "announcements/announcements.html"], ["emp", "leave/my-leave.html"], ["fin", "announcements/announcements.html"], ["hr", "users/users-list.html"], ["hr", "dashboard/hr.html"]]) {
    const firstFrame = () => {
      window.__bars = [];
      const tick = () => { const b = document.querySelector(".topbar"); if (b) window.__bars.push(getComputedStyle(b).backgroundColor + "|" + document.documentElement.dataset.role); if (window.__bars.length < 40) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    const n = await open(N, who, page, 1280, "light", firstFrame);
    const bars = await n.t.evaluate(() => [...new Set(window.__bars)]);
    check(`F.${who}.${page.split("/")[1].replace(".html", "")}`, `${who} on ${page}: one bar colour from the first frame`, bars.length === 1, j(bars));
    await n.ctx.close();
  }
}

// ---------------- round 3 ----------------
if (ONLY.includes("P")) {
  console.log("\n--- P. The phone shell at 412: the topbar, the back arrow, the drawer (accordion), Esc ---");
  const phoneRead = (t) => t.evaluate(() => {
    const vis = (e) => Boolean(e) && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
    const top = document.querySelector(".topbar"), sb = document.querySelector(".sidebar");
    return { back: vis(top.querySelector(".topbar__back")) ? new URL(top.querySelector(".topbar__back").href).pathname : null, hasBack: document.documentElement.hasAttribute("data-has-back"),
      toggle: [vis(top.querySelector(".topbar__menu-toggle")), top.querySelector(".topbar__menu-toggle").getAttribute("aria-label"), top.querySelector(".topbar__menu-toggle").getAttribute("aria-expanded")],
      title: top.querySelector(".topbar__left strong").textContent, shown: [...top.querySelectorAll("button, a")].filter((b) => b.id !== "topbar-help" /* FIN (F24): the Help link, finr B */).filter(vis).map((b) => b.getAttribute("aria-label") ?? b.textContent.trim()),
      drawer: sb.classList.contains("is-open"), open: [...sb.querySelectorAll(".nav__section.is-open .nav__trigger")].map((b) => b.getAttribute("aria-label")),
      profile: vis(sb.querySelector(".nav__profile")) ? sb.querySelector(".nav__profile").textContent.replace(/\s+/g, " ").trim() : null, signout: vis(sb.querySelector(".nav__signout")),
      inSidebar: sb.contains(document.activeElement), focus: document.activeElement === document.body ? "(body)" : document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent.trim().slice(0, 30), ready: document.documentElement.hasAttribute("data-phone-ready"), mainShown: vis(document.querySelector("main")) };
  });
  for (const [who, page] of [["emp", "leave/my-leave.html"], ["admin", "users/user-form.html"], ["emp", "leave/apply-leave.html"], ["admin", "dashboard/admin.html"]]) {
    const o = await open(O, who, page, 412), n = await open(N, who, page, 412);
    await o.t.waitForTimeout(800);
    const steps = async (t) => {
      const out = [await phoneRead(t)];
      const opener = (await t.isVisible(".topbar__menu-toggle")) ? ".topbar__menu-toggle" : !(await t.isVisible(".topbar__back")) && (await t.isVisible("#bottom-more")) ? "#bottom-more" : null;   // RD1: under 640 px the bottom bar's More opens the menu (on a detail page too: rd1.mjs; here compared where the old page had a menu button)
      if (!opener) return out;   // a detail page: the back arrow has the menu button's place
      await t.click(opener); await t.waitForTimeout(250); out.push(await phoneRead(t));
      const other = await t.$$(".sidebar .nav__section:not(.is-open) .nav__trigger");
      // SD1: "another section" is read past: the groups differ (an Employee's third group is a single link now)
      await t.keyboard.press("Escape"); await t.waitForTimeout(250); out.push(await phoneRead(t));
      return out;
    };
    // SD1: which group is open and the focused words are read past (the group of the page you're on opens; the drawer focuses that
    // page's link, or the first stop); that focus is inside the drawer is compared (inSidebar)
    // ROUNDB: the drawer's profile row and Sign out became the user card (roundb.mjs U7): read past
    // RD1: under 640 px the menu button is the bottom bar's More (brief: Home + 3 + More): the top bar's own toggle (hidden) is read past
    const sd1Phone = (r) => r.map(({ open: _o, focus: _f, profile: _p, signout: _s, ...x }) => ({ ...x, toggle: x.toggle.slice(1), shown: x.shown.filter((s) => !/^(Open|Close) menu$/.test(s)) }));
    const [a, b] = [sd1Phone((await steps(o.t)).map(ruledPhone)), sd1Phone(await steps(n.t))];
    const name = `P.${who}.${page.split("/")[1].replace(".html", "")}`;
    check(name, `${who} on ${page} at 412: topbar, drawer open, another section, Esc`, j(a) === j(b), j(a) === j(b) ? j(b.at(-1)).slice(0, 300) : `see ${name}.json`);
    if (j(a) !== j(b)) fs.writeFileSync(path.join(SHOTS, `${name}.json`), JSON.stringify({ old: a, new: b }, null, 1));
    await o.t.screenshot({ path: path.join(SHOTS, `phone-${who}-${page.split("/")[1].replace(".html", "")}-drawer-old.png`) }).catch(() => {});
    await o.ctx.close(); await n.ctx.close();
  }
}

if (ONLY.includes("B")) {
  console.log("\n--- B. The bell: the list of what waits, a card, Esc, See all ---");
  for (const [who, width] of [["hr", 1280], ["admin", 1280], ["mgr", 1280], ["hr", 412]]) {
    const o = await open(O, who, "leave/my-leave.html", width), n = await open(N, who, "leave/my-leave.html", width);
    const read = (t) => t.evaluate(() => {
      const vis = (e) => Boolean(e) && !e.hidden && e.getClientRects().length > 0;
      const p = document.getElementById("bell-panel"), c = document.getElementById("approval-card");
      const bell = document.querySelector(".topbar__icon-btn--dot");
      return { bell: [bell.getAttribute("aria-label"), bell.getAttribute("aria-expanded"), bell.hasAttribute("data-waiting")],
        // the card as the old one drew it: round 13b's Reject / Approve (its footer's .btn-group) left out; req.mjs K checks them
        panel: vis(p) ? p.innerText.replace(/\s+/g, " ").trim() : null, card: c?.classList.contains("is-open") ? [c.dataset.state, (() => {
          const copy = c.cloneNode(true); copy.querySelector(".modal__footer .btn-group")?.remove(); document.body.append(copy);
          const text = copy.innerText.replace(/\s+/g, " ").trim(); copy.remove(); return text; })()] : null,
        focus: document.activeElement?.id || document.activeElement?.getAttribute("aria-label") };
    });
    const steps = async (t) => {
      const out = [await read(t)];
      await t.click(".topbar__icon-btn--dot"); await t.waitForTimeout(500); out.push(await read(t));
      if (await t.$(".bell-panel__item")) { await t.click(".bell-panel__item"); await t.waitForTimeout(250); out.push(await read(t)); await t.keyboard.press("Escape"); await t.waitForTimeout(150); out.push(await read(t)); }
      await t.click(".topbar__icon-btn--dot"); await t.waitForTimeout(300); out.push(await read(t));
      await t.click("#bell-panel .bell-panel__footer a"); await t.waitForTimeout(900); out.push(new URL(t.url()).pathname);
      return out;
    };
    const [a, b] = [await steps(o.t), await steps(n.t)];
    const fs1 = (v) => j(v).replace(/ ?Entered as text/g, "");   // FS1 (the brief, item 4): an old claim's receipt text is labelled "Entered as text" on the card (fs1.mjs V6)
    check(`B.${who}.${width}`, `${who} at ${width}: bell, list, card, Esc, See all`, fs1(a) === fs1(b), j(a) === j(b) ? j(b[1]).slice(0, 300) : `old ${j(a)} new ${j(b)}`);
    if (o.errs.length || n.errs.length) check(`B.${who}.err`, "no page errors", false, j([o.errs, n.errs]));
    if (width === 412 || who === "hr") { await n.t.goBack(); await n.t.waitForTimeout(300); await n.t.click(".topbar__icon-btn--dot"); await n.t.waitForTimeout(400); await n.t.screenshot({ path: path.join(SHOTS, `bell-${who}-${width}-new.png`) }); }
    await o.ctx.close(); await n.ctx.close();
  }
}

if (ONLY.includes("A")) {
  console.log("\n--- A. The sign-in and error pages: markup, links, forms, toasts ---");
  const read = (t) => t.evaluate(() => {
    const m = document.querySelector("main.auth");
    return { cls: m?.className, style: m?.getAttribute("style"), text: m?.innerText.replace(/\s+/g, " ").trim(), links: [...(m?.querySelectorAll("a") ?? [])].map((a) => [a.textContent.trim(), a.getAttribute("href") === "#" || a.getAttribute("href").startsWith("javascript") ? a.getAttribute("href") : new URL(a.href).pathname]),
      role: document.documentElement.dataset.role, title: document.title, sidebar: Boolean(document.querySelector(".sidebar")) };
  });
  const toast = (t) => t.evaluate(() => [...document.querySelectorAll(".toast")].map((e) => e.className + " | " + e.innerText.replace(/×/g, "").trim()));
  const E1_AUTH = ["auth/login.html", "auth/forgot-password.html", "auth/reset-password.html"];
  for (const who of [null, "emp", "fin"]) for (const page of ["auth/login.html", "auth/forgot-password.html", "auth/reset-password.html", "auth/two-factor.html", "errors/403.html", "errors/404.html", "errors/500.html"]) {
    if (who && page.startsWith("auth/") && page !== "auth/forgot-password.html") continue;
    if (E1_AUTH.includes(page)) continue;   // E1 (ruled): the app's own sign-in pages now (e1.mjs L, F)
    const o = await open(O, who ?? "out", page), n = await open(N, who ?? "out", page);
    const [a, b] = [ruledAuth(await read(o.t)), await read(n.t)];
    check(`A.${who ?? "out"}.${page.split("/")[1].replace(".html", "")}`, `${who ?? "signed out"} on ${page}`, j(a) === j(b), j(a) === j(b) ? `${a.links.length} links, role ${a.role}` : `old ${j(a)} new ${j(b)}`);
    await o.ctx.close(); await n.ctx.close();
  }
  const E1_FLOWS = new Set(E1_AUTH);
  const flows = {
    "auth/reset-password.html": async (t) => { await t.fill("#rp-new", "abc12345"); await t.fill("#rp-confirm", "abc"); await t.click("form button[type=submit]"); await t.waitForTimeout(200);
      const e1 = await t.evaluate(() => [document.querySelector(".form-error")?.textContent, document.activeElement.id]);
      await t.fill("#rp-confirm", "abc12345"); await t.click("form button[type=submit]"); await t.waitForTimeout(200); return [e1, await t.evaluate(() => document.querySelectorAll(".form-error").length), await toast(t)]; },
    "auth/two-factor.html": async (t) => { await t.click("form button[type=submit]"); await t.waitForTimeout(200);
      const e1 = await t.evaluate(() => [document.querySelector(".form-error")?.textContent, document.activeElement.className]);
      const boxes = await t.$$(".otp__input"); for (const [i, b] of boxes.entries()) await b.type(String(i + 1));
      await t.click("form button[type=submit]"); await t.waitForTimeout(300); const ts = await toast(t); await t.waitForTimeout(1600);
      return [e1, ts, new URL(t.url()).pathname, await t.evaluate(() => JSON.parse(localStorage.getItem("officeos:session"))?.employeeId)]; },
    "auth/forgot-password.html": async (t) => { const ph = await t.$("[data-not-implemented]"); if (ph) { await ph.click(); await t.waitForTimeout(200); }
      const ts = await toast(t); await t.click('main a[href="login.html"]'); await t.waitForTimeout(700); return [ts, new URL(t.url()).pathname]; },
    "auth/login.html": async (t) => { await t.click('[data-demo-role="fin"]'); await t.waitForTimeout(800); return [new URL(t.url()).pathname, await t.evaluate(() => JSON.parse(localStorage.getItem("officeos:session"))?.employeeId)]; },
  };
  for (const [page, flow] of Object.entries(flows).filter(([p]) => !E1_FLOWS.has(p))) {
    const o = await open(O, "out", page), n = await open(N, "out", page);
    const [a, b] = [await flow(o.t), await flow(n.t)];
    check(`A.flow.${page.split("/")[1].replace(".html", "")}`, `${page}: the page's own behaviour`, j(a) === j(b), j(a) === j(b) ? j(b) : `old ${j(a)} new ${j(b)}`);
    if (o.errs.length || n.errs.length) check(`A.flow.err`, "no page errors", false, j([o.errs, n.errs]));
    await o.ctx.close(); await n.ctx.close();
  }
  for (const [page, width, theme] of [["auth/login.html", 1280, "light"], ["auth/login.html", 412, "dark"], ["errors/403.html", 1280, "dark"], ["auth/two-factor.html", 412, "light"]]) for (const [side, base] of [["old", O], ["new", N]]) {
    const x = await open(base, "out", page, width, theme);
    await x.t.screenshot({ path: path.join(SHOTS, `public-${page.split("/")[1].replace(".html", "")}-${width}-${theme}-${side}.png`) }); await x.ctx.close();
  }
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Shots ---");
  let k = 0;
  for (const [who, page] of [["admin", "dashboard/admin.html"], ["emp", "leave/my-leave.html"]]) for (const width of [1280, 412]) for (const theme of ["light", "dark"]) for (const [side, base] of [["old", O], ["new", N]]) {
    const x = await open(base, who, page, width, theme);
    await x.t.screenshot({ path: path.join(SHOTS, `shell-${who}-${page.split("/")[1].replace(".html", "")}-${width}-${theme}-${side}.png`), animations: "disabled" });
    k++; await x.ctx.close();
  }
  const n = await open(N, "admin", "leave/my-leave.html");
  await n.t.hover("#sidebar__nav .rail__btn >> nth=2" /* POLISH-1 (D6): the rail's icons open a flyout */); await n.t.waitForTimeout(150);   // RD1: no section buttons (no accordion): an item's hover
  await n.t.screenshot({ path: path.join(SHOTS, "shell-admin-flyout-1280-new.png") });
  await n.t.click('button[aria-label="Appearance"]'); await n.t.waitForTimeout(150);
  await n.t.screenshot({ path: path.join(SHOTS, "shell-admin-theme-menu-1280-new.png") });
  await n.t.keyboard.press("Escape"); await n.t.fill(".topbar__search input", "le"); await n.t.waitForTimeout(150);
  await n.t.screenshot({ path: path.join(SHOTS, "shell-admin-search-1280-new.png") });
  await n.ctx.close();
  check("S1", "shots written", fs.readdirSync(SHOTS).filter((f) => f.startsWith("shell-")).length === k + 3, `${k + 3} files`);
}

await browser.close();
console.log(`\nshell: passed ${passed}, failed ${failed}; ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);
