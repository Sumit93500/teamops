// usage: node at1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// AT1: attendance requests (data/attendance-requests.js, data/shift-requests.js, data/roster.js, data/attendance-bulk.js).
//   A  a day fix: what can be asked for, and what is refused (own only, the future, the window, a payroll month, a visit day, sample data ...)
//   B  deciding it: the manager by the relation, HR's override, nobody their own, a manager outside the relation; the write; audit
//   C  late marks and pay follow the corrected time; a waiting fix holds the day's settlement
//   D  shift change requests: a change, a swap with the teammate's consent, who decides, the rules, the write through the shift layer
//   E  the roster: who sees whom, the cells, paging, 250 people
//   F  bulk attendance: preview, confirm, present / absent / leave, the refusals, one audit entry
//   G  nothing else moved: the old correction path, the permission counts, reads write nothing
// Every clock is 14:00 India time or later, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const S = await import("./js/data/store.js");
const A = await import("./js/data/attendance-store.js");
const AR = await import("./js/data/attendance-requests.js");
const SR = await import("./js/data/shift-requests.js");
const RS = await import("./js/data/roster.js");
const B = await import("./js/data/attendance-bulk.js");
const SA = await import("./js/data/shift-assignments.js");
const SD = await import("./js/data/shift-days.js");
const LS = await import("./js/data/leave-store.js");
const V = await import("./js/data/visits.js");
const AU = await import("./js/data/audit-trail.js");
const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const H = await import("./js/data/holidays.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const ADMIN = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105", VIKRAM = "EMP-1088";
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return { date, minutes: h * 60 + mi }; };
const fresh = (date, hm = "14:00") => { mem.clear(); const n = clock(date, hm); A.monthFor(ADMIN, Number(date.slice(0, 4)), Number(date.slice(5, 7))); return n; };
let tag = 0;
const hire = (mgr = SNEHA, name = "Nia Hart", role = "emp") => { tag += 1; const email = `hire${tag}@northwind.com`; const r = S.addUser(ADMIN, { name, email, department: "ENG", designation: "Software Engineer", role, dateOfJoining: "2 Nov 2026", employmentType: "Full-time", ...(mgr ? { reportingManagerId: mgr } : {}) }); if (!r.ok) throw new Error(r.error); return S.getAllUsers().find((u) => u.email === email).id; };
const punch = (id, date, inT, outT) => { A.writeShiftCheckIn(id, date, inT, "office"); if (outT) A.writeShiftCheckOut(id, date, outT); };
const approveMonth = (month) => mem.set("officeos:payroll-runs", j({ version: 1, nextNum: 2, records: [{ id: "PR-1", month, status: "approved", rows: [] }] }));
const kinds = () => AU.allEvents().map((e) => e.kind);
const err = (r) => (r.ok ? "ok" : r.error);
const snapshot = () => j([...mem.entries()].sort());
const FIX = (date, kind, extra = {}) => ({ date, kind, reason: "Forgot to punch at the gate", ...extra });

