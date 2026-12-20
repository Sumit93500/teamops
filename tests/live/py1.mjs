// usage: node py1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// PY1: the payroll inputs (docs/payroll-inputs.md): PF and ESI applicability, overtime in pay, advance recovery, one-time items and referral bonuses, increments from
// recommendations, the run's flags. Every figure is worked by hand in the test.
//   P  one new permission (170 in 65 modules); audit kinds and their area; the workflow table's kind
//   A  PF and ESI per person: the settings, the months, the figures, who reads what
//   B  overtime: the money rule on awkward figures, the switch, eligibility, the limit, the region's rate, paid once
//   C  advances: plans, instalments, skips, the limit, recorded only at approval and once
//   D  one-time items: who adds, who decides, what they do to the pay, once; referral bonuses
//   E  recommendations: who reads them, the range, the proposal and its link
//   F  runs: a prepared and an approved run never move; what approving checks; the flags
//   G  everywhere else: lines and their source, audit rows, reads write nothing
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
const PS = await import("./js/data/payroll-store.js");
const E = await import("./js/data/pay-engine.js");
const RUNS = await import("./js/data/pay-runs.js");
const SN = await import("./js/data/pay-snapshots.js");
const SF = await import("./js/data/statutory.js");
const AD = await import("./js/data/advances.js");
const RF = await import("./js/data/rec-referrals.js");
const RS = await import("./js/data/rec-settings.js");
const RC = await import("./js/data/pay-recommendations.js");
const IN = await import("./js/data/pay-inputs-store.js");
const PF = await import("./js/data/pf-applicability.js");
const OT = await import("./js/data/pay-overtime.js");
const AR = await import("./js/data/advance-recovery.js");
const PI = await import("./js/data/pay-items.js");
const IP = await import("./js/data/pay-inputs.js");
const PL = await import("./js/data/pay-lines.js");
const VA = await import("./js/data/pay-variance.js");
const IC = await import("./js/data/pay-increments.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${typeof detail === "string" ? detail : JSON.stringify(detail)}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const put = (k, v) => mem.set(`officeos:${k}`, j(v));
const snapshot = () => j([...mem.entries()].sort());
// a step the checks stand on: when it is refused that is a failed check, and the rest still runs
const must = (r, what) => { if (!r.ok) check("step", what, false, r.error); return r.record ?? r; };
const no = (r, words = "") => r.ok === false && r.error.includes(words);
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
const item = (f, by = PRIYA, decide = KABIR) => { const i = must(PI.addPayItem(by, { month: "2026-11", reason: "Agreed with them", ...f }), "item"); if (decide) must(PI.decidePayItem(decide, i.id, "approve"), "approve item"); return i.id; };

// ---------- P ----------
section("P  the permission, the audit kinds, the workflow table");
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("P1", "one new permission, payroll:settings: 173 in 67 modules (Admin 168, HR 102, Finance 76, Employee 43, IT 58)", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), counts);
check("P2", "HR and the Admin hold it, nobody else, and it can't be granted or denied", ["hr", "admin"].every((k) => RO.ROLES[k].permissions.includes("payroll:settings")) && ["fin", "emp", "it"].every((k) => !RO.ROLES[k].permissions.includes("payroll:settings")) && !RO.OVERRIDABLE.includes("payroll:settings"));
const NEW_KINDS = AU.AUDIT_KINDS.filter((k) => /^(payroll-|payitem-|advance-plan|advance-month|advance-recovered-in-pay)/.test(k) && !/^payroll-(file|paid|failed|held|released|arrears)/.test(k)); // PY2 (behaviour; its own kinds are checked in py2.mjs)
check("P3", "16 new audit kinds, each with a label and under Money", NEW_KINDS.length === 16 && NEW_KINDS.every((k) => AU.AUDIT_LABEL[k] && AL.areaOf(k) === "Money"), NEW_KINDS);
fresh();
const wf = WF.workflowTable(AARAV).find((r) => r.kind === "payitem");
check("P4", "one-time items are in the workflow table: Finance, 2 working days, locked, with words of their own", j(wf.route) === j(["Finance"]) && wf.rules.slaDays === 2 && wf.locked.includes("never the person who added it") && wf.name === "One-time pay items" && no(WF.saveWorkflow(AARAV, "payitem", { slaDays: 5 }), "fixed"));
check("P5", "nobody can hand them on", AP.FIXED_KINDS.includes("payitem") && !WF.defaultRules("payitem").delegation);

