// TL1's harness (bundled Chromium, headless): the Tally-compatible export (docs/tally.md). Letters: P the pure module (assets/js/data/tally-export.js), D the store over
// real records (assets/js/data/tally-store.js), X the files parsed by the browser's own XML parser, U the buttons, the Preview and the downloads, C the Settings card,
// W who may, S screens, Z page errors. Read by meaning, never by pixels.
// usage: node tl1.mjs <app dist> <repo root> <shots dir>   [ONLY=PDXUCWSZ] [PORT=9941] [SAMPLES=1 writes docs/samples]
// The data is made by the repo's own data layer in a child process (--fixture) and put in the browser's storage before the app loads; the store checks run in another (--store).
// Now is Wednesday 30 December 2026, 15:00 (IST): November's run is approved and paid through a bank file, a final settlement is approved and paid, two advances are out.
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-30";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const at = (iso, h = 10, m = 0) => { const [y, mo, d] = iso.split("-").map(Number); return Date.UTC(y, mo - 1, d, h, m) - 330 * 60000; };
// a node process with the app's data layer: a fixed clock and an in-memory localStorage
function world(root) {
  const w = { now: at(VIEW, 15), mem: new Map() }, RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [w.now])); } static now() { return w.now; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = w.mem;
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  w.imp = (p) => import(new URL("file:///" + path.resolve(root, "assets", "js", p).replace(/\\/g, "/")).href);
  w.box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null"); w.put = (k, v) => mem.set(`officeos:${k}`, JSON.stringify(v));
  w.fill = (seed) => { mem.clear(); for (const [k, v] of Object.entries(seed)) mem.set(k, v); };
  return w;
}
const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.record ?? r; };

if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3), w = world(ROOT), { imp, box, put } = w;
  w.now = at("2026-10-30", 19);
  const S = await imp("data/store.js"), PS = await imp("data/payroll-store.js"), RUNS = await imp("data/pay-runs.js"), FS = await imp("data/settlements.js"), PAY = await imp("data/payroll-payments.js"), EX = await imp("data/expenses-store.js"), IT = await imp("data/pay-items.js");
  PS.payrollRun(2026, 10);
  for (const key of ["leave-requests", "regularizations"]) { const b = box(key); b.records = b.records.filter((r) => r.status !== "pending" || r.type === "wfh"); put(key, b); }
  must(S.updateUser(AARAV, VIKRAM, { dateOfJoining: "8 Jan 2024" }), "joining date");
  w.now = at("2026-11-20");
  const items = [must(IT.addPayItem(KABIR, { userId: ROHAN, month: "2026-11", kind: "bonus", amount: 7500, reason: "Launch work" }), "bonus"), must(IT.addPayItem(KABIR, { userId: ARJUN, month: "2026-11", kind: "fine", amount: 501, reason: "Lost access card" }), "fine")];
  for (const i of items) must(IT.decidePayItem(AARAV, i.id, "approve"), "item");
  w.now = at("2026-12-16");
  const people = {};
  for (const id of [AARAV, PRIYA, KABIR, MEERA, SNEHA, ROHAN, VIKRAM, ARJUN]) people[id] = { ifsc: "HDFC0001234" };
  put("employee-records", { version: 1, people, history: [], requests: [], nextReq: 1 });
  must(RUNS.prepareRunWithSnapshot(KABIR, 2026, 11), "prepare"); must(RUNS.approveRunWithSnapshot(AARAV, 2026, 11), "approve");
  const adv = (id, userId, amount, date, mode) => ({ id, userId, amount, reason: "Site work", tripId: null, status: "paid", appliedOn: "2026-10-01", requestedAt: "2026-10-01T05:00:00.000Z", viaTrip: false, payout: { date, mode, reference: "UTR1", by: KABIR, at: `${date}T05:00:00.000Z` }, recoveries: [], history: [] });
  put("advances", { version: 1, next: 3, list: [adv("AD-1", SNEHA, 30000, "2026-10-05", "bank"), adv("AD-2", MEERA, 5000, "2026-11-10", "cash")] });
  const asked = "2026-11-18T05:00:00.000Z";
  put("exit-requests", { version: 1, next: 2, notice: {}, list: [{ id: "RS-1", userId: SNEHA, reason: "A new job", note: "", lastDay: "2026-12-18", askedLastDay: "2026-12-18", noticeDays: 30, status: "approved", appliedOn: "2026-11-18", requestedAt: asked, withdrawal: null, history: [{ at: asked, by: SNEHA, what: "requested", note: "" }] }] });
  put("exit-plans", { version: 1, next: 2, list: [{ id: "XP-1", requestId: "RS-1", userId: SNEHA, templateId: "OT-3", templateName: "General exit", baseDate: "2026-12-18", startedBy: PRIYA, startedAt: "2026-11-20T05:00:00.000Z", status: "open", completedBy: null, completedAt: null, letters: [], lettersIssued: [], settlement: { lastDay: "2026-12-18", noticeServed: 20, leaveDays: 0, advancesDue: 30000, note: "", by: PRIYA, at: "2026-12-19T05:00:00.000Z" }, tasks: [] }] });
  // Meera's claim against her cash advance (7,250.50: 5,000 set against it, 2,250.50 to pay)
  EX.allExpenses();
  const claims = box("expense-claims"), stamp = (d) => `${d}T05:00:00.000Z`;
  claims.records.push({ id: "EXP-3108", userId: MEERA, category: "travel", amount: 7250.5, date: "2026-11-12", reason: "Reasonword trip", receipt: "bill.pdf", status: "paid", stage: "done", managerId: null, appliedOn: "2026-11-13", history: [{ stage: "manager", byUserId: MEERA, decision: "applied", at: stamp("2026-11-13"), note: "" }, { stage: "finance", byUserId: KABIR, decision: "approved", at: stamp("2026-11-16"), note: "" }, { stage: "payment", byUserId: KABIR, decision: "paid", at: stamp("2026-11-18"), note: "" }] });
  put("expense-claims", claims);
  put("claim-links", { version: 1, links: { "EXP-3108": { tripId: null, advanceId: "AD-2", at: stamp("2026-11-13") } } });
  w.now = at(VIEW);
  PS.payrollRun(2026, 12);
  const days = box("attendance");
  for (let d = 1; d <= 18; d += 1) { const date = `2026-12-${String(d).padStart(2, "0")}`; days.records = days.records.filter((r) => !(r.userId === SNEHA && r.date === date)); days.records.push({ id: `AT-8${days.records.length}`, userId: SNEHA, date, checkIn: "09:20", checkOut: "18:40", history: [] }); }
  put("attendance", days);
  const open = Object.fromEntries(w.mem);   // approved, nobody paid yet
  const f1 = must(await PAY.makeBankFile(AARAV, "2026-11"), "bank file");
  must(PAY.markFilePaid(KABIR, f1.id, { paidOn: "2026-12-17", reference: "UTRSECRET1" }), "paid"); must(PAY.markPaid(AARAV, "2026-11", [KABIR], { paidOn: "2026-12-18", reference: "UTRSECRET2" }), "Kabir's pay");
  const fs1 = must(FS.buildSettlement(PRIYA, "XP-1"), "build"); must(FS.confirmNotice(PRIYA, fs1.id), "confirm the notice"); must(FS.sendSettlement(PRIYA, fs1.id), "send"); must(FS.decideSettlement(fs1.id, AARAV, "approve"), "HR ok"); must(FS.decideSettlement(fs1.id, KABIR, "approve"), "Finance ok");
  const settled = Object.fromEntries(w.mem);
  const f2 = await PAY.makeBankFile(AARAV, "2026-12");
  if (f2.ok) must(PAY.markFilePaid(KABIR, f2.record.id, { paidOn: VIEW, reference: "UTRSECRET3" }), "settlement paid");
  fs.writeFileSync(OUTFILE, JSON.stringify({ open, settled, paid: Object.fromEntries(w.mem), info: { statement: box("settlements").list[0].statement, settlementPaid: f2.ok ? "" : f2.error } }));
  process.exit(0);
}
// reads a voucher file back, by the documented names, without a parser library: { company, report, vouchers: [{ attrs, date, guid, number, type, entries: [{ name, positive, paise }] }] }
const unxml = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const one = (s, t) => { const m = new RegExp(`<${t}>([^<]*)</${t}>`).exec(s); return m ? unxml(m[1]) : null; };
const toPaise = (t) => { const m = /^(-?)(\d+)\.(\d\d)$/.exec(t ?? ""); return m ? (m[1] ? -1 : 1) * (Number(m[2]) * 100 + Number(m[3])) : NaN; };
function readFile(xml = "") {
  return { company: one(xml, "SVCURRENTCOMPANY"), report: one(xml, "REPORTNAME"), vouchers: [...xml.matchAll(/<VOUCHER ([^>]*)>([\s\S]*?)<\/VOUCHER>/g)].map(([, a, b]) => ({
    attrs: Object.fromEntries([...a.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], unxml(m[2])])), date: one(b, "DATE"), guid: one(b, "GUID"), number: one(b, "VOUCHERNUMBER"), type: one(b, "VOUCHERTYPENAME"), narration: one(b, "NARRATION"),
    entries: [...b.matchAll(/<ALLLEDGERENTRIES\.LIST>([\s\S]*?)<\/ALLLEDGERENTRIES\.LIST>/g)].map(([, e]) => { const top = e.replace(/<CATEGORYALLOCATIONS\.LIST>[\s\S]*?<\/CATEGORYALLOCATIONS\.LIST>/, "");
      return { name: one(top, "LEDGERNAME"), positive: one(top, "ISDEEMEDPOSITIVE"), paise: toPaise(one(top, "AMOUNT")), costs: [...e.matchAll(/<COSTCENTREALLOCATIONS\.LIST>([\s\S]*?)<\/COSTCENTREALLOCATIONS\.LIST>/g)].map(([, c]) => toPaise(one(c, "AMOUNT"))) }; }) })) };
}
// every voucher adds up to 0 to the paisa, a debit is Yes with a minus amount, a credit No with a plain one, and cost centres add up to their entry
const soundFile = (f) => f.vouchers.length > 0 && f.vouchers.every((v) => v.entries.length >= 2 && v.entries.reduce((s, e) => s + e.paise, 0) === 0 && v.entries.every((e) => (e.positive === "Yes" ? e.paise < 0 : e.positive === "No" && e.paise > 0) && (!e.costs.length || e.costs.reduce((s, c) => s + c, 0) === e.paise)));

