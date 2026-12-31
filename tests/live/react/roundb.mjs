// Round B's harness (bundled Chromium, headless): RT4c (the sidebar's head and user card, the open-page tabs, the table tools), the one
// Export per table, three pages on the shared Table, Nova clear of the last Approve on a phone, and CE1 (birthdays, anniversaries, wishes),
// read by meaning (words, attributes, stored records, file bytes, computed styles), never by pixels.
// usage: node roundb.mjs <app dist> <repo root> <shots dir>   [ONLY=HUTCOMVBDSE]
//   H  the sidebar's head: the OfficeOS mark and name (to the Dashboard), the role as a chip, the collapse button; no company name
//      or headcount in the sidebar (the company stays on About); the rail shows the mark only
//   U  ONE user card: the face (initials on the person's colour), name, email (cut short, whole on hover or tap), the Sign out icon button;
//      the rail: the face only, its menu on press; the card in the phone drawer too
//   T  the open-page tabs: the Dashboard first, pinned, never closed or dragged; open, reopen (address, query and scroll), the 9th closes
//      the least recently used, closing the shown tab shows its left neighbour, middle click; Tab options (count, keyboard, Close all);
//      per person; a page the person may not open never gets a tab; the unsaved-changes guard; none at 412; the sidebar in step
//   C  Columns: the count, hide and show, at least one stays, remembered per person, the exports follow; the quick status chips
//   O  one Export per table on Directory and Audit log (the table's menu; the module's CSV behind its CSV)
//   M  My attendance, My leave and the place requests on the shared Table (Filters, Columns, Export; cards on a phone)
//   V  Nova's button never rests on Approve or Reject, nor on anything pressable at the end of Approvals (412 and 360)
//   B  celebrations: the data rules (29 February, joined this year, no wedding date, the switch, the hide flag, sharing off), the card on
//      every role's dashboard and none when empty, never a year or an age, the wish sheet and its rules, the banner and the wall, the bell,
//      the confetti once a day and never under reduced motion, the audit row without the note
//   D  the two mutant probes' anchors (the Dashboard tab closable; a birthday with the switch off) are B3 and T3
//   S  the changed screens at 1280 and 412 (tabs at 900 too), light and dark
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node roundb.mjs --fixture <repo root> <file>). Today is Thursday
// 24 December 2026, 10:00 IST.
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const VIEW = "2026-12-24";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", DIVYA = "EMP-1061", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const NOTE = 'Many happy returns <b>bold</b> & "friends"';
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
  const S = await imp("data/store.js"), CAL = await imp("data/calendar.js"), CE = await imp("data/celebrations.js");
  S.getAllUsers();
  const empty = Object.fromEntries(mem);                       // the seed: switch off
  const set = [];
  set.push(CAL.setShowBirthdays(PRIYA, true).ok);
  const emptyOn = Object.fromEntries(mem);                     // the seed with the switch on: nothing in the next 7 days
  const emptyOnNow = CE.celebrationsFor(AARAV, VIEW);
  set.push(S.updateUser(AARAV, ARJUN, { dob: "1996-12-24" }).ok);
  set.push(S.updateUser(AARAV, KABIR, { dateOfJoining: "24 Dec 2023" }).ok);
  set.push(S.updateUser(AARAV, ROHAN, { dateOfJoining: "24 Dec 2026" }).ok);
  set.push(S.updateUser(AARAV, VIKRAM, { dob: "1993-12-27" }).ok);
  set.push(S.updateUser(AARAV, MEERA, { dob: "1990-12-24" }).ok);
  set.push(S.updateUser(AARAV, PRIYA, { dob: "1992-02-29" }).ok);
  set.push(CE.setCelebrationProfile(SNEHA, SNEHA, { marriageDate: "2015-12-26", shareMarriage: true }).ok);
  set.push(CE.setCelebrationProfile(ANANYA, ANANYA, { marriageDate: "2018-12-24", shareMarriage: false }).ok);
  set.push(CE.setCelebrationProfile(PRIYA, VIKRAM, { shareMarriage: true }).ok);       // HR: shared, but no date
  set.push(CE.setCelebrationProfile(MEERA, MEERA, { hideCelebrations: true }).ok);
  const SP = await imp("data/saved-places.js");
  set.push(SP.requestTemporaryPlace(ARJUN, { name: "Client office Noida", from: "2026-12-28", to: "2026-12-29", reason: "Client workshop" }, VIEW).ok);
  set.push(SP.requestTemporaryPlace(ARJUN, { name: "Partner office Gurugram", from: "2026-12-30", to: "2026-12-30", reason: "Partner review" }, VIEW).ok);
  const sneha = CE.sendWish(SNEHA, { toId: ARJUN, occasion: "birthday", day: VIEW, quick: "hbd", text: "Have a lovely day" }, VIEW);
  set.push(sneha.ok);
  const store = Object.fromEntries(mem);
  // switch off with the people's data in place: nothing anywhere
  const off = (() => {
    const keep = new Map(mem);
    CAL.setShowBirthdays(PRIYA, false);
    const r = { store: Object.fromEntries(mem), c: CE.celebrationsFor(AARAV, VIEW), mine: CE.myOccasionsToday(ARJUN, VIEW), wall: CE.wallFor(ARJUN, VIEW), occ: CE.occasionsOn(S.getUser(ARJUN), VIEW) };
    mem.clear(); for (const [k, v] of keep) mem.set(k, v);
    return r;
  })();
  const on = (id, iso) => CE.occasionsOn(S.getUser(id), iso).map((o) => `${o.occasion}:${o.label}`);
  const data = {
    leap: { y27_0228: on(PRIYA, "2027-02-28"), y27_0301: on(PRIYA, "2027-03-01"), y28_0229: on(PRIYA, "2028-02-29"), y28_0228: on(PRIYA, "2028-02-28") },
    rohan: on(ROHAN, VIEW), kabir: on(KABIR, VIEW), vikram27: on(VIKRAM, "2026-12-27"), ananya: on(ANANYA, VIEW), meera: on(MEERA, VIEW), sneha26: on(SNEHA, "2026-12-26"),
    forAarav: CE.celebrationsFor(AARAV, VIEW), forArjun: CE.celebrationsFor(ARJUN, VIEW), mine: CE.myOccasionsToday(ARJUN, VIEW),
    profileMissing: CE.celebrationProfile(ROHAN),
  };
  // the wish rules (after the browser's store is taken)
  const n0 = () => JSON.parse(mem.get("officeos:wishes")).list.length;
  const before = n0();
  const rules = {
    self: CE.sendWish(ARJUN, { toId: ARJUN, occasion: "birthday", day: VIEW, quick: "hbd" }, VIEW),
    dup: CE.sendWish(SNEHA, { toId: ARJUN, occasion: "birthday", day: VIEW, quick: "best" }, VIEW),
    notToday: CE.sendWish(KABIR, { toId: VIKRAM, occasion: "birthday", day: "2026-12-27", quick: "hbd" }, VIEW),
    long: CE.sendWish(KABIR, { toId: ARJUN, occasion: "birthday", day: VIEW, text: "x".repeat(201) }, VIEW),
    blank: CE.sendWish(KABIR, { toId: ARJUN, occasion: "birthday", day: VIEW, text: "  " }, VIEW),
    inactive: CE.sendWish(KABIR, { toId: DIVYA, occasion: "birthday", day: VIEW, quick: "hbd" }, VIEW),
    hidden: CE.sendWish(KABIR, { toId: MEERA, occasion: "birthday", day: VIEW, quick: "hbd" }, VIEW),
    notShared: CE.sendWish(KABIR, { toId: ANANYA, occasion: "marriage", day: VIEW, quick: "anniv" }, VIEW),
    quickOnly: CE.sendWish(KABIR, { toId: ARJUN, occasion: "birthday", day: VIEW, quick: "great-day" }, VIEW),
  };
  const afterDup = n0();
  const kabirWish = rules.quickOnly.wish;
  const othersEdit = CE.editWish(SNEHA, kabirWish.id, { text: "mine now" });
  const othersDelete = CE.deleteWish(SNEHA, kabirWish.id);
  const ownEdit = CE.editWish(KABIR, kabirWish.id, { text: "Edited note", quick: null });
  const walls = { arjun: CE.wallFor(ARJUN, VIEW).map((w) => w.fromId), kabir: CE.wallFor(KABIR, VIEW).length, sneha: CE.wallFor(SNEHA, VIEW).length,
    d27: CE.wallFor(ARJUN, "2026-12-27").length, d28: CE.wallFor(ARJUN, "2026-12-28").length, before: CE.wallFor(ARJUN, "2026-12-23").length };
  const ownDelete = CE.deleteWish(KABIR, kabirWish.id);
  const audit = [...mem.entries()].filter(([k]) => /audit/.test(k)).map(([, v]) => v).join("\n");
  const wishRows = audit.match(/[^{}]*"wish-sent"[^{}]*/g) ?? [];
  fs.writeFileSync(OUTFILE, JSON.stringify({ set, store, empty, emptyOn, emptyOnNow, off, data, rules, before, afterDup, othersEdit, othersDelete, ownEdit, ownDelete, walls, wishRows, snehaWish: sneha.wish }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "HUTCOMVBSE";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-roundb.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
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
const COMPANY = "Northwind";

async function make(who, { width = 1280, theme = "light", st = FX.store, clock = `${VIEW}T10:00:00+05:30`, motion = false, reduced = false, sidebar = "expanded", extra = {} } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true, ...(reduced ? { reducedMotion: "reduce" } : {}) });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date(clock));
  await ctx.addInitScript(([th, s, sb, ex]) => {
    if (localStorage.getItem("roundb:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    for (const [k, v] of Object.entries(ex)) localStorage.setItem(k, v);
    localStorage.setItem("roundb:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify(sb));
  }, [theme, st, sidebar, extra]);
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
const here = (t) => t.evaluate(() => location.pathname.replace(/^\/pages\//, "") + location.search);
const ls = (t, k) => t.evaluate((key) => localStorage.getItem(key), k);
const tabsOf = (t) => t.evaluate(() => [...document.querySelectorAll("#open-tabs .otab")].map((li) => ({ page: li.dataset.tab, active: li.classList.contains("is-active"), pinned: li.classList.contains("is-pinned"),
  x: Boolean(li.querySelector(".otab__x")), cur: li.querySelector(".otab__link")?.getAttribute("aria-current"), drag: li.querySelector(".otab__link")?.getAttribute("draggable") })));
const clickTab = (t, page) => t.click(`#open-tabs .otab[data-tab="${page}"] .otab__link`);
// the tools of the table at `sel` (the first shared table on the page by default)
const bar = (t, sel = "main table[data-tx-table]") => t.evaluate((s) => {
  document.querySelectorAll("[data-probe-bar]").forEach((e) => e.removeAttribute("data-probe-bar"));
  const tb = document.querySelector(s);
  const host = tb?.closest(".table-wrap")?.parentElement;
  const b = host?.querySelector(":scope > .tx-bar, :scope > .table__toolbar .tx-bar, :scope > * > .tx-bar");
  if (b) b.setAttribute("data-probe-bar", "1");
  return { table: tb?.dataset.txTable ?? null, filters: Boolean(b?.querySelector(".tx-btn--filters")), columns: Boolean(b?.querySelector(".tx-btn--columns")), export: Boolean(b?.querySelector(".tx-btn--export")),
    n: b?.querySelector(".tx-btn__n")?.textContent ?? null, heads: tb ? [...tb.querySelectorAll("thead th")].filter((th) => !th.hidden && th.getClientRects().length).map((th) => th.textContent.trim()) : [] };
}, sel);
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
async function csvOf(t) {
  await t.click("[data-probe-bar] .tx-btn--export"); await sleep(t, 150);
  const [dl] = await Promise.all([t.waitForEvent("download", { timeout: 20000 }), t.click(`[data-probe-bar] [role=menuitem][data-format="csv"]`)]);
  return csvRows(fs.readFileSync(await dl.path(), "utf8").replace(/^\uFEFF/, ""));
}

// ---------------- H. the sidebar's head ----------------
if (ONLY.includes("H")) {
  console.log("\n--- H. The sidebar's head ---");
  const a = await make("admin");
  await go(a, "users/directory.html", 700);
  const head = await a.t.evaluate((co) => {
    const sb = document.querySelector(".sidebar, #sidebar"), b = document.querySelector(".sidebar__brand");
    return { name: b?.querySelector(".sidebar__brand-name")?.textContent.trim(), mark: Boolean(b?.querySelector(".sidebar__logo")) /* RD1: the company's mark, was svg.office-mark */, href: b?.getAttribute("href"), label: b?.getAttribute("aria-label"),
      role: document.querySelector("#sidebar-role")?.textContent.trim(), roleShown: (() => { const r = document.querySelector("#sidebar-role"); return Boolean(r?.getClientRects().length) && getComputedStyle(r).display !== "none"; })(),
      toggle: Boolean(document.querySelector(".sidebar__toggle, [aria-controls='sidebar__nav']")), company: (sb?.innerText ?? "").includes(co), headcount: Boolean(document.querySelector("#sidebar-headcount, .sidebar__footer")),
      oldProfile: Boolean(document.querySelector(".nav__profile, .nav__signout")) };
  }, COMPANY);
  check("H1", "the sidebar's head: the company's mark and short name (RD1, design-ref; was OfficeOS), a link to the landing page (Home)", head.name === "Northwind Technologies" && head.mark && head.href === "/pages/dashboard/admin.html" && /Home/.test(head.label ?? ""), j(head));
  check("H2", "the role as a small chip (\"Admin\"), the collapse button kept", head.role === "Admin" && head.roleShown && head.toggle, j(head));
  check("H3", "no headcount line or old profile/sign-out rows in the sidebar (RD1: the company is named in its head now)", !head.headcount && !head.oldProfile, j(head));
  await a.t.click(".sidebar__brand"); await sleep(a.t, 500);
  check("H4", "the mark goes to the Dashboard", (await here(a.t)) === "dashboard/admin.html", await here(a.t));
  const about = await a.t.evaluate((co) => [...document.querySelectorAll("a[aria-label]")].some((l) => l.getAttribute("aria-label").includes(co)), COMPANY);
  check("H5", "the company is still named outside the sidebar (the top bar's About link)", about);
  await a.ctx.close();
  const r = await make("admin", { sidebar: "collapsed" });
  await go(r, "dashboard/admin.html", 700);
  const rail = await r.t.evaluate(() => {
    const vis = (e) => Boolean(e && e.getClientRects().length && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden" && e.getBoundingClientRect().width > 1);
    return { mark: vis(document.querySelector(".sidebar__brand .sidebar__logo")) /* RD1 */, name: vis(document.querySelector(".sidebar__brand-name")), role: vis(document.querySelector("#sidebar-role")) };
  });
  check("H6", "the collapsed rail shows the mark only (no name, no role chip)", rail.mark && !rail.name && !rail.role, j(rail));
  await r.ctx.close();
}

// ---------------- U. the user card ----------------
if (ONLY.includes("U")) {
  console.log("\n--- U. The user card ---");
  const a = await make("admin");
  await go(a, "dashboard/admin.html", 700);
  const card = await a.t.evaluate(() => {
    const c = document.querySelector("#sidebar-user"), f = c?.querySelector(".sidebar__user-face"), e = c?.querySelector("#sidebar-user-email");
    const outs = [...document.querySelectorAll(".sidebar button, .sidebar a")].filter((b) => b.getClientRects().length && /sign out/i.test(`${b.textContent} ${b.getAttribute("aria-label") ?? ""}`));
    return { n: document.querySelectorAll("#sidebar-user").length, face: (f?.textContent.trim() || f?.dataset.initials) /* POLISH-1 (D16): the initials are drawn by CSS from data-initials */, bg: f ? getComputedStyle(f).backgroundColor : null, name: c?.querySelector(".sidebar__user-name")?.textContent.trim(),
      email: e?.textContent.trim(), title: e?.getAttribute("title"), ell: e ? getComputedStyle(e).textOverflow : null, outLabel: c?.querySelector("#sidebar-signout")?.getAttribute("aria-label"), outs: outs.length };
  });
  // RD1 (design-ref): the card shows the face, the name and the role; pressing it opens the account menu, which has the email (whole) and Sign out
  const role = await a.t.evaluate(() => document.querySelector("#sidebar-user #sidebar-role")?.textContent.trim() ?? null);
  check("U1", "ONE user card: the face with the initials on a colour, the name, the role (RD1; was the email)", card.n === 1 && card.face === "AM" && card.bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(card.bg) && card.name === "Aarav Mehta" && role === "Admin", j({ ...card, role }));
  await a.t.click(".sidebar__user-card"); await sleep(a.t, 250);
  const acct = await a.t.evaluate(() => { const m = document.querySelector("#sidebar-user-menu"), e = m?.querySelector(".sidebar__user-who span[title]");
    const outs = [...document.querySelectorAll(".sidebar button, .sidebar a")].filter((b) => b.getClientRects().length && /sign out/i.test(`${b.textContent} ${b.getAttribute("aria-label") ?? ""}`));
    return { email: e?.textContent.trim() ?? null, title: e?.getAttribute("title") ?? null, out: m?.querySelector("#sidebar-user-signout")?.textContent.trim() ?? null, outs: outs.length }; });
  check("U2", "the email is in the account menu, whole in its title (RD1; was cut short in the card)", /@/.test(acct.email ?? "") && acct.title === acct.email, j(acct));
  check("U3", "one sign-out control in the sidebar: the account menu's \"Sign out\" (RD1; was an icon button)", acct.out === "Sign out" && acct.outs === 1, j(acct));
  check("U4", "RD1: the email shows whole in the menu (no tap to unfold it)", Boolean(acct.email) && acct.title === acct.email);
  await a.t.click("#sidebar-user-signout"); await sleep(a.t, 700);
  const out = { at: await here(a.t), session: await ls(a.t, "officeos:session") };
  check("U5", "Sign out signs out and shows the sign-in page", /^auth\/login\.html/.test(out.at) && !out.session, j(out));
  await a.ctx.close();
  const r = await make("admin", { sidebar: "collapsed" });
  await go(r, "dashboard/admin.html", 700);
  const rail = await r.t.evaluate(() => { const vis = (e) => Boolean(e && e.getClientRects().length && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 1); return { face: vis(document.querySelector(".sidebar__user-face")), name: vis(document.querySelector(".sidebar__user-name")), out: vis(document.querySelector("#sidebar-signout")) }; });
  await r.t.click(".sidebar__user-face"); await sleep(r.t, 300);
  const menu = await r.t.evaluate(() => { const m = document.querySelector("#sidebar-user-menu"); return m ? { items: [...m.querySelectorAll("[role=menuitem]")].map((i) => i.textContent.trim()), focus: document.activeElement?.getAttribute("role") } : null; });
  await r.t.keyboard.press("Escape"); await sleep(r.t, 200);
  const shut = await r.t.evaluate(() => ({ open: Boolean(document.querySelector("#sidebar-user-menu")), focus: document.activeElement?.classList.contains("sidebar__user-face") || document.activeElement?.classList.contains("sidebar__user-card") /* RD1: the card is the button */ }));
  check("U6", "the rail: the face only; pressing it opens the same menu (My account, Sign out); Esc closes it and returns focus", rail.face && !rail.name && !rail.out && menu && menu.items.includes("Sign out") && !shut.open && shut.focus, j({ rail, menu, shut }));
  await r.ctx.close();
  const p = await make("emp", { width: 412 });
  await go(p, "dashboard/employee.html", 700);
  await p.t.click(".topbar__menu-toggle:visible, #bottom-more:visible" /* RD1: under 640 px the bottom bar's More opens the menu */); await sleep(p.t, 500);
  const ph = await p.t.evaluate(() => { const c = document.querySelector("#sidebar-user"); const r = c?.getBoundingClientRect(); return c ? { vis: r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1, name: c.querySelector(".sidebar__user-name")?.textContent.trim(), out: Boolean(c.querySelector("#sidebar-signout, .sidebar__user-card[aria-haspopup=menu]")) /* RD1: Sign out is in the card's menu */ } : null; });
  check("U7", "the card is in the phone drawer too (412)", ph?.vis && ph.name === "Arjun Kapoor" && ph.out, j(ph));
  await p.ctx.close();
}

// ---------------- T. the open-page tabs ----------------
const PAGES = ["users/directory.html", "system/audit-log.html", "leave/my-leave.html", "attendance/my-attendance.html", "account/place-request.html", "requests/approvals-inbox.html", "account/my-profile.html"];
if (ONLY.includes("T")) {
  console.log("\n--- T. The open-page tabs ---");
  const a = await make("admin");
  await go(a, "dashboard/admin.html", 700);
  let tabs = await tabsOf(a.t);
  const nav = await a.t.evaluate(() => { const n = document.querySelector("#open-tabs"); return n ? { tag: n.tagName, label: n.getAttribute("aria-label"), aboveMain: n.getBoundingClientRect().bottom <= (document.querySelector("main")?.getBoundingClientRect().top ?? 0) + 1 } : null; });
  check("T1", "the tab row: a nav landmark \"Open pages\" between the top bar and the page", nav?.tag === "NAV" && nav.label === "Open pages" && nav.aboveMain, j(nav));
  check("T2", "sign-in lands on the Dashboard, tab one: pinned, shown, a link (aria-current), not draggable", tabs.length === 1 && tabs[0].page === "dashboard/admin.html" && tabs[0].pinned && tabs[0].active && tabs[0].cur === "page" && tabs[0].drag === "false", j(tabs));
  check("T3", "the Dashboard tab has no close button", !tabs[0].x, j(tabs));
  for (const p of PAGES.slice(0, 3)) await go(a, p, 500);
  tabs = await tabsOf(a.t);
  check("T4", "every page opened gets a tab, in order; the shown one is active (and the only aria-current)", j(tabs.map((x) => x.page)) === j(["dashboard/admin.html", ...PAGES.slice(0, 3)]) && tabs.filter((x) => x.active).length === 1 && tabs[3].active && tabs.filter((x) => x.cur === "page").length === 1, j(tabs));
  const look = await a.t.evaluate(() => { const t = document.querySelector("#open-tabs .otab.is-active"), x = t?.querySelector(".otab__x"), other = document.querySelector("#open-tabs .otab:not(.is-active):not(.is-pinned) .otab__x");
    const ti = t?.querySelector(".otab__title"); return { xVis: x ? getComputedStyle(x).opacity : null, otherX: other ? getComputedStyle(other).opacity : null, xLabel: x?.getAttribute("aria-label"), ell: ti ? getComputedStyle(ti).textOverflow : null, dom: t?.dataset.dom, side: document.querySelector(".sidebar [aria-current='page']")?.getAttribute("href") }; });
  check("T5", "the active tab shows its close (\"Close <title>\"), the others only on hover/focus; the title cut with an ellipsis; the area's colour", look.xVis === "1" && look.otherX === "0" /* POLISH-1 (D21): the x shows on the active tab and on hover/focus again; RD1 (F9) had it on every tab but Home */ && /^Close /.test(look.xLabel ?? "") && look.ell === "ellipsis" /* RD1: no area colour (no per-module colours); was Boolean(look.dom) */, j(look));
  check("T6", "the sidebar's highlight and the active tab are in step", look.side === "/pages/leave/my-leave.html", j(look));
  // reopen: the address with its query, and where it was scrolled
  await go(a, "system/audit-log.html?probe=1", 600);
  const y0 = await a.t.evaluate(async () => { window.scrollTo({ top: 200, behavior: "instant" }) /* RD1 (setup): the page is shorter now; 300 was past its end, so the smooth scroll stopped short and kept moving as it grew */; await new Promise((r) => setTimeout(r, 200)); return Math.round(window.scrollY); });
  const stuck = await a.t.evaluate(() => { const o = document.querySelector("#open-tabs").getBoundingClientRect(), b = document.querySelector(".topbar").getBoundingClientRect(); return { tabs: Math.round(o.top), bar: Math.round(b.bottom) }; });
  check("T6b", "the tab row stays under the top bar while the page scrolls (reachable without scrolling back)", y0 > 50 && Math.abs(stuck.tabs - stuck.bar) <= 1, j({ y0, stuck }));
  const left = await a.t.evaluate(() => ({ y: Math.round(window.scrollY), h: document.documentElement.scrollHeight }));   // RD1: where it was when left
  await clickTab(a.t, "users/directory.html"); await sleep(a.t, 500);
  const back = await here(a.t);
  await clickTab(a.t, "system/audit-log.html"); await sleep(a.t, 700);
  const re = { at: await here(a.t), y0, y: await a.t.evaluate(() => Math.round(window.scrollY)), n: (await tabsOf(a.t)).length, side: await a.t.evaluate(() => document.querySelector(".sidebar [aria-current='page']")?.getAttribute("href")) };
  check("T7", "opening a page that has a tab switches to it: its address with the query, and its scroll; no second tab", back === "users/directory.html" && re.at === "system/audit-log.html?probe=1" && y0 > 50 && Math.abs(re.y - y0) <= 4 && re.n === 4 && re.side === "/pages/system/audit-log.html", j({ back, re, left, h: await a.t.evaluate(() => document.documentElement.scrollHeight) }));
  // up to 8; the 9th closes the least recently used that isn't pinned (leave/my-leave.html: used before audit-log and directory again)
  for (const p of PAGES.slice(3)) await go(a, p, 450);
  tabs = await tabsOf(a.t);
  const eight = tabs.map((x) => x.page);
  await go(a, "leave/apply-leave.html", 600);
  tabs = await tabsOf(a.t);
  check("T8", "at most 8 tabs: the 9th closes the least recently used tab that isn't pinned (the Dashboard stays)", eight.length === 8 && tabs.length === 8 && tabs[0].page === "dashboard/admin.html" && !tabs.some((x) => x.page === "leave/my-leave.html") && tabs.at(-1).page === "leave/apply-leave.html", j({ eight, now: tabs.map((x) => x.page) }));
  // closing the active tab shows its left neighbour
  await a.t.click("#open-tabs .otab.is-active .otab__x"); await sleep(a.t, 700);
  tabs = await tabsOf(a.t);
  check("T9", "closing the shown tab shows its left neighbour", (await here(a.t)) === "account/my-profile.html" && !tabs.some((x) => x.page === "leave/apply-leave.html") && tabs.at(-1).active, j({ at: await here(a.t), tabs: tabs.map((x) => x.page) }));
  // middle click closes; not the Dashboard
  await a.t.click(`#open-tabs .otab[data-tab="users/directory.html"] .otab__link`, { button: "middle" }); await sleep(a.t, 600);
  await a.t.click(`#open-tabs .otab[data-tab="dashboard/admin.html"] .otab__link`, { button: "middle" }); await sleep(a.t, 600);
  tabs = await tabsOf(a.t);
  check("T10", "a middle click closes a tab (and never the Dashboard)", !tabs.some((x) => x.page === "users/directory.html") && tabs[0].page === "dashboard/admin.html" && (await here(a.t)) === "account/my-profile.html", j(tabs.map((x) => x.page)));
  // keyboard among the tabs
  await a.t.focus("#open-tabs .otab__link"); await a.t.keyboard.press("End");
  const end = await a.t.evaluate(() => document.activeElement?.closest(".otab")?.dataset.tab);
  await a.t.keyboard.press("ArrowRight");
  const wrap = await a.t.evaluate(() => document.activeElement?.closest(".otab")?.dataset.tab);
  await a.t.keyboard.press("Home");
  const home = await a.t.evaluate(() => document.activeElement?.closest(".otab")?.dataset.tab);
  check("T11", "arrows, Home and End move between the tabs", end === tabs.at(-1).page && wrap === "dashboard/admin.html" && home === "dashboard/admin.html", j({ end, wrap, home }));
  // Tab options (ROUNDC: the chevron shows only while the tabs overflow the row: at 900 px the six tabs do; tabs2.mjs reads the rule)
  const n = tabs.length;
  await a.t.setViewportSize({ width: 900, height: 900 }); await sleep(a.t, 400);
  await a.t.focus("#tab-options"); await a.t.keyboard.press("Enter"); await sleep(a.t, 300);
  const pop = await a.t.evaluate(() => { const p = document.querySelector("#tab-options-pop"), b = document.querySelector("#tab-options");
    return p ? { title: p.querySelector("h2")?.textContent, rows: p.querySelectorAll(".otabs-pop__row").length, firstX: Boolean(p.querySelector(".otabs-pop__row .otabs-pop__x")) && Boolean(p.querySelector(".otabs-pop__row:first-child .otabs-pop__x")),
      xs: p.querySelectorAll(".otabs-pop__x").length, now: p.querySelector("[aria-current='page'] .otabs-pop__name")?.textContent, focus: document.activeElement?.classList.contains("otabs-pop__go"), tip: b.getAttribute("title"),
      all: p.querySelector("#tab-close-all")?.textContent, allColour: getComputedStyle(p.querySelector("#tab-close-all")).color, scroll: getComputedStyle(p.querySelector(".otabs-pop__list")).overflowY } : null; });
  check("T12", "Tab options (\"Tab options\" tooltip): \"Open tabs (N)\" with N the tabs, the shown one marked, a close per row but the Dashboard's, Close all tabs; keyboard opens it",
    pop && pop.title === `Open tabs (${n})` && pop.rows === n && !pop.firstX && pop.xs === n - 1 && Boolean(pop.now) && pop.focus && pop.tip === "Tab options" && pop.all === "Close all tabs" && /auto|scroll/.test(pop.scroll), j(pop));
  await a.t.keyboard.press("ArrowDown");
  const second = await a.t.evaluate(() => document.activeElement?.closest(".otabs-pop__row")?.dataset.row);
  await a.t.keyboard.press("Escape"); await sleep(a.t, 200);
  const esc = await a.t.evaluate(() => ({ open: Boolean(document.querySelector("#tab-options-pop")), focus: document.activeElement?.id }));
  check("T13", "in Tab options the arrows move; Esc closes it and returns focus to the button", second === tabs[1].page && !esc.open && esc.focus === "tab-options", j({ second, esc }));
  await a.t.click("#tab-options"); await sleep(a.t, 200);
  await a.t.click(`#tab-options-pop .otabs-pop__row[data-row="${tabs[1].page}"] .otabs-pop__go`); await sleep(a.t, 600);
  check("T14", "a row in Tab options switches to its page", (await here(a.t)).startsWith(tabs[1].page), await here(a.t));
  // per person: stored under officeos:tabs:<employeeId>
  const stored = JSON.parse((await a.t.evaluate((key) => sessionStorage.getItem(key), `officeos:tabs:${AARAV}`)) ?? "null");   // RD1 (F9): sessionStorage per person (was localStorage)
  await as(a, "hr"); await go(a, "dashboard/hr.html", 600);
  const hrTabs = (await tabsOf(a.t)).map((x) => x.page);
  await as(a, "admin"); await go(a, "dashboard/admin.html", 600);
  const back2 = (await tabsOf(a.t)).map((x) => x.page);
  check("T15", "tabs are per person (officeos:tabs:<employeeId>): HR starts with their own Dashboard; the Admin's come back after sign-in", stored?.tabs?.length === n && j(hrTabs) === j(["dashboard/hr.html"]) && back2.length === n, j({ stored: stored?.tabs?.map((x) => x.page), hrTabs, back2 }));
  // Close all: the Dashboard stays
  await a.t.click("#tab-options"); await sleep(a.t, 200);
  await a.t.click("#tab-close-all"); await sleep(a.t, 600);
  check("T16", "Close all tabs leaves the Dashboard", j((await tabsOf(a.t)).map((x) => x.page)) === j(["dashboard/admin.html"]), j(await tabsOf(a.t)));
  // the unsaved-changes guard: a tab is navigation, the shell's one guard asks
  await go(a, "leave/apply-leave.html", 700);
  await a.t.fill("#main form textarea", "Half a reason");
  await clickTab(a.t, "dashboard/admin.html"); await sleep(a.t, 400);
  const asked = await a.t.evaluate(() => /Leave without saving\?/.test(document.body.innerText));
  if (asked) { await a.t.click("button:has-text('Stay')"); await sleep(a.t, 300); }
  check("T17", "a page with unsaved changes asks through the shell's guard (Leave without saving? / Stay keeps the page)", asked && (await here(a.t)) === "leave/apply-leave.html", j({ asked, at: await here(a.t) }));
  await a.ctx.close();
  // a page the person may not open never gets a tab; a stored one that can no longer be opened is dropped
  const e = await make("emp", { extra: { [`officeos:tabs:${ARJUN}`]: JSON.stringify({ version: 1, tabs: [{ page: "dashboard/employee.html", to: "/pages/dashboard/employee.html", title: "Dashboard", used: 1 }, { page: "system/audit-log.html", to: "/pages/system/audit-log.html", title: "Audit log", used: 2 }] }) } });
  await go(e, "dashboard/employee.html", 600);
  const dropped = (await tabsOf(e.t)).map((x) => x.page);
  await go(e, "system/audit-log.html", 600);
  const denied = (await tabsOf(e.t)).map((x) => x.page);
  check("T18", "a page the person may not open never gets a tab; a stored one no longer openable is dropped quietly", !dropped.includes("system/audit-log.html") && !denied.includes("system/audit-log.html"), j({ dropped, denied }));
  await e.ctx.close();
  // no tab row on a phone; there at 900
  const p = await make("emp", { width: 412 }); await go(p, "leave/my-leave.html", 600);
  const ph = await p.t.evaluate(() => { const n = document.querySelector("#open-tabs"); return n ? getComputedStyle(n).display : "absent"; });
  await p.ctx.close();
  const w9 = await make("emp", { width: 900 }); await go(w9, "leave/my-leave.html", 600);
  const at9 = await w9.t.evaluate(() => document.querySelectorAll("#open-tabs .otab").length);
  await SHOT(w9.t, "S-tabs-900-light");
  await w9.ctx.close();
  check("T19", "no tab row at 412; the row at 900", (ph === "absent" || ph === "none") && at9 === 2, j({ ph, at9 }));
}

// ---------------- C. Columns and the status chips ----------------
if (ONLY.includes("C")) {
  console.log("\n--- C. Columns and the status chips ---");
  const a = await make("admin");
  await go(a, "users/directory.html", 800);
  let b = await bar(a.t);
  check("C1", "the Columns button shows the shown count (\"Columns N\" = the visible headings with words)", b.columns && Number(b.n) === b.heads.filter((h) => h && h !== "Actions").length, j(b));
  const total = Number(b.n), key = b.table;
  await a.t.click("[data-probe-bar] .tx-btn--columns"); await sleep(a.t, 200);
  const boxes = await a.t.$$eval(".tx-pop--cols .tx-check", (ls) => ls.map((l) => l.dataset.col));
  const hidLabel = await a.t.evaluate((k) => document.querySelector(`.tx-pop--cols .tx-check[data-col="${k}"] .tx-check__text`)?.textContent, boxes[1]);
  await a.t.click(`.tx-pop--cols .tx-check[data-col="${boxes[1]}"] input`); await sleep(a.t, 150);
  b = await bar(a.t);
  const stored = JSON.parse((await ls(a.t, `officeos:cols:${AARAV}:${key}`)) ?? "null");
  check("C2", "unticking a column hides it (the count follows) and remembers it under officeos:cols:<employeeId>:<table>", Number(b.n) === total - 1 && j(stored) === j([boxes[1]]), j({ b, stored }));
  for (const c of boxes.slice(2)) await a.t.click(`.tx-pop--cols .tx-check[data-col="${c}"] input`);
  await sleep(a.t, 150);
  const one = await a.t.evaluate(() => ({ dis: [...document.querySelectorAll(".tx-pop--cols .tx-check input")].filter((i) => i.checked).map((i) => i.disabled), note: document.querySelector(".tx-pop--cols .tx-none")?.textContent }));
  check("C3", "at least one column stays (its box can't be unticked, and says so)", one.dis.length === 1 && one.dis[0] === true && /At least one column/.test(one.note ?? ""), j(one));
  await a.t.click(".tx-pop--cols [data-cols-reset]"); await sleep(a.t, 150);
  b = await bar(a.t);
  check("C4", "Reset shows every column again", Number(b.n) === total && !(await ls(a.t, `officeos:cols:${AARAV}:${key}`)), j(b));
  await a.t.click(`.tx-pop--cols .tx-check[data-col="${boxes[1]}"] input`); await a.t.keyboard.press("Escape"); await sleep(a.t, 150);
  await go(a, "users/directory.html", 800);
  b = await bar(a.t);
  check("C5", "the choice is remembered after a reload", Number(b.n) === total - 1 && !b.heads.includes(hidLabel), j({ b, hidLabel }));
  const rows = await csvOf(a.t);
  const shownHeads = b.heads.filter((h) => h && h !== "Actions");
  check("C6", "the export follows the shown columns (Directory's own CSV, behind the menu): the hidden one left out, every shown one in, in order (Work phone, a file-only column, stays)",
    !rows[0].includes(hidLabel) && j(rows[0].filter((h) => shownHeads.includes(h))) === j(shownHeads), j({ head: rows[0], heads: b.heads, hidLabel }));
  await a.ctx.close();
  // the quick status chips: My leave
  const e = await make("emp");
  await go(e, "leave/my-leave.html", 800);
  const chips = await e.t.$$eval("[data-tx-status] [data-status-quick]", (bs) => bs.map((x) => ({ v: x.dataset.statusQuick, n: Number(x.querySelector(".status-chip__n")?.textContent), p: x.getAttribute("aria-pressed") })));
  const rowsAll = await e.t.$$eval("main table[data-tx-table] tbody tr", (r) => r.length);
  const pick = chips.find((c) => c.n > 0 && c.n < rowsAll) ?? chips[0];
  if (pick) await e.t.click(`[data-status-quick="${pick.v}"]`); await sleep(e.t, 250);
  const after = await e.t.evaluate((v) => ({ n: document.querySelectorAll("main table[data-tx-table] tbody tr").length, p: document.querySelector(`[data-status-quick="${v}"]`)?.getAttribute("aria-pressed"),
    all: [...document.querySelectorAll("main table[data-tx-table] tbody tr")].every((r) => r.textContent.includes(v)) }), pick?.v);
  if (pick) await e.t.click(`[data-status-quick="${pick.v}"]`); await sleep(e.t, 250);
  const again = await e.t.$$eval("main table[data-tx-table] tbody tr", (r) => r.length);
  check("C7", "status chips with counts above My leave's table: one press filters to it, another clears", chips.length >= 2 && pick && after.p === "true" && after.all && (after.n === pick.n || after.n === Math.min(pick.n, 10)) && again === rowsAll, j({ chips, rowsAll, after, again }));
  const dot = await e.t.evaluate(() => { const d = document.querySelector("[data-tx-status] .status-chip__dot"); return d ? getComputedStyle(d).backgroundColor : null; });
  check("C8", "each chip carries its StatusPill colour (a dot in the status's tone)", Boolean(dot) && !/rgba\(0, 0, 0, 0\)/.test(dot), dot);
  await e.ctx.close();
}

// ---------------- O. one Export per table ----------------
if (ONLY.includes("O")) {
  console.log("\n--- O. One Export per table ---");
  const a = await make("admin");
  for (const [p, id, n] of [["users/directory.html", "dir-export", "O1"], ["system/audit-log.html", "al-export", "O2"]]) {
    await go(a, p, 800);
    const b = await bar(a.t);
    const exports = await a.t.evaluate(() => [...document.querySelectorAll("main button, main a")].filter((x) => x.getClientRects().length && /^\s*export/i.test(`${x.textContent}`) || /^export/i.test(x.getAttribute("aria-label") ?? "")).map((x) => x.className));
    await a.t.click("[data-probe-bar] .tx-btn--export"); await sleep(a.t, 150);
    const csv = await a.t.evaluate((i) => Boolean(document.querySelector(`[role=menuitem]#${i}[data-format="csv"]`)), id);
    await a.t.keyboard.press("Escape");
    const kinds = () => a.t.evaluate(() => { const s = Object.keys(localStorage).filter((k) => /audit/.test(k)).map((k) => localStorage.getItem(k)).join(""); return (s.match(/"(export-created|audit-exported)"/g) ?? []).length; });
    const audit0 = await kinds();
    const rows = await csvOf(a.t);
    const shown = await a.t.$$eval("main table[data-tx-table] tbody tr", (r) => r.length);
    const audit1 = await kinds();
    check(n, `${p}: ONE Export (the table's menu); its CSV (#${id}) is the module's own file, with an audit row`, b.export && exports.length === 1 && csv && rows.length > 1 && audit1 === audit0 + 1, j({ exports, csv, rows: rows.length, shown, audit0, audit1 }));
  }
  await a.ctx.close();
}

// ---------------- M. three pages on the shared Table ----------------
if (ONLY.includes("M")) {
  console.log("\n--- M. Three pages on the shared Table ---");
  const e = await make("emp");
  const out = {};
  for (const p of ["attendance/my-attendance.html", "leave/my-leave.html", "account/place-request.html"]) {
    await go(e, p, 800);
    out[p] = await bar(e.t);
  }
  check("M1", "My attendance, My leave and the place requests: the shared Table with Filters, Columns and Export", Object.values(out).every((b) => b.table && b.filters && b.columns && b.export), j(out));
  await go(e, "attendance/my-attendance.html", 800);
  const att = await e.t.evaluate(() => ({ rows: document.querySelectorAll("#daily-log table tbody tr[data-date]").length, fix: document.querySelectorAll("#daily-log table tbody tr button, #daily-log table tbody tr a").length, pager: Boolean(document.querySelector("#daily-log .pagination")) }));
  check("M2", "My attendance keeps its daily log (a row per day, its buttons, the pager)", att.rows > 0 && att.pager, j(att));
  await e.ctx.close();
  const p = await make("emp", { width: 412 });
  const cards = {};
  for (const pg of ["attendance/my-attendance.html", "leave/my-leave.html", "account/place-request.html"]) {
    await go(p, pg, 800);
    cards[pg] = await p.t.evaluate(() => { const t = document.querySelector("main table[data-tx-table]"); return { cards: t?.hasAttribute("data-cards") ?? false, rows: t?.querySelectorAll("tbody tr").length ?? 0, side: document.scrollingElement.scrollWidth > innerWidth + 1 }; });
  }
  check("M3", "on a phone (412) the three tables are cards, with no sideways scroll", Object.values(cards).every((c) => (c.cards || c.rows === 0) && !c.side), j(cards));
  await p.ctx.close();
}

// ---------------- V. Nova clear of Approve on a phone ----------------
if (ONLY.includes("V")) {
  console.log("\n--- V. Nova on Approvals (412, 360) ---");
  for (const width of [412, 360]) for (const who of ["mgr", "hr"]) {
    const n = await make(who, { width });
    await go(n, "requests/approvals-inbox.html", 900);
    const res = await n.t.evaluate(async () => {
      const PRESS = "button, a[href], input, select, textarea, [role=button], summary";
      const launch = document.querySelector(".nova-launch"); if (!launch) return null;
      const f = launch.getBoundingClientRect();
      const under = () => {
        const hits = new Set();
        for (let x = f.left + 2; x < f.right - 1; x += 9) for (let y = f.top + 2; y < f.bottom - 1; y += 9) {
          for (const el of document.elementsFromPoint(x, y)) { if (el.closest(".nova-launch, .nova-panel")) continue; const p = el.closest(PRESS); if (p && p.closest("main")) hits.add(p.textContent.trim().slice(0, 24) || p.getAttribute("aria-label") || p.className); }
        }
        return [...hits];
      };
      const top = under();
      const H = document.scrollingElement.scrollHeight;
      const decisions = new Set();
      for (let y = 0; y <= H; y += 30) {
        window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 20));
        for (const b of document.querySelectorAll("main button")) { if (!/^(Approve|Reject|Accept)$/.test(b.textContent.trim())) continue; const r = b.getBoundingClientRect(); if (r.width && !(r.right <= f.left || r.left >= f.right || r.bottom <= f.top || r.top >= f.bottom)) decisions.add(`${b.textContent.trim()}@${y}`); }
      }
      window.scrollTo(0, H); await new Promise((r) => setTimeout(r, 120));
      const end = under();
      return { top, end, decisions: [...decisions], n: [...document.querySelectorAll("main button")].filter((b) => /^(Approve|Reject)$/.test(b.textContent.trim())).length };
    });
    check(`V-${who}-${width}`, `${who} at ${width}: Nova's button rests on no Approve or Reject at any scroll, and on nothing pressable at the end of Approvals (or at the top)`, res && res.n > 0 && !res.decisions.length && !res.end.length && !res.top.some((x) => /^(Approve|Reject)$/.test(x)), j(res));
    if (who === "hr" && width === 412) { await n.t.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight)); await n.t.evaluate(() => window.scrollBy(0, -40)); await sleep(n.t, 400); await SHOT(n.t, "S-approvals-412-end-light"); }
    await n.ctx.close();
  }
}

// ---------------- B. celebrations ----------------
if (ONLY.includes("B")) {
  console.log("\n--- B. Celebrations ---");
  const d = FX.data;
  check("B0", "the fixture's data layer took every setting", FX.set.every(Boolean), j(FX.set));
  check("B1", "29 February: on 28 February in a year that isn't a leap year, on 29 February in one", d.leap.y27_0228.includes("birthday:Birthday") && !d.leap.y27_0301.length && d.leap.y28_0229.includes("birthday:Birthday") && !d.leap.y28_0228.length, j(d.leap));
  check("B2", "joined this year: no work anniversary; joined 3 years ago today: \"3 years at work\"", !d.rohan.length && j(d.kabir) === j(["work:3 years at work"]), j({ rohan: d.rohan, kabir: d.kabir }));
  check("B3", "the company switch off: nothing anywhere (the card's data, the person's own day, the wall)", !FX.off.c.on && !FX.off.c.today.length && !FX.off.c.coming.length && !FX.off.mine.length && !FX.off.wall.length && !FX.off.occ.length, j(FX.off.c));
  check("B4", "a hidden person shows nowhere; a wedding date not shared, or shared without a date, shows nowhere", !d.meera.length && !d.ananya.length && !d.vikram27.includes("marriage:Wedding anniversary") && d.sneha26.includes("marriage:Wedding anniversary"), j(d));
  check("B5", "a person with no celebration fields stored has none (no date, not shared, not hidden)", j(d.profileMissing) === j({ marriageDate: "", shareMarriage: false, hideCelebrations: false }), j(d.profileMissing));
  const today = d.forAarav.today.map((i) => `${i.personId}:${i.occasion}`), coming = d.forAarav.coming.map((i) => `${i.personId}:${i.occasion}:${i.inDays}`);
  check("B6", "celebrationsFor: today (Arjun's birthday, Kabir's work anniversary) and the next 7 days (Sneha's wedding anniversary on the 26th, Vikram's birthday on the 27th); the viewer left out",
    j(today) === j([`${ARJUN}:birthday`, `${KABIR}:work`]) && j(coming) === j([`${SNEHA}:marriage:2`, `${VIKRAM}:birthday:3`]) && !d.forArjun.today.some((i) => i.personId === ARJUN) && d.mine.length === 1, j({ today, coming }));
  const words = j([...d.forAarav.today, ...d.forAarav.coming].map((i) => [i.label, i.todayLabel]));
  check("B7", "the words never carry a year or an age", !/(19|20)\d\d|\bage\b|years old/i.test(words), words);
  const r = FX.rules;
  check("B8", "wish rules: never to oneself; one per sender, person, occasion and day (a repeat changes nothing and says so)", !r.self.ok && !r.dup.ok && r.dup.duplicate && /already sent/.test(r.dup.error) && FX.afterDup === FX.before + 1, j({ self: r.self, dup: r.dup, before: FX.before, after: FX.afterDup }));
  check("B9", "wish rules: only on the day, a note of 200 at most, a quick wish or a note, only to someone shown (not inactive, hidden or not shared)", !r.notToday.ok && !r.long.ok && !r.blank.ok && !r.inactive.ok && !r.hidden.ok && !r.notShared.ok && r.quickOnly.ok, j(r));
  check("B10", "only the sender edits or deletes a wish", !FX.othersEdit.ok && !FX.othersDelete.ok && FX.ownEdit.ok && FX.ownEdit.changed && FX.ownDelete.ok, j([FX.othersEdit, FX.othersDelete, FX.ownEdit]));
  check("B11", "the wall: only the person wished sees it, newest first, from the day to 3 days after", j(FX.walls.arjun) === j([KABIR, SNEHA]) && FX.walls.kabir === 0 && FX.walls.sneha === 0 && FX.walls.d27 === 2 && FX.walls.d28 === 0 && FX.walls.before === 0, j(FX.walls));
  check("B12", "the audit row wish-sent names the wish, never the note's words", FX.wishRows.length >= 2 && FX.wishRows.every((w) => !/lovely day|Edited note/.test(w)), j(FX.wishRows));

  // the card on every role's dashboard
  const seen = {};
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) {
    const n = await make(who);
    await go(n, LANDING[who], 900);
    seen[who] = await n.t.evaluate(() => { const c = document.querySelector("#dash-celebrations"); return c ? { n: document.querySelectorAll("#dash-celebrations").length, tiles: [...c.querySelectorAll(".cb-tile")].map((t) => `${t.dataset.person}:${t.dataset.occasion}:${t.querySelector(".cb-tile__what")?.textContent.replace(/^\W+/u, "").trim()}`),
      soon: [...c.querySelectorAll(".cb-soon")].map((t) => `${t.dataset.person}:${t.querySelector(".cb-soon__what")?.textContent}:${t.querySelector(".cb-soon__when")?.textContent}`), text: c.innerText, banner: document.querySelector("#cb-banner")?.innerText ?? "" } : null; });
    await n.ctx.close();
  }
  const all = Object.values(seen);
  check("B13", "ONE Celebrations card on every role's dashboard (Admin, HR, Finance, manager, employee)", all.every((s) => s && s.n === 1), j(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v && v.n]))));
  check("B14", "today's tiles (\"Birthday today\", \"3 years at work\") then Coming up (\"Wedding anniversary\" Sat, 26 Dec; \"Birthday\" Sun, 27 Dec)",
    j(seen.admin?.tiles) === j([`${ARJUN}:birthday:Birthday today`, `${KABIR}:work:3 years at work`]) && j(seen.admin?.soon) === j([`${SNEHA}:Wedding anniversary:Sat, 26 Dec`, `${VIKRAM}:Birthday:Sun, 27 Dec`]), j(seen.admin));
  check("B15", "no year or age anywhere in the card or the banner", all.every((s) => !s || !/(19|20)\d\d|\bage\b|years old/i.test(`${s.text} ${s.banner}`)), j(all.map((s) => s?.text)));
  check("B16", "the hidden, the not-shared and the joined-this-year people show on no dashboard", all.every((s) => !s || ![MEERA, ANANYA, ROHAN].some((id) => s.text.includes(id) || s.tiles.some((t) => t.startsWith(id)) || s.soon.some((t) => t.startsWith(id)))), j(all.map((s) => s && [s.tiles, s.soon])));
  // hidden when empty, and with the switch off
  const empty = {}, off = {};
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) {
    for (const [st, box] of [[FX.emptyOn, empty], [FX.off.store, off]]) {
      const n = await make(who, { st });
      await go(n, LANDING[who], 800);
      box[who] = await n.t.evaluate(() => ({ card: Boolean(document.querySelector("#dash-celebrations")), banner: Boolean(document.querySelector("#cb-banner")), cell: Boolean(document.querySelector(".dh-cell--celebrate")), bell: /wish/.test(document.querySelector("[data-waiting]")?.getAttribute("aria-label") ?? "") }));
      await n.ctx.close();
    }
  }
  const hid = (b) => Object.values(b).filter((x) => !x.card && !x.banner && !x.cell && !x.bell).length;
  check("B17", `with nothing to show the card is not drawn at all (${hid(empty)} of 5 dashboards; the seed has nothing in the next 7 days: ${FX.emptyOnNow.today.length + FX.emptyOnNow.coming.length})`, hid(empty) === 5 && FX.emptyOnNow.today.length + FX.emptyOnNow.coming.length === 0, j(empty));
  check("B18", `with the HR switch off: no card, banner or wish anywhere (${hid(off)} of 5 dashboards)`, hid(off) === 5, j(off));

  // the wish sheet: Priya wishes Arjun
  const h = await make("hr");
  await go(h, LANDING.hr, 900);
  const send = await h.t.evaluate((id) => { const b = document.querySelector(`.cb-tile[data-person="${id}"] [data-wish-open]`); return b ? { h: Math.round(b.getBoundingClientRect().height), text: b.textContent } : null; }, ARJUN);
  await h.t.click(`.cb-tile[data-person="${ARJUN}"] [data-wish-open]`); await sleep(h.t, 400);
  const sheet = await h.t.evaluate(() => { const s = document.querySelector("#wish-sheet"); return s ? { chips: [...s.querySelectorAll("[data-quick]")].map((c) => c.textContent), count: s.querySelector(".cb-note__n")?.textContent, title: s.querySelector("h2, .modal__title")?.textContent, send: s.querySelector("#wish-send")?.disabled } : null; });
  check("B19", "Send wishes (44 px) opens the sheet: 6 to 8 quick wishes with emoji, an optional note with its counter; Send waits for one", send && send.h >= 44 && sheet && sheet.chips.length >= 6 && sheet.chips.length <= 8 && sheet.chips.every((c) => /\p{Extended_Pictographic}/u.test(c)) && sheet.count === "0 / 200" && sheet.send === true, j({ send, sheet }));
  await h.t.click('#wish-sheet [data-quick="hbd"]');
  await h.t.fill("#wish-sheet [data-wish-note]", NOTE); await sleep(h.t, 150);
  const typed = await h.t.evaluate(() => ({ count: document.querySelector("#wish-sheet .cb-note__n")?.textContent, pressed: document.querySelector('#wish-sheet [data-quick="hbd"]')?.getAttribute("aria-pressed") }));
  await h.t.click("#wish-send"); await sleep(h.t, 500);
  const sent = await h.t.evaluate((id) => { const t = document.querySelector(`.cb-tile[data-person="${id}"]`); return { wished: Boolean(t?.querySelector("[data-wished]")), edit: Boolean(t?.querySelector("[data-wish-edit]")), del: Boolean(t?.querySelector("[data-wish-delete]")), open: Boolean(t?.querySelector("[data-wish-open]")) }; }, ARJUN);
  const box = JSON.parse((await ls(h.t, "officeos:wishes")) ?? "null");
  const mine = box?.list.find((w) => w.fromId === PRIYA);
  const auditText = await h.t.evaluate(() => Object.keys(localStorage).filter((k) => /audit/.test(k)).map((k) => localStorage.getItem(k)).join(""));
  check("B20", "sent: the tile says Wished with Edit and Delete; the wish is stored { toId, fromId, occasion, day, text, quick, at }", typed.count === `${NOTE.length} / 200` && typed.pressed === "true" && sent.wished && sent.edit && sent.del && !sent.open && mine?.toId === ARJUN && mine.occasion === "birthday" && mine.day === VIEW && mine.quick === "hbd" && mine.text === NOTE.replace(/\s+/g, " "), j({ typed, sent, mine }));
  check("B21", "the audit row wish-sent is written, without the note", /wish-sent/.test(auditText) && !auditText.includes("Many happy returns"), auditText.length);
  await h.t.click(`.cb-tile[data-person="${ARJUN}"] [data-wish-edit]`); await sleep(h.t, 300);
  const editing = await h.t.evaluate(() => ({ note: document.querySelector("#wish-sheet [data-wish-note]")?.value, pressed: document.querySelector('#wish-sheet [data-quick="hbd"]')?.getAttribute("aria-pressed") }));
  await h.t.keyboard.press("Escape"); await sleep(h.t, 200);
  check("B22", "Edit opens the sender's own wish", editing.note === mine?.text && editing.pressed === "true", j(editing));
  // delete one's own: wish Kabir, then delete it
  await h.t.click(`.cb-tile[data-person="${KABIR}"] [data-wish-open]`); await sleep(h.t, 300);
  await h.t.click('#wish-sheet [data-quick="congrats"]'); await h.t.click("#wish-send"); await sleep(h.t, 400);
  await h.t.click(`.cb-tile[data-person="${KABIR}"] [data-wish-delete]`); await sleep(h.t, 300);
  await h.t.click(".modal button:has-text('Delete'), [role=alertdialog] button:has-text('Delete'), [role=dialog] button:has-text('Delete')"); await sleep(h.t, 400);
  const gone = { tile: await h.t.evaluate((id) => Boolean(document.querySelector(`.cb-tile[data-person="${id}"] [data-wish-open]`)), KABIR), stored: JSON.parse(await ls(h.t, "officeos:wishes")).list.filter((w) => w.toId === KABIR).length };
  check("B23", "Delete (asked first) removes the sender's own wish; the tile offers Send wishes again", gone.tile && gone.stored === 0, j(gone));
  // the person's own day: the banner, the wall, the bell (same browser, Arjun signs in)
  await as(h, "emp"); await go(h, LANDING.emp, 900);
  const day = await h.t.evaluate(() => { const b = document.querySelector("#cb-banner"), w = document.querySelector("#cb-wall");
    return { banner: b?.querySelector("h2")?.textContent, link: b?.querySelector("a")?.textContent, count: w?.querySelector("[data-wall-count]")?.dataset.wallCount, from: [...(w?.querySelectorAll(".cb-wish__name") ?? [])].map((x) => x.textContent),
      note: w?.querySelector(".cb-wish__text")?.textContent, tags: w?.querySelectorAll(".cb-wish__text b").length, bell: document.querySelector("[data-waiting]")?.getAttribute("aria-label") ?? "" }; });
  check("B24", "Arjun's day: \"Happy Birthday, Arjun!\" and \"Wishes for you\" (2, newest first: Priya, then Sneha), the note as plain text", day.banner === "Happy Birthday, Arjun!" && day.count === "2" && j(day.from) === j(["Priya Nair", "Sneha Rao"]) && day.note === NOTE.replace(/\s+/g, " ") && day.tags === 0 && /2 wishes for you/.test(day.link ?? ""), j(day));
  check("B25", "the wishes come through the bell too", /2 wishes for you/.test(day.bell), day.bell);
  const never = await h.t.evaluate(() => document.querySelector("#dash-celebrations")?.innerText ?? "");
  check("B26", "never who did not wish (no \"not wished\", no list of the others)", !/not (yet )?wished|haven't wished|didn't wish/i.test(never), never.slice(0, 300));
  await h.t.click("#cb-banner .cb-banner__close"); await sleep(h.t, 300);
  await go(h, LANDING.emp, 700);
  const dismissed = { banner: await h.t.evaluate(() => Boolean(document.querySelector("#cb-banner"))), wall: await h.t.evaluate(() => Boolean(document.querySelector("#cb-wall"))), key: await ls(h.t, `officeos:celebration-banner:${ARJUN}`) };
  check("B27", "the banner is dismissed for the day (the wall stays)", !dismissed.banner && dismissed.wall && dismissed.key === JSON.stringify(VIEW), j(dismissed));
  await h.ctx.close();
  // three days later the wall is still there; the fourth, gone
  for (const [dd, want] of [["2026-12-27", true], ["2026-12-28", false]]) {
    const n = await make("emp", { clock: `${dd}T10:00:00+05:30` }); await go(n, LANDING.emp, 800);
    const w = await n.t.evaluate(() => Boolean(document.querySelector("#cb-wall")));
    check(`B28-${dd.slice(8)}`, `the wall ${want ? "stays" : "is gone"} on ${dd}`, w === want, w);
    await n.ctx.close();
  }
  // the confetti: once a day, transform and opacity, no pointer events, paused when the tab is hidden; never under reduced motion
  const c = await make("emp", { motion: true });
  await go(c, LANDING.emp, 300);
  const burst = await c.t.evaluate(() => { const k = document.querySelector("[data-confetti]"); const b = k?.querySelector(".cb-bit"); const cs = b ? getComputedStyle(b) : null;
    document.documentElement.setAttribute("data-tab-hidden", ""); const paused = b ? getComputedStyle(b).animationPlayState : null; document.documentElement.removeAttribute("data-tab-hidden");
    return k ? { bits: k.querySelectorAll(".cb-bit").length, events: getComputedStyle(k).pointerEvents, name: cs.animationName, dur: Math.max(...[...k.querySelectorAll(".cb-bit")].map((x) => parseFloat(getComputedStyle(x).animationDuration) + parseFloat(getComputedStyle(x).animationDelay))), paused, fixed: getComputedStyle(k).position } : null; });
  const key = await ls(c.t, `officeos:celebrated:${ARJUN}`);
  check("B29", "the first open of the day: one burst of 40-60 shapes (~2.2 s), no pointer events, paused while the tab is hidden; officeos:celebrated:<id> = today", burst && burst.bits >= 40 && burst.bits <= 60 && burst.events === "none" && burst.name !== "none" && burst.dur >= 1.8 && burst.dur <= 2.6 && burst.paused === "paused" && key === JSON.stringify(VIEW), j({ burst, key }));
  await SHOT(c.t, "S-confetti-1280-light");
  await go(c, LANDING.emp, 700);
  check("B30", "never replayed the same day", !(await c.t.evaluate(() => Boolean(document.querySelector("[data-confetti], [data-sparkle]")))));
  await c.ctx.close();
  const rm = await make("emp", { motion: true, reduced: true });
  await go(rm, LANDING.emp, 500);
  const still = await rm.t.evaluate(() => ({ confetti: Boolean(document.querySelector("[data-confetti]")), sparkle: Boolean(document.querySelector("[data-sparkle]")) }));
  check("B31", "under reduced motion: no confetti, a still sparkle instead", !still.confetti && still.sparkle, j(still));
  await rm.ctx.close();
  // the fields: My Profile (own) and the HR employee form
  const pr = await make("emp"); await go(pr, "account/my-profile.html", 800);
  const mp = await pr.t.evaluate(() => ({ date: document.querySelector("#cb-marriage")?.type, share: document.querySelector("#cb-share")?.checked, hide: document.querySelector("#cb-hide")?.checked }));
  await pr.t.fill("#cb-marriage", "2019-12-30"); await pr.t.check("#cb-share"); await pr.t.click("#cb-prefs-save"); await sleep(pr.t, 400);
  const saved = JSON.parse((await ls(pr.t, "officeos:celebration-profile")) ?? "null")?.people?.[ARJUN];
  check("B32", "My Profile: the wedding anniversary (optional), share it (off by default), hide my celebrations; saved for the person", mp.date === "date" && mp.share === false && mp.hide === false && saved?.marriageDate === "2019-12-30" && saved.shareMarriage === true && saved.setBy === ARJUN, j({ mp, saved }));
  await pr.ctx.close();
  const hf = await make("hr"); await go(hf, `users/user-form.html?id=${ARJUN}`, 900);
  const form = await hf.t.evaluate(() => ({ date: Boolean(document.querySelector("#marriage-date")), share: Boolean(document.querySelector("#share-marriage")), hide: Boolean(document.querySelector("#hide-celebrations")), label: document.querySelector("label[for='marriage-date']")?.textContent ?? "" }));
  check("B33", "the HR employee form has the same fields, labelled personal and optional", form.date && form.share && form.hide && /optional/i.test(form.label) && /personal/i.test(form.label), j(form));
  await hf.ctx.close();
  // the wish sheet on a phone: a bottom sheet
  const ph = await make("hr", { width: 412 }); await go(ph, LANDING.hr, 900);
  await ph.t.click(`.cb-tile[data-person="${ARJUN}"] [data-wish-open]`); await sleep(ph.t, 500);
  const bs = await ph.t.evaluate(() => { const s = document.querySelector("#wish-sheet .modal__dialog, #wish-sheet [role=dialog], #wish-sheet"); const r = s?.getBoundingClientRect(); return r ? { left: Math.round(r.left), right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom) } : null; });
  check("B34", "on a phone (412) the wish sheet is a bottom sheet across the screen", bs && bs.left <= 1 && bs.right <= 1 && bs.bottom <= 1, j(bs));
  await SHOT(ph.t, "S-wish-sheet-412-light");
  await ph.ctx.close();
}

