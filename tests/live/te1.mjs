// usage: node te1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// TE1: travel, advances, mileage and fuel, petty cash and budgets (data/travel.js, advances.js, claim-links.js, mileage.js, petty-cash.js,
// budgets.js, expense-settings.js). data/expenses-store.js is untouched: a linked claim is an ordinary claim plus a link written once.
//   A  the kinds and the permissions: travel (SLA 2) and advance (SLA 1) in the resolver; 155 permissions in 55 modules and each role's count
//   B  trips: the checks; flagged above policy, never refused; the manager, then Finance for an advance or an estimate above ₹25,000;
//      HR for someone nobody manages; the trip's advance made on its approval; cancel, close, in-trip; audited
//   C  advances: manager then Finance; the payout (date, mode, reference); settlement against approved claims; to recover; the old
//      balance (more than 30 days); money given back is a record only (nothing in payroll); the ledger
//   D  claims for a trip: linked once, Over estimate above 10%; mileage (km × rate) and fuel (litres, amount, receipt, the month's cap);
//      not both on one trip or day; both through the normal expense chain
//   E  petty cash: a fund per office or department; vouchers above ₹2,000 wait for Finance; the low mark asks for a top-up; the top-up
//      fills to the float; the monthly count; who may do what; the export's rows; audited
//   F  budgets: per department and category per month; Budget and spent; the items over budget, flagged never blocked
//   G  the settings: Finance's own editable defaults; reads write nothing
// Every clock is 14:00 India time, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const S = await import("./js/data/store.js");
const TR = await import("./js/data/travel.js");
const AD = await import("./js/data/advances.js");
const CL = await import("./js/data/claim-links.js");
const MI = await import("./js/data/mileage.js");
const PC = await import("./js/data/petty-cash.js");
const BU = await import("./js/data/budgets.js");
const ES = await import("./js/data/expense-settings.js");
const EX = await import("./js/data/expenses-store.js");
const AP = await import("./js/data/approvers.js");
const ER = await import("./js/data/export-records.js");
const OF = await import("./js/data/offices-store.js");
const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return date; };
const fresh = (date = "2026-12-10") => { mem.clear(); clock(date); S.getAllUsers(); };
const snapshot = () => j([...mem.entries()].sort());
const err = (r) => (r.ok ? "ok" : `${r.field ?? ""} ${r.code ?? ""} ${r.error}`);
const kinds = () => (JSON.parse(mem.get("officeos:audit-trail") ?? "null")?.events ?? []).map((e) => e.kind);
const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record ?? r; };
const TRIP = { purpose: "Client workshop", from: "Pune", to: "Mumbai", start: "2026-12-15", end: "2026-12-17", mode: "train", lines: { travel: 2000, stay: 20000, allowance: 3000, other: 0 }, advance: 5000 };
// every approver of a claim in turn, until it is decided (the chain picks who: the manager, then Finance)
const approveClaim = (id) => {
  for (let i = 0; i < 4; i++) {
    const c = EX.getExpense(id);
    if (c.status !== "pending") return c;
    const who = S.getAllUsers().find((u) => EX.pendingFor(u.id, u.role).some((x) => x.id === id));
    if (!who) return c;
    must(EX.decideExpense(id, who.id, who.role, "approve"), `claim ${id} by ${who.id}`);
  }
  return EX.getExpense(id);
};
// a trip asked, approved by Sneha and Kabir, its advance paid out (Arjun)
const approvedTrip = (fields = TRIP, today = "2026-12-10") => {
  const t = must(TR.requestTrip(ARJUN, fields, today), "trip");
  must(TR.decideTrip(t.id, SNEHA, "approve", "", today), "manager");
  if (TR.getTrip(t.id).status === "waiting-finance") must(TR.decideTrip(t.id, KABIR, "approve", "", today), "finance");
  const trip = TR.getTrip(t.id);
  if (trip.advanceId) must(AD.payAdvance(trip.advanceId, KABIR, { date: today, mode: "bank", reference: "UTR5501" }, today), "pay");
  return TR.getTrip(t.id);
};