// ---------- A ----------
section("A  PF and ESI per person");
fresh();
check("A1", "nobody has a setting at first: automatic, and nothing is stored", S.getAllUsers().every((u) => PF.pfModeOn(u.id, "2026-11") === "automatic") && box("payroll-pf-settings") === null);
const auto = j(row(ARJUN)), autoIntern = row(ANANYA);
check("A2", "automatic keeps the rules: Arjun pays PF, an intern doesn't", row(ARJUN).deductions.pf > 0 && autoIntern.deductions.pf === 0 && autoIntern.statutory.pf.reason === "intern" && !("inputs" in autoIntern));
check("A3", "only HR or the Admin sets it, never their own", [KABIR, ROHAN, SNEHA].every((u) => no(PF.setPfMode(u, ARJUN, { mode: "none", reason: "not-eligible" }), "Only HR")) && no(PF.setPfMode(PRIYA, PRIYA, { mode: "none", reason: "not-eligible" }), "your own"));
check("A4", "turning it off needs a reason; Other needs words", PF.setPfMode(PRIYA, ARJUN, { mode: "none" }).field === "reason" && PF.setPfMode(PRIYA, ARJUN, { mode: "none", reason: "other" }).field === "words" && PF.setPfMode(PRIYA, ARJUN, { mode: "maybe" }).field === "mode" && no(PF.setPfMode(PRIYA, ARJUN, { mode: "automatic" }), "already"));
check("A5", "not before the first open month", PF.setPfMode(PRIYA, ARJUN, { mode: "none", reason: "not-eligible", from: "2026-10" }).field === "from" && IN.firstOpenMonth() === "2026-11");
const before = row(ARJUN);
must(PF.setPfMode(PRIYA, ARJUN, { mode: "none", reason: "other", words: "Secretword of the case", from: "2026-11" }), "none");
const off = row(ARJUN);
check("A6", "not applicable: no PF and no ESI, either share; the rest of the sum is the old one without PF", off.deductions.pf === 0 && off.deductions.esi === 0 && off.employer.pf === 0 && off.employer.esi === 0 && off.employer.edli === 0 && off.employer.pfAdmin === 0 && off.net === before.net + before.deductions.pf && off.deductions.tds === before.deductions.tds && off.gross === before.gross, [off.net, before.net]);
check("A7", "gratuity is not touched, and the cost to company has no employer PF", off.employer.gratuity === before.employer.gratuity && E.ctcFor(ARJUN, 2026, 11).monthly.employer.pf === 0);
check("A8", "the row carries the state, never the reason", off.inputs.pf === "none" && !j(off).includes("Secretword"));
// from a later month, then automatic again
must(PF.setPfMode(PRIYA, ARJUN, { mode: "automatic", from: "2027-01" }), "automatic");
check("A9", "each entry counts from its month: none in November and December, automatic from January; nothing is rewritten", j(["2026-11", "2026-12", "2027-01", "2027-03"].map((m) => PF.pfModeOn(ARJUN, m))) === j(["none", "none", "automatic", "automatic"]) && box("payroll-pf-settings").list.length === 2 && box("payroll-pf-settings").list[0].reason.words === "Secretword of the case");
check("A10", "HR and Finance read it with the reason and the history; nobody else reads anything", [PRIYA, KABIR].every((u) => PF.pfSetting(u, ARJUN).reason === "Secretword of the case" && PF.pfSetting(u, ARJUN).history.length === 2 && PF.pfSetting(u, ARJUN).next.from === "2027-01") && [ARJUN, SNEHA, ROHAN].every((u) => PF.pfSetting(u, ARJUN) === null && PF.pfSettingsList(u) === null) && !PF.pfSetting(KABIR, ARJUN).mayChange && PF.pfSetting(PRIYA, ARJUN).mayChange);
// an intern, covered voluntarily: the stipend is 78,500; PF 12% of the wages up to the ceiling
must(PF.setPfMode(PRIYA, ANANYA, { mode: "voluntary" }), "voluntary");
const vol = row(ANANYA), ceiling = vol.statutory.pf.ceiling;
check("A11", "an intern covered voluntarily: 12% of the stipend up to the ceiling, both shares; ESI still has its ceiling, gratuity stays nothing", vol.deductions.pf === Math.round(Math.min(vol.gross, ceiling) * 0.12) && vol.deductions.pf > 0 && vol.employer.pf === vol.deductions.pf && vol.deductions.esi === 0 && vol.statutory.esi.reason === "above-ceiling" && vol.employer.gratuity === 0 && vol.inputs.pf === "voluntary", [vol.deductions.pf, ceiling]);
check("A12", "voluntary cover on the ESI rule, in numbers: a stipend of 15,000 pays 0.75% and the company 3.25%", j(["employee", "employer"].map((k) => SF.esiFor({ gross: 15000, employmentType: "Intern", applicability: "voluntary" }, "2026-11-01")[k])) === j([113, 488]) && SF.esiFor({ gross: 15000, employmentType: "Intern" }, "2026-11-01").employee === 0);
check("A13", "everybody else is as they were, to the byte", (() => { const b = box("payroll-pf-settings"); mem.delete("officeos:payroll-pf-settings"); const was = j(row(ROHAN)), same = j(row(ARJUN)) === auto; put("payroll-pf-settings", b); return same && j(row(ROHAN)) === was; })());
check("A14", "the audit row has the state and the month only", (() => { const e = AU.eventsFor(ARJUN).filter((x) => x.kind === "payroll-pf-set"); return e.length === 2 && e[1].detail === "none from 2026-11" && !j(e).includes("Secretword") && !j(e).includes("other"); })());

// ---------- B ----------
section("B  overtime in pay");
const pay = (gross, scheduledMin, ...lines) => OT.overtimePay({ gross, scheduledMin, lines: lines.map(([minutes, rate]) => ({ minutes, rate })) });
// 88,000 / (22 days x 9 h = 198 h) = 444.44 an hour; 2.5 h at 2x = 2,222.22 -> 2,222
check("B1", "88,000 over 198 hours, 2 h 30 at 2x: 2,222.22 is 2,222", pay(88000, 11880, [150, 2]) === 2222);
// 78,500 / (21 x 540 = 11,340 min) = 6.92239... a minute; 37 min at 1.5 = 55.5 x 6.92239 = 384.19 -> 384
check("B2", "78,500 over 189 hours, 37 minutes at 1.5x: 384.19 is 384", pay(78500, 11340, [37, 1.5]) === 384);
// half a rupee goes up, once: 100 / 400 min = 0.25; 2 min at 1x = 0.5 -> 1; two such lines = 1.0 -> 1, not 1 + 1
check("B3", "half a rupee rounds up, and only once for the whole line: 0.50 is 1, and 0.50 + 0.50 is 1, not 2", pay(100, 400, [2, 1]) === 1 && pay(100, 400, [2, 1], [2, 1]) === 1 && pay(100, 400, [1, 1]) === 0);
// 0.1 + 0.2 style drift: 33,333 / 10,007 min x 7,001 min x 1.1 = 25,652.17...; BigInt check worked with integers here
const exact = (g, s, m, r100) => { const n = BigInt(g) * BigInt(m) * BigInt(r100) * 2n + BigInt(s) * 100n, d = BigInt(s) * 200n; return Number(n / d); };
check("B4", "awkward figures come out exactly, over 400 of them", (() => { for (let i = 1; i <= 400; i++) { const g = 33333 + i * 7, s = 10007 + i, m = 7001 - i, r = [1.1, 1.25, 1.35, 2][i % 4]; if (pay(g, s, [m, r]) !== exact(g, s, m, Math.round(r * 100))) return false; } return true; })() && pay(33333, 10007, [7001, 1.1]) === 25652);
check("B5", "a case where binary fractions fall on the wrong side: 1,005 over 1,000 minutes, 100 minutes at 1.15x is 115.575, and 9,999,999 over 7 minutes holds", pay(1005, 1000, [100, 1.15]) === 116 && pay(9999999, 7, [5, 1]) === 7142856 && pay(0, 100, [5, 1]) === 0 && pay(100, 0, [5, 1]) === 0);

