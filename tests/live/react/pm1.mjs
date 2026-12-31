// PM1's harness (bundled Chromium, headless): the Performance page (goals, cycles, 1:1s, feedback, self-reviews), the dashboards' Recognition card,
// the bell, the inbox, the reports, the search and the profile, read by meaning (words, attributes, what the stores hold after a press), never by
// pixels. usage: node pm1.mjs <app dist> <repo root> <shots dir>   [ONLY=AGCOFSBRKXZ]
// The data is made by the repo's own data layer in a child process (node pm1.mjs --fixture <repo root> <file>) and put in the browser's storage
// before the app loads. IST; the clock is fixed at Fri 11 Dec 2026 15:00: Engineering is in goal setting, Finance in self-review, Sales past goal setting.
//   A  access: the tabs per role, no back link, somebody else's goal, person and 1:1 by address
//   G  goals: a draft, sending, the manager's decision, a suggestion, progress, the colour and the meters, the tree, after goal setting closes
//   C  cycles: HR makes, opens and closes one; the clash; who is where
//   O  1:1s: agenda, shared notes, private notes, actions, held and the next one; HR sees the date only
//   F  feedback: private, with the manager, public on the dashboard, hidden, asked for
//   S  the self-review: draft, submit, what the manager and HR see, asking to reopen
//   B  the bell (counts only), the inbox and the card
//   R  reports, the search, the profile, the reminder
//   K  keyboard and phone
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-11";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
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
  const CY = await imp("data/perf-cycles.js"), GO = await imp("data/perf-goals.js"), OO = await imp("data/one-on-ones.js"), FB = await imp("data/feedback.js"), SR = await imp("data/self-reviews.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.id; };
  const ph = (a, b, c, d, e, f, g, h) => ({ goals: { from: a, to: b }, self: { from: c, to: d }, manager: { from: e, to: f }, results: { from: g, to: h } });
  const shared = { scale: CY.DEFAULT_SCALE, competencies: CY.DEFAULT_COMPETENCIES };
  const cycle = (f, w) => { const id = must(CY.saveCycle(PRIYA, { ...shared, ...f }), w); must(CY.openCycle(PRIYA, id), `${w} open`); return id; };
  NOW = at("2026-07-01", 10);
  const ENG = cycle({ name: "Engineering, October to March", audience: "ENG", start: "2026-10-01", end: "2027-03-31", phases: ph("2026-12-01", "2026-12-20", "2027-01-04", "2027-01-15", "2027-01-18", "2027-01-29", "2027-02-01", "2027-02-05") }, "eng");
  const FIN = cycle({ name: "Finance, July to December", audience: "FIN", start: "2026-07-01", end: "2026-12-31", phases: ph("2026-07-01", "2026-07-20", "2026-12-07", "2026-12-15", "2026-12-16", "2026-12-22", "2026-12-23", "2026-12-31") }, "fin");
  const num = (target, unit) => ({ kind: "number", target, unit });
  const goal = (who, f, w) => must(GO.createGoal(who, { type: "individual", description: "", alignedTo: null, ...f }), w);
  const agreed = (who, boss, f, w) => { const id = goal(who, f, w); must(GO.sendGoal(who, id), `${w} send`); must(GO.decideGoal(boss, id, "approve"), `${w} approve`); return id; };
  const F1 = agreed(MEERA, KABIR, { title: "Close the books in four days", weight: 60, measure: num(6, "months"), startOn: "2026-07-01", dueOn: "2026-12-31" }, "f1");
  const F2 = agreed(MEERA, KABIR, { title: "Move vendor bills online", weight: 40, measure: { kind: "milestone" }, startOn: "2026-07-01", dueOn: "2026-12-31" }, "f2");
  NOW = at("2026-12-01", 10);
  must(GO.addProgress(MEERA, F1, { value: 5, on: "2026-12-01", note: "November closed on time" }), "f1 progress");
  const CO = goal(PRIYA, { type: "company", cycleId: ENG, title: "Grow yearly revenue by a fifth", measure: num(20, "percent"), startOn: "2026-10-01", dueOn: "2027-03-31" }, "co");
  const TM = goal(SNEHA, { type: "team", title: "Ship the billing rebuild", alignedTo: CO, measure: { kind: "rating" }, startOn: "2026-10-01", dueOn: "2027-02-28" }, "tm");
  const half = { startOn: "2026-10-01", dueOn: "2026-12-31" };
  const R1 = agreed(ROHAN, SNEHA, { ...half, title: "Close forty support tickets", description: "The oldest ones first.", weight: 40, measure: num(40, "tickets"), alignedTo: TM }, "r1");
  const R2 = agreed(ROHAN, SNEHA, { ...half, title: "Cover the payment code with tests", weight: 30, measure: num(100, "percent"), alignedTo: TM }, "r2");
  const R3 = agreed(ROHAN, SNEHA, { ...half, title: "Mentor the new engineer", weight: 30, measure: { kind: "rating" } }, "r3");
  must(GO.addProgress(ROHAN, R1, { value: 34, on: "2026-12-01", note: "Two left from last month", says: "on-track" }), "r1p"); must(GO.addProgress(ROHAN, R2, { value: 60, on: "2026-12-01" }), "r2p"); must(GO.addProgress(ROHAN, R3, { value: 15, on: "2026-12-01", says: "on-track" }), "r3p");
  must(GO.addGoalComment(SNEHA, R1, "Good pace, keep the notes short"), "comment");
  const A1 = goal(ARJUN, { title: "Write the deployment guide", description: "So anyone can release.", weight: 50, measure: { kind: "milestone" }, startOn: "2026-12-01", dueOn: "2027-03-31", alignedTo: TM }, "a1"); must(GO.sendGoal(ARJUN, A1), "a1 send");
  const A2 = goal(ARJUN, { title: "Learn database tuning", weight: 20, measure: { kind: "rating" }, startOn: "2026-12-01", dueOn: "2027-03-31" }, "a2");
  const O1 = must(OO.planOneOnOne(SNEHA, { withId: ROHAN, on: "2026-12-01", cadence: "weekly" }), "o1");
  must(OO.saveNotes(SNEHA, O1, "We move releases to Fridays."), "notes"); must(OO.addAction(SNEHA, O1, { title: "Book the testing course", ownerId: ROHAN, due: "2026-12-08" }), "action");
  must(OO.savePrivateNote(SNEHA, O1, "Seems tired, look at the load"), "private"); must(OO.markHeld(SNEHA, O1), "held");
  const O2 = must(OO.planOneOnOne(ROHAN, { withId: SNEHA, on: VIEW }), "o2"); must(OO.addAgenda(ROHAN, O2, "My training plan"), "agenda");
  const say = (who, f, w) => { NOW += 60000; return must(FB.giveFeedback(who, { kind: "praise", tag: "Teamwork", visibility: "person", ...f }), w); };
  NOW = at("2026-12-10", 10);
  const B1 = say(ARJUN, { to: ROHAN, kind: "constructive", tag: "Communication", text: "Please answer reviews a little sooner" }, "b1");
  const B2 = say(KABIR, { to: ROHAN, visibility: "manager", text: "Thank you for fixing the pay file so fast" }, "b2");
  const B3 = say(ANANYA, { to: ROHAN, visibility: "public", text: "Rohan stayed with our customer until it worked" }, "b3");
  const B4 = say(PRIYA, { to: ARJUN, visibility: "public", tag: "Ownership", text: "Arjun kept the release calm and on time" }, "b4");
  must(FB.askForFeedback(ANANYA, { to: ARJUN, about: "My product demo on Monday" }), "ask");
  const answers = { competencies: Object.fromEntries(CY.DEFAULT_COMPETENCIES.map((c, i) => [c.id, { rating: 3 + (i % 2), comment: i ? "" : "Careful and steady work" }])), goals: { [F1]: { rating: 4, comment: "Five of six months" }, [F2]: { rating: 3, comment: "" } }, overall: "A steady half year for me", grow: "Forecasting" };
  must(SR.submitSelfReview(MEERA, answers), "submit"); must(SR.askReopen(MEERA, FIN, "I left out the audit work"), "reopen");
  const all = Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:")));
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: all, info: { ENG, FIN, F1, F2, CO, TM, R1, R2, R3, A1, A2, O1, O2, B1, B2, B3, B4 } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "AGCOFSBRKXZ";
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
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], sales: ["Ananya Iyer", ANANYA], rep: ["Rohan Gupta", ROHAN], acc: ["Meera Joshi", MEERA] };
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
const PERF = "performance/performance.html", INBOX = "requests/approvals-inbox.html", PROFILE = "users/user-profile.html", REP = "reports/reports.html", EMPDASH = "dashboard/employee.html";
async function make(who, { width = 1280, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("pm1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("pm1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("collapsed"));
  }, [theme, FX.store]);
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
const sidebarLinks = (t) => t.evaluate(() => [...document.querySelectorAll(".nav__item")].map((a) => a.textContent.trim()));
const where = (t) => new URL(t.url()).pathname.replace("/pages/", "");
const main = (t) => t.evaluate(() => document.querySelector("main").innerText);
const html = (t) => t.evaluate(() => document.body.innerHTML);
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const attrs = (t, sel, a) => t.evaluate(([s, a]) => [...document.querySelectorAll(s)].map((e) => e.getAttribute(a)), [sel, a]);
const clip = async (t, sel) => { await t.click(sel, { timeout: 8000 }); await sleep(t, 450); };
const yes = async (t) => { await t.locator('[role="alertdialog"] button').last().click(); await sleep(t, 500); };
const openBell = async (t) => { await t.click(".topbar__icon-btn--dot"); await sleep(t, 400); };
const tabs = (t) => texts(t, '.perf-tabs [role="tab"]');
const listOf = async (t, key) => (await store(t, key)).list;
const goalOf = async (t, id) => (await listOf(t, "perf-goals")).find((g) => g.id === id);
const search = async (t, q) => { const box = t.locator('.topbar__search input[type="search"]'); await box.click(); await box.fill(q); await sleep(t, 500); return t.evaluate(() => document.querySelector("#search-results")?.innerText ?? ""); };
const pdfFile = (name, size = 3000) => { const b = Buffer.alloc(size, 0x20); b.write("%PDF-1.4"); return { name, mimeType: "application/pdf", buffer: b }; };
const health = (t, id) => t.locator(`[data-goal="${id}"] [data-health]`).first().getAttribute("data-health");

