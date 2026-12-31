// RC1's harness (bundled Chromium, headless): Recruitment, My openings, one opening and its board, one candidate, interviews and blind scorecards, offers,
// the joiner draft into the employee form and onboarding, My referrals, the inbox, the bell, the calendar and the search; read by meaning, never by pixels.
// usage: node rc1.mjs <app dist> <repo root> <shots dir>   [ONLY=NABIDFSGXZ]
// The data is made by the repo's own data layer in a child process (node rc1.mjs --fixture <repo root> <file>) and put in the browser's
// storage before the app loads. Now is Tuesday 15 December 2026, 15:00 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-15";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at("2025-10-01");
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), RQ = await imp("data/rec-requisitions.js"), CN = await imp("data/rec-candidates.js"), IV = await imp("data/rec-interviews.js"), OF = await imp("data/rec-offers.js"), RF = await imp("data/rec-referrals.js"), ST = await imp("data/rec-settings.js"), LT = await imp("data/letters.js");
  const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.record ?? r; };
  S.getAllUsers();
  const b = JSON.parse(mem.get("officeos:users"));   // the seed has nobody above these two
  for (const u of b.records) if (u.id === SNEHA || u.id === KABIR) u.reportingManagerId = AARAV;
  mem.set("officeos:users", JSON.stringify(b));
  LT.ensureDefaultTemplates(PRIYA);
  const REQ = { designation: "Software Engineer", department: "ENG", officeId: "OFF-1", headcount: 2, employmentType: "Full-time", reason: "growth", level: "Mid", startDate: "2027-02-01", description: "Builds and looks after the web app with the team. Works closely with design and support.", skills: "React, Testing, Accessibility", budgetMin: 1111000, budgetMax: 1555000 };
  const ask = (who, f = {}) => { const r = must(RQ.saveRequisition(who, { ...REQ, ...f }), "save"); must(RQ.sendRequisition(who, r.id), "send"); return r.id; };
  const yes = (id, ...by) => by.forEach((u) => must(RQ.decideRequisition(id, u, "approve", "Fine by me"), `approve ${u}`));
  const person = (name, x = {}) => ({ name, email: `${name.split(" ")[0].toLowerCase()}@mail.test`, phone: "+91 98765 43210", company: "Bluepeak Labs", currentRole: "Frontend developer", experience: 4.5, source: "portal", notes: "", tags: "", ...x });
  const pdf = () => { const a = new Uint8Array(300).fill(0x20); a.set([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]); return { name: "resume.pdf", bytes: a }; };
  const add = (req, name, x, file = null) => must(CN.saveCandidate(PRIYA, person(name, x), { requisitionId: req, file }), name).id;
  const move = (c, r, ...s) => s.forEach((to) => must(CN.moveStage(PRIYA, c, r, to, to === "rejected" ? { reason: "Not enough experience" } : {}), `${c} ${to}`));
  // last year's opening: closed, with someone whose record is past its time
  const old = ask(SNEHA, { designation: "Senior Software Engineer", startDate: "2025-12-01", headcount: 1 }); yes(old, AARAV, PRIYA, KABIR);
  const ivan = add(old, "Ivan Petrov", { source: "agency" }); move(ivan, old, "rejected"); must(RQ.closeRequisition(SNEHA, old, "The plan changed"), "close");
  NOW = at("2026-11-23");
  const dev = ask(SNEHA); yes(dev, AARAV, PRIYA, KABIR);
  must(ST.saveRecSettings(PRIYA, { referralBonus: { Mid: 25000 } }), "bonus");
  NOW = at("2026-12-01");
  const zoya = add(dev, "Zoya Qureshi", { notes: "Prefers a late start", tags: "react, remote" }, pdf()), omar = add(dev, "Omar Haddad", { source: "agency", experience: 2 }), lena = add(dev, "Lena Fischer", { currentRole: "", company: "", experience: "" });
  const ravi = add(dev, "Ravi Menon", { source: "walk-in" }), mira = add(dev, "Mira Solanki", { experience: 6 }, pdf()), noor = add(dev, "Noor Aslam", { experience: 1 });
  move(omar, dev, "screening"); move(ravi, dev, "screening", "rejected"); move(zoya, dev, "screening", "interview"); move(mira, dev, "screening", "interview", "offer"); move(noor, dev, "screening", "interview", "offer");
  must(RF.refer(ROHAN, dev, { name: "Tara Bose", email: "tara@mail.test", phone: "", relationship: "We worked together for two years" }), "refer");
  const acc = ask(KABIR, { designation: "Accountant", department: "FIN", headcount: 1, reason: "new", skills: "", budgetMin: "", budgetMax: "" });   // waits for Aarav
  const ops = ask(SNEHA, { designation: "Team Lead", headcount: 1 }); yes(ops, AARAV);   // waits for HR
  const draft = must(RQ.saveRequisition(SNEHA, { ...REQ, designation: "Senior Software Engineer", headcount: 1 }), "draft").id;
  NOW = at("2026-12-14");
  const slot = (c, x = {}) => must(IV.scheduleInterview(PRIYA, { candidateId: c, requisitionId: dev, name: "Technical round", mode: "video", date: VIEW, time: "10:00", minutes: 60, place: "https://meet.test/abc", panel: [ARJUN, VIKRAM], ...x }), "interview").id;
  const tech = slot(zoya), team = slot(zoya, { name: "Team round", mode: "in-person", date: "2026-12-17", time: "16:00", place: "Meeting room 2", panel: [ARJUN, SNEHA] });
  const OFFER = { designation: "Software Engineer", department: "ENG", officeId: "OFF-1", joiningDate: "2027-01-04", ctc: 1444000, ctcNote: "Fixed, reviewed in April", templateId: "LT-1" };
  const offer = must(OF.prepareOffer(PRIYA, mira, dev, OFFER), "offer").id;
  must(OF.decideOffer(offer, AARAV, "approve"), "hr");   // waits for Finance
  NOW = at(VIEW, 14);
  must(IV.submitScorecard(VIKRAM, tech, { ratings: { skills: 4, communication: 3, culture: 5, "problem-solving": 4 }, recommendation: "hire", comment: "Clear answers, careful with the details." }), "score");
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem), info: { dev, old, acc, ops, draft, zoya, omar, lena, ravi, mira, noor, ivan, tech, team, offer } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "NABIDFSGXZ";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-rc1.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN], rohan: ["Rohan Gupta", ROHAN], vikram: ["Vikram Iyer", VIKRAM] };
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
const HUB = "recruitment/job-openings.html", OLD = "recruitment/candidates.html", MINE = "recruitment/my-openings.html", IVS = "recruitment/my-interviews.html", REFS = "recruitment/my-referrals.html", OPENING = "recruitment/opening.html", CAND = "recruitment/candidate.html", OFFER = "recruitment/offer.html";
const INBOX = "requests/approvals-inbox.html", HOME = "account/my-profile.html", CAL = "calendar/calendar.html", ONB = "people/onboarding.html";
async function make(who, { width = 1280, height = 900, theme = "light", seed = FX.store } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T15:00:00+05:30`));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("rc1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("rc1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, seed]);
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
  n.who = who;
}
async function go(n, page, query = "") {
  await n.t.goto(N + "/pages/" + page + query); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450);
}
const has = async (t, sel) => (await t.locator(sel).count()) > 0;
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 450); };
const main = (t) => t.evaluate(() => document.querySelector("main")?.innerText ?? "");
const body = (t) => t.evaluate(() => document.body.innerText);
const dialogGone = async (t) => !(await has(t, ".modal.is-open"));
const focusId = (t) => t.evaluate(() => document.activeElement?.id ?? "");
const bell = async (t) => { await clip(t, ".topbar__icon-btn--dot"); return t.evaluate(() => document.querySelector("#bell-panel")?.innerText ?? ""); };
const links = (t) => t.evaluate(() => [...document.querySelectorAll(".sidebar a")].map((a) => a.getAttribute("href")));
const open = (id) => `?id=${id}`;
const stageOf = async (t, c, r = I.dev) => (await store(t, "rec-candidates")).list.find((x) => x.id === c).applications.find((a) => a.requisitionId === r).stage;
const search = async (t, q) => { await t.locator("#global-search, .topbar input[type=search]").first().fill(q); await sleep(t, 500); return t.evaluate(() => document.querySelector("#search-results, [role=listbox]:not(#menu-search-results)")?.innerText ?? ""); };

if (ONLY.includes("N")) {
  console.log("\n--- N. Who may open what ---");
  const n = await make("hr");
  const want = { hr: [1, 0, 0, 1], admin: [1, 1, 0, 1], mgr: [0, 1, 1, 1], emp: [0, 0, 1, 1], fin: [0, 1, 0, 1], rohan: [0, 0, 0, 1] };
  for (const [who, w] of Object.entries(want)) {
    await as(n, who); await go(n, HOME);
    const l = await links(n.t), got = [HUB, MINE, IVS, REFS].map((p) => (l.some((h) => h?.endsWith(p)) ? 1 : 0));
    check(`N1-${who}`, `${who}: Recruitment, My openings, My interviews, My referrals in the sidebar as their relations say`, j(got) === j(w), j(got));
    await go(n, HUB);
    check(`N2-${who}`, `${who}: the Recruitment page ${w[0] ? "opens" : "goes to the 403 page"}`, (await has(n.t, "#cand-add")) === Boolean(w[0]) && (Boolean(w[0]) || n.t.url().includes("403")), n.t.url());
  }
  await as(n, "hr"); await go(n, OLD);
  check("N3", "the old Candidates address opens the Candidates tab", n.t.url().includes(`${HUB}?tab=candidates`) && (await has(n.t, "#candidates-table")), n.t.url());
  check("N4", "a sidebar page has no back link and no breadcrumb", !(await has(n.t, ".ds-breadcrumb")) && !(await n.t.evaluate(() => /Back to/.test(document.querySelector(".ds-page-header").innerText))));
  for (const [who, p, q, word] of [["hr", OPENING, I.dev, "Recruitment"], ["mgr", OPENING, I.dev, "My openings"], ["fin", OPENING, I.dev, "Approvals inbox"], ["hr", CAND, I.zoya, "Candidates"], ["mgr", CAND, I.zoya, "My openings"], ["emp", CAND, I.zoya, "My interviews"], ["hr", OFFER, I.offer, "Offers"], ["fin", OFFER, I.offer, "Approvals inbox"]]) {
    await as(n, who); await go(n, p, open(q));
    const back = await n.t.evaluate(() => document.querySelector(".ds-page-header").innerText.split("\n")[0]);
    check(`N5-${who}-${p.split("/")[1].slice(0, 4)}`, `${who}: the child page says Back to ${word}`, back.includes(`Back to ${word}`), back);
  }
  const no = [];
  for (const [who, p, q] of [["rohan", CAND, I.zoya], ["emp", CAND, I.omar], ["mgr", CAND, I.ivan === I.zoya ? "" : "CN-999"], ["fin", CAND, I.zoya], ["vikram", CAND, I.mira], ["emp", OPENING, I.dev], ["rohan", OFFER, I.offer], ["emp", OFFER, I.offer]]) {
    await as(n, who); await go(n, p, open(q)); const t = await main(n.t);
    if (!/not found/.test(t) || /Zoya|Omar|Mira|14,44,000/.test(t)) no.push(`${who} ${p} ${q}`);
  }
  check("N6", "someone outside the scope gets 'not found' and nothing of the record", no.length === 0, j(no));
  await n.ctx.close();
}

if (ONLY.includes("A")) {
  console.log("\n--- A. Openings ---");
  const n = await make("mgr");
  await go(n, MINE);
  check("A1", "My openings lists only their own, the draft included, each with its state in words", (await n.t.locator("#openings-list > li").count()) === 4 && !(await has(n.t, `[data-opening="${I.acc}"]`)) && /Open 22 days/.test(await main(n.t)) && /With HR/.test(await main(n.t)) && /Draft/.test(await main(n.t)), await main(n.t));
  await clip(n.t, "#opening-new"); await clip(n.t, "#op-send");
  check("A2", "an empty form: the first problem is said at its field, which gets the focus", (await focusId(n.t)) === "op-designation" && (await n.t.getAttribute("#op-designation", "aria-invalid")) === "true");
  const fill = async (v) => { for (const [k, x] of Object.entries(v)) { const e = n.t.locator(`#op-${k}`); if (await e.evaluate((y) => y.tagName === "SELECT")) await e.selectOption(x); else await e.fill(x); } };
  await fill({ designation: "HR Executive", department: "HR", officeId: "OFF-1", headcount: "1", startDate: "2027-03-01", reason: "new", description: "Looks after onboarding and letters for everyone.", skills: "Writing", budgetMin: "700000", budgetMax: "600000" });
  await clip(n.t, "#op-send");
  check("A3", "a budget that ends below its start is refused at that field", (await focusId(n.t)) === "op-budgetMax");
  await fill({ budgetMax: "900000" }); await clip(n.t, "#op-send"); await sleep(n.t, 500);
  const id = new URL(n.t.url()).searchParams.get("id"), mine = async () => (await store(n.t, "rec-requisitions")).list.find((r) => r.id === id);
  check("A4", "sent: its own page opens, waiting for their manager, with the budget for them", (await mine())?.status === "waiting-manager" && /Aarav Mehta/.test(await n.t.innerText("#opening-steps")) && /7,00,000 to ₹9,00,000/.test(await main(n.t)) && !(await has(n.t, "#opening-decide")), id);
  for (const [who, next, label] of [["admin", "waiting-hr", "the manager"], ["hr", "waiting-finance", "HR"], ["fin", "approved", "Finance"]]) {
    await as(n, who); await go(n, INBOX);
    const row = n.t.locator(`[data-requisition="${id}"]`);
    check(`A5-${who}`, `${label}'s inbox has it, with a way to open it`, (await row.count()) === 1 && (await row.getByRole("link", { name: /Open the opening/ }).count()) === 1, await row.count());
    await row.getByRole("link", { name: /Open the opening/ }).first().click(); await sleep(n.t, 600);
    await clip(n.t, "#opening-approve"); await clip(n.t, "#opening-note-form ~ *, .modal.is-open .ds-btn--primary"); await sleep(n.t, 400);
    check(`A6-${who}`, `approved by ${label}: ${next}`, (await mine()).status === next && (await dialogGone(n.t)), (await mine()).status);
  }
  await go(n, INBOX, ""); await n.t.locator("#main").getByRole("tab", { name: /^Approved \d/ })   /* FIN (B9): "Approved and rejected" is a tab too */.click(); await sleep(n.t, 400);
  check("A7", "it is in Finance's Approved tab", /Opening: HR Executive/.test(await main(n.t)) && /you approved it/.test(await main(n.t)));
  await as(n, "admin"); await go(n, OPENING, open(I.acc)); await clip(n.t, "#opening-reject"); await clip(n.t, ".modal.is-open .ds-btn--danger");
  check("A8", "a rejection needs its reason", (await focusId(n.t)) === "opening-note-text" && !(await dialogGone(n.t)));
  await n.t.fill("#opening-note-text", "Wait for the new budget"); await clip(n.t, ".modal.is-open .ds-btn--danger");
  check("A9", "rejected, with the words on record", /Rejected/.test(await n.t.innerText("#opening-state")) && (await store(n.t, "rec-requisitions")).list.find((r) => r.id === I.acc).status === "rejected");
  await as(n, "mgr"); await go(n, OPENING, open(id)); await clip(n.t, "#opening-hold"); await n.t.fill("#op-hold-text", "Budget review"); await clip(n.t, ".modal.is-open .ds-btn--primary");
  const held = (await mine()).status; await clip(n.t, "#opening-resume"); await clip(n.t, ".modal.is-open .ds-btn--primary");
  check("A10", "the hiring manager puts it on hold and opens it again", held === "on-hold" && (await mine()).status === "approved");
  await go(n, OPENING, open(I.draft)); await clip(n.t, "#opening-delete"); await clip(n.t, "[data-confirm-ok]"); await sleep(n.t, 500);
  check("A11", "a draft is deleted after a question, back on My openings", n.t.url().includes(MINE) && !(await store(n.t, "rec-requisitions")).list.some((r) => r.id === I.draft));
  await as(n, "hr"); await go(n, HUB);
  check("A12", "the Recruitment list never has a draft, shows the counts per stage, and filters", (await n.t.locator("#openings-list > li").count()) >= 4 && /Screening 1/.test(await n.t.innerText(`[data-opening="${I.dev}"]`)) && !/7,00,000/.test(await main(n.t)));
  await n.t.getByLabel("State", { exact: true }).selectOption("closed"); await sleep(n.t);
  check("A13", "the State filter leaves the closed one", (await n.t.locator("#openings-list > li").count()) === 1);
  await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. Candidates and the board ---");
  const n = await make("hr");
  await go(n, OPENING, open(I.dev));
  const inCol = (s) => n.t.evaluate((x) => [...document.querySelectorAll(`[data-column="${x}"] [data-candidate]`)].map((e) => e.dataset.candidate), s);
  check("B1", "the board has a column per stage with its count and each card in its stage", j(await inCol("screening")) === j([I.omar]) && (await inCol("offer")).length === 2 && (await inCol("rejected")).length === 1 && /Applied2/.test((await n.t.innerText('[data-column="applied"] h3')).replace(/\s/g, "")));
  await clip(n.t, `[data-move="${I.lena}"]`);
  check("B2", "Move opens on the next stage; Hired is never offered as the next one", (await n.t.inputValue("#move-to")) === "screening");
  await clip(n.t, "#move-save");
  check("B3", "moved with the keyboard's button: the card is in Screening and focus isn't lost", (await inCol("screening")).includes(I.lena) && (await n.t.evaluate(() => document.activeElement !== null)));
  await clip(n.t, `[data-move="${I.lena}"]`); await n.t.selectOption("#move-to", "rejected"); await clip(n.t, "#move-save");
  check("B4", "a rejection without a reason is refused at the reason", (await focusId(n.t)) === "move-reason" && (await stageOf(n.t, I.lena)) === "screening");
  await n.t.selectOption("#move-reason", "Other"); await clip(n.t, "#move-save");
  check("B5", "Other needs its words", (await focusId(n.t)) === "move-note" && (await stageOf(n.t, I.lena)) === "screening");
  await n.t.selectOption("#move-reason", "Not enough experience"); await clip(n.t, "#move-save");
  check("B6", "rejected with a reason, and the history keeps every step", (await stageOf(n.t, I.lena)) === "rejected" && (await store(n.t, "rec-candidates")).list.find((c) => c.id === I.lena).applications[0].history.length === 3);
  await n.t.dragAndDrop(`[data-candidate="${I.omar}"]`, '[data-column="interview"]'); await sleep(n.t, 500);
  check("B7", "a card dragged to Interview is there", (await stageOf(n.t, I.omar)) === "interview");
  await n.t.dragAndDrop(`[data-candidate="${I.noor}"]`, '[data-column="hired"]'); await sleep(n.t, 500);
  check("B8", "a drag to Hired without an accepted offer is refused, in words", (await stageOf(n.t, I.noor)) === "offer" && /accepted an offer/.test(await body(n.t)));
  await n.t.dragAndDrop(`[data-candidate="${I.omar}"]`, '[data-column="rejected"]'); await sleep(n.t, 500);
  check("B9", "a drag to Rejected asks for the reason first", (await has(n.t, "#move-reason")) && (await stageOf(n.t, I.omar)) === "interview");
  await n.t.keyboard.press("Escape"); await sleep(n.t, 450);
  await n.t.getByRole("radio", { name: "Table" }).click(); await sleep(n.t, 400);
  check("B10", "the table has the same people", (await n.t.locator("#candidates-table tbody [data-candidate]").count()) === 7);
  await clip(n.t, "#opening-add"); await n.t.fill("#cand-name", "Zoya Q"); await n.t.fill("#cand-email", "zoya@mail.test"); await n.t.selectOption("#cand-source", "agency"); await clip(n.t, "#cand-save");
  check("B11", "the same e-mail warns and names the other record; nothing is saved yet", /already on record/.test(await n.t.innerText("#cand-same")) && (await store(n.t, "rec-candidates")).list.length === 8);
  await n.t.fill("#cand-merge", "Applied twice"); await clip(n.t, "#cand-save");
  const two = (await store(n.t, "rec-candidates")).list;
  check("B12", "Save anyway keeps two records, with the note", two.length === 9 && two.at(-1).mergeNotes[0].note === "Applied twice" && two.find((c) => c.id === I.zoya).name === "Zoya Qureshi");
  await go(n, CAND, open(I.zoya));
  check("B13", "the candidate page: the twin is named, the resume opens, the notes and interviews are there", /Zoya Q \(/.test(await n.t.innerText("#cand-duplicates")) && (await has(n.t, "#resume-open")) && /Prefers a late start/.test(await main(n.t)) && (await n.t.locator("[data-interview]").count()) === 2);
  await go(n, CAND, open(I.ivan));
  check("B14", "someone rejected over a year ago is marked To purge and nothing is deleted", /To purge/.test(await n.t.innerText("#cand-purge")) && /Ivan Petrov/.test(await main(n.t)));
  await as(n, "mgr"); await go(n, OPENING, open(I.dev));
  check("B15", "the hiring manager sees the board without a Move button", (await n.t.locator("[data-candidate]").count()) >= 7 && !(await has(n.t, "[data-move]")) && !(await has(n.t, "#opening-add")));
  await go(n, CAND, open(I.zoya)); const seen = await main(n.t);
  check("B16", "...and the candidate's details, without the recruiter's actions", /zoya@mail.test/.test(seen) && !(await has(n.t, "#cand-edit")) && !(await has(n.t, "#cand-move")) && !(await has(n.t, "#cand-duplicates")));
  await as(n, "emp"); await go(n, CAND, open(I.zoya)); const card = await main(n.t);
  check("B17", "an interviewer: the card and the resume, no e-mail, phone, notes, stage or opening history", (await has(n.t, "#resume-open")) && /Frontend developer/.test(card) && !/zoya@mail.test|98765|late start|Screening/.test(card) && !(await has(n.t, "#application")), card.slice(0, 300));
  await n.ctx.close();
  const p = await make("hr", { width: 412 });
  await go(p, OPENING, open(I.dev));
  check("B18", "at 412 the board is a list by stage, open where somebody is", (await has(p.t, ".rc-stages")) && !(await has(p.t, ".rc-board")) && (await p.t.evaluate(() => document.querySelector('[data-column="screening"]').open && !document.querySelector('[data-column="hired"]').open)) && !(await sideways(p.t)));
  await clip(p.t, `[data-move="${I.omar}"]`); await clip(p.t, "#move-save");
  check("B19", "...and a card moves from there", (await stageOf(p.t, I.omar)) === "interview");
  await p.ctx.close();
}

if (ONLY.includes("I")) {
  console.log("\n--- I. Interviews and scorecards ---");
  const n = await make("emp");
  await go(n, IVS);
  check("I1", "My interviews: the scorecard due first, then what is to come", /Your scorecard is due/.test(await main(n.t)) && (await n.t.locator("[data-interview]").count()) === 2 && (await has(n.t, `[data-score="${I.tech}"]`)) && !(await has(n.t, `[data-score="${I.team}"]`)));
  const before = await body(n.t);
  check("I2", "blind: how many are in is said; nothing of Vikram's scorecard is on the page", /1 of 2 scorecards in/.test(before) && /once yours is in/.test(before) && !/careful with the details|of 5 on average/.test(before) && !(await has(n.t, "[data-scorecard]")));
  check("I3", "...and the bell says one is due", /Scorecard due: Zoya Qureshi/.test(await bell(n.t)));
  await n.t.keyboard.press("Escape");
  await clip(n.t, `[data-score="${I.tech}"]`); await clip(n.t, "#score-save");
  check("I4", "a missing rating is said at its question", (await focusId(n.t)) === "sc-rating-skills");
  await n.t.locator('#sc-rating-skills input[value="3"]').focus(); await n.t.keyboard.press("Space"); await n.t.keyboard.press("ArrowRight");
  check("I5", "the scale works from the keyboard", await n.t.isChecked('#sc-rating-skills input[value="4"]'));
  for (const c of ["communication", "culture", "problem-solving"]) await n.t.locator(`#sc-rating-${c} input[value="4"]`).check({ force: true });
  await n.t.selectOption("#sc-recommendation", "strong-hire"); await n.t.fill("#sc-comment", "Very strong on testing."); await clip(n.t, "#score-save"); await sleep(n.t, 400);
  const after = await main(n.t);
  check("I6", "submitted: now both scorecards are readable", (await n.t.locator(`[data-scores="${I.tech}"] [data-scorecard]`).count()) === 2 && /careful with the details/.test(after) && /Very strong on testing/.test(after));
  await clip(n.t, `[data-correct="${I.tech}"]`); await n.t.locator('#sc-rating-skills input[value="5"]').check({ force: true }); await clip(n.t, "#score-save");
  check("I7", "a correction needs its reason", (await focusId(n.t)) === "sc-why");
  await n.t.fill("#sc-why", "Wrong number"); await clip(n.t, "#score-save"); await sleep(n.t, 400);
  const mine = (await store(n.t, "rec-scorecards")).list.find((s) => s.panelistId === ARJUN);
  check("I8", "it is a second revision; the first is kept and shown", mine.revisions.length === 2 && mine.revisions[0].ratings.skills === 4 && mine.revisions[1].ratings.skills === 5 && /Corrected once/.test(await main(n.t)));
  await go(n, CAL); const cal = await body(n.t);
  check("I9", "the panelist's calendar has both, with the candidate's name, and the Interviews layer", (await has(n.t, '.cd-layer[data-layer="interview"]')) && (await n.t.locator('.cd-chip[data-layer="interview"]').count()) === 2 && /Zoya Qureshi/.test(cal));
  await as(n, "rohan"); await go(n, CAL);
  check("I10", "a colleague's calendar has neither the layer nor the name", !(await has(n.t, '[data-layer="interview"]')) && !/Zoya/.test(await body(n.t)));
  await as(n, "mgr"); await go(n, CAND, open(I.zoya));
  check("I11", "the hiring manager reads the submitted scorecards and records the outcome", (await n.t.locator(`[data-scores="${I.tech}"] [data-scorecard]`).count()) === 2 && (await has(n.t, `[data-outcome="${I.tech}"]`)) && !(await has(n.t, `[data-reschedule]`)));
  await clip(n.t, `[data-outcome="${I.tech}"]`); await n.t.selectOption("#outcome-decision", "advance"); await n.t.fill("#outcome-text", "Both agree"); await clip(n.t, ".modal.is-open .ds-btn--primary");
  check("I12", "the outcome is on the round; the stage hasn't moved by itself", /Goes forward/.test(await n.t.innerText(`[data-interview="${I.tech}"]`)) && (await stageOf(n.t, I.zoya)) === "interview");
  await as(n, "hr"); await go(n, CAND, open(I.zoya)); await clip(n.t, "#iv-schedule"); await clip(n.t, "#iv-save");
  check("I13", "scheduling: the first problem is said at its field", (await focusId(n.t)) === "iv-name");
  await n.t.fill("#iv-name", "Final round"); await n.t.fill("#iv-date", VIEW); await n.t.fill("#iv-time", "09:00"); await clip(n.t, "#iv-save");
  check("I14", "a time that has passed is refused", (await focusId(n.t)) === "iv-time");
  await n.t.fill("#iv-date", "2026-12-18"); await n.t.selectOption("#iv-panel", ROHAN); await n.t.selectOption("#iv-panel", ARJUN); await clip(n.t, '#iv-panel-list button[aria-label^="Take Arjun"]'); await clip(n.t, "#iv-save"); await sleep(n.t, 400);
  const made = (await store(n.t, "rec-interviews")).list.at(-1);
  check("I15", "scheduled as round 3 with the panel as chosen", made.round === 3 && j(made.panel) === j([ROHAN]) && made.status === "scheduled", j(made));
  await clip(n.t, `[data-reschedule="${I.team}"]`); await n.t.fill("#iv-date", "2026-12-18"); await n.t.fill("#iv-reason", "The room is taken"); await clip(n.t, "#iv-save");
  await clip(n.t, `[data-cancel="${made.id}"]`); await n.t.fill("#iv-cancel-text", "Not needed now"); await clip(n.t, ".modal.is-open .ds-btn--danger");
  await as(n, "rohan"); await go(n, HOME);
  const off = await bell(n.t); check("I16", "the panel hears it: cancelled for Rohan", /Interview cancelled: Zoya Qureshi/.test(off), off); await n.t.keyboard.press("Escape");
  await as(n, "emp"); await go(n, HOME); const moved = await bell(n.t);
  check("I17", "moved, with the new day, for Arjun; a press opens the candidate and the line is gone", /Interview moved: Zoya Qureshi/.test(moved) && /18 Dec 2026/.test(moved), moved);
  await n.t.locator("#bell-rec-updates a").first().click(); await sleep(n.t, 900);
  check("I18", "...it opened their page", n.t.url().includes(`candidate.html?id=${I.zoya}`) && /Team round/.test(await main(n.t)), n.t.url());
  await n.ctx.close();
}

if (ONLY.includes("D")) {
  console.log("\n--- D. Offers, the joiner draft, the employee form ---");
  const n = await make("fin");
  await go(n, INBOX); const inbox = await main(n.t);
  check("D1", "Finance's inbox has the offer by the candidate's number, never the name", (await n.t.locator(`[data-offer="${I.offer}"]`).count()) === 1 && inbox.includes(`Candidate ${I.mira}`) && !/Mira Solanki/.test(inbox));
  await go(n, OFFER, open(I.offer)); const f = await main(n.t);
  check("D2", "Finance reads the pay to approve it, and still no name or link to the candidate", /14,44,000/.test(await n.t.innerText("#offer-pay")) && !/Mira/.test(f) && !/Open the candidate/.test(f));
  await clip(n.t, "#offer-approve"); await clip(n.t, ".modal.is-open .ds-btn--primary");
  check("D3", "approved: ready to send", /Ready to send/.test(await n.t.innerText("#offer-state")));
  await as(n, "mgr"); await go(n, OFFER, open(I.offer)); const m = await main(n.t), html = await n.t.content();
  check("D4", "the hiring manager reads the offer without the pay, and is told nothing about it", /Mira Solanki/.test(m) && /4 Jan 2027/.test(m) && !/14,44,000|1444000|Yearly pay|reviewed in April/.test(m + html) && !(await has(n.t, "#offer-actions")));
  await as(n, "hr"); await go(n, OFFER, open(I.offer)); await clip(n.t, "#offer-issue");
  const letter = (await store(n.t, "letters-issued")).list.at(-1);
  check("D5", "the letter is issued for the candidate, without the pay", letter.candidateId === I.mira && !letter.userId && /Mira Solanki/.test(await n.t.innerText("#letter-view")) && !/14,44,000|1444000/.test(letter.text));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 450);
  await clip(n.t, "#offer-send"); await clip(n.t, "#offer-answer"); await n.t.selectOption("#answer-kind", "declined"); await clip(n.t, ".modal.is-open .ds-btn--primary");
  check("D6", "a decline needs its reason", (await focusId(n.t)) === "answer-text");
  const users = (await store(n.t, "users")).records.length;
  await n.t.selectOption("#answer-kind", "accepted"); await clip(n.t, ".modal.is-open .ds-btn--primary"); await sleep(n.t, 400);
  check("D7", "accepted: a joiner draft is made and no employee", (await store(n.t, "rec-joiner-drafts")).list.length === 1 && (await store(n.t, "users")).records.length === users && /Accepted/.test(await n.t.innerText("#offer-state")));
  await clip(n.t, "#offer-hired");
  check("D8", "now Hired is possible", (await stageOf(n.t, I.mira)) === "hired");
  await go(n, "users/letters.html"); check("D9", "the Letters page names the candidate", /Mira Solanki \(candidate\)/.test(await main(n.t)));
  await go(n, ONB); check("D10", "Onboarding has the accepted offer, waiting for HR", /Mira Solanki/.test(await n.t.innerText("#joiner-drafts")) && /Waiting for HR/.test(await n.t.innerText("#joiner-drafts")));
  await n.t.getByRole("link", { name: /Create employee/ }).click(); await sleep(n.t, 700);
  const v = async (id) => n.t.inputValue(id);
  check("D11", "Create employee opens the form filled in from the draft", (await v("#first-name")) === "Mira" && (await v("#last-name")) === "Solanki");
  await n.t.fill("#dob", "1996-04-02"); await clip(n.t, "#uf-next"); await n.t.fill("#work-email", "mira.solanki@northwind.com"); await clip(n.t, "#uf-next");
  check("D12", "...the designation, department, manager, joining date and office too", (await v("#designation")) === "Software Engineer" && (await v("#department")) === "ENG" && (await v("#manager")) === SNEHA && (await v("#joining")) === "2027-01-04" && (await v("#office")) === "OFF-1", j([await v("#designation"), await v("#department"), await v("#manager"), await v("#joining"), await v("#office")]));
  for (let i = 0; i < 6 && (await has(n.t, "#uf-next")); i++) await clip(n.t, "#uf-next");
  await n.t.getByRole("button", { name: "Create employee" }).click(); await sleep(n.t, 2600);
  const made = (await store(n.t, "users")).records.find((u) => u.name === "Mira Solanki"), draft = (await store(n.t, "rec-joiner-drafts")).list[0];
  check("D13", "saved: HR made the employee, the draft remembers who", Boolean(made) && draft.state === "created" && draft.userId === made?.id, j(draft));
  check("D14", "...and Start onboarding opens with that person chosen", n.t.url().includes(ONB) && (await has(n.t, "#start-person")) && (await v("#start-person")) === made?.id, n.t.url());
  await clip(n.t, "#start-save"); check("D15", "onboarding is started the usual way", (await store(n.t, "onboarding-plans")).list.some((p) => p.userId === made.id));
  await go(n, CAND, `${open(I.noor)}`); await clip(n.t, "#offer-prepare"); await n.t.fill("#of-joiningDate", "2027-02-01"); await n.t.fill("#of-ctc", "1700000");
  check("D16", "a new offer is filled in from the opening and says the budget", (await v("#of-designation")) === "Software Engineer" && /11,11,000 to ₹15,55,000/.test(await n.t.innerText(".modal.is-open")));
  await clip(n.t, "#offer-save"); await sleep(n.t, 500);
  check("D17", "sent for approval; over the budget is marked; whoever prepared it can't approve it", /Over the budget/.test(await main(n.t)) && !(await has(n.t, "#offer-decide")) && /Waiting for HR/.test(await n.t.innerText("#offer-state")));
  await n.ctx.close();
}

