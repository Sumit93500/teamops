// PY1's harness (bundled Chromium, headless): Payroll inputs (PF and ESI, overtime, advances, one-time items, referral bonuses, increments), the run page's Variance
// and added lines, the payslip's lines, the inbox; read by meaning, never by pixels.
// usage: node py1.mjs <app dist> <repo root> <shots dir>   [ONLY=NPOAIBEVSXZ]
// The data is made by the repo's own data layer in a child process (node py1.mjs --fixture <repo root> <file>) and put in the browser's storage before the app
// loads. Now is Wednesday 20 January 2027, 15:00 (IST): November's run is approved, December's is open ("plain") or prepared with every kind of input ("run").
import path from "node:path";
import fs from "node:fs";

const VIEW = "2027-01-20";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => { const [y, mo, d] = iso.split("-").map(Number); return Date.UTC(y, mo - 1, d, h, m) - 330 * 60000; };
  let NOW = at("2026-10-30", 19);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), PS = await imp("data/payroll-store.js"), RUNS = await imp("data/pay-runs.js"), RS = await imp("data/rec-settings.js");
  const PF = await imp("data/pf-applicability.js"), OT = await imp("data/pay-overtime.js"), AR = await imp("data/advance-recovery.js"), PI = await imp("data/pay-items.js"), AU = await imp("data/audit-trail.js");
  const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.record ?? r; };
  const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null"), put = (k, v) => mem.set(`officeos:${k}`, JSON.stringify(v));
  PS.payrollRun(2026, 10);
  for (const key of ["leave-requests", "regularizations"]) { const b = box(key); b.records = b.records.filter((r) => r.status !== "pending" || r.type === "wfh"); put(key, b); }   // nothing waiting that would hold a run
  must(S.updateUser(AARAV, VIKRAM, { dateOfJoining: "8 Jan 2024" }), "joining date");
  NOW = at("2026-12-16");
  must(RUNS.prepareRunWithSnapshot(KABIR, 2026, 11), "prepare"); must(RUNS.approveRunWithSnapshot(AARAV, 2026, 11), "approve");
  const advance = (id, userId, amount) => ({ id, userId, amount, reason: "Site work", tripId: null, status: "paid", appliedOn: "2026-12-01", requestedAt: "2026-12-01T05:00:00.000Z", viaTrip: false, payout: { date: "2026-12-05", mode: "bank", reference: "UTR1", by: KABIR, at: "2026-12-05T05:00:00.000Z" }, recoveries: [], history: [] });
  put("advances", { version: 1, next: 3, list: [advance("AD-1", ROHAN, 60000), advance("AD-2", ARJUN, 9000)] });
  put("rec-requisitions", { version: 1, next: 2, list: [{ id: "RQ-1", level: "Mid", designation: "Store Keeper", department: "OPS", officeId: "OFF-1", status: "approved", headcount: 1, skills: [], description: "", employmentType: "Full-time", reason: "growth", startDate: "2023-12-01", approvedOn: "2026-10-01", hiringManagerId: SNEHA, history: [] }] });
  put("rec-candidates", { version: 1, next: 2, list: [{ id: "CN-1", name: "Candidateword", email: "c@mail.test", phone: "", company: "", currentRole: "", experience: 3, source: "referral", notes: "", tags: [], mergeNotes: [], resume: null, referredBy: ROHAN, addedAt: "2026-10-01T05:00:00.000Z", applications: [{ requisitionId: "RQ-1", stage: "hired", at: "2026-10-20T05:00:00.000Z", history: [] }] }] });
  put("rec-joiner-drafts", { version: 1, next: 2, list: [{ id: "JD-1", candidateId: "CN-1", requisitionId: "RQ-1", state: "created", userId: VIKRAM }] });
  put("rec-referrals", { version: 1, next: 2, list: [{ id: "RF-1", candidateId: "CN-1", requisitionId: "RQ-1", referredBy: ROHAN, givenName: "Candidateword", relationship: "Friends", at: "2026-10-01T05:00:00.000Z" }] });
  must(RS.saveRecSettings(PRIYA, { referralBonus: { Mid: 25000 } }), "bonus");
  const rec = (id, userId, f = {}) => ({ id, cycleId: "CY-1", userId, by: SNEHA, kind: "increment", percentFrom: 8, percentTo: 12, amount: null, note: "Noteword praise", status: "approved", final: null, reason: "Reasonword", decidedBy: PRIYA, decidedAt: "2026-12-10T05:00:00.000Z", savedAt: "2026-12-09T05:00:00.000Z", history: [], ...f });
  put("perf-recommendations", { version: 1, next: 4, list: [rec("RC-1", ROHAN), rec("RC-2", ARJUN, { status: "sent" }), rec("RC-3", ANANYA, { kind: "promotion", percentFrom: null, percentTo: null })] });
  NOW = at(VIEW, 10);
  PS.payrollRun(2026, 12);
  const days = box("attendance");
  for (const [date, checkIn, checkOut] of [["2026-12-08", "09:30", "21:30"], ["2026-12-13", "10:00", "13:00"]]) { days.records = days.records.filter((r) => !(r.userId === ARJUN && r.date === date)); days.records.push({ id: `AT-9${days.records.length}`, userId: ARJUN, date, checkIn, checkOut, history: [] }); }
  put("attendance", days);
  put("overtime", { version: 1, seq: 3, decisions: [["2026-12-08", 120], ["2026-12-13", 180]].map(([date, minutes], i) => ({ id: `OT-${i + 1}`, seq: i + 1, userId: ARJUN, date, month: "2026-12", minutes, status: "approved", by: SNEHA, at: "2026-12-20T05:00:00.000Z", note: "", compOff: false })) });
  const fine = must(PI.addPayItem(PRIYA, { userId: ROHAN, month: "2026-12", kind: "fine", amount: 500, reason: "Lost the access card" }), "fine").id;
  const plain = Object.fromEntries(mem);
  // every kind of input, then December prepared
  must(PI.decidePayItem(KABIR, fine, "approve"), "fine ok");
  const bonus = must(PI.addPayItem(KABIR, { userId: VIKRAM, month: "2026-12", kind: "bonus", amount: 30000, reason: "Stock count weekend" }), "bonus").id; must(PI.decidePayItem(AARAV, bonus, "approve"), "bonus ok");
  const ref = must(PI.addReferralBonus(KABIR, "RF-1"), "referral").id; must(PI.decidePayItem(AARAV, ref, "approve"), "referral ok");
  must(OT.setOvertimeSwitch(KABIR, true), "on"); must(AR.setRecoveryPlan(KABIR, "AD-1", { months: 3 }), "plan"); must(AR.skipMonth(KABIR, "AD-1", { month: "2027-01", reason: "Skipword" }), "skip");
  must(PF.setPfMode(PRIYA, ARJUN, { mode: "none", reason: "other", words: "Secretword of the case" }), "none"); must(PF.setPfMode(PRIYA, ANANYA, { mode: "voluntary" }), "voluntary");
  must(RUNS.prepareRunWithSnapshot(KABIR, 2026, 12), "prepare 12");
  fs.writeFileSync(OUTFILE, JSON.stringify({ plain, run: Object.fromEntries(mem), info: { fine, bonus, ref } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "NPOAIBEVSXZ";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-py1.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN], rohan: ["Rohan Gupta", ROHAN], vikram: ["Vikram Iyer", VIKRAM] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 1500)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const PI = "payroll/payroll-inputs.html", RUN = "payroll/payroll-run.html", SLIP = "payroll/payslip-view.html", SAL = "payroll/salary-structure.html", CLAIM = "requests/claim-expense.html", INBOX = "requests/approvals-inbox.html", HOME = "account/my-profile.html", USERS = "users/users-list.html";
async function make(who, { width = 1280, height = 900, theme = "light", seed = FX.plain } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T15:00:00+05:30`));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("py1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("py1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, seed]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()} ${t.url()}`); });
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
const slip = (u, m) => `?employee=${u}&month=${m}`;
const run = (m) => `?month=${m}`;
const rowText = (t, sel) => t.evaluate((s) => document.querySelector(s)?.innerText ?? "", sel);
const toastText = (t) => t.evaluate(() => document.querySelector(".toast-stack, #toasts, [class*=toast]")?.innerText ?? "");
const yes = async (t) => { await t.locator("[data-confirm-ok]").click(); await sleep(t, 450); };
const list = async (t, key) => (await store(t, key))?.list ?? [];

