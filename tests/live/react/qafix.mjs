// QA-FIX: the 29 Dec UAT findings #35-#49 (notes/qa-wip), small checks by meaning, in node and on the page.
// usage: node qafix.mjs <app dist> <repo root> <shots dir>   [ONLY=DB]
//   D  data (node, the repo's own data layer): one leave balance (35), one list of open requests (36), dates in messages (37), the
//      expense policy's numbers (40/49), the audit trail of every request step (41), the resignation's two stages (44), the local day (45),
//      escalation names the original approver (46), an asset issue closes the open asset request (47), "who has left" only when true (48)
//   B  the pages: the four balances agree, Open requests = Needs you, Apply leave's own field errors, the Updates panel's cancellation,
//      the policy card, 375 px pages that never scroll sideways (and the Settings page), "Waiting for HR", the praise's local day, the
//      audit log's new entries, the take-back dialog's words
// The data is made by the repo's own data layer in a child process (node qafix.mjs --fixture <repo root> <file>) on 29 Dec 2026, 10:00 IST.
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const ARJUN = "EMP-1105", SNEHA = "EMP-1029", PRIYA = "EMP-1003", KABIR = "EMP-1008", AARAV = "EMP-1001", ROHAN = "EMP-1042";
const FIX_NOW = Date.UTC(2026, 11, 29, 4, 30);   // 29 Dec 2026, 10:00 IST
const EARLY = Date.UTC(2026, 11, 28, 19, 0);     // 29 Dec 2026, 00:30 IST (still 28 Dec in UTC)
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const mapStorage = () => { const mem = new Map(); return { mem, s: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } } }; };
const RealDate = Date;
const fakeClock = (now) => { globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } static UTC(...a) { return RealDate.UTC(...a); } static parse(s) { return RealDate.parse(s); } }; };
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
const ISO = /\b\d{4}-\d{2}-\d{2}\b/;