// December 2026: 23 weekdays less the closed holidays; Arjun works late on stored days
fresh("2027-01-20");
const worked = (userId, ...days) => { const b = box("attendance"); for (const [date, checkIn, checkOut] of days) { b.records = b.records.filter((r) => !(r.userId === userId && r.date === date)); b.records.push({ id: `AT-9${b.records.length}`, userId, date, checkIn, checkOut, history: [] }); } put("attendance", b); };
const agreed = (userId, ...days) => { const b = box("overtime") ?? { version: 1, decisions: [], seq: 1 }; for (const [date, minutes, status = "approved"] of days) b.decisions.push({ id: `OT-${b.seq}`, seq: b.seq++, userId, date, month: date.slice(0, 7), minutes, status, by: SNEHA, at: "2026-12-20T05:00:00.000Z", note: "", compOff: false }); put("overtime", b); };
PS.payrollRun(2026, 12);
worked(ARJUN, ["2026-12-08", "09:30", "21:30"], ["2026-12-09", "09:30", "20:30"], ["2026-12-10", "09:30", "21:30"], ["2026-12-13", "10:00", "13:00"]);   // 180, 120, 180 and a Sunday of 180
agreed(ARJUN, ["2026-12-08", 120], ["2026-12-09", 500], ["2026-12-10", 180, "rejected"], ["2026-12-13", 180]);   // 120 of 180; all 120; none; all 180
const DEC = [2026, 12], noOt = j(row(ARJUN, ...DEC));
check("B6", "off until Finance turns it on: approved overtime is not in the pay", !OT.overtimeSettings().enabled && !noOt.includes("overtime\"") && !("earnings" in row(ARJUN, ...DEC)));
check("B7", "Finance's switch, not HR's; it counts from a month that isn't prepared", no(OT.setOvertimeSwitch(PRIYA, true), "Only Finance") && no(OT.setOvertimeSwitch(ARJUN, true), "Only Finance") && OT.setOvertimeSwitch(KABIR, true).record.from === "2026-11" && OT.setOvertimeSwitch(KABIR, true).changed === false);
const ot = row(ARJUN, ...DEC), o = ot.inputs.overtime;
check("B8", "only the approved minutes, never more than were worked over: 120 + 120 on weekdays, 180 on the Sunday, none of the rejected day", j(o.lines) === j([{ kind: "weekday", minutes: 240, rate: 2 }, { kind: "weeklyOff", minutes: 180, rate: 2 }]) && o.minutes === 420, o);
check("B9", "the hours come from the month's working days (the loss-of-pay figure) at the shift's 9 hours", o.scheduledMin === ot.workingDays * 540 && ot.workingDays > 18, [o.scheduledMin, ot.workingDays]);
const want = exact(88000, ot.workingDays * 540, 420, 200);
check("B10", "88,000 / the scheduled minutes x 420 x 2", o.amount === want && ot.earnings[0].amount === want && ot.earnings[0].source === "overtime" && ot.earnings[0].how.includes("4 h weekday at 2x, 3 h weekly off at 2x") && ot.earnings[0].how.includes("88,000"), [o.amount, want, ot.earnings[0].how]);
const plain = JSON.parse(noOt);
check("B11", "it is in the gross and in the tax, not in the PF wages or the gratuity", ot.gross === plain.gross + want && ot.deductions.pf === plain.deductions.pf && ot.wages.wages === plain.wages.wages && ot.employer.gratuity === plain.employer.gratuity && ot.tax.projected === plain.tax.projected + want && ot.deductions.tds >= plain.deductions.tds && ot.net === ot.gross - ot.deductionsTotal);
// ESI: 20,900 of pay with 500 of overtime: covered (the test is without it), contribution on 21,400
check("B12", "ESI: overtime counts for the contribution, not for the coverage test", SF.esiFor({ gross: 20900, extra: 500 }, "2026-11-01").applies && SF.esiFor({ gross: 20900, extra: 500 }, "2026-11-01").employee === 161 && !SF.esiFor({ gross: 21400 }, "2026-11-01").applies);
check("B13", "somebody without approved overtime gets no line", !row(ROHAN, ...DEC).earnings && !row(ROHAN, ...DEC).inputs);
must(OT.setOvertimeCap(PRIYA, 5), "cap");
const capped = row(ARJUN, ...DEC).inputs.overtime;
check("B14", "HR's limit counts in date order: 5 hours take the two weekdays and one hour of the Sunday", capped.minutes === 300 && j(capped.lines.map((l) => l.minutes)) === j([240, 60]) && capped.capHours === 5 && capped.approvedMin === 420 && row(ARJUN, ...DEC).earnings[0].how.includes("The limit is 5 hours a month") && no(OT.setOvertimeCap(KABIR, 5), "Only HR") && OT.setOvertimeCap(PRIYA, 0).field === "capHours" && OT.setOvertimeCap(PRIYA, "2.5").field === "capHours");
must(OT.setOvertimeCap(PRIYA, ""), "no cap");
check("B15", "not eligible: a reason, from a month, by HR or Finance, never one's own", OT.setOvertimeEligible(PRIYA, ARJUN, { eligible: false }).field === "reason" && no(OT.setOvertimeEligible(SNEHA, ARJUN, { eligible: false, reason: "Not for this grade" }), "Only HR or Finance") && no(OT.setOvertimeEligible(KABIR, KABIR, { eligible: false, reason: "Not for this grade" }), "your own") && OT.setOvertimeEligible(KABIR, ARJUN, { eligible: false, reason: "Not for this grade", from: "2026-12" }).ok);
check("B16", "then no overtime is paid from that month on, and the history stays", j(row(ARJUN, ...DEC)) === noOt && !OT.overtimeEligible(ARJUN, "2026-12") && OT.overtimeEligible(ARJUN, "2026-11") && OT.eligibilityList(PRIYA).find((r) => r.userId === ARJUN).history.length === 1 && OT.eligibilityList(ARJUN) === null);
must(OT.setOvertimeEligible(KABIR, ARJUN, { eligible: true, from: "2026-12" }), "eligible");
// the region's rate: India's pack pays 2x, the UK's 1x
check("B17", "the rate is the region's, by the kind of day", (() => {
  put("region-settings", { version: 1, offices: { "OFF-1": "uk" }, packs: {} });
  const uk = row(ARJUN, ...DEC).inputs?.overtime;
  mem.delete("officeos:region-settings");
  return Boolean(uk) && uk.lines.every((l) => l.rate === 1) && uk.amount === exact(88000, ot.workingDays * 540, uk.minutes, 100);
})());