if (ONLY.includes("F")) {
  console.log("\n--- F. Referrals ---");
  const n = await make("rohan");
  await go(n, REFS); const t0 = await main(n.t);
  check("F1", "open positions without the budget or the reason, and the status of their own referral", (await n.t.locator("[data-position]").count()) === 1 && !/11,11,000|growing/.test(t0) && /Tara Bose/.test(t0) && /Applied/.test(await n.t.innerText("#my-referrals")));
  await clip(n.t, `[data-refer="${I.dev}"]`); await clip(n.t, "#ref-send");
  check("F2", "a missing name is said at its field", (await focusId(n.t)) === "ref-name");
  await n.t.fill("#ref-name", "Leo Marsh"); await n.t.fill("#ref-phone", "+91 90000 11111"); await n.t.fill("#ref-relationship", "Studied together"); await clip(n.t, "#ref-send");
  check("F3", "referred: on their list, and a candidate with their name as the referrer", /Leo Marsh/.test(await n.t.innerText("#my-referrals")) && (await store(n.t, "rec-candidates")).list.at(-1).referredBy === ROHAN && (await dialogGone(n.t)));
  await as(n, "hr"); await go(n, HUB, "?tab=referrals"); const list = await n.t.innerText("#referrals-table");
  check("F4", "recruiters see who referred whom", /Rohan/.test(list) && /Leo Marsh/.test(list) && /We worked together/.test(list));
  const tara = (await store(n.t, "rec-candidates")).list.find((c) => c.name === "Tara Bose").id;
  await go(n, CAND, open(tara)); await clip(n.t, "#cand-move"); await n.t.selectOption("#move-to", "rejected"); await n.t.selectOption("#move-reason", "Expected pay too high"); await clip(n.t, "#move-save");
  await as(n, "rohan"); await go(n, REFS); const own = await main(n.t);
  check("F5", "the referrer reads only 'Not moving forward': no reason, no stage", /Not moving forward/.test(own) && !/pay too high|Rejected/.test(own));
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Settings ---");
  const n = await make("hr");
  await go(n, HUB, "?tab=settings");
  await n.t.fill("#stage-screening", "First call"); await n.t.fill("#retentionMonths", "0"); await clip(n.t, "#rec-settings-save");
  check("S1", "a wrong number is said at its field and nothing is saved", (await focusId(n.t)) === "retentionMonths" && (await store(n.t, "rec-settings")).stageLabels?.screening !== "First call");
  await n.t.fill("#retentionMonths", "18"); await clip(n.t, "#crit-add"); await n.t.fill("#crit-4", "Ownership"); await clip(n.t, "#rec-settings-save");
  const s = await store(n.t, "rec-settings"); await go(n, OPENING, open(I.dev));
  check("S2", "saved: the new word is on the board, the fifth question is kept", /First call/.test(await n.t.innerText('[data-column="screening"] h3')) && s.criteria.length === 5 && s.retentionMonths === 18, j(s));
  await as(n, "emp"); await go(n, IVS); await clip(n.t, `[data-score="${I.tech}"]`);
  check("S3", "the scorecard asks the new question", /Ownership/.test(await n.t.innerText("#score-modal")));
  await n.ctx.close();
}

