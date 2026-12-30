// usage: node py2.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// PY2: payment, final settlement, arrears and four older bugs (docs/payroll-payment-settlement.md). Every figure is worked by hand in the test.
//   P  no new permission (170 in 65 modules); audit kinds and their area; the workflow table's kind; the bell's events; the reset
//   B  the older bugs' data: the payroll register is the payslips' figures; the bonus recommendations for Finance
//   A  payment: the rows, the bank file (who is in it, its bytes, its hash, what is kept), paid, failed, held, own pay, the duties, the lock
//   S  final settlements: the money rules on awkward figures, the statement, who decides, what approving writes, payment, the person's own view
//   R  arrears: the field on a proposal, the months by hand, adding once, the run that pays them
//   D  the four reports: counts and totals only
//   G  everywhere else: audit rows, notices, reads write nothing
// The clock is 14:00 in India, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number), [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; };
clock("2026-10-30", "19:00");

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const AL = await import("./js/data/audit-log.js");
const AP = await import("./js/data/approvers.js");
const WF = await import("./js/data/workflow-settings.js");
const NS = await import("./js/data/notification-settings.js");
const PS = await import("./js/data/payroll-store.js");
const E = await import("./js/data/pay-engine.js");
const RUNS = await import("./js/data/pay-runs.js");
const SN = await import("./js/data/pay-snapshots.js");
const SF = await import("./js/data/statutory.js");
const AD = await import("./js/data/advances.js");
const AR = await import("./js/data/advance-recovery.js");
const IN = await import("./js/data/pay-inputs-store.js");
const PI = await import("./js/data/pay-items.js");
const IC = await import("./js/data/pay-increments.js");
const EX = await import("./js/data/exits.js");
const XR = await import("./js/data/export-records.js");
const LP = await import("./js/data/leave-policy.js");
const BOX = await import("./js/data/pay-payment-store.js");
const PP = await import("./js/data/payroll-payments.js");
const FS = await import("./js/data/settlements.js");
const PA = await import("./js/data/pay-arrears.js");
const PN = await import("./js/data/pay-notices.js");
const XN = await import("./js/data/exit-notice.js");   // RT3: FT1's waiver and buyout on the exit
const RP = await import("./js/data/reports.js");
const FI = await import("./js/data/files.js");
const DR = await import("./js/data/demo-reset.js");
const { sha256Hex } = await import("./js/data/import-engine.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${typeof detail === "string" ? detail : JSON.stringify(detail)}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const put = (k, v) => mem.set(`officeos:${k}`, j(v));
const snapshot = () => j([...mem.entries()].sort());
// a step the checks stand on: when it is refused that is a failed check, and the rest still runs
const must = (r, what) => { if (!r?.ok) check("step", what, false, r?.error ?? "no answer"); return r?.record ?? r ?? {}; };
// the same, but the whole answer
const must2 = (r, what) => { must(r, what); return r?.ok ? r : { text: "", record: {} }; };
const no = (r, words = "") => r?.ok === false && r.error.includes(words);
// a group of checks that throws is a failed check, and the next group still runs
const group = async (name, f) => { try { await f(); } catch (e) { check("step", name, false, e.stack.split("\n").slice(0, 3).join(" | ")); } };
const editRows = (key, pick, change) => { const b = box(key); b.records.filter(pick).forEach(change); put(key, b); };
const patchUser = (id, changes) => editRows("users", (u) => u.id === id, (u) => Object.assign(u, changes));
// the demo data of 30 October, with nothing waiting that would hold a run, then a later date
const fresh = (date = "2026-12-16") => {
  mem.clear(); clock("2026-10-30", "19:00");
  PS.payrollRun(2026, 10);
  editRows("leave-requests", (r) => r.status === "pending" && r.type !== "wfh", (r) => { r.status = "cancelled"; });
  editRows("regularizations", (r) => r.status === "pending", (r) => { r.status = "rejected"; });
  must(S.updateUser(AARAV, VIKRAM, { dateOfJoining: "8 Jan 2024" }), "joining date");
  S.getAllUsers();
  clock(date);
};
const prepare = (y, m) => must(RUNS.prepareRunWithSnapshot(KABIR, y, m), `prepare ${y}-${m}`);
const approve = (y, m) => must(RUNS.approveRunWithSnapshot(AARAV, y, m), `approve ${y}-${m}`);
const row = (u, y = 2026, m = 11) => E.payFor(u, y, m);
const advance = (id, userId, amount, extra = {}) => ({ id, userId, amount, reason: "Site work", tripId: null, status: "paid", appliedOn: "2026-10-01", requestedAt: "2026-10-01T05:00:00.000Z", viaTrip: false, payout: { date: "2026-10-05", mode: "bank", reference: "UTR1", by: KABIR, at: "2026-10-05T05:00:00.000Z" }, recoveries: [], history: [], ...extra });
const advances = (...list) => put("advances", { version: 1, next: list.length + 1, list });
const balance = (id) => AD.settlementOf(AD.getAdvance(id)).balance;
const item = (f, by = PRIYA, decide = KABIR) => { const i = must(PI.addPayItem(by, { month: "2026-12", reason: "Agreed with them", ...f }), "item"); if (decide) must(PI.decidePayItem(decide, i.id, "approve"), "approve item"); return i.id; };
// an IFSC for these people (the sample has account numbers and no IFSC)
const bank = (...ids) => { const b = box("employee-records") ?? { version: 1, people: {}, history: [], requests: [], nextReq: 1 }; for (const id of ids) b.people[id] = { ...(b.people[id] ?? {}), ifsc: "HDFC0001234" }; put("employee-records", b); };
// full days at work, from a first day to a last one
const DAY = 86400000, dayOf = (n) => new RealDate(n).toISOString().slice(0, 10);
const atWork = (userId, from, to) => { const b = box("attendance"); for (let n = RealDate.parse(from); n <= RealDate.parse(to); n += DAY) { const date = dayOf(n); b.records = b.records.filter((r) => !(r.userId === userId && r.date === date)); b.records.push({ id: `AT-9${b.records.length}`, userId, date, checkIn: "09:20", checkOut: "18:40", history: [] }); } put("attendance", b); };
// an approved resignation with an open plan and its settlement record saved
const leaving = (userId, lastDay, { served = 30, noticeDays = 30, n = 1 } = {}) => {
  const r = box("exit-requests") ?? { version: 1, next: 1, notice: {}, list: [] }, p = box("exit-plans") ?? { version: 1, next: 1, list: [] };
  r.list.push({ id: `RS-${n}`, userId, reason: "A new job", note: "", lastDay, askedLastDay: lastDay, noticeDays, status: "approved", appliedOn: "2026-11-18", requestedAt: "2026-11-18T05:00:00.000Z", withdrawal: null, history: [{ at: "2026-11-18T05:00:00.000Z", by: userId, what: "requested", note: "" }] });
  p.list.push({ id: `XP-${n}`, requestId: `RS-${n}`, userId, templateId: "OT-3", templateName: "General exit", baseDate: lastDay, startedBy: PRIYA, startedAt: "2026-11-20T05:00:00.000Z", status: "open", completedBy: null, completedAt: null, letters: [], lettersIssued: [], settlement: { lastDay, noticeServed: served, leaveDays: 0, advancesDue: 0, note: "", by: PRIYA, at: "2026-12-01T05:00:00.000Z" }, tasks: [] });
  r.next = p.next = n + 1;
  put("exit-requests", r); put("exit-plans", p);
  return `XP-${n}`;
};
const lineOf = (st, key) => st.lines.find((l) => l.key === key);

// ---------- P ----------
section("P  permissions, audit kinds, the workflow table, the bell's events, the stores");
await group("P", async () => {
  const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
  check("P1", "no new permission: 173 in 67 modules; payroll:create is Finance's and the Admin's", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }) && j(RO.ROLE_KEYS.filter((k) => RO.ROLES[k].permissions.includes("payroll:create"))) === j(["admin", "fin"]), counts);
  const kinds = AU.AUDIT_KINDS.filter((k) => /^(payroll-(file|paid|failed|held|released|arrears)|settlement-|advance-recovered-in-settlement)/.test(k));
  check("P2", "16 new audit kinds, each with a label and under Money", kinds.length === 16 && kinds.every((k) => AU.AUDIT_LABEL[k] && AL.areaOf(k) === "Money"), kinds);
  fresh();
  const wf = WF.workflowTable(AARAV).find((r) => r.kind === "settlement");
  check("P3", "final settlements are in the workflow table: HR then Finance, 3 working days, locked", j(wf.route) === j(["HR", "Finance"]) && wf.rules.slaDays === 3 && wf.locked.includes("never the person who built it") && wf.name === "Final settlements" && no(WF.saveWorkflow(AARAV, "settlement", { slaDays: 5 }), "fixed") && AP.FIXED_KINDS.includes("settlement") && !WF.defaultRules("settlement").delegation);
  const ev = Object.fromEntries(NS.NOTIFICATION_EVENTS.map((e) => [e.id, e]));
  check("P4", "three new events in the bell's list; settlements waiting can't be turned off", Boolean(ev["settlement-waiting"].locked) && !ev["settlement-approved"].locked && !ev["payment-failed"].locked && no(NS.setEventBell(AARAV, "settlement-waiting", false)));
  const stores = ["payroll-payments", "payroll-files", "settlements", "payroll-arrears", "payroll-notices"];
  check("P5", "nothing is stored until something is done", stores.every((k) => box(k) === null));
  stores.forEach((k) => put(k, { version: 1 }));
  BOX.resetPayPayments();
  check("P6", "the reset of these stores removes all five", stores.every((k) => !mem.has(`officeos:${k}`)));
  // Reset demo data: every store the app has ever written here, by reading the code itself for the keys, plus some that only a past version or a later one would write
  fresh();
  const { readFileSync, readdirSync } = await import("node:fs");
  const dir = new URL("./js/data/", import.meta.url), names = new Set();
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".js"))) for (const m of readFileSync(new URL(f, dir), "utf8").matchAll(/(?:key: |Box\(|KEY = |PREFIX\}|officeos:)"?([a-z][a-z0-9-]+)"/g)) names.add(m[1]);
  ["locations", "shifts", "shift-assignments", "pay-rules", "pay-structures", "pay-settings", "leave-policy", "pay-snapshots", "payroll-runs", "payitems", "advance-recoveries", "payroll-ot-settings", "payroll-pf-settings", "payroll-rec-links", ...stores, "something-new"].forEach((k) => names.add(k));
  const kept = ["session", "device-token", "theme", "accent", "sidebar", "prefs", "prefs:EMP-1001", "nav-groups:EMP-1001", "inventory-items", "stock-movements", "assets", "vendors"];
  for (const k of names) if (!kept.includes(k)) put(k, { version: 1, mark: k });
  for (const k of kept) put(k, { mark: k });
  mem.set("another-site", "x");
  const bytes = FI.memoryBackend(); FI.useFileBackend(bytes);
  await bytes.put("FL-1", { bytes: "secret" });
  const before = DR.leftBehind();
  const done = await DR.resetEverything();
  check("P7", "Reset demo data leaves no store behind: the six it used to skip, the prepared runs, PY1's, PY2's, and one nobody has thought of yet", before.length >= 60 && done.ok && DR.leftBehind().length === 0 && [...mem.keys()].filter((k) => k.startsWith("officeos:")).length === kept.length, { before: before.length, left: [...mem.keys()] });
  check("P8", "it keeps who is signed in, the appearance, the old site's inventory and what isn't the app's; the files' bytes go", kept.every((k) => box(k)?.mark === k) && mem.get("another-site") === "x" && !(await bytes.get("FL-1")));
});