if (ONLY.includes("A")) {
  console.log("\n--- A. Access ---");
  let n = await make("emp"); await go(n, PERF);
  check("A1", "Performance is in everyone's sidebar, with no back link and no breadcrumb", (await sidebarLinks(n.t)).includes("Performance") && (await n.t.locator(".ds-back, .ds-breadcrumb").count()) === 0 && /Engineering, October to March/.test(await main(n.t)));
  check("A2", "an employee has only My performance: no team, no cycles", (await tabs(n.t)).length === 0);
  await go(n, PERF, "?tab=cycles");
  check("A3", "asking for Cycles by address gives their own page", (await n.t.locator("#cycles, #cycle-people").count()) === 0 && (await n.t.locator("#my-goals").count()) === 1);
  await go(n, PERF, `?goal=${I.R1}`);
  const a = await html(n.t);
  check("A4", "a peer's goal by address shows nothing of it", /isn't shared with you/.test(a) && !/forty support tickets|Two left|keep the notes short/.test(a));
  await go(n, PERF, `?section=ones&one=${I.O1}`);
  const b = await html(n.t);
  check("A5", "a 1:1 of two other people by address shows nothing of it", /isn't yours/.test(b) && !/Fridays|testing course|Seems tired/.test(b));
  await n.ctx.close();
  n = await make("mgr"); await go(n, PERF);
  check("A6", "a manager has My team too, HR Cycles", j(await tabs(n.t)) === j(["My performance", "My team"]), j(await tabs(n.t)));
  await go(n, PERF, `?tab=team&person=${MEERA}`);
  check("A7", "someone who isn't their direct report shows nothing", /Nothing here for you/.test(await main(n.t)) && !/Meera|books/.test(await main(n.t)));
  await as(n, "hr"); await go(n, PERF, `?tab=cycles&cycle=${I.ENG}`);
  check("A8", "HR has Cycles, with the people of the open cycle", (await tabs(n.t)).includes("Cycles") && /Rohan Gupta/.test(await n.t.locator("#cycle-people").innerText()));
  await n.ctx.close();
}

if (ONLY.includes("G")) {
  console.log("\n--- G. Goals ---");
  let n = await make("rep"); await go(n, PERF);
  check("G1", "the colours are worked out: on track, at risk, behind, each in words", (await health(n.t, I.R1)) === "on-track" && (await health(n.t, I.R2)) === "at-risk" && (await health(n.t, I.R3)) === "behind" && /On track/.test(await main(n.t)) && /At risk/.test(await main(n.t)) && /Behind/.test(await main(n.t)));
  check("G2", "the weights make 100, on a coloured meter", (await n.t.locator("#weight-meter").getAttribute("data-state")) === "exact" && /Weight 100 of 100/.test(await n.t.locator("#weight-meter").innerText()));
  const tree = await n.t.evaluate(([co, tm, r1]) => Boolean(document.querySelector(`#goal-tree [data-goal="${co}"]`)?.closest("li").querySelector(`[data-goal="${tm}"]`)?.closest("li").querySelector(`[data-goal="${r1}"]`)), [I.CO, I.TM, I.R1]);
  check("G3", "the tree hangs their goal under the team's, under the company's, and no colleague's goal", tree && !/deployment guide/.test(await html(n.t)));
  await clip(n.t, `#my-goals > .perf-rows [data-goal="${I.R2}"] .perf-goal__open`); await clip(n.t, "#goal-update");
  await n.t.fill("#update-value", "85"); await n.t.fill("#update-note", "The refunds are covered"); await n.t.setInputFiles("#update-file [data-file-input]", pdfFile("coverage.pdf")); await sleep(n.t, 500);
  await clip(n.t, '#update-modal button[type="submit"]');
  const g = await goalOf(n.t, I.R2);
  check("G4", "progress with a note and a file; the colour follows and isn't stored", g.updates.length === 2 && g.updates[1].value === 85 && g.updates[1].attachment?.name === "coverage.pdf" && !("health" in g) && !("percent" in g) && /On track/.test(await n.t.locator("#goal-modal").innerText()) && /coverage\.pdf/.test(await n.t.locator("#goal-updates").innerText()));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 400);
  check("G5", "Escape closes the goal with no question, and the address is clean", (await n.t.locator("#goal-modal").count()) === 0 && !n.t.url().includes("goal="));
  await n.ctx.close();

  n = await make("emp"); await go(n, PERF);
  check("G6", "70 of 100: the meter says what is left", (await n.t.locator("#weight-meter").getAttribute("data-state")) === "under" && /30 left to give/.test(await n.t.locator("#weight-meter").innerText()));
  await clip(n.t, "#goal-new"); await clip(n.t, '#goal-form-modal button[type="submit"]');
  check("G7", "an empty goal says what is missing at the field", (await n.t.evaluate(() => document.activeElement?.id)) === "goal-title" && /Give it a title/.test(await n.t.locator("#goal-form-modal").innerText()));
  await n.t.fill("#goal-title", "Cut the build time"); await n.t.fill("#goal-weight", "40"); await n.t.fill("#goal-target", "5"); await n.t.fill("#goal-unit", "minutes"); await n.t.selectOption("#goal-alignedTo", I.TM);
  await clip(n.t, "#goal-save-send");
  const made = (await listOf(n.t, "perf-goals")).at(-1);
  check("G8", "saved and sent: it waits, and opens", made.ownerId === ARJUN && made.status === "waiting" && made.weight === 40 && made.alignedTo === I.TM && /Waiting for approval/.test(await n.t.locator("#goal-modal").innerText()));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 400);
  check("G9", "over 100 is a warning, not a block", (await n.t.locator("#weight-meter").getAttribute("data-state")) === "over" && /10 over 100/.test(await n.t.locator("#weight-meter").innerText()));
  check("G10", "nobody approves their own goal: no button", await (async () => { await clip(n.t, `[data-goal="${made.id}"] .perf-goal__open`); return (await n.t.locator("#goal-approve").count()) === 0; })());

  await as(n, "mgr"); await go(n, PERF, `?goal=${I.A1}`);
  check("G11", "the manager can approve, ask for changes or suggest one", (await n.t.locator("#goal-approve, #goal-ask, #goal-suggest").count()) === 3);
  await clip(n.t, "#goal-ask"); await clip(n.t, '#goal-words-modal button[type="submit"]');
  const still = (await goalOf(n.t, I.A1)).status;
  await n.t.fill("#goal-words", "Add the rollback steps"); await clip(n.t, '#goal-words-modal button[type="submit"]');
  check("G12", "asking for changes needs words; then it is back with the person", still === "waiting" && (await goalOf(n.t, I.A1)).status === "draft");
  await go(n, PERF, `?goal=${made.id}`); await clip(n.t, "#goal-suggest");
  await n.t.fill("#goal-weight", "30"); await n.t.fill("#goal-why", "So your weights make 100"); await clip(n.t, '#goal-form-modal button[type="submit"]');
  const p = await goalOf(n.t, made.id);
  check("G13", "a suggestion is shown as a change, and nothing changes yet", p.weight === 40 && p.proposal?.values.weight === 30 && /suggests a change/.test(await n.t.locator("#goal-proposal").innerText()) && (await n.t.locator("#goal-approve").count()) === 0);
  await go(n, PERF, "?tab=team");
  check("G14", "My team: each person with their colours; a draft never sent isn't there", /Rohan Gupta/.test(await main(n.t)) && /1\s*Behind/.test(await n.t.locator(`[data-member="${ROHAN}"]`).innerText()) && !/database tuning/.test(await html(n.t)));
  await as(n, "emp"); await go(n, PERF);
  check("G15", "the person sees what needs them on the rows", /your answer is needed/.test(await n.t.locator(`#my-goals > .perf-rows [data-goal="${made.id}"]`).innerText()) && /changes asked/.test(await n.t.locator(`#my-goals > .perf-rows [data-goal="${I.A1}"]`).innerText()));
  await clip(n.t, `#my-goals > .perf-rows [data-goal="${made.id}"] .perf-goal__open`); await clip(n.t, "#goal-agree");
  const ok = await goalOf(n.t, made.id);
  check("G16", "they agree: approved as changed, both steps in the history", ok.status === "approved" && ok.weight === 30 && ok.decidedBy === SNEHA && j(ok.history.slice(-2).map((h) => h.what)) === j(["change-suggested", "change-agreed"]));
  await n.ctx.close();

  n = await make("acc"); await go(n, PERF);
  check("G17", "after goal setting closed the person has no Add and no Change, and is told why", (await n.t.locator("#goal-new").count()) === 0 && /closed on 20 Jul 2026/.test(await main(n.t)) && await (async () => { await clip(n.t, `[data-goal="${I.F1}"] .perf-goal__open`); return (await n.t.locator("#goal-edit, #goal-change, #goal-drop").count()) === 0; })());
  await as(n, "fin"); await go(n, PERF, `?goal=${I.F1}`); await clip(n.t, "#goal-change");
  await n.t.fill("#goal-weight", "70"); await n.t.fill("#goal-why", "It matters more now"); await clip(n.t, '#goal-form-modal button[type="submit"]');
  const over = /can't pass 100/.test(await n.t.locator("#goal-form-modal").innerText());
  await n.t.fill("#goal-weight", "55"); await clip(n.t, '#goal-form-modal button[type="submit"]');
  const ch = await goalOf(n.t, I.F1);
  check("G18", "their manager changes it with a reason; past 100 is refused", over && ch.weight === 55 && ch.history.at(-1).what === "changed-after-close" && ch.history.at(-1).note === "It matters more now");
  await n.ctx.close();
}