// ---------------------------------------------------------------- the fixture (a child process) ----------------------------------------------------------------
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  fakeClock(FIX_NOW);
  const { mem, s } = mapStorage();
  globalThis.localStorage = s; globalThis.sessionStorage = s; globalThis.window = globalThis;
  const im = (p) => import(urlOf(ROOT, p));
  const S = await im("assets/js/data/store.js"), L = await im("assets/js/data/leave-store.js"), E = await im("assets/js/data/expenses-store.js");
  const X = await im("assets/js/data/exits.js"), SA = await im("assets/js/data/shift-assignments.js"), R = await im("assets/js/data/asset-register.js");
  const FB = await im("assets/js/data/feedback.js"), D = await im("assets/js/data/it-desk.js");
  S.getAllUsers();
  const must = (r, what) => { if (!r?.ok) throw new Error(`qafix fixture: ${what}: ${JSON.stringify(r).slice(0, 300)}`); return r; };
  const ROLES = [[SNEHA, "emp"], [PRIYA, "hr"], [KABIR, "fin"], [AARAV, "admin"]];
  const decideAll = (decide, get, id, decision, note) => {
    for (let i = 0; i < 6 && get(id)?.status === "pending"; i++) {
      if (!ROLES.some(([who, role]) => decide(id, who, role, decision, note)?.ok)) throw new Error(`qafix fixture: nobody could decide ${id}`);
    }
    return get(id);
  };
  const leaveOf = (id) => L.requestsFor(ARJUN).find((r) => r.id === id);
  const claimOf = (id) => E.expensesFor(ARJUN).find((c) => c.id === id);
  // 45: public praise sent at 00:30 IST on 29 Dec (28 Dec in UTC)
  fakeClock(EARLY);
  const praise = must(FB.giveFeedback(SNEHA, { to: ARJUN, kind: "praise", tag: FB.feedbackTags(ARJUN, "2026-12-29")[0], text: "Thank you for staying late for the release.", visibility: "public" }, "2026-12-29"), "praise");
  fakeClock(FIX_NOW);
  // 41: leave sent, approved at each step, rejected, withdrawn; 39: an approved leave's cancellation, approved
  const lv1 = must(L.applyLeave(ARJUN, { type: "casual", from: "2027-01-04", to: "2027-01-05", reason: "Family function at home" }), "leave 1").record;
  decideAll(L.decideLeave, leaveOf, lv1.id, "approve", "");
  const lv2 = must(L.applyLeave(ARJUN, { type: "casual", from: "2027-01-07", to: "2027-01-07", reason: "A short trip" }), "leave 2").record;
  decideAll(L.decideLeave, leaveOf, lv2.id, "reject", "The team is short that day");
  const lv3 = must(L.applyLeave(ARJUN, { type: "casual", from: "2027-01-11", to: "2027-01-11", reason: "Bank work" }), "leave 3").record;
  must(L.cancelLeave(lv3.id, ARJUN), "withdraw leave 3");
  const lv4 = must(L.applyLeave(ARJUN, { type: "casual", from: "2027-01-14", to: "2027-01-14", reason: "Visiting my parents" }), "leave 4").record;
  decideAll(L.decideLeave, leaveOf, lv4.id, "approve", "");
  // the newest decision (a minute later), so the dashboard's three latest updates include it
  fakeClock(FIX_NOW + 60000);
  must(L.requestLeaveCancellation(lv4.id, ARJUN, "My plans have changed now"), "ask cancellation");
  must(L.decideLeaveCancellation(lv4.id, PRIYA, "approve", ""), "approve cancellation");
  fakeClock(FIX_NOW);
  // one leave still waiting (an open request)
  const lv5 = must(L.applyLeave(ARJUN, { type: "casual", from: "2027-01-20", to: "2027-01-20", reason: "Dentist appointment" }), "leave 5").record;
  // 41/40: a claim of 600 without a receipt (sent with a warning), approved at each step and paid; another sent and cancelled
  const c1 = must(E.submitExpense(ARJUN, { category: "travel", amount: 600, date: "2026-12-28", reason: "Taxi to the client site" }), "claim 1");
  decideAll(E.decideExpense, claimOf, c1.record.id, "approve", "");
  must([KABIR, AARAV].map((p) => E.payExpense(c1.record.id, p)).find((r) => r.ok) ?? { ok: false }, "pay claim 1");
  const c2 = must(E.submitExpense(ARJUN, { category: "travel", amount: 150, date: "2026-12-27", reason: "Auto to the office" }), "claim 2").record;
  must(E.cancelExpense(c2.id, ARJUN), "cancel claim 2");
  // 41: a shift assigned
  const sh = SA.assignShift(PRIYA, ROHAN, "SH-3", "2027-01-04", "2027-01-04", "", "2026-12-29");
  // 44: Rohan resigns; Sneha (his manager) approves the manager stage
  const ex = must(X.requestExit(ROHAN, { reason: "A new job", lastDay: "2027-02-26" }, "2026-12-29"), "resignation").record;
  const exAfter = X.decideExit(ex.id, SNEHA, "approve");
  // 47: Rohan asks IT for a monitor; the Admin issues one from the asset register
  const free = R.listAssets(AARAV, { status: "in-store" }).find((a) => a.category === "monitor") ?? R.listAssets(AARAV, { status: "in-store" })[0];
  const ar = must(D.createRequest(ROHAN, { type: "asset-request", title: "A second monitor", priority: "normal", payload: { category: free.category } }, FIX_NOW), "asset request").record;
  const issued = D.issueAssetLinked(AARAV, free.tag, { personId: ROHAN, condition: "good" }, FIX_NOW);
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem),
    ids: { lv1: lv1.id, lv2: lv2.id, lv3: lv3.id, lv4: lv4.id, lv5: lv5.id, c1: c1.record.id, c1warn: c1.warning ?? c1.warnings ?? null, c2: c2.id, exit: ex.id, praise: praise.id, ar: ar.id, asset: free.tag, category: free.category },
    open: (await im("app/src/data/myRequests.js")).openMyRequests(ARJUN).length,
    sh: { ok: Boolean(sh?.ok), why: sh?.ok ? null : JSON.stringify(sh).slice(0, 200) }, exAfter: { ok: exAfter.ok, status: exAfter.record?.status }, issued: { ok: issued.ok, linked: issued.linkedRequestId ?? null, why: issued.ok ? null : issued.error } }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "DB";
