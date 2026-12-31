// PM2's harness (bundled Chromium, headless): the Performance page after the self-review (manager reviews, calibration, results, 360 feedback, improvement
// plans, recommendations), the bell, the inbox, the card, the search, My to-do and the profile, read by meaning (words, attributes, what the stores hold after a
// press), never by pixels. usage: node pm2.mjs <app dist> <repo root> <shots dir>   [ONLY=MSCRTPNBKXZ]
// The data is made by the repo's own data layer in a child process (node pm2.mjs --fixture <repo root> <file>) and put in the browser's storage before the app
// loads. One cycle for everyone, read on five days (IST): self 20 Nov 2026, review 11 Dec, calib 22 Dec, locked 5 Jan 2027, out 12 Jan 2027.
//   M  the manager review: the list, the form beside the self-review, a draft nobody else finds, submitting, HR's counts, setting a reviewer
//   S  the self-review form says who reads it
//   C  calibration: the steps, the distribution and its table, the filters, a change with a reason, the history, the audited self-review, the lock, unlock, release
//   R  results: what the person reads and never reads, acknowledge, disagree once, HR's answer, past reviews, the manager's view
//   T  360: the list, the manager's approval, an answer, "not enough responses yet", the results and the side by side table
//   P  improvement plans: the proposal, HR's approval, the person's section, checkpoints, the end; nobody else
//   N  the recommendation: the manager's, HR's decision, never the person
//   B  the bell (counts only), the inbox, the card, the search, My to-do, the profile
//   K  keyboard and phone
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-11";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(VIEW, 15);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), CY = await imp("data/perf-cycles.js"), GO = await imp("data/perf-goals.js"), OO = await imp("data/one-on-ones.js"), SR = await imp("data/self-reviews.js"), ST = await imp("data/perf-stages.js"), MR = await imp("data/manager-reviews.js"), CA = await imp("data/calibration.js"), RR = await imp("data/review-results.js"), P3 = await imp("data/peer-360.js"), IP = await imp("data/improvement-plans.js"), RC = await imp("data/pay-recommendations.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.id; };
  const stages = {}, info = {};
  const snap = (name, day) => { NOW = at(day, 15); stages[name] = { day, store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))) }; };
  NOW = at("2026-01-05");
  must(S.updateUser(AARAV, SNEHA, { reportingManagerId: KABIR }), "sneha");
  const addUser = (name, department, designation, boss) => { const before = new Set(S.getAllUsers().map((u) => u.id)), r = S.addUser(AARAV, { name, email: `${name.split(" ")[0].toLowerCase()}@northwind.com`, department, designation, role: "emp", dateOfJoining: "5 Jan 2026", reportingManagerId: boss }); must(r, name); return S.getAllUsers().find((u) => !before.has(u.id)).id; };
  const ISHA = addUser("Isha Verma", "ENG", "Software Engineer", SNEHA), DEV = addUser("Dev Mehra", "ENG", "Test Engineer", SNEHA), NIKHIL = addUser("Nikhil Das", "SAL", "Sales Associate", ANANYA), FARAH = addUser("Farah Khan", "OPS", "Store Keeper", VIKRAM);
  Object.assign(info, { ISHA, DEV, NIKHIL, FARAH });
  const ph = (a, b, c, d, e, f, g, h) => ({ goals: { from: a, to: b }, self: { from: c, to: d }, manager: { from: e, to: f }, results: { from: g, to: h } });
  const comps = CY.DEFAULT_COMPETENCIES.slice(0, 4);
  const cycle = (f, w) => { const id = must(CY.saveCycle(PRIYA, { scale: CY.DEFAULT_SCALE, competencies: comps, ...f }), w); must(CY.openCycle(PRIYA, id), `${w} open`); return id; };
  const ratings = (list, words = {}) => Object.fromEntries(CY.getCycle(info.C).competencies.map((c, i) => [c.id, { rating: list[i % list.length], comment: words[i] ?? "" }]));
  const mr = (list, overall, o = {}) => ({ competencies: ratings(list), goals: {}, overall, strengths: "Dependable, and calm when things go wrong", development: "Share progress earlier in the week", readyFor: "none", ...o });
  // the half year before: released and closed, so there is a past review
  info.C = info.OLD = cycle({ name: "January to June 2026", audience: "ENG", start: "2026-01-01", end: "2026-06-30", phases: ph("2026-01-05", "2026-01-20", "2026-05-18", "2026-05-27", "2026-05-28", "2026-06-05", "2026-06-15", "2026-06-25") }, "old");
  NOW = at("2026-06-01"); must(MR.submitManagerReview(SNEHA, ROHAN, info.OLD, mr([3, 4], 3, { strengths: "Learns a new codebase quickly" })), "old rohan");
  NOW = at("2026-06-08"); must(ST.setCalibrationDates(PRIYA, info.OLD, { from: "2026-06-08", to: "2026-06-12" }), "old dates"); must(CA.lockCalibration(PRIYA, info.OLD), "old lock");
  NOW = at("2026-06-15"); must(ST.releaseNow(PRIYA, info.OLD), "old release"); must(RR.acknowledgeResult(ROHAN, info.OLD), "old ack");
  NOW = at("2026-06-30"); must(CY.closeCycle(PRIYA, info.OLD), "old close");
  // this half year, everyone, in halves
  NOW = at("2026-07-02");
  const C = info.C = cycle({ name: "July to December 2026", audience: "everyone", step: 0.5, start: "2026-07-01", end: "2027-01-31", phases: ph("2026-07-01", "2026-07-20", "2026-11-16", "2026-11-27", "2026-12-01", "2026-12-18", "2027-01-11", "2027-01-22") }, "now");
  const goal = (who, boss, title, weight, w) => { const id = must(GO.createGoal(who, { type: "individual", description: "", alignedTo: null, title, weight, measure: { kind: "number", target: 40, unit: "tickets" }, startOn: "2026-07-02", dueOn: "2026-12-31" }), w); must(GO.sendGoal(who, id), w); must(GO.decideGoal(boss, id, "approve"), w); return id; };
  const G1 = info.G1 = goal(ROHAN, SNEHA, "Close forty support tickets", 60, "g1"), G2 = info.G2 = goal(ROHAN, SNEHA, "Cover the payment code with tests", 40, "g2");
  snap("self", "2026-11-20");
  NOW = at("2026-11-20");
  const self = (who, list, overall, o = {}) => must(SR.submitSelfReview(who, { competencies: ratings(list, ["I help wherever I can"]), goals: Object.fromEntries(SR.mySelfReview(who).goals.map((g) => [g.id, { rating: 4, comment: "Most of it is done" }])), overall, grow: "Planning larger pieces of work", ...o }), `self ${who}`);
  self(ROHAN, [4, 4, 5, 3], "A half year of steady delivery"); self(ARJUN, [4, 3], "I kept the releases moving"); self(ISHA, [3], "A good first half year"); self(MEERA, [4], "Books closed on time every month");
  const o1 = must(OO.planOneOnOne(SNEHA, { withId: ROHAN, on: "2026-11-20" }), "o1"); must(OO.addAction(SNEHA, o1, { title: "Book the testing course", ownerId: ROHAN, due: "2026-12-04" }), "action"); must(OO.addAction(SNEHA, o1, { title: "Write the test plan", ownerId: ROHAN, due: "2026-12-30" }), "action2");
  // the 360 runs from 1 to 20 December
  NOW = at("2026-12-01"); must(P3.openWindow(PRIYA, C, { from: "2026-12-01", to: "2026-12-20" }), "360");
  must(P3.sendList(ROHAN, [ARJUN, ANANYA, MEERA, DEV, SNEHA]), "list r"); must(P3.approveList(SNEHA, ROHAN, C), "ok r");
  must(P3.sendList(ARJUN, [ROHAN, ISHA, DEV]), "list a"); must(P3.approveList(SNEHA, ARJUN, C), "ok a");
  must(P3.sendList(ISHA, [ROHAN, ARJUN, DEV, NIKHIL]), "list i");
  const say = (who, about, list, words, w) => must(P3.answer360(who, P3.asksFor(who).find((a) => a.userId === about).listId, { competencies: ratings(list, words) }), w);
  say(ARJUN, ROHAN, [4, 5, 4, 3], ["Answers every question with patience"], "a1"); say(ANANYA, ROHAN, [5, 4, 4, 4], ["Customers ask for this person by name"], "a2"); say(ROHAN, ARJUN, [3], ["Could tell us sooner when a date slips"], "a3");
  // reviews so far
  NOW = at("2026-12-09");
  must(MR.submitManagerReview(KABIR, MEERA, C, mr([4], 4)), "meera"); must(MR.submitManagerReview(ANANYA, NIKHIL, C, mr([3], 3)), "nikhil");
  must(MR.saveManagerReview(SNEHA, ARJUN, C, { strengths: "Half a thought about deadlines" }), "draft arjun");
  // two plans: one proposed for Arjun, one HR started and closed
  const PLAN = info.PLAN = must(IP.proposePlan(SNEHA, ARJUN, { reason: "Three releases slipped this half year without a warning", support: "A weekly half hour with Sneha, and the planning course", days: 30, startOn: "2026-12-14", goals: [{ title: "Warn two days before a date slips", measure: "No surprise in four releases", due: "2027-01-12" }], checkpoints: ["2026-12-21", "2027-01-04"] }), "plan");
  const P2 = info.P2 = must(IP.proposePlan(PRIYA, FARAH, { reason: "Stock counts were off four weeks in a row", support: "A second person at every count", days: 30, startOn: "2026-12-09", goals: [{ title: "Counts match", measure: "Two weeks without a difference", due: "2027-01-07" }], checkpoints: ["2026-12-16"] }), "plan2");
  must(IP.closePlan(PRIYA, P2, { result: "successful", reason: "The counts match since Monday" }), "plan2 close");
  snap("review", "2026-12-11");
  NOW = at("2026-12-14"); say(MEERA, ROHAN, [4, 4, 5, 4], ["Explains a hard problem in plain words"], "a4"); must(P3.approveList(SNEHA, ISHA, C), "ok i"); must(IP.decidePlan(PRIYA, PLAN, "approve"), "plan ok");
  must(MR.submitManagerReview(SNEHA, ROHAN, C, mr([4, 4, 3, 4], 3.5, { competencies: ratings([4, 4, 3, 4], ["Explains hard code simply"]), goals: { [G1]: { rating: 4, comment: "Thirty eight of forty" }, [G2]: { rating: 3, comment: "" } }, strengths: "Calm under pressure, and generous with time", development: "Start the risky part first", readyFor: "promotion" })), "rohan");
  must(MR.submitManagerReview(SNEHA, ARJUN, C, mr([2, 3], 2, { readyFor: "pip" })), "arjun"); must(MR.submitManagerReview(SNEHA, ISHA, C, mr([3], 3)), "isha"); must(MR.submitManagerReview(SNEHA, DEV, C, mr([5, 4], 4.5)), "dev");
  must(MR.submitManagerReview(KABIR, SNEHA, C, mr([4, 5], 4)), "sneha"); must(MR.submitManagerReview(VIKRAM, FARAH, C, mr([3], 3)), "farah");
  NOW = at("2026-12-21"); must(ST.setCalibrationDates(PRIYA, C, { from: "2026-12-21", to: "2026-12-31" }), "dates"); must(ST.setReleaseDay(PRIYA, C, "2027-01-11"), "day");
  must(CA.adjustRating(PRIYA, C, DEV, 4, "In line with the other test engineers"), "adjust");
  snap("calib", "2026-12-22");
  NOW = at("2026-12-29"); must(CA.adjustRating(PRIYA, C, ROHAN, 4, "Carried the March outage alone, as two other teams wrote"), "adjust rohan"); must(CA.lockCalibration(PRIYA, C), "lock");
  NOW = at("2027-01-04"); must(RC.saveRecommendation(SNEHA, DEV, C, { kind: "increment", percentFrom: 8, percentTo: 12, note: "Below the usual pay for this work" }), "rec");
  must(IP.recordCheckpoint(SNEHA, PLAN, IP.getPlan(SNEHA, PLAN).checkpoints[0].id, { note: "Two releases, both on the day", result: "on-track" }), "check");
  snap("locked", "2027-01-05");
  NOW = at("2027-01-11"); must(RR.disagree(ARJUN, C, "The dates were moved by the client, not by me"), "appeal"); info.AP = RR.myResult(ARJUN, C).appeal.id;
  snap("out", "2027-01-12");
  fs.writeFileSync(OUTFILE, JSON.stringify({ stages, info }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "MSCRTPNBKXZ";
const PORT = process.env.PORT ?? "9994";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-base.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], sales: ["Ananya Iyer", ANANYA], rep: ["Rohan Gupta", ROHAN], acc: ["Meera Joshi", MEERA], isha: ["Isha Verma", I.ISHA], dev: ["Dev Mehra", I.DEV], farah: ["Farah Khan", I.FARAH] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const body = (t) => t.evaluate(() => document.body.innerText);
const at = (day, h = 15, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const PERF = "performance/performance.html", INBOX = "requests/approvals-inbox.html", PROFILE = "users/user-profile.html", REP = "reports/reports.html", TODO = "tasks/my-todo.html", MINE = "account/my-profile.html";
async function make(who, { width = 1280, height = 900, theme = "light", stage = "review" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(FX.stages[stage].day));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("pm2:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("pm2:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("collapsed"));
  }, [theme, FX.stages[stage].store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, theme, width };
  await go(n, "auth/login.html");
  await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
}
async function go(n, page, query = "") {
  await n.t.goto(N + "/pages/" + page + query); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
const main = (t) => t.evaluate(() => document.querySelector("main").innerText);
const html = (t) => t.evaluate(() => document.body.innerHTML);
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const has = async (t, sel) => (await t.locator(sel).count()) > 0;
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 450); };
const yes = async (t) => { await t.locator('[role="alertdialog"] button').last().click(); await sleep(t, 500); };
const asked = (t) => t.locator('[role="alertdialog"]').innerText();
const openBell = async (t) => { await t.click(".topbar__icon-btn--dot"); await sleep(t, 400); };
const tabs = (t) => texts(t, '.perf-tabs [role="tab"]');
const sections = (t) => texts(t, ".perf-sections button, .perf-sections label");
const focused = (t) => t.evaluate(() => document.activeElement?.id);
const search = async (t, q) => { const box = t.locator('.topbar__search input[type="search"]'); await box.click(); await box.fill(q); await sleep(t, 500); return t.evaluate(() => document.querySelector("#search-results")?.innerText ?? ""); };
const pick = async (t, group, id, v) => { await t.locator(`#${group}-${id} input[value="${v}"]`).check({ force: true }); };
const trail = async (t) => (await store(t, "audit-trail"))?.events ?? (await store(t, "audit-trail"))?.list ?? (await store(t, "audit-trail")) ?? [];