if (ONLY.includes("C")) {
  console.log("\n--- C. Cycles ---");
  let n = await make("hr"); await go(n, PERF, "?tab=cycles");
  await clip(n.t, "#cycle-new"); await n.t.fill("#cycle-name", "Everyone, first half"); await n.t.fill("#cycle-scale-5", "Exceptional");
  await n.t.fill("#cycle-goals-from", "2026-12-01"); await clip(n.t, '#cycle-modal button[type="submit"]');
  check("C1", "a phase outside the cycle is refused at its field", (await n.t.evaluate(() => document.activeElement?.id)) === "cycle-goals-from" && /can't start before the cycle/.test(await n.t.locator("#cycle-modal").innerText()));
  await n.t.fill("#cycle-goals-from", VIEW); await clip(n.t, "#cycle-competency-add"); await n.t.fill("#cycle-competency-6", "Customer focus"); await clip(n.t, '#cycle-modal button[type="submit"]');
  const c = (await listOf(n.t, "perf-cycles")).at(-1);
  check("C2", "saved as a draft with the new label and a seventh competency", c.status === "draft" && c.scale[4].label === "Exceptional" && c.competencies.length === 7 && c.audience === "everyone");
  await clip(n.t, `[data-open-cycle="${c.id}"]`); await yes(n.t);
  check("C3", "opening it is refused while the same people are in another open cycle", (await listOf(n.t, "perf-cycles")).find((x) => x.id === c.id).status === "draft" && /already open/.test(await body(n.t)));
  await clip(n.t, `button[aria-label="Change Everyone, first half"]`); await n.t.selectOption("#cycle-audience", "SAL"); await clip(n.t, '#cycle-modal button[type="submit"]');
  await clip(n.t, `[data-open-cycle="${c.id}"]`); await yes(n.t);
  check("C4", "for a department nobody else covers it opens", (await listOf(n.t, "perf-cycles")).find((x) => x.id === c.id).status === "open");
  await clip(n.t, `button[aria-label="Change Everyone, first half"]`);
  check("C5", "an open one: who is included and the competencies are fixed", await n.t.locator("#cycle-audience").isDisabled() && await n.t.locator("#cycle-competency-0").isDisabled() && !(await n.t.locator("#cycle-end").isDisabled()));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 400);
  await clip(n.t, "#company-goal-new"); await n.t.fill("#goal-title", "Win ten new customers"); await n.t.fill("#goal-target", "10"); await n.t.fill("#goal-unit", "customers"); await clip(n.t, '#goal-form-modal button[type="submit"]');
  const g = (await listOf(n.t, "perf-goals")).at(-1);
  check("C6", "a company goal is published in the cycle that is open on the page", g.type === "company" && g.status === "approved" && g.weight === null);
  await clip(n.t, `[data-cycle="${I.FIN}"] .perf-goal__open`);
  const people = await n.t.locator("#cycle-people").innerText();
  check("C7", "who is where: goals approved, self-review, last 1:1; only the cycle's people", /Meera Joshi/.test(people) && /2 of 2/.test(people) && /Asks to reopen/.test(people) && !/Rohan/.test(people), people);
  await clip(n.t, `[data-close-cycle="${I.FIN}"]`); await yes(n.t);
  check("C8", "closed: no Change and no Close any more", (await listOf(n.t, "perf-cycles")).find((x) => x.id === I.FIN).status === "closed" && (await n.t.locator(`[data-cycle="${I.FIN}"] .ds-btn`).count()) === 0);
  await as(n, "acc"); await go(n, PERF, `?goal=${I.F1}`);
  check("C9", "a goal in a closed cycle can only be read", /Close the books/.test(await n.t.locator("#goal-modal").innerText()) && (await n.t.locator("#goal-actions, #goal-comment").count()) === 0);
  await n.ctx.close();
}