const PORT = process.env.PORT ?? "9946";
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const j = JSON.stringify;
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const fxFile = path.join(SHOTS, "fixture-qafix.json");
execFileSync(process.execPath, [SELF, "--fixture", ROOT, fxFile], { stdio: "inherit" });
const FX = JSON.parse(fs.readFileSync(fxFile, "utf8"));
const src = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
let EXPECT = {};   // numbers the pages must show, from the data layer

// ---------------------------------------------------------------- D. data (node) ----------------------------------------------------------------
{
  fakeClock(FIX_NOW);
  const { mem, s } = mapStorage();
  for (const [k, v] of Object.entries(FX.store)) mem.set(k, v);
  globalThis.localStorage = s; globalThis.sessionStorage = s; globalThis.window = globalThis;
  const im = (p) => import(urlOf(ROOT, p));
  const LB = await im("assets/js/data/leave-balance.js"), L = await im("assets/js/data/leave-store.js"), LP = await im("assets/js/data/leave-policy.js").catch(() => null);
  const MR = await im("app/src/data/myRequests.js").catch((e) => ({ err: e }));
  const DT = await im("assets/js/data/day-text.js"), AT = await im("assets/js/data/audit-trail.js"), X = await im("assets/js/data/exits.js");
  const AP = await im("assets/js/data/approvers.js"), R = await im("assets/js/data/asset-register.js"), D = await im("assets/js/data/it-desk.js");
  const E = await im("assets/js/data/expenses-store.js"), LR = await im("assets/js/data/leave-rules.js"), ER = await im("assets/js/data/expense-rules.js").catch(() => null);
  const bal = LB.leaveBalances(ARJUN, "2026-12-29");
  EXPECT.earned = bal.types.earned?.left;
  if (ONLY.includes("D")) {
    console.log("\n--- D. Data ---");
    // 35
    check("D35a", "one leave balance: leaveBalances gives every type a left, pending, approved and allowance", bal && ["casual", "sick", "earned"].every((t) => bal.types[t] && "left" in bal.types[t] && "allowance" in bal.types[t]), j(bal));
    const chart = LB.leaveBalanceChartFor(ARJUN, "2026-12-29");
    check("D35b", "the chart (My leave, the dashboard card) reads the same numbers", j(chart).includes(String(bal.types.earned.left)), j(chart).slice(0, 300));
    check("D35c", "every place reads it: Nova, My leave, the dashboard and Apply leave import data/leave-balance.js", ["assets/js/data/nova.js", "app/src/pages/MyLeave.jsx", "app/src/pages/EmployeeDashboard.jsx", "app/src/pages/ApplyLeave.jsx"].every((p) => src(p).includes("leave-balance.js")));
    // 36
    if (MR.err) check("D36", "myRequests.js loads in node", false, String(MR.err).slice(0, 200));
    else {
      const open = MR.openMyRequests(ARJUN), rows = MR.myRequestRows(ARJUN);
      check("D36a", "open requests = the Pending tab: every row in status pending, the waiting leave among them", open.length >= 1 && open.every((r) => r.status === "pending") && open.some((r) => r.id === FX.ids.lv5) && open.length === rows.filter((r) => r.status === "pending").length, j(open.map((r) => r.id)));
      check("D36b", "the card and Needs you read the one list (dashConfig myPending, the dashboard's open)", /myPending: openMyRequests\(userId\)\.length/.test(src("app/src/ui/dashConfig.js")) && /open: openMyRequests\(userId\)/.test(src("app/src/pages/EmployeeDashboard.jsx")));
    }
    // 37
    const ov = L.applyLeave(ARJUN, { type: "casual", from: "2027-01-20", to: "2027-01-20", reason: "Overlapping on purpose" });
    check("D37a", "the overlap message names the days as the app writes them (20 Jan 2027), no ISO date", !ov.ok && /20 Jan 2027/.test(ov.error) && !ISO.test(ov.error), ov.error);
    check("D37b", "dayText / rangeText / monthText", DT.dayText("2026-12-29") === "29 Dec 2026" && DT.rangeText("2027-01-04", "2027-01-05") === "4 Jan 2027 to 5 Jan 2027" && DT.monthText("2026-12") === "December 2026" && DT.dayText("soon") === "soon");
    const leaked = [];
    for (const f of fs.readdirSync(path.join(ROOT, "assets/js/data")).filter((f) => f.endsWith(".js"))) {
      for (const m of src(`assets/js/data/${f}`).matchAll(/fail\(`([^`]*\$\{[^`]*)`/g)) if (/\$\{(from|to|date|day|r\.date|lastDay|f\.date)\}/.test(m[1])) leaked.push(`${f}: ${m[1].slice(0, 80)}`);
    }
    check("D37c", "no refusal message prints a bare day variable (they go through dayText)", leaked.length === 0, j(leaked.slice(0, 5)));
    // 40/49
    const rules = LR.leaveRules();
    const card = src("app/src/pages/Expenses.jsx");
    check("D40a", "the policy card reads its numbers from the settings the rules use (claim window, receipt threshold), no copy", /leaveRules\(\)\.claimBackDays/.test(card) && /EXPENSE_POLICY\.receiptAbove/.test(card) && /Warned above \$\{rupees\(EXPENSE_POLICY\.receiptAbove\)\} without a receipt/.test(card) && !/Claim within 30 days|Receipt needed above/.test(card));
    const back = { claimBackDays: rules.claimBackDays };   // as the claim page sends it (ClaimExpense.jsx)
    check("D40b", "the rule matches the words: a claim 45 days back is accepted, 62 days back refused (claimBackDays 60)", rules.claimBackDays === 60 && E.submitExpense(ARJUN, { category: "travel", amount: 120, date: "2026-11-14", reason: "Old taxi bill" }, back).ok && !E.submitExpense(ARJUN, { category: "travel", amount: 120, date: "2026-10-28", reason: "Older taxi bill" }, back).ok);
    check("D40c", "₹600 without a receipt was sent (warned, not refused)", Boolean(FX.ids.c1));
    // 41
    const ev = AT.allEvents(), has = (kind, re = null) => ev.some((e) => e.kind === kind && (!re || re.test(e.detail)) && e.actorId && e.at);
    check("D41a", "leave: sent, approved at each step (the step named), rejected, withdrawn: who, what, when", has("leave-sent", new RegExp(FX.ids.lv1)) && ev.filter((e) => e.kind === "leave-approved" && e.detail.includes(FX.ids.lv1)).length >= 1 && has("leave-approved", /step/) && has("leave-rejected", new RegExp(FX.ids.lv2)) && has("leave-withdrawn", new RegExp(FX.ids.lv3)), j(ev.filter((e) => /^leave-/.test(e.kind)).map((e) => `${e.kind}: ${e.detail}`)));
    check("D41b", "claims: sent, approved at each step, paid, cancelled", has("claim-sent", new RegExp(FX.ids.c1)) && has("claim-approved", new RegExp(FX.ids.c1)) && has("claim-paid", new RegExp(FX.ids.c1)) && has("claim-cancelled", new RegExp(FX.ids.c2)), j(ev.filter((e) => /^claim-/.test(e.kind)).map((e) => `${e.kind}: ${e.detail}`)));
    check("D41c", "a shift assigned is logged", FX.sh.ok && has("shift-assigned"), j(FX.sh));
    check("D41d", "resignation, asset issue: logged (exit-requested, exit-approved, asset-issued)", has("exit-requested") && has("exit-approved", /manager/) && has("asset-issued"));
    const kinds = ["leave-sent", "leave-approved", "leave-rejected", "leave-withdrawn", "claim-sent", "claim-approved", "claim-rejected", "claim-paid", "claim-cancelled", "correction-requested", "correction-approved", "correction-rejected", "correction-cancelled", "shift-assigned", "shift-assignment-ended", "shift-assignment-cancelled"];
    check("D41e", "every new kind is known and labelled", kinds.every((k) => AT.AUDIT_KINDS.includes(k) && AT.AUDIT_LABEL[k]), j(kinds.filter((k) => !AT.AUDIT_KINDS.includes(k) || !AT.AUDIT_LABEL[k])));
    const att = src("assets/js/data/attendance-store.js");
    check("D41f", "one shared helper (request-audit.js auditRequest) called from the action handlers, corrections included", ["leave-store.js", "expenses-store.js", "attendance-store.js", "shift-assignments.js"].every((f) => /auditRequest\(/.test(src(`assets/js/data/${f}`))) && ["correction-requested", "correction-approved", "correction-cancelled"].every((k) => att.includes(k)));
    // 44
    check("D44a", "a manager-stage approval moves the resignation to HR (Waiting for HR), not Approved", FX.exAfter.ok && FX.exAfter.status === "waiting-hr" && X.EXIT_STATUS["waiting-hr"] === "Waiting for HR", j(FX.exAfter));
    check("D44b", "it waits in HR's inbox at the HR stage; HR's approval gives Approved", X.exitsWaitingFor(PRIYA).some((r) => r.id === FX.ids.exit && r.stage === "hr") && X.decideExit(FX.ids.exit, PRIYA, "approve").record?.status === "approved");
    const top = X.requestExit(AARAV, { reason: "Retirement", lastDay: "2027-03-01" }, "2026-12-29").record;
    const a1 = X.decideExit(top.id, PRIYA, "approve");
    check("D44c", "nobody on the route (the Admin's own): the manager stage still comes first, then HR", a1.record?.status === "waiting-hr" && X.decideExit(top.id, PRIYA, "approve").record?.status === "approved", j(a1));
    // 45
    check("D45a", "localDayOf: a moment at 00:30 IST on 29 Dec is 29 Dec, not the UTC 28 Dec", DT.localDayOf(new RealDate(EARLY).toISOString()) === "2026-12-29" && DT.localDayOf("2026-12-29") === "2026-12-29" && DT.localDayOf("2026-12") === "" && DT.dayText(new RealDate(EARLY).toISOString()) === "29 Dec 2026");
    const sliced = [];
    const walk = (dir) => { for (const f of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) { const p = `${dir}/${f.name}`; if (f.isDirectory()) walk(p); else if (/\.(jsx?|mjs)$/.test(f.name)) { for (const line of src(p).split("\n")) if (/(At|at|Stamp|stamp)\)?\.slice\(0, 10\)/.test(line) && !/localDay\([^)]*\) \?\?/.test(line)) sliced.push(`${p}: ${line.trim().slice(0, 100)}`); } } };
    walk("app/src"); walk("assets/js/data");
    check("D45b", "no stored moment (…At / at / stamp) is cut to its first ten characters in the app or the data layer", sliced.length === 0, j(sliced.slice(0, 6)));
    // 46
    const dg = AP.setDelegation(SNEHA, { toId: KABIR, from: "2027-01-04", to: "2027-01-15" });
    const rt = AP.routeFor({ userId: ROHAN, kind: "leave", sentOn: "2027-01-04" }, "2027-01-08");
    check("D46", "during a delegation an escalated request names the original approver (Sneha), the cover kept as coverId", dg.ok && rt.escalated?.fromId === SNEHA && rt.escalated?.coverId === KABIR && /^Escalated from Sneha Rao after/.test(AP.escalationWords(rt)), j(rt.escalated));
    // 47
    const req = D.requestsFor(AARAV)?.find?.((r) => r.id === FX.ids.ar) ?? JSON.parse(mem.get("officeos:it-desk") ?? "{}").requests?.find((r) => r.id === FX.ids.ar);
    check("D47", "the Admin issued a monitor from the register: Rohan's open asset request is done, with the tag", FX.issued.ok && FX.issued.linked === FX.ids.ar && req?.status === "done" && req?.closedNote === FX.ids.asset, j({ issued: FX.issued, status: req?.status, note: req?.closedNote }));
    // 48
    check("D48", "holderHasLeft: an active person no, an unknown or inactive one yes", R.holderHasLeft(ROHAN) === false && R.holderHasLeft(ARJUN) === false && R.holderHasLeft("EMP-0000") === true && R.holderHasLeft(null) === false);
  }
}

// ---------------------------------------------------------------- the page ----------------------------------------------------------------
if (!/B/.test(ONLY)) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(failed ? 1 : 0); }
globalThis.Date = RealDate;
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { emp: ["Arjun Kapoor", ARJUN], rohan: ["Rohan Gupta", ROHAN], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], admin: ["Aarav Mehta", AARAV], mgr: ["Sneha Rao", SNEHA] };
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { width = 1280 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: "Asia/Kolkata" });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date("2026-12-29T10:00:00+05:30"));
  await ctx.addInitScript(([s, label, id]) => {
    try { if (localStorage.getItem("qafix:seeded")) return; } catch { return; }
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("qafix:seeded", "1");
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: 1790000000000 }));
  }, [FX.store, ...WHO[who]]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  return { ctx, t, who, width };
}
async function go(n, page, ms = 700) { await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms); }
const text = (n, sel = "main") => n.t.evaluate((s) => document.querySelector(s)?.innerText ?? "", sel);
console.log("\n--- B. Pages ---");
{
  // 35, 36, 39 on Arjun's dashboard; 35 on My leave and Apply leave
  const n = await make("emp");
  await go(n, "dashboard/employee.html", 900);
  const dash = await text(n), updates = await text(n, "#updates");
  const waits = /(\d+) requests? waiting on others/.exec(dash)?.[1];   // POLISH-2 (H2): the line under the greeting; the reminder that said it a third time is gone
  const openN = /Open requests\s*(\d+)/.exec(dash)?.[1];
  check("B36", "Open requests = the line under the greeting: the same count, from the same list", openN != null && waits != null && openN === waits && Number(openN) === FX.open, j({ openN, waits, open: FX.open }));
  check("B39", "the Updates panel shows the cancellation decision, as the bell does", /cancellation/i.test(updates) && /Priya Nair/.test(updates), updates.slice(0, 400));
  const num = (re, t) => { const m = re.exec(t); return m ? Number(m[1]) : null; };
  const nums = { dashboard: num(/Earned (\d+(?:\.\d+)?)/, dash) };
  await go(n, "leave/my-leave.html", 900); nums.myLeave = num(/Earned leave[\s\S]{0,60}?(\d+(?:\.\d+)?)\s*days left/, await text(n));
  await go(n, "leave/apply-leave.html", 900); nums.apply = num(/Earned leave\s*(\d+(?:\.\d+)?) of/, await text(n));
  check("B35", `earned leave left (${EXPECT.earned}) reads the same on the dashboard, My leave and Apply leave (Nova: D35c)`, EXPECT.earned != null && Object.values(nums).every((v) => v === EXPECT.earned), j(nums));
  // 38: an empty submit names each missing field under it
  await n.t.locator("#leave-form button[type=submit]").click();
  await sleep(n.t, 300);
  const errors = await n.t.$$eval("#leave-form .form-error", (l) => l.map((e) => e.textContent.trim()));
  const native = await n.t.evaluate(() => [...document.querySelectorAll("#leave-form :invalid")].length > 0 && !document.querySelector("#leave-form").noValidate);
  check("B38", "Apply leave, sent empty: the app's own error under each required field (From, To, Reason), not the browser's tooltip", errors.length >= 3 && errors.every((e) => /is required\.$/.test(e)) && !native, j(errors));
  await n.ctx.close();
}
{
  // 40/49 the policy card
  const n = await make("fin");
  await go(n, "finance/expenses.html", 900);
  const all = await n.t.evaluate(() => document.body.innerText);
  check("B40", "the expense policy card: warned above ₹500 without a receipt; 60 days to claim", /Warned above ₹500 without a receipt/.test(all) && /60 days/.test(all) && !/Receipt needed above/.test(all), (/Expense policy[\s\S]{0,400}/.exec(all) ?? [""])[0]);
  await n.ctx.close();
}
{
  // 42/43: at 375 px nothing scrolls the page sideways, every role's main pages and the Settings page
  const PAGES = { admin: ["dashboard/admin.html", "users/users-list.html", "inventory/items.html", "inventory/stock-movements.html", "system/settings.html", "inventory/asset-assignment.html"], hr: ["dashboard/hr.html", "users/users-list.html", "people/exits.html"], mgr: ["dashboard/employee.html", "leave/team-leave.html", "requests/approvals-inbox.html"], fin: ["dashboard/finance.html", "finance/expenses.html"], emp: ["dashboard/employee.html", "leave/my-leave.html", "leave/apply-leave.html", "requests/my-requests.html"] };
  const wide = [];
  for (const [who, pages] of Object.entries(PAGES)) {
    const n = await make(who, { width: 375 });
    for (const p of pages) { await go(n, p, 600); const w = await n.t.evaluate(() => document.documentElement.scrollWidth); if (w > 375) wide.push(`${who} ${p}: ${w}`); }
    await n.ctx.close();
  }
  check("B42", "375 px: Users list, Inventory items, Stock movements and each role's main pages never scroll sideways", wide.length === 0, j(wide));
  const n = await make("admin", { width: 320 });
  const set = [];
  for (const w of [320, 360, 375, 390]) { await n.t.setViewportSize({ width: w, height: 800 }); await go(n, "system/settings.html", 500); set.push(await n.t.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }
  check("B43", "the Settings page (its Appearance rows) fits at 320, 360, 375 and 390 px", set.every((x) => x <= 0), j(set));
  await n.ctx.close();
}
{
  // 44: HR sees the resignation waiting for them; Rohan reads "Waiting for HR"
  const n = await make("hr");
  await go(n, "requests/approvals-inbox.html", 900);
  await n.t.waitForSelector("main table", { timeout: 8000 }).catch(() => {});
  const inbox = await text(n);
  check("B44a", "the resignation reaches HR's inbox after the manager's approval", /Resignation: Rohan Gupta/.test(inbox), (/Resignation[^\n]*/.exec(inbox) ?? [inbox.slice(0, 200)])[0]);
  await n.ctx.close();
  const r = await make("rohan");
  await go(r, "requests/my-requests.html", 900);
  const mine = await r.t.evaluate(() => document.body.innerText);
  await go(r, "dashboard/employee.html", 900);
  const dash = await r.t.evaluate(() => document.body.innerText);
  check("B44b", "Rohan's resignation reads Waiting for HR, never Approved yet", /Waiting for HR/.test(mine + dash) && !/Resignation approved/.test(mine + dash), (/resign[\s\S]{0,200}/i.exec(mine) ?? [""])[0]);
  await r.ctx.close();
}
{
  // 45: the praise sent at 00:30 IST on 29 Dec reads 29 Dec on the wall
  const n = await make("emp");
  await go(n, "recognition/recognition.html", 900);
  const wall = await n.t.evaluate((id) => document.querySelector(`[data-praise="${id}"]`)?.innerText ?? "", FX.ids.praise);
  check("B45", "Recognition wall: the praise shows 29 Dec 2026 (its local day), not 28 Dec", /29 Dec 2026/.test(wall) && !/28 Dec/.test(wall), wall);
  await n.ctx.close();
}
{
  // 41: the audit log lists the new entries; 48: the take-back dialog's words for an active holder
  const n = await make("admin");
  await go(n, "system/audit-log.html", 1200);
  const log = await n.t.evaluate(() => document.body.innerText);
  check("B41", "the audit log lists leave, claim and shift entries (not only cancellations)", /Leave sent/i.test(log) && /Claim (sent|paid)/i.test(log), (log.match(/(Leave|Claim|Shift)[^\n]{0,60}/g) ?? []).slice(0, 8).join(" | "));
  await go(n, "inventory/asset-assignment.html", 1000);
  const btn = n.t.locator(`button[data-action="return"][aria-label$="${FX.ids.asset}"]`).first();
  await btn.waitFor({ timeout: 8000 }).catch(() => {});
  let desc = "";
  if (await btn.count()) {
    await btn.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await btn.click(); await sleep(n.t, 400);
    desc = await n.t.evaluate(() => document.querySelector("[role=dialog]")?.innerText ?? document.querySelector("dialog[open]")?.innerText ?? "");
  }
  check("B48", "take back from an active person: no \"has left\" words", /comes back from/.test(desc) && !/has left/.test(desc), desc.slice(0, 300));
  await n.ctx.close();
}
check("B0", "no page error", errs.length === 0, j(errs.slice(0, 5)));
await browser.close();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);