if (ONLY.includes("N")) {
  console.log("\n--- N. Who may open it ---");
  const n = await make("hr");
  const see = {};
  for (const w of ["hr", "fin", "admin", "mgr", "emp"]) { await as(n, w); await go(n, HOME); const inNav = (await links(n.t)).some((h) => h?.endsWith(PI)); await go(n, PI); see[w] = [inNav, /errors\/403/.test(n.t.url()) ? "403" : (await n.t.getByRole("radio").allInnerTexts()).join("|")]; }
  const all = "PF and ESI|Overtime|Advances|One-time items|Bonuses|Increments|Arrears|Settlements"; /* PY2 (layout; approved bonuses with the referral ones, two new tabs) */
  check("N1", "HR: PF and ESI, overtime and one-time items, in the sidebar", j(see.hr) === j([true, "PF and ESI|Overtime|One-time items|Settlements" /* PY2 (layout) */]), j(see.hr));
  check("N2", "Finance and the Admin: every tab", j(see.fin) === j([true, all]) && j(see.admin) === j([true, all]), j(see));
  check("N3", "a manager or an employee: no link, the 403 page", j(see.mgr) === j([false, "403"]) && j(see.emp) === j([false, "403"]), j(see));
  await as(n, "hr"); await go(n, PI, "?tab=advances"); check("N4", "a tab that isn't theirs shows the first one", await has(n.t, "#pf-card") && !(await has(n.t, "#recovery-card")));
  await n.ctx.close();
}