if (process.argv[2] === "--store") {
  const [ROOT, FXFILE, OUTFILE] = process.argv.slice(3), w = world(ROOT), { imp, box, put, fill } = w, fx = JSON.parse(fs.readFileSync(FXFILE, "utf8"));
  const out = [], files = {}, ok = (n, label, cond, detail = "") => out.push([n, label, Boolean(cond), String(detail).slice(0, 1200)]), j = JSON.stringify;
  process.on("uncaughtException", (e) => { ok("D0", "the store checks ran to the end", false, e.stack); fs.writeFileSync(OUTFILE, JSON.stringify({ out, files: {} })); process.exit(0); });
  const T = await imp("data/tally-store.js"), E = await imp("data/tally-export.js"), A = await imp("data/audit-trail.js"), L = await imp("data/audit-log.js"), S = await imp("data/store.js"), D = await imp("config/roles.js");
  const FY = { kind: "range", from: "2026-04-01", to: "2027-03-31" }, RUN = { kind: "payroll", ref: "2026-11" };
  const set = (c) => put("tally-config", { version: 1, ...c });
  fill(fx.paid);
  // the demo run, all kinds, every style and switch
  const kinds = {};
  for (const [name, c] of Object.entries({ consolidated: {}, employee: { style: "employee" }, everything: { style: "employee", costCentres: true, provisions: true }, centres: { costCentres: true, provisions: true } })) {
    fill(fx.paid); set(c);
    const p = T.tallyPreview(KABIR, FY), r = T.makeTallyFile(KABIR, FY, "vouchers"), f = readFile(r.text ?? "");
    files[name] = r.text; if (name === "consolidated") files.plainLedgers = T.makeTallyFile(KABIR, FY, "ledgers").text;
    for (const v of p.vouchers) (kinds[v.kind] ??= new Set()).add(name);
    ok("D1", `${name}: ${p.count} vouchers from the demo records, each balanced to the paisa in the preview and in the file`, r.ok && p.count === f.vouchers.length && p.vouchers.every((v) => v.balanced && v.entries.reduce((s, e) => s + e.paise, 0) === 0) && soundFile(f), `${r.error ?? ""} ${j(p.broken)}`);
    const sum = f.vouchers.reduce((s, v) => s + v.entries.reduce((x, e) => x - (e.paise < 0 ? e.paise : 0), 0), 0), dr = p.ledgers.reduce((s, l) => s + l.debit, 0), cr = p.ledgers.reduce((s, l) => s + l.credit, 0);
    ok("D2", `${name}: the reconciliation per ledger is the sum of the file's entries, debit = credit = the total`, p.ledgers.every((l) => { const own = f.vouchers.flatMap((v) => v.entries).filter((e) => e.name === l.name); return l.debit === -own.filter((e) => e.paise < 0).reduce((s, e) => s + e.paise, 0) && l.credit === own.filter((e) => e.paise > 0).reduce((s, e) => s + e.paise, 0); }) && dr === cr && dr === sum && p.total === sum, `${dr} ${cr} ${sum} ${p.total}`);
  }
  ok("D3", "every kind of voucher was there: payroll, salary payment, statutory, advance, settlement, claim and (switched on) provision", ["payroll", "salary-payment", "statutory", "advance", "settlement", "claim", "provision"].every((k) => kinds[k]) && !kinds.provision.has("consolidated"), j(Object.keys(kinds)));
  // the figures against the records themselves
  fill(fx.paid);
  const snap = Object.values(box("pay-snapshots").months["2026-11"].rows), add = (f) => snap.reduce((s, r) => s + f(r), 0), run = T.tallyPreview(KABIR, RUN), pay = run.vouchers.find((v) => v.number === "PAY/2026-11"), of = (v, k) => v.entries.find((e) => e.item === k)?.paise ?? 0;
  ok("D4", "the payroll journal holds the frozen run: net to Salary Payable, TDS, PF of both sides, employer PF; the bonus on its own ledger, the fine with other deductions", of(pay, "salaryPayable") === -100 * add((r) => r.net) && of(pay, "tdsPayable") === -100 * add((r) => r.deductions.tds) && of(pay, "pfPayable") === -100 * add((r) => r.deductions.pf + r.employer.pf + r.employer.edli + r.employer.pfAdmin)
    && of(pay, "employerPf") === 100 * add((r) => r.employer.total - r.employer.gratuity - r.employer.esi - r.employer.lwf) && of(pay, "bonus") === 750000 && of(pay, "otherDeductions") === -50100 && of(pay, "roundOff") === 0, j(pay.entries));
  const paidRows = Object.entries(box("payroll-payments").runs["2026-11"].people).filter(([, x]) => x.state === "paid"), sp = run.vouchers.filter((v) => v.kind === "salary-payment");
  ok("D5", "salary payments: one voucher a bank file and day, together what was paid", sp.length === 2 && sp.reduce((s, v) => s + v.total, 0) === 100 * paidRows.reduce((s, [id]) => s + box("pay-snapshots").months["2026-11"].rows[id].net, 0) && sp.every((v) => of(v, "salaryPayable") === v.total && of(v, "bank") === -v.total), j(sp.map((v) => [v.number, v.total])));
  const stat = run.vouchers.filter((v) => v.kind === "statutory");
  ok("D6", "statutory payments are built from the journal's payable totals, on the due dates, balanced, and the Preview says so", stat.map((v) => v.number).join() === "STAT/TDS/2026-11,STAT/PF/2026-11" && stat.every((v) => v.fromTotals && v.total === -of(pay, v.number.includes("TDS") ? "tdsPayable" : "pfPayable") && v.balanced && v.entries.length === 2) && stat[0].date === "2026-12-07" && stat[1].date === "2026-12-15" && run.notes.some((n) => /no record of statutory payments/.test(n)), j(stat));
  const fs1 = T.tallyPreview(KABIR, { kind: "settlement", ref: "FS-1" }), st = fx.info.statement;
  ok("D7", "the settlement: its journal takes the statement line by line (gratuity, notice, the advance) and the payment clears it", fs1.count === 2 && of(fs1.vouchers[0], "fnfPayable") === -100 * st.net && of(fs1.vouchers[0], "employeeAdvances") === -3000000 && of(fs1.vouchers[0], "gratuity") === 100 * st.lines.find((l) => l.key === "gratuity").amount && of(fs1.vouchers[0], "noticeRecovery") === -100 * st.lines.find((l) => l.source === "notice").amount && fs1.vouchers[1].number === "FNFPAY/FS-1" && of(fs1.vouchers[1], "fnfPayable") === 100 * st.net, j(fs1.vouchers));
  const adv = T.tallyPreview(KABIR, { ...FY, kind: "advances" }), cl = T.tallyPreview(KABIR, { ...FY, kind: "claims" }), odd = cl.vouchers.find((v) => v.number === "CLM/EXP-3108");
  ok("D8", "advances: by bank or in cash; a claim with odd paise is part against its advance and part payable, then paid", adv.vouchers.map((v) => v.entries[1].item).join() === "bank,cash" && of(odd, "expense:travel") === 725050 && of(odd, "employeeAdvances") === -500000 && of(odd, "employeePayable") === -225050 && cl.vouchers.some((v) => v.number === "CLMPAY/EXP-3108" && v.total === 225050), j(odd?.entries));
  // a range is the sum of its parts
  const all = T.tallyPreview(KABIR, FY), parts = [run, fs1, adv, cl];
  ok("D9", "a range's count and total are the sum of the singles", all.count === parts.reduce((s, p) => s + p.count, 0) && all.total === parts.reduce((s, p) => s + p.total, 0) && all.count === 14, `${all.count} ${all.total} ${parts.map((p) => p.count)}`);
  const months = E.periodChoices("month", FY.from, FY.to).map((m) => T.tallyPreview(KABIR, { kind: "range", from: m.from, to: m.to })), quarters = E.periodChoices("quarter", FY.from, FY.to).map((m) => T.tallyPreview(KABIR, { kind: "range", from: m.from, to: m.to }));
  ok("D9b", "the 12 months, and the 4 quarters, add up to the financial year", months.length === 12 && quarters.length === 4 && [months, quarters].every((l) => l.reduce((s, p) => s + p.total, 0) === all.total && l.reduce((s, p) => s + p.count, 0) === all.count));
  // twice the same bytes
  const a1 = T.makeTallyFile(KABIR, FY, "vouchers"), a2 = T.makeTallyFile(KABIR, FY, "vouchers", at("2026-12-30", 18));
  ok("D10", "the same records make the same bytes twice, numbers and GUIDs included; the second time they are 'exported before' and no changes file is offered", a1.ok && a1.text === a2.text && T.tallyPreview(KABIR, FY).exportedBefore === 14 && T.tallyPreview(KABIR, FY).changes === 0 && !T.makeTallyFile(KABIR, FY, "changes").ok);
  const g1 = readFile(a1.text).vouchers;
  ok("D10b", "every GUID and number is one voucher's, REMOTEID is the GUID, and both come from the record's id", new Set(g1.map((v) => v.guid)).size === 14 && new Set(g1.map((v) => v.number)).size === 14 && g1.every((v) => v.attrs.REMOTEID === v.guid && v.guid === E.guidOf(v.number) && v.attrs.ACTION === "Create"));
  // changed since: a claim's payment and the run's journal
  const claims = box("expense-claims"); claims.records.find((c) => c.id === "EXP-3108").amount = 7250.51; put("expense-claims", claims);
  const ch = T.tallyPreview(KABIR, FY), alter = T.makeTallyFile(KABIR, FY, "changes"), av = readFile(alter.text ?? "").vouchers;
  files.changes = alter.text;
  ok("D11", "one paisa more on a claim: its two vouchers say 'Changed since export', the other 12 don't, and the vouchers file leaves them out", ch.changes === 2 && ch.exportedBefore === 12 && ch.vouchers.filter((v) => v.state === "changed").map((v) => v.number).sort().join() === "CLM/EXP-3108,CLMPAY/EXP-3108", j(ch.vouchers.map((v) => [v.number, v.state])));
  ok("D12", "the changes file is ACTION Alter with the same GUIDs and numbers, found by the day it was exported with; then nothing is left to change", alter.ok && av.length === 2 && av.every((v) => { const was = g1.find((x) => x.number === v.number); return v.attrs.ACTION === "Alter" && was && v.guid === was.guid && v.attrs.REMOTEID === was.guid && v.attrs.TAGNAME === "Voucher Number" && v.attrs.TAGVALUE === v.number && v.attrs.DATE === E.tagDate(`${was.date.slice(0, 4)}-${was.date.slice(4, 6)}-${was.date.slice(6)}`); }) && soundFile(readFile(alter.text)) && T.tallyPreview(KABIR, FY).changes === 0 && T.tallyPreview(KABIR, FY).exportedBefore === 14, j(av.map((v) => v.attrs)));
  // gone: another style takes the run's one voucher away; Cancel carries the original number and GUID
  set({ style: "employee" });
  const gone = T.tallyPreview(KABIR, RUN), before = box("tally-marks").vouchers[E.guidOf("PAY/2026-11")], cancel = T.makeTallyFile(KABIR, RUN, "changes"), cv = readFile(cancel.text ?? "").vouchers;
  files.cancel = cancel.text;
  ok("D13", "one voucher a person instead: the run's earlier vouchers are offered as ACTION Cancel under their own numbers and GUIDs, and the new ones are New", gone.cancels.map((c) => c.number).includes("PAY/2026-11") && gone.cancels.length === 3 && gone.fresh === 17 && cancel.ok && cv.length === 3 && cv.every((v) => v.attrs.ACTION === "Cancel" && v.guid === E.guidOf(v.number) && v.attrs.TAGVALUE === v.number && v.entries.length === 0) && before.n === "PAY/2026-11" && T.tallyPreview(KABIR, RUN).cancels.length === 0, j([gone.cancels, gone.fresh]));
  ok("D13b", "a person who may not export claims is never offered one to cancel", !T.tallyPreview(AARAV, FY).vouchers.some((v) => v.kind === "claim") && !T.tallyPreview(AARAV, FY).cancels.some((c) => c.kind === "claim"));
  // the settlement takes over an unpaid month: covered people leave the run (nobody twice)
  fill(fx.open);
  ok("D14", "an approved run nobody is paid from yet: the journal and the statutory payments, no salary payment", T.tallyPreview(KABIR, RUN).vouchers.map((v) => v.kind).join() === "payroll,statutory,statutory", j(T.tallyPreview(KABIR, RUN).vouchers.map((v) => v.number)));
  ok("D14b", "a month whose run isn't approved exports nothing, in words", /isn't approved yet/.test(T.tallyPreview(KABIR, { kind: "payroll", ref: "2026-12" }).why) && !T.makeTallyFile(KABIR, { kind: "payroll", ref: "2026-12" }, "vouchers").ok && T.tallyPreview(KABIR, { kind: "payroll", ref: "2026-12" }).count === 0);
  // unmapped
  fill(fx.paid);
  const r1 = T.saveTallyConfig(AARAV, { ledgers: { tdsPayable: { name: "  " } } }), un = T.tallyPreview(KABIR, RUN), size = JSON.stringify(box("tally-exports"));
  ok("D15", "an item with no ledger blocks the vouchers and the ledgers file and is named; an export that doesn't need it goes on", r1.ok && !un.ready && un.unmapped.map((r) => r.key).join() === "tdsPayable" && ["vouchers", "ledgers"].every((k) => /TDS on salary payable/.test(T.makeTallyFile(KABIR, RUN, k).error ?? "")) && JSON.stringify(box("tally-exports")) === size && T.tallyPreview(KABIR, { ...FY, kind: "advances" }).ready);
  const c2 = box("expense-claims"); c2.records.find((c) => c.id === "EXP-3107").category = "training"; put("expense-claims", c2);
  const chk = T.tallyCheck();
  ok("D16", "Check: a claim category added since the save is listed as new and unmapped, and stops an export that needs it", chk.unmapped.map((r) => r.key).sort().join() === "expense:training,tdsPayable" && chk.fresh.map((r) => r.key).join() === "expense:training" && !T.tallyPreview(KABIR, { ...FY, kind: "claims" }).ready, j(chk));
  T.saveTallyConfig(AARAV, { ledgers: { "expense:training": { name: "Training" }, tdsPayable: { name: "PF PAYABLE" } } });
  ok("D16b", "Check: two items on one ledger are listed (any case), and it stops nothing", T.tallyCheck().duplicates.map((d) => d.rows.map((r) => r.key).join("+")).join() === "pfPayable+tdsPayable" && !T.tallyCheck().unmapped.length && T.tallyPreview(KABIR, RUN).ready);
  // the settings
  fill(fx.paid);
  const plain = T.tallyConfig();
  ok("D17", "nothing stored: the defaults (the app's company, one voucher a run, both switches off, a ledger for every item), and reading stores nothing", plain.version === 1 && plain.company === "Northwind Technologies Pvt. Ltd." && plain.style === "consolidated" && plain.costCentres === false && plain.provisions === false && T.tallyRows().every((r) => r.name && !r.fresh) && !w.mem.has("officeos:tally-config") && !w.mem.has("officeos:tally-exports") && !w.mem.has("officeos:tally-marks"), j(plain));
  const s1 = T.saveTallyConfig(AARAV, { company: "A & B <Ltd>", style: "employee", costCentres: true, ledgers: { bank: { name: 'HDFC "Current" & Co', group: "Bank Accounts" } } }), b1 = box("tally-config");
  ok("D18", "saved as { version, company, style, costCentres, provisions, ledgers: { item: { name, group } } } and nothing more", s1.ok && Object.keys(b1).join() === "version,company,style,costCentres,provisions,ledgers" && b1.version === 1 && Object.values(b1.ledgers).every((l) => Object.keys(l).join() === "name,group") && b1.ledgers.bank.name === 'HDFC "Current" & Co' && Object.keys(b1.ledgers).length === T.tallyRows().length);
  const esc = T.makeTallyFile(KABIR, RUN, "vouchers"), led = T.makeTallyFile(KABIR, RUN, "ledgers"); files.escaped = esc.text; files.ledgers = led.text;
  ok("D19", "a name with &, <, > and quotes is escaped in both files", esc.text.includes("<SVCURRENTCOMPANY>A &amp; B &lt;Ltd&gt;</SVCURRENTCOMPANY>") && esc.text.includes("<LEDGERNAME>HDFC &quot;Current&quot; &amp; Co</LEDGERNAME>") && led.text.includes('<LEDGER NAME="HDFC &quot;Current&quot; &amp; Co" ACTION="Create">') && readFile(esc.text).company === "A & B <Ltd>");
  ok("D20", "the settings refuse the wrong things, in words, and store nothing then", [T.saveTallyConfig(KABIR, { style: "employee" }), T.saveTallyConfig(ARJUN, { company: "X" }), T.saveTallyConfig(AARAV, { style: "weekly" }), T.saveTallyConfig(AARAV, { costCentres: "yes" }), T.saveTallyConfig(AARAV, { ledgers: { nope: { name: "X" } } }), T.saveTallyConfig(AARAV, { ledgers: { bank: { name: "X", group: "Nowhere" } } }), T.saveTallyConfig(AARAV, { company: "x".repeat(101) })].every((r) => !r.ok && r.error) && JSON.stringify(box("tally-config")) === JSON.stringify(b1));
  put("tally-config", { version: 1, style: "odd", costCentres: "yes", ledgers: { bank: 7, cash: { name: "Till" } } });
  ok("D20b", "a broken stored field reads as its default", T.tallyConfig().style === "consolidated" && T.tallyConfig().costCentres === false && T.tallyRows().find((r) => r.key === "bank").name === "Bank Account" && T.tallyRows().find((r) => r.key === "cash").name === "Till");
  // who
  fill(fx.paid);
  const none = [ARJUN, ROHAN, MEERA, PRIYA];
  ok("W1", "no export permission (an employee, HR): no preview, no span, no file, no history, nothing stored", none.every((id) => ["payroll", "settlement", "advances", "claims", "range"].every((k) => T.tallyPreview(id, { ...FY, kind: k, ref: k === "payroll" ? "2026-11" : "FS-1" }) === null && T.tallySpan(id, k) === null && !T.makeTallyFile(id, { ...FY, kind: k, ref: k === "payroll" ? "2026-11" : "FS-1" }, "vouchers").ok) && T.tallyHistory(id) === null) && !w.mem.has("officeos:tally-exports"));
  ok("W2", "the Admin exports payroll but not claims (export:expenses is Finance's); Finance both", T.mayTally(AARAV, "payroll") && !T.mayTally(AARAV, "claims") && T.mayTally(KABIR, "claims") && T.tallyPreview(AARAV, { ...FY, kind: "claims" }) === null && T.tallyPreview(AARAV, FY).vouchers.every((v) => v.kind !== "claim"));
  // privacy
  const people = S.getAllUsers(), secret = people.flatMap((u) => [u.bankAccount, u.pan, u.aadhaar, u.phone, u.email]).filter((x) => String(x ?? "").replace(/\s/g, "").length >= 6).map((x) => String(x)), text = Object.values(files).join("\n");
  ok("D21", `no bank number, PAN, phone or email of anyone in any file (${secret.length} looked for), no bank reference, no reason typed on a claim`, secret.length >= 10 && !secret.some((x) => text.includes(x) || text.includes(x.replace(/\s/g, ""))) && !/UTRSECRET|UTR1|HDFC0001234|Reasonword|Site work|\b[A-Z]{5}\d{4}[A-Z]\b/.test(text), j(secret.filter((x) => text.includes(x))));
  const cons = readFile(files.consolidated).vouchers.filter((v) => /^(PAY|SALPAY|STAT)/.test(v.number)).map((v) => v.narration).join(" ");
  ok("D21b", "a run's one voucher names nobody", !people.some((u) => cons.includes(u.name) || cons.includes(u.id)), cons);
  // history and audit
  fill(fx.paid);
  const events = A.allEvents().length;
  for (let i = 0; i < 205; i += 1) T.makeTallyFile(KABIR, { ...FY, kind: "advances" }, "vouchers", at(VIEW, 15) + i * 1000);
  const h = box("tally-exports"), hist = JSON.stringify(h);
  ok("D22", "the history keeps the last 200, each { id, at, by, kind, ref, vouchers, total }, and no XML", h.list.length === 200 && h.list.at(-1).id === "TX-205" && h.list[0].id === "TX-6" && h.list.every((r) => Object.keys(r).join() === "id,at,by,kind,ref,vouchers,total" && r.vouchers === 2 && r.total === 35000) && !/<|ENVELOPE|LEDGER/.test(hist) && !/<|ENVELOPE|LEDGERNAME/.test(JSON.stringify(box("tally-marks"))), hist.slice(0, 300));
  const rows = A.allEvents().filter((e) => e.kind === "tally-export-created");
  ok("D23", "an audit row for each export: the kind and the count, no amount, no person; its area is Money", rows.length === 205 && A.allEvents().length === events + 205 && rows[0].detail === "advances: 2 vouchers" && rows[0].actorId === KABIR && rows[0].userId === null && A.AUDIT_LABEL["tally-export-created"] && L.areaOf("tally-export-created") === "Money", j(rows[0]));
  ok("D24", "no new permission: 173, and the two used are the ones there were", Object.values(T.TALLY_PERMISSION).every((p) => ["payroll:export", "export:expenses"].includes(p)) && T.maySetTally(AARAV) && !T.maySetTally(KABIR), Object.keys(D).join());
  fs.writeFileSync(OUTFILE, JSON.stringify({ out, files }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), HERE = path.dirname(SELF);
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2), ONLY = process.env.ONLY ?? "PDXUCWSZ", PORT = process.env.PORT ?? "9941", on = (l) => ONLY.includes(l);
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const j = JSON.stringify, check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 1200)}` : ""}`); };
const fxFile = path.join(SHOTS, "fixture-tl1.json"), stFile = path.join(SHOTS, "store-tl1.json");
execFileSync(process.execPath, [SELF, "--fixture", ROOT, fxFile], { stdio: "inherit" });
const FX = JSON.parse(fs.readFileSync(fxFile, "utf8"));
execFileSync(process.execPath, [SELF, "--store", ROOT, fxFile, stFile], { stdio: "inherit" });
const ST = JSON.parse(fs.readFileSync(stFile, "utf8"));
if (on("D") || on("W")) for (const [n, label, ok, detail] of ST.out) if (on(n[0])) check(n, label, ok, detail);

