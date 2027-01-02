// RD1: the redesign foundation, the sidebar and rail, the workspace tabs (F9), the Admin home and its live attendance widgets (F1-F8).
// usage: node rd1.mjs <app dist> <repo root> <shots dir>   [ONLY=URB] [PORT=9962]
//   U  the pure rules in node (app/src/data/rhythm.js, app/src/shell/tabList.js): F1 arrivals, F2 not in yet, F5 filters and week bars,
//      F7 payroll steps, F8 chips and trends (gaps, down is good for Late and Not in yet), F9 tab keys, eviction, close, restore
//   R  the data layer in node on the seed (30 Dec 2026 12:14 IST): F3 reminders (who may nudge, overdue only, once per 30 minutes,
//      one audit row "Attendance reminder sent"), F7 the payroll state, F8 "+N joined this month"
//   B  the pages: the Admin home on real data, every link openable, F1-F8 on the page, F3 nudges and the bell, F4 inline Approve
//      against the Approvals page (the same record and audit), F5 kept per session, F6 Live, F9 tabs, the sidebar (252 / 76, per
//      person, gating as RT3 froze it, one badge, the rail's label and Esc), the phone (bottom bar, More sheet, 390 px), contrast for
//      the six accents light and dark, reduced motion
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const AARAV = "EMP-1001", ARJUN = "EMP-1105", SNEHA = "EMP-1029", PRIYA = "EMP-1003", KABIR = "EMP-1008";
const NOW = Date.UTC(2026, 11, 30, 6, 44);   // 30 Dec 2026, 12:14 IST
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "URB";
const PORT = process.env.PORT ?? "9962";
const PART = (k) => !process.env.PART || process.env.PART.includes(k);   // POLISH-2 (D): B's blocks are independent; PART=1345 runs those only, so the parts run side by side
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
const RealDate = Date;
const fakeClock = (now) => {
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } static UTC(...a) { return RealDate.UTC(...a); } static parse(s) { return RealDate.parse(s); } };
};
const mapStorage = () => { const mem = new Map(); return { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } }; };
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 400)}` : ""}`); };
const j = JSON.stringify;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// ---------------------------------------------------------------- U. pure rules ----------------------------------------------------------------
if (ONLY.includes("U")) {
  console.log("\n--- U. Pure rules ---");
  const R = await import(urlOf(ROOT, "app/src/data/rhythm.js"));
  const T = await import(urlOf(ROOT, "app/src/shell/tabList.js"));
  const P = (o) => ({ userId: o.id, name: o.id, status: "not-yet", inAt: null, start: 570, grace: 15, end: 1110, opens: 450, crossesMidnight: false, halfDayLeave: null, officeId: "HO", department: "Eng", shiftName: "General", ...o });
  const day = [P({ id: "a", status: "present", inAt: 560 }), P({ id: "b", status: "late", inAt: 600 }), P({ id: "c" }), P({ id: "d", status: "on-leave" }),
    P({ id: "e", status: "weekly-off" }), P({ id: "f", start: 840, grace: 10, end: 1380, shiftName: "Evening" }), P({ id: "g", start: 1320, end: 1800, shiftName: "Night" }), P({ id: "h", status: "no-data" })];
  // F1
  const a = R.arrivals(day, { now: 734 });
  check("U1a", "arrivals: due = scheduled (on leave, weekly off and no data are not due)", a.total === 5, a.total);
  check("U1b", "arrivals: expected steps at start + grace (09:45 x2 -> 2, 14:10 -> 3 ... ), actual at each check-in", j(a.expected.map((s) => [s.t, s.n])) === j([[360, 0], [585, 3], [850, 4], [1335, 5]]) && j(a.actual.map((s) => [s.t, s.n])) === j([[360, 0], [560, 1], [600, 2]]), j({ e: a.expected, a: a.actual }));
  check("U1c", "arrivals at 12:14: 3 expected, 2 in, 1 behind", a.expectedNow === 3 && a.actualNow === 2 && a.behind === 1, j(a));
  check("U1d", "a night shift past midnight is marked as continuing (lane and list)", a.continues.includes("g") && a.lanes.find((l) => l.name === "Night")?.continues === true && a.lanes.find((l) => l.name === "Night")?.end === 1440, j(a.lanes));
  check("U1e", "lanes: one per shift, in order of start, \"in of due\"", j(a.lanes.map((l) => [l.name, l.in, l.due])) === j([["General", 2, 3], ["Evening", 0, 1], ["Night", 0, 1]]), j(a.lanes));
  check("U1f", "an early shift widens the axis (05:00 start -> axis from 05:00); nobody due -> empty", R.arrivals([P({ id: "z", start: 300 })], { now: 400 }).axis.from === 300 && R.arrivals([P({ id: "y", status: "holiday" })], { now: 400 }).empty === true);
  check("U1g", "a first-half leave is expected at the shift's middle + grace", R.expectedAt(P({ id: "q", halfDayLeave: "first-half" })) === 570 + 270 + 15);
  // F2
  const n = R.notInYet(day, 734);
  check("U2a", "not in yet: scheduled, no check-in, not on leave (c, f, g); overdue first", j(n.map((p) => p.userId)) === j(["c", "f", "g"]) && n[0].overdue && !n[1].overdue, j(n.map((p) => [p.userId, p.overdue])));
  check("U2b", "the words: \"2h 44m late\" (from the start), \"starts 14:00\"", n[0].words === "2h 44m late" && n[1].words === "starts 14:00", j(n.map((p) => p.words)));
  check("U2c", "within the grace minutes nobody is overdue (09:40 for a 09:30 + 15 start)", R.notInYet([P({ id: "c" })], 580)[0].overdue === false && R.notInYet([P({ id: "c" })], 586)[0].overdue === true);
  // F8
  const c = R.chips(day, 734);
  check("U8a", "chips at 12:14: present 1 (on time), late 1, on leave 1, not in yet 3, overdue 1, due 5", j(c) === j({ present: 1, late: 1, onLeave: 1, notInYet: 3, overdue: 1, due: 5 }), j(c));
  check("U8b", "a past day reads at the same minute (at 09:50 b is not yet in)", R.chips(day, 590).late === 0 && R.chips(day, 590).notInYet === 4);
  check("U8c", "a day with nobody due or on leave is a gap (null), never 0", R.chipsOrGap([P({ id: "w", status: "holiday" })], 700) === null && R.chipsOrGap(day, 700) !== null);
  const up = R.trend([1, null, 2, 3]), lateUp = R.trend([0, 1], { downIsGood: true }), lateDown = R.trend([2, 1], { downIsGood: true }), gap = R.trend([1, 2, null]), same = R.trend([4, 4]);
  check("U8d", "trend: \"▲ 1 vs yesterday\", good when up (Present); for Late and Not in yet down is good", up.words === "▲ 1 vs yesterday" && up.good === true && lateUp.good === false && lateDown.good === true && lateDown.words === "▼ 1 vs yesterday", j([up, lateUp, lateDown]));
  check("U8e", "trend: a missing day is a gap (no comparison, the series keeps null); equal is \"same as yesterday\"", gap.diff === null && gap.series[2] === null && up.series[1] === null && same.words === "same as yesterday" && same.good === null);
  // F5
  check("U5a", "filters: office and department narrow the days; \"\" is all", R.filterDays([P({ id: "1" }), P({ id: "2", officeId: "B", department: "Ops" })], { office: "B" }).length === 1 && R.filterDays([P({ id: "1" }), P({ id: "2", department: "Ops" })], { dept: "Ops" })[0].userId === "2" && R.filterDays(day, {}).length === day.length);
  const wb = R.weekBars([{ date: "d1", label: "Mon", chips: { present: 3, late: 1, onLeave: 1 } }, { date: "d2", label: "Tue", chips: null }, { date: "d3", label: "Wed", chips: null, future: true }]);
  check("U5b", "week bars: on time / late / leave; a past day with no data is a gap, a day to come is future", wb[0].onTime === 3 && wb[0].late === 1 && wb[1].gap === true && wb[2].future === true && !wb[2].gap, j(wb));
  // F7
  const st = (s) => R.payrollSteps(s).steps.map((x) => x.state[0]).join("");
  check("U7", "payroll steps: open month -> Attendance; ended -> Inputs; prepared -> Review; approved -> Pay; paid -> all done",
    st({}) === "cttt" && st({ monthEnded: true }) === "dctt" && st({ stored: "prepared", monthEnded: true }) === "ddct" && st({ stored: "approved" }) === "dddc" && st({ stored: "approved", paid: true }) === "dddd"
      && R.payrollSteps({ stored: "prepared" }).status === "Prepared, waiting for approval" && R.payrollSteps({}).started === false, [st({}), st({ monthEnded: true }), st({ stored: "prepared" }), st({ stored: "approved" }), st({ stored: "approved", paid: true })].join(" "));
  // F9
  check("U9a", "tab key: a record's page with ?id= or ?list= is its own tab; other parameters are not", T.tabKey("users/user-profile.html", "?id=EMP-1105&tab=leave") === "users/user-profile.html?id=EMP-1105" && T.tabKey("x.html", "?tab=a") === "x.html" && T.tabKey("m.html", "?list=banks") === "m.html?list=banks");
  const H = "dashboard/admin.html", home = { key: H, page: H, to: "/h", title: "Home", used: 0 };
  let L = [home];
  for (let i = 1; i <= 8; i++) L = T.openTab(L, { key: `p${i}`, page: `p${i}`, to: `/p${i}`, title: `P${i}` }, { home: H, active: `p${i}` });
  check("U9b", "max 8: the 9th page evicts the least recently used tab (never Home, the active or the one opened)", L.length === 8 && L[0].key === H && !L.some((t) => t.key === "p1") && L.at(-1).key === "p8", j(L.map((t) => t.key)));
  const L2 = T.openTab(L, { key: "p9", page: "p9", to: "/p9", title: "P9" }, { home: H, active: "p9", dirty: new Set(["p2"]) });
  check("U9c", "a tab with unsaved changes is never evicted (p2 dirty -> p3 goes)", L2.some((t) => t.key === "p2") && !L2.some((t) => t.key === "p3") && L2.length === 8, j(L2.map((t) => t.key)));
  const re = T.openTab(L2, { key: "p4", page: "p4", to: "/p4?x", title: "P4 again" }, { home: H });
  check("U9d", "re-opening a tab keeps its place and updates it (address, title, last use)", re.length === 8 && re.findIndex((t) => t.key === "p4") === L2.findIndex((t) => t.key === "p4") && re.find((t) => t.key === "p4").title === "P4 again" && re.find((t) => t.key === "p4").used > Math.max(...L2.map((t) => t.used)));
  const cl = T.closeTab([home, { key: "a" }, { key: "b" }, { key: "c" }], "b", H), cl1 = T.closeTab([home, { key: "a" }], "a", H), clh = T.closeTab([home, { key: "a" }], H, H);
  check("U9e", "close: the left neighbour becomes active (Home when the last other closes); Home never closes", cl.next.key === "a" && cl.list.length === 3 && cl1.next.key === H && clh.next === null && clh.list.length === 2);
  const rs = T.restoreTabs([{ key: "a", page: "ok.html" }, { key: "b", page: "no.html" }, { key: "a", page: "ok.html" }, null, { key: H, page: H, used: 5 }], H, (p) => p !== "no.html", { homeTab: home });
  check("U9f", "restore: Home first, the pages the role may still open, no duplicates", j(rs.map((t) => t.key)) === j([H, "a"]) && rs[0].used === 5, j(rs));
}