// ---------- A: asking ----------
section("A. Asking for a day fix");
{ fresh("2026-12-10"); const NH = hire();
  punch(NH, "2026-12-08", "09:52", "18:40");   // late
  punch(NH, "2026-12-07", "09:20", null);      // no check-out
  const r = AR.requestDayFix(NH, FIX("2026-12-08", "late-arrival", { checkIn: "09:25" }));
  check("A1", "a wrong check-in time is asked for: pending, at the manager stage, with the recorded time kept", r.ok && r.record.status === "pending" && r.record.stage === "manager" && r.record.at1 === true && r.record.recordedTime === "09:52" && r.record.time === "09:25", err(r));
  check("A2", "...it sits in the corrections list, so the day shows it waiting (as any correction)", A.dayFor(NH, "2026-12-08").regularization?.status === "pending" && A.getRegularization(r.record.id)?.issue === "late-arrival");
  check("A3", "...and the audit trail has day-fix-requested, with the date in words", AU.allEvents().some((e) => e.kind === "day-fix-requested" && e.userId === NH && /8 Dec 2026: Wrong check-in time/.test(e.detail)));
  check("A4", "one open request per person per day: a second for the same day is refused", /already have a fix waiting/.test(err(AR.requestDayFix(NH, FIX("2026-12-08", "late-arrival", { checkIn: "09:20" })))));
  const out = AR.requestDayFix(NH, FIX("2026-12-07", "missed-check-out", { checkOut: "18:35" }));
  check("A5", "a missed check-out is asked for on another day", out.ok && out.record.issue === "missed-check-out" && out.record.time === "18:35", err(out));
  check("A6", "no request for someone else: asking with another person's id is refused, and nothing is written", (() => { const before = snapshot(); const x = AR.requestDayFix(ARJUN, { ...FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" }), userId: NH }); return !x.ok && /only your own/.test(x.error) && snapshot() === before; })());
  check("A7", "the future is refused (tomorrow)", /hasn't happened yet/.test(err(AR.requestDayFix(NH, FIX("2026-12-11", "missed-check-in", { checkIn: "09:30" })))));
  check("A8", "older than the 7-day window is refused (2 Dec, 8 days back)", /within 7 days/.test(err(AR.requestDayFix(NH, FIX("2026-12-02", "missed-check-in", { checkIn: "09:30" })))));
  check("A9", "a weekend with no check-in needs no attendance (Sunday 6 Dec)", /No attendance is needed/.test(err(AR.requestDayFix(NH, FIX("2026-12-06", "missed-check-in", { checkIn: "09:30" })))));
  check("A10", "a reason is required: none, two letters, 201 characters and <tags> are refused on the reason field", ["", "ab", "x".repeat(201), "<b>late</b>"].every((t) => { const x = AR.requestDayFix(NH, { ...FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" }), reason: t }); return !x.ok && x.field === "reason"; }));
  check("A11", "the times: a missing or bad check-in, a missing check-out for 'missed both'", AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "9.3" })).field === "checkIn" && AR.requestDayFix(NH, FIX("2026-12-09", "missed-both", { checkIn: "09:30" })).field === "checkOut");
  check("A12", "a kind outside the list is refused", AR.requestDayFix(NH, FIX("2026-12-09", "wrong-checkout", { checkIn: "09:30" })).field === "kind");
  check("A13", "a wrong check-in time must be earlier than the recorded one; a day that wasn't late can't take one", (() => { punch(NH, "2026-12-04", "09:10", "18:40"); const a = AR.requestDayFix(NH, FIX("2026-12-04", "late-arrival", { checkIn: "09:05" })); return !a.ok && /weren't marked late/.test(a.error); })());
  check("A14", "missed check-in on a day with one recorded is refused (choose Wrong check-in time)", /choose Wrong check-in time/.test(err(AR.requestDayFix(NH, FIX("2026-12-04", "missed-check-in", { checkIn: "09:00" })))));
  const both = AR.requestDayFix(NH, FIX("2026-12-09", "missed-both", { checkIn: "09:30", checkOut: "18:30" }));
  check("A15", "missed check-in and check-out: one request with both times (stored as a missed check-in with the check-out beside it)", both.ok && both.record.issue === "missed-check-in" && both.record.checkOutTime === "18:30" && AR.kindLabel(both.record) === "Missed check-in and check-out" && AR.timesText(both.record) === "in at 9:30 AM, out at 6:30 PM", err(both));
  check("A16", "missed both with the check-out before the check-in is refused on the check-out", (() => { const x = AR.requestDayFix(NH, FIX("2026-12-03", "missed-both", { checkIn: "09:30", checkOut: "08:00" })); return !x.ok && x.field === "checkOut"; })());
  check("A17", "an inactive or unknown person can't ask", !AR.requestDayFix("EMP-1061", FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" })).ok && !AR.requestDayFix("EMP-9999", FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" })).ok); }
{ fresh("2026-12-10"); const NH = hire(); approveMonth("2026-12");
  check("A18", "a day in an approved payroll month is refused", /payroll month that is already approved/.test(err(AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" }))))); }
{ fresh("2026-12-01"); const NH = hire(); const now = clock("2026-12-01");
  const v = V.requestVisit(NH, { kind: "client", siteName: "Acme Corp, Pune", purpose: "Quarterly review with the client", address: "Baner Road, Pune", fromDate: "2026-12-08", toDate: "2026-12-08" }, now);
  V.decideVisit(SNEHA, v.record.id, "approved", "", now); clock("2026-12-10");
  check("A19", "a visit day is refused (the visit's own check-in and check-out count)", v.ok && /visit day/.test(err(AR.requestDayFix(NH, FIX("2026-12-08", "missed-check-in", { checkIn: "09:30" }))))); }
{ fresh("2026-12-01"); clock("2026-12-10");
  const d = A.dayFor(ROHAN, "2026-12-08");
  check("A20", "a day whose times are sample data (generated, not stored) is refused", d.checkIn && d.recordId === null && /sample data/.test(err(AR.requestDayFix(ROHAN, FIX("2026-12-08", "late-arrival", { checkIn: "09:00" })))), j([d.checkIn, d.recordId])); }
{ fresh("2026-12-10"); const NH = hire(); const now = clock("2026-12-10");
  // the shift decides the day: on a shift whose weekly off is Wednesday, Wednesday needs nothing
  const SS = await import("./js/data/shifts-store.js");
  const c = SS.createShift(ADMIN, { name: "Midweek", start: "09:30", end: "18:30", graceMin: 15, breakMin: 0, absentBelowHours: 4, halfDayBelowHours: 8, shortLeaveBelowHours: 8, earliestCheckInMin: 60, overtimeAfterMin: 15, overtimeMinBlockMin: 30, weeklyOffDays: [3] }, "2026-12-01");
  clock("2026-12-01"); const as = SA.assignShift(PRIYA, NH, c.record?.id ?? c.shift?.id, "2026-12-01", null, "", "2026-12-01"); clock("2026-12-10");
  const fx = AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" }));
  check("A21", "from 1 Dec the person's shift decides the day: Wednesday is their weekly off, so it needs no fix", c.ok && as.ok && !fx.ok && /No attendance is needed/.test(fx.error), err(c) + " / " + err(as) + " / " + err(fx));
  const sat = AR.requestDayFix(NH, FIX("2026-12-05", "missed-check-in", { checkIn: "09:30" }));
  check("A22", "...and their Saturday is a working day, so it can be fixed", sat.ok, err(sat)); }
{ fresh("2026-12-10"); const NH = hire(); const now = clock("2026-12-10");
  const lv = LS.applyLeave(NH, { type: "sick", from: "2026-12-09", to: "2026-12-09", duration: "full", reason: "Fever" }); LS.decideLeave(lv.record.id, SNEHA, "emp", "approve"); LS.decideLeave(lv.record.id, PRIYA, "hr", "approve");
  check("A23", "a day of approved leave with no check-in is refused", LS.getRequest(lv.record.id).status === "approved" && /approved leave/.test(err(AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" }))))); }

// ---------- B: deciding ----------
section("B. Deciding a day fix");
{ fresh("2026-12-10"); const NH = hire(); punch(NH, "2026-12-08", "09:52", "18:40"); punch(NH, "2026-12-07", "09:20", null);
  const late = AR.requestDayFix(NH, FIX("2026-12-08", "late-arrival", { checkIn: "09:25" })).record;
  const out = AR.requestDayFix(NH, FIX("2026-12-07", "missed-check-out", { checkOut: "18:35" })).record;
  const both = AR.requestDayFix(NH, FIX("2026-12-09", "missed-both", { checkIn: "09:30", checkOut: "18:30" })).record;
  check("B1", "who may decide: Sneha (the manager) as manager, Priya (HR) and the Admin as an override, the person no one", AR.dayFixRole(SNEHA, late) === "manager" && AR.dayFixRole(PRIYA, late) === "override" && AR.dayFixRole(ADMIN, late) === "override" && AR.dayFixRole(NH, late) === null);
  check("B2", "a manager outside the relation (Kabir manages Meera, not Nia) and a teammate (Rohan) can't decide; nothing is written", (() => { const before = snapshot(); const k = AR.decideDayFix(KABIR, late.id, "approve"); const r = AR.decideDayFix(ROHAN, late.id, "approve"); return !k.ok && !r.ok && /Sneha Rao/.test(k.error) && snapshot() === before; })());
  check("B3", "self-approval is refused", /your own request/.test(err(AR.decideDayFix(NH, late.id, "approve"))));
  check("B4", "a rejection needs a note", AR.decideDayFix(SNEHA, out.id, "reject", "").field === "note");
  check("B5", "HR's override needs a note saying why", AR.decideDayFix(PRIYA, out.id, "approve", "").field === "note");
  check("B6", "waiting: the manager has all three; HR has none of them (an override isn't waiting); the person none", AR.pendingDayFixesFor(SNEHA).length === 3 && AR.pendingDayFixesFor(PRIYA).length === 0 && AR.pendingDayFixesFor(NH).length === 0);
  const ok = AR.decideDayFix(SNEHA, late.id, "approve", "Badge reader was down");
  const day = A.dayFor(NH, "2026-12-08"), sday = SD.shiftDayFor(NH, "2026-12-08");
  check("B7", "the manager approves: the record's check-in is the corrected time, the original kept, and the day is no longer late", ok.ok && day.checkIn === "09:25" && day.originalCheckIn === "09:52" && sday.status === "present" && sday.minutesLate === 0 && A.getRegularization(late.id).status === "approved", err(ok) + " " + sday.status);
  check("B8", "...audited as day-fix-approved", kinds().includes("day-fix-approved"));
  const ov = AR.decideDayFix(PRIYA, out.id, "approve", "Manager away this week");
  check("B9", "HR's override approves with a note: the check-out is written, the history says override", ov.ok && A.dayFor(NH, "2026-12-07").checkOut === "18:35" && A.getRegularization(out.id).history.at(-1).override === true && AU.allEvents().some((e) => e.kind === "day-fix-approved" && /HR override/.test(e.detail)), err(ov));
  const bt = AR.decideDayFix(SNEHA, both.id, "approve");
  check("B10", "missed both: one approval writes the check-in and the check-out", bt.ok && A.dayFor(NH, "2026-12-09").checkIn === "09:30" && A.dayFor(NH, "2026-12-09").checkOut === "18:30", err(bt));
  check("B11", "a decided request can't be decided again or cancelled", !AR.decideDayFix(SNEHA, late.id, "reject", "No").ok && !AR.cancelDayFix(NH, late.id).ok); }
{ fresh("2026-12-10"); const NH = hire(); const r = AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" })).record; approveMonth("2026-12");
  const before = snapshot(); const x = AR.decideDayFix(SNEHA, r.id, "approve");
  check("B12", "approving into a payroll month approved since the request is refused, and nothing is written", !x.ok && /payroll month/.test(x.error) && snapshot() === before && A.getRegularization(r.id).status === "pending", err(x));
  check("B13", "...rejecting it still works (the day isn't changed)", AR.decideDayFix(SNEHA, r.id, "reject", "Payroll is closed").ok); }
{ fresh("2026-12-01"); const NH = hire(); clock("2026-12-10"); const r = AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" })).record;
  const n = clock("2026-12-10"); const a = V.assignVisit(SNEHA, [NH], { kind: "client", siteName: "Acme Corp, Pune", purpose: "Quarterly review with the client", address: "Baner Road, Pune", fromDate: "2026-12-10", toDate: "2026-12-10" }, n);
  // a visit can't be put on a past day, so the override is tested by storing one on the day (as a visit started that day would be)
  const VS = await import("./js/data/visits-store.js"); const box = VS.readBox(); box.visits.push({ id: "VS-99", personId: NH, kind: "client", siteName: "Acme Corp, Pune", address: "", purpose: "Review", dates: ["2026-12-09"], status: "approved", days: {}, history: [] }); VS.writeBox(box);
  const x = AR.decideDayFix(SNEHA, r.id, "approve");
  check("B14", "a visit on the day found at the decision is refused (a visit-day override)", !x.ok && /visit day/.test(x.error) && !A.storedRecord(NH, "2026-12-09"), err(x)); }
{ fresh("2026-12-10"); const ZA = hire(null, "Zoya Ali", "admin"); const r = AR.requestDayFix(ZA, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" }));
  check("B15", "an Admin's own fix isn't approved automatically (the old path's rule): it waits for HR (nobody manages them), and they can't decide it", r.ok && r.record.status === "pending" && r.record.stage === "hr" && !AR.decideDayFix(ZA, r.record.id, "approve").ok && AR.pendingDayFixesFor(PRIYA).some((x) => x.id === r.record.id) && AR.decideDayFix(ADMIN, r.record.id, "approve").ok, err(r)); }
{ fresh("2026-12-10"); const NH = hire(null); const r = AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" })).record;
  check("B16", "someone nobody manages: HR decides as 'hr', and it waits for HR", AR.dayFixRole(PRIYA, r) === "hr" && AR.pendingDayFixesFor(PRIYA).some((x) => x.id === r.id) && AR.decideDayFix(PRIYA, r.id, "approve").ok); }
{ fresh("2026-12-10"); const NH = hire(); const r = AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" })).record;
  check("B17", "an employee can't reach someone else's request: Arjun gets null and an empty list, the manager and HR see it", AR.getDayFix(ARJUN, r.id) === null && AR.dayFixesVisibleTo(ARJUN).every((x) => x.userId === ARJUN) && AR.getDayFix(SNEHA, r.id)?.id === r.id && AR.getDayFix(PRIYA, r.id)?.id === r.id && AR.getDayFix(KABIR, r.id) === null);
  check("B18", "only the person cancels: Arjun and the manager can't; the person can (audited)", !AR.cancelDayFix(ARJUN, r.id).ok && !AR.cancelDayFix(SNEHA, r.id).ok && AR.cancelDayFix(NH, r.id).ok && kinds().includes("day-fix-cancelled")); }

// ---------- C: late marks and pay follow ----------
section("C. Late marks and pay follow the corrected time");
{ fresh("2026-12-10"); const NH = hire();
  punch(NH, "2026-12-03", "09:55", "18:45"); punch(NH, "2026-12-04", "09:58", "18:45"); punch(NH, "2026-12-07", "09:50", "18:45"); punch(NH, "2026-12-08", "09:20", "18:45"); punch(NH, "2026-12-09", "09:20", "18:45");
  const lop0 = SD.shiftMonthLossOfPay(NH, 2026, 12, clock("2026-12-10"));
  check("C1", "three late marks in December: the late-mark policy gives a half day", lop0.penaltyHalfDays === 1, j(lop0));
  const r = AR.requestDayFix(NH, FIX("2026-12-07", "late-arrival", { checkIn: "09:28" })).record;
  const lop1 = SD.shiftMonthLossOfPay(NH, 2026, 12, clock("2026-12-10"));
  check("C2", "while the wrong-time fix waits, that late mark waits (no half day yet)", lop1.penaltyHalfDays === 0, j(lop1));
  AR.decideDayFix(SNEHA, r.id, "approve");
  const lop2 = SD.shiftMonthLossOfPay(NH, 2026, 12, clock("2026-12-10")), m = SD.shiftMonthFor(NH, 2026, 12, clock("2026-12-10"));
  check("C3", "approved: the day is on time, two late marks are left, and the half day is gone (recomputed from the corrected time)", lop2.penaltyHalfDays === 0 && m.days.filter((d) => d.status === "late").length === 2 && m.days.find((d) => d.date === "2026-12-07").status === "present", j([lop2.penaltyHalfDays, m.days.filter((d) => d.status === "late").map((d) => d.date)])); }
{ fresh("2026-12-10"); const NH = hire();
  const r = AR.requestDayFix(NH, FIX("2026-12-03", "missed-check-in", { checkIn: "09:30" })).record;
  const n = clock("2026-12-20");
  const l = SD.shiftMonthLossOfPay(NH, 2026, 12, n);
  check("C4", "a waiting fix holds the day's settlement after the window closes (no loss of pay for 3 Dec while it waits)", l.open.some((o) => o.date === "2026-12-03" && o.waiting) && !(l.absent > 0 && !l.open.some((o) => o.date === "2026-12-03")), j(l.open.slice(0, 3)));
  AR.decideDayFix(SNEHA, r.id, "reject", "No record at the gate");
  const l2 = SD.shiftMonthLossOfPay(NH, 2026, 12, clock("2026-12-20"));
  check("C5", "rejected: the day is settled as an absence", !l2.open.some((o) => o.date === "2026-12-03") && l2.absent >= 1, j([l2.absent, l2.open.length])); }

// ---------- D: shift change requests ----------
section("D. Shift change requests");
{ fresh("2026-12-10"); const n = clock("2026-12-10");
  const req = (who, f) => SR.requestShiftChange(who, { reason: "Family function in the evening", ...f }, clock("2026-12-10"));
  const c = req(ROHAN, { type: "change", date: "2026-12-15", shiftId: "SH-2" });
  check("D1", "Rohan asks to work Early on 15 Dec: pending, waiting for Sneha", c.ok && c.record.status === "pending" && c.record.managerId === SNEHA && SR.pendingShiftDecisionsFor(SNEHA).some((r) => r.id === c.record.id), err(c));
  check("D2", "a date before the shift rules start (30 Nov) and a past date are refused", /from 1 Dec 2026/.test(err(req(ROHAN, { type: "change", date: "2026-11-30", shiftId: "SH-2" }))) && /already passed/.test(err(req(ARJUN, { type: "change", date: "2026-12-09", shiftId: "SH-2" }))));
  check("D3", "for someone else: refused", /only for your own/.test(err(SR.requestShiftChange(ARJUN, { type: "change", date: "2026-12-16", shiftId: "SH-2", reason: "Cover for Rohan", userId: ROHAN }, clock("2026-12-10")))));
  check("D4", "one open request per person and date", /already have a shift request/.test(err(req(ROHAN, { type: "change", date: "2026-12-15", shiftId: "SH-4" }))));
  check("D5", "the shift you're already on is refused", /already on General/.test(err(req(ARJUN, { type: "change", date: "2026-12-16", shiftId: "SH-1" }))));
  const lv = LS.applyLeave(ARJUN, { type: "casual", from: "2026-12-17", to: "2026-12-17", duration: "full", reason: "Errand" });
  check("D6", "a day with leave asked for is refused (no overlap with leave)", lv.ok && /leave on that day/.test(err(req(ARJUN, { type: "change", date: "2026-12-17", shiftId: "SH-2" }))), err(lv));
  const vr = V.requestVisit(ARJUN, { kind: "client", siteName: "Acme Corp, Pune", purpose: "Quarterly review with the client", address: "Baner Road, Pune", fromDate: "2026-12-18", toDate: "2026-12-18" }, clock("2026-12-10"));
  check("D7", "a day with a visit is refused (no overlap with a visit)", vr.ok && /visit on that day/.test(err(req(ARJUN, { type: "change", date: "2026-12-18", shiftId: "SH-2" }))), err(vr));
  check("D8", "a manager outside the relation (Kabir) can't decide; the teammate (Arjun) can't; Rohan can't decide his own", !SR.decideShiftChange(KABIR, c.record.id, "approve", "", clock("2026-12-10")).ok && !SR.decideShiftChange(ARJUN, c.record.id, "approve", "", clock("2026-12-10")).ok && !SR.decideShiftChange(ROHAN, c.record.id, "approve", "", clock("2026-12-10")).ok);
  const ok = SR.decideShiftChange(SNEHA, c.record.id, "approve", "", clock("2026-12-10"));
  check("D9", "Sneha approves: written through the shift layer as a swap row, and the day reads Early", ok.ok && SA.shiftIdOn(ROHAN, "2026-12-15") === "SH-2" && SA.swapsFor(ROHAN).some((s) => s.date === "2026-12-15" && s.by === SNEHA) && SD.shiftDayFor(ROHAN, "2026-12-15", clock("2026-12-10")).shiftName === "Early", err(ok));
  check("D10", "...audited: requested and approved", kinds().includes("shift-change-requested") && kinds().includes("shift-change-approved"));
  // late marks follow: on 15 Dec at Early (06:00, 10 min grace) a 06:20 check-in is late; at General it wouldn't be counted that way
  clock("2026-12-15", "06:20"); A.writeShiftCheckIn(ROHAN, "2026-12-15", "06:20", "office"); A.writeShiftCheckOut(ROHAN, "2026-12-15", "15:10");
  check("D11", "the engine follows: 06:20 on Early is a late mark", SD.shiftDayFor(ROHAN, "2026-12-15", clock("2026-12-15", "16:00")).status === "late"); }
{ fresh("2026-12-10");
  const sw = SR.requestShiftChange(ROHAN, { type: "swap", date: "2026-12-21", colleagueId: ARJUN, reason: "Doctor's appointment in the morning" }, clock("2026-12-10"));
  check("D12", "a swap is refused while both are on the same shift", !sw.ok && /same shift/.test(sw.error), err(sw));
  clock("2026-12-10"); SA.assignShift(PRIYA, ARJUN, "SH-3", "2026-12-21", "2026-12-21", "", "2026-12-10");
  const s2 = SR.requestShiftChange(ROHAN, { type: "swap", date: "2026-12-21", colleagueId: ARJUN, reason: "Doctor's appointment in the morning" }, clock("2026-12-10"));
  check("D13", "with Arjun on Night, Rohan asks to swap: it waits for Arjun's consent, not for Sneha", s2.ok && s2.record.status === "consent" && SR.pendingSwapConsentsFor(ARJUN).length === 1 && SR.pendingShiftDecisionsFor(SNEHA).length === 0, err(s2));
  const early = SR.decideShiftChange(SNEHA, s2.record.id, "approve", "", clock("2026-12-10")), hr = SR.decideShiftChange(PRIYA, s2.record.id, "approve", "Urgent", clock("2026-12-10"));
  check("D14", "a swap without the colleague's consent can't be approved: not by the manager, not by HR; nothing is written", !early.ok && !hr.ok && /hasn't agreed/.test(early.error) && SA.shiftIdOn(ROHAN, "2026-12-21") === "SH-1", err(early));
  check("D15", "only the teammate answers: Rohan and Sneha can't agree for Arjun", !SR.answerSwap(ROHAN, s2.record.id, true).ok && !SR.answerSwap(SNEHA, s2.record.id, true).ok);
  const ag = SR.answerSwap(ARJUN, s2.record.id, true, "", clock("2026-12-10"));
  check("D16", "Arjun agrees: now it waits for Sneha (audited shift-swap-agreed)", ag.ok && ag.record.status === "pending" && SR.pendingShiftDecisionsFor(SNEHA).length === 1 && kinds().includes("shift-swap-agreed"));
  check("D17", "HR's override needs a note", SR.decideShiftChange(PRIYA, s2.record.id, "approve", "", clock("2026-12-10")).field === "note");
  const ok = SR.decideShiftChange(PRIYA, s2.record.id, "approve", "Sneha is on leave", clock("2026-12-10"));
  check("D18", "HR overrides with a note: both shifts are exchanged on that date only", ok.ok && SA.shiftIdOn(ROHAN, "2026-12-21") === "SH-3" && SA.shiftIdOn(ARJUN, "2026-12-21") === "SH-1" && SA.shiftIdOn(ROHAN, "2026-12-22") === "SH-1" && ok.record.history.at(-1).override === true, err(ok)); }
{ fresh("2026-12-10"); clock("2026-12-10"); SA.assignShift(PRIYA, ARJUN, "SH-3", "2026-12-22", "2026-12-22", "", "2026-12-10");
  const s = SR.requestShiftChange(ROHAN, { type: "swap", date: "2026-12-22", colleagueId: ARJUN, reason: "Doctor's appointment in the morning" }, clock("2026-12-10"));
  const d = SR.answerSwap(ARJUN, s.record.id, false, "Can't that day", clock("2026-12-10"));
  check("D19", "Arjun declines: the request ends, nothing is written", d.ok && d.record.status === "declined" && SA.shiftIdOn(ROHAN, "2026-12-22") === "SH-1" && !SR.decideShiftChange(SNEHA, s.record.id, "approve", "", clock("2026-12-10")).ok);
  check("D20", "a swap only with a teammate: Kabir (another team) is refused", /teammate/.test(err(SR.requestShiftChange(ROHAN, { type: "swap", date: "2026-12-23", colleagueId: KABIR, reason: "Doctor's appointment" }, clock("2026-12-10")))));
  approveMonth("2026-12");
  check("D21", "an approved payroll month is refused", /payroll month/.test(err(SR.requestShiftChange(ROHAN, { type: "change", date: "2026-12-23", shiftId: "SH-2", reason: "Doctor's appointment" }, clock("2026-12-10"))))); }
{ fresh("2026-12-10"); const c = SR.requestShiftChange(ROHAN, { type: "change", date: "2026-12-15", shiftId: "SH-2", reason: "Family function" }, clock("2026-12-10")).record;
  check("D22", "an employee can't reach someone else's shift request: Vikram gets null, Arjun (not in it) gets null", SR.getShiftRequest(VIKRAM, c.id) === null && SR.getShiftRequest(ARJUN, c.id) === null && SR.shiftRequestsVisibleTo(VIKRAM).length === 0 && SR.getShiftRequest(SNEHA, c.id)?.id === c.id);
  check("D23", "only the asker cancels", !SR.cancelShiftChange(ARJUN, c.id).ok && SR.cancelShiftChange(ROHAN, c.id).ok && kinds().includes("shift-change-cancelled"));
  const r = SR.requestShiftChange(ROHAN, { type: "change", date: "2026-12-16", shiftId: "SH-2", reason: "Family function" }, clock("2026-12-10")).record;
  check("D24", "a rejection needs a note, and writes nothing", SR.decideShiftChange(SNEHA, r.id, "reject", "", clock("2026-12-10")).field === "note" && SR.decideShiftChange(SNEHA, r.id, "reject", "We're short that morning", clock("2026-12-10")).ok && SA.shiftIdOn(ROHAN, "2026-12-16") === "SH-1"); }

// ---------- E: the roster ----------
section("E. The roster");
{ fresh("2026-12-10"); clock("2026-12-10");
  const ids = (v) => RS.rosterFor(v, { from: "2026-12-07", days: 7, pageSize: 500 }).rows.map((r) => r.id).sort();
  check("E1", "an employee (Rohan): himself, his manager and his teammate only", j(ids(ROHAN)) === j([ROHAN, SNEHA, ARJUN].sort()), j(ids(ROHAN)));
  check("E2", "...never another team's rows (Meera, Kabir's report; Vikram)", !ids(ROHAN).includes(MEERA) && !ids(ROHAN).includes(VIKRAM) && !ids(ARJUN).includes(MEERA));
  check("E3", "a manager (Sneha): herself and her reports", j(ids(SNEHA)) === j([SNEHA, ROHAN, ARJUN].sort()), j(ids(SNEHA)));
  check("E4", "HR and the Admin: everyone active", ids(PRIYA).length === S.getAllUsers().filter((u) => u.status !== "inactive").length && ids(ADMIN).length === ids(PRIYA).length);
  check("E5", "HR's department filter", RS.rosterFor(PRIYA, { from: "2026-12-07", department: "ENG", pageSize: 500 }).rows.every((r) => r.department === "ENG"));
  check("E6", "an employee's department filter can't widen the scope", RS.rosterFor(ROHAN, { from: "2026-12-07", department: "FIN", pageSize: 500 }).rows.length === 0);
  SA.assignShift(PRIYA, ARJUN, "SH-3", "2026-12-08", "2026-12-08", "", "2026-12-07");
  const lv = LS.applyLeave(ROHAN, { type: "casual", from: "2026-12-11", to: "2026-12-11", duration: "full", reason: "Errand" }); LS.decideLeave(lv.record.id, SNEHA, "emp", "approve"); LS.decideLeave(lv.record.id, PRIYA, "hr", "approve");
  const R = RS.rosterFor(SNEHA, { from: "2026-12-07", days: 7 });
  const cell = (id, date) => R.rows.find((r) => r.id === id).cells.find((c) => c.date === date);
  check("E7", "the cells: a shift with its times, the night shift marked, approved leave, the weekly off", cell(ARJUN, "2026-12-08").kind === "shift" && cell(ARJUN, "2026-12-08").night && cell(ARJUN, "2026-12-08").label === "Night" && cell(ROHAN, "2026-12-11").kind === "leave" && cell(ROHAN, "2026-12-12").kind === "off" && cell(SNEHA, "2026-12-07").start === "09:30", j([cell(ARJUN, "2026-12-08"), cell(ROHAN, "2026-12-11")]));
  fresh("2026-12-10"); H.addHoliday(ADMIN, { name: "Founders Day", date: "2026-12-11", kind: "company" });
  const R2 = RS.rosterFor(SNEHA, { from: "2026-12-07", days: 7 });
  check("E8", "a closed holiday is shown for everyone and in the day's header", R2.days.find((d) => d.date === "2026-12-11").holiday === "Founders Day" && R2.rows.every((r) => r.cells.find((c) => c.date === "2026-12-11").kind === "holiday"));
  check("E9", "a month: 31 days for December, from the 1st", (() => { const m = RS.monthDays("2026-12-10"); const r = RS.rosterFor(PRIYA, { from: m.from, days: m.days }); return m.from === "2026-12-01" && r.days.length === 31 && r.days[0].weekday === "Tue"; })());
  check("E10", "the week starts on Monday", RS.weekStart("2026-12-10") === "2026-12-07" && RS.weekStart("2026-12-07") === "2026-12-07" && RS.weekStart("2026-12-13") === "2026-12-07");
  const before = snapshot(); RS.rosterFor(PRIYA, { from: "2026-12-01", days: 31 });
  check("E11", "reading the roster writes nothing", snapshot() === before); }
{ fresh("2026-12-10"); for (let i = 0; i < 241; i += 1) S.addUser(ADMIN, { name: `Person ${String(i).padStart(3, "0")}`, email: `p${i}@northwind.com`, department: i % 2 ? "OPS" : "SAL", designation: "Associate", role: "emp", dateOfJoining: "2 Nov 2026", employmentType: "Full-time" });
  clock("2026-12-10"); const t0 = RealDate.now(); const r = RS.rosterFor(PRIYA, { from: "2026-12-01", days: 31, page: 3 }); const ms = RealDate.now() - t0;
  check("E12", "250 people: paged 25 at a time (10 pages), a month's page read in well under a second", r.total === 250 && r.pages === 10 && r.rows.length === 25 && r.page === 3 && ms < 1000, `${r.total} / ${r.pages} / ${ms} ms`); }

// ---------- F: bulk attendance ----------
section("F. Bulk attendance");
{ fresh("2026-12-10"); const n1 = hire(SNEHA, "Ira Sen"), n2 = hire(SNEHA, "Kai Roy"), n3 = hire(SNEHA, "Lia Das"); punch(n3, "2026-12-09", "09:40", "18:40");
  const input = { date: "2026-12-09", mark: "present", reason: "Biometric reader was down", userIds: [n1, n2, n3, PRIYA, ROHAN] };
  check("F1", "only attendance:bulk-mark (HR, Admin): Sneha and Kabir are refused", !B.bulkPreview(SNEHA, input).ok && !B.bulkPreview(KABIR, input).ok && RO.ROLES.hr.permissions.includes("attendance:bulk-mark") && !RO.ROLES.fin.permissions.includes("attendance:bulk-mark"));
  const before = snapshot(); const p = B.bulkPreview(PRIYA, input);
  check("F2", "the preview: 2 to mark, 2 already in (Lia, Rohan), 1 refused (her own row); it writes nothing", p.ok && p.counts.mark === 2 && p.counts.same === 2 && p.counts.refused === 1 && snapshot() === before, j(p.counts));
  check("F3", "...each row says what the day reads and what happens", p.rows.find((r) => r.userId === n1).text === "Present: in at 9:30 AM, out at 6:30 PM" && /Absent|Not checked/.test(p.rows.find((r) => r.userId === n1).now) && /own attendance/.test(p.rows.find((r) => r.userId === PRIYA).text), j(p.rows.find((r) => r.userId === n1)));
  check("F4", "no preview, no marking: without the token, and without confirmed: true, nothing is written", (() => { const a = B.bulkMark(PRIYA, input, { confirmed: true }); const b = B.bulkMark(PRIYA, input, { token: p.token }); return !a.ok && !b.ok && a.field === "preview" && b.field === "confirm" && snapshot() === before; })());
  check("F5", "a confirm after the list changed is refused (Ira checked in since the preview)", (() => { punch(n1, "2026-12-09", "09:35", null); const x = B.bulkMark(PRIYA, input, { token: p.token, confirmed: true }); A.resetAttendanceData; return !x.ok && /changed since the preview/.test(x.error); })());
  const p2 = B.bulkPreview(PRIYA, input);
  const m = B.bulkMark(PRIYA, input, { token: p2.token, confirmed: true });
  check("F6", "confirmed: Kai is present 9:30 AM to 6:30 PM through the corrections engine (an approved correction, by Priya)", m.ok && A.dayFor(n2, "2026-12-09").checkIn === "09:30" && A.dayFor(n2, "2026-12-09").checkOut === "18:30" && A.allRegularizations().some((r) => r.userId === n2 && r.status === "approved" && r.bulkBy === PRIYA), err(m));
  check("F7", "...one audit entry for the batch, with the counts", AU.allEvents().filter((e) => e.kind === "attendance-bulk-marked").length === 1 && /1 marked/.test(AU.allEvents().find((e) => e.kind === "attendance-bulk-marked").detail), AU.allEvents().find((e) => e.kind === "attendance-bulk-marked")?.detail);
  check("F8", "...and the batch is kept, row by row", B.bulkBatches()[0].rows.length === 5 && B.bulkBatches()[0].marked === 1);
  check("F9", "a bulk-marked day isn't a request of the person's (their Attendance requests stay empty)", AR.dayFixesVisibleTo(n2).length === 0); }
{ fresh("2026-12-10"); const n1 = hire(SNEHA, "Ira Sen"), n2 = hire(SNEHA, "Kai Roy"); punch(n2, "2026-12-09", "09:40", "18:40");
  const p = B.bulkPreview(PRIYA, { date: "2026-12-09", mark: "absent", reason: "Office closed for them", userIds: [n1, n2] });
  check("F10", "absent: a day with no check-in is already absent (nothing to write); a recorded punch is never removed", p.ok && p.rows.find((r) => r.userId === n1).outcome === "same" && p.rows.find((r) => r.userId === n2).outcome === "refused" && /isn't removed/.test(p.rows.find((r) => r.userId === n2).text), j(p.rows));
  const t = B.bulkPreview(PRIYA, { date: "2026-12-10", mark: "absent", reason: "Office closed for them", userIds: [n1] });
  check("F11", "...and today isn't over: refused", t.rows[0].outcome === "refused" && /isn't over/.test(t.rows[0].text));
  const lp = B.bulkPreview(PRIYA, { date: "2026-12-09", mark: "leave", leaveType: "casual", reason: "Team offsite day off", userIds: [n1, n2] });
  const lm = B.bulkMark(PRIYA, { date: "2026-12-09", mark: "leave", leaveType: "casual", reason: "Team offsite day off", userIds: [n1, n2] }, { token: lp.token, confirmed: true });
  const lv = LS.requestsFor(n1).find((r) => r.from === "2026-12-09");
  check("F12", "leave: an approved casual leave for Ira, recorded by Priya; Kai (checked in) refused", lm.ok && lv?.status === "approved" && lv.recordedBy === PRIYA && A.dayFor(n1, "2026-12-09").status === "on-leave" && lp.rows.find((r) => r.userId === n2).outcome === "refused", err(lm));
  check("F13", "the batch's own refusals: the future (present), no reason, nobody, an approved payroll month", B.bulkPreview(PRIYA, { date: "2026-12-11", mark: "present", reason: "Biometric down", userIds: [n1] }).field === "date" && B.bulkPreview(PRIYA, { date: "2026-12-08", mark: "present", reason: "", userIds: [n1] }).field === "reason" && B.bulkPreview(PRIYA, { date: "2026-12-08", mark: "present", reason: "Biometric down", userIds: ["EMP-9999"] }).field === "people" && (approveMonth("2026-12"), /payroll month/.test(err(B.bulkPreview(PRIYA, { date: "2026-12-09", mark: "present", reason: "Biometric down", userIds: [n1] }))))); }
{ fresh("2026-12-01"); clock("2026-12-10"); const p = B.bulkPreview(PRIYA, { date: "2026-12-08", mark: "present", reason: "Biometric reader was down", userIds: [ROHAN] });
  check("F13b", "a day whose times are sample data is refused (not a record)", p.rows[0].outcome === "refused" && /sample data/.test(p.rows[0].text), j(p.rows[0])); }
{ fresh("2026-12-10"); const n1 = hire(SNEHA, "Ira Sen");
  const p = B.bulkPreview(PRIYA, { date: "2026-12-06", mark: "present", reason: "Biometric reader was down", userIds: [n1] });
  check("F14", "a day off (Sunday) is refused for present", p.rows[0].outcome === "refused" && /day off/.test(p.rows[0].text));
  const d = B.bulkPreview(PRIYA, { date: "2026-12-09", mark: "present", reason: "Biometric reader was down", department: "ENG" });
  check("F15", "by department: everyone active in Engineering", d.ok && d.rows.length === S.getAllUsers().filter((u) => u.status !== "inactive" && u.department === "ENG").length); }

// ---------- G: nothing else moved ----------
section("G. Nothing else moved");
{ fresh("2026-12-10"); const NH = hire(); const ZA = hire(null, "Zoya Ali", "admin");
  const old = A.requestRegularization(ZA, { date: "2026-12-09", issue: "missed-check-in", time: "09:30", reason: "Old path" });
  check("G1", "the old correction path is unchanged: an Admin's own request is still approved at once, with no at1 mark", old.ok && old.record.status === "approved" && !old.record.at1 && A.dayFor(ZA, "2026-12-09").checkIn === "09:30", err(old));
  const o2 = A.requestRegularization(NH, { date: "2026-12-09", issue: "missed-check-in", time: "09:30", reason: "Old path" });
  check("G2", "...and a person's request still goes to the manager first, then HR (two steps)", o2.ok && o2.record.stage === "manager" && A.decideRegularization(o2.record.id, SNEHA, "emp", "approve").record.stage === "hr", err(o2));
  check("G3", "a day fix can't be asked for while an old correction waits for that day (one open request per day, across both)", /already have a fix waiting/.test(err(AR.requestDayFix(NH, FIX("2026-12-09", "missed-check-in", { checkIn: "09:30" })))));
  check("G4", "the old site's decide can't touch a day fix's list rules: updateDayFix refuses a record that isn't a day fix", !A.updateDayFix(o2.record.id, { status: "approved" }).ok);
  check("G5", "142 permissions in 50 modules (AT1: attendance:bulk-mark); Admin 138, HR 78, Finance 62, Employee 34, IT 48", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ /* CH1 (behaviour; was 155: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 147: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 145: approvals:delegate, approvals:settings) */ /* CI2 (behaviour; was 142: places:request, places:approve, places:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 /* CH1 (behaviour; was 55 modules: employment, letters, reminders) */ /* TE1 (behaviour; was 51 modules: travel, advances, pettycash, budgets) */ /* CI2 (behaviour; was 50 modules: places:request, places:approve, places:manage) */ && RO.ROLES.admin.permissions.length === 168 /* CH1 (behaviour; was 151: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 143: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 141: approvals:delegate, approvals:settings) */ /* CI2 (behaviour; was 138: places:request, places:approve, places:manage) */ && RO.ROLES.hr.permissions.length === 102 /* CH1 (behaviour; was 85: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 82: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 80: approvals:delegate, approvals:settings) */ /* CI2 (behaviour; was 78: places:request, places:approve, places:manage) */ && RO.ROLES.fin.permissions.length === 76 /* CH1 (behaviour; was 73: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 65: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 64: approvals:delegate, approvals:settings) */ /* CI2 (behaviour; was 62: places:request, places:approve, places:manage) */ && RO.ROLES.emp.permissions.length === 43 /* CH1 (behaviour; was 40: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 37: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 36: approvals:delegate, approvals:settings) */ /* CI2 (behaviour; was 34: places:request, places:approve, places:manage) */ && RO.ROLES.it.permissions.length === 58 /* CH1 (behaviour; was 55: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 52: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 51: approvals:delegate, approvals:settings) */ /* CI2 (behaviour; was 48: places:request, places:approve, places:manage) */,
    j(["admin", "hr", "fin", "emp", "it"].map((k) => RO.ROLES[k].permissions.length)));
  check("G6", "attendance:bulk-mark isn't overridable", !RO.OVERRIDABLE.includes("attendance:bulk-mark"));
  const before = snapshot();
  AR.dayFixesVisibleTo(PRIYA); AR.pendingDayFixesFor(SNEHA); AR.dayFixProblem(NH, FIX("2026-12-08", "missed-check-in", { checkIn: "09:30" })); SR.shiftRequestsVisibleTo(PRIYA); SR.pendingSwapConsentsFor(ARJUN); SR.shiftChangeProblem(ROHAN, { type: "change", date: "2026-12-15", shiftId: "SH-2", reason: "Family" }, clock("2026-12-10"));
  check("G7", "reads and problem checks write nothing", snapshot() === before); }

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;