// the two files in docs/samples are what the app makes from this fixture (SAMPLES=1 writes them)
const SAMPLE = { "tally-vouchers.xml": ST.files.consolidated, "tally-ledgers.xml": ST.files.plainLedgers }, lf = (x) => String(x).replace(/\r\n/g, "\n");
if (process.env.SAMPLES === "1") for (const [f, x] of Object.entries(SAMPLE)) fs.writeFileSync(path.join(ROOT, "docs", "samples", f), x);
if (on("D")) for (const [f, x] of Object.entries(SAMPLE)) check("D25", `docs/samples/${f} is what the app makes from the demo records`, fs.existsSync(path.join(ROOT, "docs", "samples", f)) && lf(fs.readFileSync(path.join(ROOT, "docs", "samples", f), "utf8")) === lf(x));

// ---------- P: the pure module ----------
const E = await import(new URL("file:///" + path.resolve(ROOT, "assets", "js", "data", "tally-export.js").replace(/\\/g, "/")).href);
const items = E.tallyItems({ travel: "Travel" }), ledgers = new Map(E.ledgerRows(E.readConfig(null), items).map((r) => [r.key, r]));
const fileOf = (vs, company = "Demo") => readFile(E.vouchersXml(vs, company));
if (on("P")) {
  const person = (id, f = {}) => ({ userId: id, name: `Person ${id}`, cost: f.cost ?? null, lines: E.payLines({ components: [{ key: "basic", amount: 30000.33 }, { key: "hra", amount: 12000.17 }], earnings: [], deductions: { pf: 1800.05, esi: 0, pt: 200, lwf: 0, tds: 1234.56 }, otherDeductions: [], employer: { pf: 1800.05, edli: 75.01, pfAdmin: 75.02, esi: 0, lwf: 0, gratuity: 1443 }, net: 38765.89, ...f.row }, { cost: f.cost ?? null, itemKind: f.itemKind }) });
  const run = (people, style = "consolidated", more = {}) => E.payrollVouchers({ month: "2026-12", people, style, ledgers, ...more });
  const get = (v, k) => v.entries.find((e) => e.item === k)?.paise ?? 0, sound = (vs) => vs.every(E.isBalanced) && soundFile(fileOf(vs));
  const v1 = run([person("A")])[0];
  check("P1", "odd paise: 30,000.33 and its kin balance to the paisa with no round off", sound([v1]) && get(v1, "roundOff") === 0 && get(v1, "salary") === 3000033 && v1.total === 4200050 + 180005 + 7501 + 7502, j(v1.entries));
  const off = run([person("A", { row: { net: 38765.88 } }), person("B", { row: { net: 38765.9 + 0.31 } })])[0];
  check("P2", "a leftover paisa goes to the Round Off ledger; the voucher still balances", sound([off]) && get(off, "roundOff") === 31, j(off.entries));
  const wrong = run([person("A", { row: { net: 30000 } })])[0];
  check("P3", "a gap too big for rounding isn't hidden: the voucher says so and isn't balanced", Boolean(wrong.problem) && !E.isBalanced(wrong) && /8,?765\.89/.test(wrong.problem), wrong.problem);
  check("P3b", "a figure that isn't a number is a problem, never a 0", Boolean(run([person("A", { row: { net: "abc" } })])[0].problem));
  const zero = run([{ ...person("A"), lines: E.payLines({ components: [{ key: "basic", amount: 25000 }], deductions: { pf: 0, tds: 0 }, employer: {}, net: 25000 }) }])[0];
  check("P4", "no deductions: two entries, no empty line", sound([zero]) && zero.entries.length === 2);
  const minus = run([person("A", { row: { earnings: [{ key: "PI-1", name: "Arrears", amount: -500.25, source: "item:PI-1" }, { key: "PI-2", name: "Other", amount: -45000, source: "item:PI-2" }], net: 38765.89 - 45500.25 }, itemKind: (id) => ({ "PI-1": "arrears", "PI-2": "other" })[id] })])[0];
  check("P5", "a negative adjustment, even past the pay: the sides turn, the voucher balances", sound([minus]) && get(minus, "salary") === 3000033 - 50025 && get(minus, "otherEarnings") === -4500000 && get(minus, "salaryPayable") > 0, j(minus.entries));
  const each = run([person("A"), person("B", { row: { net: 38765.88 } })], "employee");
  check("P6", "one voucher a person: each on its own number, each balanced", each.length === 2 && sound(each) && each.map((v) => v.number).join() === "PAY/2026-12/A,PAY/2026-12/B" && new Set(each.map((v) => v.guid)).size === 2);
  const centres = run([person("A", { cost: "Sales" }), person("B", { cost: "Finance" }), person("C")], "consolidated", { costCentres: true })[0], cost = centres.entries.filter((e) => e.costs);
  check("P7", "cost centres: only expenses are split, by department, each split adding up to its entry", sound([centres]) && cost.length === 3 && cost.every((e) => e.costs.length === 3) && !run([person("A", { cost: "Sales" })])[0].entries.some((e) => e.costs), j(cost));
  const old = run([{ userId: "A", name: "A", lines: E.payLines({ earnings: { basic: 20000, hra: 8000 }, deductionLines: { pf: 1800, pt: 200, tds: 500 }, employerPf: 1800, net: 25500 }) }])[0];
  check("P8", "a month under the older rules (its own row shape) posts the same way", sound([old]) && get(old, "pfPayable") === -360000 && get(old, "ptPayable") === -20000 && get(old, "salaryPayable") === -2550000, j(old.entries));
  const st = E.statutoryVouchers({ month: "2026-12", journals: [v1, old], due: { PF: "2027-01-15", ESI: "2027-01-15", TDS: "2027-01-07", PT: "2026-12-31" }, today: "2027-01-10", ledgers });
  check("P9", "statutory payments: what the journals owe, balanced, only once the due date has come, none for a zero", st.map((v) => `${v.number} ${v.total}`).join() === `STAT/TDS/2026-12 ${123456 + 50000},STAT/PT/2026-12 40000` && sound(st), j(st.map((v) => [v.number, v.total])));
  // the financial year and the dates
  check("P10", "31 Mar 2027 is in 2026-27, 1 Apr 2027 in 2027-28; a year is 1 April to 31 March; quarters start in April", E.fyStartOf("2027-03-31") === 2026 && E.fyStartOf("2027-04-01") === 2027 && j(E.periodRange("year", "2026")) === j({ from: "2026-04-01", to: "2027-03-31", name: "FY 2026-27" }) && E.periodRange("year", "2099").name === "FY 2099-00" && E.periodRange("quarter", "2027-01").to === "2027-03-31" && E.periodOf("quarter", "2027-03-31") === "2027-01" && E.periodOf("quarter", "2027-04-01") === "2027-04" && E.lastDayOf("2028-02") === "2028-02-29");
  const march = E.advanceVoucher({ advance: { id: "AD-9", userId: "A", amount: 1, payout: { date: "2027-03-31", mode: "bank" } }, name: "A", ledgers });
  check("P11", "a day is YYYYMMDD in the file; the Alter tag's is 31-Mar-2027", fileOf([march]).vouchers[0].date === "20270331" && E.changesXml([{ voucher: march, was: "2027-03-31" }], [], "X").includes('DATE="31-Mar-2027"') && /<EFFECTIVEDATE>20270331</.test(E.vouchersXml([march], "")));
  check("P12", "amounts: two decimals always, no grouping, a minus on debits only", E.amountText(100) === "1.00" && E.amountText(-5) === "-0.05" && E.amountText(123456789) === "1234567.89" && E.paiseOf(1.1) === 110 && E.paiseOf(-2.675) === -268 && E.paiseOf(8.29) === 829 && E.vouchersXml([march], "").includes("<ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\r\n       <AMOUNT>-1.00</AMOUNT>"));
  const nasty = `A & B <Ltd> "x" 'y'\u0000\u0008\u000b\u001f\u007f\u0085\ud800\ufffe\uffff\n\tend`, bad = E.vouchersXml([{ ...march, narration: nasty }], nasty);
  check("P13", "A & B <Ltd>: escaped; characters XML forbids are gone, a line break is a space", E.xmlText(nasty) === "A &amp; B &lt;Ltd&gt; &quot;x&quot; &apos;y&apos; end" && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ud800-\udfff\ufffe\uffff]/.test(bad) && readFile(bad).company === `A & B <Ltd> "x" 'y' end` && E.xmlText("Zoë ₹ हिन्दी 😀") === "Zoë ₹ हिन्दी 😀");
  check("P14", "a GUID and a number come from the record alone: no clock, no chance", E.guidOf("PAY/2026-12") === "officeos-pay-2026-12" && E.guidOf("PAY/2026-12") === E.guidOf("PAY/2026-12") && run([person("A")])[0].guid === v1.guid && E.fingerprint(run([person("A")])[0]) === E.fingerprint(v1) && E.fingerprint(v1) !== E.fingerprint(off));
  check("P15", "ledger masters: each name once with its parent; the defaults cover every group asked for", (() => { const rows = [...ledgers.values()], x = E.ledgersXml([...rows, { name: "BANK account", group: "Bank Accounts" }], "Demo"), names = [...x.matchAll(/<LEDGER NAME="([^"]*)" ACTION="Create">\s*<NAME>([^<]*)<\/NAME>\s*<PARENT>([^<]*)<\/PARENT>\s*<\/LEDGER>/g)]; const groups = new Set(names.map((m) => unxml(m[3])));
    return names.length === rows.length && names.every((m) => m[1] === m[2]) && x.includes("<REPORTNAME>All Masters</REPORTNAME>") && ["Indirect Expenses", "Duties & Taxes", "Current Liabilities", "Loans & Advances (Asset)", "Provisions", "Bank Accounts"].every((g) => groups.has(g)); })());
  const src = fs.readFileSync(path.resolve(ROOT, "assets/js/data/tally-export.js"), "utf8");
  check("P16", "the module is pure: no import, no page, no storage, no network, no clock, no random", !/^import |document\.|window\.|localStorage|fetch\(|XMLHttpRequest|Math\.random|Date\.now|new Date\(\)/m.test(src));
}