// ---------- B ----------
section("B  the older bugs: the payroll register, the bonus recommendations");
const register = (from, to) => XR.RECORD_MODULES.payroll.rows(KABIR, { from, to });
const sumOf = (rows, k) => rows.reduce((s, r) => s + Number(r[k]), 0);
// every column of the register against the figures the payslips show
const sameAsPayslips = (y, m) => {
  const key = `${y}-${String(m).padStart(2, "0")}`, rows = register(`${key}-01`, `${key}-28`), off = [];
  for (const r of rows) {
    const p = RUNS.payForFinal(r.personId, y, m).pay, want = { monthlyGross: p.monthlyGross, lopDays: p.lop.days, lopAmount: p.lop.amount, gross: p.gross, pf: p.deductions.pf, pt: p.deductions.pt, tds: p.deductions.tds, esi: p.deductions.esi, lwf: p.deductions.lwf, other: (p.otherDeductions ?? []).reduce((s, l) => s + l.amount, 0), deductions: p.deductionsTotal, net: p.net };
    for (const [k, v] of Object.entries(want)) if (r[k] !== String(v)) off.push([r.personId, k, r[k], v]);
  }
  return { rows, off };
};
await group("B", () => {
  fresh();
  const draft = sameAsPayslips(2026, 11);
  check("B1", "a month that isn't prepared: every figure of the register is the live payslip's", draft.rows.length === 9 && !draft.off.length && draft.rows.every((r) => r.run === "Draft"), draft.off);
  advances(advance("AD-1", ARJUN, 9000)); must(AR.setRecoveryPlan(KABIR, "AD-1", { mode: "months", months: 3 }), "plan");
  item({ userId: ROHAN, kind: "bonus", amount: 12345, month: "2026-11" }); item({ userId: MEERA, kind: "fine", amount: 777, reason: "Lost card", month: "2026-11" });
  prepare(2026, 11);
  const prepared = sameAsPayslips(2026, 11), frozen = j(SN.snapshotMonth("2026-11").rows);
  check("B2", "a prepared month: the same, with the one-time items and the advance in their own column", !prepared.off.length && prepared.rows.find((r) => r.personId === ARJUN).other === "3000" && prepared.rows.find((r) => r.personId === MEERA).other === "777" && prepared.rows.every((r) => r.run === "Prepared"), prepared.off);
  approve(2026, 11);
  const done = sameAsPayslips(2026, 11), rows = Object.values(SN.snapshotMonth("2026-11").rows), total = (f) => rows.reduce((s, r) => s + f(r), 0);
  check("B3", "an approved month: every total of the export is the run's total", !done.off.length && j(["gross", "pf", "pt", "tds", "deductions", "net", "esi", "lwf"].map((k) => sumOf(done.rows, k))) === j([total((r) => r.gross), ...["pf", "pt", "tds"].map((k) => total((r) => r.deductions[k])), total((r) => r.deductionsTotal), total((r) => r.net), total((r) => r.deductions.esi), total((r) => r.deductions.lwf)]) && done.rows.every((r) => Number(r.gross) - Number(r.deductions) === Number(r.net)), done.off);
  check("B4", "the old engine's row says something else, so the export really reads the new one", PS.payrollRunFor(ARJUN, 2026, 11).net !== Number(done.rows.find((r) => r.personId === ARJUN).net) && j(SN.snapshotMonth("2026-11").rows) === frozen);
  const old = register("2026-10-01", "2026-10-28");
  check("B5", "a month before the new rules keeps the old figures", old.length > 0 && old.every((r) => { const p = PS.payrollRunFor(r.personId, 2026, 10); return r.net === String(p.net) && r.pf === String(p.deductionLines.pf) && r.deductions === String(p.deductions) && r.other === "0"; }));
  check("B6", "new columns come last", j(XR.RECORD_MODULES.payroll.columns().map((c) => c.key).slice(-3)) === j(["esi", "lwf", "other"]));

  const rec = (id, userId, f = {}) => ({ id, cycleId: "PC-1", userId, by: SNEHA, kind: "bonus", percentFrom: null, percentTo: null, amount: 20000, note: "Secretnote", status: "approved", final: null, reason: "Secretreason", decidedBy: PRIYA, decidedAt: "2026-12-01T05:00:00.000Z", savedAt: "2026-11-30T05:00:00.000Z", history: [], ...f });
  put("perf-recommendations", { version: 1, next: 9, list: [rec("RC-1", ARJUN), rec("RC-2", ROHAN, { percentFrom: 5, percentTo: 12.5, amount: null }), rec("RC-3", MEERA, { status: "sent" }), rec("RC-4", VIKRAM, { status: "rejected" }), rec("RC-5", KABIR), rec("RC-6", SNEHA, { kind: "increment", percentFrom: 5, percentTo: 5, amount: null }), rec("RC-7", ANANYA, { status: "changed", final: { kind: "bonus", percentFrom: null, percentTo: null, amount: 7501 } })] });
  const list = IC.bonusesFor(KABIR), of = (id) => list.find((r) => r.id === id);
  check("B7", "Finance reads an approved bonus: who, the amount or the range, the cycle; not waiting, rejected, an increment or their own", j(list.map((r) => r.id).sort()) === j(["RC-1", "RC-2", "RC-7"]) && of("RC-1").low === 20000 && of("RC-1").high === 20000 && of("RC-2").low === 4600 && of("RC-2").high === 11500 && of("RC-7").low === 7501, list);
  check("B8", "never the note, the reason or who wrote it; nobody else reads any", !/Secret|"by"|EMP-1029/.test(j(list)) && [PRIYA, SNEHA, ARJUN].every((u) => IC.bonusesFor(u) === null) && IC.incrementsFor(KABIR).every((r) => r.kind !== "bonus"));
  check("B9", "the amount stays inside what HR approved", IC.addRecommendedBonus(KABIR, "RC-2", { amount: 4599 }).field === "amount" && IC.addRecommendedBonus(KABIR, "RC-2", { amount: 11501 }).field === "amount" && no(IC.addRecommendedBonus(KABIR, "RC-1", { amount: 19999 }), "HR approved") && no(IC.addRecommendedBonus(PRIYA, "RC-1", { amount: 20000 }), "Only Finance") && no(IC.addRecommendedBonus(KABIR, "RC-5", { amount: 20000 }), "wasn't found"));
  const made = must(IC.addRecommendedBonus(KABIR, "RC-1", { amount: 20000 }), "bonus");
  check("B10", "it makes an ordinary one-time item that waits, and whoever made it can't decide it; once per recommendation", made.kind === "bonus" && made.status === "waiting" && made.source === "recommendation:RC-1" && made.month === "2026-12" && no(PI.decidePayItem(KABIR, made.id, "approve"), "someone else") && no(IC.addRecommendedBonus(KABIR, "RC-1", { amount: 20000 }), "already") && box("perf-recommendations").list[0].status === "approved");
  must(PI.decidePayItem(AARAV, made.id, "reject", "Not this month"), "reject");
  check("B11", "after a rejection another can be made", IC.bonusesFor(KABIR).find((r) => r.id === "RC-1").canAdd && IC.addRecommendedBonus(KABIR, "RC-1", { amount: 20000 }).ok);
});

