// PY2's harness (bundled Chromium, headless): the Payment tab of the run page, bank files, the payslip's "Paid on", final settlements (exit plan, statement, approvals, print), arrears,
// bonuses HR approved, the loss-of-pay note and Reset demo data; read by meaning, never by pixels.
// usage: node py2.mjs <app dist> <repo root> <shots dir>   [ONLY=NRLPSABXZ]
// The data is made by the repo's own data layer in a child process (node py2.mjs --fixture <repo root> <file>) and put in the browser's storage before the app loads.
// Now is Wednesday 30 December 2026, 15:00 (IST): November's run is approved, December's is open, Sneha's last day was the 18th ("plain"); "lop" is 20 January 2027.
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-30";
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
  const S = await imp("data/store.js"), PS = await imp("data/payroll-store.js"), RUNS = await imp("data/pay-runs.js"), E = await imp("data/pay-engine.js"), FS = await imp("data/settlements.js");
  const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.record ?? r; };
  const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null"), put = (k, v) => mem.set(`officeos:${k}`, JSON.stringify(v));
  PS.payrollRun(2026, 10);
  for (const key of ["leave-requests", "regularizations"]) { const b = box(key); b.records = b.records.filter((r) => r.status !== "pending" || r.type === "wfh"); put(key, b); }
  must(S.updateUser(AARAV, VIKRAM, { dateOfJoining: "8 Jan 2024" }), "joining date");
  NOW = at("2026-12-16");
  const people = {};
  for (const id of [KABIR, MEERA, SNEHA, ROHAN, VIKRAM, ARJUN]) people[id] = { ifsc: "HDFC0001234" };
  put("employee-records", { version: 1, people, history: [], requests: [], nextReq: 1 });
  must(RUNS.prepareRunWithSnapshot(KABIR, 2026, 11), "prepare"); must(RUNS.approveRunWithSnapshot(AARAV, 2026, 11), "approve");
  const change = must(PS.proposeSalary(KABIR, ROHAN, { gross: 100000, effectiveFrom: "2026-12-01", arrearsFrom: "2026-11-01" }), "salary"); must(PS.decideSalaryProposal(AARAV, change.id, "approve"), "salary ok");
  const rec = (id, userId, f = {}) => ({ id, cycleId: "CY-1", userId, by: SNEHA, kind: "bonus", percentFrom: null, percentTo: null, amount: 20000, note: "Noteword praise", status: "approved", final: null, reason: "Reasonword", decidedBy: PRIYA, decidedAt: "2026-12-10T05:00:00.000Z", savedAt: "2026-12-09T05:00:00.000Z", history: [], ...f });
  put("perf-recommendations", { version: 1, next: 4, list: [rec("RC-1", ARJUN), rec("RC-2", MEERA, { percentFrom: 5, percentTo: 12.5, amount: null })] });
  put("advances", { version: 1, next: 2, list: [{ id: "AD-1", userId: SNEHA, amount: 30000, reason: "Site work", tripId: null, status: "paid", appliedOn: "2026-10-01", requestedAt: "2026-10-01T05:00:00.000Z", viaTrip: false, payout: { date: "2026-10-05", mode: "bank", reference: "UTR1", by: KABIR, at: "2026-10-05T05:00:00.000Z" }, recoveries: [], history: [] }] });
  const asked = "2026-11-18T05:00:00.000Z";
  put("exit-requests", { version: 1, next: 2, notice: {}, list: [{ id: "RS-1", userId: SNEHA, reason: "A new job", note: "", lastDay: "2026-12-18", askedLastDay: "2026-12-18", noticeDays: 30, status: "approved", appliedOn: "2026-11-18", requestedAt: asked, withdrawal: null, history: [{ at: asked, by: SNEHA, what: "requested", note: "" }] }] });
  put("exit-plans", { version: 1, next: 2, list: [{ id: "XP-1", requestId: "RS-1", userId: SNEHA, templateId: "OT-3", templateName: "General exit", baseDate: "2026-12-18", startedBy: PRIYA, startedAt: "2026-11-20T05:00:00.000Z", status: "open", completedBy: null, completedAt: null, letters: [], lettersIssued: [], settlement: { lastDay: "2026-12-18", noticeServed: 20, leaveDays: 0, advancesDue: 30000, note: "", by: PRIYA, at: "2026-12-19T05:00:00.000Z" }, tasks: [] }] });
  NOW = at("2026-12-30");
  PS.payrollRun(2026, 12);
  const days = box("attendance");
  for (let d = 1; d <= 18; d += 1) { const date = `2026-12-${String(d).padStart(2, "0")}`; days.records = days.records.filter((r) => !(r.userId === SNEHA && r.date === date)); days.records.push({ id: `AT-8${days.records.length}`, userId: SNEHA, date, checkIn: "09:20", checkOut: "18:40", history: [] }); }
  put("attendance", days);
  const plain = Object.fromEntries(mem);
  // the settlement approved, Sneha still able to sign in
  const fs1 = must(FS.buildSettlement(PRIYA, "XP-1"), "build"); must(FS.confirmNotice(PRIYA, fs1.id), "confirm the notice (RT3)"); must(FS.sendSettlement(PRIYA, fs1.id), "send"); must(FS.decideSettlement(fs1.id, AARAV, "approve"), "HR ok"); must(FS.decideSettlement(fs1.id, KABIR, "approve"), "Finance ok");
  const settled = Object.fromEntries(mem), nets = Object.fromEntries(Object.entries(box("pay-snapshots").months["2026-11"].rows).map(([id, r]) => [id, r.net]));
  const net = box("settlements").list[0].statement.net;
  // December 2026 read on 20 January 2027: Arjun worked two half days, which the shift rules count and the old count doesn't see
  mem.clear(); for (const [k, v] of Object.entries(plain)) mem.set(k, v);
  NOW = at("2027-01-20");
  PS.payrollRun(2026, 12);
  const short = box("attendance");
  for (const date of ["2026-12-08", "2026-12-09"]) { short.records = short.records.filter((r) => !(r.userId === ARJUN && r.date === date)); short.records.push({ id: `AT-7${short.records.length}`, userId: ARJUN, date, checkIn: "09:20", checkOut: "14:00", history: [] }); }
  put("attendance", short);
  const old = PS.payrollRunFor(ARJUN, 2026, 12), pay = E.payFor(ARJUN, 2026, 12);
  const lop = Object.fromEntries(mem);
  fs.writeFileSync(OUTFILE, JSON.stringify({ plain, settled, lop, info: { nets, net, old: old.lop, lop: pay.lop, workingDays: pay.workingDays } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "NRLPSABXZ";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-py2.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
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
async function make(who, { width = 1280, height = 900, theme = "light", seed = FX.plain, view = VIEW } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${view}T15:00:00+05:30`));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("py2:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("py2:seeded", "1");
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

const RUNQ = (m, tab) => `?month=${m}${tab ? `&tab=${tab}` : ""}`, SETTLE = "payroll/settlement.html", EXIT = "people/exit-plan.html", REQ = "requests/my-requests.html";
const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const grab = async (t, click) => { const [d] = await Promise.all([t.waitForEvent("download", { timeout: 15000 }), click()]); return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), "utf8") }; };
const pay = (t, m = "2026-11") => store(t, "payroll-payments").then((b) => b?.runs?.[m]?.people ?? {});
const tabs = (t) => t.locator("main .ds-segmented__option").allInnerTexts();
const FULL = JSON.parse(FX.plain["officeos:users"] ?? "null")?.records ?? [];
const account = (id) => String(FULL.find((u) => u.id === id)?.bankAccount ?? "");
const makeFile = async (t) => { await clip(t, "#pay-make"); return grab(t, () => t.locator("[data-confirm-ok]").click()); };

if (ONLY.includes("N")) {
  console.log("\n--- N. Who sees what ---");
  const n = await make("fin"), t = n.t;
  await go(n, RUN, RUNQ("2026-11")); check("N1", "Finance: an approved month has Run and Payment, Run first", j(await tabs(t)) === j(["Run", "Payment"]) && await has(t, "#run-rows") && !(await has(t, "#run-payment")), j(await tabs(t)));
  check("N2", "the run page says how far payment is, not that it happens elsewhere", /0 of \d+ paid/.test(await rowText(t, "#run-steps")) && !/outside OfficeOS/.test(await main(t)) && /Payment tab/.test(await rowText(t, "#run-alert")), await rowText(t, "#run-steps"));
  await t.getByRole("radio", { name: "Payment" }).click(); await sleep(t); check("N3", "the tab is in the address and shows the payments", /tab=payment/.test(t.url()) && await has(t, "#run-payment") && !(await has(t, "#run-rows")));
  await t.keyboard.press("ArrowLeft"); await sleep(t); check("N4", "the arrow keys move between them", await has(t, "#run-rows"));
  await go(n, RUN, RUNQ("2026-12", "payment")); check("N5", "an open month has no Payment tab, whatever the address says", !(await has(t, "#run-payment")) && !(await has(t, "main .ds-segmented")));
  await go(n, PI); const fin = await tabs(t); await as(n, "hr"); await go(n, PI); const hr = await tabs(t);
  check("N6", "Payroll inputs: Arrears and Settlements for Finance, Settlements alone for HR", fin.slice(-2).join() === "Arrears,Settlements" && fin.includes("Bonuses") && hr.at(-1) === "Settlements" && !hr.includes("Arrears"), j([fin, hr]));
  await go(n, RUN, RUNQ("2026-11", "payment")); const hrRun = await main(t); check("N7", "HR doesn't get the payments", !/To pay/.test(hrRun) && !(await has(t, "#run-payment")));
  await n.ctx.close();
  const s = await make("rohan", { seed: FX.settled }); await go(s, SETTLE, "?id=FS-1"); check("N8", "someone else's settlement isn't theirs to see", /isn't yours to see/.test(await main(s.t)) && !/Sneha/.test(await main(s.t)));
  await go(s, SLIP, slip(ROHAN, "2026-11")); check("N9", "a payslip not paid yet says so", /Approved: not paid yet/.test(await main(s.t))); await s.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Reset demo data ---");
  const n = await make("admin", { seed: FX.settled }), t = n.t;
  const marked = ["pay-snapshots", "payitems", "payroll-pf-settings", "payroll-ot-settings", "advance-recoveries", "payroll-payments", "payroll-files", "settlements", "payroll-arrears", "payroll-notices", "home-locations", "shift-assignments", "pay-rules", "pay-structures", "pay-settings", "leave-policy", "tasks", "helpdesk-tickets", "a-store-of-tomorrow"];
  await t.evaluate((keys) => { for (const k of keys) if (!localStorage.getItem("officeos:" + k)) localStorage.setItem("officeos:" + k, JSON.stringify({ version: 99, marker: true })); localStorage.setItem("officeos:assets", "\"old site\""); localStorage.setItem("officeos:device-token", "\"dt\""); }, marked);
  await go(n, "system/settings.html"); const said = await body(t);   // POLISH-1 (D10): Settings -> Demo tools, a typed RESET; the question is the card's note (was the Users header + a confirm)
  await t.fill("#demo-reset-word", "RESET"); await t.click("#demo-reset"); await t.waitForLoadState("load"); await sleep(t, 1200);
  const left = await t.evaluate((keys) => Object.keys(localStorage).filter((k) => keys.includes(k.slice(9)) || /marker/.test(localStorage.getItem(k))), marked);
  check("R1", "nothing is left of the six stores it used to skip, the prepared runs, PY1's and PY2's stores or one it has never heard of", left.length === 0, j(left));
  const kept = await t.evaluate(() => ["session", "assets", "device-token", "sidebar"].map((k) => localStorage.getItem("officeos:" + k) !== null));
  check("R2", "the sign-in, this device, the screen choices and the old site's inventory stay", kept.every(Boolean) && /\/system\/settings/.test(t.url()) /* POLISH-1: was users-list */, j(kept));
  check("R3", "the question says all of it goes", /everything added or changed in this browser/.test(said) && /stay signed in/.test(said));
  await go(n, RUN, RUNQ("2026-11")); check("R4", "November's run isn't approved any more", !(await has(t, "main .ds-segmented")) && !/approved this run/.test(await main(t)), (await main(t)).slice(0, 400));
  await n.ctx.close();
}

if (ONLY.includes("L")) {
  console.log("\n--- L. The loss-of-pay note ---");
  const n = await make("fin", { seed: FX.lop, view: "2027-01-20" }), t = n.t;
  await go(n, SLIP, slip(ARJUN, "2026-12"));
  const text = await main(t), days = I.lop.days, shown = await rowText(t, '[data-field="lop-days"]'), paid = await rowText(t, '[data-field="days-paid"]');
  check("L0", "the case: the old count says none, the pay was cut", I.old.days === 0 && days > 0 && I.lop.amount > 0, j([I.old, I.lop]));
  check("L1", "the payslip says the days the money was worked out with", shown === String(days) && paid === String(I.workingDays - days), j([shown, paid]));
  check("L2", "and the note says the same days and the same money", text.includes(`Loss of pay: ${inr(I.lop.amount)} for ${days === 1 ? "1 day" : `${days} days`}`), text.slice(-900));
  await go(n, RUN, RUNQ("2026-12")); const checks = await rowText(t, "#run-checks");
  check("L3", "the run page's check counts them too", !/No one has unpaid days/.test(checks) && /unpaid days/.test(checks), checks);
  await n.ctx.close();
}

if (ONLY.includes("P")) {
  console.log("\n--- P. Payment ---");
  const n = await make("fin"), t = n.t;
  await go(n, RUN, RUNQ("2026-11", "payment"));
  const ids = [MEERA, SNEHA, ROHAN, VIKRAM, ARJUN, KABIR], total = ids.reduce((s, id) => s + I.nets[id], 0);
  check("P1", "who can be paid, and who can't, with why", (await rowText(t, '[data-stat="pp-ready"]')).includes(inr(total)) && /No IFSC/.test(await rowText(t, "#pay-no-bank")) && /Priya Nair/.test(await rowText(t, "#pay-no-bank")) && !/Rohan/.test(await rowText(t, "#pay-no-bank")), j([await rowText(t, "#pay-no-bank"), await rowText(t, '[data-stat="pp-ready"]'), inr(total)]));
  const seen = await main(t); check("P2", "accounts show the last four digits only", FULL.filter((u) => u.bankAccount).every((u) => !seen.includes(String(u.bankAccount).replace(/\s/g, ""))) && seen.includes(`•••• ${account(ROHAN).slice(-4)}`));
  await clip(t, `[data-hold="${MEERA}"]`); await t.locator("#pay-form button, .modal__footer .ds-btn--primary").last().click(); await sleep(t);
  check("P3", "holding needs a reason, on the field", (await rowText(t, "#pay-reason-error")).length > 5); await t.fill("#pay-reason", "Bank asked to wait"); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t);
  check("P4", "held, with the reason, and out of the next file", (await pay(t))[MEERA]?.state === "held" && /Held/.test(await rowText(t, `[data-payment="${MEERA}"]`)) && /Bank asked to wait/.test(await rowText(t, `[data-payment="${MEERA}"]`)));
  await t.locator("#pay-make").focus(); await t.keyboard.press("Enter"); await sleep(t); const ask = await body(t);
  const f = await grab(t, () => t.locator("[data-confirm-ok]").click()); await sleep(t);
  const lines = f.text.trimEnd().split("\r\n"), sum = lines.slice(1).reduce((s, l) => s + Number(/"?(\d+)\.00"?,/.exec(l)[1]), 0);
  check("P5", "the question names the count, the total and who is left out", ask.includes(`5 payments, ${inr(total - I.nets[MEERA])}`) && /left out/.test(ask), ask.slice(-500));
  check("P6", "the file: its columns, five people, full account numbers, paise, and the total", f.name === "bank-file-2026-11-BF-1.csv" && lines[0].replace(/"/g, "") === "Serial,Beneficiary name,Account number,IFSC,Amount,Narration,Employee ID" && lines.length === 6 && f.text.includes(account(ROHAN)) && /Salary November 2026/.test(lines[1]) && sum === total - I.nets[MEERA], f.text.slice(0, 300));
  const kept = j(await t.evaluate(() => Object.entries(localStorage).filter(([k]) => /payroll-files|payroll-payments|audit-trail/.test(k))));
  check("P7", "nothing kept holds an account number", FULL.filter((u) => u.bankAccount).every((u) => !kept.includes(String(u.bankAccount))) && (await store(t, "payroll-files")).list.length === 1);
  const again = await grab(t, () => t.locator('[data-file-again="BF-1"]').click()); check("P8", "downloading it again gives the same bytes", again.text === f.text);
  check("P9", "nobody marks their own pay", !(await has(t, `[data-paid="${KABIR}"]`)) && /Someone else marks yours/.test(await rowText(t, `[data-payment="${KABIR}"]`)));
  await clip(t, `[data-failed="${VIKRAM}"]`); await t.fill("#pay-reason", "Account closed"); await t.locator(".modal__footer .ds-btn--danger").click(); await sleep(t);
  await clip(t, '[data-file-paid="BF-1"]'); await t.fill("#pay-reference", "UTR-77881"); await t.fill("#pay-paidOn", "2026-12-31"); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t);
  check("P10", "a day in the future is refused on its field", /future/.test(await rowText(t, "#pay-paidOn-error"))); await t.fill("#pay-paidOn", "2026-12-15"); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t);
  check("P11", "and a day before the approval", /before the approval/.test(await rowText(t, "#pay-paidOn-error"))); await t.fill("#pay-paidOn", "2026-12-29"); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t);
  const p = await pay(t); check("P12", "the whole file is marked paid, but for their own and the one that failed", [SNEHA, ROHAN, ARJUN].every((id) => p[id].state === "paid" && p[id].paidOn === "2026-12-29") && p[KABIR].state === "in-file" && p[VIKRAM].state === "failed", j(p));
  const b = await makeFile(t); await sleep(t); check("P13", "the next file holds only the failed one", b.name.endsWith("BF-2.csv") && b.text.trimEnd().split("\r\n").length === 2 && b.text.includes(VIKRAM));
  await as(n, "admin"); await go(n, RUN, RUNQ("2026-11", "payment")); await clip(t, `[data-paid="${KABIR}"]`); await t.fill("#pay-reference", "UTR-77882"); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t);
  check("P14", "an Admin marks Finance's", (await pay(t))[KABIR].state === "paid");
  await as(n, "rohan"); await go(n, SLIP, "?month=2026-11"); const own = await main(t); check("P15", "the payslip says the day, never the reference or the file", /Paid on 29 Dec 2026/.test(own) && !/UTR|BF-/.test(own), own.slice(0, 300));
  await go(n, "payroll/payslips.html"); check("P16", "and so does the list of payslips", /Paid on 29 Dec 2026/.test(await main(t)));
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Final settlement ---");
  const n = await make("hr"), t = n.t;
  await go(n, EXIT, "?id=XP-1"); check("S1", "the exit plan offers the statement", await has(t, "#statement-build") && /Settlement record/.test(await main(t))); await clip(t, "#statement-build");
  check("S2", "it opens as a draft with every line's source and how", /settlement\.html\?id=FS-1/.test(t.url()) && /Draft/.test(await rowText(t, "#settlement-steps-card")) && (await t.locator("#settlement [data-line]").count()) > 3 && (await t.locator("#settlement .pay-line__how").allInnerTexts()).every((x) => x.length > 5) && /10 days short of 30 days/.test(await rowText(t, '[data-line="notice"]')), await main(t));
  await clip(t, "#notice-waive"); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t); check("S3", "waiving the notice needs a reason", (await rowText(t, "#waive-text-error")).length > 5);
  await t.fill("#waive-text", "Agreed with the team"); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t); check("S4", "waived: the line says so and takes nothing", /waived by HR/.test(await rowText(t, '[data-line="notice"]')) && (await rowText(t, '[data-field="notice"]')) === "₹0"); await clip(t, "#notice-charge");
  // RT3: charged again, the notice line is only proposed: it can't be sent until HR confirms it
  const proposed = { line: await has(t, '[data-line="notice"][data-proposed] .rt3-proposed'), advice: await has(t, "#settlement-notice-proposed"), button: await has(t, "#notice-confirm") };
  await clip(t, "#notice-confirm");
  check("S4b", "RT3: the notice line is proposed until HR confirms it; confirmed, it is a plain line", proposed.line && proposed.advice && proposed.button && !(await has(t, '[data-line="notice"][data-proposed] .rt3-proposed')) && !(await has(t, "#notice-confirm")) && (await store(t, "settlements")).list[0].noticeConfirmed?.by === "EMP-1003", j(proposed));
  await clip(t, "#settlement-send"); await yes(t); check("S5", "sent: whoever built it can't decide it", /Waiting for HR/.test(await rowText(t, "#settlement-steps-card")) && !(await has(t, "#settlement-approve")));
  await as(n, "admin"); await go(n, INBOX); const row = t.locator('[data-settlement="FS-1"]'); check("S6", "it waits in the next approver's inbox", (await row.count()) === 1 && /Final settlement: Sneha Rao/.test(await row.innerText()));
  await go(n, SETTLE, "?id=FS-1"); await clip(t, "#settlement-approve"); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t); check("S7", "HR's step is done", /Waiting for Finance/.test(await rowText(t, "#settlement-steps-card")));
  await as(n, "fin"); await go(n, HOME); const b = await bell(t); check("S8", "Finance's bell names it", /Final settlement/.test(b), b.slice(0, 300));
  await t.locator('#bell-panel [data-card="settlements"]').click(); await sleep(t); check("S9", "the card shows the net and opens the statement", await has(t, "#card-settlement-open") && (await body(t)).includes(inr(I.net)));
  await clip(t, "#card-settlement-open"); await t.waitForLoadState("load"); await sleep(t, 600); await clip(t, "#settlement-approve"); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t);
  const st = (await store(t, "settlements")).list[0]; check("S10", "approved: the advance is closed and the statement is kept", st.status === "approved" && st.statement.net === I.net && (await store(t, "advance-recoveries")).list.some?.((x) => JSON.stringify(x).includes("FS-1")) !== false, j(st.status));
  await clip(t, "#settlement-pay"); await t.waitForSelector("#run-payment", { timeout: 8000 }).catch(() => {}); check("S11", "the same Payment tab, the settlement as a row of its own, even before that month's run is approved", await has(t, '[data-payment="FS-1"]') && /Settlement FS-1/.test(await rowText(t, '[data-payment="FS-1"]')), j(await rowText(t, '[data-payment="FS-1"]')));
  const f = await makeFile(t); await sleep(t); check("S12", "its file says Settlement", /Settlement December 2026/.test(f.text) && f.text.trimEnd().split("\r\n").length === 2);
  await clip(t, '[data-paid="FS-1"]'); await t.fill("#pay-reference", "UTR-90001"); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t); check("S13", "paid", (await store(t, "settlements")).list[0].status === "paid");
  await as(n, "mgr"); await go(n, REQ); await clip(t, "#my-settlement"); const own = await main(t);
  check("S14", "the person reads their own: the figures and the day, no notes, no steps", /Your final settlement/.test(own) && own.includes(inr(I.net)) && /30 Dec 2026/.test(own) && !/Agreed with the team|UTR|History|Where it stands/.test(own), own.slice(0, 500));
  await t.emulateMedia({ media: "print" }); const printed = await t.evaluate(() => ({ sheet: document.querySelector("#settlement").getBoundingClientRect().height > 200, head: getComputedStyle(document.querySelector(".ds-page-header")).display, side: getComputedStyle(document.querySelector(".sidebar")).display })); check("S15", "printed, it is the statement alone", printed.sheet && printed.head === "none" && printed.side === "none", j(printed)); await t.emulateMedia({ media: "screen" });
  await as(n, "hr"); await go(n, EXIT, "?id=XP-1"); check("S16", "the exit plan shows where it stands", /Paid/.test(await rowText(t, "#exit-statement")));
  await go(n, PI, "?tab=settlements"); await t.locator('#encash-card input[name="earned"]').check(); await clip(t, "#encash-save"); check("S17", "HR chooses the leave that is paid out", j((await store(t, "settlements")).encashable) === j(["earned"]));
  await as(n, "fin"); await go(n, PI, "?tab=settlements"); check("S18", "Finance reads it and can't change it", !(await has(t, "#encash-save")) && /Earned leave/.test(await rowText(t, "#encash-card")));
  await n.ctx.close();
  const w = await make("hr"); await go(w, EXIT, "?id=XP-1"); await clip(w.t, "#statement-build"); await go(w, EXIT, "?id=XP-1");
  await clip(w.t, '#recovery-rows [data-waive]'); await w.t.fill("#recovery-waive-reason", "Kept for the handover week"); await w.t.locator('button[form="recovery-waive-form"]').click(); await sleep(w.t);   // FT1 (behaviour; the asset gate: react/ft1.mjs)
  check("S19", "an unfinished settlement doesn't stop the exit, and is said there", /The exit can be completed without it/.test(await rowText(w.t, "#exit-settlement-state")) && await w.t.locator("#exit-complete-go").isEnabled()); await w.ctx.close();
}

if (ONLY.includes("A")) {
  console.log("\n--- A. Arrears ---");
  const n = await make("fin"), t = n.t;
  await go(n, SAL); await t.locator(`tr[data-user-id="${ARJUN}"] button`, { hasText: /Change|Edit|Set/ }).first().click(); await sleep(t); await t.fill("#salary-gross", "90000"); await t.fill("#salary-month", "2027-01"); await t.fill("#salary-arrears", "2027-02"); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t);
  check("A1", "arrears can't start after the salary does: said on the field", /before the new salary/.test(await rowText(t, "#salary-arrears-error")), await body(t)); await t.fill("#salary-arrears", "2026-11"); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t);
  check("A2", "the month goes with the proposal", JSON.stringify(await store(t, "salary-proposals")).includes('"arrearsFrom":"2026-11-01"'));
  await go(n, PI, "?tab=arrears"); const card = await rowText(t, "main [data-arrears]"); check("A3", "an approved change shows its months and the total", /November 2026/.test(card) && /₹1,00,000 instead of ₹92,000/.test(card) && /Total/.test(card), card);
  await clip(t, "[data-add-arrears]"); await yes(t); const items = await list(t, "payitems"); check("A4", "added once, as one item that waits", items.length === 1 && items[0].kind === "arrears" && items[0].status === "waiting" && !(await has(t, "[data-add-arrears]")) && /PI-|Waiting/.test(await main(t)), j(items));
  await go(n, PI, "?tab=items"); check("A5", "it is an ordinary one-time item: whoever added it can't approve it", /Arrears/i.test(await rowText(t, "#items-list")) && !(await has(t, "#items-list [id$=approve]")));
  await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. Bonuses HR approved ---");
  const n = await make("fin"), t = n.t;
  await go(n, PI, "?tab=bonuses"); const card = await rowText(t, "#recommended-card"); check("B1", "the person and the amount or the range, never the note or the reason", /Arjun Kapoor/.test(card) && /₹20,000/.test(card) && /5% to 12.5%/.test(card) && !/Noteword|Reasonword/.test(await body(t)), card);
  await clip(t, '[data-recommended="RC-2"]'); await t.fill("#recommended-amount", "1"); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t); check("B2", "outside the range is refused on the field", /Stay inside/.test(await rowText(t, "#recommended-amount-error"))); await t.keyboard.press("Escape"); await sleep(t); if (await has(t, "[data-confirm-ok]")) await yes(t);
  await clip(t, '[data-recommended="RC-1"]'); await t.locator('.modal__footer [type="submit"]').click(); await sleep(t); const items = await list(t, "payitems"); check("B3", "one bonus item that waits, once", items.length === 1 && items[0].kind === "bonus" && items[0].status === "waiting" && !(await has(t, '[data-recommended="RC-1"]')), j(items));
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. Screens, light and dark, 1280 and 412 ---");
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
    const n = await make("fin", { width, theme }), t = n.t;
    await go(n, RUN, RUNQ("2026-11")); await snap(n, "run");
    await go(n, RUN, RUNQ("2026-11", "payment")); await snap(n, "payment"); await clip(t, `[data-hold="${MEERA}"]`); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t); await snap(n, "hold-dialog", false); await esc(n);
    await clip(t, "#pay-make"); await snap(n, "file-question", false); await grab(t, () => t.locator("[data-confirm-ok]").click()); await sleep(t);
    await clip(t, `[data-failed="${VIKRAM}"]`); await t.fill("#pay-reason", "Account closed"); await t.locator(".modal__footer .ds-btn--danger").click(); await sleep(t); await clip(t, `[data-paid="${ROHAN}"]`); await snap(n, "paid-dialog", false); await t.fill("#pay-reference", "UTR-77881"); await t.locator(".modal__footer .ds-btn--primary").click(); await sleep(t, 3500); await snap(n, "payment-after");
    if (width === 412) { await t.locator("#pay-files").scrollIntoViewIfNeeded(); const w = await t.evaluate(() => { const s = document.querySelector("#pay-files .pp-scroll"); return [s.scrollWidth > s.clientWidth + 20, document.scrollingElement.scrollWidth <= innerWidth + 1]; }); check(`X0-${theme}`, "on a phone the bank files scroll inside their own box, not the page", w[0] && w[1], j(w)); }
    await go(n, PI, "?tab=arrears"); await snap(n, "arrears"); await go(n, PI, "?tab=bonuses"); await snap(n, "bonuses"); await clip(t, '[data-recommended="RC-2"]'); await snap(n, "bonus-dialog", false); await esc(n);
    await go(n, PI, "?tab=settlements"); await snap(n, "settlements-due"); await go(n, SAL); await t.locator(`tr[data-user-id="${ARJUN}"] button`, { hasText: /Change|Edit|Set/ }).first().click(); await sleep(t); await snap(n, "salary-dialog", false); await esc(n);
    await as(n, "rohan"); await go(n, SLIP, "?month=2026-11"); await snap(n, "payslip-paid"); await as(n, "hr"); await go(n, EXIT, "?id=XP-1"); await snap(n, "exit-plan"); await clip(t, "#statement-build"); await snap(n, "settlement-draft"); await go(n, PI, "?tab=settlements"); await snap(n, "settlements-hr");
    await as(n, "admin"); await go(n, "system/settings.html"); await t.locator("#demo-tools").scrollIntoViewIfNeeded(); await t.fill("#demo-reset-word", "RESET"); await sleep(t); await snap(n, "reset-question", false); await n.ctx.close();   // POLISH-1 (D10)
    const s = await make("fin", { width, theme, seed: FX.settled }); await go(s, SETTLE, "?id=FS-1"); await snap(s, "settlement-approved"); await go(s, RUN, RUNQ("2026-12", "payment")); await snap(s, "settlement-payment"); await as(s, "mgr"); await go(s, SETTLE, "?id=FS-1"); await snap(s, "settlement-own"); await go(s, HOME); await bell(s.t); await snap(s, "bell", false); await s.ctx.close();
    const l = await make("fin", { width, theme, seed: FX.lop, view: "2027-01-20" }); await go(l, SLIP, slip(ARJUN, "2026-12")); await snap(l, "payslip-lop"); await l.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 84 && shots.every((s) => s[1]), j([shots.length, ...shots.filter((s) => !s[1]).map((s) => s[0])]));
  check("X2", "every text on them reaches its contrast (4.5, large text 3)", dim.size === 0, j([...dim]).slice(0, 1400));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 3).join(" | "));
}
await browser.close();
stop();
console.log(`\npy2: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);