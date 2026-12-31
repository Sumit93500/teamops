// OX1's harness (bundled Chromium, headless): onboarding, exit, documents, announcements and the new employment fields on screen, read by meaning
// (words, attributes, what the stores hold after a press), never by pixels. usage: node ox1.mjs <app dist> <repo root> <shots dir>   [ONLY=AOMEDNBFXZ]
// The data is made by the repo's own data layer in a child process (node ox1.mjs --fixture <repo root> <file>) and put in the browser's storage
// before the app loads. IST; the clock is fixed at Fri 11 Dec 2026 15:00.
//   A  access: the sidebar per role, the guarded pages, no back link on a sidebar page
//   O  onboarding: the list, starting a plan, the plan page by owner, done / skip / open again, complete
//   M  My onboarding: the joiner's tasks only
//   E  exit: the resignation, the inbox, the plan, interview and settlement, Complete exit
//   D  documents: audience, acknowledge, a file over 1 MB, a new version, who has not read, My documents
//   N  announcements: audience, the confirmation, the read count, a draft, the search
//   B  the bell: a count of announcements only, a checklist task; the inbox opens a task
//   F  the employee form's four fields; the Directory's work phone
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-11";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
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
  const S = await imp("data/store.js"), ON = await imp("data/onboarding.js"), EX = await imp("data/exits.js"), CD = await imp("data/company-documents.js"), MD = await imp("data/my-documents.js"), AN = await imp("data/announcements.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
  const pdf = (name, size = 2400) => { const b = new Uint8Array(size).fill(0x20); b.set([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]); return { name, bytes: b }; };
  const add = (name, email, joining, extra = {}) => must(S.addUser(AARAV, { name, email, department: "ENG", designation: "Software Engineer", role: "emp", employmentType: "Full-time", dateOfJoining: joining, reportingManagerId: SNEHA, ...extra }), name).id;
  const NEHA = add("Neha Joshi", "neha.joshi@northwind.com", "10 Dec 2026"), KARAN = add("Karan Vohra", "karan.vohra@northwind.com", "21 Dec 2026", { employmentType: "Intern" });
  NOW = at("2026-12-07", 10);
  const op = must(ON.startOnboarding(PRIYA, NEHA, "OT-1", "2026-12-07"), "plan");
  must(ON.setOnboardingTask(PRIYA, op.id, "T1", "done"), "T1");
  // a resignation approved by both, with its plan; another waiting for the manager
  NOW = at("2026-11-20", 10);
  const rs = must(EX.requestExit(ROHAN, { reason: "Higher studies", lastDay: "2026-12-11", note: "Joining a master's course" }, "2026-11-20"), "resign");
  must(EX.decideExit(rs.id, SNEHA, "approve"), "mgr"); must(EX.decideExit(rs.id, PRIYA, "approve"), "hr");
  const xp = must(EX.startExitPlan(PRIYA, rs.id, "OT-3"), "xplan");
  NOW = at("2026-12-10", 10);
  const rs2 = must(EX.requestExit(ARJUN, { reason: "A new job", lastDay: "2027-01-09" }, "2026-12-10"), "resign2");
  // documents: one to read (everyone), one for Sales, the handbook
  const base = { category: "Policy", effective: "2026-12-01", note: "" };
  const D1 = must(CD.saveCompanyDocument(PRIYA, { ...base, title: "Leave and attendance policy", audience: "everyone", ackRequired: true }, pdf("leave-policy.pdf")), "d1").id;
  const D2 = must(CD.saveCompanyDocument(PRIYA, { ...base, title: "Sales commission guide", category: "Guide", audience: "SAL" }, pdf("commission.pdf")), "d2").id;
  const D3 = must(CD.saveCompanyDocument(PRIYA, { ...base, title: "Employee handbook", category: "Handbook", audience: "everyone", note: "New section on remote work" }, pdf("handbook.pdf", 60000)), "d3").id;
  must(CD.acknowledgeDocument(SNEHA, D1, 1, "2026-12-10"), "ack");
  must(MD.addMyDocument(SNEHA, { type: "ID proof", title: "Passport", expiresOn: "2026-12-21" }, pdf("passport-scan.pdf")), "md");
  NOW = at("2026-12-10", 12);
  const post = { audience: "everyone", pinned: false, expiresOn: null, startsOn: null, importance: "normal", needsConfirm: false };
  const A1 = must(AN.postAnnouncement(PRIYA, { ...post, title: "Office closed on Monday for pest control", body: "Please work from home on 14 December.\nDetails: https://intranet.example.com/closure.", importance: "urgent", needsConfirm: true }), "a1").id;
  const A2 = must(AN.postAnnouncement(PRIYA, { ...post, title: "Sales targets for the quarter", body: "The new targets are in the sales folder.", audience: "SAL", importance: "important" }), "a2").id;
  const A3 = must(AN.saveAnnouncementDraft(PRIYA, { ...post, title: "Canteen menu survey", body: "Tell us what you would like to eat." }), "a3").id;
  // what the register holds once IT has recorded Rohan's assets back (put in the browser's storage in the middle of E)
  const AR = await imp("data/asset-register.js"), all = () => Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), made = all();
  for (const a of AR.listAssets(AARAV, { status: "assigned" }).filter((x) => x.holderId === ROHAN)) must(AR.returnAsset(AARAV, a.id, { date: "2026-12-10", condition: "good", note: "Exit" }, NOW), "return");
  const returned = Object.fromEntries(Object.entries(all()).filter(([k, v]) => made[k] !== v && !/audit/.test(k)));
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: made, info: { returned, NEHA, KARAN, op: op.id, rs: rs.id, rs2: rs2.id, xp: xp.id, D1, D2, D3, A1, A2, A3 } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "AOMEDNBFXZ";
const PORT = process.env.PORT ?? "9979";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-base.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], sales: ["Ananya Iyer", ANANYA], joiner: ["Neha Joshi", I.NEHA], leaver: ["Rohan Gupta", ROHAN] };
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
const DIR = "users/directory.html", REP = "reports/reports.html", ONB = "people/onboarding.html", PLAN = "people/onboarding-plan.html", MINE = "account/my-onboarding.html", EXIT = "people/exits.html", XPLAN = "people/exit-plan.html";
const DOCS = "documents/documents.html", POSTS = "announcements/announcements.html", REQ = "requests/my-requests.html", INBOX = "requests/approvals-inbox.html", FORM = "users/user-form.html";
async function make(who, { width = 1280, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("ox1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ox1:seeded", "1");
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
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const clip = async (t, sel) => { await t.click(sel, { timeout: 8000 }); await sleep(t, 450); };
// the in-app question (components/Confirm.jsx): its confirm button
const yes = async (t) => { await t.locator('[role="alertdialog"] button, .modal.is-open .modal__footer button').last().click(); await sleep(t, 500); };
const openBell = async (t) => { await t.click(".topbar__icon-btn--dot"); await sleep(t, 400); };
const pdfFile = (name, size = 3000) => { const b = Buffer.alloc(size, 0x20); b.write("%PDF-1.4"); return { name, mimeType: "application/pdf", buffer: b }; };
const step = async (t, key) => { await t.evaluate((k) => { const b = [...document.querySelectorAll("button.uf-step, .uf-step button")].find((x) => x.textContent.includes(k)); b?.click(); }, key); await sleep(t, 300); };

if (ONLY.includes("A")) {
  console.log("\n--- A. Access ---");
  let n = await make("hr"); await go(n, ONB);
  let items = await sidebarLinks(n.t);
  check("A1", "HR's sidebar has Onboarding, Exit, Documents and Announcements; the page has no back link and no breadcrumb", ["Onboarding", "Exit", "My documents" /* RD2 addendum: Me's Documents is "My documents" */, "Announcements"].every((x) => items.includes(x)) && !items.includes("My onboarding") && (await n.t.locator(".ds-back, .ds-breadcrumb").count()) === 0, j(items));
  await n.ctx.close();
  n = await make("emp"); await go(n, DOCS);
  items = await sidebarLinks(n.t);
  check("A2", "an employee has Documents, not Onboarding, Exit or (with no plan) My onboarding", items.includes("My documents") /* RD2 */ && !["Onboarding", "Exit", "My onboarding"].some((x) => items.includes(x)), j(items));
  const seen = []; for (const p of [ONB, EXIT]) { await go(n, p); seen.push(where(n.t)); }
  check("A3", "the Onboarding and Exit pages send an employee to the 403 page", seen.every((p) => p === "errors/403.html"), j(seen));
  await go(n, PLAN, `?id=${I.op}`); const a = await main(n.t); await go(n, XPLAN, `?id=${I.xp}`); const b = await main(n.t);
  check("A4", "somebody else's onboarding plan and exit plan show nothing to a colleague", /isn't yours to see/.test(a) && /isn't yours to see/.test(b) && !/Neha|Rohan|laptop/i.test(a + b));
  await n.ctx.close();
  n = await make("joiner"); await go(n, DOCS);
  check("A5", "the joiner has My onboarding in the sidebar", (await sidebarLinks(n.t)).includes("My onboarding"));
  await n.ctx.close();
}

if (ONLY.includes("O")) {
  console.log("\n--- O. Onboarding ---");
  const n = await make("hr"); await go(n, ONB);
  const week = await texts(n.t, "#joining-week [data-joiner]");
  check("O1", "Joining this week lists Neha (10 Dec), not Karan (21 Dec); the plan's bar says 1 of 7", week.length === 1 && week[0].startsWith("Neha Joshi") && /1 of 7 tasks settled/.test(await n.t.locator(`[data-plan="${I.op}"]`).innerText()), j(week));
  await clip(n.t, "#onboarding-start");
  await n.t.selectOption("#start-person", I.KARAN); await sleep(n.t, 200);
  const sug = await n.t.evaluate(() => document.querySelector("#start-template").selectedOptions[0].textContent);
  await clip(n.t, "#start-save");
  const plans = (await store(n.t, "onboarding-plans")).list;
  check("O2", "starting one for an intern suggests Intern joiner and adds the plan with its dates from the joining date", sug.startsWith("Intern joiner") && plans.length === 2 && plans[1].userId === I.KARAN && plans[1].tasks[0].due === "2026-12-18", sug);
  await go(n, PLAN, `?id=${I.op}`);
  const groups = await texts(n.t, ".ox-group__title"), states = await n.t.evaluate(() => Object.fromEntries([...document.querySelectorAll(".ox-task")].map((e) => [e.dataset.task, e.dataset.state])));
  check("O3", "the plan page groups the tasks by owner and colours them by state (done, overdue, open)", j(groups) === j(["HR", "IT", "Manager", "Neha Joshi"]) && states.T1 === "done" && states.T2 === "overdue" && states.T5 === "open", j([groups, states]));
  check("O4", "a required task has no Skip, the optional one has; the page links back to Onboarding", (await n.t.locator("[data-skip]").count()) === 1 && (await n.t.evaluate(() => [...document.querySelectorAll("main a")].some((x) => /Back to Onboarding/.test(x.textContent)))), await main(n.t));
  await clip(n.t, '[data-skip="T7"]'); await clip(n.t, "#task-skip-modal button[type=submit]");
  const err = await n.t.evaluate(() => document.querySelector("#task-skip-modal")?.innerText ?? "");
  await n.t.fill("#task-skip-note", "Mentor covers it"); await clip(n.t, "#task-skip-modal button[type=submit]");
  check("O5", "skipping asks why, then shows Skipped with the reason", /Say why/.test(err) && /Skipped[\s\S]*Mentor covers it/.test(await n.t.locator('[data-task="T7"]').innerText()), err);
  for (const id of ["T2", "T3"]) await clip(n.t, `[data-done="${id}"]`);
  // FIN (D19): the joiner's own tasks (T4, T5) are view-only for HR; Neha settles them on My onboarding
  const viewOnly = await n.t.evaluate(() => ["T4", "T5"].every((id) => !document.querySelector(`[data-done="${id}"]`) && Boolean(document.querySelector(`[data-task="${id}"]`))));
  await as(n, "joiner"); await go(n, MINE);
  for (const id of ["T4", "T5"]) await clip(n.t, `[data-done="${id}"]`);
  await as(n, "hr"); await go(n, PLAN, `?id=${I.op}`);
  const mid = (await store(n.t, "onboarding-plans")).list[0].status;
  await clip(n.t, '[data-done="T6"]');
  check("O6", "the plan stays open while a required task is open and completes with the last one (FIN: the joiner's own tasks view-only for HR, settled by the joiner)", viewOnly && mid === "open" && (await store(n.t, "onboarding-plans")).list[0].status === "complete" && /Complete/.test(await n.t.locator("#plan-status").innerText()));
  await clip(n.t, '[data-reopen="T6"]');
  check("O7", "opening a required task again opens the plan", (await store(n.t, "onboarding-plans")).list[0].status === "open" && /In progress/.test(await n.t.locator("#plan-status").innerText()));
  await go(n, ONB); await clip(n.t, "#chk-new");
  await n.t.fill("#chk-name", "Remote joiner"); await n.t.fill("#chk-task-0-title", "Courier the laptop"); await clip(n.t, "#chk-add"); await clip(n.t, "#chk-save");
  const focus = await n.t.evaluate(() => document.activeElement.id);
  await n.t.fill("#chk-task-1-title", "Video call on day one"); await n.t.fill("#chk-task-1-days", "-1"); await clip(n.t, "#chk-save");
  const tpl = (await store(n.t, "onboarding-templates")).list;
  check("O8", "a template: an empty task is refused and focused; saved, it is the fourth, with the negative day", focus === "chk-task-1-title" && tpl.length === 4 && tpl[3].tasks[1].dueOffsetDays === -1, j([focus, tpl.length]));
  await n.ctx.close();
}

if (ONLY.includes("M")) {
  console.log("\n--- M. My onboarding ---");
  const n = await make("joiner"); await go(n, MINE);
  const t = await texts(n.t, ".ox-task__title");
  check("M1", "the joiner sees their own two tasks and nobody else's", j(t) === j(["Upload ID proof and certificates", "Read the handbook and company policies"]), j(t));
  check("M2", "a document task links to Documents; no Skip and no Open again", (await n.t.locator('.ox-task a[href$="documents/documents.html"]').count()) === 2 && (await n.t.locator("[data-skip],[data-reopen]").count()) === 0);
  await n.t.focus('[data-done="T4"]'); await n.t.keyboard.press("Enter"); await sleep(n.t, 400);
  check("M3", "Done by the keyboard marks it, by them", (await store(n.t, "onboarding-plans")).list[0].tasks[3].by === I.NEHA);
  await go(n, PLAN, `?id=${I.op}`);
  check("M4", "the plan's own page shows them the same two, never the others'", (await texts(n.t, ".ox-task__title")).length === 2);
  await n.ctx.close();
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Exit ---");
  let n = await make("sales"); await go(n, REQ);
  await clip(n.t, "#resignation-new");
  check("E1", "the form shows the last working day from the notice period (30 days), read-only (FIN D20: HR may adjust it)", /10 Jan 2027/.test(await n.t.locator("#resign-last-day").innerText()) && (await n.t.locator("#resign-modal input[type=date]").count()) === 0, await n.t.locator("#resign-modal").innerText());
  await clip(n.t, "#resign-modal button[type=submit]");
  const said = await n.t.evaluate(() => document.querySelector("#resign-modal").innerText);
  await n.t.selectOption("#resign-reason", "Health"); await clip(n.t, "#resign-modal button[type=submit]");
  check("E2", "a reason is needed; sent, it waits for the manager and can be withdrawn", /Choose the reason/.test(said) && /Waiting for (manager|HR)/.test(await n.t.locator("#resignation-status").innerText()) && (await n.t.locator("#resignation-withdraw").count()) === 1);
  await clip(n.t, "#resignation-withdraw"); await clip(n.t, "#withdraw-modal button[type=submit]");
  check("E3", "withdrawn at once before approval; a new one can be sent", (await n.t.locator("#resignation-status").innerText()) === "Withdrawn" && (await n.t.locator("#resignation-new").count()) === 1);
  await n.ctx.close();
  n = await make("mgr"); await go(n, INBOX);
  const row = n.t.locator(`[data-exit="${I.rs2}"]`);
  check("E4", "the manager's inbox has the resignation with the last working day", /Resignation: Arjun Kapoor/.test(await row.innerText()) && /9 Jan 2027/.test(await row.innerText()), await row.innerText());
  await row.locator(".btn--primary").click(); await sleep(n.t, 400); await yes(n.t);
  check("E5", "approved by the manager, it waits for HR, not approved yet", (await store(n.t, "exit-requests")).list.find((r) => r.id === I.rs2).status === "waiting-hr");
  await go(n, EXIT); check("E6", "the manager can't open the Exit page", where(n.t) === "errors/403.html");
  await go(n, XPLAN, `?id=${I.xp}`);
  check("E7", "on the exit plan the manager sees their clearance only: no interview, no settlement, no Complete exit", (await n.t.locator(".ox-task").count()) === 1 && (await n.t.locator("#exit-interview, #exit-settlement, #exit-complete").count()) === 0);
  await n.ctx.close();
  n = await make("leaver"); await go(n, REQ); await clip(n.t, "#my-exit-tasks");
  check("E8", "the person opens their own exit task from My requests; nothing of HR's is there", (await n.t.locator(".ox-task").count()) === 1 && !/interview|settlement/i.test(await main(n.t)));
  await n.ctx.close();
  n = await make("hr"); await go(n, EXIT);
  check("E9", "HR's list: Rohan's plan with its bar, Arjun waiting for the manager", /0 of 8 tasks settled/.test(await n.t.locator(`[data-exit="${I.rs}"]`).innerText()) && /Waiting for manager/.test(await n.t.locator(`[data-exit="${I.rs2}"]`).innerText()));
  await n.t.fill("#notice-Intern", "15"); await clip(n.t, "#notice-save");
  check("E10", "the notice period is saved per employment type", j((await store(n.t, "exit-requests")).notice) === j({ "Full-time": 30, Contract: 30, Intern: 15 }));
  await go(n, XPLAN, `?id=${I.xp}`);
  check("E11", "Complete exit is off while required clearances are open, and says which", (await n.t.locator("#exit-complete-go").isDisabled()) && /required tasks are still open/.test(await n.t.locator("#exit-why-not").innerText()));
  await clip(n.t, '[data-record="interview"]'); await n.t.selectOption("#interview-reason", "Higher studies"); await clip(n.t, "#interview-save");
  const need = await n.t.locator("#interview-rating-role").innerText();
  for (const k of ["role", "manager", "growth", "pay", "culture"]) await n.t.locator(`#interview-rating-${k} input[value="4"]`).check();
  await n.t.fill("#interview-comments", "Would come back"); await clip(n.t, "#interview-save");
  check("E12", "the interview asks for each rating, then shows on the card", /choose 1 to 5/.test(need) && /Would come back/.test(await n.t.locator("#exit-interview").innerText()), need);
  await clip(n.t, '[data-record="settlement"]');
  const served = await n.t.inputValue("#settlement-noticeServed");
  await clip(n.t, "#settlement-modal button[type=submit]");
  check("E13", "the settlement record starts from the records (21 days' notice served)", served === "21" && /21 days/.test(await n.t.locator("#exit-settlement").innerText()), served);
  for (const b of await n.t.locator("[data-done]").evaluateAll((l) => l.map((e) => e.dataset.done))) await clip(n.t, `[data-done="${b}"]`);
  const left = await n.t.locator("[data-done]").evaluateAll((l) => l.map((e) => e.dataset.done));
  await clip(n.t, '[data-done="T4"]');
  check("E14a", "the asset return waits while the register still has a laptop with them, and says so", j(left) === j(["T4"]) && /still with Rohan Gupta in the register/.test(await body(n.t)), j(left));
  await n.t.evaluate((o) => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, I.returned); await go(n, XPLAN, `?id=${I.xp}`); await clip(n.t, '[data-done="T4"]');
  check("E14", "every clearance settled: Complete exit is on", (await n.t.locator("[data-done]").count()) === 0 && !(await n.t.locator("#exit-complete-go").isDisabled()));
  await n.t.locator("#exit-complete input[type=checkbox]").first().check(); await sleep(n.t, 200);
  check("E14b", "a letter their record can't fill is said before completing (no joining date)", /no date of joining/.test(await n.t.locator("#exit-letter-missing").innerText()));
  await go(n, FORM, `?id=${ROHAN}`); await step(n.t, "Employment"); await n.t.fill("#joining", "2021-03-01"); await n.t.evaluate(() => document.querySelector("#joining").closest("form").requestSubmit()); await sleep(n.t, 1700);
  await go(n, XPLAN, `?id=${I.xp}`); await n.t.locator("#exit-complete input[type=checkbox]").first().check(); await clip(n.t, "#exit-complete-go"); await yes(n.t);
  const plan = (await store(n.t, "exit-plans")).list[0], gone = (await store(n.t, "employment-history")).list.at(-1);
  check("E15", "completed on the last working day: the plan closed, the person left in the job history, the letter issued and named", plan.status === "complete" && plan.lettersIssued.length === 1 && gone.field === "status" && gone.to === "inactive" && /Letters issued: /.test(await n.t.locator("#exit-closed").innerText()), j(plan));
  await go(n, DIR); check("E16", "the Directory no longer lists them", !/Rohan Gupta/.test(await main(n.t)));
  await n.ctx.close();
}

if (ONLY.includes("D")) {
  console.log("\n--- D. Documents ---");
  let n = await make("emp"); await go(n, DOCS);
  const list = await texts(n.t, ".ox-doc__title");
  check("D1", "an Engineering employee sees the two documents for everyone, the one to read first, not the Sales one", j(list) === j(["Leave and attendance policy", "Employee handbook"]), j(list));
  const [dl] = await Promise.all([n.t.waitForEvent("download"), n.t.click(`[data-doc="${I.D3}"] button`)]);
  check("D2", "Download gives the file as it was added", dl.suggestedFilename() === "handbook.pdf" && fs.statSync(await dl.path()).size === 60000);
  await clip(n.t, `[data-ack="${I.D1}"]`);
  check("D3", "I have read and understood: recorded for version 1, the button goes, the date shows", (await store(n.t, "doc-acknowledgements")).list.filter((a) => a.userId === ARJUN && a.version === 1).length === 1 && (await n.t.locator("[data-ack]").count()) === 0 && /Acknowledged 11 Dec 2026/.test(await main(n.t)));
  const tabs = await texts(n.t, "#main [role=tab]"); await go(n, DOCS, "?tab=manage");
  check("D4", "no Manage tab for an employee, even by the address", !tabs.includes("Manage") && (await n.t.locator("#manage-docs").count()) === 0);
  await go(n, DOCS, `?tab=mine&person=${SNEHA}`);
  check("D5", "a colleague's documents by the address: not shown", !/Passport/.test(await main(n.t)) && /aren't yours/.test(await main(n.t)));
  await go(n, DOCS, "?tab=mine"); await clip(n.t, "#mydoc-add");
  await n.t.selectOption("#mydoc-type", "Certificate"); await n.t.setInputFiles("#mydoc-file [data-file-input]", pdfFile("big.pdf", 1024 * 1024 + 1)); await sleep(n.t, 400);
  const big = await n.t.locator("#mydoc-file").innerText();
  await n.t.setInputFiles("#mydoc-file [data-file-input]", pdfFile("degree.pdf")); await sleep(n.t, 400); await clip(n.t, "#mydoc-save");
  check("D6", "a file over 1 MB is refused in words; a small one is added", /limit is 1 MB/i.test(big) && /degree\.pdf/.test(await n.t.locator("#my-docs").innerText()), big);
  await n.ctx.close();
  n = await make("mgr"); await go(n, DOCS, "?tab=mine");
  check("D7", "Sneha sees her passport, expiring soon; a manager without users:view has no person filter", /Passport[\s\S]*Expires 21 Dec 2026/.test(await n.t.locator("#my-docs").innerText()) && (await n.t.locator(".ds-filterbar").count()) === 0);
  await go(n, DIR); const dirText = await main(n.t);
  await go(n, "dashboard/employee.html"); const box = n.t.locator('.topbar__search input[type="search"]'); await box.click(); await box.fill("passport"); await sleep(n.t, 500);
  check("D8", "the document is in neither the directory nor the search", !/passport/i.test(dirText) && !/passport/i.test((await texts(n.t, "#search-results [role=option]")).join("|")));
  await n.ctx.close();
  n = await make("hr"); await go(n, DOCS, "?tab=manage");
  check("D9", "HR's Manage: every document with who it is for and how many have read it", /Sales/.test(await n.t.locator(`[data-manage="${I.D2}"]`).innerText()) && /1 of \d+ read/.test(await n.t.locator(`[data-readers="${I.D1}"]`).innerText()));
  await clip(n.t, `[data-readers="${I.D1}"]`);
  const waiting = await texts(n.t, "#readers-list li");
  await clip(n.t, "#doc-nudge"); await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  check("D10", "who has not read it (Sneha isn't there); Remind leaves one nudge each", waiting.length > 5 && !waiting.some((x) => x.startsWith("Sneha")) && (await store(n.t, "doc-acknowledgements")).nudges.length === waiting.length, `${waiting.length}`);
  await clip(n.t, `[data-version="${I.D1}"]`); await n.t.setInputFiles("#cdoc-file [data-file-input]", pdfFile("leave-policy-v2.pdf")); await sleep(n.t, 300); await n.t.fill("#cdoc-note", "Comp-off rules changed"); await clip(n.t, "#cdoc-save");
  check("D11", "a new version keeps the old one and starts the count again", /version 2/.test(await n.t.locator(`[data-manage="${I.D1}"]`).innerText()) && /0 of \d+ read/.test(await n.t.locator(`[data-readers="${I.D1}"]`).innerText()) && (await store(n.t, "company-documents")).list[0].versions.length === 2);
  await go(n, DOCS, `?tab=mine&person=${SNEHA}`);
  const hers = await n.t.locator("#my-docs").innerText();
  check("D12", "HR may open a person's documents and is told each opening is recorded; HR can't add one for them", /Passport/.test(hers) && /is recorded/.test(hers) && (await n.t.locator("#mydoc-add").count()) === 0);
  await go(n, REP, "?id=policy-acknowledgements"); await sleep(n.t, 300);
  check("D13", "Reports has Company document acknowledgements for HR (RT4a: the title; the id kept)", /Company document acknowledgements/.test(await main(n.t)) && /Leave and attendance policy/.test(await main(n.t)));
  await n.ctx.close();
}

if (ONLY.includes("N")) {
  console.log("\n--- N. Announcements ---");
  let n = await make("emp"); await go(n, POSTS);
  const post = n.t.locator(`[data-post="${I.A1}"]`);
  check("N1", "an Engineering employee sees the post for everyone, not Sales' nor the draft", (await post.count()) === 1 && (await n.t.locator(`[data-post="${I.A2}"], [data-post="${I.A3}"]`).count()) === 0);
  const words = await post.innerText();
  check("N2", "it reads Urgent and New, its web address is a link (without the full stop), and no read count is shown to a reader", /Urgent/.test(words) && /\bNew\b/.test(words) && (await post.locator("a").getAttribute("href")) === "https://intranet.example.com/closure" && (await n.t.locator("[data-read-count]").count()) === 0, words);
  await clip(n.t, `[data-confirm="${I.A1}"]`); await go(n, POSTS); await go(n, POSTS);
  const reads = await store(n.t, `announcement-reads:${ARJUN}`);
  check("N3", "confirmed once; on the next visit it isn't New", /You confirmed on/.test(await post.innerText()) && !/\bNew\b/.test(await post.innerText()) && Object.keys(reads.read).length === 1 && Object.keys(reads.confirmed).length === 1);
  await n.t.fill(".ds-field--search input", "laptop"); await sleep(n.t, 300);
  check("N4", "the search keeps the posts with the word", (await n.t.locator("#posts [data-post]").count()) === 1 && /laptop/i.test(await n.t.locator("#posts").innerText()));
  const all = await n.t.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  await n.ctx.close();
  n = await make("hr"); await n.t.evaluate((o) => { for (const [k, v] of Object.entries(o)) if (k.startsWith("officeos:announcement")) localStorage.setItem(k, v); }, all); await go(n, POSTS);
  const c = await n.t.locator(`[data-post="${I.A1}"] [data-read-count]`).innerText();
  check("N5", "the poster reads \"1 of N read, 1 confirmed\" after three visits by one person", /\b1 of \d+ read, 1 confirmed/.test(c), c);
  check("N6", "the draft is under Drafts and scheduled with Publish", /Canteen menu survey/.test(await n.t.locator("#posts-next").innerText()));
  await clip(n.t, `[data-publish="${I.A3}"]`);
  check("N7", "published, it joins the list", /Canteen/.test(await n.t.locator("#posts").innerText()) && (await n.t.locator("#posts-next").count()) === 0);
  await n.t.locator(`[data-post="${I.A3}"] button`, { hasText: "Edit" }).click(); await sleep(n.t, 300); await n.t.fill("#post-edit-body", "Tell us by Friday what you would like."); await clip(n.t, "#post-edit-modal button[type=submit]");
  check("N8", "an edit keeps the old words, for posters", /Earlier words \(1\)/.test(await n.t.locator(`[data-post="${I.A3}"]`).innerText()));
  const all2 = await n.t.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  await n.ctx.close();
  n = await make("mgr"); await n.t.evaluate((o) => { for (const [k, v] of Object.entries(o)) if (k.startsWith("officeos:announcement")) localStorage.setItem(k, v); }, all2); await go(n, POSTS);
  check("N9", "a reader sees the new words, never the earlier ones", /Tell us by Friday/.test(await main(n.t)) && (await n.t.locator(".post__history").count()) === 0); await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. The bell and the dashboard ---");
  let n = await make("emp"); await go(n, "dashboard/employee.html");
  check("B1", "the dashboard's card lists the urgent post with its word, three at most", (await n.t.locator('.dh-post[data-importance="urgent"] .dh-imp').innerText()) === "Urgent" && (await n.t.locator(".dh-post").count()) === 3);
  await openBell(n.t);
  const bell = await n.t.locator("#bell-panel").innerText();
  check("B2", "the bell gives a count of announcements, never their titles", /1 new announcement\b/.test(bell) && !/pest control/.test(bell) && (await n.t.locator("#bell-post-updates li").count()) === 1, bell);
  await n.ctx.close();
  n = await make("joiner"); await go(n, "dashboard/employee.html"); await openBell(n.t);
  const b2 = await n.t.locator("#bell-panel").innerText();
  check("B3", "the joiner's bell has their two open tasks and nobody else's", /Upload ID proof/.test(b2) && /Read the handbook/.test(b2) && !/welcome note|laptop/i.test(b2), b2);
  await n.t.locator('.bell-panel__item[data-card="planTasks"]').first().click(); await sleep(n.t, 400);
  check("B4", "a task's card opens the checklist: no Approve or Reject", (await n.t.locator("#card-task-open").innerText()) === "Open the checklist" && (await n.t.locator("#approval-card .btn-group").count()) === 0);
  await clip(n.t, "#card-task-open"); await sleep(n.t, 600);
  check("B5", "and it goes to My onboarding", where(n.t) === MINE);
  await n.ctx.close();
  n = await make("mgr"); await go(n, INBOX);
  const rows = await texts(n.t, '[data-type="task"]'), wait = await n.t.locator(".stat").first().innerText(), tabs = await texts(n.t, "#main [role=tab]");
  check("B6", "the manager's inbox: their three checklist tasks with Open, counted once in the stat and the tab", rows.length === 3 && rows.every((r) => /Open$/.test(r)) && wait.replace(/\D/g, "") === tabs[0].replace(/\D/g, ""), j([rows, wait, tabs[0]]));
  await n.ctx.close();
}

if (ONLY.includes("F")) {
  console.log("\n--- F. Employment fields ---");
  const n = await make("hr"); await go(n, FORM, `?id=${I.NEHA}`);
  await step(n.t, "Contact"); await n.t.fill("#work-phone", "+91 80 4567 8900");
  await step(n.t, "Employment"); await n.t.fill("#probation-end", "2026-12-01");
  const submit = () => n.t.evaluate(() => document.querySelector("#probation-end").closest("form").requestSubmit());
  await submit(); await sleep(n.t, 500);
  check("F1", "a probation end before the joining date says so", /can't be before the joining date/.test(await n.t.locator('[data-section="employment"]').innerText()));
  await n.t.fill("#probation-end", "2026-12-24"); await submit(); await sleep(n.t, 1700);
  const u = await n.t.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /user/.test(k))));
  const jobs = (await store(n.t, "employment-history"))?.list ?? [];
  check("F2", "saved: the two fields on the record, two job-history rows", u.includes("2026-12-24") && u.includes("4567 8900") && j(jobs.map((r) => r.field)) === j(["probationEnd", "workPhone"]), j(jobs.map((r) => r.field)));
  await go(n, "users/user-profile.html", `?id=${I.NEHA}`);
  const prof = await n.t.evaluate(() => document.querySelector("main").textContent);
  check("F3", "the profile and its job history name them, the date in words", /Probation ends/.test(prof) && /24 Dec 2026/.test(prof) && /Work phone/.test(prof) && !/probationEnd|workPhone/.test(prof));
  await go(n, "dashboard/hr.html");
  const rem = await n.t.locator("#reminders-card").innerText();
  check("F4", "HR's reminders: the probation ending and Sneha's document", /Neha Joshi/.test(rem) && /Sneha Rao's document/.test(rem), rem);
  await go(n, DIR, `?person=${I.NEHA}`);
  check("F5", "the Directory's card has the work phone", /\+91 80 4567 8900/.test(await n.t.locator("#dir-card").innerText()));
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  const snap = async (n, name, full = true) => { await SHOT(n.t, name, full); shots.push([name, !(await sideways(n.t))]); };
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    let n = await make("hr", { width, theme });
    await go(n, ONB); await snap(n, `x-onboarding-${tag}`);
    await clip(n.t, "#onboarding-start"); await snap(n, `x-onboarding-start-${tag}`, false);
    await go(n, ONB); await n.t.locator('[data-template="OT-1"] button').first().click(); await sleep(n.t, 400); await snap(n, `x-template-${tag}`, false);
    await go(n, PLAN, `?id=${I.op}`); await snap(n, `x-plan-${tag}`);
    await go(n, EXIT); await snap(n, `x-exit-${tag}`);
    await go(n, XPLAN, `?id=${I.xp}`); await snap(n, `x-exit-plan-${tag}`);
    await clip(n.t, '[data-record="interview"]'); await snap(n, `x-interview-${tag}`, false);
    await go(n, DOCS, "?tab=manage"); await snap(n, `x-docs-manage-${tag}`);
    await clip(n.t, `[data-readers="${I.D1}"]`); await snap(n, `x-docs-readers-${tag}`, false);
    await go(n, DOCS, "?tab=manage"); await clip(n.t, "#cdoc-add"); await snap(n, `x-docs-add-${tag}`, false);
    await go(n, POSTS); await snap(n, `x-posts-hr-${tag}`);
    await clip(n.t, "#post-open"); await snap(n, `x-post-new-${tag}`, false);
    await go(n, "dashboard/hr.html"); await snap(n, `x-dash-hr-${tag}`);
    await go(n, FORM, `?id=${I.NEHA}`); await step(n.t, "Employment"); await snap(n, `x-form-${tag}`);
    await n.ctx.close();
    n = await make("joiner", { width, theme }); await go(n, MINE); await snap(n, `x-my-onboarding-${tag}`); await openBell(n.t); await snap(n, `x-bell-${tag}`, false); await n.ctx.close();
    n = await make("emp", { width, theme }); await go(n, DOCS); await snap(n, `x-docs-${tag}`); await go(n, POSTS); await snap(n, `x-posts-${tag}`); await go(n, REQ); await snap(n, `x-requests-${tag}`); await n.ctx.close();
    n = await make("mgr", { width, theme }); await go(n, DOCS, "?tab=mine"); await snap(n, `x-docs-mine-${tag}`); await go(n, INBOX); await snap(n, `x-inbox-${tag}`); await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 84 && shots.every((s) => s[1]), j(shots.filter((s) => !s[1]).map((s) => s[0])));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nox1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);