section("A  the kinds and the permissions");
fresh();
check("A1", "the resolver knows Trips (2 working days) and Advances (1)", AP.APPROVAL_KINDS.includes("travel") && AP.APPROVAL_KINDS.includes("advance") && AP.SLA_DEFAULTS.travel === 2 && AP.SLA_DEFAULTS.advance === 1 && AP.KIND_WORDS.travel === "Trips" && AP.KIND_WORDS.advance === "Advances");
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("A2", "173 permissions in 67 modules: Admin 168, HR 102, Finance 76, Employee 43, IT 58", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }) /* CH1 (behaviour; were 155 in 55, 151, 85, 73, 40, 55: employment:history, letters:manage / issue / view-own, reminders:manage) */, j([PM.ALL_PERMISSIONS.length, Object.keys(PM.PERMISSIONS).length, counts]));
const NEW = ["travel:request", "travel:approve", "travel:settings", "advances:request", "advances:manage", "pettycash:view", "pettycash:manage", "budgets:manage"];
check("A3", "the 8 new permissions", NEW.every((p) => PM.ALL_PERMISSIONS.includes(p)));
check("A4", "everyone may ask for a trip and an advance and approve as a manager; Finance holds the rest", ["admin", "hr", "fin", "emp", "it"].every((k) => ["travel:request", "travel:approve", "advances:request"].every((p) => RO.ROLES[k].permissions.includes(p)))
  && ["advances:manage", "pettycash:view", "pettycash:manage", "budgets:manage", "travel:settings"].every((p) => RO.ROLES.fin.permissions.includes(p) && !RO.ROLES.hr.permissions.includes(p) && !RO.ROLES.emp.permissions.includes(p)));

section("B  trips");
fresh();
let r = TR.requestTrip(ARJUN, { ...TRIP, start: "2026-12-09" }, "2026-12-10");
check("B1", "a trip can't start in the past", !r.ok && r.field === "start", err(r));
r = TR.requestTrip(ARJUN, { ...TRIP, lines: { travel: 0, stay: 0, allowance: 0, other: 0 }, advance: 0 }, "2026-12-10");
check("B2", "at least one estimate line", !r.ok && r.field === "line-travel", err(r));
r = TR.requestTrip(ARJUN, { ...TRIP, advance: 30000 }, "2026-12-10");
check("B3", "an advance can't be more than the estimate", !r.ok && r.field === "advance", err(r));
r = TR.requestTrip(ARJUN, TRIP, "2026-12-10");
const t1 = r.record;
check("B4", "above policy (₹20,000 stay for 2 nights in Mumbai, tier A ₹6,000 a night) is flagged, not refused", r.ok && t1.status === "waiting-manager" && r.flags.map((f) => f.code).join() === "stay" && /tier A/.test(r.flags[0].words), err(r));
check("B5", "it waits for Sneha, Arjun's manager", TR.tripsWaitingFor(SNEHA).some((t) => t.id === t1.id) && !TR.tripsWaitingFor(KABIR).some((t) => t.id === t1.id) && TR.tripRoute(t1).approverId === SNEHA);
r = TR.decideTrip(t1.id, KABIR, "approve");
check("B6", "Finance can't take the manager's step", !r.ok, err(r));
r = TR.decideTrip(t1.id, SNEHA, "approve");
check("B7", "Sneha approves: with an advance it goes to Finance", r.ok && r.record.status === "waiting-finance" && TR.tripsWaitingFor(KABIR).some((t) => t.id === t1.id), err(r));
r = TR.decideTrip(t1.id, KABIR, "approve");
const adv1 = AD.getAdvance(r.record?.advanceId);
check("B8", "Kabir (advances:manage) approves: the trip is approved and its ₹5,000 advance made, approved by the trip", r.ok && r.record.status === "approved" && adv1?.status === "approved" && adv1.viaTrip && adv1.amount === 5000 && adv1.tripId === t1.id, err(r));
check("B9", "audited: travel-requested, travel-approved (twice), advance-approved", kinds().filter((k) => k === "travel-approved").length === 2 && kinds().includes("travel-requested") && kinds().includes("advance-approved"));
const t2 = must(TR.requestTrip(ARJUN, { ...TRIP, lines: { travel: 2000, stay: 6000, allowance: 3000, other: 0 }, advance: 0 }, "2026-12-10"), "t2");
r = TR.decideTrip(t2.id, SNEHA, "approve");
check("B10", "no advance and ₹11,000: the manager's approval is the last", r.ok && r.record.status === "approved" && !r.record.advanceId, err(r));
const t3 = must(TR.requestTrip(ARJUN, { ...TRIP, lines: { travel: 9000, stay: 12000, allowance: 4500, other: 1000 }, advance: 0 }, "2026-12-10"), "t3");
check("B11", "an estimate above ₹25,000 needs Finance too", TR.needsFinance(t3) && TR.decideTrip(t3.id, SNEHA, "approve").record.status === "waiting-finance");
r = TR.decideTrip(t3.id, KABIR, "reject", "x");
check("B12", "a rejection needs a reason", !r.ok && r.field === "note", err(r));
check("B13", "rejected with one: audited", TR.decideTrip(t3.id, KABIR, "reject", "Too costly this month").ok && kinds().includes("travel-rejected"));
const t4 = must(TR.requestTrip(AARAV, { ...TRIP, advance: 0 }, "2026-12-10"), "t4");
check("B14", "someone nobody manages: HR (approvals:settings) decides", TR.mayDecideTrip(PRIYA, t4) && !TR.mayDecideTrip(ROHAN, t4), j(TR.tripRoute(t4)));
check("B15", "nobody decides their own trip", !TR.mayDecideTrip(ARJUN, t1) && !TR.mayDecideTrip(AARAV, t4));
r = TR.cancelTrip(t2.id, ARJUN, "2026-12-10");
check("B16", "a trip not started can be cancelled (audited)", r.ok && r.record.status === "cancelled" && kinds().includes("travel-cancelled"), err(r));
clock("2026-12-16");
check("B17", "on its dates the trip reads In trip; it can't be cancelled or closed then", TR.tripStatus(TR.getTrip(t1.id), "2026-12-16") === "in-trip" && !TR.cancelTrip(t1.id, ARJUN, "2026-12-16").ok && !TR.mayCloseTrip(ARJUN, TR.getTrip(t1.id), "2026-12-16"));
clock("2026-12-18");
r = TR.closeTrip(t1.id, ARJUN, "2026-12-18");
check("B18", "after its end Arjun closes it (audited)", r.ok && r.record.status === "closed" && kinds().includes("travel-closed"), err(r));