// ---------- C ----------
section("C  paying an advance back");
fresh();
advances(advance("AD-1", ROHAN, 10000), advance("AD-2", ARJUN, 90000), advance("AD-3", KABIR, 5000), advance("AD-4", ROHAN, 4000, { status: "approved", payout: null }));
const noPlan = j(row(ROHAN));
check("C1", "nothing is taken without a plan", !noPlan.includes("otherDeductions") && balance("AD-1") === 10000 && AR.recoveryTable(KABIR).length === 3);
check("C2", "only Finance sets one, never for their own advance, only on a paid-out one", no(AR.setRecoveryPlan(PRIYA, "AD-1", {}), "Only Finance") && no(AR.setRecoveryPlan(ROHAN, "AD-1", {}), "Only Finance") && no(AR.setRecoveryPlan(KABIR, "AD-3", {}), "your own") && no(AR.setRecoveryPlan(KABIR, "AD-4", {}), "paid-out"));
check("C3", "the checks: months, amount, the first month", AR.setRecoveryPlan(KABIR, "AD-1", { months: 0 }).field === "months" && AR.setRecoveryPlan(KABIR, "AD-1", { mode: "amount", amount: 10001 }).field === "amount" && AR.setRecoveryPlan(KABIR, "AD-1", { mode: "amount", amount: 10.5 }).field === "amount" && AR.setRecoveryPlan(KABIR, "AD-1", { from: "2026-10" }).field === "from");
must(AR.setRecoveryPlan(KABIR, "AD-1"), "plan");
const v1 = AR.recoveryView(KABIR, "AD-1");
check("C4", "three months unless they choose: 10,000 is 3,334 a month, rounded up so it ends in time", v1.plan.months === 3 && v1.plan.amount === 3334 && v1.next.month === "2026-11" && v1.next.amount === 3334 && v1.balance === 10000);
const r1 = row(ROHAN), base1 = JSON.parse(noPlan);
check("C5", "the line: the amount, its source and how; net is down by it, the tax is not moved", j(r1.otherDeductions.map((l) => [l.key, l.name, l.amount, l.source])) === j([["AD-1", "Advance AD-1", 3334, "advance:AD-1"]]) && r1.otherDeductions[0].how === "Instalment 1, paid back over 3 months. ₹6,666 is still out, next in December 2026" && r1.net === base1.net - 3334 && r1.deductions.tds === base1.deductions.tds && r1.deductionsTotal === base1.deductionsTotal + 3334);
prepare(2026, 11);
check("C6", "preparing records nothing: the balance is as it was", balance("AD-1") === 10000 && box("advance-recoveries").list[0].instalments.length === 0 && AR.recoveryView(KABIR, "AD-1").held === 3334);
prepare(2026, 11);
check("C7", "prepared again: still nothing recorded, still one instalment", balance("AD-1") === 10000 && SN.snapshotMonth("2026-11").rows[ROHAN].otherDeductions[0].amount === 3334);
approve(2026, 11);
check("C8", "approving records it, once", balance("AD-1") === 6666 && AD.settlementOf(AD.getAdvance("AD-1")).inPay === 3334 && j(box("advance-recoveries").list[0].instalments) === j([{ month: "2026-11", amount: 3334, runMonth: "2026-11", state: "recovered" }]));
IP.commitInputs(AARAV, "2026-11", SN.snapshotMonth("2026-11").rows);
check("C9", "recording the same run again changes nothing", balance("AD-1") === 6666 && box("advance-recoveries").list[0].instalments.length === 1);
check("C10", "a month can be skipped, with a reason, from the first open one", AR.skipMonth(KABIR, "AD-1", { month: "2026-12" }).field === "reason" && AR.skipMonth(KABIR, "AD-1", { month: "2026-11", reason: "Asked for a break" }).field === "month" && no(AR.skipMonth(PRIYA, "AD-1", { month: "2026-12", reason: "Asked for a break" }), "Only Finance") && AR.skipMonth(KABIR, "AD-1", { month: "2026-12", reason: "Skipword for the month" }).ok);
check("C11", "nothing is taken in the skipped month; the next one takes the instalment", !row(ROHAN, 2026, 12).otherDeductions && AR.recoveryView(KABIR, "AD-1").next.month === "2027-01" && row(ROHAN, 2027, 1).otherDeductions[0].amount === 3334);
check("C12", "the person reads their own without the reason; nobody else does", AR.recoveryView(ROHAN, "AD-1").skipped[0].month === "2026-12" && !j(AR.recoveryView(ROHAN, "AD-1")).includes("Skipword") && AR.recoveryView(ARJUN, "AD-1") === null && AR.recoveryView(PRIYA, "AD-1") === null && AR.recoveryTable(ROHAN) === null);
// given back in cash meanwhile: 6,666 - 4,000 = 2,666 is less than the instalment
must(AD.recordRecovery("AD-1", KABIR, { amount: 4000, date: "2026-12-16", mode: "cash", reference: "" }), "cash");
check("C13", "never more than what is still out", balance("AD-1") === 2666 && row(ROHAN, 2027, 1).otherDeductions[0].amount === 2666);
// the limit: 90,000 back in one month from 88,000 gross
must(AR.setRecoveryPlan(KABIR, "AD-2", { months: 1 }), "plan 2");
const lim = row(ARJUN, 2026, 12), bare = lim.gross - (lim.deductions.pf + lim.deductions.esi + lim.deductions.pt + lim.deductions.lwf + lim.deductions.tds);
check("C14", "the limit: at most half of what is left after tax; the line says what was due and what could not be taken", lim.otherDeductions[0].amount === Math.floor(bare / 2) && lim.net === bare - Math.floor(bare / 2) && lim.otherDeductions[0].short === 90000 - Math.floor(bare / 2) && lim.otherDeductions[0].how.includes("90,000 was due, cut by the limit of 50%"));
check("C15", "Finance changes the limit", no(AR.setRecoveryLimit(PRIYA, 20), "Only Finance") && AR.setRecoveryLimit(KABIR, 0).field === "limitPct" && AR.setRecoveryLimit(KABIR, 101).field === "limitPct" && AR.setRecoveryLimit(KABIR, 20).ok && row(ARJUN, 2026, 12).otherDeductions[0].amount === Math.floor((bare * 20) / 100));
must(AR.setRecoveryLimit(KABIR, 100), "limit");
const fineOf = (amount) => ({ id: "PI-1", side: "deduction", name: "Fine", source: "item:PI-1", amount });
check("C16", "even at 100% the pay never goes below zero; one-time deductions come first, and a limit is rounded down", row(ARJUN, 2026, 12).net === 0 && row(ARJUN, 2026, 12).otherDeductions[0].amount === Math.min(bare, 90000) && PL.otherDeductionLines({ limitPct: 100, items: [fineOf(700)], advances: [{ advanceId: "AD-9", amount: 500, plan: { mode: "months", months: 1 }, done: 0 }] }, 1000).map((l) => l.amount).join() === "700,300" && PL.otherDeductionLines({ limitPct: 50, items: [fineOf(700)] }, 999)[0].amount === 499);
must(AR.setRecoveryLimit(KABIR, 50), "limit");
check("C17", "a plan can be stopped: nothing more is taken, what was taken stays", AR.stopRecovery(KABIR, "AD-1").ok && !row(ROHAN, 2027, 1).otherDeductions && AR.recoveryView(KABIR, "AD-1").recovered === 3334 && no(AR.stopRecovery(KABIR, "AD-1"), "No plan"));
check("C18", "a fixed amount a month", AR.setRecoveryPlan(KABIR, "AD-1", { mode: "amount", amount: 1000, from: "2027-02" }).ok && !row(ROHAN, 2027, 1).otherDeductions && row(ROHAN, 2027, 2).otherDeductions[0].amount === 1000 && row(ROHAN, 2027, 2).otherDeductions[0].how === "Instalment 2, ₹1,000 a month. ₹1,666 is still out, next in March 2027");

