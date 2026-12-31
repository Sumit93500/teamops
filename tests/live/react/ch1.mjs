// CH1's harness (bundled Chromium, headless): core HR depth, read by meaning (ids, roles, words, what the stores hold after a press), never
// by pixels. usage: node ch1.mjs <app dist> <repo root> <shots dir>   [ONLY=AHCDRSXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node ch1.mjs --fixture
// <repo root> <scene> <file>), and put in the browser's storage before the app loads. IST; every clock is fixed (2026-12-10, a Thursday).
//   A  Part A: Sneha's inbox lists the trip and the advance she decided in its Approved and Rejected tabs (and Recently decided);
//      Claim expense has no breadcrumb
//   H  job history: HR sees Rohan's timeline (an applied change, one waiting "Takes effect on"), records a change dated today (applied
//      through the user edit) and one dated later (waits), cancels it; Rohan sees his own, read only; his manager sees it; Finance doesn't;
//      a change whose day has come is applied when the app loads on that day
//   C  change requests: Arjun's request shows old -> new; HR's card shows what is on file now
//   D  letters: the Letters page in People (HR, the Admin); the defaults written on HR's first visit; a pay or unknown placeholder refused;
//      a missing value listed before issuing, never blank; issued with its number; printed alone; voided with a reason; Arjun sees his own
//      on My profile (read only, Print); a manager and an employee don't reach the page
//   R  reminders: HR's dashboard card and the bell; Dismiss; the Admin still sees it; a manager's dashboard has no card; the rules card
//      says which rules are skipped; a rule turned off shows nothing
//   S  who sees what: Letters in the People group for HR and the Admin only, no back link; 160 permissions in 58 modules
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const DAY = "2026-12-10";
const ARJUN = "EMP-1105", SNEHA = "EMP-1029", KABIR = "EMP-1008", PRIYA = "EMP-1003", ROHAN = "EMP-1042", AARAV = "EMP-1001";
const TRIP = { purpose: "Client workshop", from: "Pune", to: "Mumbai", start: "2026-12-15", end: "2026-12-17", mode: "train", lines: { travel: 2000, stay: 6000, allowance: 2000, other: 0 }, advance: 3000 };
// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(DAY, 8);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const A = await imp("data/attendance-store.js");
  A.monthFor("EMP-1001", 2026, 12);
  const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record ?? r; };
  const day = (date, h = 10) => { NOW = at(date, h); return date; };
  const info = {};
  const S = await imp("data/store.js");
  const EH = await imp("data/employment-history.js");
  const LT = await imp("data/letters.js");
  const RM = await imp("data/reminders.js");
  const ER = await imp("data/employee-record.js");
  const TR = await imp("data/travel.js");
  const AD = await imp("data/advances.js");
  const PM = await imp("config/permissions.js");
  const RO = await imp("config/roles.js");
  info.perms = { all: PM.ALL_PERMISSIONS.length, modules: Object.keys(PM.PERMISSIONS).length, roles: Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length])) };
  if (scene === "jobs" || scene === "all") {
    info.applied = must(EH.recordJobChange(PRIYA, ROHAN, { field: "designation", to: "Team Lead", effective: "2026-12-01", reason: "Promotion after the review" }, day(DAY, 9)), "applied").id;
    info.pending = must(EH.recordJobChange(PRIYA, ROHAN, { field: "department", to: "SAL", effective: "2026-12-15", reason: "Moves to the sales team" }, DAY), "pending").id;
  }
  if (scene === "due") info.due = must(EH.recordJobChange(PRIYA, ROHAN, { field: "office", to: "Remote", effective: "2026-12-12", reason: "Works from home from the 12th" }, day(DAY, 9)), "due").id;
  if (scene === "trips" || scene === "all") {
    info.trip = must(TR.requestTrip(ARJUN, TRIP, day(DAY, 9)), "trip").id;
    must(TR.decideTrip(info.trip, SNEHA, "approve", "", DAY), "manager");
    info.advance = must(AD.requestAdvance(ARJUN, { amount: 3000, reason: "Site survey in Nashik" }, DAY), "advance").id;
    must(AD.decideAdvance(info.advance, SNEHA, "reject", "Not needed this month"), "reject");
  }
  if (scene === "profreq" || scene === "all") info.req = must(ER.requestChange(ARJUN, { bankAccount: "123456789012", ifsc: "HDFC0001234" }), "request").id;
  if (scene === "letters" || scene === "all") {
    LT.ensureDefaultTemplates(PRIYA);
    info.letter = must(LT.issueLetter(PRIYA, ARJUN, "LT-1", "", DAY), "issue").id;
    info.voided = must(LT.issueLetter(PRIYA, ARJUN, "LT-2", "", DAY), "issue 2").id;
    must(LT.voidLetter(PRIYA, info.voided, "Wrong joining date"), "void");
  }
  if (scene === "remind" || scene === "all") {
    must(S.updateUser(PRIYA, ROHAN, { dob: "1995-12-13" }), "dob");
    must(RM.setReminderRules(PRIYA, { birthday: { on: true }, workAnniversary: { on: true } }), "rules");
  }
  day(DAY);
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), info }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "AHCDRSXZ";
const PORT = process.env.PORT ?? "9989";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [SELF, "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], rohan: ["Rohan Gupta", ROHAN] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const toast = async (t) => { await sleep(t, 250); return (await t.evaluate(() => [...document.querySelectorAll(".toast .toast__text")].map((e) => e.textContent.trim()))).at(-1) ?? null; };
const txt = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const at = (day, h = 10, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const audit = async (t) => ((await store(t, "audit-trail"))?.events ?? []).map((e) => e.kind);
const confirmYes = async (t) => { await sleep(t, 300); const b = t.locator("[data-confirm-ok]").last(); if (await b.count()) await b.click(); await sleep(t, 500); };
const links = (t) => t.evaluate(() => [...document.querySelectorAll("nav a[href]")].map((a) => new URL(a.href).pathname));
const INBOX = "requests/approvals-inbox.html", CLAIM = "requests/claim-expense.html", LETTERS = "users/letters.html", PROFILE = (id) => `users/user-profile.html?id=${id}`, MINE = "account/my-profile.html";
const DASH = { hr: "dashboard/hr.html", admin: "dashboard/admin.html", emp: "dashboard/employee.html", mgr: "dashboard/employee.html", fin: "dashboard/finance.html" };

async function make(who, { scene = "base", width = 1280, height = 900, theme = "light", clock = at(DAY) } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(clock);
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("ch1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ch1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));   // POLISH-1: the rail is the default now; these checks read the expanded list
  }, [theme, fx.store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, scene, theme, width, info: fx.info };
  await go(n, "auth/login.html");
  if (who) await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
  n.who = who;
}
async function go(n, page, who) {
  if (who) await as(n, who);
  await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450);
}
const rowWith = (t, title) => t.locator("tr", { has: t.locator(".table__user-name", { hasText: title }) }).first();
const tab = async (t, label) => { await t.locator('#main [role="tab"]', { hasText: label }).first().click(); await sleep(t, 300); };
const jobs = async (t) => ((await store(t, "employment-history"))?.list ?? []);
const timeline = (t) => t.evaluate(() => [...document.querySelectorAll("#job-timeline > li")].map((li) => ({ id: li.dataset.job, status: li.dataset.status, text: li.innerText.replace(/\s+/g, " ").trim() })));

// ---------- A. Part A ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. Part A: decided trips and advances; no breadcrumb on Claim expense ---");
  const n = await make("mgr", { scene: "trips" });
  await go(n, INBOX);
  await tab(n.t, "Approved");
  const ap = await rowWith(n.t, "Trip: Arjun").innerText().catch(() => "");
  check("A1", "Sneha's Approved tab lists the trip she approved at the manager stage", /Trip/.test(ap) && /you approved it at the manager stage/.test(ap) && /Pune to Mumbai/.test(ap), ap.replace(/\s+/g, " "));
  await tab(n.t, "Denied");   // RT2: the one status word (was Rejected)
  const rj = await rowWith(n.t, "Advance: Arjun").innerText().catch(() => "");
  check("A2", "her Rejected tab lists the advance she rejected, with her reason", /Advance/.test(rj) && /you rejected it: Not needed this month/.test(rj), rj.replace(/\s+/g, " "));
  const titles = (t) => t.evaluate(() => [...document.querySelectorAll("#inbox-table .table__user-name")].map((e) => e.textContent.trim()));
  await tab(n.t, "Approved"); const apT = await titles(n.t);
  await tab(n.t, "Denied" /* RT2 */); const rjT = await titles(n.t);
  check("A3", "the rejected advance isn't in Approved, nor the trip in Rejected", !apT.some((x) => /^Advance: Arjun/.test(x)) && !rjT.some((x) => /^Trip: Arjun/.test(x)), j({ apT, rjT }));
  const recent = (await txt(n.t, "#recent-list")) ?? (await n.t.evaluate(() => [...document.querySelectorAll("section")].find((s) => /Recently decided/.test(s.innerText))?.innerText.replace(/\s+/g, " ") ?? ""));
  check("A4", "Recently decided names both", /Trip: Arjun Kapoor/.test(recent) && /Advance: Arjun Kapoor/.test(recent), recent.slice(0, 400));
  await go(n, CLAIM, "emp");
  const crumb = await n.t.evaluate(() => Boolean(document.querySelector("main .breadcrumb, main nav[aria-label=Breadcrumb]")));
  check("A5", "Claim expense: a sidebar page, no breadcrumb (its heading and tabs stay)", !crumb && (await txt(n.t, "h1")) === "Claim expense" && Boolean(await txt(n.t, "#claim-tabs")));
  await n.ctx.close();
}