section("C  advances");
fresh();
r = AD.requestAdvance(ARJUN, { amount: 0, reason: "Site visit" }, "2026-12-10");
check("C1", "whole rupees above 0", !r.ok && r.field === "amount", err(r));
const a1 = must(AD.requestAdvance(ARJUN, { amount: 4000, reason: "Site survey in Nashik" }, "2026-12-10"), "a1");
check("C2", "it waits for the manager", a1.status === "waiting-manager" && AD.advancesWaitingFor(SNEHA).some((a) => a.id === a1.id));
check("C3", "the manager, then Finance", AD.decideAdvance(a1.id, SNEHA, "approve").record.status === "waiting-finance" && !AD.decideAdvance(a1.id, SNEHA, "approve").ok && AD.decideAdvance(a1.id, KABIR, "approve").record.status === "approved");
r = AD.payAdvance(a1.id, KABIR, { date: "2026-12-10", mode: "bank", reference: "" }, "2026-12-10");
check("C4", "a bank payout needs its reference", !r.ok && r.field === "reference", err(r));
r = AD.payAdvance(a1.id, SNEHA, { date: "2026-12-10", mode: "cash", reference: "" }, "2026-12-10");
check("C5", "only Finance records a payout", !r.ok, err(r));
r = AD.payAdvance(a1.id, KABIR, { date: "2026-12-10", mode: "cash", reference: "" }, "2026-12-10");
check("C6", "paid out in cash: audited, in the ledger", r.ok && r.record.payout.mode === "cash" && kinds().includes("advance-paid") && j(AD.ledgerOf(ARJUN, "2026-12-10")) === j({ issued: 4000, settled: 0, balance: 4000, old: false }), err(r));
let s = AD.settlementOf(AD.getAdvance(a1.id), "2026-12-10");
check("C7", "nothing claimed yet: open", s.state === "open" && s.balance === 4000 && s.toRecover === 0, j(s));
clock("2026-12-11");
const c1 = must(TR.submitLinkedClaim(ARJUN, { category: "travel", amount: 2500, date: "2026-12-11", reason: "Bus and local cabs to the site" }, { advanceId: a1.id }), "c1");
check("C8", "a claim against the advance is linked (written once)", CL.linkOf(c1.id)?.advanceId === a1.id && CL.writeLink(c1.id, null, null) === false, j(CL.linkOf(c1.id)));
approveClaim(c1.id);
s = AD.settlementOf(AD.getAdvance(a1.id), "2026-12-11");
check("C9", "approved: ₹2,500 set against it, ₹1,500 to recover", s.settled === 2500 && s.toRecover === 1500 && s.state === "to-recover" && s.payOut === 0, j(s));
const payrollBefore = [...mem.keys()].filter((k) => /payroll|salary|deduction/.test(k)).map((k) => [k, mem.get(k)]);
r = AD.recordRecovery(a1.id, KABIR, { amount: 1500, date: "2026-12-11", mode: "cash", reference: "" }, "2026-12-11");
const payrollAfter = [...mem.keys()].filter((k) => /payroll|salary|deduction/.test(k)).map((k) => [k, mem.get(k)]);
check("C10", "money given back is recorded (audited) and settles it; nothing is written to payroll", r.ok && AD.settlementOf(AD.getAdvance(a1.id), "2026-12-11").state === "settled" && kinds().includes("advance-recovered") && j(payrollBefore) === j(payrollAfter), err(r));
check("C11", "the ledger: issued ₹4,000, settled ₹4,000, nothing out", j(AD.ledgerOf(ARJUN, "2026-12-11")) === j({ issued: 4000, settled: 4000, balance: 0, old: false }), j(AD.ledgerOf(ARJUN, "2026-12-11")));
const a2 = must(AD.requestAdvance(ARJUN, { amount: 3000, reason: "Vendor visit" }, "2026-12-11"), "a2");
AD.decideAdvance(a2.id, SNEHA, "approve"); AD.decideAdvance(a2.id, KABIR, "approve");
must(AD.payAdvance(a2.id, KABIR, { date: "2026-12-11", mode: "bank", reference: "UTR9" }, "2026-12-11"), "pay a2");
check("C12", "money out 30 days isn't old; 31 days is (flagged, never blocked)", !AD.settlementOf(AD.getAdvance(a2.id), "2027-01-10").old && AD.settlementOf(AD.getAdvance(a2.id), "2027-01-11").old && AD.oldAdvances("2027-01-11").some((a) => a.id === a2.id));
const c2 = must(TR.submitLinkedClaim(ARJUN, { category: "travel", amount: 3600, date: "2026-12-11", reason: "Vendor visit cabs and train" }, { advanceId: a2.id }), "c2");
approveClaim(c2.id);
s = AD.settlementOf(AD.getAdvance(a2.id), "2026-12-11");
check("C13", "a claim beyond the advance: settled, ₹600 paid with the claim", s.state === "settled" && s.payOut === 600 && AD.netOfClaim(EX.getExpense(c2.id), AD.getAdvance(a2.id)).payOut === 600, j(s));
check("C14", "an advance waiting can be cancelled by its owner only", (() => { const a3 = must(AD.requestAdvance(ARJUN, { amount: 500, reason: "Petty travel" }, "2026-12-11"), "a3"); return !AD.cancelAdvance(a3.id, ROHAN).ok && AD.cancelAdvance(a3.id, ARJUN).ok; })());