if (ONLY.includes("G")) {
  console.log("\n--- G. Search and reports ---");
  const n = await make("hr"); const got = {};
  for (const who of ["hr", "mgr", "emp", "rohan", "fin"]) { await as(n, who); await go(n, HOME); got[who] = await search(n.t, "Zoya"); }
  check("G1", "the search finds a candidate for recruiters, the hiring manager and the interviewer, in their own group", ["hr", "mgr", "emp"].every((w) => /Candidates/i.test(got[w]) && /Zoya Qureshi/.test(got[w])), j(got));
  check("G2", "...and for nobody else", !/Zoya Qureshi/.test(got.rohan) && !/Zoya Qureshi/.test(got.fin), j(got));
  await as(n, "hr"); await go(n, "reports/reports.html"); const hr = await main(n.t);
  check("G3", "the five recruitment reports are offered to HR", ["Hiring funnel", "Time to hire", "Source quality", "Offer acceptance", "Open positions"].every((x) => hr.includes(x)));
  await go(n, "reports/reports.html", "?id=hiring-funnel"); const fun = await main(n.t);
  check("G4", "the funnel has counts and no names or pay", /Software Engineer/.test(fun) && !/Zoya|Omar|Mira|14,44,000/.test(fun), fun.slice(0, 300));
  await as(n, "rohan"); await go(n, "reports/reports.html"); check("G5", "someone with no opening isn't offered them", !/Hiring funnel/.test(await main(n.t)));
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
      if (!x.textContent.trim() || s.visibility === "hidden" || r.width < 2 || r.height < 2 || e.closest(".al-sr, .a2-sr, .visually-hidden, option, optgroup, script, style, :disabled, [aria-disabled='true']")) continue;
      const stack = []; let skip = false; for (let b = e; b; b = b.parentElement) { const bs = getComputedStyle(b); if (bs.backgroundImage !== "none") { skip = true; break; } const c = rgba(bs.backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] === 1) break; }
      if (skip) continue;
      const bg = stack.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]), fg = over(rgba(s.color), bg), a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size = parseFloat(s.fontSize), min = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < min - 0.01) out.push(`${x.textContent.trim().slice(0, 40)} ${ratio.toFixed(2)} (${e.className || e.tagName})`);
    } };
    for (const n of document.querySelectorAll("main, [role=dialog]")) seen(n);
    return [...new Set(out)];
  });
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    const snap = async (n, name, full = true) => { await SHOT(n.t, `x-${name}-${tag}`, full); shots.push([`${name}-${tag}`, !(await sideways(n.t))]); const w = await weak(n.t); if (w.length) dim.set(`${name}-${tag}`, w); };
    const esc = async (n) => { await n.t.keyboard.press("Escape"); await sleep(n.t, 450); if (await has(n.t, "[data-confirm-ok]")) { await n.t.locator("[data-confirm-ok]").click(); await sleep(n.t, 450); } };
    const n = await make("hr", { width, theme });
    for (const tab of ["openings", "candidates", "interviews", "offers", "referrals", "settings"]) { await go(n, HUB, `?tab=${tab}`); await snap(n, `hub-${tab}`); }
    await go(n, OPENING, open(I.dev)); await snap(n, "opening-board");
    await clip(n.t, `[data-move="${I.omar}"]`); await n.t.selectOption("#move-to", "rejected"); await snap(n, "move-dialog", false); await esc(n);
    await n.t.getByRole("radio", { name: "Table" }).click(); await sleep(n.t, 400); await snap(n, "opening-table");
    await clip(n.t, "#opening-add"); await n.t.fill("#cand-name", "Zoya Q"); await n.t.fill("#cand-email", "zoya@mail.test"); await n.t.selectOption("#cand-source", "agency"); await clip(n.t, "#cand-save"); await snap(n, "candidate-dialog", false); await esc(n);
    await go(n, CAND, open(I.zoya)); await snap(n, "candidate-recruiter");
    await clip(n.t, "#iv-schedule"); await n.t.selectOption("#iv-panel", ROHAN); await snap(n, "interview-dialog", false); await esc(n);
    await go(n, CAND, open(I.ivan)); await snap(n, "candidate-purge");
    await go(n, CAND, open(I.noor)); await clip(n.t, "#offer-prepare"); await snap(n, "offer-dialog", false); await esc(n);
    await go(n, OFFER, open(I.offer)); await snap(n, "offer-recruiter");
    await go(n, OPENING, open(I.ops)); await snap(n, "opening-decide");
    await as(n, "fin"); await go(n, OFFER, open(I.offer)); await snap(n, "offer-finance"); await go(n, INBOX); await snap(n, "inbox");
    await as(n, "mgr"); await go(n, MINE); await snap(n, "my-openings"); await clip(n.t, "#opening-new"); await snap(n, "opening-dialog", false); await esc(n);
    await as(n, "emp"); await go(n, IVS); await snap(n, "my-interviews"); await clip(n.t, `[data-score="${I.tech}"]`); await snap(n, "score-dialog", false); await esc(n);
    await go(n, CAND, open(I.zoya)); await snap(n, "candidate-interviewer"); await go(n, CAL); await snap(n, "calendar"); await go(n, HOME); await bell(n.t); await snap(n, "bell", false); await n.t.keyboard.press("Escape");
    await as(n, "rohan"); await go(n, REFS); await snap(n, "my-referrals"); await clip(n.t, `[data-refer="${I.dev}"]`); await snap(n, "refer-dialog", false); await esc(n);
    // Finance approves, HR sends, the candidate accepts: the joiner draft
    await as(n, "fin"); await go(n, OFFER, open(I.offer)); await clip(n.t, "#offer-approve"); await clip(n.t, ".modal.is-open .ds-btn--primary");
    await as(n, "hr"); await go(n, OFFER, open(I.offer)); await clip(n.t, "#offer-send"); await clip(n.t, "#offer-answer"); await n.t.selectOption("#answer-kind", "accepted"); await clip(n.t, ".modal.is-open .ds-btn--primary");
    await go(n, OFFER, open(I.offer)); await snap(n, "offer-accepted"); await go(n, ONB); await snap(n, "joiner-drafts");
    await n.t.getByRole("link", { name: /Create employee/ }).click(); await sleep(n.t, 700); await snap(n, "employee-form");
    await n.ctx.close();
    const e = await make("rohan", { width, theme, seed: Object.fromEntries(Object.entries(FX.store).filter(([k]) => !k.startsWith("officeos:rec-"))) });
    await go(e, REFS); await snap(e, "empty-referrals"); await as(e, "hr"); await go(e, HUB); await snap(e, "empty-hub");
    await e.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 128 && shots.every((s) => s[1]), j([shots.length, ...shots.filter((s) => !s[1]).map((s) => s[0])]));
  check("X2", "every text on them reaches its contrast (4.5, large text 3)", dim.size === 0, j([...dim]).slice(0, 560));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nrc1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);