if (ONLY.includes("P")) {
  console.log("\n--- P. PF and ESI ---");
  const n = await make("hr"), t = n.t;
  await go(n, PI); await t.locator("main").getByLabel("Find").fill("Arjun"); await sleep(t);
  check("P1", "one row a person, found by name, automatic at first", (await t.locator("#pf-table tbody tr").count()) === 1 && /Automatic/.test(await rowText(t, "#pf-table tbody")));
  await t.locator(`[data-pf="${ARJUN}"]`).focus(); await t.keyboard.press("Enter"); await sleep(t);
  check("P2", "the dialog opens from the keyboard on its first field, with the calm line", (await focusId(t)) === "pf-mode" && (await rowText(t, "#pf-advice")) === "PF and ESI are set by law. Confirm with your compliance advisor before turning them off.");
  await t.selectOption("#pf-mode", "none"); await clip(t, "#pf-save");
  check("P3", "a reason is needed: the message is on the field and the focus goes there", (await focusId(t)) === "pf-reason" && /Choose why/.test(await rowText(t, "#pf-reason-error")));
  await t.selectOption("#pf-reason", "other"); await clip(t, "#pf-save"); const words = await focusId(t);
  await t.fill("#pf-words", "Secretword of the case"); check("P4", "Other asks for words; the months start with the first open one", words === "pf-words" && (await t.locator("#pf-from option").first().innerText()) === "December 2026");
  await clip(t, "#pf-save"); const rows = await list(t, "payroll-pf-settings");
  check("P5", "saved, said and shown", (await dialogGone(t)) && rows.length === 1 && rows[0].mode === "none" && rows[0].from === "2026-12" && /Not applicable/.test(await rowText(t, "#pf-table tbody")) && /Secretword/.test(await rowText(t, "#pf-table tbody")), j(rows));
  await go(n, PI); check("P6", "HR can't change their own", !(await has(t, `[data-pf="${PRIYA}"]`)));
  await as(n, "fin"); await go(n, PI); await t.locator("main").getByLabel("Find").fill("Arjun"); await sleep(t);
  check("P7", "Finance reads it with the reason and can't change it", /Secretword/.test(await rowText(t, "#pf-table tbody")) && !(await has(t, "[data-pf]")));
  await go(n, SLIP, slip(ARJUN, "2026-12")); const s = await main(t);
  check("P8", "the payslip says it in one line and never why; PF and ESI are nil", (await rowText(t, "#payslip-pf")) === "PF: not applicable" && !/Secretword/.test(s) && (await rowText(t, '[data-field="pf"]')) === "₹0");
  await as(n, "emp"); await go(n, SLIP, "?month=2026-12"); check("P9", "the person reads the same", (await rowText(t, "#payslip-pf")) === "PF: not applicable" && !/Secretword/.test(await main(t)));
  await go(n, SLIP, "?month=2026-11"); check("P10", "an approved month is as it was", !(await has(t, "#payslip-pf")) && (await rowText(t, '[data-field="pf"]')) !== "₹0");
  await n.ctx.close();
}