// ---------- H. job history ----------
if (ONLY.includes("H")) {
  console.log("\n--- H. Job history ---");
  const n = await make("hr", { scene: "jobs" });
  await go(n, PROFILE(ROHAN));
  let tl = await timeline(n.t);
  check("H1", "HR sees Rohan's Job history: the waiting change first (Takes effect on 15 Dec 2026), then the applied one", tl.length === 2 && tl[0].status === "pending" && /Takes effect on 15 Dec 2026/.test(tl[0].text) && /Department: Engineering → Sales/.test(tl[0].text) && tl[1].status === "applied" && /Designation: Senior Software Engineer → Team Lead/.test(tl[1].text) && /By Priya Nair/.test(tl[1].text) && /Promotion after the review/.test(tl[1].text), j(tl));
  await n.t.click("#job-record"); await sleep(n.t, 300);
  check("H2", "Record a change: one dialog, what changes, now, the new value, the date, the reason", Boolean(await txt(n.t, "#job-modal")) && /Now: Team Lead/.test((await txt(n.t, "#job-now")) ?? "") && (await n.t.inputValue("#job-effective")) === DAY);
  await n.t.selectOption("#job-field", "office"); await sleep(n.t, 150);
  await n.t.selectOption("#job-to", "Remote"); await n.t.fill("#job-reason", "ok"); await n.t.click("#job-save"); await sleep(n.t, 300);
  check("H3", "a reason too short is refused at its field", /reason/i.test((await txt(n.t, "#job-reason-error")) ?? "") && (await jobs(n.t)).length === 2);
  await n.t.fill("#job-reason", "Works from home now"); await n.t.click("#job-save"); await sleep(n.t, 400);
  const users = (await store(n.t, "users")).records;
  check("H4", "dated today it applies now, through the user edit (Work location Remote); audited", users.find((u) => u.id === ROHAN).location === "Remote" && (await jobs(n.t)).at(-1).status === "applied" && /Work location is now Remote/i.test((await toast(n.t)) ?? "") && (await audit(n.t)).includes("job-change-applied"));
  await n.t.click("#job-record"); await sleep(n.t, 300);
  await n.t.selectOption("#job-field", "employmentType"); await sleep(n.t, 150);
  await n.t.selectOption("#job-to", "Contract"); await n.t.fill("#job-effective", "2026-12-20"); await n.t.fill("#job-reason", "Contract from the 20th");
  check("H5", "a later date says Save for later", (await txt(n.t, "#job-save")) === "Save for later");
  await n.t.click("#job-save"); await sleep(n.t, 400);
  tl = await timeline(n.t);
  check("H6", "dated later it waits: the timeline shows Takes effect on 20 Dec 2026; the record is untouched", tl[0].status === "pending" && /Takes effect on 20 Dec 2026/.test(tl[0].text) && (await store(n.t, "users")).records.find((u) => u.id === ROHAN).employmentType !== "Contract", j(tl[0]));
  const cx = tl[0].id;
  await n.t.click(`[data-job-cancel="${cx}"]`); await confirmYes(n.t);
  check("H7", "HR cancels it before its day: Cancelled, audited", (await jobs(n.t)).find((c) => c.id === cx).status === "cancelled" && (await timeline(n.t)).find((x) => x.id === cx).status === "cancelled" && (await audit(n.t)).includes("job-change-cancelled"));
  await go(n, MINE, "rohan");
  tl = await timeline(n.t);
  check("H8", "Rohan sees his own Job history on My profile, read only", tl.length === 4 && !(await n.t.locator("#job-record").count()) && !(await n.t.locator("[data-job-cancel]").count()), j(tl.map((x) => x.status)));
  await go(n, PROFILE(ROHAN), "mgr");
  check("H9", "Sneha (his manager) sees it on his profile, read only", (await timeline(n.t)).length === 4 && !(await n.t.locator("#job-record").count()));
  await go(n, PROFILE(ROHAN), "fin");
  check("H10", "Finance opens his profile but gets no Job history", Boolean(await txt(n.t, "h1")) && !(await n.t.locator("#job-history").count()));
  await go(n, MINE, "emp");
  check("H11", "Arjun's My profile has an empty Job history, no Record a change", /No job changes recorded yet/.test((await txt(n.t, "#job-history")) ?? "") && !(await n.t.locator("#job-record").count()));
  await n.ctx.close();
  // a change whose day has come is applied when the app loads that day
  const m = await make("hr", { scene: "due", clock: at("2026-12-11") });
  await go(m, PROFILE(ROHAN));
  check("H12", "the day before its day: still waiting after a load", (await jobs(m.t))[0].status === "pending" && (await store(m.t, "users")).records.find((u) => u.id === ROHAN).location !== "Remote");
  await m.ctx.close();
  const d = await make("hr", { scene: "due", clock: at("2026-12-12", 9) });
  await go(d, PROFILE(ROHAN));
  const c = (await jobs(d.t))[0];
  check("H13", "on its day the app's load applies it once: Applied, Work location Remote, audited", c.status === "applied" && (await store(d.t, "users")).records.find((u) => u.id === ROHAN).location === "Remote" && (await timeline(d.t))[0].status === "applied" && (await audit(d.t)).filter((k) => k === "job-change-applied").length === 1, j(c));
  await go(d, PROFILE(ROHAN));
  check("H14", "loading again changes nothing", (await audit(d.t)).filter((k) => k === "job-change-applied").length === 1 && (await jobs(d.t))[0].history.length === c.history.length);
  await d.ctx.close();
}