section("D  claims for a trip, mileage and fuel");
fresh();
const trip = approvedTrip();
clock("2026-12-16");
const k1 = must(TR.submitLinkedClaim(ARJUN, { category: "travel", amount: 26000, date: "2026-12-16", reason: "Train, hotel and meals" }, { tripId: trip.id }), "k1");
check("D1", "a claim for the trip takes the trip's paid advance by itself", j(CL.linkOf(k1.id) && { t: CL.linkOf(k1.id).tripId, a: CL.linkOf(k1.id).advanceId }) === j({ t: trip.id, a: trip.advanceId }));
let ag = TR.claimedAgainst(TR.getTrip(trip.id));
check("D2", "₹26,000 against ₹25,000 is within 10%: not over", !ag.over && ag.overBy === 1000, j({ ...ag, claims: undefined }));
r = TR.submitLinkedClaim(ARJUN, { category: "travel", amount: 1600, date: "2026-12-16", reason: "Cab to the station" }, { tripId: trip.id });
ag = TR.claimedAgainst(TR.getTrip(trip.id));
check("D3", "₹27,600 is more than 10% over: sent, flagged Over estimate", r.ok && r.flags?.overEstimate === true && ag.over, err(r));
r = TR.submitLinkedClaim(ROHAN, { category: "travel", amount: 100, date: "2026-12-16", reason: "Cab" }, { tripId: trip.id });
check("D4", "nobody else can link a claim to Arjun's trip", !r.ok && r.field === "trip", err(r));
check("D5", "a linked claim goes through the normal chain (the manager first)", EX.getExpense(k1.id).status === "pending" && EX.getExpense(k1.id).stage === "manager");
r = MI.submitMileage(ARJUN, { kind: "mileage", date: "2026-12-15", tripId: trip.id, vehicle: "car", km: 42.5, from: "Hotel", to: "Client site" });
check("D6", "mileage: 42.5 km by car at ₹12 a km is ₹510, a travel claim with the detail kept (audited)", r.ok && r.record.amount === 510 && r.record.category === "travel" && r.mileage.km === 42.5 && kinds().includes("mileage-claimed"), err(r));
r = MI.submitMileage(ARJUN, { kind: "fuel", date: "2026-12-17", tripId: trip.id, litres: 10, amount: 1000, receipt: "fuel.pdf" });
check("D7", "fuel on the same trip is refused: mileage or fuel, not both", !r.ok && r.code === "mileage-and-fuel", err(r));
r = MI.submitMileage(ARJUN, { kind: "fuel", date: "2026-12-15", litres: 10, amount: 1000, receipt: "fuel.pdf" });
check("D8", "fuel on the same day as mileage is refused too", !r.ok && r.code === "mileage-and-fuel", err(r));
r = MI.submitMileage(ARJUN, { kind: "fuel", date: "2026-12-14", litres: 10, amount: 1000 });
check("D9", "fuel needs its receipt", !r.ok && r.field === "receipt", err(r));
r = MI.submitMileage(ARJUN, { kind: "fuel", date: "2026-12-14", litres: 40.25, amount: 4500, receipt: "fuel.pdf" });
check("D10", "fuel: litres, amount and receipt, a fuel claim", r.ok && r.record.category === "fuel" && r.mileage.litres === 40.25, err(r));
r = MI.submitMileage(ARJUN, { kind: "fuel", date: "2026-12-12", litres: 6, amount: 600, receipt: "fuel2.pdf" });
check("D11", "above the month's ₹5,000 cap it is refused (₹500 left)", !r.ok && r.code === "fuel-cap" && /₹500 is left/.test(r.error), err(r));
r = MI.submitMileage(ARJUN, { kind: "mileage", date: "2026-12-12", vehicle: "bike", km: 10, from: "Home", to: "Office", odometerStart: 100, odometerEnd: 90 });
check("D12", "odometer readings must go up", !r.ok && r.field === "odometerEnd", err(r));
check("D13", "a bike is ₹5 a km", MI.mileageAmount(10, "bike") === 50);