// ---------------- S. screens ----------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  const shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const sfx = `${width}-${theme}`;
    const a = await make("admin", { width, theme });
    await go(a, "dashboard/admin.html", 900); await SHOT(a.t, `S-dashboard-${sfx}`); shots.push(`dashboard-${sfx}`);
    await go(a, "users/directory.html", 900); await SHOT(a.t, `S-directory-${sfx}`); shots.push(`directory-${sfx}`);
    try { await bar(a.t); await a.t.click("[data-probe-bar] .tx-btn--columns"); await sleep(a.t, 300); await SHOT(a.t, `S-columns-${sfx}`); shots.push(`columns-${sfx}`); await a.t.keyboard.press("Escape"); } catch {}
    // ROUNDC: two tabs fit the row, so no Tab options chevron: the tab's own menu (right-click) instead
    if (width === 1280) { try { await a.t.click("#open-tabs .otab.is-active .otab__link", { button: "right", timeout: 5000 }); await sleep(a.t, 300); await SHOT(a.t, `S-tab-menu-${sfx}`); shots.push(`tab-menu-${sfx}`); await a.t.keyboard.press("Escape"); } catch {} }
    await go(a, "system/audit-log.html", 900); await SHOT(a.t, `S-audit-log-${sfx}`); shots.push(`audit-log-${sfx}`);
    await a.ctx.close();
    const e = await make("emp", { width, theme });
    await go(e, LANDING.emp, 900); await SHOT(e.t, `S-my-day-${sfx}`, width > 560); shots.push(`my-day-${sfx}`);
    for (const p of ["leave/my-leave.html", "attendance/my-attendance.html", "account/place-request.html"]) { await go(e, p, 900); await SHOT(e.t, `S-${p.split("/")[1].replace(".html", "")}-${sfx}`); shots.push(`${p}-${sfx}`); }
    await e.ctx.close();
    const h = await make("hr", { width, theme });
    await go(h, LANDING.hr, 900);
    try { await h.t.locator("#dash-celebrations").scrollIntoViewIfNeeded(); await SHOT(h.t, `S-celebrations-${sfx}`); shots.push(`celebrations-${sfx}`); await h.t.click(`.cb-tile[data-person="${ARJUN}"] [data-wish-open]`); await sleep(h.t, 400); await SHOT(h.t, `S-wish-sheet-${sfx}`); shots.push(`wish-sheet-${sfx}`); } catch {}
    await h.ctx.close();
    if (width === 412) { const m = await make("mgr", { width, theme }); await go(m, "requests/approvals-inbox.html", 900); await m.t.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight)); await sleep(m.t, 400); await SHOT(m.t, `S-approvals-end-${sfx}`); shots.push(`approvals-end-${sfx}`); await m.ctx.close(); }
    if (width === 1280) { const r = await make("admin", { theme, sidebar: "collapsed" }); await go(r, "dashboard/admin.html", 800); shots.push(`rail-menu-${sfx}`); try { await r.t.click(".sidebar__user-face", { timeout: 5000 }); await sleep(r.t, 300); await SHOT(r.t, `S-rail-menu-${sfx}`); } catch {} await r.ctx.close(); }
    const empty = await make("admin", { width, theme, st: FX.emptyOn }); await go(empty, "dashboard/admin.html", 800); await SHOT(empty.t, `S-no-card-${sfx}`); shots.push(`no-card-${sfx}`); await empty.ctx.close();
  }
  for (const theme of ["light", "dark"]) { const w = await make("admin", { width: 900, theme }); await go(w, "dashboard/admin.html", 500); await go(w, "users/directory.html", 500); await go(w, "leave/my-leave.html", 800); await SHOT(w.t, `S-tabs-900-${theme}`); shots.push(`tabs-900-${theme}`); await w.ctx.close(); }
  const made = shots.filter((s) => fs.existsSync(path.join(SHOTS, `S-${s.replace(/^[a-z]+\/([a-z-]+)\.html/, "$1")}.png`)));
  check("S1", `the changed screens: ${made.length} of ${shots.length} taken`, made.length === shots.length, j(shots.filter((s) => !made.includes(s))));
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Errors ---");
  check("E1", "no page or console error", errs.length === 0, j(errs.slice(0, 8)));
}
console.log(`\npassed ${passed}, failed ${failed}`);
await browser.close();
stop();
process.exit(failed ? 1 : 0);