// ---------- A ----------
section("A  paying a run");
const ready = (...banks) => { fresh(); bank(...banks); prepare(2026, 11); approve(2026, 11); };
const stateOf = (u, m = "2026-11", v = KABIR) => PP.paymentView(v, m).rows.find((r) => r.key === u);
const rowsIn = (text) => text.trim().split("\r\n").slice(1).map((l) => l.split(","));
await group("A1", async () => {
  fresh(); bank(ARJUN, ROHAN, KABIR);
  prepare(2026, 11);
  check("A1", "nothing to pay before the approval: no file, no rows", no(await PP.makeBankFile(KABIR, "2026-11"), "Approve the run first") && PP.paymentView(KABIR, "2026-11").rows.length === 0 && box("payroll-files") === null);
  approve(2026, 11);
  const snap = mem.get("officeos:pay-snapshots"), runs = mem.get("officeos:payroll-runs"), v = PP.paymentView(KABIR, "2026-11");
  check("A2", "the nine people of the run, with the net of their payslips, not sent", v.rows.length === 9 && v.rows.every((r) => r.amount === SN.approvedRow(r.userId, "2026-11").net && r.state === "not-sent") && v.ready.count === 3 && !v.paid);
  check("A3", "only Finance and the Admin read it", [PRIYA, SNEHA, ARJUN].every((u) => PP.paymentView(u, "2026-11") === null && PP.filesOf(u) === null) && PP.paymentView(AARAV, "2026-11").rows.length === 9);
  check("A4", "account numbers are masked to the last four, for everybody", stateOf(ARJUN).bank.masked === "•••• 4821" && !/\d{9,}/.test(j(v)) && !j(v).includes("HDFC0001234"));
  patchUser(MEERA, { bankAccount: "12345678" }); bank(MEERA); patchUser(SNEHA, { bankAccount: "" }); bank(SNEHA);
  const b = box("employee-records"); b.people[VIKRAM] = { ifsc: "HDFC1001234" }; put("employee-records", b);
  check("A5", "who can't be in a file, and why: no IFSC, a wrong one, too few digits, no number", j(PP.paymentView(KABIR, "2026-11").noBank.map((r) => [r.key, r.why])) === j([[AARAV, "No IFSC"], [ANANYA, "No IFSC"], [MEERA, "The account number isn't 9 to 18 digits"], [PRIYA, "No IFSC"], [SNEHA, "No account number"], [VIKRAM, "The IFSC isn't valid"]]), PP.paymentView(KABIR, "2026-11").noBank);
  const f = must2(await PP.makeBankFile(KABIR, "2026-11"), "file"), rows = rowsIn(f.text ?? ""), net = (u) => SN.approvedRow(u, "2026-11").net;
  check("A6", "the file holds the three with full details, in order, with the fixed columns", f.text.split("\r\n")[0] === "Serial,Beneficiary name,Account number,IFSC,Amount,Narration,Employee ID" && j(rows) === j([["1", "Kabir Shah", "318845203057", "HDFC0001234", `${net(KABIR)}.00`, "Salary November 2026", KABIR], ["2", "Rohan Gupta", "902457137305", "HDFC0001234", `${net(ROHAN)}.00`, "Salary November 2026", ROHAN], ["3", "Arjun Kapoor", "671540284821", "HDFC0001234", `${net(ARJUN)}.00`, "Salary November 2026", ARJUN]]), rows);
  check("A7", "the record: the count, the total and the SHA-256 of exactly the downloaded bytes", f.record.id === "BF-1" && f.record.count === 3 && f.record.total === net(KABIR) + net(ROHAN) + net(ARJUN) && f.record.hash === await sha256Hex(new TextEncoder().encode(f.text)) && f.name === "bank-file-2026-11-BF-1.csv");
  const stored = j([box("payroll-files"), box("payroll-payments")]);
  check("A8", "what is kept has the people and the amounts and no account number, IFSC or name", !/\d{9,}/.test(stored.replace(/"hash":"[0-9a-f]+"/g, "")) && !/HDFC|Kapoor|Gupta/.test(stored) && j(box("payroll-files").list[0].rows[2]) === j({ key: ARJUN, userId: ARJUN, amount: net(ARJUN), kind: "salary" }));
  const audit = AU.allEvents().filter((e) => /^payroll-file/.test(e.kind));
  check("A9", "two audit rows, made and downloaded: the run, the count and the total only", j(audit.map((e) => [e.kind, e.detail])) === j([["payroll-file-downloaded", `BF-1, run 2026-11: 3 payments, total ${f.record.total}`], ["payroll-file-made", `BF-1, run 2026-11: 3 payments, total ${f.record.total}`]]) && audit.every((e) => e.userId === null), audit);
  check("A10", "they are in the file now, and there is nobody for a second one", stateOf(ARJUN).state === "in-file" && stateOf(ARJUN).fileId === "BF-1" && no(await PP.makeBankFile(KABIR, "2026-11"), "Nobody is left") && box("payroll-files").list.length === 1);
  const again = await PP.downloadBankFile(AARAV, "BF-1");
  check("A11", "the same file again, byte for byte, with its own audit row", again.ok && again.text === f.text && AU.allEvents()[0].kind === "payroll-file-downloaded" && AU.allEvents()[0].actorId === AARAV && no(await PP.downloadBankFile(PRIYA, "BF-1"), "Only Finance") && no(await PP.downloadBankFile(KABIR, "BF-9"), "wasn't found"));
  patchUser(ARJUN, { bankAccount: "671540284822" });
  const n = AU.allEvents().length;
  check("A12", "once somebody's details changed it can't be made again as it was, and nothing is logged", no(await PP.downloadBankFile(KABIR, "BF-1"), "changed since") && AU.allEvents().length === n);
  check("A13", "none of this touched the run or its snapshot", mem.get("officeos:pay-snapshots") === snap && mem.get("officeos:payroll-runs") === runs);
});
await group("A2", async () => {
  ready(ARJUN, ROHAN, KABIR, MEERA);
  const f = must(await PP.makeBankFile(KABIR, "2026-11"), "file");
  const paid = (keys, extra = {}, by = KABIR) => PP.markPaid(by, "2026-11", keys, { reference: "UTR 991", paidOn: "2026-12-16", ...extra });
  check("A20", "the day: not before the approval, not in the future, a real one; the reference is asked for", paid([ARJUN], { paidOn: "2026-12-15" }).field === "paidOn" && paid([ARJUN], { paidOn: "2026-12-17" }).field === "paidOn" && paid([ARJUN], { paidOn: "2026-02-31" }).field === "paidOn" && paid([ARJUN], { reference: "x" }).field === "reference" && paid([ARJUN], { reference: "<b>bold</b>" }).field === "reference" && stateOf(ARJUN).state === "in-file");
  check("A21", "nobody marks their own pay, even inside a longer list; only Finance marks", no(paid([KABIR]), "your own pay") && no(paid([ARJUN, KABIR]), "your own pay") && no(paid([ARJUN], {}, PRIYA), "Only Finance") && stateOf(ARJUN).state === "in-file");
  check("A22", "only a payment in a file can be paid or fail", no(paid([SNEHA]), "in a bank file") && no(PP.markFailed(KABIR, "2026-11", SNEHA, { reason: "Returned" }), "in a bank file") && no(paid([]), "wasn't found") && no(paid(["EMP-9999"]), "wasn't found"));
  check("A23", "a failure needs a reason", PP.markFailed(KABIR, "2026-11", ROHAN, { reason: "" }).field === "reason" && PP.markFailed(KABIR, "2026-11", ROHAN, { reason: "no" }).field === "reason" && stateOf(ROHAN).state === "in-file");
  must(PP.markFailed(KABIR, "2026-11", ROHAN, { reason: "Account closed Secretword" }), "failed");
  clock("2026-12-18");
  must(paid([ARJUN], { paidOn: "2026-12-17" }), "paid");
  check("A24", "paid with its day and its reference; failed with its reason", stateOf(ARJUN).state === "paid" && stateOf(ARJUN).paidOn === "2026-12-17" && stateOf(ARJUN).reference === "UTR 991" && stateOf(ROHAN).state === "failed" && stateOf(ROHAN).failedReason === "Account closed Secretword");
  check("A25", "paid is final: it can't be paid again, fail, be held or be released", no(paid([ARJUN]), "in a bank file") && no(PP.markFailed(KABIR, "2026-11", ARJUN, { reason: "Returned" })) && no(PP.holdPayment(KABIR, "2026-11", ARJUN, { reason: "Wait a bit" })) && no(PP.releasePayment(KABIR, "2026-11", ARJUN)) && stateOf(ARJUN).paidOn === "2026-12-17");
  check("A26", "the payslip's day is the paid day", BOX.paidOnOf(ARJUN, "2026-11") === "2026-12-17" && BOX.paidOnOf(ROHAN, "2026-11") === null && BOX.paidOnOf(ARJUN, "2026-12") === null);
  const g = must(await PP.makeBankFile(KABIR, "2026-11"), "second file");
  check("A27", "the next file is only for who failed or wasn't sent, and the first file's record stays as it was", j(g.rows?.map((r) => r.key)) === j([ROHAN]) && g.id === "BF-2" && stateOf(ROHAN).fileId === "BF-2" && box("payroll-files").list[0].count === 4 && j(box("payroll-files").list[0]) === j(f));
  const whole = PP.markFilePaid(KABIR, "BF-1", { reference: "UTR 992", paidOn: "2026-12-18" });
  check("A28", "marking the whole file paid takes who is still in it, and leaves your own pay for someone else", whole.ok && whole.count === 1 && whole.own === 1 && stateOf(MEERA).state === "paid" && stateOf(ROHAN).state === "in-file" && stateOf(KABIR, "2026-11", AARAV).state === "in-file" && no(PP.markFilePaid(KABIR, "BF-1", { reference: "UTR 992", paidOn: "2026-12-18" }), "Only your own"), whole);
  must(PP.markFilePaid(AARAV, "BF-1", { reference: "UTR 993", paidOn: "2026-12-18" }), "the Admin marks Finance's");
  check("A29", "the Admin marks Finance's own pay", stateOf(KABIR, "2026-11", AARAV).state === "paid" && no(PP.markFilePaid(AARAV, "BF-1", { reference: "UTR 993", paidOn: "2026-12-18" }), "settled already"));
  check("A30", "holding needs a reason; releasing puts them back", PP.holdPayment(KABIR, "2026-11", SNEHA, {}).field === "reason" && PP.holdPayment(KABIR, "2026-11", SNEHA, { reason: "Waiting for details" }).ok && stateOf(SNEHA).state === "held" && !stateOf(SNEHA).mayMark && PP.releasePayment(KABIR, "2026-11", SNEHA).ok && stateOf(SNEHA).state === "not-sent" && no(PP.releasePayment(KABIR, "2026-11", SNEHA), "isn't held"));
  for (const u of [SNEHA, PRIYA, ANANYA, VIKRAM, AARAV]) must(PP.holdPayment(KABIR, "2026-11", u, { reason: "No bank details yet" }), "hold");
  check("A31", "one payment is still open, so the run isn't paid", !PP.runPaid("2026-11"));
  must(paid([ROHAN], { paidOn: "2026-12-18" }), "last");
  check("A32", "every person paid or held: the run is paid", PP.runPaid("2026-11") && PP.paymentView(KABIR, "2026-11").paid && AU.allEvents()[0].detail.endsWith("the run is paid"));
  const was = snapshot();
  check("A33", "a paid run is locked: nothing is released, held, failed or filed, and the run can't be prepared again", no(PP.releasePayment(KABIR, "2026-11", SNEHA), "This run is paid") && no(PP.holdPayment(KABIR, "2026-11", ROHAN, { reason: "Too late now" }), "This run is paid") && no(PP.markFailed(KABIR, "2026-11", ROHAN, { reason: "Too late now" }), "This run is paid") && no(await PP.makeBankFile(KABIR, "2026-11"), "Nobody is left") && no(RUNS.prepareRunWithSnapshot(KABIR, 2026, 11), "approved") && !SN.writeSnapshot("2026-11", { rows: {} }).ok && snapshot() === was && PP.paymentView(KABIR, "2026-11").rows.every((r) => !r.mayMark && !r.mayHold && !r.mayRelease));
  check("A34", "no audit row has an account number, a name, a reason or the reference", !/\d{9,}|Secretword|UTR|Kapoor|No bank details yet/.test(j(AU.allEvents().filter((e) => e.kind.startsWith("payroll-")))));
});
await group("A3", async () => {
  ready(ARJUN, ROHAN);
  const b = box("pay-snapshots"); b.months["2026-11"].rows[ROHAN].net = 0; put("pay-snapshots", b);
  const f = must(await PP.makeBankFile(KABIR, "2026-11"), "file");
  check("A40", "a net of 0 is never in a file: nothing to pay", j(f.rows?.map((r) => r.key)) === j([ARJUN]) && stateOf(ROHAN).state === "nothing" && !stateOf(ROHAN).mayHold);
  // held with full bank details, then every kind of mark: none of it moves the run or its frozen figures
  ready(ARJUN, ROHAN, MEERA);
  const snap = mem.get("officeos:pay-snapshots"), runs = mem.get("officeos:payroll-runs");
  must(PP.holdPayment(KABIR, "2026-11", ROHAN, { reason: "Asked to wait" }), "hold");
  const h = must(await PP.makeBankFile(KABIR, "2026-11"), "file without the held one");
  check("A45", "a held payment is in no file, even with full bank details", j(h.rows?.map((r) => r.key)) === j([MEERA, ARJUN]) && stateOf(ROHAN).state === "held");
  must(PP.markPaid(KABIR, "2026-11", [ARJUN], { reference: "UTR 7781", paidOn: "2026-12-16" }), "paid"); must(PP.markFailed(KABIR, "2026-11", MEERA, { reason: "Account closed" }), "failed"); must(PP.releasePayment(KABIR, "2026-11", ROHAN), "release");
  check("A46", "holding, filing, paying, failing and releasing leave the run and its snapshot byte for byte", mem.get("officeos:pay-snapshots") === snap && mem.get("officeos:payroll-runs") === runs);
  // the duties: the run's own rule keeps its preparer from approving it, so the test writes such a run
  ready(ARJUN);
  editRows("payroll-runs", () => true, (r) => { r.preparedBy = AARAV; });
  check("A41", "whoever prepared and approved the run doesn't make its file too, while somebody else could", no(await PP.makeBankFile(AARAV, "2026-11"), "someone else makes the bank file") && box("payroll-files") === null);
  patchUser(KABIR, { status: "inactive", dateOfLeaving: "14 Dec 2026" });
  const alone = must(await PP.makeBankFile(AARAV, "2026-11"), "alone");
  check("A42", "with one person left who could, they may, and the audit row says so", alone.id === "BF-1" && AU.allEvents().find((e) => e.kind === "payroll-file-made")?.detail.endsWith("single-holder"));
  // a name that a spreadsheet would run
  fresh(); bank(ARJUN); patchUser(ARJUN, { name: "=SUM(A1), Arjun" }); prepare(2026, 11); approve(2026, 11);
  const g = await PP.makeBankFile(KABIR, "2026-11");
  check("A43", "a name is quoted and never a formula", /* QA-FIX2 (behaviour; was a leading '): a risky cell is a text formula ="…", no apostrophe (#51) */ g.text.includes('"=""=SUM(A1), Arjun"""'), g.text);
  // a month approved by the old engine
  fresh("2026-11-09"); bank(ARJUN); must(PS.prepareRun(KABIR, 2026, 10), "old prepare"); must(PS.approveRun(AARAV, 2026, 10), "old approve");
  check("A44", "a month from before the new rules pays its stored net", PP.paymentView(KABIR, "2026-10").rows.find((r) => r.key === ARJUN).amount === PS.storedRun(2026, 10).rows.find((r) => r.userId === ARJUN).net);
});

