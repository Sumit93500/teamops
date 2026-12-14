// EN1's harness (bundled Chromium, headless): the Recognition and Engagement pages, the dashboard poll card, the bell, the calendar layer and
// the praise form, read by meaning (words, attributes, what the stores hold after a press), never by pixels.
// usage: node en1.mjs <app dist> <repo root> <shots dir>   [ONLY=SQRGEKXZ]
// The data is made by the repo's own data layer in a child process (node en1.mjs --fixture <repo root> <file>) and put in the browser's
// storage before the app loads. Today is Monday 14 December 2026 (IST).
//   S  surveys: waiting in the bell, answering, anonymous in storage, HR's results with bars, table, score and groups, the close-the-loop box
//   Q  polls: the dashboard's one card, voting, counts, a manager's team poll
//   R  recognition: the wall, filters, the most appreciated, the value editor, one place to give praise
//   G  suggestions: an anonymous one with its receipt code, HR's reply, "You said, we did"
//   E  events: RSVP, the calendar layer, HR's draft, publish and cancel
//   K  keyboard and phone
//   X  the review set at 1280 and 412, light and dark; no sideways scroll, text contrast
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-14";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, 0) - 330 * 60000;
  let NOW = at("2026-12-01");
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), SV = await imp("data/surveys.js"), PL = await imp("data/polls.js"), FB = await imp("data/feedback.js"), SG = await imp("data/suggestions.js"), EV = await imp("data/company-events.js"), VA = await imp("data/company-values.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r; };
  const add = (name, department) => must(S.addUser(AARAV, { name, email: `${name.split(" ")[0].toLowerCase()}@northwind.com`, department, designation: "Associate", role: "emp", dateOfJoining: "5 Jan 2026" }), name).record.id;
  const ENG = [AARAV, SNEHA, ROHAN, ARJUN, add("Isha Verma", "ENG"), add("Dev Mehra", "ENG")], SAL = [ANANYA, add("Nitin Roy", "SAL"), add("Farah Khan", "SAL"), add("Omar Sen", "SAL"), add("Jaya Pillai", "SAL")];
  const Q = [{ type: "rating", text: "How was your week?", required: true }, { type: "enps", text: "Would you recommend working here?", required: true }, { type: "yesno", text: "Do you have what you need?" },
    { type: "multi", text: "What would help most?", options: ["Quiet time", "Clearer goals", "Better tools"] }, { type: "text", text: "Anything else?" }];
  const survey = (title, openOn, closeOn, audience = "everyone") => { NOW = at(openOn); const id = must(SV.saveSurvey(PRIYA, { title, intro: "Two minutes, and it is anonymous.", questions: Q, audience, openOn, closeOn }), title).id; must(SV.openSurvey(PRIYA, id), title); return id; };
  const words = ["Meetings are shorter now", "The new laptops help", "Desks are noisy after lunch", "Clearer priorities would help", "Great team this month", "More time to learn", "The build is faster", "Please keep the quiet hour"];
  const answer = (id, people, shift) => people.forEach((u, i) => must(SV.answerSurvey(u, id, { q1: ((i + shift) % 3) + 3, q2: 6 + ((i + shift) % 5), q3: i % 4 ? "yes" : "no", q4: [["Quiet time"], ["Clearer goals"], ["Better tools", "Quiet time"]][i % 3], q5: words[i % words.length] + (i >= words.length ? " too" : "") }), `answer ${u}`));
  const info = {};
  const old = survey("Monthly pulse", "2026-11-02", "2026-11-06");
  NOW = at("2026-11-03"); answer(old, [...ENG, ...SAL], 0);
  NOW = at("2026-12-01");
  info.DONE = survey("Monthly pulse", "2026-12-01", "2026-12-07");
  NOW = at("2026-12-02"); answer(info.DONE, [...ENG, ...SAL, KABIR, PRIYA], 1);
  info.OPEN = (NOW = at("2026-12-14"), survey("How is December going?", "2026-12-14", "2026-12-18"));
  info.ENG = ENG[4];
  const poll = (question, options, audience, by = PRIYA) => must(PL.createPoll(by, { question, options, closeOn: "2026-12-18", audience }), question).id;
  info.LUNCH = poll("Where should the year-end lunch be?", ["Rooftop", "The park", "The cafeteria"], "everyone");
  [SNEHA, ANANYA, KABIR, VIKRAM, ENG[4], ENG[5]].forEach((u, i) => must(PL.votePoll(u, info.LUNCH, `o${(i % 3) + 1}`), "vote"));
  const praise = (from, to, tag, text) => must(FB.giveFeedback(from, { to, kind: "praise", tag, text, visibility: "public" }), "praise");
  NOW = at("2026-11-20"); praise(ARJUN, SNEHA, "Integrity", "Said early that the date would slip, and why.");
  NOW = at("2026-12-09"); praise(ROHAN, SNEHA, "Deliver together", "Stayed late to get the release over the line with us.");
  praise(SNEHA, ROHAN, "Customer first", "Answered a worried customer the same morning."); praise(KABIR, ARJUN, "Teamwork", "Walked me through the report twice."); praise(ANANYA, SNEHA, "Respect", "Listened to every side before deciding.");
  NOW = at("2026-12-10");
  must(SG.sendSuggestion(SNEHA, { category: "workplace", text: "The back stairs light has been out for a week." }), "named");
  info.ANON = must(SG.sendSuggestion(ARJUN, { category: "idea", text: "A quiet hour every afternoon would help.", anonymous: true }), "anon").id;
  must(SG.answerSuggestion(PRIYA, "SG-1", { status: "done", reply: "The light was replaced on Friday.", shared: true }), "answer");
  const event = (f) => { const id = must(EV.saveEvent(PRIYA, { description: "", location: "", audience: "everyone", rsvp: true, capacity: "", ...f }), f.title).id; return id; };
  info.LUNCHEV = event({ title: "Year-end lunch", date: "2026-12-22", start: "13:00", end: "15:00", location: "Rooftop", capacity: 40, description: "Food, a short awards note and no speeches." });
  info.GONE = event({ title: "Design review open day", date: "2026-12-17", start: "10:00", end: "12:00", audience: "ENG" });
  must(EV.publishEvent(PRIYA, info.LUNCHEV), "pub"); must(EV.publishEvent(PRIYA, info.GONE), "pub2");
  must(EV.rsvp(ROHAN, info.GONE, "yes"), "yes gone"); must(EV.rsvp(SNEHA, info.LUNCHEV, "yes"), "yes lunch");
  must(EV.cancelEvent(PRIYA, info.GONE), "cancel");
  event({ title: "Town hall in January", date: "2027-01-08", start: "16:00", end: "17:00" });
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
const ONLY = process.env.ONLY ?? "SQRGEKXZ";
const PORT = process.env.PORT ?? "9992";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-en1.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { hr: ["Priya Nair", PRIYA], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], rep: ["Rohan Gupta", ROHAN], isha: ["Isha Verma", I.ENG] };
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
async function make(who, { width = 1280, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("en1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("en1:seeded", "1");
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

const ENG_PAGE = "engagement/engagement.html", REC = "recognition/recognition.html", DASH = "dashboard/employee.html", CAL = "calendar/calendar.html";
const say = (t, sel) => t.locator(sel).first().innerText();
const eng = (o) => "?" + new URLSearchParams(o).toString();
const modal = (t) => has(t, '[role="dialog"].modal');
const small = async (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => [e.id || e.innerText || e.getAttribute("aria-label"), Math.round(e.getBoundingClientRect().height)]).filter(([, h]) => h < 36), sel);
const answerForm = async (t) => { for (const [q, v] of [["q1", "4"], ["q2", "9"], ["q3", "yes"], ["q4", "Quiet time"]]) await t.locator(`[data-q="${q}"] input[value="${v}"]`).check(); await t.locator('[data-q="q5"] textarea').fill("The quiet hour is working"); };

if (ONLY.includes("S")) {
  console.log("\n--- S. Surveys ---");
  let n = await make("rep");
  await go(n, DASH); await openBell(n.t);
  check("S1", "the bell has one counted line for the open survey", (await texts(n.t, "#bell-surveys li")).join() === "1 survey to answer", await texts(n.t, "#bell-surveys li"));
  await go(n, ENG_PAGE);
  check("S2", "the survey waits on the page, and no HR side is drawn", (await has(n.t, `[data-answer="${I.OPEN}"]`)) && !(await has(n.t, "#manage-surveys")));
  await clip(n.t, `[data-answer="${I.OPEN}"]`);
  check("S3", "the form says it is anonymous", (await say(n.t, "#survey-privacy")).includes("Anonymous"));
  await clip(n.t, '#survey-form button[type="submit"]');
  check("S4", "a required question that is empty is said, and nothing is saved", (await has(n.t, '#survey-form [role="alert"]')) && (await store(n.t, `engagement-answers:${I.OPEN}`)) === null);
  await answerForm(n.t); await clip(n.t, '#survey-form button[type="submit"]');
  const rows = (await store(n.t, `engagement-answers:${I.OPEN}`)).list;
  check("S5", "the answer is stored with no user id, and the person shows as answered", rows.length === 1 && !j(rows).includes(ROHAN) && (await main(n.t)).includes("You answered") && !(await main(n.t)).includes("The quiet hour is working"));
  await n.ctx.close();
  n = await make("hr"); await go(n, ENG_PAGE);
  check("S6", "HR sees the rate only while it is open", (await say(n.t, `[data-rate="${I.OPEN}"]`)).startsWith("0 of ") && !(await has(n.t, `[data-results="${I.OPEN}"]`)));
  await clip(n.t, `[data-results="${I.DONE}"]`);
  const text = await main(n.t);
  check("S7", "results draw bars with a table beside them, the score and the last time", (await has(n.t, ".en-chart .en-bars")) && (await has(n.t, ".en-chart .en-table")) && (await has(n.t, ".en-gauge")) && text.includes("last time"));
  check("S8", "comments are words only: no name, no time", (await texts(n.t, ".en-quotes li > span")).length >= 5 && !(await texts(n.t, ".en-quotes li")).some((x) => /Rohan|Sneha|:\d\d/.test(x)));
  await clip(n.t, ".en-quotes button[data-hide]");
  check("S9", "a hidden comment is gone", (await texts(n.t, ".en-quotes li > span")).length === 12 && (await store(n.t, "engagement-surveys")).list.find((s) => s.id === I.DONE).hidden.length === 1);
  await n.t.selectOption("#res-dim", "departments"); await sleep(n.t);
  check("S10", "the group picker offers only groups of 5 or more", (await texts(n.t, "#res-group option")).every((o) => Number(/\((\d+)\)/.exec(o)?.[1]) >= 5), await texts(n.t, "#res-group option"));
  await n.t.locator("#res-loop").fill("We are trialling a quiet hour from January."); await clip(n.t, '#close-loop button[type="submit"]');
  check("S11", "close the loop is saved", (await store(n.t, "engagement-surveys")).list.find((s) => s.id === I.DONE).closeLoop.includes("quiet hour"));
  await go(n, ENG_PAGE); await clip(n.t, "#survey-new");
  await n.t.locator("#sv-title").fill("Kitchen check"); await n.t.locator("#sv-q0-text").fill("Is the kitchen clean?"); await clip(n.t, '#survey-modal button[type="submit"]');
  check("S12", "HR saves a draft in the editor", (await store(n.t, "engagement-surveys")).list.some((s) => s.title === "Kitchen check" && s.status === "draft"));
  await n.ctx.close();
}

if (ONLY.includes("Q")) {
  console.log("\n--- Q. Polls ---");
  let n = await make("rep"); await go(n, DASH);
  check("Q1", "one poll card on the dashboard", (await n.t.locator("#dash-poll").count()) === 1 && (await say(n.t, "#dash-poll")).includes("year-end lunch"));
  await openBell(n.t);
  check("Q2", "the bell says nothing about the poll", !(await n.t.locator("#bell-panel").innerText()).toLowerCase().includes("lunch"));
  await go(n, DASH);
  await n.t.locator("#dash-poll input").first().check(); await clip(n.t, '#dash-poll button[type="submit"]');
  check("Q3", "voting takes the card away", !(await has(n.t, "#dash-poll")));
  await go(n, ENG_PAGE, eng({ tab: "polls" }));
  const card = await say(n.t, `[data-poll="${I.LUNCH}"]`);
  check("Q4", "after voting the counts show, with no name", card.includes("7 answers") && !/Sneha|Rohan|Ananya/.test(card), card);
  await n.ctx.close();
  n = await make("mgr"); await go(n, ENG_PAGE, eng({ tab: "polls" })); await clip(n.t, "#poll-new");
  check("Q5", "a manager's poll is for their team only", (await texts(n.t, "#poll-audience option")).join() === "My team", await texts(n.t, "#poll-audience option"));
  await n.t.locator("#poll-question").fill("Stand-up at ten?"); await n.t.locator("#poll-o0").fill("Yes"); await n.t.locator("#poll-o1").fill("No"); await clip(n.t, '#poll-modal button[type="submit"]');
  check("Q6", "it is saved for the team", (await store(n.t, "engagement-polls")).list.some((p) => p.question === "Stand-up at ten?" && p.audience === `team:${SNEHA}`));
  await n.ctx.close();
  n = await make("emp"); await go(n, ENG_PAGE, eng({ tab: "polls" }));
  check("Q7", "somebody who hasn't voted sees no counts and can't start a poll", !(await has(n.t, `[data-poll="${I.LUNCH}"] .en-bars`)) && !(await has(n.t, "#poll-new")));
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Recognition ---");
  let n = await make("rep"); await go(n, REC);
  check("R1", "the wall has the public praise with its value", (await n.t.locator("#wall [data-praise]").count()) === 5 && (await texts(n.t, "#wall .en-chip")).includes("Customer first"));
  check("R2", "most appreciated counts this month's", (await texts(n.t, "#most-appreciated li"))[0].replace(/\s+/g, " ") === "2 Sneha Rao", await texts(n.t, "#most-appreciated li"));
  await n.t.selectOption("#wall-value", { label: "Respect" }); await sleep(n.t);
  check("R3", "the value filter narrows it", (await n.t.locator("#wall [data-praise]").count()) === 1);
  check("R4", "no second way to give praise: a link to the one place, and no form", (await n.t.locator("main textarea").count()) === 0 && (await n.t.locator("#give-praise").getAttribute("href")).includes("performance/performance.html?section=feedback"));
  await clip(n.t, "#give-praise"); await sleep(n.t);
  await n.t.locator("button", { hasText: "Give feedback" }).first().click(); await sleep(n.t);
  check("R5", "the praise form offers the company values beside the competencies", (await texts(n.t, "#feedback-tag option")).some((o) => o === "Integrity (company value)"), await texts(n.t, "#feedback-tag option"));
  await go(n, REC, eng({ tab: "mine" }));
  check("R6", "my tab shows what I received and gave", (await main(n.t)).includes("Received (1)") && (await main(n.t)).includes("Given (1)") && !(await has(n.t, "#values")));
  await n.ctx.close();
  n = await make("hr"); await go(n, REC, eng({ tab: "values" }));
  await n.t.locator("#value-0-name").fill("Customers first"); await clip(n.t, '#values button[type="submit"]');
  check("R7", "HR saves the values", (await store(n.t, "engagement-values")).list[0].name === "Customers first");
  await n.ctx.close();
}

if (ONLY.includes("G")) {
  console.log("\n--- G. Suggestions ---");
  let n = await make("isha"); await go(n, ENG_PAGE, eng({ tab: "suggestions" }));
  check("G1", "the form points to the helpdesk for grievances", (await n.t.locator("#sg-grievance a").getAttribute("href")).includes("tab=helpdesk"));
  await n.t.locator("#sg-text").fill("A second kettle would save a queue."); await clip(n.t, '#suggestion-send button[type="submit"]');
  const code = await say(n.t, "#receipt-code");
  const list = (await store(n.t, "engagement-suggestions")).list, row = list.at(-1);
  check("G2", "anonymous by default: a code, and a record with no id", code.length === 12 && !("by" in row) && !j(row).includes(I.ENG) && !j(row).includes(code));
  await clip(n.t, "#receipt-done");
  check("G3", "it is in my own list with its code", (await say(n.t, "#my-suggestions")).includes(code));
  check("G4", "You said, we did has the shared words and no name", (await say(n.t, "#you-said")).includes("stairs light") && !(await say(n.t, "#you-said")).includes("Sneha"));
  check("G5", "no triage for an employee", !(await has(n.t, "#triage")));
  await n.ctx.close();
  n = await make("hr"); await go(n, ENG_PAGE, eng({ tab: "suggestions" }));
  check("G6", "HR reads them; the anonymous one says so", (await say(n.t, `[data-from="${I.ANON}"]`)) === "Anonymous");
  await n.t.locator(`#hr-${I.ANON}-reply`).fill("We will try it for a month."); await n.t.selectOption(`#hr-${I.ANON}-status`, "planned"); await clip(n.t, `[data-answerform="${I.ANON}"] button[type="submit"]`);
  check("G7", "the reply is saved", (await store(n.t, "engagement-suggestions")).list.find((s) => s.id === I.ANON).reply === "We will try it for a month.");
  await as(n, "emp"); await go(n, ENG_PAGE, eng({ tab: "suggestions" }));
  check("G8", "the sender reads the reply, by the code in their own key", (await say(n.t, "#my-suggestions")).includes("We will try it for a month."));
  await as(n, "rep"); await go(n, ENG_PAGE, eng({ tab: "suggestions" }));
  check("G9", "and nobody else finds it among their own", !(await say(n.t, "#my-suggestions")).includes("quiet hour"));
  await n.ctx.close();
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Events ---");
  let n = await make("rep"); await go(n, ENG_PAGE, eng({ tab: "events" }));
  check("E1", "I see the events for me, and the cancelled one I said yes to", (await has(n.t, `[data-event="${I.LUNCHEV}"]`)) && (await say(n.t, `[data-event="${I.GONE}"]`)).includes("Cancelled"));
  await clip(n.t, `[data-event="${I.LUNCHEV}"] [data-rsvp="yes"]`);
  check("E2", "going: saved, and the count goes up", (await store(n.t, "engagement-rsvps")).map[I.LUNCHEV][ROHAN] === "yes" && (await say(n.t, `[data-going="${I.LUNCHEV}"]`)).startsWith("2 going"));
  await go(n, CAL);
  const chips = await texts(n.t, '.cd-chip[data-layer="events"]');
  check("E3", "the calendar has an Events layer; the cancelled one is struck through", (await has(n.t, '.cd-layer[data-layer="events"]')) && chips.some((c) => c.includes("Year-end lunch")) && (await has(n.t, '.cd-chip.is-cancelled[data-layer="events"]')), chips);
  await clip(n.t, '.cd-layer[data-layer="events"]');
  check("E4", "the layer turns off", !(await has(n.t, '.cd-chip[data-layer="events"]')));
  await n.ctx.close();
  n = await make("hr"); await go(n, ENG_PAGE, eng({ tab: "events" })); await clip(n.t, "#event-new");
  await n.t.locator("#ev-title").fill("Volunteer day"); await clip(n.t, '#event-modal button[type="submit"]');
  const made = (await store(n.t, "engagement-events")).list.find((e) => e.title === "Volunteer day");
  check("E5", "HR saves a draft and publishes it", made?.status === "draft" && (await has(n.t, `[data-publish="${made.id}"]`)));
  await clip(n.t, `[data-publish="${made.id}"]`); await clip(n.t, `[data-cancelevent="${made.id}"]`); await yes(n.t);
  check("E6", "and cancels it", (await store(n.t, "engagement-events")).list.find((e) => e.id === made.id).status === "cancelled");
  await n.ctx.close();
}

if (ONLY.includes("K")) {
  console.log("\n--- K. Keyboard and phone ---");
  let n = await make("rep"); await go(n, ENG_PAGE, eng({ survey: I.OPEN }));
  await n.t.locator('[data-q="q1"] input[value="3"]').focus(); await n.t.keyboard.press("ArrowRight"); await sleep(n.t, 200);
  check("K1", "arrow keys move the rating", await n.t.locator('[data-q="q1"] input[value="4"]').isChecked());
  await n.t.keyboard.press("Tab"); await sleep(n.t, 100);
  check("K2", "Tab goes to the next question", await n.t.evaluate(() => Boolean(document.activeElement.closest('[data-q="q2"]'))));
  await n.ctx.close();
  n = await make("hr"); await go(n, ENG_PAGE, eng({ tab: "events" })); await n.t.locator("#event-new").focus(); await n.t.keyboard.press("Enter"); await sleep(n.t);
  const open = await modal(n.t); await n.t.keyboard.press("Escape"); await sleep(n.t);
  check("K3", "Escape closes the event dialog and gives the focus back", open && !(await modal(n.t)) && (await focused(n.t)) === "event-new", await focused(n.t));
  await n.ctx.close();
  n = await make("rep", { width: 412 }); await go(n, ENG_PAGE, eng({ survey: I.OPEN }));
  check("K4", "on a phone the answer form fits and its buttons are big enough", !(await sideways(n.t)) && (await small(n.t, ".en-opt")).length === 0, j(await small(n.t, ".en-opt")));
  await go(n, REC); check("K5", "the wall fits a phone", !(await sideways(n.t)));
  await n.ctx.close();
  n = await make("hr", { width: 412 }); await go(n, ENG_PAGE, eng({ results: I.DONE }));
  const stack = await n.t.evaluate(() => { const c = document.querySelector(".en-chart"); return getComputedStyle(c).gridTemplateColumns.split(" ").length; });
  check("K6", "on a phone the bars stand over their table", stack === 1 && !(await sideways(n.t)));
  await n.t.emulateMedia({ reducedMotion: "reduce" }); await go(n, ENG_PAGE, eng({ results: I.DONE }));
  check("K7", "with less motion asked for, the bars stand still", await n.t.evaluate(() => getComputedStyle(document.querySelector(".en-track i")).animationName === "none"));
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [], dim = new Map();
  const weak = (t) => t.evaluate(() => {
    const rgba = (c) => { const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/); if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : +m[4]]; const n = (c.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), out = [];
    const seen = (n) => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) {
      const e = x.parentElement, s = getComputedStyle(e), r = e.getBoundingClientRect();
      if (!x.textContent.trim() || s.visibility === "hidden" || r.width < 2 || r.height < 2 || e.closest(".cd-cell__num, .visually-hidden, option, script, style, :disabled, [aria-disabled='true']")) continue;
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
    const open = (who) => make(who, { width, theme });
    const snap = async (n, name, full = true) => { await SHOT(n.t, `x-${name}-${tag}`, full); shots.push([`${name}-${tag}`, !(await sideways(n.t))]); const w = await weak(n.t); if (w.length) dim.set(`${name}-${tag}`, w); };
    let n = await open("rep");
    await go(n, DASH); await snap(n, "dashboard"); await openBell(n.t); await snap(n, "bell", false);
    await go(n, ENG_PAGE); await snap(n, "surveys-person");
    await go(n, ENG_PAGE, eng({ survey: I.OPEN })); await answerForm(n.t); await snap(n, "answer-form");
    await go(n, ENG_PAGE, eng({ tab: "polls" })); await snap(n, "polls-person");
    await go(n, ENG_PAGE, eng({ tab: "events" })); await snap(n, "events-person");
    await go(n, CAL); await snap(n, "calendar");
    await go(n, REC); await snap(n, "wall"); await go(n, REC, eng({ tab: "mine" })); await snap(n, "mine");
    await n.ctx.close();
    n = await open("isha");
    await go(n, ENG_PAGE, eng({ tab: "suggestions" })); await snap(n, "suggestions-person");
    await n.t.locator("#sg-text").fill("A second kettle would save a queue."); await clip(n.t, '#suggestion-send button[type="submit"]'); await snap(n, "receipt", false);
    await n.ctx.close();
    n = await open("hr");
    await go(n, ENG_PAGE); await snap(n, "surveys-hr"); await clip(n.t, "#survey-new"); await snap(n, "survey-editor", false);
    await go(n, ENG_PAGE, eng({ results: I.DONE })); await snap(n, "results");
    await go(n, ENG_PAGE, eng({ tab: "polls" })); await clip(n.t, "#poll-new"); await snap(n, "poll-form", false);
    await go(n, ENG_PAGE, eng({ tab: "suggestions" })); await snap(n, "triage");
    await go(n, ENG_PAGE, eng({ tab: "events" })); await snap(n, "events-hr"); await clip(n.t, "#event-new"); await snap(n, "event-form", false);
    await go(n, REC, eng({ tab: "values" })); await snap(n, "values");
    await go(n, "reports/reports.html", "?id=engagement-results"); await snap(n, "report");
    await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 80 && shots.every((s) => s[1]), j([shots.length, ...shots.filter((s) => !s[1]).map((s) => s[0])]));
  check("X2", "every text on them reaches its contrast (4.5, large text 3)", dim.size === 0, j([...dim]).slice(0, 560));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nen1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);