if (ONLY.includes("O")) {
  console.log("\n--- O. 1:1s ---");
  let n = await make("mgr"); await go(n, PERF, "?section=ones");
  check("O1", "the manager is told who is due", /Rohan Gupta \(last on 1 Dec 2026\)/.test(await n.t.locator("#one-due").innerText()));
  await clip(n.t, `[data-one="${I.O2}"] .perf-goal__open`);
  check("O2", "the report's agenda item is there, and can't be taken off by the manager", /My training plan/.test(await n.t.locator("#one-agenda").innerText()) && (await n.t.locator("#one-agenda .perf-file").count()) === 0);
  await n.t.fill("#one-agenda-text", "The release plan"); await n.t.keyboard.press("Enter"); await sleep(n.t, 400);
  await n.t.fill("#one-notes", "Rohan joins the testing group"); await clip(n.t, "#one-notes-save");
  await n.t.fill("#one-private-text", "Ready for a lead role soon"); await clip(n.t, "#one-private-text-save");
  await n.t.fill("#action-title", "Share the release notes"); await n.t.selectOption("#action-ownerId", SNEHA); await clip(n.t, '#one-actions form button[type="submit"]' /* POLISH-1 (T): the date field has its own button */);
  const rec = (await listOf(n.t, "perf-oneonones")).find((x) => x.id === I.O2), box = await store(n.t, `perf-private:${SNEHA}`);
  check("O3", "agenda, shared notes and an action are saved", rec.agenda.length === 2 && rec.notes === "Rohan joins the testing group" && rec.actions[0]?.ownerId === SNEHA);
  check("O4", "the private note is in her own box, not in the shared record", box.notes[I.O2].text === "Ready for a lead role soon" && !j(rec).includes("lead role"));
  check("O5", "the next one is offered in a week, as they chose", (await n.t.inputValue("#one-next")) === "2026-12-18");
  await clip(n.t, "#one-held");
  const after = await listOf(n.t, "perf-oneonones");
  check("O6", "held, and the next one is planned", after.find((x) => x.id === I.O2).status === "held" && after.at(-1).on === "2026-12-18" && after.at(-1).status === "planned");
  await as(n, "rep"); await go(n, PERF, `?section=ones&one=${I.O2}`);
  const r = await html(n.t);
  check("O7", "the report reads the notes and the action, never the private note", /joins the testing group/.test(r) && /Share the release notes/.test(r) && !/lead role|Seems tired/.test(r) && (await n.t.inputValue("#one-private-text")) === "");
  await as(n, "hr"); await go(n, PERF, `?tab=cycles&cycle=${I.ENG}`);
  const h = await n.t.locator("#cycle-people").innerText(), hh = await html(n.t);
  check("O8", "HR sees the day and nothing else", /11 Dec 2026/.test(h) && !/Fridays|testing group|lead role|training plan/.test(hh));
  await go(n, PERF, `?section=ones&one=${I.O2}`);
  check("O9", "HR opening it by address gets nothing", /isn't yours/.test(await main(n.t)) && !/testing group|lead role/.test(await html(n.t)));
  await n.ctx.close();
}

if (ONLY.includes("F")) {
  console.log("\n--- F. Feedback ---");
  let n = await make("rep"); await go(n, PERF, "?section=feedback");
  const a = await n.t.locator("#feedback-received").innerText();
  check("F1", "the receiver reads all three, with the givers' names and who else can read them", /From Arjun Kapoor/.test(a) && /From Kabir Shah/.test(a) && /Only you/.test(a) && /You and your manager/i.test(a) && /New/.test(a), a);
  check("F2", "reading them makes them read", (await listOf(n.t, "perf-feedback")).filter((f) => f.to === ROHAN).every((f) => f.readAt));
  await as(n, "mgr"); await go(n, PERF, "?tab=team");
  const b = await html(n.t);
  check("F3", "the manager reads only what was shared with them", /fixing the pay file/.test(b) && !/answer reviews|a little sooner/.test(b));
  await as(n, "hr"); await go(n, PERF, `?tab=cycles&person=${ROHAN}`);
  const c = await html(n.t);
  check("F4", "HR reads neither, nor who wrote them", !/pay file|a little sooner/.test(c) && /Rohan Gupta/.test(c));
  await go(n, "dashboard/hr.html");
  const card = await n.t.locator("#dash-recognition").innerText();
  check("F5", "public praise is on every dashboard's Recognition card, the newest first", /Arjun Kapoor/.test(card) && /Rohan Gupta/.test(card) && card.indexOf("Arjun Kapoor") < card.indexOf("Rohan Gupta") && !/sooner|pay file/.test(card), card);
  await openBell(n.t);
  check("F6", "the bell doesn't list the praise", !/stayed with our customer|kept the release calm/.test(await n.t.locator("#bell-panel").innerText()));
  await as(n, "emp"); await go(n, EMPDASH); await openBell(n.t);
  const bell = await n.t.locator("#bell-perf").innerText();
  check("F7", "the person it is about gets a count, not the words", /1 new piece of feedback/.test(bell) && /1 colleague asks for your feedback/.test(bell) && !/calm|demo/.test(bell), bell);
  await go(n, PERF, "?section=feedback"); await clip(n.t, `[data-hide="${I.B4}"]`);
  await go(n, EMPDASH);
  check("F8", "they hide it: it is off the card for everyone", !/kept the release calm/.test(await n.t.locator("#dash-recognition").innerText()) && (await listOf(n.t, "perf-feedback")).find((f) => f.id === I.B4).hidden === true);
  await go(n, PERF, "?section=feedback"); await clip(n.t, '#feedback-waiting button[aria-label="Answer Ananya Iyer"]');
  await n.t.selectOption("#feedback-kind", "constructive");
  check("F9", "constructive feedback has no public choice", (await n.t.locator('#feedback-visibility input[value="public"]').count()) === 0 && (await n.t.locator("#feedback-visibility input").count()) >= 1);
  await n.t.selectOption("#feedback-tag", "Communication"); await n.t.fill("#feedback-text", "The demo was clear; leave time for questions."); await clip(n.t, '#feedback-modal button[type="submit"]');
  const last = (await listOf(n.t, "perf-feedback")).at(-1), req = (await listOf(n.t, "perf-feedback-requests"))[0];
  check("F10", "an answer goes to the one who asked, and the request is answered", last.to === ANANYA && last.visibility === "person" && req.status === "answered");
  await clip(n.t, "#feedback-ask"); await n.t.selectOption("#ask-to", SNEHA); await n.t.fill("#ask-about", "My first code review"); await clip(n.t, '#ask-modal button[type="submit"]');
  await n.t.getByRole("radio", { name: "Requests" }).click(); await sleep(n.t, 300);
  check("F11", "asking a colleague: it waits in Requests", /Sneha Rao/.test(await n.t.locator("#feedback-asked").innerText()) && /Waiting/.test(await n.t.locator("#feedback-asked").innerText()));
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. The self-review ---");
  let n = await make("fin"); await go(n, PERF, "?section=review");
  check("S1", "in the phase the form has the six competencies and both texts", (await n.t.locator("#review-competencies .perf-rate").count()) === 6 && (await n.t.locator("#review-overall, #review-grow").count()) === 2 && /0 of 8 parts done/.test(await main(n.t)));
  await n.t.locator('#review-competencies-quality input[value="4"]').check(); await n.t.fill("#review-overall", "My draft words only"); await clip(n.t, "#review-save");
  await clip(n.t, "#review-submit"); await yes(n.t);
  const d = (await listOf(n.t, "perf-self-reviews")).find((r) => r.userId === KABIR);
  check("S2", "a draft is saved; submitting an unfinished one says what is missing", d.status === "draft" && d.overall === "My draft words only" && /choose a rating/.test(await main(n.t)));
  await as(n, "admin"); await go(n, PERF, `?tab=team&person=${KABIR}`);
  check("S3", "the manager sees Draft and none of the words", /Draft/.test(await n.t.locator("#person-review").innerText()) && !/draft words/.test(await html(n.t)));
  await as(n, "fin"); await go(n, PERF, "?section=review");
  for (const k of ["ownership", "teamwork", "communication", "problem-solving", "learning"]) await n.t.locator(`#review-competencies-${k} input[value="3"]`).check();
  await n.t.fill("#review-grow", "Running bigger projects"); await clip(n.t, "#review-submit"); await yes(n.t);
  check("S4", "submitted: it is locked", (await listOf(n.t, "perf-self-reviews")).find((r) => r.userId === KABIR).status === "submitted" && (await n.t.locator("#review-form").count()) === 0 && /Submitted on 11 Dec 2026/.test(await main(n.t)));
  await as(n, "admin"); await go(n, PERF, `?tab=team&person=${KABIR}`);
  check("S5", "now the manager reads it", /draft words only/.test(await main(n.t)) && /Running bigger projects/.test(await main(n.t)));
  await as(n, "hr"); await go(n, PERF, `?tab=cycles&person=${KABIR}`);
  check("S6", "HR sees that it is done, not what it says", /Submitted/.test(await n.t.locator("#person-review").innerText()) && !/draft words|bigger projects/.test(await html(n.t)));
  await as(n, "acc"); await go(n, PERF, "?section=review");
  check("S7", "the one who asked to reopen sees that it is asked", /Asked to reopen/.test(await main(n.t)) && (await n.t.locator("#review-ask").count()) === 0);
  await as(n, "fin"); await go(n, PERF, `?tab=team&person=${MEERA}`);
  check("S8", "the manager sees the reason and the answers", /left out the audit work/.test(await n.t.locator("#reopen-ask").innerText()) && /A steady half year for me/.test(await main(n.t)));
  await clip(n.t, "#reopen-allow");
  check("S9", "allowed: the answers are the person's alone again", (await listOf(n.t, "perf-self-reviews")).find((r) => r.userId === MEERA).status === "draft" && !/steady half year/.test(await html(n.t)));
  await as(n, "acc"); await go(n, PERF, "?section=review");
  check("S10", "and the person can write again, with the old answers in place", (await n.t.inputValue("#review-overall")) === "A steady half year for me" && /Reopened for you/.test(await main(n.t)));
  await as(n, "emp"); await go(n, PERF, "?section=review");
  check("S11", "before the phase: when it opens", /4 Jan 2027/.test(await main(n.t)) && (await n.t.locator("#review-form").count()) === 0);
  await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. The bell, the inbox, the card ---");
  let n = await make("mgr"); await go(n, EMPDASH); await openBell(n.t);
  const rows = await n.t.locator('#bell-panel [data-card="goals"]').allInnerTexts();
  check("B1", "the goal waiting for the manager is in the bell once", rows.length === 1 && /Write the deployment guide/.test(rows[0]), j(rows));
  await clip(n.t, '#bell-panel [data-card="goals"]');
  const card = await n.t.locator("#approval-card").innerText();
  check("B2", "its card opens the goal; no approve or reject there", /Arjun Kapoor/.test(card) && (await n.t.locator("#card-goal-open").getAttribute("href")).includes(I.A1) && !/Approve|Reject/.test(card), card);
  await go(n, INBOX);
  const row = n.t.locator(`tr[data-goal="${I.A1}"]`);
  check("B3", "the inbox has it with an Open button", (await row.count()) === 1 && /Open/.test(await row.innerText()) && !/Approve|Reject/.test(await row.innerText()));
  await row.locator("a", { hasText: "Open" }).click(); await sleep(n.t, 800);
  await clip(n.t, "#goal-approve");
  check("B4", "which opens the goal, where it is approved", where(n.t) === PERF && (await goalOf(n.t, I.A1)).status === "approved");
  await go(n, INBOX);
  check("B5", "and it is gone from the inbox", (await n.t.locator(`tr[data-goal="${I.A1}"]`).count()) === 0);
  await as(n, "fin"); await go(n, INBOX);
  const rr = n.t.locator("tr[data-review]");
  check("B6", "the self-review to reopen is in its manager's inbox, not HR's", (await rr.count()) === 1 && /Meera Joshi/.test(await rr.innerText()) && await (async () => { await as(n, "hr"); await go(n, INBOX); return (await n.t.locator("tr[data-review], tr[data-goal]").count()) === 0; })());
  await n.ctx.close();
  n = await make("rep"); await go(n, EMPDASH);
  const label = await n.t.locator(".topbar__icon-btn--dot").getAttribute("aria-label");
  check("B7", "the bell counts what is new in performance", /3 new in performance/.test(label), label);
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Reports, search, profile, reminders ---");
  let n = await make("mgr"); await go(n, REP, "?id=goal-progress");
  const t = await n.t.locator("#rep-table").innerText();
  check("R1", "Goal progress by team: the manager's two people, counts and dots, no goal's words", (await n.t.locator("#rep-table tbody tr").count()) === 2 && /Rohan Gupta/.test(t) && (await n.t.locator("#rep-table .rep-tone").count()) === 3 && !/tickets|payment|Mentor|deployment/.test(t), t);
  await go(n, REP, "?id=self-review-completion");
  check("R2", "Self-review completion isn't a manager's", (await n.t.locator("#rep-table").count()) === 0);
  await go(n, EMPDASH);
  check("R3", "the manager is reminded of the 1:1", /1:1 with Rohan Gupta is due/.test(await main(n.t)));
  check("R4", "the search finds nobody else's goal", !/support tickets/.test(await search(n.t, "support tickets")));
  await go(n, PROFILE, `?id=${ROHAN}`);
  check("R5", "the report's profile has the goals in numbers, with the way to Performance", /3 goals, weight 100 of 100/.test(await n.t.locator("#profile-goals").innerText()) && !/support tickets/.test(await n.t.locator("#profile-goals").innerText()));
  await n.ctx.close();
  n = await make("hr"); await go(n, REP, "?id=self-review-completion");
  const s = await n.t.locator("#rep-table").innerText();
  check("R6", "Self-review completion: by cycle and department, no content", /Finance, July to December/.test(s) && /Engineering/.test(s) && !/steady|audit|Meera/.test(s), s);
  await go(n, REP, "?id=oneonone-cadence");
  const o = await n.t.locator("#rep-table").innerText();
  check("R7", "1:1 cadence for HR: departments, no names", /Engineering/.test(o) && !/Rohan|Sneha|Arjun/.test(o), o);
  await n.ctx.close();
  n = await make("rep"); await go(n, EMPDASH);
  check("R8", "the search finds their own goal and opens it", /Close forty support tickets/.test(await search(n.t, "forty support")) && await (async () => { await n.t.locator("#search-results a", { hasText: "forty support" }).first().click(); await sleep(n.t, 900); return /forty support/.test(await n.t.locator("#goal-modal").innerText()); })());
  await n.ctx.close();
  n = await make("acc"); await go(n, EMPDASH);
  check("R9", "someone who has submitted isn't reminded", !/self-review is due/.test(await main(n.t)));
  await as(n, "fin"); await go(n, EMPDASH); await openBell(n.t);
  check("R10", "someone who hasn't is, in the bell too", /Your self-review is due in 4 days/.test(await body(n.t)));
  await n.ctx.close();
}

if (ONLY.includes("K")) {
  console.log("\n--- K. Keyboard and phone ---");
  let n = await make("mgr"); await go(n, PERF);
  await n.t.locator('.perf-tabs [role="tab"]').first().focus(); await n.t.keyboard.press("ArrowRight"); await sleep(n.t, 400);
  check("K1", "the arrow keys move between the tabs", /tab=team/.test(n.t.url()) && (await n.t.locator("#my-team").count()) === 1);
  await go(n, PERF, "?section=goals"); await n.t.locator('.perf-sections [role="radio"][aria-checked="true"]').focus(); await n.t.keyboard.press("End"); await sleep(n.t, 400);
  check("K2", "and between the sections", (await n.t.locator("#feedback").count()) === 1);
  await go(n, PERF, "?tab=team");
  const opener = n.t.locator(`#team-goals [data-goal="${I.TM}"] .perf-goal__open`); await opener.focus(); await n.t.keyboard.press("Enter"); await sleep(n.t, 500);
  const inside = await n.t.evaluate(() => Boolean(document.activeElement?.closest("#goal-modal")));
  for (let i = 0; i < 12; i += 1) await n.t.keyboard.press("Tab");
  const kept = await n.t.evaluate(() => Boolean(document.activeElement?.closest("#goal-modal")));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 500);
  check("K3", "a goal opens with Enter, keeps the focus, closes with Escape and gives the focus back", inside && kept && (await n.t.evaluate((id) => document.activeElement?.closest("[data-goal]")?.dataset.goal === id, I.TM)));
  await go(n, PERF, `?section=ones&one=${I.O2}`); await n.t.fill("#one-private-text", "Half typed"); await go(n, PERF, "?section=ones");
  check("K4", "words that weren't saved aren't stored", !j(await store(n.t, `perf-private:${SNEHA}`)).includes("Half typed"));
  await n.ctx.close();
  n = await make("fin"); await go(n, PERF, "?section=review");
  await n.t.locator('#review-competencies-quality input[value="1"]').focus(); await n.t.keyboard.press("ArrowRight"); await n.t.keyboard.press("ArrowRight"); await sleep(n.t, 200);
  check("K5", "a rating is chosen with the arrow keys and said in words", /Meets expectations/.test(await n.t.locator("#review-competencies-quality").innerText()) && (await n.t.locator('#review-competencies-quality input:checked').getAttribute("value")) === "3");
  await n.ctx.close();
  n = await make("rep", { width: 412 }); await go(n, PERF);
  const small = await n.t.evaluate(() => [...document.querySelectorAll("main .ds-btn, main [role=tab], main [role=radio]")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 32).length);
  check("K6", "on a phone: one column, no sideways scroll, buttons big enough", !(await sideways(n.t)) && small === 0 && await n.t.evaluate(() => { const r = document.querySelector("#my-goals .perf-goal").getBoundingClientRect(); return r.right <= window.innerWidth && r.width > 280; }), `${small}`);
  await clip(n.t, `#my-goals > .perf-rows [data-goal="${I.R1}"] .perf-goal__open`);
  check("K7", "a goal on a phone fits the screen", await n.t.evaluate(() => { const r = document.querySelector("#goal-modal .modal__dialog").getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1; }));
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  const snap = async (n, name, full = true) => { await SHOT(n.t, name, full); shots.push([name, !(await sideways(n.t))]); };
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    let n = await make("rep", { width, theme });
    await go(n, EMPDASH); await openBell(n.t); await snap(n, `x-bell-${tag}`, false);
    await go(n, PERF); await snap(n, `x-my-goals-${tag}`);
    await go(n, PERF, `?goal=${I.R1}`); await snap(n, `x-goal-${tag}`, false);
    await clip(n.t, "#goal-update"); await snap(n, `x-update-${tag}`, false);
    await go(n, PERF, "?section=feedback"); await snap(n, `x-feedback-${tag}`);
    await go(n, PERF, "?section=ones"); await snap(n, `x-ones-${tag}`);
    await go(n, PERF, `?section=ones&one=${I.O2}`); await snap(n, `x-one-${tag}`);
    await go(n, EMPDASH); await snap(n, `x-dashboard-${tag}`);
    await n.ctx.close();
    n = await make("emp", { width, theme });
    await go(n, PERF); await clip(n.t, "#goal-new"); await snap(n, `x-goal-new-${tag}`, false);
    await go(n, PERF, "?section=feedback"); await clip(n.t, "#feedback-give"); await n.t.selectOption("#feedback-to", ROHAN); await snap(n, `x-feedback-give-${tag}`, false);
    await go(n, PERF, "?section=review"); await snap(n, `x-review-early-${tag}`);
    await n.ctx.close();
    n = await make("mgr", { width, theme });
    await go(n, PERF, "?tab=team"); await snap(n, `x-team-${tag}`);
    await go(n, PERF, `?tab=team&person=${ROHAN}`); await snap(n, `x-person-${tag}`);
    await go(n, PERF, `?goal=${I.A1}`); await snap(n, `x-goal-decide-${tag}`, false);
    await clip(n.t, "#goal-suggest"); await n.t.fill("#goal-weight", "40"); await n.t.fill("#goal-why", "Leave room for the tests goal"); await clip(n.t, '#goal-form-modal button[type="submit"]'); await snap(n, `x-suggested-${tag}`, false);
    await go(n, PROFILE, `?id=${ROHAN}`); await snap(n, `x-profile-${tag}`);
    await go(n, REP, "?id=goal-progress"); await snap(n, `x-report-${tag}`);
    await n.ctx.close();
    n = await make("fin", { width, theme });
    await go(n, PERF, "?section=review"); await n.t.locator('#review-competencies-quality input[value="4"]').check(); await snap(n, `x-review-${tag}`);
    await go(n, PERF, `?tab=team&person=${MEERA}`); await snap(n, `x-reopen-${tag}`);
    await go(n, INBOX); await snap(n, `x-inbox-${tag}`);
    await n.ctx.close();
    n = await make("hr", { width, theme });
    await go(n, PERF, "?tab=cycles"); await snap(n, `x-cycles-${tag}`);
    await clip(n.t, "#cycle-new"); await snap(n, `x-cycle-new-${tag}`, false);
    await go(n, PERF); await snap(n, `x-no-cycle-${tag}`);
    await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 92 && shots.every((s) => s[1]), j(shots.filter((s) => !s[1]).map((s) => s[0])));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\npm1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);