// ---------- S ----------
section("S  the final settlement");
await group("S0", () => {
  const P = FS.perDayAmount, got = [P(118000, 12, 23), P(118000, 10, 23), P(100001, 0.5, 21), P(45, 1, 2), P(92005, 2.5, 22), P(100, 1.15, 1), P(0, 3, 22), P(88000, 0, 22), P(88000, 3, 0)];
  check("S1", "a day's pay: one rounding, half up, exact for any figure", j(got) === j([61565, 51304, 2381, 23, 10455, 115, 0, 0, 0]), got);
  const Y = FS.yearsOfService, years = [Y("2021-12-20", "2026-12-19"), Y("2021-12-21", "2026-12-19"), Y("2021-12-19", "2026-12-19"), Y("2026-12-01", "2026-12-19"), Y("2020-03-01", "2025-02-28"), Y(null, "2026-12-19"), Y("2027-01-01", "2026-12-19")];
  check("S2", "years of service: whole ones, the last day counted", j(years) === j([5, 4, 5, 0, 5, 0, 0]), years);
  const G = (wages, years, employmentType = "Full-time") => SF.gratuityPayoutFor({ wages, years, employmentType }, "2026-12-01");
  // 59,000 x 15 x 5 / 26 = 1,70,192.3; 13 x 15 x 5 / 26 = 37.5 -> 38; 5,00,000 x 15 x 10 / 26 = 28,84,615 -> the ceiling
  check("S3", "gratuity: 15 of 26 days' wages a year, from five years, at most 20,00,000; none for four years or an intern", G(59000, 5).amount === 170192 && G(13, 5).amount === 38 && G(500000, 10).amount === 2000000 && G(500000, 10).capped && !G(59000, 4).applies && G(59000, 4).amount === 0 && !G(59000, 9, "Intern").applies && G(59000, 5).rules.length === 1);
});
const decide = (id, who, what = "approve", text = "") => FS.decideSettlement(id, who, what, text);
// RT3: a short notice is only proposed until HR confirms it (or waives it); HR confirms it here before it is sent
const confirmed = (id) => { if (FS.settlementFor(KABIR, id).statement.lines.some((l) => l.proposed)) must(FS.confirmNotice(PRIYA, id), "confirm the notice"); };
const full = (id, by = KABIR) => { confirmed(id); must(FS.sendSettlement(by, id), "send"); must(decide(id, by === PRIYA ? AARAV : PRIYA), "HR"); return must(decide(id, by === KABIR ? AARAV : KABIR), "Finance"); };
const shown = (id, v = KABIR) => FS.settlementFor(v, id);
await group("S1", () => {
  fresh("2026-12-30"); atWork(SNEHA, "2026-12-01", "2026-12-18");
  advances(advance("AD-1", SNEHA, 30000));
  const plan = leaving(SNEHA, "2026-12-18", { served: 20 });
  check("S10", "HR or Finance builds it, never the person", no(FS.buildSettlement(ARJUN, plan), "Only HR or Finance") && no(FS.buildSettlement(SNEHA, plan), "Only HR or Finance") && FS.settlementsDue(PRIYA).length === 1 && FS.settlementsDue(SNEHA) === null && no(FS.buildSettlement(KABIR, "XP-7"), "wasn't found"));
  const p = box("exit-plans"), kept = p.list[0].settlement; p.list[0].settlement = null; put("exit-plans", p);
  check("S11", "the settlement record of the exit comes first", no(FS.buildSettlement(KABIR, plan), "Save the final settlement record") && FS.settlementsDue(KABIR).length === 0);
  p.list[0].settlement = kept; put("exit-plans", p);
  must(FS.buildSettlement(KABIR, plan), "build");
  check("S12", "one at a time", no(FS.buildSettlement(PRIYA, plan), "already"));
  let st = shown("FS-1").statement;
  // December 2026 has 23 working days; 9 are after the 18th. 1,18,000 x 9 / 23 = 46,173.9 -> 46,174 off.
  // RT3: Notice: 10 short x 1,18,000 / 31 calendar days of December = 38,064.5 -> 38,065 (was / 23 working days = 51,304)
  check("S13", "the last month: 1,18,000 less nine days after the last one is 71,826", lineOf(st, "pay").amount === 71826 && st.workingDays === 23 && st.paysMonth && lineOf(st, "pay").how.includes("9 days after the last one"), lineOf(st, "pay"));
  check("S14", "no leave is paid out until HR marks a type", !st.lines.some((l) => l.key.startsWith("encashment")) && no(FS.setEncashable(KABIR, ["earned"]), "Only HR") && no(FS.setEncashable(PRIYA, ["wfh"]), "Choose from"));
  must(FS.setEncashable(PRIYA, ["earned"]), "encashable"); st = shown("FS-1").statement;
  check("S15", "earned leave only: 12 days x 1,18,000 / 23 = 61,565; casual and sick are not paid out", lineOf(st, "encashment:earned").amount === 61565 && LP.leaveAccount(SNEHA, "2026-12-18").types.earned.left === 12 && LP.leaveAccount(SNEHA, "2026-12-18").types.casual.left > 0 && st.lines.filter((l) => l.key.startsWith("encashment")).length === 1);
  check("S16", "gratuity for five completed years from 9 August 2021: 59,000 x 15 / 26 x 5 = 1,70,192", lineOf(st, "gratuity").amount === 170192 && st.joinedOn === "2021-08-09");
  check("S17", "notice: 10 days short x 1,18,000 / 31 = 38,065, a proposed line (RT3)", lineOf(st, "notice").amount === 38065 && lineOf(st, "notice").side === "deduction" && lineOf(st, "notice").proposed === true);
  check("S18", "all of the advance; PF on the wages up to the ceiling, the welfare fund; no TDS below the rebate", lineOf(st, "AD-1").amount === 30000 && lineOf(st, "pf").amount === 3000 && lineOf(st, "lwf").amount === 35 && !lineOf(st, "tds"), st.lines);
  // 71,826 + 61,565 + 1,70,192 = 3,03,583; less 3,000 + 35 + 38,065 + 30,000 = 71,100 (RT3; was 84,339 with 51,304 of notice)
  check("S19", "3,03,583 less 71,100 is 2,32,483 to pay (RT3)", st.earnings === 303583 && st.deductions === 71100 && st.net === 232483 && st.kind === "payable" && st.toRecover === 0);
  check("S20", "every line says where it comes from and how", st.lines.every((l) => l.source && l.how && l.name && Number.isInteger(l.amount)));
  check("S21", "only HR waives notice, with a reason", no(FS.waiveNotice(KABIR, "FS-1", true, "Agreed"), "Only HR") && FS.waiveNotice(PRIYA, "FS-1", true, "").field === "reason" && lineOf(shown("FS-1").statement, "notice").amount === 38065);
  must(FS.waiveNotice(PRIYA, "FS-1", true, "Secretwaiver agreed"), "waive");
  check("S22", "waived: nothing is taken, and the statement says so without the reason", lineOf(shown("FS-1").statement, "notice").amount === 0 && shown("FS-1").statement.net === 232483 + 38065 && !j(shown("FS-1").statement).includes("Secretwaiver"));
  must(FS.waiveNotice(PRIYA, "FS-1", false), "charge again");
  const live = j(shown("FS-1").statement);
  must(S.deactivateUser(PRIYA, SNEHA, "2026-12-18"), "exit completed");
  check("S23", "the same to the rupee before and after the exit is completed, and the same last month as the engine's", j(shown("FS-1").statement) === live && row(SNEHA, 2026, 12).gross === 71826 && S.getUser(SNEHA).status === "inactive");
  check("S24", "a person sees nothing of it before the approval, nor does anyone else", shown("FS-1", SNEHA) === null && shown("FS-1", ARJUN) === null && FS.settlementsFor(ARJUN) === null && FS.settlementOfRequest(SNEHA, "RS-1") === null);
});
await group("S2", async () => {
  fresh("2026-12-30"); atWork(SNEHA, "2026-12-01", "2026-12-18"); bank(SNEHA);
  advances(advance("AD-1", SNEHA, 60000), advance("AD-2", SNEHA, 1001)); must(AR.setRecoveryPlan(KABIR, "AD-1", { mode: "amount", amount: 5000 }), "plan");
  const it = item({ userId: SNEHA, kind: "bonus", amount: 2222 }), later = item({ userId: SNEHA, kind: "fine", amount: 333, reason: "Lost card", month: "2027-01" });
  const plan = leaving(SNEHA, "2026-12-18");
  must(FS.buildSettlement(KABIR, plan), "build");
  check("S30", "nothing is decided before it is sent", no(decide("FS-1", PRIYA), "isn't waiting") && FS.settlementsWaitingFor(PRIYA).length === 0);
  must(FS.sendSettlement(KABIR, "FS-1"), "send");
  check("S31", "HR first: whoever built it can't, the person can't, Finance can't yet; it is in HR's list", no(decide("FS-1", KABIR), "HR decides") && no(decide("FS-1", SNEHA), "HR decides") && no(decide("FS-1", ARJUN), "HR decides") && FS.settlementsWaitingFor(PRIYA).length === 1 && FS.settlementsWaitingFor(AARAV).length === 1 && FS.settlementsWaitingFor(KABIR).length === 0);
  check("S32", "the first approval writes nothing to the advances or the items, and it can't be paid yet", balance("AD-1") === 60000 && decide("FS-1", AARAV).ok && balance("AD-1") === 60000 && box("payitems").list[0].status === "approved" && PP.paymentView(KABIR, "2026-12").rows.length === 0 && no(await PP.makeBankFile(KABIR, "2026-12"), "Approve the run first"));
  check("S33", "then Finance: never whoever built it; with nobody else left it may be the one who approved for HR", no(decide("FS-1", KABIR), "You built it") && no(decide("FS-1", PRIYA), "Finance decides") && FS.settlementsWaitingFor(AARAV).length === 1);
  const ok = must(decide("FS-1", AARAV), "Finance");
  check("S34", "the audit row says one person took both steps", ok.status === "approved" && AU.allEvents().find((e) => e.kind === "settlement-approved")?.detail.endsWith("single-holder"));
  const inst = box("advance-recoveries").list;
  check("S35", "approving closes both advances once, as recovered in the settlement, and ends the plan; 60,000 is over half of what is left and is taken whole", balance("AD-1") === 0 && balance("AD-2") === 0 && inst.every((r) => r.plan === null && r.instalments.length === 1 && r.instalments[0].settlement === "FS-1" && r.instalments[0].runMonth === null && r.instalments[0].state === "recovered") && inst[0].instalments[0].amount === 60000, inst);
  const items = box("payitems").list;
  check("S36", "the items are paid once, the one for a later month too", items.every((i) => i.status === "paid" && i.settlement === "FS-1" && i.runMonth === "2026-12") && lineOf(ok.statement, it).amount === 2222 && lineOf(ok.statement, later).amount === 333);
  const was = snapshot();
  check("S37", "approving again changes nothing, and nothing is recorded twice", no(decide("FS-1", AARAV), "isn't waiting") && AR.recordSettlementRecoveries(AARAV, "2026-12", "FS-1", [{ advanceId: "AD-1", userId: SNEHA, amount: 0 }]) && PI.markItemsPaid(AARAV, "2026-12", [{ id: it, taken: 2222 }], "FS-1") && snapshot() === was);
  check("S38", "the approved statement is fixed: a new setting doesn't move it, and the exit's dates and the resignation can't change", FS.setEncashable(PRIYA, ["earned"]).ok && j(shown("FS-1").statement.lines) === j(ok.statement.lines) && no(EX.setLastDay(PRIYA, "RS-1", "2026-12-22"), "final settlement is approved") && no(FS.waiveNotice(PRIYA, "FS-1", true, "Too late now"), "has been sent"));
  check("S39", "nothing more can be added for them", no(PI.addPayItem(PRIYA, { userId: SNEHA, month: "2026-12", kind: "bonus", amount: 100 }), "final settlement"));
  const own = shown("FS-1", SNEHA);
  check("S40", "the person reads their own statement now: no history, no notes, not who decided", own.own && own.statement.net === ok.statement.net && own.history.length === 0 && !("preparedBy" in own) && !("waiver" in own) && !("commit" in own.statement) && FS.settlementOfRequest(SNEHA, "RS-1").id === "FS-1" && shown("FS-1", ROHAN) === null);
  const v = PP.paymentView(KABIR, "2026-12");
  check("S41", "it is in December's payments as a settlement, before December's run", v.rows.length === 1 && v.rows[0].kind === "settlement" && v.rows[0].key === "FS-1" && v.rows[0].amount === ok.statement.net && !v.approved && !v.paid);
  const f = await PP.makeBankFile(KABIR, "2026-12");
  check("S42", "its narration says Settlement", f.ok && f.text.includes(`${ok.statement.net}.00,Settlement December 2026,${SNEHA}`));
  must(PP.markPaid(KABIR, "2026-12", ["FS-1"], { reference: "UTR 77", paidOn: "2026-12-30" }), "paid");
  check("S43", "paid: the settlement says so, with the day for the person and never the reference", shown("FS-1", SNEHA).status === "paid" && shown("FS-1", SNEHA).paidOn === "2026-12-30" && !j(shown("FS-1", SNEHA)).includes("UTR") && AU.allEvents().some((e) => e.kind === "settlement-paid" && e.detail === "FS-1: 2026-12"));
  // December's run: Sneha is in it (they worked), and the settlement already pays them
  must(S.deactivateUser(PRIYA, SNEHA, "2026-12-18"), "leave"); clock("2027-01-12"); prepare(2026, 12); approve(2026, 12);
  const s = PP.paymentView(KABIR, "2026-12").rows.find((r) => r.key === SNEHA), frozen = SN.approvedRow(SNEHA, "2026-12");
  check("S44", "their salary of that month isn't paid a second time", s.state === "covered" && s.coveredBy === "FS-1" && !(await PP.makeBankFile(KABIR, "2026-12")).ok && !frozen.otherDeductions && !frozen.earnings);
});
await group("S3", () => {
  // a person who owes more than is left: 88,000 x 9 / 23 = 34,434.8 off -> 53,565; less 3,000 + 35 + 28,387 (RT3: 10 days x 88,000 / 31 = 28,387.1; was / 23 = 38,261)
  // leaves 22,143 for 83,337 of advances: 27,857 of AD-1 and all 33,337 of AD-2 are to be recovered (61,194)
  fresh("2027-01-12"); atWork(ARJUN, "2026-12-01", "2026-12-18"); advances(advance("AD-1", ARJUN, 50000), advance("AD-2", ARJUN, 33337));
  must(FS.buildSettlement(KABIR, leaving(ARJUN, "2026-12-18", { served: 20 })), "build");
  const st = shown("FS-1").statement;
  check("S50", "the net stops at 0: the rest is to be recovered from the person, and it isn't payable", st.net === 0 && st.kind === "recoverable" && st.toRecover === 61194 && lineOf(st, "AD-1").amount === 22143 && lineOf(st, "AD-1").short === 27857 && lineOf(st, "AD-2").amount === 0 && lineOf(st, "AD-2").short === 33337 && lineOf(st, "notice").amount === 28387, st);
  full("FS-1");
  check("S51", "what wasn't taken stays on the advances; there is nothing to pay; three years give no gratuity", balance("AD-1") === 27857 && balance("AD-2") === 33337 && PP.paymentView(KABIR, "2026-12").rows[0].state === "nothing" && !lineOf(st, "gratuity"));
  // Aarav: 8 months of 1,60,000, then 97,391 and 3,69,231 of gratuity (RT3: 7 years, 8 months and 15 days pay 8 years, the Act rule: 8 x 80,000 x 15 / 26 = 3,69,230.8;
  // was 7 years, 3,23,077) = 17,46,622; less 75,000 = 16,71,622. Tax 20,000 + 40,000 + 60,000 + 20% of 71,622 = 1,34,324.4, with cess 1,39,697.4;
  // 8 x 14,647 = 1,17,176 is taken already: 22,521 is left (was 12,921)
  atWork(AARAV, "2026-12-01", "2026-12-18"); must(FS.buildSettlement(KABIR, leaving(AARAV, "2026-12-18", { n: 2 })), "build 2");
  const a = shown("FS-2").statement;
  check("S52", "TDS settles the year on everything paid: 22,521 (RT3: 8 years of gratuity)", lineOf(a, "pay").amount === 97391 && lineOf(a, "gratuity").amount === 369231 && lineOf(a, "tds").amount === 22521, a.lines);
  check("S53", "when nobody else could decide, it can't be sent", no(FS.sendSettlement(KABIR, "FS-2"), "Nobody else in Finance"));
});
await group("S9", () => {
  // RT3 (2026-12-20): Sumit's two PY2 rulings. Notice: the days short after FT1's waiver or buyout on the exit, at ONE rate a day for both
  // (the monthly gross / the calendar days of the last working day's month), a PROPOSED line HR confirms, never taking the net below 0.
  // Gratuity: completed years, plus one when what is left is MORE than six months (the Act rule; "Completed years only" is the setting's other choice).
  fresh("2026-12-30"); atWork(SNEHA, "2026-12-01", "2026-12-08");
  const plan = leaving(SNEHA, "2026-12-08", { served: 20 });
  must(XN.recordNoticeAction(PRIYA, "RS-1", "buyout", { days: 4, reason: "Agreed buyout" }), "buyout");
  must(FS.buildSettlement(KABIR, plan), "build");
  let st = shown("FS-1").statement;
  // 4 days bought out: 4 x 1,18,000 / 31 = 15,225.8 -> 15,226; the 6 left short: 6 x 1,18,000 / 31 = 22,838.7 -> 22,839
  const buy = lineOf(st, "notice-buyout"), short = lineOf(st, "notice");
  check("S90", "a buyout of 4 of 10 days short: 15,226 bought out and 22,839 short, one rate (1,18,000 / 31 calendar days), both proposed",
    buy?.amount === 15226 && short?.amount === 22839 && buy.proposed === true && short.proposed === true && buy.how.includes("/ 31 calendar days of December 2026") && short.how.includes("/ 31 calendar days of December 2026") && /6 days short of 30 days/.test(short.how), [buy, short]);
  check("S91", "proposed, it can't be sent; only HR confirms it, never the person", no(FS.sendSettlement(KABIR, "FS-1"), "only proposed") && no(FS.confirmNotice(KABIR, "FS-1"), "Only HR") && no(FS.confirmNotice(SNEHA, "FS-1"), "Only HR"));
  must(FS.confirmNotice(PRIYA, "FS-1"), "confirm");
  st = shown("FS-1").statement;
  const kept = box("settlements").list[0].noticeConfirmed;
  check("S92", "confirmed by HR: plain lines, the record says who, what and how many days; one audit row", !st.lines.some((l) => l.proposed) && kept.by === PRIYA && kept.amount === 38065 && kept.days === 10 && AU.allEvents().filter((e) => e.kind === "settlement-notice-waived" && /notice line confirmed, 10 days/.test(e.detail)).length === 1, kept);
  must(XN.cancelNoticeAction(PRIYA, "RS-1"), "take the buyout back"); must(XN.recordNoticeAction(PRIYA, "RS-1", "waiver", { days: 7, reason: "Handover done early" }), "waive 7");
  st = shown("FS-1").statement;
  // 7 of 10 waived on the exit: 3 x 1,18,000 / 31 = 11,419.4 -> 11,419, proposed again (the confirmed figure was 38,065)
  check("S93", "the exit's notice changed: 7 waived, 3 short = 11,419, proposed again until HR confirms the new figure", lineOf(st, "notice").amount === 11419 && lineOf(st, "notice").proposed === true && !lineOf(st, "notice-buyout") && /after 7 days waived on the exit/.test(lineOf(st, "notice").how), st.lines.filter((l) => l.source === "notice"));
  must(FS.confirmNotice(PRIYA, "FS-1"), "confirm again"); must(FS.sendSettlement(KABIR, "FS-1"), "send");
  check("S94", "confirmed again, it is sent with the confirmed line", shown("FS-1").status === "waiting-hr" && lineOf(box("settlements").list[0].statement, "notice").amount === 11419 && !lineOf(box("settlements").list[0].statement, "notice").proposed);
  // the net never goes below 0: Arjun's pay to the 8th (88,000 less 16 of 23 working days) can't cover 10 days of notice (28,387)
  fresh("2026-12-30"); atWork(ARJUN, "2026-12-01", "2026-12-08");
  must(FS.buildSettlement(KABIR, leaving(ARJUN, "2026-12-08", { served: 20 })), "build Arjun");
  const a = shown("FS-1").statement, n = lineOf(a, "notice");
  check("S95", "10 days x 88,000 / 31 = 28,387 is more than is left: the line takes what is left, the rest is a note, not recovered; the net is 0",
    n.amount + n.unpaid === 28387 && n.unpaid > 0 && n.amount > 0 && a.net === 0 && a.toRecover === 0 && a.kind === "payable" && /left as a note and not recovered/.test(n.how) && a.lines.every((l) => l.amount >= 0), n);
  must(FS.confirmNotice(PRIYA, "FS-1"), "confirm Arjun"); must(FS.sendSettlement(KABIR, "FS-1"), "send Arjun");   // a sent statement, for S9A
  // gratuity years (the service from the first day to the last working day, that day included)
  const sv = FS.serviceOf;
  check("S96", "Act rule: 5 years and exactly 6 months pays 5; one day more pays 6; completed years only pays 5", j(sv("2021-08-09", "2027-02-08", "act")) === j({ completed: 5, months: 6, days: 0, paid: 5 }) && j(sv("2021-08-09", "2027-02-09", "act")) === j({ completed: 5, months: 6, days: 1, paid: 6 }) && sv("2021-08-09", "2027-02-09", "completed").paid === 5, [sv("2021-08-09", "2027-02-08", "act"), sv("2021-08-09", "2027-02-09", "act")]);
  check("S97", "a month-end start: 31 Aug 2021 to 28 Feb 2027 is 5 years, 6 months and 1 day: 6 paid; 4 years 11 months stays below the 5 completed years gratuity needs", j(sv("2021-08-31", "2027-02-28", "act")) === j({ completed: 5, months: 6, days: 1, paid: 6 }) && sv("2022-01-10", "2026-12-31", "act").completed === 4, [sv("2021-08-31", "2027-02-28", "act"), sv("2022-01-10", "2026-12-31", "act")]);
  check("S98", "the calendar days: 31 in December 2026, 28 in February 2027, 29 in February 2028; the rate's one rounding", FS.calendarDays("2026-12") === 31 && FS.calendarDays("2027-02") === 28 && FS.calendarDays("2028-02") === 29 && FS.perDayAmount(118000, 10, 31) === 38065);
  check("S99", "the gratuity-years setting: the Act rule by default; only HR or an Admin changes it; Finance can't", FS.gratuityYearsRule() === "act" && no(FS.setGratuityYears(KABIR, "completed"), "Only HR or an Admin") && no(FS.setGratuityYears(PRIYA, "half"), "Choose one"));
  // Aarav: 7 years, 8 months and 15 days: 8 years under the Act rule (3,69,231), 7 with completed years only (3,23,077); a sent one doesn't move
  atWork(AARAV, "2026-12-01", "2026-12-18"); must(FS.buildSettlement(KABIR, leaving(AARAV, "2026-12-18", { n: 2 })), "build Aarav");
  const act = lineOf(shown("FS-2").statement, "gratuity");
  must(FS.setGratuityYears(PRIYA, "completed"), "completed years only");
  const done = lineOf(shown("FS-2").statement, "gratuity"), sent = j(box("settlements").list[0].statement);
  check("S9A", "Aarav: 3,69,231 for 8 years (Act rule), 3,23,077 for 7 (completed years only); the sent statement is not rewritten; one audit row",
    act.amount === 369231 && /8 years \(7 completed years, 8 months and 15 days/.test(act.how) && done.amount === 323077 && /7 completed years \(completed years only\)/.test(done.how) && j(box("settlements").list[0].statement) === sent && box("settlements").gratuityYears === "completed" && AU.allEvents().filter((e) => e.kind === "settlement-setting-changed" && /Gratuity years: Completed years only/.test(e.detail)).length === 1, [act, done]);
  must(FS.setGratuityYears(PRIYA, "act"), "back to the Act rule");
});
await group("S4", () => {
  fresh("2026-12-16"); atWork(ARJUN, "2026-12-01", "2026-12-18");
  const plan = leaving(ARJUN, "2026-12-18");
  must(FS.buildSettlement(PRIYA, plan), "build");
  check("S60", "before the last working day it can be drafted but not sent", no(FS.sendSettlement(PRIYA, "FS-1"), "the last working day is 2026-12-18") && shown("FS-1", PRIYA).problems.length > 0);
  clock("2026-12-21"); advances(advance("AD-1", ARJUN, 10000));
  must(FS.sendSettlement(PRIYA, "FS-1"), "send");
  check("S61", "the one who built it can't decide it for HR, the Admin can", no(decide("FS-1", PRIYA), "You built it") && decide("FS-1", AARAV).ok);
  check("S62", "the one who decided for HR doesn't decide for Finance while somebody else can", no(decide("FS-1", AARAV), "You approved it for HR") && FS.settlementsWaitingFor(AARAV).length === 0 && FS.settlementsWaitingFor(KABIR).length === 1);
  advances(advance("AD-1", ARJUN, 10000), advance("AD-2", ARJUN, 500));
  check("S63", "if the figures moved since, it can only be rejected, with a reason", no(decide("FS-1", KABIR), "have changed") && shown("FS-1").status === "waiting-finance" && decide("FS-1", KABIR, "reject", "").field === "note" && decide("FS-1", KABIR, "reject", "Another advance came up").ok);
  const again = must(FS.buildSettlement(KABIR, plan), "again");
  check("S64", "then it is built again; the rejected one stays as it was", again.id === "FS-2" && FS.settlementsFor(KABIR).length === 2 && shown("FS-1").status === "rejected");
  const waiting = item({ userId: ARJUN, kind: "bonus", amount: 100 }, PRIYA, null);
  check("S65", "a one-time item still waiting holds it up", no(FS.sendSettlement(KABIR, "FS-2"), "one-time item"));
  must(PI.cancelPayItem(PRIYA, waiting), "cancel");
  const e = box("exit-requests"); e.list[0].withdrawal = { askedAt: "2026-12-20T05:00:00.000Z", note: "" }; put("exit-requests", e);
  check("S66", "so does a withdrawal nobody answered", no(FS.sendSettlement(KABIR, "FS-2"), "withdraw"));
});
await group("S5", () => {
  // the last working day is the month's last; that run is approved first and pays them: the settlement has only the rest
  fresh("2027-01-12"); atWork(SNEHA, "2026-12-01", "2026-12-31"); advances(advance("AD-1", SNEHA, 20000)); must(AR.setRecoveryPlan(KABIR, "AD-1", { mode: "amount", amount: 5000 }), "plan");
  prepare(2026, 11); approve(2026, 11); prepare(2026, 12);
  must(FS.buildSettlement(KABIR, leaving(SNEHA, "2026-12-31", { served: 28 })), "build"); confirmed("FS-1"); must(FS.sendSettlement(KABIR, "FS-1"), "send"); must(decide("FS-1", PRIYA), "HR");
  const before = box("settlements").list[0].statement;
  approve(2026, 12);
  check("S70", "a run approved in between pays the month: the settlement can't be approved as it was", before.paysMonth && no(decide("FS-1", AARAV), "have changed") && decide("FS-1", AARAV, "reject", "The run has paid December").ok);
  const snap = mem.get("officeos:pay-snapshots");
  must(FS.buildSettlement(KABIR, "XP-1"), "again");
  const st = shown("FS-2").statement, paid = SN.approvedRow(SNEHA, "2026-12");
  // RT3: 2 days of notice x 1,18,000 / 31 = 7,612.9 (was / 23 = 10,260.9); two runs took 5,000 each of the advance. No pay this month, so no PF, ESI, professional tax or welfare fund
  check("S71", "then only the rest: no pay, no second PF, 10,000 of the advance, 10,261 of notice, the gratuity", !st.paysMonth && lineOf(st, "pay").amount === 0 && !lineOf(st, "pf") && !lineOf(st, "lwf") && lineOf(st, "AD-1").amount === 10000 && lineOf(st, "notice").amount === 7613 && lineOf(st, "gratuity").amount === 170192 && paid.net > 0, st.lines);
  // 9 x 1,18,000 + 1,70,192 = 12,32,192; less 75,000 is below the 12,00,000 of the rebate: no tax
  check("S72", "net 1,52,579 (RT3: 2,648 less notice); December's run still pays its own row", st.net === 152579 && PP.paymentView(KABIR, "2026-12").rows.find((r) => r.key === SNEHA).state === "not-sent", st.net);
  full("FS-2");
  check("S73", "the approved run's snapshot didn't move, and both are in December's payments", mem.get("officeos:pay-snapshots") === snap && PP.paymentView(KABIR, "2026-12").rows.filter((r) => r.userId === SNEHA).length === 2);
  // a prepared run that was going to take an instalment of an advance the settlement closed
  fresh("2027-01-12"); atWork(SNEHA, "2026-12-01", "2026-12-18"); advances(advance("AD-1", SNEHA, 400000)); must(AR.setRecoveryPlan(KABIR, "AD-1", { mode: "amount", amount: 5000, from: "2026-12" }), "plan"); prepare(2026, 12);
  const ready = mem.get("officeos:pay-snapshots");
  must(FS.buildSettlement(KABIR, leaving(SNEHA, "2026-12-18")), "build"); full("FS-1");
  check("S76", "the settlement left the prepared run's snapshot byte for byte", mem.get("officeos:pay-snapshots") === ready);
  check("S74", "a prepared run that would take an instalment again has to be prepared again", balance("AD-1") > 5000 && no(RUNS.approveRunWithSnapshot(AARAV, 2026, 12), "prepare it again"));
  must(S.deactivateUser(PRIYA, SNEHA, "2026-12-18"), "leave"); prepare(2026, 12); approve(2026, 12);
  check("S75", "and then takes nothing more", box("advance-recoveries").list[0].instalments.length === 1);
});

await group("S6", () => {
  // the person leaving is in Finance (and then in HR) themselves
  fresh("2026-12-30"); atWork(KABIR, "2026-12-01", "2026-12-18");
  const plan = leaving(KABIR, "2026-12-18");
  check("S80", "nobody builds or sees their own before it is approved", no(FS.buildSettlement(KABIR, plan), "your own") && FS.settlementsDue(KABIR).length === 0);
  must(FS.buildSettlement(PRIYA, plan), "build"); must(FS.sendSettlement(PRIYA, "FS-1"), "send"); must(decide("FS-1", AARAV), "HR");
  check("S81", "Finance's step, and the person is in Finance: they don't decide it, and it isn't in their list", no(decide("FS-1", KABIR), "your own settlement") && FS.settlementsWaitingFor(KABIR).length === 0 && shown("FS-1", KABIR) === null && decide("FS-1", AARAV).ok);
  fresh("2026-12-30"); atWork(PRIYA, "2026-12-01", "2026-12-18");
  must(FS.buildSettlement(KABIR, leaving(PRIYA, "2026-12-18")), "build"); must(FS.sendSettlement(KABIR, "FS-1"), "send");
  check("S82", "the same at HR's step", no(decide("FS-1", PRIYA), "your own settlement") && no(FS.waiveNotice(PRIYA, "FS-1", true, "I agreed it"), "your own") && shown("FS-1").status === "waiting-hr");
});

// ---------- R ----------
section("R  arrears");
await group("R", () => {
  fresh("2027-01-12"); atWork(ROHAN, "2026-11-01", "2026-12-31");
  // three days of unpaid leave in November
  const lv = box("leave-requests"); lv.records.push({ id: "LV-9001", userId: ROHAN, type: "unpaid", from: "2026-11-17", to: "2026-11-19", duration: "full", days: 3, reason: "x", status: "approved", appliedOn: "2026-11-02" }); put("leave-requests", lv);
  const at = box("attendance"); at.records = at.records.filter((r) => !(r.userId === ROHAN && ["2026-11-17", "2026-11-18", "2026-11-19"].includes(r.date))); put("attendance", at);
  prepare(2026, 11); approve(2026, 11);
  const propose = (f) => PS.proposeSalary(KABIR, ROHAN, { gross: 99991, effectiveFrom: "2027-01-01", ...f });
  check("R1", "a salary still can't start in an approved month; arrears start on a 1st, before the salary, at most from the new rules' first month", no(propose({ effectiveFrom: "2026-11-01" }), "already approved") && propose({ arrearsFrom: "2026-11-05" }).field === "arrearsFrom" && propose({ arrearsFrom: "2027-01-01" }).field === "arrearsFrom" && propose({ arrearsFrom: "2026-10-01" }).field === "arrearsFrom");
  const p = must(propose({ arrearsFrom: "2026-11-01" }), "propose");
  check("R2", "nothing shows until an Admin approves the salary", p.arrearsFrom === "2026-11-01" && PA.arrearsFor(KABIR).length === 0 && no(PA.addArrears(KABIR, p.id), "has no arrears"));
  must(PS.decideSalaryProposal(AARAV, p.id, "approve"), "approve");
  let a = PA.arrearsFor(KABIR)[0];
  check("R3", "a month not approved yet is open: nothing can be added", a.from === "2026-11" && a.to === "2026-12" && j(a.open) === j(["2026-12"]) && !a.canAdd && no(PA.addArrears(KABIR, p.id), "isn't approved yet"));
  prepare(2026, 12); approve(2026, 12);
  const snap = mem.get("officeos:pay-snapshots"), runs = mem.get("officeos:payroll-runs");
  a = PA.arrearsFor(KABIR)[0];
  const nov = a.months[0], dec = a.months[1], frozen = SN.approvedRow(ROHAN, "2026-11");
  const loss = (g) => Math.round((g * 3) / frozen.workingDays);
  check("R4", "November with the same three days not paid: (99,991 less 3 days) - (92,000 less 3 days)", frozen.lop.days === 3 && nov.days === 3 && nov.oldPaid === 92000 - loss(92000) && nov.newPaid === 99991 - loss(99991) && nov.gross === nov.newPaid - nov.oldPaid && nov.oldPaid === frozen.gross, nov);
  check("R5", "December in full: 99,991 - 92,000 = 7,991; PF is at its ceiling already, so nothing more is due", dec.gross === 7991 && dec.pf === 0 && dec.esi === 0 && dec.pt === 0 && dec.net === 7991, dec);
  check("R6", "the total is the months' sum", a.totals.gross === nov.gross + 7991 && a.totals.net === nov.net + dec.net && a.canAdd);
  check("R7", "only Finance reads or adds", [PRIYA, ROHAN, SNEHA].every((u) => PA.arrearsFor(u) === null && no(PA.addArrears(u, p.id), "Only Finance")));
  const made = PA.addArrears(KABIR, p.id), one = made.records?.[0] ?? {};
  must(made, "add");
  check("R8", "one item for the total, kind arrears, waiting for someone else in Finance", made.records?.length === 1 && one.kind === "arrears" && one.amount === a.totals.net && one.source === `arrears:${p.id}` && one.month === "2027-01" && one.status === "waiting" && one.reason.includes("November 2026 to December 2026") && j(box("payroll-arrears").links) === j({ [p.id]: ["PI-1"] }), made);
  check("R9", "once per salary change", no(PA.addArrears(KABIR, p.id), "already") && no(PA.addArrears(AARAV, p.id, { each: true }), "already") && box("payitems").list.length === 1 && !PA.arrearsFor(KABIR)[0].canAdd);
  check("R10", "no approved run moved", mem.get("officeos:pay-snapshots") === snap && mem.get("officeos:payroll-runs") === runs);
  must(PI.decidePayItem(AARAV, "PI-1", "reject", "Split it by month"), "reject");
  const two = PA.addArrears(KABIR, p.id, { each: true }); must(two, "each");
  check("R11", "after a rejection, one item per month", j(two.records?.map((i) => i.amount)) === j([nov.net, dec.net]));
  // below the ceilings: 14,000 -> 15,001 for a full month. PF 12% of the wages; ESI 0.75%: 105 -> 112.5 = 113
  const base = { month: "2026-11", monthlyGross: 14000, workingDays: 21, lop: { days: 0, amount: 0 }, templateId: frozen.templateId, state: "Haryana", statutory: { pf: { onFullWages: false } } };
  const low = PA.arrearsMonth(base, 15001);
  check("R12", "below the ceilings PF and ESI grow with it, and are taken off: 1,001 less 60 less 8 is 933", low.gross === 1001 && low.pf === 60 && low.esi === 8 && low.pt === 0 && low.net === 933, low);
  const over = PA.arrearsMonth({ ...base, monthlyGross: 20999 }, 22001);
  check("R13", "over the ESI ceiling nothing is given back: ESI 0, never below", over.esi === 0 && over.net === over.gross - over.pf - over.pt, over);
  const down = PA.arrearsMonth(base, 13000);
  check("R14", "a lower salary gives a minus: nothing is owed", down.gross === -1000 && down.net === -1000);
  for (const i of ["PI-2", "PI-3"]) must(PI.decidePayItem(AARAV, i, "approve"), "approve item");
  clock("2027-02-12"); atWork(ROHAN, "2027-01-01", "2027-01-31"); prepare(2027, 1); approve(2027, 1);
  check("R15", "the next run pays them as earnings", (SN.approvedRow(ROHAN, "2027-01")?.earnings ?? []).filter((l) => l.name === "Arrears").reduce((s, l) => s + l.amount, 0) === a.totals.net && box("payitems").list.filter((i) => i.status === "paid").length === 2);
});

await group("R2", () => {
  fresh(); prepare(2026, 11); approve(2026, 11);
  const p = must(PS.proposeSalary(KABIR, ROHAN, { gross: 99991, effectiveFrom: "2026-12-01", arrearsFrom: "2026-11-01" }), "propose"); must(PS.decideSalaryProposal(AARAV, p.id, "approve"), "approve");
  editRows("salary-proposals", (r) => r.id === p.id, (r) => { r.userId = KABIR; });   // the same change, for someone in Finance
  check("R20", "nobody in Finance sees or adds their own arrears", PA.arrearsFor(KABIR).length === 0 && no(PA.addArrears(KABIR, p.id), "your own") && box("payitems") === null && PA.arrearsFor(AARAV)[0].userId === KABIR);
});

// ---------- D ----------
section("D  the reports, the bell and what is logged");
await group("D", async () => {
  fresh("2026-12-30"); atWork(SNEHA, "2026-12-01", "2026-12-18"); bank(ARJUN, ROHAN, SNEHA); prepare(2026, 11); approve(2026, 11);
  must(FS.buildSettlement(PRIYA, leaving(SNEHA, "2026-12-18")), "build"); full("FS-1", PRIYA);
  const f = must(await PP.makeBankFile(KABIR, "2026-11"), "file");
  must(PP.markFailed(KABIR, "2026-11", ROHAN, { reason: "Returned" }), "fail"); must(PP.markPaid(KABIR, "2026-11", [ARJUN], { reference: "UTR 1234", paidOn: "2026-12-30" }), "paid");
  const ids = ["payment-status", "bank-files", "settlements", "arrears"], run = (id, v = KABIR) => RP.runReport(v, id), all = ids.map((id) => run(id).rows);
  check("D1", "four reports under Money for Finance and the Admin, nobody else", ids.every((id) => run(id).ok && run(id, AARAV).ok && [PRIYA, SNEHA, ARJUN].every((v) => !run(id, v).ok)) && RP.reportDefinitions().filter((d) => ids.includes(d.id)).every((d) => d.group === "Money" && d.permission === "payroll:create"));
  const st = all[0], net = (u) => SN.approvedRow(u, "2026-11").net;
  check("D2", "payment status: counts and totals by state", st.some((r) => r.run === "November 2026" && r.kind === "Salary" && r.state === "Paid" && r.count === 1 && r.total === net(ARJUN)) && st.some((r) => r.state === "Failed" && r.total === net(ROHAN)) && st.some((r) => r.kind === "Settlement" && r.run === "December 2026" && r.count === 1), st);
  check("D3", "bank files: the count, the total and the hash; settlements by state", all[1].length === 1 && all[1][0].count === 3 && all[1][0].total === f.total && all[1][0].hash === f.hash && all[2][0].state === "Approved" && all[2][0].count === 1);
  const csv = ids.map((id) => RP.reportCsv(KABIR, id).text).join("\n").replace(/[0-9a-f]{64}/g, "");
  check("D4", "no report has a name of who is paid, an employee id or an account number", !/Arjun|Rohan|Sneha|EMP-|\d{9,}|UTR|Returned/.test(j(all.map((r) => r.map(({ hash: _hash, ...x }) => x)))) && !/Arjun|Rohan|Sneha|EMP-|\d{9,}|UTR/.test(csv));
  check("D5", "the bell: the Admin hears of the failed payment, whoever marked it doesn't; whoever built the settlement and the person hear of the approval", j(PN.payNotices(AARAV).map((n) => n.event)) === j(["payment-failed"]) && PN.payNotices(KABIR).length === 0 && j(PN.payNotices(PRIYA).map((n) => [n.event, n.target.id])) === j([["settlement-approved", "FS-1"]]) && PN.payNotices(SNEHA)[0]?.text === "Your final settlement is approved" && PN.payNotices(ARJUN).length === 0);
  check("D6", "opened once, it is gone", PN.markPayNoticeRead(AARAV, PN.payNotices(AARAV)[0].key) && PN.payNotices(AARAV).length === 0);
  const was = snapshot();
  for (const v of [KABIR, AARAV, PRIYA, SNEHA, ARJUN]) { PP.paymentView(v, "2026-11"); PP.filesOf(v); FS.settlementsFor(v); FS.settlementsDue(v); FS.settlementsWaitingFor(v); shown("FS-1", v); PA.arrearsFor(v); IC.bonusesFor(v); PN.payNotices(v); ids.forEach((id) => RP.runReport(v, id)); }
  check("D7", "no read writes anything", snapshot() === was);
  const log = AU.allEvents().filter((e) => /^(payroll-|settlement-|advance-recovered-in-s)/.test(e.kind));
  check("D8", "no audit row has a name, an account number, a reason or a reference", log.length > 7 && !/\d{9,}|Sneha|Arjun|Rohan|UTR|Returned|HDFC/.test(j(log)), log.map((e) => e.detail));
  let thrown = false;
  const during = S.withLeaving(ARJUN, "2026-12-18", () => S.getUser(ARJUN).status);
  try { S.withLeaving(ARJUN, "2026-12-18", () => { throw new Error("x"); }); } catch { thrown = true; }
  check("D9", "reading someone as a leaver leaves them as they are, even when it fails", during === "inactive" && thrown && S.getUser(ARJUN).status !== "inactive" && S.getAllUsers().find((u) => u.id === ARJUN).status !== "inactive" && snapshot() === was);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