section("E  petty cash");
fresh();
r = PC.setFund(SNEHA, { name: "Engineering petty cash", scope: "department", code: "ENG", float: 10000, custodianId: SNEHA });
check("E1", "only Finance sets a fund up", !r.ok, err(r));
const fund = must(PC.setFund(KABIR, { name: "Engineering petty cash", scope: "department", code: "ENG", float: 10000, custodianId: SNEHA, lowPct: 20 }), "fund");
check("E2", "a department fund: its float, its custodian, its low mark (20%), audited", fund.float === 10000 && PC.lowMarkOf(fund) === 2000 && PC.balanceOf(fund.id) === 10000 && kinds().includes("petty-fund-set"));
const office = must(PC.setFund(KABIR, { name: "Head office cash", scope: "office", code: OF.getOffices()[0].id, float: 5000, custodianId: ROHAN }), "office fund");
check("E3", "an office fund counts to its custodian's department", PC.fundDepartment(office) === S.getUser(ROHAN).department);
check("E4", "who sees what: Finance every fund; Sneha hers; Arjun none", PC.fundsVisibleTo(KABIR).length === 2 && j(PC.fundsVisibleTo(SNEHA).map((f) => f.id)) === j([fund.id]) && !PC.mayOpenPetty(ARJUN) && PC.mayOpenPetty(SNEHA));
r = PC.recordVoucher(KABIR, fund.id, { date: "2026-12-10", category: "stationery", amount: 500, note: "Pens" }, "2026-12-10");
check("E5", "only the custodian records a voucher", !r.ok, err(r));
r = PC.recordVoucher(SNEHA, fund.id, { date: "2026-12-10", category: "stationery", amount: 1500, note: "Printer paper" }, "2026-12-10");
check("E6", "a voucher of ₹1,500 is taken from the book (audited)", r.ok && r.record.status === "recorded" && PC.balanceOf(fund.id) === 8500 && kinds().includes("petty-voucher"), err(r));
r = PC.recordVoucher(SNEHA, fund.id, { date: "2026-12-10", category: "repairs", amount: 2500, note: "Fan repair" }, "2026-12-10");
const v2 = r.record;
check("E7", "above ₹2,000 it waits for Finance; the book doesn't move", r.ok && v2.status === "waiting-finance" && PC.balanceOf(fund.id) === 8500 && PC.vouchersWaiting().length === 1, err(r));
check("E8", "Sneha can't approve it", !PC.decideVoucher(SNEHA, v2.id, "approve").ok);
r = PC.decideVoucher(KABIR, v2.id, "reject", "x");
check("E9", "a rejection needs a reason", !r.ok && r.field === "note", err(r));
r = PC.decideVoucher(KABIR, v2.id, "approve");
check("E10", "Finance approves it: recorded, the book ₹6,000 (audited)", r.ok && PC.balanceOf(fund.id) === 6000 && kinds().includes("petty-voucher-approved"), err(r));
PC.recordVoucher(SNEHA, fund.id, { date: "2026-12-10", category: "food", amount: 2000, note: "Tea for the review" }, "2026-12-10");
r = PC.recordVoucher(SNEHA, fund.id, { date: "2026-12-10", category: "courier", amount: 2000, note: "Courier to the client" }, "2026-12-10");
check("E11", "at the low mark a top-up is asked for by itself", r.ok && r.topup?.why === "low" && PC.isLow(fund.id) && PC.topupsWaiting().length === 1, j(r.topup));
r = PC.askTopup(SNEHA, fund.id);
check("E12", "one top-up waits at a time", !r.ok && r.code === "one-open", err(r));
r = PC.recordVoucher(SNEHA, fund.id, { date: "2026-12-10", category: "other", amount: 2500, note: "More than it holds" }, "2026-12-10");
check("E13", "a voucher larger than the book is refused", !r.ok && r.code === "short", err(r));
r = PC.decideTopup(KABIR, PC.topupsWaiting()[0].id, "approve");
check("E14", "Finance tops it up to the ₹10,000 float: ₹8,000 added (audited)", r.ok && r.record.amount === 8000 && PC.balanceOf(fund.id) === 10000 && kinds().includes("petty-replenished"), err(r));
r = PC.reconcile(SNEHA, fund.id, { date: "2026-12-10", counted: 9900 }, "2026-12-10");
check("E15", "a count ₹100 short needs a note", !r.ok && r.field === "note" && !PC.countedIn(fund.id, "2026-12"), err(r));
r = PC.reconcile(SNEHA, fund.id, { date: "2026-12-10", counted: 9900, note: "Coins short in the tin" }, "2026-12-10");
check("E16", "with one it is kept for the month (audited)", r.ok && r.record.difference === -100 && PC.countedIn(fund.id, "2026-12") && kinds().includes("petty-reconciled"), err(r));
check("E17", "Arjun can't count it", !PC.reconcile(ARJUN, fund.id, { date: "2026-12-10", counted: 10000 }, "2026-12-10").ok);
const rows = ER.RECORD_MODULES.pettycash.rows(KABIR, { from: "2026-12-01", to: "2026-12-31" });
check("E18", "the export: every voucher of the dates (4 kept), the fund's name, the category's words, the status", rows.length === 4 && rows[0].fund === "Engineering petty cash" && rows[1].category === "Repairs" && rows.every((x) => x.status === "Recorded") && ER.RECORD_MODULES.pettycash.permission === "pettycash:view", j(rows[1]));