const url = (o) => "?" + new URLSearchParams(o).toString();
const reviewAt = (person) => url({ tab: "team", review: person, cycle: I.C });
const mrOf = async (t, id) => (await store(t, "perf-manager-reviews")).list.find((r) => r.userId === id && r.cycleId === I.C);
const planOf = async (t, id) => (await store(t, "perf-plans")).list.find((p) => p.id === id);
const say = (t, sel) => t.locator(sel).innerText();

if (ONLY.includes("M")) {
  console.log("\n--- M. The manager review ---");
  let n = await make("mgr"); await go(n, PERF, "?tab=team");
  const list = await say(n.t, "#reviews-to-write");
  check("M1", "My team lists the reviews this manager writes, with the day they close", /4 reviews to go, open until 18 Dec 2026/.test(list) && ["Arjun Kapoor", "Dev Mehra", "Isha Verma", "Rohan Gupta"].every((x) => list.includes(x)) && !/Meera|Sneha/.test(list), list);
  check("M2", "a draft says so, and offers to continue", /Draft/.test(await say(n.t, `[data-write="${ARJUN}"]`)) && /Continue/.test(await say(n.t, `[data-write="${ARJUN}"]`)));
  await clip(n.t, `[data-write="${ROHAN}"] button`);
  const side = await say(n.t, "#sheet-self"), form = await say(n.t, "#mr-form");
  check("M3", "the person's submitted self-review is beside the form", /A half year of steady delivery/.test(side) && /Planning larger pieces of work/.test(side) && /Submitted on 20 Nov 2026/.test(side), side);
  check("M4", "every competency and every approved goal has a rating, and the overall goes in halves", (await n.t.locator("#mr-competencies fieldset").count()) === 4 && (await n.t.locator("#mr-goals fieldset").count()) === 2 && (await n.t.locator("#mr-overall input").count()) === 9 && /Only you read it until you submit/.test(form));
  await n.t.fill("#mr-strengths", "A quiet word nobody reads yet"); await clip(n.t, "#mr-save");
  const draft = await mrOf(n.t, ROHAN);
  check("M5", "a draft is saved half done", draft?.status === "draft" && draft.strengths === "A quiet word nobody reads yet" && /Draft saved on 11 Dec 2026/.test(await say(n.t, ".perf-sticky")));
  await clip(n.t, "#mr-submit"); const ask = await asked(n.t); await yes(n.t);
  check("M6", "submitting asks first; a missing part is said at its field and nothing is sent", /It is locked then and goes to calibration/.test(ask) && (await mrOf(n.t, ROHAN)).status === "draft" && /competencies-quality/.test((await focused(n.t)) ?? ""), `${ask} | ${await focused(n.t)}`);
  for (const [who, stage] of [["rep", "the person"], ["hr", "HR"], ["fin", "the manager above"], ["admin", "an Admin"]]) {
    await as(n, who); const seen = [];
    for (const q of ["", "?section=results", reviewAt(ROHAN), url({ tab: "calibration", person: ROHAN, cycle: I.C }), url({ tab: "cycles", cycle: I.C, person: ROHAN }), url({ tab: "team", person: ROHAN })]) { await go(n, PERF, q); seen.push(await html(n.t)); }
    check(`M7${who}`, `the draft is on no page for ${stage}, by any address`, seen.every((h) => !/A quiet word|Half a thought/.test(h)));
  }
  await as(n, "mgr"); await go(n, PERF, reviewAt(ROHAN));
  for (const c of ["quality", "ownership", "teamwork", "communication"]) await pick(n.t, "mr-competencies", c, 4);
  for (const g of [I.G1, I.G2]) await pick(n.t, "mr-goals", g, 3);
  await n.t.locator('#mr-overall input[value="3.5"]').check({ force: true }); await n.t.fill("#mr-development", "Start the risky part first"); await n.t.selectOption("#mr-readyFor", "promotion");
  await clip(n.t, "#mr-submit"); await yes(n.t);
  const sent = await mrOf(n.t, ROHAN);
  check("M8", "submitted: 3.5 of 5, locked, read only from now on", sent.status === "submitted" && sent.overall === 3.5 && sent.readyFor === "promotion" && !(await has(n.t, "#mr-form")) && /HR is still calibrating/.test(await say(n.t, "#sheet-rating")));
  const log = (await trail(n.t)).filter((e) => e.kind === "perf-review-submitted");
  check("M9", "the audit row has no words and no rating", log.length >= 1 && !/3\.5|quiet word|risky/.test(j(log)) && log.every((e) => e.userId === null), j(log.at(-1)));
  await as(n, "rep"); await go(n, PERF, "?section=results"); const own = await main(n.t) + (await html(n.t)).replace(/\d\.5/g, ""); await openBell(n.t);
  check("M10", "the person isn't told that a review is written", !/quiet word|risky part|3\.5/.test(own) && !/review result/.test(await say(n.t, "#bell-panel")));
  await as(n, "hr"); await go(n, PERF, "?tab=calibration"); const before = await main(n.t);
  check("M11", "HR sees how many are in, no names with ratings, before calibration", /3 of 13 submitted/.test(before) && /Names and ratings show here once calibration begins/.test(before) && !(await has(n.t, "#cal-people, #distribution")), before.slice(0, 300));
  await clip(n.t, '#cal-reviewers button[aria-label="Set who reviews Dev Mehra"]'); await n.t.selectOption("#reviewer-to", KABIR); await clip(n.t, '#reviewer-modal button[type="submit"]');
  check("M12", "HR hands a review to another manager, and the list says HR set it", /Kabir Shah\s*\(set by HR\)/.test(await say(n.t, "#cal-reviewers")) && (await trail(n.t)).some((e) => e.kind === "perf-reviewer-set"));
  await as(n, "fin"); await go(n, PERF, "?tab=team");
  check("M13", "the new reviewer has it, and their own list has no skip-level person", /Dev Mehra/.test(await say(n.t, "#reviews-to-write")) && !/Rohan|Arjun|Isha/.test(await html(n.t)));
  await as(n, "mgr"); await go(n, PERF, reviewAt(I.DEV));
  check("M14", "the manager it left can't write it", /Nothing here for you/.test(await main(n.t)) && !(await has(n.t, "#mr-form")));
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. The self-review form ---");
  const n = await make("isha", { stage: "self" }); await go(n, PERF, "?section=review");
  check("S1", "before they submit, the form says HR sees it at calibration", /HR sees this at calibration/.test(await say(n.t, "#review-who-reads")));
  for (const c of ["quality", "ownership", "teamwork", "communication"]) await pick(n.t, "review", c, 3).catch(() => {});
  const ids = await n.t.evaluate(() => [...document.querySelectorAll("main fieldset")].map((f) => f.id)), texts2 = await n.t.evaluate(() => [...document.querySelectorAll("main textarea[required], main textarea[aria-required]")].map((f) => f.id));
  // ROUNDC (found in Round C's full run; pm2 last ran in RT4b): the page scrolls smoothly (html scroll-behavior), so a forced click fired
  // while it still moves lands on the form's sticky Save bar (.perf-sticky) and the radio stays unchecked; each radio is brought to the
  // middle at once, then clicked
  for (const id of ids) { const r = n.t.locator(`#${id} input[value="3"]`).first(); await r.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await r.check({ force: true }); }
  for (const id of ["review-overall", "review-grow", ...texts2]) if (id && await has(n.t, `#${id}`)) await n.t.fill(`#${id}`, "Words of their own");
  await clip(n.t, 'main button:text-is("Submit")');
  check("S2", "and the question before submitting says it again", /HR sees this at calibration/.test(await asked(n.t)));
  await yes(n.t);
  check("S3", "submitted", Object.values((await store(n.t, "perf-self-reviews")) ?? {}).some((v) => Array.isArray(v) && v.some((r) => r.userId === I.ISHA && r.status === "submitted")));
  await as(n, "hr"); const seen = [];
  for (const q of [url({ tab: "cycles", cycle: I.C, person: I.ISHA }), url({ tab: "calibration", cycle: I.C, person: I.ISHA })]) { await go(n, PERF, q); seen.push(await html(n.t)); }
  check("S4", "HR doesn't read it before calibration", seen.every((h) => !/Words of their own/.test(h)) && !(await has(n.t, "#cal-self-open")));
  await n.ctx.close();
}