// ---------------------------------------------------------------- R. data layer (node) ----------------------------------------------------------------
if (ONLY.includes("R")) {
  console.log("\n--- R. Data layer ---");
  fakeClock(NOW);
  const s = mapStorage();
  globalThis.localStorage = s; globalThis.sessionStorage = mapStorage(); globalThis.window = globalThis;
  s.setItem("officeos:session", JSON.stringify({ userLabel: "Aarav Mehta", employeeId: AARAV, signedInAt: NOW }));   // can() reads the signed-in person
  const im = (p) => import(urlOf(ROOT, p));
  const S = await im("assets/js/data/store.js"), AR = await im("assets/js/data/attendance-reminders.js"), AT = await im("assets/js/data/audit-trail.js");
  const RD = await im("app/src/data/rhythmData.js");
  S.getAllUsers();
  check("R3a", "who may nudge: the Admin (attendance for everyone) and a manager their own reports; nobody themselves", AR.mayNudge(AARAV, ARJUN) && AR.mayNudge(SNEHA, ARJUN) && !AR.mayNudge(ARJUN, SNEHA) && !AR.mayNudge(AARAV, AARAV), j([AR.mayNudge(AARAV, ARJUN), AR.mayNudge(SNEHA, ARJUN), AR.mayNudge(ARJUN, SNEHA)]));
  const t = RD.rhythmToday(AARAV, {}, NOW);
  const overdue = t.notIn.filter((p) => p.overdue).map((p) => p.userId);
  const before = AT.allEvents().length;
  const r1 = AR.sendReminders(AARAV, [ARJUN, KABIR, AARAV, "EMP-1029"], NOW);
  check("R3b", "send: only the overdue, others skipped with a reason (self, already checked in)", r1.ok && j(r1.sent.sort()) === j([ARJUN, KABIR].filter((id) => overdue.includes(id)).sort()) && r1.skipped.length === 2, j({ r1, overdue }));
  const ev = AT.allEvents().slice(before);
  check("R3c", "one audit row \"Attendance reminder sent\" naming the count and people", ev.length === 1 && ev[0].kind === "attendance-reminder-sent" && /^2 people: /.test(ev[0].detail) && AT.AUDIT_KINDS?.includes?.("attendance-reminder-sent") !== false, j(ev));
  const r2 = AR.sendReminders(AARAV, [ARJUN], NOW + 29 * 60000), r3 = AR.sendReminders(AARAV, [ARJUN], NOW + 31 * 60000);
  check("R3d", "at most once per person per 30 minutes (lastNudgedAt): 29 min later skipped, 31 min later sent", r2.sent.length === 0 && /30 minutes/.test(r2.skipped[0]?.why) && r3.sent.length === 1 && AR.nudgeWait(ARJUN, NOW + 31 * 60000) === 30, j({ r2, r3 }));
  check("R3e", "in-app only: the reminder is in the person's list (unread), nothing else is written", AR.remindersFor(ARJUN, { unreadOnly: true }).length === 2 && AR.remindersFor(ARJUN)[0].byName === "Aarav Mehta");
  check("R3f", "reading one marks it read", AR.markReminderRead(ARJUN, AR.remindersFor(ARJUN)[0].id) && AR.remindersFor(ARJUN, { unreadOnly: true }).length === 1);
  const pay = RD.payrollState("2026-12-30");
  check("R7", "payroll state on 30 Dec 2026: December, not started (no run stored), opens 8 Jan 2027, step Attendance", pay.label === "December" && pay.steps.started === false && pay.opensOn === "2027-01-08" && pay.steps.steps[0].state === "current", j(pay));
  const p0 = RD.peopleNow("2026-12-30");
  const add = S.addUser(AARAV, { name: "Test Joiner", email: "test.joiner@northwind.com", department: S.getUser(ARJUN).department, designation: S.getUser(ARJUN).designation, role: S.getUser(ARJUN).role, dateOfJoining: "2026-12-15", reportsTo: SNEHA });
  const p1 = RD.peopleNow("2026-12-30");
  check("R8", "\"+N joined this month\": a person joining 15 Dec 2026 counts (from their joining date)", add.ok !== false && p1.joinedThisMonth === p0.joinedThisMonth + 1 && p1.active === p0.active + 1, j({ add, p0: p0.joinedThisMonth, p1: p1.joinedThisMonth }));
  globalThis.Date = RealDate;
}