// ---------- C. change requests ----------
if (ONLY.includes("C")) {
  console.log("\n--- C. Change requests ---");
  const n = await make("emp", { scene: "profreq" });
  await go(n, MINE);
  const req = (await txt(n.t, "#profile-requests")) ?? "";
  check("C1", "Arjun's request shows old -> new (masked)", /Bank account: •••• •••• 4821 → •••• •••• 9012/.test(req) && /Pending/.test(req), req);   // RT2: the shared Pending
  await go(n, PROFILE(ARJUN), "hr");
  await n.t.locator("#profile-requests button", { hasText: "Review" }).first().click(); await sleep(n.t, 500);
  const card = (await n.t.evaluate(() => document.querySelector("[role=dialog]")?.innerText.replace(/\s+/g, " ") ?? "")) ?? "";
  check("C2", "HR's card shows the new value and what is on file now", /Bank account, now on file/.test(card) && /4821/.test(card), card.slice(0, 500));
  await n.ctx.close();
}

// ---------- D. letters ----------
if (ONLY.includes("D")) {
  console.log("\n--- D. Letters ---");
  const n = await make("hr");
  await go(n, LETTERS);
  const tpl = await store(n.t, "letter-templates");
  check("D1", "HR's first visit writes the five defaults; the page lists them", tpl?.list?.length === 5 && (await n.t.locator("#templates-table tbody tr").count()) === 5, j(tpl?.list?.map((x) => x.name)));
  check("D2", "a sidebar page: no back link or breadcrumb", !(await n.t.evaluate(() => Boolean(document.querySelector("main .breadcrumb, main [data-back], main a.page-back, main .ds-page-header__back")))) && (await txt(n.t, "h1")) === "Letters");
  await n.t.click("#tpl-new"); await sleep(n.t, 300);
  await n.t.fill("#tpl-name", "Bonus letter"); await n.t.fill("#tpl-body", "Dear {{name}}, your bonus is {{salary}} this year. {{company}}"); await sleep(n.t, 200);
  check("D3", "a pay placeholder is flagged as typed", /Pay can't go in a letter yet: \{\{salary\}\}/.test((await txt(n.t, "#tpl-body-error")) ?? ""), await txt(n.t, "#tpl-body-error"));
  await n.t.click("#letters-save"); await sleep(n.t, 300);
  check("D4", "and Save refuses it: nothing stored", (await store(n.t, "letter-templates")).list.length === 5);
  await n.t.fill("#tpl-body", "Dear {{name}}, welcome to {{teem}} at {{company}}."); await sleep(n.t, 200);
  check("D5", "an unknown placeholder is named", /Unknown placeholder: \{\{teem\}\}/.test((await txt(n.t, "#tpl-body-error")) ?? ""));
  await n.t.fill("#tpl-body", ""); await n.t.click('[data-placeholder="name"]'); await sleep(n.t, 150); await n.t.keyboard.type(", welcome to the team at "); await n.t.click('[data-placeholder="company"]'); await sleep(n.t, 150);
  await n.t.click("#letters-save"); await sleep(n.t, 400);
  const saved = (await store(n.t, "letter-templates")).list.at(-1);
  check("D6", "the placeholder chips insert at the cursor; a good template saves (LT-6, audited)", saved.id === "LT-6" && saved.body === "{{name}}, welcome to the team at {{company}}" && (await audit(n.t)).includes("letter-template-set"), j(saved));
  await n.t.click("#letter-issue"); await sleep(n.t, 300);
  await n.t.selectOption("#issue-person", ARJUN); await n.t.selectOption("#issue-template", "LT-4"); await sleep(n.t, 250);
  check("D7", "an experience letter for someone still here lists Last working day as missing", /Last working day/.test((await txt(n.t, "#issue-missing")) ?? ""));
  await n.t.click("#letters-save"); await sleep(n.t, 300);
  check("D8", "and Issue refuses it: nothing stored", (await store(n.t, "letters-issued")) === null && /Fill these in first/.test((await txt(n.t, "#issue-error")) ?? ""));
  await n.t.selectOption("#issue-template", "LT-1"); await sleep(n.t, 250);
  const prev = (await txt(n.t, "#issue-preview")) ?? "";
  check("D9", "the offer letter's preview is filled in from Arjun's record", /Dear Arjun Kapoor/.test(prev) && /Software Engineer/.test(prev) && /Sneha Rao/.test(prev) && /12 January 2023/.test(prev) && !/\{\{/.test(prev), prev.slice(0, 300));
  await n.t.click("#letters-save"); await sleep(n.t, 500);
  const issued = (await store(n.t, "letters-issued"))?.list ?? [];
  const view = (await txt(n.t, "#letter-view")) ?? "";
  check("D10", "Issue: LTR-2026-0001 kept with its text; the letter opens with the company and the number at the top", issued.length === 1 && issued[0].number === "LTR-2026-0001" && /LTR-2026-0001/.test(view) && /Dear Arjun Kapoor/.test(view) && (await audit(n.t)).includes("letter-issued"), view.slice(0, 200));
  await n.t.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed += 1; }; });
  await n.t.click("#letter-print-btn"); await sleep(n.t, 300);
  const printed = await n.t.evaluate(() => ({ calls: window.__printed, cls: document.body.classList.contains("ch-printing"), text: document.querySelector("#letter-print")?.innerText ?? "" }));
  check("D11", "Print or save as PDF: the browser's print with the letter alone", printed.calls === 1 && printed.cls && /LTR-2026-0001/.test(printed.text), j(printed).slice(0, 200));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  await go(n, LETTERS);
  await n.t.click(`[data-void="${issued[0].id}"]`); await sleep(n.t, 300);
  await n.t.fill("#void-reason", "no"); await n.t.click("#letters-save"); await sleep(n.t, 300);
  check("D12", "voiding needs a reason", !(await store(n.t, "letters-issued")).list[0].voidedAt && Boolean(await txt(n.t, "#void-reason-error")));
  await n.t.fill("#void-reason", "Wrong office"); await n.t.click("#letters-save"); await sleep(n.t, 400);
  const v = (await store(n.t, "letters-issued")).list[0];
  check("D13", "voided: kept, marked Voided with the reason, audited", v.voidReason === "Wrong office" && /Voided/.test((await txt(n.t, "#letters-table")) ?? "") && (await audit(n.t)).includes("letter-voided"));
  await n.ctx.close();
  const e = await make("emp", { scene: "letters" });
  await go(e, MINE);
  const mine = (await txt(e.t, "#my-letters")) ?? "";
  check("D14", "Arjun's My profile lists his letters (the voided one marked), read only", /Offer letter/.test(mine) && /LTR-2026-0001/.test(mine) && /Voided/.test(mine) && !(await e.t.locator("#my-letters [data-void]").count()), mine);
  await e.t.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed += 1; }; });
  await e.t.click(`[data-letter-print="${e.info.letter}"]`); await sleep(e.t, 300);
  check("D15", "and prints one", await e.t.evaluate(() => window.__printed === 1 && /Dear Arjun Kapoor/.test(document.querySelector("#letter-print")?.innerText ?? "")));
  await go(e, LETTERS);
  check("D16", "an employee can't open the Letters page", !/letters\.html/.test(e.t.url()) || /403/.test(e.t.url()), e.t.url());
  await go(e, PROFILE(ARJUN), "mgr");
  check("D17", "a manager doesn't see the person's letters", !(await e.t.locator("#my-letters").count()) && !(await e.t.locator("[data-letter]").count()));
  await go(e, LETTERS, "mgr");
  check("D18", "nor the Letters page", !/letters\.html/.test(e.t.url()), e.t.url());
  await e.ctx.close();
}