// ---------- the browser ----------
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" }), stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] }), errs = [];
const sleep = (t, ms = 350) => t.waitForTimeout(ms), RUN_PAGE = "payroll/payroll-run.html", SETTINGS = "system/settings.html", EXP = "finance/expenses.html";
async function make(who, { width = 1280, theme = "light", seed = FX.paid, motion = false } = {}) {
  const ctx = await browser.newContext({ ...(width === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width, height: 900 } }), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion }); await ctx.clock.setFixedTime(new Date(`${VIEW}T15:00:00+05:30`));
  const [label, id] = WHO[who];
  await ctx.addInitScript(([th, st, l, id]) => {
    if (localStorage.getItem("tl1:seeded")) return;
    localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("tl1:seeded", "1"); localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 }));
  }, [theme, seed, label, id]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`)); t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: ${m.text()} ${t.url()}`); });
  return { ctx, t, who };
}
const go = async (n, page, query = "") => { await n.t.goto(`${N}/pages/${page}${query}`); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450); };
const has = async (t, sel) => (await t.locator(sel).count()) > 0, words = (t, sel) => t.evaluate((s) => document.querySelector(s)?.innerText ?? "", sel), store = (t, k) => t.evaluate((x) => JSON.parse(localStorage.getItem(`officeos:${x}`) ?? "null"), k);
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 400); };
const grab = async (t, sel) => { const [d] = await Promise.all([t.waitForEvent("download", { timeout: 15000 }), t.locator(sel).click()]); await sleep(t, 300); return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), "utf8") }; };
const parse = (t, xml) => t.evaluate((x) => {
  const d = new DOMParser().parseFromString(x, "application/xml"), e = d.querySelector("parsererror"), kids = (n) => [...n.children].map((c) => c.tagName);
  if (e) return { error: e.textContent.slice(0, 300) };
  const r = d.documentElement, body = r.children[1], imp = body?.children[0], desc = imp?.children[0], data = imp?.children[1], first = data?.children[0]?.children[0];
  return { root: r.tagName, top: kids(r), request: r.querySelector("HEADER > TALLYREQUEST")?.textContent, body: kids(body), imp: kids(imp), desc: kids(desc), company: d.querySelector("STATICVARIABLES > SVCURRENTCOMPANY")?.textContent, report: d.querySelector("REPORTNAME")?.textContent,
    messages: kids(data).every((k) => k === "TALLYMESSAGE"), each: [...data.children].every((m) => m.children.length === 1), n: data.children.length, inside: [...new Set([...data.children].map((m) => m.children[0].tagName))], fields: kids(first), attrs: [...first.attributes].map((a) => a.name), entry: kids(d.querySelector("ALLLEDGERENTRIES\\.LIST") ?? first) };
}, xml);