if (ONLY.includes("C")) {
  console.log("\n--- C. Calibration ---");
  let n = await make("hr"); await go(n, PERF, "?tab=calibration");
  await clip(n.t, "#cal-dates"); await n.t.fill("#cal-from", "2026-12-15"); await clip(n.t, '#cal-modal button[type="submit"]');
  check("C1", "calibration can't begin before the manager reviews end", (await has(n.t, "#cal-modal")) && (await n.t.locator("#cal-modal .ds-field__error, #cal-modal [role=alert]").count()) >= 1, await say(n.t, "#cal-modal").catch(() => "closed"));
  await n.t.fill("#cal-from", "2026-12-21"); await n.t.fill("#cal-to", "2026-12-30"); await clip(n.t, '#cal-modal button[type="submit"]');
  check("C2", "HR sets the dates; the step shows them", /21 Dec 2026 to 30 Dec 2026/.test(await say(n.t, '[data-step="calibration"]')) && !(await has(n.t, "#cal-lock")));
  await n.ctx.close();

  n = await make("hr", { stage: "calib" }); await go(n, PERF, "?tab=calibration");
  const bars = await n.t.evaluate(() => [...document.querySelectorAll(".pf2-bar b")].map((b) => b.innerText)), rows = await n.t.evaluate(() => [...document.querySelectorAll(".pf2-dist__table tbody tr")].map((r) => r.children[1].innerText));
  check("C3", "the bars and the table beside them say the same counts", j(bars) === j(rows) && bars.reduce((a, b) => a + Number(b), 0) === 8 && /1: 0, 2: 1, 3: 3, 4: 4, 5: 0/.test(await n.t.locator(".pf2-bars").getAttribute("aria-label")), j([bars, rows, await n.t.locator(".pf2-bars").getAttribute("aria-label")]));
  check("C4", "names with both ratings; a changed one says which way", /Rohan Gupta/.test(await say(n.t, "#cal-people")) && (await n.t.locator('.pf2-final[data-move="down"]').count()) === 1 && !/Priya Nair/.test(await say(n.t, "#cal-people")));
  await n.t.selectOption("#cal-department", "SAL"); await sleep(n.t);
  check("C5", "the department filter moves the bars, the table and the list", /1 review/.test(await say(n.t, "#cal-distribution")) && (await n.t.locator("#cal-people tbody tr").count()) === 1);
  await n.t.selectOption("#cal-department", ""); await n.t.selectOption("#cal-managerId", SNEHA); await sleep(n.t);
  check("C6", "the reviewer filter too", (await n.t.locator("#cal-people tbody tr").count()) === 4);
  await clip(n.t, `[data-calibrate="${ROHAN}"]`);
  check("C7", "one person: the manager's rating, the review, the self-review still closed", /Sneha Rao gave/.test(await main(n.t)) && /Calm under pressure/.test(await main(n.t)) && !/steady delivery/.test(await html(n.t)));
  const opens = async () => (await trail(n.t)).filter((e) => e.kind === "perf-self-review-opened").length, was = await opens();
  await clip(n.t, "#cal-self-open");
  check("C8", "opening the self-review writes one audit row with ids only", /steady delivery/.test(await say(n.t, "#cal-self")) && (await opens()) === was + 1 && !/steady|larger pieces/.test(j(await trail(n.t))));
  await n.t.selectOption("#adjust-rating", "4"); await clip(n.t, "#adjust-save");
  check("C9", "a change without a reason is refused at the field", (await focused(n.t)) === "adjust-reason" && (await store(n.t, "perf-calibration")).cycles[I.C].adjustments.length === 1);
  await n.t.fill("#adjust-reason", "Carried the March outage alone"); await clip(n.t, "#adjust-save");
  const adj = (await store(n.t, "perf-calibration")).cycles[I.C].adjustments;
  check("C10", "with one: both ratings are kept, and the list says who, when and why", adj.length === 2 && adj[1].from === 3.5 && adj[1].to === 4 && /3\.5 to 4/.test(await say(n.t, "#cal-changes")) && /Priya Nair/.test(await say(n.t, "#cal-changes")) && (await mrOf(n.t, ROHAN)).overall === 3.5);
  check("C11", "the audit row has neither the ratings nor the reason", (await trail(n.t)).some((e) => e.kind === "perf-rating-calibrated") && (await trail(n.t)).filter((e) => e.kind === "perf-rating-calibrated").every((e) => !/outage|3\.5/.test(j(e))));
  await as(n, "mgr"); await go(n, PERF, reviewAt(ROHAN));
  check("C12", "before the lock the manager reads only their own rating", /HR is still calibrating/.test(await main(n.t)) && !/outage/.test(await html(n.t)));
  await as(n, "hr"); await go(n, PERF, "?tab=calibration"); await clip(n.t, "#cal-lock"); const q = await asked(n.t); await yes(n.t);
  check("C13", "the lock asks, then everything is read only", /read only then/.test(q) && Boolean((await store(n.t, "perf-calibration")).cycles[I.C].lockedAt) && (await has(n.t, "#cal-unlock")) && await (async () => { await go(n, PERF, url({ tab: "calibration", person: ROHAN, cycle: I.C })); return !(await has(n.t, "#adjust-form")) && /Locked\. Unlock the calibration/.test(await main(n.t)); })());
  await as(n, "mgr"); await go(n, PERF, reviewAt(ROHAN)); const m = await say(n.t, "#sheet-rating");
  check("C14", "now the manager reads the final rating and why it changed", /3\.5/.test(m) && /After calibration\s*4/.test(m) && /outage alone/.test(m), m);
  await as(n, "fin"); await go(n, PERF, "?tab=team"); const f = await html(n.t);
  check("C15", "the manager above gets the team's totals, no person", /Sneha Rao's team/.test(f) && /4 of 4 reviews submitted/.test(await say(n.t, "#teams-below")) && !/Rohan|Arjun|Isha|Dev Mehra|outage/.test(f));
  await as(n, "rep"); await go(n, PERF, "?section=results"); const r = await html(n.t);
  check("C16", "the person sees nothing of it: no rating, no reason, no word that it exists", !/outage|calibrat|3\.5|Calm under pressure/i.test(await main(n.t)) && !/outage|Calm under pressure/.test(r));
  await as(n, "hr"); await go(n, PERF, "?tab=calibration"); await clip(n.t, "#cal-unlock"); await clip(n.t, '#unlock-modal button[type="submit"]');
  const held = await has(n.t, "#unlock-modal"); await n.t.fill("#unlock-reason", "Two departments were missing"); await clip(n.t, '#unlock-modal button[type="submit"]');
  check("C17", "unlocking needs a reason, kept in the history and audited without it", held && !(await store(n.t, "perf-calibration")).cycles[I.C].lockedAt && await (async () => { await clip(n.t, "#cal-steps summary"); return /Two departments were missing/.test(await say(n.t, "#cal-steps")); })() && (await trail(n.t)).some((e) => e.kind === "perf-calibration-unlocked") && !/Two departments/.test(j(await trail(n.t))));
  await n.ctx.close();

  n = await make("hr", { stage: "locked" }); await go(n, PERF, "?tab=calibration"); await clip(n.t, "#cal-release"); const rq = await asked(n.t); await yes(n.t);
  check("C18", "HR can release early; it can't be undone, and there is no unlock after it", /can't be undone/.test(rq) && /People see their results/.test(await say(n.t, "#cal-steps")) && !(await has(n.t, "#cal-unlock, #cal-release")));
  await as(n, "rep"); await go(n, PERF, "?section=results");
  check("C19", "and the person reads their result at once", /Exceeds expectations/.test(await say(n.t, "#my-result")));
  await as(n, "mgr"); await go(n, PERF, "?tab=calibration");
  check("C20", "a manager asking for Calibration by address gets their own page", !(await has(n.t, "#calibration, #cal-sheet")));
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Results ---");
  let n = await make("rep", { stage: "locked" }); await go(n, PERF, "?section=results");
  check("R1", "locked but not released: nothing to read", /January to June 2026/.test(await say(n.t, "#my-results")) && !/July to December/.test(await say(n.t, "#my-results")));
  await n.ctx.close();
  n = await make("rep", { stage: "out" }); await go(n, PERF, "?section=results"); const r = await say(n.t, "#my-result"), h = await html(n.t);
  check("R2", "released: the final rating, strengths, development, each goal and competency", /4 of 5/.test(r) && /Calm under pressure/.test(r) && /Start the risky part first/.test(r) && /Thirty eight of forty/.test(r) && /Close forty support tickets/.test(r) && /Explains hard code simply/.test(r), r);
  check("R3", "never the manager's own rating, the reason, the calibration or what they are ready for", !/3\.5/.test(await main(n.t)) && !/outage/.test(h) && !/calibrat/i.test(await main(n.t)) && !/Promotion|Ready for/i.test(await main(n.t)));
  check("R4", "side by side: You, the 360 and the manager, with the numbers in the table", (await n.t.locator("#compare tbody tr").count()) === 4 && j(await texts(n.t, "#compare thead th")).match(/You.*360.*Manager/) && (await n.t.locator('[data-compare="quality"] .pf2-track i').count()) === 3);
  const lefts = await n.t.evaluate(() => [...document.querySelectorAll('[data-compare="quality"] .pf2-track i')].map((i) => i.getBoundingClientRect().left));
  check("R5", "two marks on one value stand side by side", new Set(lefts.map((x) => Math.round(x))).size === 3, j(lefts));
  await clip(n.t, "#result-ack");
  check("R6", "acknowledged, with the day; disagreeing is still possible", /Acknowledged on 12 Jan 2027/.test(await say(n.t, "#my-result")) && (await has(n.t, "#result-disagree")));
  await clip(n.t, `#my-past [data-past="${I.OLD}"] button`);
  check("R7", "an earlier review opens in its place", /January to June 2026/.test(await say(n.t, "#my-result")) && /Learns a new codebase quickly/.test(await say(n.t, "#my-result")));
  await clip(n.t, `#my-past [data-past="${I.C}"] button`); await clip(n.t, "#result-disagree"); await clip(n.t, '#disagree-modal button[type="submit"]');
  const empty = (await focused(n.t)) === "disagree-note"; await n.t.fill("#disagree-note", "The March numbers are missing"); await clip(n.t, '#disagree-modal button[type="submit"]');
  check("R8", "one disagreement, in words; the button is gone afterwards", empty && /The March numbers are missing/.test(await say(n.t, "#appeal-state")) && !(await has(n.t, "#result-disagree")));
  const ap = (await store(n.t, "perf-releases")).cycles[I.C].people[ROHAN].appeal;
  for (const [who, stage] of [["emp", "a colleague"], ["sales", "another manager"], ["fin", "the manager above"]]) { await as(n, who); await go(n, PERF, `?appeal=${ap.id}`); check(`R9${who}`, `${stage} can't read the appeal by address`, /isn't yours to read/.test(await body(n.t)) && !/March numbers/.test(await html(n.t))); }
  await as(n, "mgr"); await go(n, PERF, `?appeal=${ap.id}`);
  check("R10", "their manager reads it and can't decide it", /March numbers are missing/.test(await say(n.t, "#appeal-modal")) && !(await has(n.t, "#appeal-form")) && /HR answers/.test(await say(n.t, "#appeal-modal")));
  await as(n, "hr"); await go(n, INBOX); await n.t.locator("tr", { hasText: "Appeal: Rohan Gupta" }).getByRole("link").or(n.t.locator("tr", { hasText: "Appeal: Rohan Gupta" }).getByRole("button")).last().click(); await sleep(n.t, 900);
  check("R11", "HR has it in the inbox, without its words there, and opens it on Performance", await has(n.t, "#appeal-form"), n.t.url());
  await n.t.selectOption("#appeal-decision", "change"); await n.t.selectOption("#appeal-rating", "4.5"); await clip(n.t, '#appeal-modal button[type="submit"]');
  const need = (await focused(n.t)) === "appeal-reason"; await n.t.fill("#appeal-reason", "The March work counts in full"); await clip(n.t, '#appeal-modal button[type="submit"]');
  check("R12", "a change needs a reason; then it is done", need && (await store(n.t, "perf-releases")).cycles[I.C].people[ROHAN].appeal.status === "changed");
  await as(n, "rep"); await go(n, "dashboard/employee.html"); await openBell(n.t); const bell = await say(n.t, "#bell-panel");
  check("R13", "the bell counts the answer, and says none of it", /1 answer from HR about your result/.test(bell) && !/March|4\.5/.test(bell), bell);
  await go(n, PERF, "?section=results");
  check("R14", "the person reads the new rating and HR's words, and can't appeal again", /4\.5 of 5/.test(await say(n.t, "#my-result")) && /The March work counts in full/.test(await say(n.t, "#appeal-state")) && !(await has(n.t, "#result-disagree")));
  await as(n, "mgr"); await go(n, PERF, "?tab=team"); await n.t.locator("#reviews-given button", { hasText: "Rohan Gupta" }).first().click(); await sleep(n.t);
  check("R15", "the manager opens the released review of somebody they reviewed", /Rohan Gupta's review/.test(await say(n.t, "#result-modal")) && /4\.5 of 5/.test(await say(n.t, "#result-modal")));
  await n.ctx.close();
}

if (ONLY.includes("T")) {
  console.log("\n--- T. 360 feedback ---");
  let n = await make("acc"); await go(n, PERF, "?section=feedback"); await clip(n.t, "#p360-pick"); await clip(n.t, '#p360-modal button[type="submit"]');
  const none = await has(n.t, "#p360-modal"); await n.t.fill("#p360-find", "ananya"); await sleep(n.t);
  const found = await texts(n.t, "#p360-modal [data-pick]"); await n.t.locator(`#p360-modal [data-pick="${ANANYA}"]`).check({ force: true }); await n.t.fill("#p360-find", "rohan"); await sleep(n.t); await n.t.locator(`#p360-modal [data-pick="${ROHAN}"]`).check({ force: true }); await n.t.fill("#p360-find", "dev"); await sleep(n.t); await n.t.locator(`#p360-modal [data-pick="${I.DEV}"]`).check({ force: true });
  await clip(n.t, '#p360-modal button[type="submit"]');
  const l = (await store(n.t, "perf-360")).lists.at(-1);
  check("T1", "they search, tick and send a list; it waits for their manager", none && found.length === 1 && l.userId === MEERA && l.status === "waiting" && l.people.length === 3, j([none, found, l]));
  await as(n, "fin"); await go(n, PERF, "?tab=team");
  check("T2", "the manager finds it on My team, the bell counts it", /Meera Joshi/.test(await say(n.t, "#lists-360")) && await (async () => { await openBell(n.t); return /1 360 list to approve/.test(await say(n.t, "#bell-panel")); })());
  await n.t.keyboard.press("Escape"); await clip(n.t, `[data-list="${MEERA}"] button[aria-label^="Change"]`); await n.t.locator(`#p360-modal [data-pick="${ROHAN}"]`).uncheck({ force: true }); await n.t.fill("#p360-find", "vikram"); await sleep(n.t); await n.t.locator(`#p360-modal [data-pick="${VIKRAM}"]`).check({ force: true }); await clip(n.t, '#p360-modal button[type="submit"]');
  const a = (await store(n.t, "perf-360")).lists.at(-1);
  check("T3", "what the manager approves is the list", a.status === "approved" && j(a.people.map((p) => p.id).sort()) === j([ANANYA, I.DEV, VIKRAM].sort()), j(a.people));
  await as(n, "rep"); await go(n, PERF, "?section=feedback");
  check("T4", "somebody taken off is never asked", !/Meera Joshi/.test(await (await has(n.t, "#asks-360") ? say(n.t, "#asks-360") : "")));
  await as(n, "dev"); await go(n, PERF, "?section=feedback"); await clip(n.t, `#asks-360 li:has-text("Arjun Kapoor") button`);
  await clip(n.t, '#a360-modal button[type="submit"]'); await yes(n.t); const held = await has(n.t, "#a360-modal");
  await pick(n.t, "a360", "quality", 4).catch(() => {}); await n.t.locator("#a360-quality input[value=\"4\"]").first().check({ force: true }); await n.t.locator("#a360-modal textarea").first().fill("Says sorry quickly and fixes it"); await clip(n.t, '#a360-modal button[type="submit"]'); const q = await asked(n.t); await yes(n.t);
  const box = await store(n.t, "perf-360"), who = await store(n.t, "perf-360-responders");
  check("T5", "an empty answer is refused; a sent one says it is anonymous and can't be changed", held && /anonymous and can't be changed/.test(q) && !(await has(n.t, "#a360-modal")) && box.answers.length === 4);
  check("T6", "who answered is only in the separate key, and no audit row names them", !box.answers.some((x) => j(x).includes(I.DEV) || "at" in x || "by" in x) && Object.values(who.map).some((x) => x.by === I.DEV) && (await trail(n.t)).filter((e) => /360-answer/.test(e.kind)).every((e) => e.userId === null && !j(e).includes(ARJUN)), j((await trail(n.t)).at(-1)));
  for (const w of ["emp", "mgr", "hr"]) { await as(n, w); const seen = []; for (const qq of ["?section=feedback", "?section=results", url({ tab: "team", person: ARJUN }), reviewAt(ARJUN), url({ tab: "calibration", cycle: I.C }), url({ tab: "cycles", cycle: I.C, person: ARJUN })]) { await go(n, PERF, qq); seen.push(await html(n.t)); } check(`T7${w}`, `while it is open ${WHO[w][0]} reads no answer`, seen.every((h) => !/Says sorry quickly|sooner when a date/.test(h))); }
  await n.ctx.close();

  n = await make("hr", { stage: "calib" }); await go(n, PERF, url({ tab: "calibration", cycle: I.C, person: ROHAN })); const full = await say(n.t, "#results-360"), fullHtml = await html(n.t);
  check("T8", "three answers, the fewest that count: averages and comments, without names or days", /3 responses, anonymous/.test(full) && /on average/.test(full) && /Answers every question with patience/.test(full) && !/Arjun|Ananya|Meera|Dec 2026/.test(full), full);
  await go(n, PERF, url({ tab: "calibration", cycle: I.C, person: ARJUN })); const few = await say(n.t, "#results-360");
  check("T9", "one answer: not enough responses yet, and no count of how many", /Not enough responses yet/.test(few) && !/1 response|date slips/.test(few) && !/sooner when a date/.test(await html(n.t)), few);
  await go(n, PERF, "?tab=calibration"); const st = await say(n.t, "#admin-360");
  check("T10", "HR's card has counts only", /Lists sent/.test(st) && /Answers/.test(st) && !/Rohan|Arjun|Ananya/.test(st));
  check("T11", "nothing on these pages carries the id of who answered", !new RegExp(Object.keys((await store(n.t, "perf-360-responders")).map).join("|")).test(fullHtml));
  await n.ctx.close();
  n = await make("emp", { stage: "out" }); await go(n, PERF, "?section=results");
  check("T12", "after the release, with too few answers, the person's table says not enough", /Not enough/.test(await say(n.t, "#compare")) && (await has(n.t, "#compare-few")) && !/sooner when a date/.test(await html(n.t)));
  await n.ctx.close();
}

if (ONLY.includes("P")) {
  console.log("\n--- P. Improvement plans ---");
  let n = await make("mgr"); await go(n, PERF, url({ tab: "team", person: I.ISHA })); await clip(n.t, "#plan-propose"); await clip(n.t, '#plan-modal button[type="submit"]');
  const first = await focused(n.t); await n.t.fill("#plan-reason", "Reviews come back three times"); await n.t.fill("#plan-goal-0-title", "Reviews pass at once"); await n.t.fill("#plan-goal-0-measure", "Four in a row"); await n.t.fill("#plan-support", "A checklist"); await clip(n.t, '#plan-modal button[type="submit"]');
  const p = (await store(n.t, "perf-plans")).list.at(-1);
  check("P1", "an empty form stops at its first field; a full one goes to HR", first === "plan-reason" && p.userId === I.ISHA && p.status === "proposed" && p.days === 30 && p.checkpoints.length === 3, j([first, p]));
  await as(n, "isha"); await go(n, PERF); const a = await html(n.t);
  check("P2", "the person isn't told of a proposal: no section, no plan", !/plan/i.test((await sections(n.t)).join(" ")) && !/Reviews come back/.test(a) && await (async () => { await go(n, PERF, `?plan=${p.id}`); return /Nothing here for you/.test(await body(n.t)); })());
  for (const [w, s] of [["rep", "a colleague"], ["fin", "the manager above"], ["sales", "another manager"]]) { await as(n, w); await go(n, PERF, `?plan=${I.PLAN}`); const h = await html(n.t); await go(n, PERF, url({ tab: "team", person: ARJUN })); check(`P3${w}`, `${s} gets nothing of a plan`, /Nothing here for you/.test(h) && !/Three releases slipped/.test(h + await html(n.t))); }
  await as(n, "hr"); await go(n, PERF, url({ tab: "plans", plan: I.PLAN })); await clip(n.t, "#plan-decline"); await clip(n.t, '#plan-decline-form button[type="submit"]');
  const need = (await planOf(n.t, I.PLAN)).status === "proposed" && (await has(n.t, "#plan-why")); await n.t.locator("#plan-decline-form button", { hasText: "Back" }).click(); await sleep(n.t); await clip(n.t, "#plan-approve"); await yes(n.t);
  check("P4", "HR declines only with a reason, or approves the start", need && (await planOf(n.t, I.PLAN)).status === "active");
  check("P5", "the audit rows name no person and no words", (await trail(n.t)).filter((e) => /^perf-plan/.test(e.kind)).length >= 3 && (await trail(n.t)).filter((e) => /^perf-plan/.test(e.kind)).every((e) => e.userId === null && !/slipped|Reviews/.test(j(e))));
  await as(n, "emp"); await go(n, "dashboard/employee.html"); await openBell(n.t); const bell = await say(n.t, "#bell-panel");
  check("P6", "now the person has it: counted in the bell, a section of their own", /1 plan to acknowledge/.test(bell) && !/slipped/.test(bell) && await (async () => { await go(n, PERF, "?section=plan"); return /Three releases slipped/.test(await say(n.t, "#my-plan")); })(), bell);
  await clip(n.t, "#my-plan-ack"); await clip(n.t, "#my-plan summary"); await n.t.fill("#plan-note-text", "I would like a planning course"); await clip(n.t, '#plan-note button[type="submit"]');
  const mine = await planOf(n.t, I.PLAN);
  check("P7", "they acknowledge it and add a note; they can't record or end it", Boolean(mine.ackAt) && mine.personNote === "I would like a planning course" && !(await has(n.t, "[data-check], #plan-close")));
  await n.ctx.close();

  n = await make("mgr", { stage: "out" }); await go(n, PERF, url({ tab: "team", plan: I.PLAN })); await clip(n.t, "[data-check]"); await clip(n.t, '[data-plan] .pf2-mini button[type="submit"]');
  const c = await n.t.locator("[data-plan] .pf2-mini").first().getAttribute("id"); await n.t.selectOption(`#${c}-choice`, "on-track"); await n.t.fill(`#${c}-text`, "Four releases, none late"); await clip(n.t, `#${c} button[type="submit"]`);
  check("P8", "the manager records a checkpoint that has come", (await planOf(n.t, I.PLAN)).checkpoints.every((x) => x.at) && !(await has(n.t, "#plan-close")));
  await as(n, "hr"); await go(n, PERF, url({ tab: "plans", plan: I.PLAN })); await n.t.locator("#plan-view summary", { hasText: "Record how it ended" }).click(); await sleep(n.t); await n.t.selectOption("#plan-close-choice", "successful"); await clip(n.t, '#plan-close button[type="submit"]');
  const still = (await planOf(n.t, I.PLAN)).status === "active"; await n.t.fill("#plan-close-text", "Four releases on the day"); await clip(n.t, '#plan-close button[type="submit"]');
  check("P9", "HR ends it, with a reason; it is closed", still && (await planOf(n.t, I.PLAN)).status === "closed" && /How it ended: successful/i.test(await say(n.t, "#plan-view")), j((await planOf(n.t, I.PLAN)).outcome));
  await n.ctx.close();
}

if (ONLY.includes("N")) {
  console.log("\n--- N. The recommendation ---");
  let n = await make("mgr", { stage: "calib" }); await go(n, PERF, reviewAt(I.DEV));
  check("N1", "no recommendation before the lock", !(await has(n.t, "#recommendation")));
  await n.ctx.close();
  n = await make("mgr", { stage: "locked" }); await go(n, PERF, reviewAt(ROHAN)); await clip(n.t, "#rec-write"); await n.t.fill("#rec-percentFrom", "10"); await n.t.fill("#rec-percentTo", "5"); await n.t.fill("#rec-note", "Takes on a lead's work"); await clip(n.t, '#rec-modal button[type="submit"]');
  const bad = (await focused(n.t)) === "rec-percentFrom"; await n.t.fill("#rec-percentTo", "15");
  const people = await store(n.t, "users"), pay = j([await store(n.t, "salaries"), await store(n.t, "salary-revisions"), await store(n.t, "employment-history"), await store(n.t, "payroll-runs")]);
  await clip(n.t, '#rec-modal button[type="submit"]');
  const rec = (await store(n.t, "perf-recommendations")).list.at(-1);
  check("N2", "the range has to go up; then it is sent to HR", bad && rec.userId === ROHAN && rec.status === "sent" && rec.percentFrom === 10 && rec.percentTo === 15 && /Increment, 10 to 15%/.test(await say(n.t, "#recommendation")));
  await as(n, "hr"); await go(n, PERF, url({ tab: "calibration", cycle: I.C, person: ROHAN })); await clip(n.t, "#rec-decide"); await n.t.selectOption("#rec-decision", "change"); await n.t.fill("#rec-percentTo", "12"); await clip(n.t, '#rec-decide-modal button[type="submit"]');
  const need = (await focused(n.t)) === "rec-reason"; await n.t.fill("#rec-reason", "Within this year's budget"); await clip(n.t, '#rec-decide-modal button[type="submit"]');
  check("N3", "HR changes it with a reason; what the manager asked stays beside it", need && /Increment, 10 to 15%/.test(await say(n.t, "#recommendation")) && /Increment, 10 to 12%/.test(await say(n.t, "#recommendation")));
  check("N4", "nobody's record and no pay store moved", j(await store(n.t, "users")) === j(people) && j([await store(n.t, "salaries"), await store(n.t, "salary-revisions"), await store(n.t, "employment-history"), await store(n.t, "payroll-runs")]) === pay);
  check("N5", "the audit rows have no number and no words", (await trail(n.t)).filter((e) => /recommend/.test(e.kind)).length >= 2 && (await trail(n.t)).filter((e) => /recommend/.test(e.kind)).every((e) => e.userId === null && !/12|15|budget|lead's/.test(e.detail ?? "")), j((await trail(n.t)).filter((e) => /recommend/.test(e.kind))));
  await as(n, "fin"); await go(n, PERF, reviewAt(ROHAN)); const f = await html(n.t);
  check("N6", "Finance, who is also the manager above, has no access", !/10 to 1[25]%|lead's work|this year's budget/.test(f));
  await n.ctx.close();
  n = await make("dev", { stage: "out" }); const seen = [];
  for (const [pg, q] of [[PERF, ""], [PERF, "?section=results"], [PERF, reviewAt(I.DEV)], [MINE, ""], ["dashboard/employee.html", ""]]) { await go(n, pg, q); seen.push(await html(n.t)); }
  check("N7", "the person never sees one, not even after the release", seen.every((h) => !/8 to 12%|usual pay|recommend/i.test(h.replace(/<style[\s\S]*?<\/style>/g, ""))), j(seen.map((h) => /8 to 12%|usual pay|.{30}recommend.{30}/i.exec(h)?.[0])));
  await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. The bell, the inbox, the search and the rest ---");
  let n = await make("mgr"); await go(n, "dashboard/employee.html"); await openBell(n.t); let bell = await say(n.t, "#bell-panel");
  check("B1", "the bell counts the manager's reviews and lists, in numbers", /4 reviews to write/.test(bell) && /1 360 list to approve/.test(bell) && !/deadlines|Isha|slipped/.test(bell), bell);
  await as(n, "hr"); await go(n, INBOX); const row = n.t.locator("tr", { hasText: "Improvement plan: Arjun Kapoor" });
  check("B2", "HR's inbox has the plan as a row, with no reason in it", (await row.count()) === 1 && /Plan/.test(await row.innerText()) && !/slipped/.test(await html(n.t)));
  for (const w of ["mgr", "fin"]) { await as(n, w); await go(n, INBOX); check(`B3${w}`, `${WHO[w][0]} doesn't have it to decide`, !/Improvement plan: /.test(await html(n.t))); }
  await as(n, "hr"); await go(n, "dashboard/hr.html"); const found = `${await search(n.t, "improvement plan")} ${await search(n.t, "plans")}`; const named = await search(n.t, "Arjun");
  check("B4", "the search finds no plan, not even for HR", /Arjun Kapoor/.test(named) && !/plans? from|improvement plan: |proposed|slipped|IP-1/i.test(found + named), (found + named).slice(0, 400));
  await as(n, "rep"); await go(n, "users/directory.html"); check("B5", "the directory says nothing of a plan", !/improvement plan|slipped/i.test(await main(n.t)));
  await as(n, "hr"); await go(n, REP); const reps = await main(n.t);
  check("B6", "HR has the five reports", ["Rating distribution", "Review completion", "360 status", "Appeals", "Plans"].every((x) => reps.includes(x)), reps.slice(0, 400));
  for (const [id, title] of [["rating-distribution", "Rating distribution"], ["review-completion", "Review completion"], ["status-360", "360 status"], ["appeals", "Appeals"], ["improvement-plans", "Plans"]]) { await go(n, REP, `?id=${id}`); const t = await main(n.t); check(`B7${id}`, `${title}: counts, and nobody's name`, (await texts(n.t, "main h1"))[0] === title && !/Rohan|Arjun|Isha|Meera|Farah|Nikhil|Sneha|Dev Mehra/.test(t), t.slice(0, 300)); }
  await as(n, "mgr"); await go(n, REP); const mine = await main(n.t);
  check("B8", "a manager has Review completion for their team, and none of the others", /Review completion/.test(mine) && !/Rating distribution|360 status|Appeals|\bPlans\b/.test(mine));
  await n.ctx.close();
  n = await make("rep", { stage: "out" }); await go(n, TODO);
  check("B9", "My to-do counts the open 1:1 actions, with a way there", /2 open actions from your 1:1s, 2 overdue/.test(await say(n.t, "#todo-ones")));
  await openBell(n.t); check("B10", "the bell doesn't list them", !/1:1 action|open action/.test(await say(n.t, "#bell-panel")));
  await go(n, MINE); check("B11", "the profile has the past reviews", /January to June 2026/.test(await say(n.t, "#my-past-reviews")) && /July to December 2026/.test(await say(n.t, "#my-past-reviews")));
  await as(n, "mgr"); await go(n, PROFILE, `?id=${ROHAN}`); const pr = await say(n.t, "#profile-reviews");
  check("B12", "their manager of each time sees them on the profile", /January to June 2026/.test(pr) && /July to December 2026/.test(pr));
  for (const w of ["emp", "fin", "sales"]) { await as(n, w); await go(n, PROFILE, `?id=${ROHAN}`); check(`B13${w}`, `${WHO[w][0]} doesn't`, !(await has(n.t, "#profile-reviews, #past-reviews")) && !/Exceeds expectations/.test(await html(n.t))); }
  await as(n, "admin"); await go(n, "dashboard/admin.html"); const words = await html(n.t);   // POLISH-2 (H11): the home shows the four oldest and counts them all; the list names the kind
  await go(n, "requests/approvals-inbox.html"); const card = await main(n.t);
  check("B14", "the Admin's home has no word of the appeal, and Approvals lists it", !/moved by the client/.test(words) && /Appeal/i.test(card));
  await n.ctx.close();
  n = await make("hr", { stage: "calib" }); await go(n, PERF, "?tab=cycles"); await n.t.locator(`[data-close-cycle="${I.C}"]`).click(); await sleep(n.t); const cq = await asked(n.t);
  check("B15", "closing a cycle that isn't released says what is lost", /result|release/i.test(cq), cq);
  await n.ctx.close();
}

if (ONLY.includes("K")) {
  console.log("\n--- K. Keyboard and phone ---");
  let n = await make("mgr"); await go(n, PERF, reviewAt(ROHAN));
  await n.t.locator("#mr-competencies-quality input").first().focus(); await n.t.keyboard.press("ArrowRight"); await n.t.keyboard.press("ArrowRight"); await sleep(n.t);
  check("K1", "the ratings move with the arrow keys and say their words", /Meets expectations|Partly meets|Exceeds/.test(await say(n.t, "#mr-competencies-quality")));
  const ring = await n.t.evaluate(() => { const s = getComputedStyle(document.activeElement.closest("label")); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2; });
  check("K2", "the focused rating has a ring", ring);
  await n.t.locator("#mr-save").focus(); await n.t.keyboard.press("Enter"); await sleep(n.t);
  check("K3", "Enter on Save draft saves", (await mrOf(n.t, ROHAN))?.status === "draft");
  await n.ctx.close();
  n = await make("hr", { stage: "calib" }); await go(n, PERF, "?tab=calibration"); await n.t.locator(`[data-calibrate="${ROHAN}"]`).focus(); await n.t.keyboard.press("Enter"); await sleep(n.t);
  check("K4", "a person opens from the keyboard, and Back brings the list", (await has(n.t, "#cal-sheet")) && await (async () => { await n.t.goBack(); await sleep(n.t, 700); return has(n.t, "#calibration"); })());
  await n.t.locator("#cal-unlock, #cal-release-day").first().focus(); await n.t.keyboard.press("Enter"); await sleep(n.t); const open = await has(n.t, '[role="dialog"]'); await n.t.keyboard.press("Escape"); await sleep(n.t);
  check("K5", "Escape closes a dialog and gives the focus back", open && !(await has(n.t, '[role="dialog"]')) && (await focused(n.t)) === "cal-release-day", await focused(n.t));
  await n.ctx.close();
  const small = async (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => [e.id || e.innerText || e.getAttribute("aria-label"), Math.round(e.getBoundingClientRect().height)]).filter(([, h]) => h < 40), sel);
  n = await make("mgr", { width: 412 }); await go(n, PERF, reviewAt(ROHAN));
  const cols = await n.t.evaluate(() => getComputedStyle(document.querySelector(".pf2-sheet")).gridTemplateColumns.split(" ").length);
  check("K6", "on a phone the form and the self-review are one column, and the buttons are big enough", cols === 1 && !(await sideways(n.t)) && (await small(n.t, "main button:not(.ds-btn--sm), main .perf-rate__row label")).length === 0, j([cols, await small(n.t, "main button:not(.ds-btn--sm), main .perf-rate__row label")]));
  await n.ctx.close();
  n = await make("hr", { width: 412, stage: "calib" }); await go(n, PERF, "?tab=calibration");
  const dist = await n.t.evaluate(() => { const a = document.querySelector(".pf2-bars").getBoundingClientRect(), b = document.querySelector(".pf2-dist__table").getBoundingClientRect(); return b.top > a.bottom && a.width < 412; });
  check("K7", "the bars stand over their table", dist && !(await sideways(n.t)));
  await n.ctx.close();
  const ctxMotion = await make("hr", { stage: "calib" }); await ctxMotion.t.emulateMedia({ reducedMotion: "reduce" }); await go(ctxMotion, PERF, "?tab=calibration");
  check("K8", "with less motion asked for, the bars stand still", await ctxMotion.t.evaluate(() => getComputedStyle(document.querySelector(".pf2-bar i")).animationName === "none"));
  await ctxMotion.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [], dim = new Map();
  // the text of the page and of an open dialog on what is really behind it: 4.5 to 1, 3 to 1 when large (WCAG AA); disabled controls don't count
  const weak = (t) => t.evaluate(() => {
    const rgba = (c) => { const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/); if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : +m[4]]; const n = (c.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), out = [];
    const seen = (n) => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) {
      const e = x.parentElement, s = getComputedStyle(e), r = e.getBoundingClientRect();
      if (!x.textContent.trim() || s.visibility === "hidden" || r.width < 2 || r.height < 2 || e.closest(".visually-hidden, option, script, style, :disabled, [aria-disabled='true']")) continue;
      const stack = []; let skip = false; for (let b = e; b; b = b.parentElement) { const bs = getComputedStyle(b); if (bs.backgroundImage !== "none") { skip = true; break; } const c = rgba(bs.backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] === 1) break; }
      if (skip) continue;
      const bg = stack.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]), fg = over(rgba(s.color), bg), a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size = parseFloat(s.fontSize), min = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < min - 0.01) out.push(`${x.textContent.trim().slice(0, 40)} ${ratio.toFixed(2)} (${e.className || e.tagName})`);
    } };
    for (const n of document.querySelectorAll("main, [role=dialog], #bell-panel")) seen(n);
    return [...new Set(out)];
  });
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    const open = (who, stage) => make(who, { width, theme, stage });
    const snap = async (n, name, full = true) => { await SHOT(n.t, `x-${name}-${tag}`, full); shots.push([`${name}-${tag}`, !(await sideways(n.t))]); const w = await weak(n.t); if (w.length) dim.set(`${name}-${tag}`, w); };
    let n = await open("isha", "self"); await go(n, PERF, "?section=review"); await snap(n, "self-form"); await n.ctx.close();
    n = await open("mgr", "review");
    await go(n, PERF, "?tab=team"); await snap(n, "team-review");
    await clip(n.t, '#lists-360 button[aria-label^="Change"]'); await snap(n, "list-change", false);
    await go(n, PERF, `?tab=team&review=${ROHAN}&cycle=${I.C}`); await pick(n.t, "mr-competencies", "quality", 4); await snap(n, "review-form");
    await go(n, PERF, `?tab=team&person=${ARJUN}`); await snap(n, "person-plan");
    await go(n, PERF, `?tab=team&person=${I.ISHA}`); await clip(n.t, "#plan-propose"); await snap(n, "plan-form", false);
    await n.ctx.close();
    n = await open("dev", "review");
    await go(n, PERF, "?section=feedback"); await snap(n, "asks"); await clip(n.t, `#asks-360 button`); await snap(n, "answer-form", false);
    await n.ctx.close();
    n = await open("acc", "review"); await go(n, PERF, "?section=feedback"); await clip(n.t, "#p360-pick"); await snap(n, "choose-people", false); await go(n, PERF, "?section=results"); await snap(n, "no-results"); await n.ctx.close();
    n = await open("hr", "review");
    await go(n, PERF, "?tab=calibration"); await snap(n, "calibration-before"); await clip(n.t, "#cal-dates"); await snap(n, "calibration-dates", false);
    await go(n, PERF, "?tab=plans"); await snap(n, "plans"); await go(n, PERF, `?tab=plans&plan=${I.PLAN}`); await snap(n, "plan-decide", false);
    await go(n, INBOX); await snap(n, "inbox"); await go(n, PERF, "?tab=cycles"); await clip(n.t, "#cycle-new"); await snap(n, "cycle-form", false);
    await n.ctx.close();
    n = await open("hr", "calib");
    await go(n, PERF, "?tab=calibration"); await snap(n, "calibration"); await go(n, PERF, `?tab=calibration&person=${ROHAN}`); await clip(n.t, "#cal-self-open"); await snap(n, "calibration-sheet");
    await go(n, REP, "?id=rating-distribution"); await snap(n, "report");
    await n.ctx.close();
    n = await open("mgr", "locked"); await go(n, PERF, `?tab=team&review=${ROHAN}&cycle=${I.C}`); await snap(n, "review-done"); await clip(n.t, "#rec-write"); await snap(n, "recommend", false); await n.ctx.close();
    n = await open("fin", "locked"); await go(n, PERF, "?tab=team"); await snap(n, "teams-below"); await n.ctx.close();
    n = await open("hr", "locked"); await go(n, PERF, `?tab=calibration&person=${I.DEV}`); await snap(n, "sheet-locked"); await clip(n.t, "#rec-decide"); await snap(n, "recommend-decide", false); await n.ctx.close();
    n = await open("rep", "out");
    await go(n, PERF, "?section=results"); await snap(n, "results"); await openBell(n.t); await snap(n, "bell", false); await go(n, TODO); await snap(n, "todo"); await go(n, MINE); await snap(n, "my-profile");
    await n.ctx.close();
    n = await open("emp", "out"); await go(n, PERF, "?section=results"); await snap(n, "results-appeal"); await go(n, PERF, "?section=plan"); await snap(n, "my-plan"); await n.ctx.close();
    n = await open("isha", "out"); await go(n, PERF, "?section=results"); await clip(n.t, "#result-disagree"); await snap(n, "disagree", false); await n.ctx.close();
    n = await open("mgr", "out"); await go(n, PERF, "?tab=team"); await snap(n, "team-out"); await go(n, PROFILE, `?id=${ROHAN}`); await snap(n, "profile"); await n.ctx.close();
    n = await open("hr", "out"); await go(n, PERF, `?tab=calibration&appeal=${I.AP}`); await snap(n, "appeal", false); await n.t.keyboard.press("Escape"); await sleep(n.t); await snap(n, "calibration-out"); await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 140 && shots.every((s) => s[1]), j([shots.length, ...shots.filter((s) => !s[1]).map((s) => s[0])]));
  check("X2", "every text on them reaches its contrast (4.5, large text 3)", dim.size === 0, j([...dim]).slice(0, 560));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\npm2: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);