// ---------- R. reminders ----------
if (ONLY.includes("R")) {
  console.log("\n--- R. Reminders ---");
  const n = await make("hr", { scene: "remind" });
  await go(n, DASH.hr);
  const card = (await txt(n.t, "#reminders-card")) ?? "";
  check("R1", "HR's dashboard: Rohan's birthday in 3 days", /Rohan Gupta's birthday is in 3 days/.test(card), card);
  const bell = await n.t.evaluate(() => document.querySelector(".topbar__icon-btn--dot")?.getAttribute("aria-label") ?? "");
  check("R2", "the bell counts it", /, 1 reminder/.test(bell), bell);
  await n.t.click(".topbar__icon-btn--dot"); await sleep(n.t, 400);
  check("R3", "the bell's Reminders section lists it", /Rohan Gupta's birthday is in 3 days/.test((await txt(n.t, "#bell-reminders")) ?? ""));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  await n.t.click('[data-dismiss="birthday:EMP-1042:2026-12-13"]'); await sleep(n.t, 400);
  check("R4", "Dismiss: gone from the card and the bell", !/Rohan/.test((await txt(n.t, "#reminders-card")) ?? "") && !/reminder/.test(await n.t.evaluate(() => document.querySelector(".topbar__icon-btn--dot")?.getAttribute("aria-label") ?? "")) && Boolean((await store(n.t, "reminder-dismissed"))?.map?.[PRIYA]));
  await go(n, DASH.admin, "admin");
  check("R5", "the Admin still sees it", /Rohan Gupta's birthday/.test((await txt(n.t, "#reminders-card")) ?? ""));
  await go(n, DASH.mgr, "mgr");
  check("R6", "Sneha (a manager): no card (her team has no probation or contract reminders), nothing in her bell", !(await n.t.locator("#reminders-card").count()) && !/reminder/.test(await n.t.evaluate(() => document.querySelector(".topbar__icon-btn--dot")?.getAttribute("aria-label") ?? "")));
  await go(n, LETTERS, "hr");
  const rules = await n.t.evaluate(() => [...document.querySelectorAll("#reminder-rules li[data-rule]")].map((li) => [li.dataset.rule, li.hasAttribute("data-skipped"), li.querySelector("input[role=switch]").checked]));
  check("R7", "the rules card: every rule on and none skipped (OX1 added the dates)", j(rules) === j([["probationEnding", false, true], ["contractEnding", false, true], ["confirmationDue", false, true], /* OX1 (behaviour; were skipped: no such field) */ ["birthday", false, true], ["workAnniversary", false, true]]) && !/Skipped/.test((await txt(n.t, "#rule-probationEnding-note")) ?? ""), j(rules));
  await n.t.click("#rule-birthday"); await n.t.click("#rules-save"); await sleep(n.t, 400);
  check("R8", "turning birthday off saves (audited)", (await store(n.t, "reminder-rules")).rules.birthday.on === false && (await audit(n.t)).includes("reminder-rules-changed"));
  await go(n, DASH.admin, "admin");
  const left = await n.t.evaluate(() => [...document.querySelectorAll("#reminders-card [data-reminder]")].map((e) => e.dataset.reminder));
  check("R9", "a rule that is off shows nothing (the Admin's card has no birthday left)", !left.some((k) => k.startsWith("birthday:")) && Boolean(await txt(n.t, "#reminders-card")), j(left));
  await n.ctx.close();
}

// ---------- S. who sees what ----------
if (ONLY.includes("S")) {
  console.log("\n--- S. Who sees what ---");
  const want = { admin: true, hr: true, fin: false, emp: false, mgr: false };
  const got = {};
  for (const who of Object.keys(want)) {
    const n = await make(who);
    await go(n, "help/help.html");
    got[who] = (await links(n.t)).includes(`/pages/${LETTERS}`);
    await n.ctx.close();
  }
  check("S1", "Letters is in the sidebar for HR and the Admin only", j(got) === j(want), j(got));
  const n = await make("hr");
  await go(n, "help/help.html");
  const order = await n.t.evaluate(() => [...document.querySelectorAll('#sidebar__nav [data-group="People"] a[href]')].map((x) => new URL(x.href).pathname.replace("/pages/", "")));
  check("S2", "in the People group, after Users, Departments, Designations and Roles (those HR may open), before the imports", order.includes(LETTERS) && order.indexOf(LETTERS) > order.indexOf("users/users-list.html") && !order.slice(order.indexOf(LETTERS) + 1).some((h) => /departments|designations|roles-list/.test(h)), j(order));
  const p = n.info.perms;
  check("S3", `173 permissions in 67 modules (Admin ${p.roles.admin}, HR ${p.roles.hr}, Finance ${p.roles.fin}, Employee ${p.roles.emp}, IT ${p.roles.it})`, p.all === 173 && p.modules === 67 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour; was 170 / 65: integrations:manage) */ /* PY1 (behaviour; was 169: payroll:settings) */ /* RC1 (behaviour; was 168: recruitment:manage) */ /* EN1 (behaviour; was 167 / 64: engagement:manage) */ /* PM1 (behaviour; was 166 / 63: performance:manage) */ /* HD1 (behaviour; was 163 / 61: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160 / 58: onboarding:manage, exit:manage, documents:manage) */ && j(p.roles) === j({ admin: 168, hr: 102, /* FT1 */ /* PY1 */ /* RC1 */ fin: 76, emp: 43, it: 58 } /* PL1 (behaviour: policies:read, policies:manage) */), j(p));
  await n.ctx.close();
}

// ---------- X. the review set ----------
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    const n = await make("hr", { scene: "all", width, theme });
    await go(n, LETTERS); await SHOT(n.t, `x-letters-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.click("#letter-issue"); await sleep(n.t, 300); await n.t.selectOption("#issue-person", ROHAN); await n.t.selectOption("#issue-template", "LT-4"); await sleep(n.t, 250);
    await SHOT(n.t, `x-issue-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.keyboard.press("Escape"); await sleep(n.t, 300); await confirmYes(n.t);
    await go(n, LETTERS); await n.t.click('[data-edit="LT-1"]'); await sleep(n.t, 300); await n.t.fill("#tpl-body", "Dear {{name}}, {{salary}} and {{teem}}."); await sleep(n.t, 200);
    await SHOT(n.t, `x-template-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, PROFILE(ROHAN)); await n.t.locator("#job-history").scrollIntoViewIfNeeded(); await SHOT(n.t, `x-jobhistory-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.click("#job-record"); await sleep(n.t, 300); await SHOT(n.t, `x-jobdialog-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
    await go(n, DASH.hr); await SHOT(n.t, `x-hrdash-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, MINE, "emp"); await SHOT(n.t, `x-myprofile-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.click(`[data-letter-view="${n.info.letter}"]`); await sleep(n.t, 300); await SHOT(n.t, `x-letterview-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, INBOX, "mgr"); await tab(n.t, "Approved"); await SHOT(n.t, `x-inbox-approved-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, CLAIM, "emp"); await SHOT(n.t, `x-claim-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 40 && shots.every(Boolean), j(shots));
}

// ---------- the end ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nch1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);