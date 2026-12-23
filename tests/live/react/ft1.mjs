// FT1's harness (bundled Chromium, headless): Connected apps, the ticket id and salary fields, asset recovery and the notice on an exit, the new
// reports and the masters' one-line descriptions, read by meaning (words, attributes, what the stores hold after a press), never by pixels.
// usage: node ft1.mjs <app dist> <repo root> <shots dir>   [ONLY=GATSXNRMVE]
//   G  who opens Connected apps (the Admin only: sidebar, page, search)       A  connect, settings, never a secret, disconnect, audit, Back
//   T  ticket ids HD-0042: lists, page, copy, search with or without zeros     S  salary fields on a new ticket, the Salary chip, the payslip link
//   X  asset recovery on the exit plan: rows, marks, waiver, the gate          N  notice: countdown, grade days, HR's waiver, the leaver's line
//   R  reports: the new groups, a run, the CSV with one audit row, scope       M  masters: a one-line description on every card
//   V  1280 and 412, light and dark: no sideways scroll; shots                 E  no page or console error
// The data is made by the repo's own data layer in a child process (node ft1.mjs --fixture <repo root> <file>) and put in the browser's storage
// before the app loads. Today is Thursday 17 December 2026 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-17", LAST = "2027-01-06";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const NOW = Date.UTC(2026, 11, 17, 10, 0) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), MD = await imp("data/master-data.js"), XN = await imp("data/exit-notice.js"), AR = await imp("data/asset-register.js");
  const EX = await imp("data/exits.js"), HD = await imp("data/helpdesk.js"), RO = await imp("config/roles.js");
  const must = (r, what) => { if (!r || r.ok === false) throw new Error(`${what}: ${r?.error}`); return r.record ?? r; };
  S.getAllUsers();
  must(MD.addEntry(PRIYA, "grades", { code: "GR-L3", label: "Level 3", level: 3 }), "grade");
  const gid = MD.entriesOf(PRIYA, "grades").find((e) => e.code === "GR-L3").id;
  must(MD.changeEntry(PRIYA, "designations", "SENIOR-SOFTWARE-ENGINEER", { gradeId: gid }), "designation grade");
  must(XN.setGradeNotice(PRIYA, gid, 60), "grade notice");
  const extra = AR.listAssets(AARAV).find((a) => a.status === "in-store" && a.category !== "consumable");
  must(AR.issueAsset(AARAV, extra.id, { personId: ROHAN, date: "2026-12-01", condition: "good" }), "issue");
  const rs = must(EX.requestExit(ROHAN, { reason: "A new job", lastDay: LAST, note: "" }, VIEW), "resign");
  must(EX.decideExit(rs.id, SNEHA, "approve"), "manager");
  must(EX.decideExit(rs.id, PRIYA, "approve", "", { lastDay: LAST }), "hr");
  const xp = must(EX.startExitPlan(PRIYA, rs.id, "OT-3"), "plan");
  must(HD.createTicket(ROHAN, { category: "Benefits", subject: "Health cover", description: "Who is covered?" }, null, VIEW), "t1");
  const months = HD.ownPayslipMonths(ARJUN, VIEW);
  must(HD.createTicket(ARJUN, { category: "Payslip and pay", subject: "Allowance missing", description: "My HRA is missing", salary: { reason: "Missing allowance", month: months[0] } }, null, VIEW), "t2");
  const held = AR.recoveryRowsOf(ROHAN, null).held.map((a) => ({ id: a.assetId, tag: a.tag }));
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem), info: { plan: xp.id, request: rs.id, extra: { id: extra.id, tag: extra.tag }, held, months, gid,
    hrSeesPayslips: RO.permissionsOf({ role: "hr" }).includes("payslips:view") } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "GATSXNRMVE";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-ft1.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], rohan: ["Rohan Gupta", ROHAN], emp: ["Arjun Kapoor", ARJUN] };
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
const HOME = "account/my-profile.html", APPS = "system/connected-apps.html", APP = "system/connected-app.html", PLAN = `people/exit-plan.html?id=${I.plan}`;
async function make(who, { width = 1280, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: N });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T15:00:00+05:30`));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("ft1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ft1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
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
  n.who = who;
}
async function go(n, page) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const text = async (t, sel) => (await texts(t, sel))[0] ?? "";
const has = async (t, sel) => (await t.locator(sel).count()) > 0;
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 450); };
const events = async (t) => (await store(t, "audit-trail"))?.events ?? [];
const toasts = (t) => texts(t, ".toast");
const submit = async (t, form) => { await t.locator(`button[form="${form}"][type="submit"]`).click({ timeout: 8000 }); await sleep(t, 500); };
const confirmYes = async (t, name) => { await t.locator(".modal.is-open").last().getByRole("button", { name }).click({ timeout: 8000 }); await sleep(t, 500); };
const sideLink = (t, words) => t.evaluate((w) => [...document.querySelectorAll(".sidebar a:not(.nav__pin)")].filter((a) => a.textContent.includes(w)).map((a) => a.getAttribute("href")), words);
const backText = (t) => t.evaluate(() => document.querySelector("#back-link")?.getAttribute("aria-label") ?? "");
const rowState = (t, asset) => t.evaluate((a) => { const r = document.querySelector(`#recovery-rows [data-asset="${a}"]`); return r ? { state: r.dataset.state, settled: r.dataset.settled, waived: Boolean(r.querySelector("[data-waived]")) } : null; }, asset);