if (ONLY.includes("O")) {
  console.log("\n--- O. Overtime ---");
  const n = await make("fin"), t = n.t;
  await go(n, SLIP, slip(ARJUN, "2026-12")); const before = await main(t);
  await go(n, PI, "?tab=overtime"); const off = await t.locator("#ot-on").isChecked();
  check("O1", "off at first, and the payslip has no overtime", !off && !/Overtime/.test(before));
  check("O2", "the limit is HR's: Finance can't type in it", await t.locator("#ot-cap").isDisabled());
  await t.locator("#ot-on").focus(); await t.keyboard.press("Space"); await sleep(t);
  check("O3", "Finance turns it on from the keyboard; it says from when", (await store(t, "payroll-ot-settings")).enabled && /On since December 2026/.test(await rowText(t, "#ot-switch-card")));
  await go(n, SLIP, slip(ARJUN, "2026-12")); const line = await rowText(t, '[data-source="overtime"]');
  check("O4", "the payslip's line: the minutes, the base, the rate and the amount", /Overtime/.test(line) && /a month over/.test(line) && /2 h weekday at/.test(line) && /3 h weekly off at/.test(line) && /₹[\d,]+\s*$/.test(line), line);
  await as(n, "hr"); await go(n, PI, "?tab=overtime");
  check("O5", "HR can't turn it on or off", await t.locator("#ot-on").isDisabled());
  await t.fill("#ot-cap", "0"); await clip(t, "#ot-cap-save"); const bad = await focusId(t); await t.fill("#ot-cap", "2"); await t.keyboard.press("Enter"); await sleep(t);
  check("O6", "HR sets the limit: whole hours", bad === "ot-cap" && (await store(t, "payroll-ot-settings")).capHours === 2);
  await t.locator("main").getByLabel("Find").fill("Arjun"); await sleep(t); await clip(t, `[data-ot="${ARJUN}"]`); await clip(t, "#ot-save"); const why = await focusId(t);
  await t.fill("#ot-reason", "Agreed pay covers it"); await clip(t, "#ot-save");
  check("O7", "not eligible needs a reason, then shows", why === "ot-reason" && /No/.test(await rowText(t, "#ot-table tbody")) && /Agreed pay/.test(await rowText(t, "#ot-table tbody")));
  await as(n, "emp"); await go(n, SLIP, "?month=2026-12"); check("O8", "then no overtime is paid", !(await has(t, '[data-source="overtime"]')));
  await n.ctx.close();
}