// ---------------------------------------------------------------- B. the pages ----------------------------------------------------------------
if (!ONLY.includes("B")) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(failed ? 1 : 0); }
console.log("\n--- B. Pages ---");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const { SWATCHES } = await import(urlOf(ROOT, "app/src/design/accent.js"));
const FROZEN = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(HERE, "rt3-nav.json"), "utf8")).roles).map(([k, v]) => [k, { ...v,
  groups: v.groups.filter((x) => x !== "Masters" /* NAV-FIX 1: Masters is in Setup */).flatMap((x) => (x === "People" ? ["People", "Company"] : x === "Help and Learning" ? ["Help"] : [x])) }]));   // RD2 addendum: the Company group after People, "Help and Learning" is "Help"; the pages as RT3 froze them
const PL1_ADDED = ["/pages/help/policies.html", "/pages/company/about.html"];   // PL1 added them for everyone after RT3 froze the list (side.mjs M does the same)
for (const r of Object.values(FROZEN)) r.links = [...new Set([...r.links, ...PL1_ADDED])];
// RD2-fix (approved): each master list is its own page; read back as RT3 froze Masters (the hub; Departments and Designations' full pages)
const RD2FIX = (links) => [...new Set(links.filter((l) => l !== "/pages/system/error-log.html" /* POLISH-2 (E): the Error log, new beside the Audit log */).map((l) => { const m = l.match(/^\/pages\/system\/master-data\/([a-z-]+)\.html$/); return !m ? l : m[1] === "departments" ? "/pages/users/departments.html" : m[1] === "designations" ? "/pages/access/designations.html" : "/pages/system/master-data.html"; }))].sort();
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], admin: ["Aarav Mehta", AARAV] };
const AT_TIME = "2026-12-30T12:14:00+05:30";
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { width = 1280, height = 900, theme = "light", reduced = false, wide = true, accent = "", at = AT_TIME, extra = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: "Asia/Kolkata", colorScheme: theme, ...(reduced ? { reducedMotion: "reduce" } : {}) });
  await useLocalFonts(ctx, { motion: true });
  await ctx.clock.setFixedTime(new Date(at));
  await ctx.addInitScript(([label, id, th, w, acc, ex]) => {
    try { if (localStorage.getItem("rd1:seeded")) return; } catch { return; }
    localStorage.clear();
    localStorage.setItem("rd1:seeded", "1");
    localStorage.setItem("officeos:sidebar", JSON.stringify(w ? "expanded" : "collapsed"));
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th, accent: acc }));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: 1790000000000 }));
    if (ex) for (const [k, v] of Object.entries(ex)) (k.startsWith("session:") ? sessionStorage : localStorage).setItem(k.replace(/^session:/, ""), v);
  }, [...WHO[who], theme, wide, accent, extra]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  return { ctx, t, who };
}
async function go(n, page, ms = 900) { await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready).catch(() => {}); await sleep(n.t, ms); }   // a redirect (an idle sign-out) may replace the page
const forbidden = (n) => n.t.evaluate(() => location.pathname.includes("errors/403") || /You don't have access to this page|You can't see /.test(document.querySelector("main")?.innerText ?? ""));
const txt = (n, sel) => n.t.evaluate((s) => document.querySelector(s)?.textContent?.replace(/\s+/g, " ").trim() ?? null, sel);
const num = async (n, sel) => Number((await txt(n, `${sel} .rd-stat__value`)) ?? NaN);
const okDialog = async (n) => { await n.t.waitForSelector(".confirm-dialog [data-confirm-ok]", { timeout: 3000 }); await n.t.click(".confirm-dialog [data-confirm-ok]"); await sleep(n.t, 500); };
const toastText = (n) => n.t.evaluate(() => [...document.querySelectorAll(".toast-container .toast")].map((e) => e.innerText.trim()).join(" | "));
const shot = async (n, name, full = false) => { if (SHOTS) await n.t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full }); };
const ADMIN_HOME = "dashboard/admin.html";