if (on("X")) {
  const n = await make("fin"); await go(n, RUN_PAGE, "?month=2026-11");
  for (const [name, text] of Object.entries(ST.files)) {
    const p = await parse(n.t, text), masters = /ledgers/i.test(name);
    check("X1", `${name}: well-formed, ENVELOPE > HEADER (Import Data) + BODY > IMPORTDATA > REQUESTDESC + REQUESTDATA > TALLYMESSAGE > ${masters ? "LEDGER" : "VOUCHER"}`, !p.error && p.root === "ENVELOPE" && j(p.top) === j(["HEADER", "BODY"]) && p.request === "Import Data" && j(p.body) === j(["IMPORTDATA"]) && j(p.imp) === j(["REQUESTDESC", "REQUESTDATA"]) && j(p.desc) === j(["REPORTNAME", "STATICVARIABLES"]) && p.report === (masters ? "All Masters" : "Vouchers") && p.company && p.messages && p.each && j(p.inside) === j([masters ? "LEDGER" : "VOUCHER"]) && text.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), j(p));
    if (name === "consolidated") check("X2", "a voucher: the attributes, then DATE, GUID, NARRATION, VOUCHERTYPENAME, VOUCHERNUMBER and its ledger entries (LEDGERNAME, ISDEEMEDPOSITIVE, AMOUNT)", j(p.attrs) === j(["REMOTEID", "VCHTYPE", "ACTION", "OBJVIEW"]) && ["DATE", "GUID", "NARRATION", "VOUCHERTYPENAME", "VOUCHERNUMBER", "EFFECTIVEDATE", "ALLLEDGERENTRIES.LIST"].every((f) => p.fields.includes(f)) && j(p.entry) === j(["LEDGERNAME", "ISDEEMEDPOSITIVE", "AMOUNT"]), j(p));
    if (name === "escaped") check("X3", "the browser's parser reads the company name back as A & B <Ltd>", p.company === "A & B <Ltd>", p.company);
  }
  await n.ctx.close();
}