if (ONLY.includes("A")) {
  console.log("\n--- A. Advances ---");
  const n = await make("fin"), t = n.t;
  await go(n, PI, "?tab=advances"); await clip(t, '[data-plan="AD-1"]');
  check("A1", "three months unless they choose, with what it comes to", (await t.inputValue("#plan-months")) === "3" && /₹20,000 a month/.test(await rowText(t, "#plan-months-hint")));
  await t.fill("#plan-months", "0"); await clip(t, "#plan-save"); const bad = await focusId(t); await t.fill("#plan-months", "3"); await clip(t, "#plan-save");
  const row = () => rowText(t, '[data-advance="AD-1"]');
  check("A2", "saved: the plan and the next one due", bad === "plan-months" && /₹20,000 a month, over 3 months, from December 2026/.test(await row()) && /₹20,000 in December 2026/.test(await row()), await row());
  await clip(t, '[data-skip="AD-1"]'); await clip(t, "#skip-save"); const why = await focusId(t); await t.fill("#skip-reason", "Skipword: asked for a break"); await clip(t, "#skip-save");
  check("A3", "a skipped month needs a reason; the next moves on", why === "skip-reason" && /₹20,000 in January 2027/.test(await row()), await row());
  await go(n, SLIP, slip(ROHAN, "2026-12")); check("A4", "nothing in the skipped month", !(await has(t, '[data-source="advance:AD-1"]')));
  await as(n, "rohan"); await go(n, CLAIM); await t.getByRole("radio", { name: /Advances/ }).or(t.getByRole("tab", { name: /Advances/ })).first().click(); await sleep(t);
  const own = await main(t); check("A5", "the person sees what is still out and the next one, never why a month was skipped", /₹20,000 from January 2027's pay/.test(own) && !/Skipword/.test(own), own.slice(0, 500));
  await as(n, "fin"); await go(n, PI, "?tab=advances"); await clip(t, '[data-stop="AD-1"]'); await yes(t);
  check("A6", "stopping asks first, then there is no plan", (await list(t, "advance-recoveries"))[0].plan === null && /No plan yet/.test(await row()));
  await t.fill("#limit", "101"); await clip(t, "#limit-save"); const l1 = await focusId(t); await t.fill("#limit", "30"); await clip(t, "#limit-save");
  check("A7", "the limit: 1 to 100, kept", l1 === "limit" && (await store(t, "advance-recoveries")).limitPct === 30 && /30% of the pay left/.test(await rowText(t, "#limit-card")));
  await n.ctx.close();
}

if (ONLY.includes("I")) {
  console.log("\n--- I. One-time items ---");
  const n = await make("hr"), t = n.t;
  await go(n, PI, "?tab=items"); const row = (id) => rowText(t, `[data-item="${id}"]`);
  check("I1", "HR sees the item waiting and can cancel it, not decide it", /Waiting for Finance/.test(await row("PI-1")) && await has(t, '[data-cancel-item="PI-1"]') && !(await has(t, "#pi-1-approve")));
  await clip(t, "#item-add"); await clip(t, "#item-save"); const f1 = await focusId(t);
  await t.selectOption("#item-userId", ARJUN); await t.selectOption("#item-kind", "other"); await t.selectOption("#item-side", "deduction"); await t.fill("#item-amount", "450"); await clip(t, "#item-save"); const f2 = await focusId(t);
  await t.fill("#item-reason", "Extra laptop charger"); await clip(t, "#item-save");
  check("I2", "adding: the missing field gets the focus; a deduction needs a reason; then it waits", f1 === "item-userId" && f2 === "item-reason" && (await dialogGone(t)) && /Other deduction, Arjun Kapoor/.test(await row("PI-2")) && /− ₹450/.test(await row("PI-2")), j([f1, f2, await row("PI-2")]));
  check("I3", "their own name isn't offered", await (async () => { await clip(t, "#item-add"); const o = await t.locator("#item-userId option").allInnerTexts(); await t.keyboard.press("Escape"); await sleep(t); return !o.includes("Priya Nair") && o.includes("Kabir Shah"); })());
  await as(n, "fin"); await go(n, INBOX); const box = await main(t);
  check("I4", "Finance's inbox has both, with the amount and the month", /Fine: Rohan Gupta/.test(box) && /Other deduction: Arjun Kapoor/.test(box) && /₹500, December 2026/.test(box), box.slice(0, 600));
  await clip(t, '[data-payitem="PI-1"] [data-card], [data-card="payitems"]'); const card = await rowText(t, "[role=dialog]"); check("I5", "its card reads the same and opens the page", /Amount/.test(card) && /Priya Nair/.test(card) && await has(t, "#card-payitem-open"), card.slice(0, 300));
  await clip(t, "#card-payitem-open"); await sleep(t, 800);
  check("I6", "opened on One-time items", t.url().endsWith("?tab=items") && await has(t, "#pi-1-approve"));
  await clip(t, "#pi-1-approve"); await clip(t, ".modal.is-open .ds-btn--primary"); await clip(t, "#pi-2-reject"); await clip(t, ".modal.is-open .ds-btn--danger"); const still = !(await dialogGone(t)); await t.fill("#pi-2-note-text", "He returned it"); await clip(t, ".modal.is-open .ds-btn--danger");
  check("I7", "approved; a rejection asks why", still && /Approved/.test(await row("PI-1")) && /Denied/.test(await row("PI-2")) /* RT2: the shared Denied */ && /He returned it/.test(await row("PI-2")), await row("PI-2"));
  await clip(t, "#item-add"); await t.selectOption("#item-userId", ROHAN); await t.selectOption("#item-kind", "bonus"); await t.fill("#item-amount", "700"); await clip(t, "#item-save");
  check("I8", "what Finance adds, they can't approve themselves", /Waiting/.test(await row("PI-3")) && !(await has(t, "#pi-3-approve")));
  await go(n, SLIP, slip(ROHAN, "2026-12")); const s = await rowText(t, '[data-source="item:PI-1"]');
  check("I9", "the approved one is on the payslip with its reason; the waiting one isn't", /Fine/.test(s) && /One-time: Lost the access card/.test(s) && !(await has(t, '[data-source="item:PI-3"]')), s);
  await as(n, "admin"); await go(n, INBOX); check("I10", "the waiting one is with the Admin", /Bonus: Rohan Gupta/.test(await main(t)));
  await go(n, "access/approval-workflows.html"); check("I11", "the workflow table lists it", /One-time pay items/.test(await main(t)));
  await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. Referral bonuses ---");
  const n = await make("fin"), t = n.t;
  await go(n, PI, "?tab=bonuses"); const r = await rowText(t, '[data-referral="RF-1"]');
  check("B1", "a due bonus: who referred, the amount, the candidate by number only", /Rohan Gupta/.test(r) && /₹25,000/.test(r) && /CN-1/.test(r) && !/Candidateword/.test(await main(t)), r);
  await clip(t, '[data-bonus="RF-1"]'); const items = await list(t, "payitems");
  check("B2", "one click adds it, and it leaves the list", items.at(-1).source === "referral:RF-1" && items.at(-1).amount === 25000 && /No bonus is due/.test(await main(t)), j(items.at(-1)));
  await as(n, "admin"); await go(n, PI, "?tab=items"); await clip(t, "#pi-2-approve"); await clip(t, ".modal.is-open .ds-btn--primary");
  await go(n, SLIP, slip(ROHAN, "2026-12")); check("B3", "approved, it is on the payslip", /One-time, for referral RF-1/.test(await rowText(t, '[data-source="referral:RF-1"]')));
  await n.ctx.close();
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Increments ---");
  const n = await make("fin"), t = n.t;
  await go(n, PI, "?tab=increments"); const m = await main(t), r = () => rowText(t, '[data-recommendation="RC-1"]');
  check("E1", "only what HR approved, with the range; no note and no reason", /8% to 12%/.test(await r()) && /₹99,360 to ₹1,03,040/.test(await r()) && !(await has(t, '[data-recommendation="RC-2"]')) && !/Noteword|Reasonword/.test(m), await r());
  await clip(t, '[data-propose="RC-1"]'); check("E2", "the form is filled in with the lowest gross of the range", (await t.inputValue("#propose-gross")) === "99360" && /This is 8\.0% more/.test(await rowText(t, "#propose-gross-hint")));
  await t.fill("#propose-gross", "110000"); await clip(t, "#propose-save"); const out = await focusId(t); await t.fill("#propose-gross", "100000"); await clip(t, "#propose-save");
  const link = (await store(t, "payroll-rec-links"))?.links;
  check("E3", "outside the range is refused; inside it waits for an Admin, and there is no second one", out === "propose-gross" && Boolean(link?.["RC-1"]) && /Waiting for an Admin/.test(await r()) && !(await has(t, '[data-propose="RC-1"]')), j([out, link, await r()]));
  await go(n, SAL); check("E4", "nothing is applied: the salary page still has the old gross", /₹92,000/.test(await rowText(t, `tr[data-user-id="${ROHAN}"]`) || await main(t)));
  await as(n, "admin"); await go(n, PI, "?tab=increments"); check("E5", "an Admin decides it on Salary structure and makes none here", !(await has(t, "[data-propose]")));
  await n.ctx.close();
}

if (ONLY.includes("V")) {
  console.log("\n--- V. The run ---");
  const n = await make("fin", { seed: FX.run }), t = n.t;
  await go(n, RUN, run("2026-12")); const v = await rowText(t, "#run-variance"), inputs = await rowText(t, "#run-inputs");
  check("V1", "Finance: the variance table, against November, with the source of each flag", /compared with November 2026/.test(v) && ["Overtime paid", "Advance paid back", "One-time item", "Net pay changed", "PF not applicable", "PF voluntary"].every((x) => v.includes(x)) && /AD-1/.test(v) && /5 h/.test(v), v.slice(0, 600));
  const vik = await rowText(t, `#run-variance [data-user-id="${VIKRAM}"]`); check("V2", "a net that changed shows both figures", (vik.match(/₹[\d,]+/g) ?? []).length >= 3 && /%/.test(vik), vik);
  check("V3", "every added line: the amount, how, where from", /₹30,000/.test(inputs) && /Stock count weekend/.test(inputs) && /Item PI-2/.test(inputs) && /Advance AD-1/.test(inputs) && /Referral RF-1/.test(inputs) && /Approved overtime/.test(inputs), inputs.slice(0, 600));
  check("V4", "no reason for PF anywhere on the page", !/Secretword|Skipword/.test(await main(t)));
  const seen = {}; for (const w of ["hr", "mgr"]) { await as(n, w); await go(n, RUN, run("2026-12")); seen[w] = await has(t, "#run-variance"); }
  check("V5", "nobody outside Finance sees the variance", !seen.hr && !seen.mgr, j(seen));
  const recovered = async () => (await list(t, "advance-recoveries"))[0].instalments.length; const was = await recovered();
  await as(n, "admin"); await go(n, RUN, run("2026-12")); await clip(t, "#approve-run"); await sleep(t, 600);
  check("V6", "approving records the instalment, the items and the overtime", was === 0 && (await recovered()) === 1 && (await list(t, "payitems")).filter((i) => i.status === "paid").length === 3 && (await store(t, "payroll-ot-paid")).paid[`${ARJUN}:2026-12`] === 300, await toastText(t));
  await go(n, PI, "?tab=advances"); const a = await rowText(t, '[data-advance="AD-1"]'); check("V7", "the advance: what pay took, what is left, the next one after the skipped month", /₹20,000/.test(a) && /₹40,000/.test(a) && /in February 2027/.test(a), a);
  await go(n, RUN, run("2026-11")); check("V8", "November, approved before any of this, has no such lines", !(await has(t, "#run-inputs")) && /Approved/.test(await rowText(t, "#run-status")));
  await go(n, RUN, run("2026-12")); check("V9", "an approved run keeps its lines", await has(t, "#run-inputs"));
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. The payslip ---");
  const n = await make("rohan", { seed: FX.run }), t = n.t;
  await go(n, SLIP, "?month=2026-12"); const s = await rowText(t, "#payslip");
  check("S1", "the advance: the instalment, what is still out, and when the next is", /Instalment 1, paid back over 3 months\. ₹40,000 is still out, next in February 2027/.test(s), s.slice(0, 900));
  const sum = await t.evaluate(() => { const v = (s) => Number((document.querySelector(s)?.textContent ?? "0").replace(/[^\d]/g, "")), cols = [...document.querySelectorAll("#payslip-cols .payslip__col")].map((c) => [...c.querySelectorAll(".pay-line:not(.pay-line--total) dd")].reduce((a, d) => a + Number(d.textContent.replace(/[^\d]/g, "")), 0)); return [cols[0], v('[data-field="gross"]'), cols[1], v('[data-field="deductions"]'), v('[data-field="net"]')]; });
  check("S2", "the lines add up: the earnings to the gross, the deductions to theirs, and the net is the difference", sum[0] === sum[1] && sum[2] === sum[3] && sum[4] === sum[1] - sum[3], j(sum));
  const pages = async () => ((await t.pdf({ format: "A4", printBackground: true })).toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length, withLines = await pages();
  await t.emulateMedia({ media: "print" }); await sleep(t); const shown = await t.locator(".pay-line__how").first().isVisible(); await SHOT(t, "s-print");
  await t.emulateMedia({ media: null });
  await go(n, SLIP, "?month=2026-11"); const without = await pages();
  check("S3", "printed: the lines are there, on as many A4 pages as a payslip without them", shown && withLines === without && withLines >= 1, j([withLines, without]));
  await as(n, "admin"); await n.t.setViewportSize({ width: 1280, height: 900 }); await go(n, "system/settings.html"); check("S4", "Reset demo data is still there (POLISH-1 (D10): in Settings -> Demo tools, Admin; was the Users header)", /Reset demo data/.test(await t.innerText("#demo-tools")));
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
    const esc = async (n) => { await n.t.keyboard.press("Escape"); await sleep(n.t, 450); if (await has(n.t, "[data-confirm-ok]")) await yes(n.t); };
    const n = await make("hr", { width, theme });
    await go(n, PI); await snap(n, "pf"); await clip(n.t, `[data-pf="${AARAV}"]`); await n.t.selectOption("#pf-mode", "none"); await clip(n.t, "#pf-save"); await snap(n, "pf-dialog", false); await esc(n);
    await go(n, PI, "?tab=overtime"); await snap(n, "overtime-hr"); await go(n, PI, "?tab=items"); await snap(n, "items-hr");
    await as(n, "fin");
    await go(n, PI, "?tab=advances"); await snap(n, "advances"); await clip(n.t, '[data-plan="AD-1"]'); await snap(n, "plan-dialog", false); await esc(n);
    await go(n, PI, "?tab=items"); await clip(n.t, "#item-add"); await n.t.selectOption("#item-kind", "other"); await clip(n.t, "#item-save"); await snap(n, "item-dialog", false); await esc(n);
    await go(n, PI, "?tab=bonuses"); await snap(n, "bonuses"); await go(n, PI, "?tab=increments"); await snap(n, "increments"); await clip(n.t, '[data-propose="RC-1"]'); await snap(n, "propose-dialog", false); await esc(n);
    await go(n, INBOX); await snap(n, "inbox"); await n.ctx.close();
    const r = await make("fin", { width, theme, seed: FX.run });
    await go(r, RUN, run("2026-12")); await snap(r, "run"); await go(r, PI, "?tab=overtime"); await snap(r, "overtime-on"); await go(r, PI, "?tab=items"); await snap(r, "items"); await go(r, PI, "?tab=advances"); await snap(r, "advances-plan");
    await clip(r.t, '[data-skip="AD-1"]'); await snap(r, "skip-dialog", false); await esc(r);
    await go(r, SLIP, slip(ARJUN, "2026-12")); await snap(r, "payslip-overtime"); await as(r, "rohan"); await go(r, SLIP, "?month=2026-12"); await snap(r, "payslip");
    await go(r, CLAIM); await r.t.getByRole("radio", { name: /Advances/ }).or(r.t.getByRole("tab", { name: /Advances/ })).first().click(); await sleep(r.t); await snap(r, "my-advances");
    await as(r, "hr"); await go(r, "recruitment/job-openings.html", "?tab=referrals"); await snap(r, "referrals"); await r.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 80 && shots.every((s) => s[1]), j([shots.length, ...shots.filter((s) => !s[1]).map((s) => s[0])]));
  check("X2", "every text on them reaches its contrast (4.5, large text 3)", dim.size === 0, j([...dim]).slice(0, 560));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 3).join(" | "));
}
await browser.close();
stop();
console.log(`\npy1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);