if (ONLY.includes("G")) {
  console.log("\n--- G. Who may open Connected apps ---");
  const n = await make("admin");
  await go(n, HOME);
  check("G1", "the Admin's sidebar has Connected apps once, in System", j(await sideLink(n.t, "Connected apps")) === j([`/pages/${APPS}`]), j(await sideLink(n.t, "Connected apps")));
  for (const who of ["hr", "fin", "mgr", "emp"]) {
    await as(n, who); await go(n, HOME);
    const seen = (await sideLink(n.t, "Connected apps")).length;
    await go(n, APPS); const list = n.t.url();
    await go(n, `${APP}?app=slack`);
    check(`G2-${who}`, `${who}: no link; neither page opens (403)`, seen === 0 && /403/.test(list) && /403/.test(n.t.url()), `${seen} ${list} ${n.t.url()}`);
  }
  await as(n, "admin"); await go(n, HOME);
  const box = n.t.locator('.topbar__search input[type="search"]');
  await box.click(); await box.fill("connected apps"); await sleep(n.t, 500);
  check("G3", "the Admin's search finds Connected apps", /Connected apps/.test(await n.t.evaluate(() => document.querySelector("#search-results")?.innerText ?? "")));
  await n.ctx.close();
}

if (ONLY.includes("A")) {
  console.log("\n--- A. Connect, change, never a secret, disconnect ---");
  const n = await make("admin"), t = n.t;
  await go(n, APPS);
  const cards = await t.evaluate(() => [...document.querySelectorAll(".ft1-card")].map((c) => [c.dataset.app, c.dataset.state]));
  check("A1", "nine apps, each Not connected, with its purpose and Set up", cards.length === 9 && cards.every(([, s]) => s === "not-connected") && (await texts(t, ".ft1-card__purpose")).every((x) => x.length > 10), j(cards));
  check("A2", "the demo note says no real connection is made", /Demo: no real connection is made until the live backend is on\./.test(await t.evaluate(() => document.querySelector("main").innerText)));
  check("A3", "a sidebar page: no Back control", !(await has(t, "#back-link")));
  await clip(t, '.ft1-card[data-app="slack"] a');
  check("A4", "Set up opens the app's page with Back to Connected apps", /connected-app\.html\?app=slack/.test(t.url()) && (await backText(t)) === "Back to Connected apps", `${t.url()} ${await backText(t)}`);
  await t.fill("#ft1-f-workspace", "Northwind"); await t.fill("#ft1-f-channel", "xoxb-1234567890-abcdefghij");
  await clip(t, "#ft1-save");
  const refused = await text(t, "#ft1-f-channel-error, .form-error");
  check("A5", "a value shaped like a token is refused and nothing is stored", /Keys, tokens and passwords/.test(refused + (await text(t, "#ft1-error"))) && !(await store(t, "connected-apps")), refused);
  await t.fill("#ft1-f-channel", "#announcements");
  await clip(t, "#ft1-save");
  const saved = await store(t, "connected-apps"), row = saved?.list?.find((x) => x.key === "slack");
  check("A6", "Connect records the intent: Connected, by the Admin, demo, only the app's own non-secret fields", row?.status === "connected" && row.by === AARAV && row.demo === true && j(Object.keys(row.settings).sort()) === j(["channel", "workspace"]) && (await t.getAttribute("#ft1-state", "data-app-state")) === "connected", j(row));
  check("A7", "the toast says it is a demo", (await toasts(t)).some((x) => /Demo: no real connection/.test(x)), j(await toasts(t)));
  let ev = (await events(t)).filter((e) => e.kind.startsWith("integration-"));
  check("A8", "one audit row: the app's key and the field names, never a value", ev.length === 1 && ev[0].kind === "integration-connected" && /slack/.test(ev[0].detail) && !/Northwind|announcements/.test(j(ev)), j(ev));
  const keys = await t.evaluate(() => Object.keys(localStorage).filter((k) => /connected-apps/.test(k)).map((k) => localStorage.getItem(k)).join(" "));
  check("A9", "no key, token or password anywhere in the store", !/xox|token|password|secret/i.test(keys), keys.slice(0, 200));
  await t.fill("#ft1-f-channel", "#general"); await clip(t, "#ft1-save");
  ev = (await events(t)).filter((e) => e.kind.startsWith("integration-"));
  check("A10", "a change is saved and audited by field name only", (await store(t, "connected-apps")).list.find((x) => x.key === "slack").settings.channel === "#general" && ev.some((e) => e.kind === "integration-changed" && /channel/.test(e.detail) && !/general/.test(e.detail)), j(ev));
  await clip(t, "#ft1-disconnect"); await confirmYes(t, "Disconnect");
  ev = (await events(t)).filter((e) => e.kind.startsWith("integration-"));
  check("A11", "Disconnect asks first, then it reads Not connected; audited", (await t.getAttribute("#ft1-state", "data-app-state")) === "not-connected" && ev.some((e) => e.kind === "integration-disconnected"), j(ev.map((e) => e.kind)));
  check("A12", "its history lists connect, change and disconnect", (await texts(t, "#ft1-history li")).length >= 3);
  await go(n, `${APP}?app=nothing`);
  check("A13", "an unknown app says so", await has(t, "#ft1-missing"));
  await clip(t, "#back-link");
  check("A14", "Back returns to Connected apps", /connected-apps\.html/.test(t.url()), t.url());
  await n.ctx.close();
}