if (on("U")) {
  const n = await make("fin"), { t } = n;
  await go(n, RUN_PAGE, "?month=2026-12");
  check("U1", "an open run: Export to Tally is there but off, with the reason; Export range works", await t.locator("#tally-export").isDisabled() && /approved run/.test(await words(t, "#tally-export-why")) && await t.locator("#tally-range").isEnabled());
  await go(n, RUN_PAGE, "?month=2026-11"); await clip(t, "#tally-export");
  const sum = await words(t, "#tally-sum");
  check("U2", "an approved run's Preview: 5 vouchers, the total in Indian grouping, a green Balanced chip, the company", /\b5\b/.test(await words(t, "#tally-count")) && /^₹\d{2},\d{2},\d{3}\.00$/.test(await words(t, "#tally-total")) && (await words(t, "#tally-balanced")) === "Balanced" && (await t.locator("#tally-balanced.ds-pill--success").count()) === 1 && /Northwind Technologies/.test(await words(t, ".tl-company")), sum);
  const first = await t.evaluate(() => { const v = document.querySelector('[data-voucher="PAY/2026-11"]'); return { words: v.innerText, total: [...v.querySelectorAll(".tl-total td")].map((x) => x.innerText), rows: v.querySelectorAll("tbody tr[data-entry]").length }; });
  check("U3", "a voucher: number, date, narration, a debit and credit table, Dr = Cr in its total row", /30 Nov 2026/.test(first.words) && /Salary for November 2026, 9 people/.test(first.words) && first.rows === 10 && first.total[1] === first.total[2] && first.total[1] === "₹9,99,630.00", j(first));
  check("U3b", "the Preview says the statutory payments are built from totals", /keeps no record of statutory payments/.test(await words(t, "#tally-sheet")));
  await t.locator("#tally-sheet .ds-segmented__option").nth(1).click(); await sleep(t);
  const recon = await t.evaluate(() => ({ rows: [...document.querySelectorAll("#tally-recon tr[data-ledger]")].map((r) => r.dataset.ledger), total: [...document.querySelectorAll("#tally-recon-total td")].map((x) => x.innerText) })), csv = await grab(t, "#tally-csv");
  check("U4", "Reconciliation: a row a ledger, debit = credit, the same total; the CSV holds the same", recon.rows.includes("Salary Payable") && recon.total[1] === recon.total[2] && recon.total[1] === (await words(t, "#tally-total")) && csv.name === "tally-reconciliation-2026-11.csv" && csv.text.includes("Ledger,Parent group,Debit,Credit") && csv.text.trim().split(/\r?\n/).length === recon.rows.length + 2 && csv.text.trim().split(/\r?\n/).at(-1).replace(/"/g, "") === `Total,,${recon.total[1].replace(/[₹,]/g, "")},${recon.total[2].replace(/[₹,]/g, "")}`, `${csv.text.slice(-200)} ${j(recon.total)}`);
  const led = await grab(t, "#tally-ledgers"), file = await grab(t, "#tally-vouchers"), f = readFile(file.text);
  check("U5", "the two downloads: ledgers and vouchers, balanced, for this run", led.name === "tally-ledgers.xml" && /<REPORTNAME>All Masters</.test(led.text) && file.name === "tally-payroll-2026-11.xml" && f.vouchers.length === 5 && soundFile(f) && f.company === "Northwind Technologies Pvt. Ltd.", `${led.name} ${file.name} ${f.vouchers.length}`);
  check("U6", "after it: 'exported before', how to import it again without doubling, no changes file", /5 exported before/.test(await words(t, "#tally-sum")) && /same GUID exists/.test(await words(t, "#tally-again")) && !(await has(t, "#tally-changes")));
  const again = await grab(t, "#tally-vouchers");
  check("U7", "downloaded again: byte for byte the same; two lines in the history, no XML stored", again.text === file.text && (await store(t, "tally-exports")).list.length === 2 && !/ENVELOPE/.test(await t.evaluate(() => JSON.stringify(localStorage))));
  await t.keyboard.press("Escape"); await sleep(t);
  check("U8", "Esc closes the sheet without a question; focus is back on the button", !(await has(t, "#tally-sheet")) && await t.evaluate(() => document.activeElement?.id === "tally-export"));
  // the range
  await clip(t, "#tally-range");
  check("U9", "Export range opens on the financial year with everything in it", (await words(t, "#tally-count")) === "14" && await t.locator("#tally-period").inputValue() === "2026" && /10 of|Show 4 more of 14/.test(await words(t, "#tally-more")), await words(t, "#tally-sum"));
  await t.locator("#tally-period-kind").selectOption("month"); await sleep(t); await t.locator("#tally-period").selectOption("2026-10"); await sleep(t);
  check("U10", "October 2026: the one advance", (await words(t, "#tally-count")) === "1" && await has(t, '[data-voucher="ADV/AD-1"]') && (await words(t, "#tally-total")) === "₹30,000.00");
  await t.locator("#tally-period").selectOption("2026-09"); await sleep(t); const sept = await grab(t, "#tally-vouchers");
  check("U10b", "September's file is the claims dated in it", sept.name === "tally-range-2026-09-01-to-2026-09-30.xml" && readFile(sept.text).vouchers.map((v) => v.number).join() === "CLM/EXP-3107,CLM/EXP-3102,CLMPAY/EXP-3102", readFile(sept.text).vouchers.map((v) => v.number).join());
  await t.keyboard.press("Escape"); await sleep(t);
  // changed since
  await t.evaluate(() => { const b = JSON.parse(localStorage.getItem("officeos:payroll-payments")); b.runs["2026-11"].people["EMP-1105"].state = "held"; localStorage.setItem("officeos:payroll-payments", JSON.stringify(b)); });
  await go(n, RUN_PAGE, "?month=2026-11"); await clip(t, "#tally-export");
  const ch = await grab(t, "#tally-changes"), cv = readFile(ch.text).vouchers;
  check("U11", "a record that changed: 'Changed since export', and a changes file with the same number and GUID", ch.name === "tally-payroll-2026-11-changes.xml" && cv.length === 1 && cv[0].attrs.ACTION === "Alter" && cv[0].guid === f.vouchers.find((v) => v.number === cv[0].number)?.guid && !(await has(t, "#tally-changes")), j(cv.map((v) => v.attrs)));
  await t.keyboard.press("Escape"); await sleep(t);
  // the other pages
  for (const [page, q, id, name] of [["payroll/settlement.html", "?id=FS-1", "FNF/FS-1", "settlement"], ["payroll/payroll-inputs.html", "?tab=advances", "ADV/AD-2", "advances"], ["requests/claim-expense.html", "?tab=advances", "ADV/AD-2", "advances on Claim expense"], [EXP, "", "CLM/EXP-3108", "claims"]]) {
    await go(n, page, q); const there = await has(t, "#tally-export"); if (there) await clip(t, "#tally-export");
    check("U12", `${name}: Export to Tally opens its own Preview`, there && await has(t, `[data-voucher="${id}"]`) && (await words(t, "#tally-balanced")) === "Balanced", `${there} ${(await words(t, "#tally-sheet")).slice(0, 200)}`);
    await t.keyboard.press("Escape"); await sleep(t);
  }
  // unmapped, as Finance and as the Admin
  const hole = { version: 1, company: "Demo", style: "consolidated", costCentres: false, provisions: false, ledgers: { tdsPayable: { name: "", group: "Duties & Taxes" } } };
  await t.evaluate((c) => localStorage.setItem("officeos:tally-config", JSON.stringify(c)), hole); await go(n, RUN_PAGE, "?month=2026-11"); await clip(t, "#tally-export");
  check("U13", "an item with no ledger: named in a message, both downloads off; Finance is told who can add it", /TDS on salary payable/.test(await words(t, "#tally-unmapped")) && /An Admin can add/.test(await words(t, "#tally-unmapped")) && await t.locator("#tally-vouchers").isDisabled() && await t.locator("#tally-ledgers").isDisabled());
  await n.ctx.close();
  const a = await make("admin", { seed: { ...FX.paid, "officeos:tally-config": j(hole) } }); await go(a, RUN_PAGE, "?month=2026-11"); await clip(a.t, "#tally-export"); await a.t.locator("#tally-unmapped a").click(); await sleep(a.t, 700);
  check("U14", "the Admin gets a link that lands on the Tally settings card", /settings\.html\?section=tally/.test(a.t.url()) && await has(a.t, "#tally-settings") && await a.t.evaluate(() => { const r = document.querySelector("#tally-settings").getBoundingClientRect(); return r.top > -20 && r.top < 500; }));
  await a.ctx.close();
}

if (on("C")) {
  const n = await make("admin"), { t } = n; await go(n, SETTINGS);
  check("C1", "Settings, Integrations: the card, its link in the section list, the honest note, the import steps", /Integrations/.test(await words(t, ".settings__nav")) && (await words(t, "#tally-live-note")) === "Live sync arrives with the Tally connector in the backend phase." && await has(t, "#tally-steps") && /isn't needed for a file import/.test(await t.evaluate(() => document.querySelector("#tally-steps").textContent)) && !(await store(t, "tally-config")));
  await clip(t, "#tally-check"); check("C2", "Check on the defaults: every item has its own ledger", /Every item has its own ledger/.test(await words(t, "#tally-check-result")));
  await t.locator("#tally-l-salary").fill(""); await t.locator("#tally-l-allowances").fill("Overtime"); await clip(t, "#tally-check");
  check("C3", "Check lists the empty one and the shared one, before saving", /Salary and wages/.test(await words(t, '[data-check="unmapped"]')) && /Overtime: Allowances/.test(await words(t, '[data-check="duplicates"]')) && !(await store(t, "tally-config")), await words(t, "#tally-check-result"));
  await t.locator("#tally-l-salary").fill("Salaries A/c"); await t.locator("#tally-l-allowances").fill("Staff Allowances"); await t.locator("#tally-company").fill("A & B <Ltd>"); await t.locator("#tally-style").selectOption("employee"); await t.locator("#tally-cost").click(); await clip(t, "#tally-save");
  const c = await store(t, "tally-config");
  check("C4", "saved: the name, the style, the switch and the ledgers", c.company === "A & B <Ltd>" && c.style === "employee" && c.costCentres === true && c.provisions === false && c.ledgers.salary.name === "Salaries A/c" && c.ledgers.allowances.name === "Staff Allowances", j(c).slice(0, 300));
  await go(n, RUN_PAGE, "?month=2026-11"); await clip(t, "#tally-export"); const f = await grab(t, "#tally-vouchers"); await t.keyboard.press("Escape");
  check("C5", "the next export follows them: one voucher a person, the new names, cost centres", readFile(f.text).vouchers.filter((v) => /^PAY\//.test(v.number)).length === 9 && f.text.includes("<LEDGERNAME>Salaries A/c</LEDGERNAME>") && f.text.includes("<COSTCENTREALLOCATIONS.LIST>") && soundFile(readFile(f.text)));
  await go(n, SETTINGS); const h = await words(t, "#tally-history");
  check("C6", "the history on the card: when, what, who, how many, the total", /Payroll run/.test(h) && /2026-11/.test(h) && /Aarav Mehta/.test(h) && /₹/.test(h), h);
  await t.evaluate(() => { const b = JSON.parse(localStorage.getItem("officeos:tally-config")); delete b.ledgers.gratuity; localStorage.setItem("officeos:tally-config", JSON.stringify(b)); }); await go(n, SETTINGS); await clip(t, "#tally-check");
  check("C7", "an item added since the save is in the Check list as new", /Gratuity: Gratuity/.test(await words(t, '[data-check="new"]')), await words(t, "#tally-check-result"));
  await n.ctx.close();
}

if (on("W")) {
  for (const who of ["emp", "hr"]) {
    const n = await make(who), seen = [];
    for (const [p, q] of [[RUN_PAGE, "?month=2026-11"], [EXP, ""], ["payroll/settlement.html", "?id=FS-1"], ["payroll/payroll-inputs.html", "?tab=advances"], ["requests/claim-expense.html", "?tab=advances"], [SETTINGS, ""]]) { await go(n, p, q); if (await n.t.evaluate(() => Boolean(document.querySelector("[id^=tally-]")) || /\btally\b/i.test(document.querySelector("main")?.innerText ?? ""))) seen.push(p); }
    check("W3", `${who === "emp" ? "an employee" : "HR"} sees no Tally button, card or word on any of the six pages`, seen.length === 0, j(seen));
    await n.ctx.close();
  }
  const a = await make("admin"); await go(a, EXP); check("W4", "the Admin, without export:expenses, has no Tally button on Expenses", !(await has(a.t, "#tally-export"))); await a.ctx.close();
}

if (on("S")) {
  let done = 0, want = 0;
  const sizes = (process.env.WIDTHS ?? "1280,412").split(",").map(Number);   // WIDTHS=412: half of the screens, to run the two beside each other
  const shot = async (n, name) => { want += 1; const f = path.join(SHOTS, `${name}.png`); await n.t.screenshot({ path: f }); if (fs.statSync(f).size > 5000) done += 1; };
  for (const width of sizes) for (const theme of ["light", "dark"]) {
    const n = await make("fin", { width, theme }), { t } = n, k = `${width}-${theme}`;
    const fits = async (what) => check("S1", `${k} ${what}: nothing runs off the side`, await t.evaluate(() => { const d = document.querySelector("#tally-sheet .modal__body") ?? document.scrollingElement; return document.scrollingElement.scrollWidth <= window.innerWidth + 1 && d.scrollWidth <= d.clientWidth + 1; }));
    await go(n, RUN_PAGE, "?month=2026-11"); await fits("payroll run"); await shot(n, `run-${k}`);
    await clip(t, "#tally-export"); await fits("Preview"); await shot(n, `preview-${k}`);
    if (width === 412) check("S2", `${k}: the Preview is a bottom sheet, full width`, await t.evaluate(() => { const r = document.querySelector("#tally-sheet .modal__dialog").getBoundingClientRect(); return Math.abs(r.bottom - window.innerHeight) < 2 && r.left === 0 && Math.abs(r.width - window.innerWidth) < 2; }));
    await t.locator("#tally-sheet .ds-segmented__option").nth(1).click(); await sleep(t); await t.evaluate(() => document.querySelector("#tally-recon").scrollIntoView()); await fits("Reconciliation"); await shot(n, `recon-${k}`);
    await t.keyboard.press("Escape"); await sleep(t); await clip(t, "#tally-range"); await fits("range"); await shot(n, `range-${k}`);
    await n.ctx.close();
    const a = await make("admin", { width, theme }); await go(a, SETTINGS, "?section=tally");
    check("S1", `${k} Settings card: nothing runs off the side`, await a.t.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1)); await shot(a, `settings-${k}`);
    await a.t.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector(".tl-map").scrollIntoView({ block: "center", behavior: "instant" }); }); await sleep(a.t, 500); await shot(a, `mapping-${k}`); await a.ctx.close();
  }
  console.log(`   screens: ${done} of ${want}`); check("S3", `every screen drawn: ${done} of ${want}`, done === want && want === 12 * sizes.length);
  const m = await make("fin", { motion: false }); await m.t.emulateMedia({ reducedMotion: "reduce" }); await go(m, RUN_PAGE, "?month=2026-11"); await clip(m.t, "#tally-export");
  check("S4", "reduced motion: nothing in the sheet moves", await m.t.evaluate(() => [...document.querySelectorAll(".tl-voucher")].every((e) => getComputedStyle(e).animationName === "none" || Number.parseFloat(getComputedStyle(e).animationDuration) < 0.01))); await m.ctx.close();
}
if (on("Z")) check("Z1", "no page errors", errs.length === 0, j([...new Set(errs)].slice(0, 5)));
await browser.close(); stop();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);