// ---------- D ----------
section("D  one-time items and referral bonuses");
fresh();
const F = { userId: ROHAN, month: "2026-11", kind: "bonus", amount: 5001, reason: "Diwali project" };
check("D1", "HR or Finance adds one, never for themselves", [ROHAN, SNEHA].every((u) => no(PI.addPayItem(u, F), "Only Finance or HR")) && no(PI.addPayItem(PRIYA, { ...F, userId: PRIYA }), "Someone else") && PI.payItems(ROHAN) === null);
check("D2", "the checks: person, kind, month, amount, the reason of a deduction", PI.addPayItem(PRIYA, { ...F, userId: "EMP-1061" }).field === "userId" && PI.addPayItem(PRIYA, { ...F, kind: "referral" }).field === "kind" && PI.addPayItem(PRIYA, { ...F, month: "2026-10" }).field === "month" && PI.addPayItem(PRIYA, { ...F, amount: 10.5 }).field === "amount" && PI.addPayItem(PRIYA, { ...F, amount: -5 }).field === "amount" && PI.addPayItem(PRIYA, { ...F, kind: "fine", reason: "" }).field === "reason" && PI.addPayItem(PRIYA, { ...F, kind: "other" }).field === "side");
const plainR = JSON.parse(j(row(ROHAN))), d1 = must(PI.addPayItem(PRIYA, F), "add");
check("D3", "waiting: it is not in the pay", d1.id === "PI-1" && d1.status === "waiting" && j(row(ROHAN)) === j(plainR));
check("D4", "Finance decides: not HR, not a colleague, and it waits in Finance's and the Admin's list", no(PI.decidePayItem(PRIYA, "PI-1", "approve"), "Only Finance") && no(PI.decidePayItem(ROHAN, "PI-1", "approve"), "Only Finance") && PI.payItemsWaitingFor(KABIR).length === 1 && PI.payItemsWaitingFor(AARAV).length === 1 && [PRIYA, ROHAN, SNEHA].every((u) => PI.payItemsWaitingFor(u).length === 0));
const d2 = must(PI.addPayItem(KABIR, { ...F, kind: "fine", amount: 300, reason: "Lost the access card" }), "fine");
check("D5", "never the person who added it", no(PI.decidePayItem(KABIR, d2.id, "approve"), "You added it") && !PI.payItemsWaitingFor(KABIR).some((i) => i.id === d2.id) && PI.payItemsWaitingFor(AARAV).some((i) => i.id === d2.id));
const d3 = must(PI.addPayItem(PRIYA, { ...F, userId: KABIR }), "for Finance");
check("D6", "never the person it is for", no(PI.decidePayItem(KABIR, d3.id, "approve"), "It is for you") && !PI.payItems(KABIR).some((i) => i.id === d3.id) && PI.payItemFor(KABIR, d3.id) === null && PI.decidePayItem(AARAV, d3.id, "reject", "Not agreed").ok);
must(PI.decidePayItem(KABIR, "PI-1", "approve"), "ok"); must(PI.decidePayItem(AARAV, d2.id, "approve"), "ok");
item({ userId: ROHAN, kind: "reimbursement", amount: 1250, reason: "Taxi to the client" });
const d = row(ROHAN);
check("D7", "a bonus is taxed, a reimbursement isn't, a fine comes off after the tax", j(d.earnings.map((l) => [l.name, l.amount, l.source])) === j([["Bonus", 5001, "item:PI-1"], ["Reimbursement", 1250, "item:PI-4"]]) && j(d.otherDeductions.map((l) => [l.name, l.amount, l.source])) === j([["Fine", 300, "item:PI-2"]]) && d.gross === plainR.gross + 6251 && d.taxableGross === plainR.gross + 5001 && d.tax.projected === plainR.tax.projected + 5001 && d.net === d.gross - d.deductionsTotal);
const tdsWas = row(AARAV).deductions.tds; item({ userId: AARAV, kind: "reimbursement", amount: 50000, reason: "Laptop bought for work" }); const tdsSame = row(AARAV).deductions.tds; item({ userId: AARAV, kind: "bonus", amount: 50000 });
check("D7b", "someone who pays tax: the bonus raises the month's TDS, the reimbursement doesn't", tdsWas > 0 && tdsSame === tdsWas && row(AARAV).deductions.tds > tdsWas);
check("D8", "not in PF, ESI, professional tax or the labour welfare fund", ["pf", "esi", "pt", "lwf"].every((k) => d.deductions[k] === plainR.deductions[k]) && d.employer.total === plainR.employer.total);
check("D9", "each line says how it was worked out", d.earnings[0].how === "One-time: Diwali project" && d.earnings[1].how === "One-time, not taxed: Taxi to the client" && d.otherDeductions[0].how === "One-time: Lost the access card");
check("D10", "HR reads the state of each", ["PI-1", "PI-2"].every((id) => PI.payItemFor(PRIYA, id).status === "approved"));
prepare(2026, 11);
check("D11", "a month that is prepared takes no new item", PI.addPayItem(PRIYA, F).field === "month" && IN.firstOpenMonth() === "2026-12");
approve(2026, 11);
const b1 = box("payitems").list;
check("D12", "in an approved run: marked with the run, once, and never in another", b1[0].status === "paid" && b1[0].runMonth === "2026-11" && b1[1].status === "paid" && !row(ROHAN, 2026, 12).earnings && !row(ROHAN, 2026, 12).otherDeductions && no(PI.cancelPayItem(KABIR, "PI-1"), "any more"));
check("D13", "the year goes on from the taxed part only", row(ROHAN, 2026, 12).tax.projected === plainR.tax.projected + 5001, [row(ROHAN, 2026, 12).tax.projected, plainR.tax.projected]);
const late = must(PI.addPayItem(PRIYA, { ...F, month: "2026-12" }), "late");
clock("2027-01-20"); prepare(2026, 12);
check("D14", "an item left waiting when its month was prepared: it reads missed and late, can't be approved, can be cancelled", PI.payItemFor(KABIR, late.id).missed && PI.payItemFor(KABIR, late.id).late && no(PI.decidePayItem(KABIR, late.id, "approve"), "reject it and add it again") && PI.cancelPayItem(PRIYA, late.id).ok);
const c1 = must(PI.addPayItem(PRIYA, { ...F, month: "2027-01" }), "c");
check("D15", "whoever added it, or Finance, cancels it; a stranger doesn't; a rejection says why", no(PI.cancelPayItem(ROHAN, c1.id), "can't cancel") && PI.decidePayItem(KABIR, c1.id, "reject").field === "note" && PI.cancelPayItem(KABIR, c1.id).ok);