section("F  budgets");
fresh();
r = BU.setBudget(SNEHA, "2026-12", "ENG", "travel", 10000);
check("F1", "only Finance (budgets:manage) sets a budget", !r.ok, err(r));
r = BU.setBudget(KABIR, "2026-12", "ENG", "travel", 10000);
check("F2", "Kabir sets Engineering travel for December (audited)", r.ok && BU.budgetFor("2026-12", "ENG", "travel") === 10000 && kinds().includes("budget-set"), err(r));
check("F3", "whole rupees; a month; a known department", !BU.setBudget(KABIR, "2026-12", "ENG", "travel", 10.5).ok && !BU.setBudget(KABIR, "2026-13", "ENG", "travel", 1).ok && !BU.setBudget(KABIR, "2026-12", "XXX", "travel", 1).ok);
const ft = approvedTrip();
let bs = BU.budgetAndSpent("2026-12").find((x) => x.dept === "ENG" && x.category === "travel");
check("F4", "an approved trip's estimate counts until it has approved claims: ₹25,000 spent, ₹15,000 over", bs?.spent === 25000 && bs.over === 15000, j(bs));
check("F5", "the trip is the item over budget, flagged", BU.overBudgetItems("2026-12").some((i) => i.kind === "trip" && i.id === ft.id) && /Over budget/.test(BU.budgetFlagFor("trip", ft.id)?.words ?? ""));
clock("2026-12-18");
const fc = must(TR.submitLinkedClaim(ARJUN, { category: "travel", amount: 12000, date: "2026-12-16", reason: "Train and hotel" }, { tripId: ft.id }), "fc");
approveClaim(fc.id);
bs = BU.budgetAndSpent("2026-12").find((x) => x.dept === "ENG" && x.category === "travel");
check("F6", "once its claim is approved the claim counts instead: ₹12,000 spent, still over; never blocked", bs?.spent === 12000 && bs.over === 2000 && EX.getExpense(fc.id).status !== "rejected", j(bs));
r = BU.setBudget(KABIR, "2026-12", "ENG", "travel", "");
check("F7", "a budget can be cleared", r.ok && BU.budgetFor("2026-12", "ENG", "travel") === null && BU.overBudgetItems("2026-12").length === 0, err(r));