if (ONLY.includes("T")) {
  console.log("\n--- T. Ticket ids: HD-0042 everywhere ---");
  const e = await make("emp");
  await go(e, "requests/my-requests.html?tab=helpdesk");
  check("T1", "My requests lists the ticket as HD-0002", (await texts(e.t, ".hd-row__meta")).some((x) => x.startsWith("HD-0002,")), j(await texts(e.t, ".hd-row__meta")));
  await e.ctx.close();
  const n = await make("hr"), t = n.t;
  await go(n, "helpdesk/queue.html");
  const small = await texts(t, "#queue-card tbody tr[data-ticket] .hd-cell small");
  check("T2", "the queue shows HD-0001 and HD-0002", small.some((x) => x.startsWith("HD-0001,")) && small.some((x) => x.startsWith("HD-0002,")), j(small));
  const search = t.locator("#queue-card .ds-field--search input");
  const found = async (q) => { await search.fill(q); await sleep(t, 350); return t.evaluate(() => [...document.querySelectorAll("#queue-card tbody tr[data-ticket]")].map((r) => r.dataset.ticket)); };
  const hits = { "HD-0002": await found("HD-0002"), "hd-2": await found("hd-2"), "#2": await found("#2"), "2": await found("2"), "0002": await found("0002") };
  check("T3", "the search finds it with or without zeros (HD-0002, hd-2, #2, 2, 0002)", Object.values(hits).every((x) => x.includes("HD-2") && !x.includes("HD-1")), j(hits));
  await search.fill("");
  await go(n, "helpdesk/ticket.html?id=HD-0002");
  check("T4", "?id=HD-0002 opens HD-2: the subtitle says HD-0002", (await text(t, "#ticket-id [data-field=ticket-id]")) === "HD-0002" && /Allowance missing/.test(await text(t, "h1")), await text(t, "#ticket-id"));
  await clip(t, "#ticket-copy");
  check("T5", "Copy id copies HD-0002", (await t.evaluate(() => navigator.clipboard.readText())) === "HD-0002" && (await toasts(t)).some((x) => /Copied HD-0002/.test(x)));
  check("T6", "Back goes to the Helpdesk queue", (await backText(t)) === "Back to Helpdesk", await backText(t));
  await n.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Salary tickets ---");
  const e = await make("emp"), t = e.t;
  await go(e, "requests/my-requests.html?tab=helpdesk");
  await clip(t, "#ticket-new");
  await t.selectOption("#ticket-category", "Other");
  check("S1", "the salary fields are only for Payslip and pay", !(await has(t, "#ticket-salary-fields")));
  await t.selectOption("#ticket-category", "Payslip and pay");
  const choices = await t.evaluate(() => [...document.querySelectorAll("#ticket-salaryMonth option")].map((o) => o.value).filter(Boolean));
  const reasons = await t.evaluate(() => [...document.querySelectorAll("#ticket-salaryReason option")].map((o) => o.value).filter(Boolean));
  check("S2", "Which payslip offers only the person's own payslips; seven sub-reasons", j(choices) === j(I.months) && reasons.length === 7 && reasons.includes("Tax/TDS query"), j([choices, reasons]));
  await t.fill("#ticket-subject", "Arrears query"); await t.fill("#ticket-description", "The arrears for October are not on my payslip.");
  await t.selectOption("#ticket-salaryReason", "Arrears"); await t.selectOption("#ticket-salaryMonth", I.months[0]);
  await submit(t, "ticket-form");
  const list = (await store(t, "helpdesk-tickets")).list, made = list.at(-1);
  check("S3", "sent as HD-0003 with the sub-reason and the month key; the stored id stays HD-3", made.id === "HD-3" && j(made.salary) === j({ reason: "Arrears", month: I.months[0] }) && (await toasts(t)).some((x) => /Sent to HR as HD-0003/.test(x)), j([made.id, made.salary, await toasts(t)]));
  check("S4", "older tickets keep their shape (no salary key added)", !("salary" in list.find((x) => x.id === "HD-1")));
  await go(e, "helpdesk/ticket.html?id=HD-3");
  check("S5", "the requester sees what is wrong and opens their own payslip read only", /Arrears/.test(await text(t, "#ticket-salary")) && (await has(t, "#ticket-payslip")));
  await clip(t, "#ticket-payslip");
  check("S6", "the link opens that month's payslip", new RegExp(`payslip-view\\.html\\?employee=${ARJUN}&month=${I.months[0]}`).test(t.url()) && !/403/.test(t.url()), t.url());
  const n = e, h = t;   // the same browser: HD-3 is in its storage
  await as(n, "hr"); await go(n, "helpdesk/queue.html");
  await clip(h, "#queue-salary");
  const rows = await h.evaluate(() => [...document.querySelectorAll("#queue-card tbody tr[data-ticket]")].map((r) => r.dataset.ticket));
  check("S7", "the Salary chip keeps only Payslip and pay tickets", (await h.getAttribute("#queue-salary", "aria-pressed")) === "true" && j(rows.sort()) === j(["HD-2", "HD-3"]), j(rows));
  check("S8", "the row says what is wrong", (await texts(h, '#queue-card tr[data-ticket="HD-3"] .hd-cell small')).some((x) => /Arrears/.test(x)));
  await go(n, "helpdesk/ticket.html?id=HD-3");
  check("S9", "a handler sees the payslip link only with their own payslips:view", (await has(h, "#ticket-payslip")) === I.hrSeesPayslips && /Arrears/.test(await text(h, "#ticket-salary")), String(I.hrSeesPayslips));
  await SHOT(h, "S-ticket-1280-light");
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. Asset recovery on the exit plan ---");
  const n = await make("hr"), t = n.t;
  await go(n, PLAN);
  const tags = await texts(t, "#recovery-rows .ft1-row__what strong");
  check("X1", "the leaver's assets, live from the register, each Not returned", tags.length === I.held.length && I.held.every((a) => tags.includes(a.tag)) && (await t.evaluate(() => [...document.querySelectorAll("#recovery-rows [data-state]")].every((r) => r.dataset.state === "not-returned"))), j(tags));
  check("X2", "the gate line says the exit can't complete until each is returned or waived", /can't be completed until each is returned or HR waives it/.test(await text(t, "#recovery-gate")));
  const other = I.held.find((a) => a.id !== I.extra.id);
  await clip(t, `[data-mark="${other.id}"]`);
  await t.selectOption("#recovery-mark-state", "returned"); await submit(t, "recovery-mark-form");
  check("X3", "HR can't record a return in the register: that is IT's (assets:issue)", /Only someone who issues assets \(IT\)/.test(await text(t, "#recovery-mark-error")), await text(t, "#recovery-mark-error"));
  await t.keyboard.press("Escape"); await sleep(t, 300);
  if (await has(t, ".confirm-dialog.is-open")) await confirmYes(t, "Discard");   // the changed-fields guard
  await clip(t, `[data-mark="${I.extra.id}"]`);
  await t.selectOption("#recovery-mark-state", "lost"); await t.fill("#recovery-mark-amount", "4500"); await t.fill("#recovery-mark-note", "Left in a cab");
  await submit(t, "recovery-mark-form");
  check("X4", "HR marks one Lost with an amount: a note for the settlement", (await rowState(t, I.extra.id))?.state === "lost" && /₹4,500/.test(await text(t, "#recovery-amount")), j(await rowState(t, I.extra.id)));
  await clip(t, `[data-waive="${I.extra.id}"]`);
  await t.fill("#recovery-waive-reason", "Lost while travelling for work"); await submit(t, "recovery-waive-form");
  const ev = (await events(t)).filter((e) => e.kind.startsWith("exit-asset-"));
  check("X5", "HR waives it with a reason; audited without the reason's words", (await rowState(t, I.extra.id))?.waived && ev.some((e) => e.kind === "exit-asset-waived") && !/travelling/.test(j(ev)), j(ev));
  await as(n, "admin"); await go(n, PLAN);
  await clip(t, `[data-mark="${other.id}"]`);
  await t.selectOption("#recovery-mark-state", "returned"); await submit(t, "recovery-mark-form");
  check("X6", "the Admin (assets:issue) records the return: the register takes it back", (await rowState(t, other.id))?.state === "returned" && /Every asset is returned or waived\./.test(await text(t, "#recovery-gate")), j(await rowState(t, other.id)));
  const reg = await store(t, "asset-register");
  check("X7", "the register holds the return", j(reg).includes(other.id));
  await SHOT(t, "X-recovery-1280-light");
  for (const who of ["rohan", "mgr"]) {
    await as(n, who); await go(n, PLAN);
    check(`X8-${who}`, `${who}: no recovery card (never the leaver, never their own clearance)`, !(await has(t, "#exit-recovery")));
  }
  await n.ctx.close();
}

if (ONLY.includes("N")) {
  console.log("\n--- N. The notice ---");
  const n = await make("hr"), t = n.t;
  await go(n, PLAN);
  check("N1", "the countdown: 20 days to the last working day", (await t.getAttribute("#notice-countdown", "data-days-left")) === "20" && /20\s*days to the last working day/.test(await text(t, "#notice-countdown")), await text(t, "#notice-countdown"));
  const kv = await text(t, "#notice-kv");
  check("N2", "the grade's 60 days, served 20, short 40", /60 days/.test(await text(t, "[data-field=notice-days]")) && /Level 3: 60 days/.test(await text(t, "[data-field=notice-grade]")) && /40 days/.test(await text(t, "[data-field=notice-short]")), kv);
  await clip(t, "#notice-act");
  await t.selectOption("#notice-action-kind", "waiver"); await t.fill("#notice-action-days", "40"); await t.fill("#notice-action-reason", "The new employer's joining date is fixed");
  await submit(t, "notice-action-form");
  const ev = (await events(t)).filter((e) => e.kind.startsWith("exit-notice-"));
  check("N3", "HR waives 40 days with a reason: shown on the card, audited without the words", /Waived: 40 days/.test(await text(t, "#notice-action")) && ev.length === 1 && ev[0].kind === "exit-notice-waived" && !/joining date/.test(j(ev)), j(ev));
  check("N4", "the settlement card names the waiver, so the statement can follow it", /Notice waived: 40 days of 40 days short/.test(await text(t, "#exit-statement #statement-notice-action")), await text(t, "#exit-statement"));
  await SHOT(t, "N-plan-1280-light");
  await go(n, "people/exits.html");
  check("N5", "the Exit list counts down in the last-day cell", (await texts(t, `#exit-table tr[data-exit="${I.request}"] .ft1-cell`)).some((x) => /20 days to the last working day/.test(x)));
  check("N6", "the notice by grade card lists Level 3 with 60", (await t.inputValue(`#grade-notice-${I.gid}`)) === "60");
  await as(n, "rohan"); await go(n, "requests/my-requests.html");
  check("N7", "the leaver's Resignation card counts down and says the notice was waived", (await t.getAttribute("#my-notice-countdown", "data-days-left")) === "20" && /Waived: 40 days/.test(await text(t, "#my-notice-words")), await text(t, "#my-notice"));
  await go(n, PLAN);
  check("N8", "the leaver sees their notice but can't act on it", (await has(t, "#exit-notice")) && !(await has(t, "#notice-act")) && !(await has(t, "#notice-undo")));
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Reports ---");
  const n = await make("admin"), t = n.t;
  await go(n, "reports/reports.html");
  const heads = (await texts(t, ".cd-group__title")).map((x) => x.split("\n")[0].trim());   /* RT4b: the groups are the sidebar's modules (a title carries its count); Admin's reports sit under Setup */
  check("R1", "the Reports page has the Assets and IT and Setup groups", heads.includes("Assets and IT") && heads.includes("Setup"), j(heads));
  const ids = await t.evaluate(() => [...document.querySelectorAll(".cd-report")].map((a) => a.dataset.report));
  check("R2", "the new reports are listed for the Admin", ["exit-pipeline", "asset-recovery", "onboarding-documents", "exit-documents", "tickets-age-sla", "salary-tickets", "connected-apps", "masters-usage"].every((x) => ids.includes(x)), j(ids));
  await go(n, "reports/reports.html?id=connected-apps");
  const rows = await t.evaluate(() => document.querySelectorAll("#rep-table tbody tr").length);
  check("R3", "Connected apps status runs: nine rows", rows === 9, rows);
  const dl = t.waitForEvent("download"); await clip(t, ".tx-btn--export"); await clip(t, "#rep-export"); await dl;   /* RT4b: Export is the table's menu (Excel, PDF, CSV); its CSV is the report's own file */
  const ex = (await events(t)).filter((e) => e.kind === "report-exported");
  check("R4", "the CSV writes ONE audit row with the report id and the row count", ex.length === 1 && ex[0].detail === "report connected-apps: 9 rows", j(ex));
  await go(n, "reports/reports.html?id=exit-pipeline");
  check("R5", "Exit pipeline shows Rohan's exit with the countdown", /Rohan Gupta/.test(await text(t, "#rep-table")) && /20/.test(await text(t, "#rep-table")));
  await as(n, "hr"); await go(n, "reports/reports.html");
  const hr = await t.evaluate(() => [...document.querySelectorAll(".cd-report")].map((a) => a.dataset.report));
  check("R6", "HR sees exit and helpdesk reports but never Connected apps", hr.includes("exit-pipeline") && hr.includes("salary-tickets") && !hr.includes("connected-apps"), j(hr));
  await as(n, "emp"); await go(n, "reports/reports.html?id=exit-pipeline");
  check("R7", "an employee can't run an HR report", !(await has(t, "#rep-table")));
  await n.ctx.close();
}

if (ONLY.includes("M")) {
  console.log("\n--- M. Masters ---");
  const n = await make("admin"), t = n.t;
  await go(n, "system/master-data.html");
  const about = await texts(t, ".md-card .md-card__about");
  check("M1", "every master card has a one-line description, a live count and in use", about.length === 17 && about.every((x) => x.length > 15) && (await texts(t, ".md-card")).every((x) => /\d+\s*entr(y|ies)/.test(x)), about.length);
  await n.ctx.close();
}

if (ONLY.includes("V")) {
  console.log("\n--- V. Phone and desktop, light and dark ---");
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const sets = [["admin", APPS, "apps"], ["admin", `${APP}?app=slack`, "app"], ["hr", PLAN, "plan"], ["hr", "helpdesk/ticket.html?id=HD-2", "ticket"], ["hr", "helpdesk/queue.html", "queue"], ["rohan", "requests/my-requests.html", "resign"], ["hr", "people/exits.html", "exits"]];
    const bad = [];
    for (const [who, page, name] of sets) {
      const n = await make(who, { width, theme });
      await go(n, page);
      if (await sideways(n.t)) bad.push(name);
      await SHOT(n.t, `V-${name}-${width}-${theme}`);
      await n.ctx.close();
    }
    check(`V-${width}${theme}`, `${width} ${theme}: no sideways page scroll on the seven FT1 pages`, bad.length === 0, j(bad));
  }
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Errors ---");
  check("E1", "no page error and no console error in the whole run", errs.length === 0, errs.slice(0, 3).join(" | "));
}
console.log(`\npassed ${passed}, failed ${failed}`);
await browser.close(); stop();
process.exit(failed ? 1 : 0);