// a referral: Vikram was hired through Rohan; 90 days after his joining date (8 Jan 2024) is long past
const refer = (person = VIKRAM, by = ROHAN) => {
  put("rec-requisitions", { version: 1, next: 2, list: [{ id: "RQ-1", level: "Mid", designation: "Store Keeper", status: "approved", headcount: 1, hiringManagerId: SNEHA }] });
  put("rec-candidates", { version: 1, next: 2, list: [{ id: "CN-1", name: "Candidateword", applications: [{ requisitionId: "RQ-1", stage: "hired" }] }] });
  put("rec-joiner-drafts", { version: 1, next: 2, list: [{ id: "JD-1", candidateId: "CN-1", requisitionId: "RQ-1", state: "created", userId: person }] });
  put("rec-referrals", { version: 1, next: 2, list: [{ id: "RF-1", candidateId: "CN-1", requisitionId: "RQ-1", referredBy: by, givenName: "Candidateword", relationship: "Friends", at: "2026-10-01T05:00:00.000Z" }] });
  must(RS.saveRecSettings(PRIYA, { referralBonus: { Mid: 25000 } }), "bonus");
};
const bonusNow = () => RF.bonusOf(box("rec-referrals").list[0]).state;
fresh(); refer();
const due = PI.referralsDue(KABIR);
check("D16", "a due bonus is listed for Finance: the payee, the number, the amount and the date, not the candidate's name", due.length === 1 && due[0].userId === ROHAN && due[0].amount === 25000 && due[0].candidateId === "CN-1" && !j(due).includes("Candidateword") && [PRIYA, ROHAN, SNEHA].every((u) => PI.referralsDue(u) === null));
const rb = must(PI.addReferralBonus(KABIR, "RF-1"), "referral");
check("D17", "one click adds it: the bonus's own amount, its source, waiting for a second person", rb.amount === 25000 && rb.source === "referral:RF-1" && rb.status === "waiting" && rb.month === "2026-11" && no(PI.decidePayItem(KABIR, rb.id, "approve"), "You added it") && PI.referralsDue(KABIR).length === 0);
check("D18", "it can't be added twice", no(PI.addReferralBonus(KABIR, "RF-1"), "added already") && no(PI.addReferralBonus(AARAV, "RF-1"), "added already"));
must(PI.decidePayItem(AARAV, rb.id, "approve"), "approve");
check("D19", "in the run as an earning that is taxed, with its source", j((row(ROHAN).earnings ?? []).map((l) => [l.name, l.amount, l.source, l.how])) === j([["Referral bonus", 25000, "referral:RF-1", "One-time, for referral RF-1"]]));
prepare(2026, 11);
check("D20", "still due while the run is only prepared", bonusNow() === "due");
approve(2026, 11);
check("D21", "paid once the run is approved; it is in no list and no other run", bonusNow() === "paid" && PI.referralsDue(KABIR).length === 0 && no(PI.addReferralBonus(KABIR, "RF-1"), "added already") && !row(ROHAN, 2026, 12).earnings);
const gone = { status: "inactive", dateOfLeaving: "1 Feb 2024" };
fresh(); refer(); patchUser(VIKRAM, gone);
check("D22", "a lost bonus is never listed or added", bonusNow() === "lost" && PI.referralsDue(KABIR).length === 0 && no(PI.addReferralBonus(KABIR, "RF-1"), "isn't due"), bonusNow());
fresh(); refer(); const lost = must(PI.addReferralBonus(KABIR, "RF-1"), "add"); must(PI.decidePayItem(AARAV, lost.id, "approve"), "ok"); const wasIn = row(ROHAN).earnings?.length; patchUser(VIKRAM, gone);
check("D23", "one that stopped being due after it was approved stays out of the run", wasIn === 1 && !row(ROHAN).earnings);
fresh(); refer(VIKRAM, KABIR);
check("D24", "Finance can't add their own; another person can", !PI.referralsDue(KABIR)[0].canAdd && no(PI.addReferralBonus(KABIR, "RF-1"), "your own") && PI.addReferralBonus(AARAV, "RF-1").ok && no(PI.decidePayItem(KABIR, "PI-1", "approve"), "It is for you"));
fresh(); refer(); const again = must(PI.addReferralBonus(KABIR, "RF-1"), "add"); must(PI.decidePayItem(AARAV, again.id, "reject", "Wait a month"), "reject");
check("D25", "after a rejection it is due again and can be added again", PI.referralsDue(KABIR).length === 1 && PI.addReferralBonus(KABIR, "RF-1").ok);

// ---------- E ----------
section("E  increments from recommendations");
fresh();
const rec = (id, userId, fields) => ({ id, cycleId: "PC-1", userId, by: SNEHA, kind: "increment", percentFrom: 8, percentTo: 12, amount: null, note: "Noteword praise", status: "approved", final: null, reason: "Reasonword", decidedBy: PRIYA, decidedAt: "2026-12-10T05:00:00.000Z", savedAt: "2026-12-09T05:00:00.000Z", history: [], ...fields });
put("perf-recommendations", { version: 1, next: 9, list: [rec("RC-1", ROHAN), rec("RC-2", ARJUN, { status: "sent" }), rec("RC-3", VIKRAM, { status: "rejected" }), rec("RC-4", SNEHA, { status: "changed", final: { kind: "promotion", percentFrom: 10, percentTo: 10, amount: null } }), rec("RC-5", KABIR), rec("RC-6", MEERA, { kind: "bonus", percentFrom: null, percentTo: null, amount: 20000 }), rec("RC-7", ANANYA, { kind: "promotion", percentFrom: null, percentTo: null })] });
const inc = IC.incrementsFor(KABIR);
check("E1", "Finance reads only what HR approved: increments and promotions, the changed numbers, not a waiting, a rejected or a bonus one, and never their own", j(inc.map((r) => r.id)) === j(["RC-7", "RC-4", "RC-1"]) && inc[1].kind === "promotion" && inc[1].percentFrom === 10, inc.map((r) => r.id));
check("E2", "no note, no reason, and not who wrote it", !/Noteword|Reasonword/.test(j(inc)) && inc.every((r) => !["note", "reason", "by", "decidedBy"].some((k) => k in r)));
check("E3", "nobody else reads them: not the employee, their manager, HR or a colleague", [ROHAN, SNEHA, PRIYA, ARJUN, MEERA].every((u) => IC.incrementsFor(u) === null && RC.approvedIncrements(u) === null));
// 92,000 x 1.08 = 99,360; x 1.12 = 103,040. 33,333 x 1.0825 = 36,082.97 (up); x 1.125 = 37,499.6 (down)
const one = inc.find((r) => r.id === "RC-1");
check("E4", "the range in rupees: 92,000 up by 8 to 12% is 99,360 to 103,040", one.gross === 92000 && one.low === 99360 && one.high === 103040 && j(IC.rangeOf(33333, 8.25, 12.5)) === j({ low: 36083, high: 37499 }));
check("E5", "a promotion without a percent has nothing to apply", !inc[0].canPropose && no(IC.proposeFromRecommendation(KABIR, "RC-7", { gross: 80000, effectiveFrom: "2027-01-01" }), "no percent"));
check("E6", "outside the range, a closed month, an unknown or a waiting one: refused", IC.proposeFromRecommendation(KABIR, "RC-1", { gross: 99359, effectiveFrom: "2027-01-01" }).field === "gross" && IC.proposeFromRecommendation(KABIR, "RC-1", { gross: 103041, effectiveFrom: "2027-01-01" }).field === "gross" && IC.proposeFromRecommendation(KABIR, "RC-1", { gross: 100000, effectiveFrom: "2026-10-01" }).field === "effectiveFrom" && no(IC.proposeFromRecommendation(KABIR, "RC-2", { gross: 100000, effectiveFrom: "2027-01-01" }), "wasn't found") && no(IC.proposeFromRecommendation(ROHAN, "RC-1", { gross: 100000, effectiveFrom: "2027-01-01" }), "wasn't found"));
check("E7", "an Admin doesn't make one here: their own change would apply at once", !IC.incrementsFor(AARAV).some((r) => r.canPropose) && no(IC.proposeFromRecommendation(AARAV, "RC-1", { gross: 100000, effectiveFrom: "2027-01-01" }), "Finance makes the proposal") && PS.salaryProposals(ROHAN).length === 0);
const recsWere = mem.get("officeos:perf-recommendations"), sp = must(IC.proposeFromRecommendation(KABIR, "RC-1", { gross: 100000, effectiveFrom: "2027-01-01" }), "propose");
check("E8", "a proposal that waits for an Admin: no salary changes, the recommendation isn't rewritten, the link is kept", sp.status === "pending" && PS.salaryFor(ROHAN, 2027, 1).gross === 92000 && mem.get("officeos:perf-recommendations") === recsWere && j(box("payroll-rec-links").links) === j({ "RC-1": sp.id }) && IC.incrementsFor(KABIR).find((r) => r.id === "RC-1").proposal.status === "pending");
check("E9", "one proposal per recommendation", !IC.incrementsFor(KABIR).find((r) => r.id === "RC-1").canPropose && no(IC.proposeFromRecommendation(KABIR, "RC-1", { gross: 100000, effectiveFrom: "2027-01-01" }), "already"));
must(PS.decideSalaryProposal(AARAV, sp.id, "reject", "Next quarter"), "reject");
const sp2 = must(IC.proposeFromRecommendation(KABIR, "RC-1", { gross: 99360, effectiveFrom: "2027-01-01" }), "again");
must(PS.decideSalaryProposal(AARAV, sp2.id, "approve"), "approve");
check("E10", "after a rejection another one; only the Admin's approval changes the salary", box("payroll-rec-links").links["RC-1"] === sp2.id && PS.salaryFor(ROHAN, 2027, 1).gross === 99360 && PS.salaryFor(ROHAN, 2026, 12).gross === 92000);