section("G  the settings; reads write nothing");
fresh();
const def = ES.expenseSettings();
check("G1", "the defaults: Finance above ₹25,000, 10% over estimate, tiers A ₹1,500 / ₹6,000, car ₹12 a km, fuel ₹5,000 a month, vouchers above ₹2,000", def.financeLimit === 25000 && def.overEstimatePct === 10 && def.tiers.A.daily === 1500 && def.tiers.A.hotel === 6000 && def.mileageRate.car === 12 && def.fuelCap === 5000 && def.pettyCap === 2000 && def.advanceOldDays === 30, j(def));
r = ES.setExpenseSettings(SNEHA, { fuelCap: 6000 });
check("G2", "only travel:settings changes them", !r.ok, err(r));
r = ES.setExpenseSettings(KABIR, { modes: ["train", "bus"] });
check("G3", "Finance narrows the allowed ways to travel (audited)", r.ok && kinds().includes("travel-policy-changed") && TR.policyFlags({ ...TRIP, mode: "flight", lines: { travel: 1, stay: 0, allowance: 0, other: 0 } }).some((f) => f.code === "mode"), err(r));
check("G4", "a city outside the lists is tier C", ES.cityTier("Satara") === "C" && ES.cityTier("Mumbai") === "A");
approvedTrip({ ...TRIP, advance: 0 });
EX.allExpenses(); S.getAllDepartments();   // the seeds are written on their first read (as before TE1), so read them first
const snap = snapshot(), before = new Map(mem);
TR.tripsWaitingFor(SNEHA); AD.advancesWaitingFor(KABIR); BU.budgetAndSpent("2026-12"); BU.overBudgetItems("2026-12"); PC.fundsVisibleTo(KABIR); AD.ledgerOf(ARJUN); TR.claimableTrips(ARJUN); ES.expenseSettings();
check("G5", "the reads write nothing", snapshot() === snap, j([...mem.keys()].filter((k) => before.get(k) !== mem.get(k))));

console.log(`\nte1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);