// ---- B1-B2 the home, its widgets and links ----
if (PART("1")) {
  const a = await make("admin", { width: 1440, height: 1000 });
  await go(a, ADMIN_HOME, 1400);
  await shot(a, "admin-desktop-light", true);
  const ids = await a.t.evaluate(() => ["dash-greeting", "dash-summary", "rhythm", "rhythm-live", "chip-present", "chip-late", "chip-leave", "chip-notin", "arrivals-chart", "your-day", "not-in-yet", "needs-you", "payroll-steps-card", "running-low", "tile-people", "tile-week", "tile-off"].filter((id) => !document.getElementById(id)));
  check("B1a", "the Admin home has every widget (greeting, summary, rhythm, Your day, Not in yet, Needs you, payroll, Running low, People, this week, Off today)", ids.length === 0, j(ids));
  check("B1b", "greeting and date: \"Good afternoon, Aarav\", Wednesday, 30 Dec 2026 · Admin", (await txt(a, "#dash-greeting")) === "Good afternoon, Aarav" && /Wednesday, 30 Dec 2026/.test(await txt(a, "#dash-date")) && /Admin/.test(await txt(a, "#dash-role")), await txt(a, "#dash-date"));
  const sum = await txt(a, "#dash-summary");
  check("B1c", "summary on real data: decisions waiting (= Approvals' count), in of due, payroll", /^\d+ decisions? (is|are) waiting · \d+ of \d+ are in · payroll/.test(sum) && Number(sum.match(/^(\d+)/)[1]) === Number(await txt(a, '#sidebar .nav__item[data-count-waiting] .nav__count')), sum);
  const links = await a.t.evaluate(() => [...new Set([...document.querySelectorAll("#rd-home a[href]")].map((x) => x.getAttribute("href")))]);
  const bad = [];
  for (const h of links) { const p = await a.ctx.newPage(); await p.goto(N + h); await p.waitForLoadState("load"); await p.waitForTimeout(600); if (await p.evaluate(() => location.pathname.includes("errors/403") || /You don't have access to this page/.test(document.querySelector("main")?.innerText ?? ""))) bad.push(h); await p.close(); }
  check("B2a", `every link on the home opens its page for the Admin (${links.length} links, never a 403)`, links.length >= 10 && bad.length === 0, j({ n: links.length, bad }));
  const tiles = await a.t.evaluate(() => [...document.querySelectorAll("#rd-home .rd-stat")].map((e) => ({ id: e.id, link: e.classList.contains("is-link"), a: e.querySelector(":scope > .tile-link")?.getAttribute("href") ?? null })));
  check("B2b", "every tile with a page is a whole-tile link (QA-FIX2's tile link), the arrow cue shown", tiles.every((x) => !x.link || (x.a && true)) && tiles.filter((x) => x.link).length >= 6, j(tiles));
  check("B2c", "the chips open Team attendance's views (present, late, on leave, not in yet)", j(tiles.filter((x) => x.id.startsWith("chip-")).map((x) => x.a)) === j(["present", "late", "on-leave", "not-in"].map((v) => `/pages/attendance/team-attendance.html?tab=${v}`)), j(tiles));
  // the numbers against the pages they open
  const c = { present: await num(a, "#chip-present"), late: await num(a, "#chip-late"), leave: await num(a, "#chip-leave"), notin: await num(a, "#chip-notin") };
  const team = await a.ctx.newPage();
  const rowsOf = async (tab) => { await team.goto(`${N}/pages/attendance/team-attendance.html?tab=${tab}`); await team.waitForLoadState("load"); await team.waitForTimeout(800); return team.evaluate(() => [...document.querySelectorAll("#main table.table--team tbody tr")].filter((r) => r.children.length > 1).length); };
  const notInRows = await rowsOf("not-in");
  const note = await team.evaluate(() => document.getElementById("team-view-note")?.textContent ?? "");
  const lateRows = await rowsOf("late"), leaveRows = await rowsOf("on-leave");
  await team.close();
  check("B3a", "the chips agree with Team attendance: Late, On leave and Not in yet (the new ?tab=not-in view and its note)", c.late === lateRows && c.leave === leaveRows && c.notin === notInRows && /not checked in yet/.test(note), j({ c, lateRows, leaveRows, notInRows, note }));
  check("B3b", "Not in yet's list holds the same people as the chip (its count)", Number(await txt(a, "#not-in-yet .rd-badge")) === c.notin, await txt(a, "#not-in-yet .rd-badge"));
  // F1
  const chart = await a.t.evaluate(() => ({ label: document.querySelector("#arrivals-chart svg")?.getAttribute("aria-label"), now: document.querySelector(".rd-arrivals__now")?.innerText, pts: document.querySelectorAll(".rd-arrivals__pt").length, lanes: document.querySelectorAll(".rd-lane").length }));
  check("B4a", "F1: the step chart says expected and in by now (12:14) and has a point per check-in, the NOW marker", /expected by 12:14, \d+ in/.test(chart.label ?? "") && /Now 12:14/i.test(chart.now ?? "") && chart.pts === c.present + c.late && chart.lanes >= 1, j(chart));
  const pt = a.t.locator(".rd-arrivals__pt .rd-pop__trigger").first();
  await pt.focus(); await sleep(a.t, 250);
  const tip = await a.t.evaluate(() => document.querySelector(".rd-pop__panel")?.innerText ?? null);
  await a.t.keyboard.press("Escape"); await sleep(a.t, 200);
  check("B4b", "F1: a point's popover opens on keyboard focus (who, on time or late, check-in time) and Esc closes it", /checked in at \d\d:\d\d/.test(tip ?? "") && !(await a.t.evaluate(() => Boolean(document.querySelector(".rd-pop__panel")))), tip);
  await a.t.click("#arrivals-as-table"); await sleep(a.t, 300);
  const tbl = await a.t.evaluate(() => ({ rows: document.querySelectorAll("#arrivals-table tbody tr").length, foot: document.querySelector("#arrivals-table tfoot")?.innerText.replace(/\s+/g, " ") }));
  check("B4c", "F1: View as table lists the shifts and the totals by now", tbl.rows === chart.lanes && /Now, 12:14/.test(tbl.foot ?? ""), j(tbl));
  await a.t.click("#arrivals-as-table"); await sleep(a.t, 200);
  const behind = await txt(a, "#arrivals-behind");
  check("B4d", "F1: the behind banner says how many and links to who is missing", behind === null || /Arrivals are \d+ behind expected/.test(behind), behind);
  // F2
  const rows = await a.t.evaluate(() => [...document.querySelectorAll("#not-in-yet .rd-row")].map((r) => ({ id: r.dataset.person, when: r.querySelector(".rd-row__when")?.innerText, bad: r.querySelector(".rd-row__when")?.classList.contains("is-bad"), nudge: Boolean(r.querySelector("[data-nudge]")) })));
  check("B5", "F2: Not in yet lists the overdue first with \"Xh Ym late\", a Nudge per row (none for the Admin's own row)", rows.length > 0 && rows.every((r, i) => i === 0 || !(!rows[i - 1].bad && r.bad)) && rows.filter((r) => r.bad).every((r) => /late/.test(r.when)) && rows.every((r) => r.nudge === (r.id !== AARAV && r.bad)), j(rows));
  // F7, F8, F6
  const pay = await a.t.evaluate(() => ({ steps: [...document.querySelectorAll("#payroll-steps li")].map((l) => l.className.replace("rd-step rd-step--", "")), when: document.getElementById("payroll-when")?.innerText, cur: document.querySelector("#payroll-steps [aria-current=step]")?.innerText }));
  check("B7", "F7: December payroll's 4 steps, Attendance current, \"Not started · opens 8 Jan\"", j(pay.steps) === j(["current", "todo", "todo", "todo"]) && /Attendance/.test(pay.cur) && /Not started · opens 8 Jan/.test(pay.when ?? ""), j(pay));
  const subs = await a.t.evaluate(() => [...document.querySelectorAll(".rd-chips .rd-stat")].map((e) => ({ id: e.id, sub: e.querySelector(".rd-stat__sub")?.innerText, spark: Boolean(e.querySelector(".rd-spark")), good: e.querySelector(".rd-stat__sub")?.classList.contains("is-good"), bad: e.querySelector(".rd-stat__sub")?.classList.contains("is-bad") })));
  const lateSub = subs.find((x) => x.id === "chip-late");
  check("B8a", "F8: each chip has its 7-day sparkline and a vs-yesterday line (or the overdue count)", subs.length === 4 && subs.every((x) => x.spark && /vs yesterday|same as yesterday|overdue|no day before/.test(x.sub ?? "")), j(subs));
  check("B8b", "F8: for Late, up is bad (red) and down is good", !/▲/.test(lateSub.sub) || lateSub.bad, j(lateSub));
  check("B8c", "F8: People says who joined this month (\"+N joined this month\" or \"Nobody new this month\")", /\+\d+ joined this month|Nobody new this month/.test(await txt(a, "#tile-people")), await txt(a, "#tile-people"));
  const live1 = await txt(a, "#rhythm-live");
  await a.ctx.clock.setFixedTime(new Date("2026-12-30T12:20:00+05:30"));
  await a.t.evaluate(() => window.dispatchEvent(new Event("focus"))); await sleep(a.t, 400);
  const live2 = await txt(a, "#rhythm-live");
  check("B6", "F6: \"Live · updated 12:14\", refreshed on focus (12:20)", live1 === "Live · updated 12:14" && live2 === "Live · updated 12:20", j([live1, live2]));
  const motion = await a.t.evaluate(() => { const k = [...document.querySelectorAll(".rd-home .m-stagger")][0]?.children; const s = (e) => getComputedStyle(e); return { name: s(k[0]).animationName, d2: s(k[1]).animationDelay, hover: s(document.querySelector(".rd-stat")).transitionDuration }; });
  check("B17a", "motion: the entrance staggers by 40 ms, hovers last 150-200 ms", motion.name === "rd-rise" && motion.d2 === "0.04s" && /0\.18s/.test(motion.hover), j(motion));
  await a.ctx.close();
}

// ---- B3 F3: Nudge and the bell ----
if (PART("3")) {
  const a = await make("admin");
  await go(a, ADMIN_HOME, 1200);
  await a.t.click(`[data-nudge="${ARJUN}"]`); await okDialog(a);
  const t1 = await toastText(a);
  const st = await a.t.evaluate(() => JSON.parse(localStorage.getItem("officeos:attendance-reminders") ?? "null"));
  const btn = await a.t.evaluate((id) => { const b = document.querySelector(`[data-nudge="${id}"]`); return { text: b?.innerText, dis: b?.disabled }; }, ARJUN);
  check("B3c", "F3: Nudge asks first, then toasts \"Reminder sent to 1 person\"; the row's button says Sent (disabled)", /Reminder sent to 1 person/.test(t1) && st?.list?.length === 1 && st.list[0].userId === ARJUN && btn.text === "Sent" && btn.dis, j({ t1, st, btn }));
  const ready = await a.t.evaluate(() => document.querySelectorAll("[data-nudge]:not(:disabled)").length);
  await a.t.click("#nudge-all"); await okDialog(a);
  const t2 = await toastText(a);
  const audit = await a.t.evaluate(() => (JSON.parse(localStorage.getItem("officeos:audit-trail") ?? "{}").events ?? []).filter((e) => e.kind === "attendance-reminder-sent"));
  check("B3d", `F3: Nudge all reminds the ${ready} others still overdue (\"Reminder sent to N people\"), Arjun not again within 30 minutes`, new RegExp(`Reminder sent to ${ready} ${ready === 1 ? "person" : "people"}`).test(t2) && audit.length === 2, j({ t2, ready, audit }));
  check("B3e", "F3: one audit row per send, \"Attendance reminder sent\" area (the kind), with the count and names", audit.every((e) => /^\d+ (person|people): /.test(e.detail)) && /Arjun Kapoor/.test(audit[0].detail), j(audit));
  await a.t.evaluate(() => localStorage.setItem("officeos:last-activity", String(Date.parse("2026-12-30T12:46:00+05:30"))));   // active, so the idle sign-out (15 min) stays away
  await a.ctx.clock.setFixedTime(new Date("2026-12-30T12:46:00+05:30"));
  await go(a, ADMIN_HOME, 1000);
  const again = await a.t.evaluate((id) => document.querySelector(`[data-nudge="${id}"]`)?.disabled, ARJUN);
  check("B3f", "F3: 32 minutes later the Nudge is offered again", again === false, again);
  // the person's bell
  await a.t.evaluate(([label, id]) => localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: 1790000000000 })), WHO.emp);
  await go(a, "dashboard/employee.html", 1000);
  const bell = await a.t.evaluate(() => document.querySelector(".topbar__icon-btn--dot[aria-haspopup]")?.getAttribute("aria-label"));
  await a.t.click(".topbar__icon-btn--dot[aria-haspopup]"); await sleep(a.t, 500);
  const item = await a.t.evaluate(() => document.querySelector("[data-attendance-reminder]")?.innerText.replace(/\s+/g, " "));
  check("B3g", "F3: the person sees it in the bell (count and feed: \"Reminder from Aarav Mehta: you haven't checked in yet today.\")", /1 attendance reminder/.test(bell ?? "") && /Reminder from Aarav Mehta: you haven't checked in yet today\./.test(item ?? ""), j({ bell, item }));
  await a.ctx.close();
}

// ---- B4 F4: inline Approve = the Approvals page ----
if (PART("4")) {
  const a = await make("admin"), b = await make("admin");
  await go(b, "requests/approvals-inbox.html?tab=pending&type=leave", 1200);
  await go(a, ADMIN_HOME, 1200);
  const cands = await a.t.evaluate(() => [...document.querySelectorAll("#needs-you [data-need^='leave-']")].map((r) => ({ key: r.dataset.need, name: r.querySelector(".rd-row__text strong")?.textContent })));
  const counts = await b.t.evaluate((names) => names.map((n) => [...document.querySelectorAll('#main tr[data-type="leave"]')].filter((r) => r.textContent.includes(n)).length), cands.map((c) => c.name));
  const stages = await a.t.evaluate(() => Object.fromEntries((JSON.parse(localStorage.getItem("officeos:leave-requests") ?? "{}").records ?? []).map((r) => [r.id, r.stage])));
  const single = cands.map((c, i) => ({ ...c, rows: counts[i], stage: stages[c.key.replace(/^leave-/, "")] }));
  const pick = single.find((c) => c.rows === 1 && c.stage === "hr") ?? single.find((c) => c.rows === 1);   // the last step first: the decision is final and the row leaves
  if (!pick) check("B4", "F4: a leave request to approve on both pages", false, j({ single }));
  else {
    const id = pick.key.replace(/^leave-/, "");
    const before = await a.t.evaluate(() => document.querySelectorAll("#needs-you .rd-badge")[0]?.innerText);
    await a.t.click(`[data-approve="${pick.key}"]`); await okDialog(a);
    const ta = await toastText(a);
    await sleep(a.t, 400);
    const after = await a.t.evaluate(() => document.querySelectorAll("#needs-you .rd-badge")[0]?.innerText);
    const row = b.t.locator('#main tr[data-type="leave"]', { hasText: pick.name });
    await row.locator("button.btn--primary").click(); await okDialog(b);
    const tb = await toastText(b);
    const rec = (n) => n.t.evaluate((rid) => ({ r: (JSON.parse(localStorage.getItem("officeos:leave-requests") ?? "{}").records ?? []).find((x) => x.id === rid), au: (JSON.parse(localStorage.getItem("officeos:audit-trail") ?? "{}").events ?? []).filter((e) => (e.detail ?? "").includes(rid) || e.requestId === rid).map(({ id, ...e }) => e) }), id);
    const ra = await rec(a), rb = await rec(b);
    check("B4a", `F4: inline Approve writes exactly what the Approvals page writes (the record, its history, the audit rows; ${pick.stage} stage)`, ra.r && ra.r.history.some((h) => h.byUserId === AARAV) && j(ra) === j(rb), j({ ra, rb }));
    check("B4b", "F4: the same toast, and the row leaves Needs you (its count drops)", ta && ta === tb && (ra.r.status === "pending" ? Number(after) <= Number(before) : Number(after) === Number(before) - 1), j({ ta, tb, before, after, status: ra.r.status }));
  }
  await a.ctx.close(); await b.ctx.close();
}

// ---- B5 F5: Today / Week and the filters, kept for the session ----
if (PART("5")) {
  const a = await make("admin");
  await go(a, ADMIN_HOME, 1200);
  await a.t.click('#rhythm [role="radio"]:has-text("Week"), #rhythm button:has-text("Week")'); await sleep(a.t, 400);
  const wk = await a.t.evaluate(() => ({ bars: document.querySelectorAll("#week-chart .rd-week__bars li").length, scope: document.getElementById("rhythm-scope")?.innerText }));
  const depts = await a.t.evaluate(() => [...document.querySelectorAll("#rhythm-dept option")].map((o) => o.value).filter(Boolean));
  if (depts.length) await a.t.selectOption("#rhythm-dept", depts[0]);
  await sleep(a.t, 400);
  const notinDept = await num(a, "#chip-notin");
  await go(a, ADMIN_HOME, 1200);
  const kept = await a.t.evaluate(() => ({ week: Boolean(document.getElementById("week-chart")), dept: document.getElementById("rhythm-dept")?.value, store: sessionStorage.getItem("officeos:rhythm:EMP-1001") }));
  check("B9a", "F5: Week shows Monday to Sunday; the choice and the department survive a reload (sessionStorage)", wk.bars === 7 && /This week/.test(wk.scope) && kept.week && kept.dept === depts[0] && /"view":"week"/.test(kept.store ?? ""), j({ wk, kept, depts }));
  const b = await make("admin");
  await go(b, ADMIN_HOME, 1200);
  check("B9b", "F5: a new session starts on Today and all departments; a department narrows the chips", !(await b.t.evaluate(() => Boolean(document.getElementById("week-chart")))) && (await b.t.evaluate(() => document.getElementById("rhythm-dept")?.value)) === "" && notinDept <= (await num(b, "#chip-notin")));
  await a.ctx.close(); await b.ctx.close();
}

// ---- B6 F9: workspace tabs ----
if (PART("6")) {
  const a = await make("admin", { width: 1440 });
  await go(a, ADMIN_HOME, 1000);
  const tabs = () => a.t.evaluate(() => [...document.querySelectorAll(".otabs .otab")].map((e) => ({ key: e.dataset.tab, active: e.classList.contains("is-active"), x: Boolean(e.querySelector(".otab__x")), home: e.classList.contains("otab--home"), label: e.querySelector(".otab__link")?.getAttribute("aria-label") ?? e.innerText.trim(), dirty: Boolean(e.querySelector(".otab__dirty")) })));
  const t0 = await tabs();
  check("B10a", "F9: Home is pinned first: a house, no close button, \"Home\"", t0.length === 1 && t0[0].home && !t0[0].x && /Home/.test(t0[0].label), j(t0));
  // a sidebar link when there is one (the app's own navigation), else the address
  const open = async (p, ms = 700) => { const clicked = await a.t.evaluate((h) => { const l = document.querySelector(`#sidebar a[href="/pages/${h}"]`); if (l) { l.click(); return true; } return false; }, p); if (!clicked) await go(a, p, ms); else await sleep(a.t, ms); };
  for (const p of ["attendance/team-attendance.html", "leave/leave-approvals.html", "finance/expenses.html"]) await open(p);
  let t1 = await tabs();
  check("B10b", "F9: each page opened is a tab, with a close button; the last is active", t1.length === 4 && t1.slice(1).every((x) => x.x) && t1[3].active, j(t1));
  await a.t.click(`.otab[data-tab="leave/leave-approvals.html"] .otab__x`); await sleep(a.t, 500);
  t1 = await tabs();
  check("B10c", "F9: closing a tab keeps the active one; closing the active one opens its left neighbour", t1.length === 3 && t1[2].active);
  await a.t.click(`.otab[data-tab="finance/expenses.html"] .otab__x`); await sleep(a.t, 600);
  const path1 = await a.t.evaluate(() => location.pathname);
  check("B10d", "F9: … the left neighbour (Team attendance) is active and shown", path1.endsWith("attendance/team-attendance.html") && (await tabs()).at(-1).active, path1);
  await open("finance/expenses.html");
  await a.t.click(`.otab[data-tab="finance/expenses.html"] .otab__link`, { button: "middle" }); await sleep(a.t, 500);
  check("B10e", "F9: a middle click closes a tab", !(await tabs()).some((x) => x.key === "finance/expenses.html"));
  await open("finance/expenses.html");
  await a.t.focus(`.otab[data-tab="finance/expenses.html"] .otab__link`);
  await a.t.keyboard.press("ArrowLeft"); await sleep(a.t, 150);
  const focused = await a.t.evaluate(() => document.activeElement?.closest(".otab")?.dataset.tab);
  await a.t.keyboard.press("Delete"); await sleep(a.t, 500);
  check("B10f", "F9: Left / Right move between tabs; Delete closes the focused one", focused === "attendance/team-attendance.html" && !(await tabs()).some((x) => x.key === "attendance/team-attendance.html"), focused);
  // a record's own tab, fresh re-open
  await open("users/user-profile.html?id=EMP-1105"); await open("users/user-profile.html?id=EMP-1029");
  const recs = (await tabs()).filter((x) => x.key?.startsWith("users/user-profile.html"));
  check("B10g", "F9: two records of the same page are two tabs (the key holds ?id=)", recs.length === 2 && recs.some((x) => x.key.endsWith("EMP-1105")) && recs.some((x) => x.key.endsWith("EMP-1029")), j(recs));
  // max 8
  for (const p of ["leave/leave-approvals.html", "payroll/payroll-run.html", "inventory/stock-movements.html", "users/users-list.html", "reports/reports.html", "attendance/my-attendance.html", "leave/my-leave.html"]) await open(p, 500);
  const t8 = await tabs();
  check("B10h", "F9: at most 8 tabs: the oldest clean tab that isn't active or Home goes", t8.length === 8 && t8[0].home && t8.at(-1).active && !t8.some((x) => x.key === "finance/expenses.html"), j(t8.map((x) => x.key)));
  const arrows = await a.t.evaluate(() => ({ menu: Boolean(document.querySelector(".otabs__more")), l: Boolean(document.getElementById("tabs-left")), r: Boolean(document.getElementById("tabs-right")), hint: document.querySelector(".otabs__hint")?.innerText ?? null }));
  check("B10i", "F9: an overflowing strip has the \"+N more\" menu, no scroll arrows (POLISH-2 F1: design-ref/workspace-tabs-polished; was arrows and the menu)", arrows.menu && !arrows.l && !arrows.r, j(arrows));
  // dirty
  await open("users/user-form.html", 900);
  await a.t.fill("#main input[type=text], #main input:not([type])", "Test");
  await sleep(a.t, 300);
  const dirty = (await tabs()).find((x) => x.key === "users/user-form.html");
  await a.t.click(`.otab[data-tab="users/user-form.html"] .otab__x`); await sleep(a.t, 400);
  const q = await a.t.evaluate(() => document.querySelector(".confirm-dialog")?.innerText.replace(/\s+/g, " "));
  await a.t.click(".confirm-dialog [data-confirm-cancel]"); await sleep(a.t, 300);
  const kept = (await tabs()).some((x) => x.key === "users/user-form.html");
  await a.t.click(`.otab[data-tab="users/user-form.html"] .otab__x`); await okDialog(a);
  const gone = !(await tabs()).some((x) => x.key === "users/user-form.html");
  const leftAsk = await a.t.evaluate(() => document.querySelector(".modal.is-open")?.innerText ?? null);
  check("B10j", "F9: unsaved changes show a dot (the accent's since POLISH-2 F1; was amber); closing asks \"Discard changes?\" (Keep editing keeps it; Discard closes, once)", dirty?.dirty && /Discard changes\?/.test(q ?? "") && kept && gone && leftAsk === null, j({ dirty, q, kept, gone, leftAsk }));
  // restore, sign-out
  const stored = await a.t.evaluate(() => JSON.parse(sessionStorage.getItem("officeos:tabs:EMP-1001") ?? "null"));
  await a.t.reload(); await a.t.waitForLoadState("load"); await sleep(a.t, 900);
  const back = await tabs();
  check("B10k", "F9: the tabs are kept per person for the session (sessionStorage officeos:tabs:<id>) and come back on reload", stored?.tabs?.length >= 7 && back.length === stored.tabs.length, j({ s: stored?.tabs?.length, b: back.length }));
  await a.t.click("#sidebar-user .sidebar__user-card"); await sleep(a.t, 250); await a.t.click("#sidebar-user-signout"); await sleep(a.t, 800);
  check("B10l", "F9: signing out clears them", (await a.t.evaluate(() => sessionStorage.getItem("officeos:tabs:EMP-1001"))) === null);
  await a.ctx.close();
  // role re-check on restore, idle sign-out
  const e = await make("emp", { extra: { "session:officeos:tabs:EMP-1105": j({ version: 1, tabs: [{ key: "payroll/payroll-run.html", page: "payroll/payroll-run.html", to: "/pages/payroll/payroll-run.html", title: "Payroll run", used: 3 }, { key: "leave/my-leave.html", page: "leave/my-leave.html", to: "/pages/leave/my-leave.html", title: "My leave", used: 2 }] }) } });
  await go(e, "dashboard/employee.html", 1000);
  const et = await e.t.evaluate(() => [...document.querySelectorAll(".otabs .otab")].map((x) => x.dataset.tab));
  check("B10m", "F9: restoring re-checks the role: a stored tab the person can't open is dropped", !et.includes("payroll/payroll-run.html") && et.includes("leave/my-leave.html"), j(et));
  await e.t.evaluate(() => localStorage.setItem("officeos:last-activity", String(Date.now() - 3 * 3600000)));
  await go(e, "dashboard/employee.html", 1500);
  check("B10n", "F9: an idle sign-out clears them too", (await e.t.evaluate(() => sessionStorage.getItem("officeos:tabs:EMP-1105"))) === null && (await e.t.evaluate(() => location.pathname)).includes("auth/login"), await e.t.evaluate(() => location.pathname));
  await e.ctx.close();
}

// ---- B7 the sidebar ----
if (PART("7")) {
  const a = await make("admin", { width: 1440 });
  await go(a, ADMIN_HOME, 1000);
  const side = () => a.t.evaluate(() => ({ w: Math.round(document.getElementById("sidebar").getBoundingClientRect().width), groups: [...document.querySelectorAll("#sidebar__nav .nav__section:not(.nav__recent)")].map((s) => s.dataset.group),
    links: [...new Set([...document.querySelectorAll("#sidebar__nav .nav__section:not(.nav__recent) a.nav__item")].map((x) => x.getAttribute("href").split("?")[0]))].sort(),   // RD2-fix: RD2FIX below
    counts: [...document.querySelectorAll("#sidebar .nav__count")].map((c) => c.closest("[data-count-waiting]") ? "approvals" : c.closest("a")?.dataset.label),
    first: (() => { const f = document.querySelector("#sidebar__nav a.nav__item"); return { recent: document.querySelector("#sidebar .nav__recent") !== null, label: f?.dataset.label, active: f?.classList.contains("is-active"), house: f?.querySelector("path")?.getAttribute("d")?.startsWith("M3 10.5") ?? null }; })() }));
  const s1 = await side();
  await shot(a, "sidebar-light-full");
  check("B11a", "sidebar: 252 px wide", s1.w === 252, s1.w);
  s1.links = RD2FIX(s1.links);   // RD2-fix
  for (const v of Object.values(FROZEN)) v.links = v.links.filter((l) => !["/pages/users/departments.html", "/pages/access/designations.html"].includes(l));   // POLISH-1 (D7): Masters shows only the hub; Departments and Designations open from it
  check("B11b", "sidebar: the groups in RT3's order and exactly the pages RT3 froze for the Admin", j(s1.groups) === j(FROZEN.admin.groups) && j(s1.links) === j([...FROZEN.admin.links].sort()), j({ g: s1.groups, extra: s1.links.filter((l) => !FROZEN.admin.links.includes(l)), missing: FROZEN.admin.links.filter((l) => !s1.links.includes(l)) }));
  check("B11c", "sidebar: the only badge is Approvals' waiting count; the first item is the home page, current here (no Recent list on a computer: that is the phone's More sheet)", j(s1.counts) === j(["approvals"]) && s1.first.active && !s1.first.recent, j(s1));
  await a.t.click("#sidebar-toggle"); await sleep(a.t, 500);
  const s2 = await side();
  const per = await a.t.evaluate(() => ({ mine: localStorage.getItem("officeos:sidebar:EMP-1001"), html: document.documentElement.hasAttribute("data-nav-wide") }));
  const item = a.t.locator("#rail-btn-pay");   // POLISH-1 (D6): the rail is a button per section (its pages in a flyout); was the Payroll run item
  await item.hover(); await sleep(a.t, 80);   // the chip shows at once; the flyout waits for a rest
  const chip = await a.t.evaluate(() => { const f = document.getElementById("rail-fly-pay"); return f && !f.hidden ? `"${f.querySelector(".rail-fly__title")?.textContent}"` : "none"; });   // ADMIN-HOME-FIX 5b: pointing opens the flyout at once, titled with the label (was a chip)
  const dot = await a.t.evaluate(() => { const c = document.querySelector("#sidebar .rail__dot") /* POLISH-1 (D6): the rail's dot; was [data-count-waiting] .nav__count */; const s = c && getComputedStyle(c); return s ? { w: s.width, bg: s.backgroundColor } : null; });
  await shot(a, "sidebar-light-rail");
  await a.t.keyboard.press("Escape"); await sleep(a.t, 200);
  const chip2 = await item.evaluate((e) => getComputedStyle(e, "::before").content);
  check("B11d", "rail: 76 px, kept per person (officeos:sidebar:<id>)", s2.w === 76 && /collapsed/.test(per.mine ?? "") && !per.html, j({ w: s2.w, per }));
  check("B11e", "rail: the label beside the icon on hover; Esc hides it; Approvals' count is a dot", chip === '"Pay"' /* POLISH-1 (D6) */ && (chip2 === "none" || chip2 === "normal") && dot && dot.w === "9px", j({ chip, chip2, dot }));
  await go(a, ADMIN_HOME, 800);
  check("B11f", "rail: still collapsed after a reload", (await side()).w === 76);
  await a.ctx.close();
  for (const role of ["emp", "mgr", "hr", "fin"]) {
    const r = await make(role);
    await go(r, role === "emp" || role === "mgr" ? "dashboard/employee.html" : role === "hr" ? "dashboard/hr.html" : "dashboard/finance.html", 900);
    const s = await r.t.evaluate(() => ({ groups: [...document.querySelectorAll("#sidebar__nav .nav__section:not(.nav__recent)")].map((x) => x.dataset.group), links: [...new Set([...document.querySelectorAll("#sidebar__nav .nav__section:not(.nav__recent) a.nav__item")].map((x) => x.getAttribute("href").split("?")[0]))].sort(), home: Boolean(document.querySelector("#rd-home:not([data-variant])")) /* RD2: every role has its own home (ui/RoleHome.jsx, data-variant); the Admin's has none */ }));
    s.links = RD2FIX(s.links);   // RD2-fix
    check(`B11g-${role}`, `sidebar for ${role}: RT3's groups and pages (gating unchanged); no Admin home on their dashboard`, j(s.groups) === j(FROZEN[role].groups) && j(s.links) === j([...FROZEN[role].links].sort()) && !s.home, j({ g: s.groups, extra: s.links.filter((l) => !FROZEN[role].links.includes(l)), missing: FROZEN[role].links.filter((l) => !s.links.includes(l)) }));
    await r.ctx.close();
  }
}

// ---- B8 the phone ----
if (PART("8")) for (const theme of ["light", "dark"]) {
  const p = await make("admin", { width: 390, height: 844, theme });
  await go(p, ADMIN_HOME, 1200);
  await shot(p, `phone-home-${theme}`);
  const ph = await p.t.evaluate(() => ({ bar: [...document.querySelectorAll("#bottom-bar .bbar__tab")].map((t) => t.innerText.trim().split("\n").pop()), vis: getComputedStyle(document.getElementById("bottom-bar")).display !== "none",
    burger: (() => { const m = document.querySelector(".topbar__menu-toggle"); return m ? getComputedStyle(m).display : "none"; })(), tabs: (() => { const o = document.querySelector(".otabs"); return o ? getComputedStyle(o).display : "none"; })(), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
  check(`B12a-${theme}`, `phone (${theme}): a bottom bar Home + 3 + More, no hamburger, no workspace tabs, nothing wider than 390 px`, ph.vis && ph.bar.length === 5 && ph.bar[0] === "Home" && ph.bar[4] === "More" && ph.burger === "none" && ph.tabs === "none" && ph.wide, j(ph));
  if (theme === "light") {
    await p.t.click(`#sidebar__nav a[href$="leave/my-leave.html"]`, { force: true }).catch(() => {});
    await go(p, ADMIN_HOME, 900);
    await p.t.click("#bottom-more"); await sleep(p.t, 500);
    const sh = await p.t.evaluate(() => { const s = document.getElementById("sidebar"); const r = s.getBoundingClientRect(); return { open: s.classList.contains("is-open"), bottom: Math.round(r.bottom), top: Math.round(r.top), recent: [...s.querySelectorAll(".nav__recent a")].map((x) => x.innerText.trim()), exp: document.getElementById("bottom-more").getAttribute("aria-expanded") }; });
    await shot(p, "phone-more-sheet");
    check("B12b", "phone: More opens the menu as a bottom sheet over the bar, with the recent pages", sh.open && sh.exp === "true" && sh.top > 100 && sh.bottom <= 844 - 50 && sh.recent.length >= 1, j(sh));
    await p.t.click("#bottom-more"); await sleep(p.t, 400);
    check("B12c", "phone: More again closes it", !(await p.t.evaluate(() => document.getElementById("sidebar").classList.contains("is-open"))));
  }
  await p.ctx.close();
}

// ---- B9 contrast, the six accents, light and dark; reduced motion ----
if (PART("9")) {
  const fails = [];
  for (const theme of ["light", "dark"]) for (const [acc] of SWATCHES) {
    const c = await make("admin", { theme, accent: acc, width: 1280 });
    await go(c, ADMIN_HOME, 800);
    const m = await c.t.evaluate(() => {
      const rgb = (s) => { const v = s.match(/[\d.]+/g).map(Number); return /^color\(srgb/.test(s) ? v.slice(0, 3).map((x) => x * 255) : v.slice(0, 3); };   // color-mix() serializes as color(srgb r g b), 0 to 1
      const L = (c) => { const [r, g, b] = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const cr = (a, b) => { const x = L(rgb(a)), y = L(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const probe = (css) => { const e = document.createElement("span"); e.style.cssText = css; document.body.appendChild(e); const s = getComputedStyle(e); const out = { c: s.color, b: s.backgroundColor }; e.remove(); return out; };
      const body = getComputedStyle(document.body), card = probe("color: var(--tx); background: var(--card)"), mut = probe("color: var(--mut); background: var(--card)"), mutBg = probe("color: var(--mut); background: var(--bg)");
      const act = probe("color: var(--act); background: var(--ac)"), ink = probe("color: var(--ac-ink); background: var(--tint)"), inkCard = probe("color: var(--ac-ink); background: var(--card)");
      return { body: cr(body.color, card.b), mut: Math.min(cr(mut.c, mut.b), cr(mutBg.c, mutBg.b)), act: cr(act.c, act.b), tint: cr(ink.c, ink.b), inkCard: cr(inkCard.c, inkCard.b), ac: act.b };
    });
    const low = Object.entries(m).filter(([k, v]) => k !== "ac" && v < 4.5);
    if (low.length) fails.push(`${theme} ${acc}: ${low.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", ")}`);
    if (theme === "dark" && acc === SWATCHES[0][0]) await shot(c, "admin-desktop-dark", true);
    await c.ctx.close();
  }
  check("B13", "contrast: body text, muted text, --act on --ac, the accent ink on --tint and on cards are 4.5:1 or more (6 accents x light, dark)", fails.length === 0, fails.join(" | "));
  const r = await make("admin", { reduced: true });
  await go(r, ADMIN_HOME, 800);
  const rm = await r.t.evaluate(() => ({ a: getComputedStyle(document.querySelector(".rd-home .m-stagger > *")).animationName, t: getComputedStyle(document.querySelector(".rd-stat")).transitionDuration, live: getComputedStyle(document.querySelector(".rd-live > i")).animationName }));
  check("B17b", "reduced motion: no entrance, hover or pulse animation", rm.a === "none" && /^0s/.test(rm.t) && rm.live === "none", j(rm));
  await r.ctx.close();
}

await browser.close();
check("B99", "no page errors", errs.length === 0, errs.slice(0, 5).join(" | "));
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);