// ---------- F ----------
section("F  prepared and approved runs");
fresh();
advances(advance("AD-1", ROHAN, 10000), advance("AD-2", ARJUN, 6000));
must(AR.setRecoveryPlan(KABIR, "AD-1", { months: 2 }), "plan");
item({ userId: ROHAN, kind: "bonus", amount: 2000 });
must(PF.setPfMode(PRIYA, MEERA, { mode: "none", reason: "foreign-worker" }), "pf");
prepare(2026, 11);
const kept = mem.get("officeos:pay-snapshots"), liveNow = () => j(PS.storedRun(2026, 11).rows.map((r) => row(r.userId))), rowsThen = liveNow();
check("F1", "the snapshot keeps what went in, only for the people who have something", j(Object.entries(SN.snapshotMonth("2026-11").rows).filter(([, r]) => r.inputs).map(([id]) => id).sort()) === j([MEERA, ROHAN].sort()));
// everything that could reach back
const tries = [PF.setPfMode(PRIYA, ARJUN, { mode: "none", reason: "not-eligible", from: "2026-11" }), PI.addPayItem(PRIYA, { userId: ARJUN, month: "2026-11", kind: "bonus", amount: 9, reason: "" }), AR.setRecoveryPlan(KABIR, "AD-2", { from: "2026-11" }), AR.skipMonth(KABIR, "AD-1", { month: "2026-11", reason: "Asked for a break" }), OT.setOvertimeEligible(KABIR, ARJUN, { eligible: false, reason: "Not for this grade", from: "2026-11" })];
check("F2", "no input reaches back into a prepared month", tries.every((r) => r.ok === false && /can't be changed any more: choose December 2026 or later/.test(r.error)), tries.map((r) => r.error));
must(PF.setPfMode(PRIYA, ARJUN, { mode: "none", reason: "not-eligible" }), "pf"); must(AR.setRecoveryPlan(KABIR, "AD-2"), "plan"); must(AR.setRecoveryPlan(KABIR, "AD-1", { mode: "amount", amount: 1 }), "plan"); must(OT.setOvertimeSwitch(KABIR, true), "on"); must(AR.setRecoveryLimit(KABIR, 1), "limit"); item({ userId: ROHAN, month: "2026-12", amount: 7, kind: "bonus" });
check("F3", "new inputs leave the prepared run's figures and its snapshot as they were, and it can still be approved", mem.get("officeos:pay-snapshots") === kept && liveNow() === rowsThen && RUNS.approveSnapshotProblem(AARAV, 2026, 11) === null, RUNS.approveSnapshotProblem(AARAV, 2026, 11) ?? "");
approve(2026, 11);
const paid = mem.get("officeos:pay-snapshots");
must(PF.setPfMode(PRIYA, SNEHA, { mode: "none", reason: "not-eligible" }), "pf"); must(AR.stopRecovery(KABIR, "AD-1"), "stop");
check("F4", "an approved one the same", mem.get("officeos:pay-snapshots") === paid && j(RUNS.payForFinal(ROHAN, 2026, 11).pay.inputs) === j(JSON.parse(kept).months["2026-11"].rows[ROHAN].inputs) && RUNS.payForFinal(ROHAN, 2026, 11).final);
check("F4b", "worked out again, the approved month still has the lines it was approved with", j([row(ROHAN).earnings, row(ROHAN).otherDeductions, row(ROHAN).net]) === j(((r) => [r.earnings, r.otherDeductions, r.net])(JSON.parse(paid).months["2026-11"].rows[ROHAN])) && row(ROHAN).earnings.length === 1);
// what approving asks again
fresh();
advances(advance("AD-1", ROHAN, 3000)); must(AR.setRecoveryPlan(KABIR, "AD-1", { months: 1 }), "plan");
const f5 = item({ userId: ARJUN, kind: "bonus", amount: 2000 });
prepare(2026, 11); must(AD.recordRecovery("AD-1", KABIR, { amount: 1000, date: "2026-12-16", mode: "cash", reference: "" }), "cash");
check("F5", "given back in cash since: the run must be prepared again, and then takes what is left", no(RUNS.approveRunWithSnapshot(AARAV, 2026, 11), "prepare it again") && balance("AD-1") === 2000 && Boolean(prepare(2026, 11)) && row(ROHAN).otherDeductions[0].amount === 2000 && RUNS.approveSnapshotProblem(AARAV, 2026, 11) === null);
must(PI.cancelPayItem(KABIR, f5), "cancel");
check("F6", "an item cancelled since: prepare it again, and it is gone", no(RUNS.approveRunWithSnapshot(AARAV, 2026, 11), "prepare it again") && Boolean(prepare(2026, 11)) && !row(ARJUN).earnings);
approve(2026, 11);
check("F7", "the recovery of the approved run is the one it took", balance("AD-1") === 0 && AR.recoveryView(KABIR, "AD-1").next === null);

// overtime in a run, then the marker; and the flags
fresh("2026-12-16"); prepare(2026, 11); approve(2026, 11);
clock("2027-01-20");
PS.payrollRun(2026, 12);
worked(ARJUN, ["2026-12-08", "09:30", "21:30"]); agreed(ARJUN, ["2026-12-08", 180]);
must(OT.setOvertimeSwitch(KABIR, true), "on");
advances(advance("AD-1", ROHAN, 60000)); must(AR.setRecoveryPlan(KABIR, "AD-1", { months: 2 }), "plan");
item({ userId: VIKRAM, month: "2026-12", kind: "bonus", amount: 30000 }); item({ userId: SNEHA, month: "2026-12", kind: "bonus", amount: 100 });
must(PF.setPfMode(PRIYA, MEERA, { mode: "none", reason: "foreign-worker" }), "pf");
prepare(2026, 12);
const held = AR.instalmentFor(AD.getAdvance("AD-1"), "2027-01");
check("F8", "January already allows for what December's prepared run is going to take: 60,000 less 30,000", held?.balance === 30000 && held?.amount === 30000);
const fl = VA.runFlags(KABIR, 2026, 12), flagOf = (u) => fl.rows.find((r) => r.userId === u), keysOf = (u) => (flagOf(u)?.flags ?? []).map((f) => f.key);
const netAt = (u, m) => RUNS.payForFinal(u, 2026, m).pay.net;
check("F9", "the flags: overtime, an advance, an item, PF not applicable, each with its source; a change of more than 20% with both figures", fl.against === "2026-11" && keysOf(ARJUN).includes("overtime") && keysOf(ROHAN).includes("advance") && keysOf(VIKRAM).includes("item") && keysOf(MEERA).includes("pf") && keysOf(VIKRAM).includes("net") && keysOf(ROHAN).includes("net") && flagOf(VIKRAM).before === netAt(VIKRAM, 11) && flagOf(VIKRAM).net === netAt(VIKRAM, 12) && flagOf(ROHAN).flags.find((f) => f.key === "advance").source === "AD-1" && flagOf(ARJUN).flags.find((f) => f.key === "overtime").source === "3 h approved", fl);
check("F10", "a small change has no flag, and nobody without a flag is listed", !keysOf(SNEHA).includes("net") && keysOf(SNEHA).includes("item") && fl.rows.every((r) => r.flags.length && r.flags.every((f) => f.label && f.source)));
check("F11", "Finance and the Admin only", VA.runFlags(AARAV, 2026, 12) !== null && [PRIYA, SNEHA, ROHAN, ARJUN, MEERA].every((u) => VA.runFlags(u, 2026, 12) === null));
check("F12", "flags never block: what blocks a run is as it was", !PS.runProblems(2026, 12).some((p) => /overtime|advance|item|PF|net/i.test(p)));
approve(2026, 12);
check("F13", "approved: the month's overtime is marked paid, and the same minutes are never paid again", box("payroll-ot-paid").paid[`${ARJUN}:2026-12`] === 180 && OT.overtimeLineFor(ARJUN, 2026, 12, 88000) === null && RUNS.prepareRunWithSnapshot(KABIR, 2026, 12).ok === false);
check("F14", "new and changed are only against an approved month: the first run has neither flag", (() => { fresh(); prepare(2026, 11); const x = VA.runFlags(KABIR, 2026, 11); return x.against === null && x.rows.every((r) => !r.flags.some((f) => ["net", "new"].includes(f.key))); })());

// ---------- G ----------
section("G  everywhere else");
fresh();
advances(advance("AD-1", ROHAN, 9000)); must(AR.setRecoveryPlan(KABIR, "AD-1"), "plan"); must(AR.skipMonth(KABIR, "AD-1", { month: "2027-02", reason: "Skipword here" }), "skip");
item({ userId: ROHAN, kind: "fine", amount: 321987, reason: "Fineword text" }); const gx = must(PI.addPayItem(KABIR, { userId: ROHAN, month: "2026-11", kind: "bonus", amount: 5, reason: "Bonusword text" }), "x"); must(PI.decidePayItem(AARAV, gx.id, "reject", "Rejectword text"), "r");
must(PF.setPfMode(PRIYA, ROHAN, { mode: "none", reason: "other", words: "Pfword text" }), "pf"); must(OT.setOvertimeEligible(PRIYA, ROHAN, { eligible: false, reason: "Otword text" }), "ot");
prepare(2026, 11); approve(2026, 11);
const all = AU.allEvents().filter((e) => /^(payroll-|payitem-|advance-)/.test(e.kind));
check("G1", "no audit row carries a reason or an amount", all.length >= 8 && !/word|321987|3,?000|9,?000/i.test(j(all.map((e) => e.detail))), all.map((e) => e.detail));
const g = RUNS.payForFinal(ROHAN, 2026, 11).pay;
check("G2", "every new line has a name, an amount, a source and how", [g, d, ot, r1].flatMap((p) => [...(p.earnings ?? []), ...(p.otherDeductions ?? [])]).every((l) => l.key && l.name && Number.isInteger(l.amount) && /^(overtime$|item:PI-\d|referral:RF-\d|advance:AD-\d)/.test(l.source ?? "") && l.how.length > 5));
check("G3", "a fine larger than the pay is cut by the limit, and the advance after it gets nothing: net stays above zero", g.net > 0 && g.otherDeductions[0].amount === Math.floor((g.net + g.otherDeductions[0].amount) / 2) && g.otherDeductions[1].amount === 0 && balance("AD-1") === 9000 && box("payitems").list[0].taken === g.otherDeductions[0].amount);
check("G4", "with no inputs at all a run's snapshot has none of the new fields", (() => { fresh(); prepare(2026, 11); return !/"(inputs|earnings|otherDeductions|taxableGross)"/.test(mem.get("officeos:pay-snapshots")); })());
const still = snapshot();
for (const u of [AARAV, PRIYA, KABIR, SNEHA, ROHAN]) { PF.pfSettingsList(u); PF.pfSetting(u, ARJUN); OT.eligibilityList(u); OT.overtimeSettings(); AR.recoveryTable(u); AR.recoveryView(u, "AD-1"); AR.recoverySettings(); PI.payItems(u); PI.payItemsWaitingFor(u); PI.payItemsDecidedBy(u); PI.referralsDue(u); IC.incrementsFor(u); VA.runFlags(u, 2026, 11); IN.monthChoices(); row(u); }
check("G5", "every read leaves storage as it was", snapshot() === still);
check("G6", "an inactive person does nothing", (patchUser(KABIR, { status: "inactive" }), PI.payItems(KABIR) === null && AR.recoveryTable(KABIR) === null && IC.incrementsFor(KABIR) === null && VA.runFlags(KABIR, 2026, 11) === null && !OT.setOvertimeSwitch(KABIR, true).ok));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);