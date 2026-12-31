// usage: node rs1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// RS1: regional shifts and overtime (docs/regional-shifts.md).
//   P  no new permission (160 in 58 modules); the audit kind region-settings-changed
//   A  the shift-day: a night shift's check-in at 22:05 and check-out at 06:58 the next morning are ONE day (the start date) through the
//      dashboard's own punch functions; late on the first check-in; the gaps between sessions are not worked; "Forgot to check out" after
//      the longest session (16 h), read time only; a check-in into the next shift-day's window while the night is still open is refused
//      (check out first), and allowed once it is closed; a flag never blocks a check-in; a day shift reads as before
//   B  region packs: nothing stored until HR changes something; the built-in packs are never written; an office with no pack is India;
//      the office on a date (Work location, else the check-in office); HR only; audited; checks on every number; Reset to default
//   C  the overtime engine: India / UK / US, the minimum, the US weekly threshold, the kinds and rates, approved minutes only from an
//      approved request, the flags (rest, break, daily and weekly maximum, forgot), reads that write nothing
// Every clock is office (India) time, set as an instant, so the dates are the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const clock = (date, hm = "10:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; };
clock("2026-11-20");

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const A = await import("./js/data/attendance-store.js");
const AU = await import("./js/data/audit-trail.js");
const OF = await import("./js/data/offices-store.js");
const AS = await import("./js/data/shift-assignments.js");
const SH = await import("./js/data/shifts-store.js");
const EN = await import("./js/data/shift-engine.js");
const SD = await import("./js/data/shift-days.js");
const DS = await import("./js/data/day-sessions.js");
const CI = await import("./js/data/check-in.js");
const OTS = await import("./js/data/overtime-store.js");
const RS = await import("./js/data/region-settings.js");
const OT = await import("./js/data/overtime.js");
const LS = await import("./js/data/locations-store.js");   // RD2-D (setup): each person's office point
const DP = await import("./js/data/direct-punch.js");      // RD2-D (setup): a check-out after the shift's end, as an approved fix leaves it

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ARJUN = "EMP-1105";
const T0 = "2026-11-20";
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const snapshot = () => j([...mem.entries()].sort());
const kinds = () => (box("audit-trail")?.events ?? []).map((e) => e.kind);
const at = (date, t) => ({ date, minutes: EN.toMin(t) });
const now = (date, t) => { clock(date, t); return at(date, t); };
// RD2-D (setup): a punch needs a location inside the office now (was null); a check-out after the shift's end is refused on the dashboard,
// so the days that run past it (overtime) get that check-out as an approved fix leaves it (fixOut: the direct punch, no window)
const AT = (id) => { const p = LS.placesFor(id)[0]; return { lat: p.lat + 0.0001, lng: p.lng + 0.0001, accuracyM: 20 }; };
const punchIn = (id, date, t) => CI.checkInFrom(id, { kind: "place" }, AT(id), now(date, t));
const punchOut = (id, date, t) => CI.checkOutNow(id, AT(id), now(date, t));
const fixOut = (id, date, t) => DP.checkOutDirect(id, undefined, now(date, t));

// ---------- fixtures ----------
A.monthFor(AARAV, 2026, 11);   // the attendance seed, made on 20 Nov 2026
const mk = (name, email) => { const r = S.addUser(AARAV, { name, email, department: "ENG", designation: "Software Engineer", role: "emp", dateOfJoining: "2 Nov 2026" }); return r.record?.id ?? r.user?.id ?? S.getAllUsers().find((u) => u.name === name)?.id; };
const NEEL = mk("Neel Shah", "neel.shah@northwind.com");
const TARA = mk("Tara Bose", "tara.bose@northwind.com");
AS.assignShift(PRIYA, NEEL, "SH-3", "2026-12-01", null, "Night desk", T0);
const LON = OF.createOffice(AARAV, { name: "London office", type: "branch", address: "1 King Street, London", state: "Delhi", lat: 51.5072, lng: -0.1276 }).record?.id;
const AUS = OF.createOffice(AARAV, { name: "Austin office", type: "branch", address: "500 Congress Ave, Austin", state: "Delhi", lat: 30.2672, lng: -97.7431 }).record?.id;
OF.setEmployeeOffice(AARAV, TARA, LON);   // Tara checks in at London (the office she works from)
const neelLoc = S.updateUser(AARAV, NEEL, { location: "Austin office" });   // Neel's Work location names Austin (his check-in office stays the head office)

// ---------- P ----------
section("P  no new permission; the audit kind");
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("P1", "still 173 permissions in 67 modules: Admin 168, HR 102, Finance 76, Employee 43, IT 58", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j([PM.ALL_PERMISSIONS.length, counts]));
check("P2", "the audit kind region-settings-changed exists with a label", AU.AUDIT_KINDS.includes("region-settings-changed") && AU.AUDIT_LABEL["region-settings-changed"] === "Region and overtime rules changed");
check("P3", "the fixtures: Neel on Night from 1 Dec, two offices, Tara at London, Neel's Work location Austin", Boolean(NEEL && TARA && LON && AUS) && AS.shiftIdOn(NEEL, "2026-12-10") === "SH-3" && OF.officeIdOf(TARA) === LON && neelLoc.ok && S.getUser(NEEL).location === "Austin office", j([NEEL, TARA, LON, AUS, neelLoc.error]));

// ---------- B ----------
section("B  region packs (data/region-settings.js)");
const s0 = snapshot();
const r0 = RS.regionSettingsRead();
check("B1", "nothing stored: every read stores nothing; three packs India, UK, US; the longest session 16 h", box("region-settings") === null && (RS.packOn(TARA, "2026-12-10"), RS.allPacks(), RS.maxSessionMin(), snapshot() === s0) && j(r0.packs.map((p) => [p.id, p.name, p.edited])) === j([["india", "India", false], ["uk", "UK", false], ["us", "US", false]]) && r0.maxSessionMin === 960);
check("B2", "the defaults: India Sunday off, after the shift's length, 30 min, 2.0 x3, 48 h; UK Sat+Sun, 11 h rest, 20 min after 6 h, 1.0 x3; US 40 h weekly, 1.5 / 1.5 / 1.0",
  j(RS.packOf("india").weeklyOff) === j([0]) && RS.packOf("india").dailyOtAfterMin === null && RS.packOf("india").minOtMin === 30 && j(RS.packOf("india").otRate) === j({ weekday: 2, weeklyOff: 2, holiday: 2 }) && RS.packOf("india").weeklyMaxMin === 2880
  && j(RS.packOf("uk").weeklyOff) === j([0, 6]) && RS.packOf("uk").dailyRestMin === 660 && RS.packOf("uk").breakAfterMin === 360 && RS.packOf("uk").breakMin === 20 && j(RS.packOf("uk").otRate) === j({ weekday: 1, weeklyOff: 1, holiday: 1 })
  && RS.packOf("us").weeklyOtAfterMin === 2400 && RS.packOf("us").dailyOtAfterMin === null && j(RS.packOf("us").otRate) === j({ weekday: 1.5, weeklyOff: 1.5, holiday: 1 }));
check("B3", "an office with no pack is India (the head office, a new branch, an unknown id)", RS.officePack("OFF-1") === "india" && RS.officePack(LON) === "india" && RS.officePack("OFF-99") === "india" && RS.packOn(ARJUN, "2026-12-10").id === "india");
check("B4", "the office on a date: Neel's Work location names Austin (his check-in office is the head office); Tara's check-in office is London; Arjun's Work location names no office, so his check-in office (head)",
  RS.officeOn(NEEL, "2026-12-10") === AUS && OF.officeIdOf(NEEL) === "OFF-1" && RS.officeOn(TARA, "2026-12-10") === LON && RS.officeOn(ARJUN, "2026-12-10") === "OFF-1", j([RS.officeOn(NEEL, "2026-12-10"), RS.officeOn(TARA, "2026-12-10"), RS.officeOn(ARJUN, "2026-12-10")]));
check("B5", "an Employee and Finance can't change the rules; nothing is stored", !RS.setOfficePack(TARA, LON, "uk").ok && !RS.setOfficePack(KABIR, LON, "uk").ok && !RS.setPack(ARJUN, "uk", { minOtMin: 15 }).ok && box("region-settings") === null);
const ev0 = kinds().length;
const lon = RS.setOfficePack(PRIYA, LON, "uk");
check("B6", "HR sets London to the UK rules: only that is stored (no pack written), audited once", lon.ok && j(box("region-settings").offices) === j({ [LON]: "uk" }) && j(box("region-settings").packs) === j({}) && box("region-settings").setBy === PRIYA && kinds().length === ev0 + 1 && kinds().at(-1) === "region-settings-changed" && RS.packOn(TARA, "2026-12-10").id === "uk");
check("B7", "setting it again changes nothing (no second audit event); an unknown office or region is refused", RS.setOfficePack(PRIYA, LON, "uk").ok && kinds().length === ev0 + 1 && RS.setOfficePack(PRIYA, "OFF-99", "uk").field === "office" && RS.setOfficePack(PRIYA, LON, "mars").field === "pack");
const same = RS.setPack(PRIYA, "uk", { ...RS.packDefault("uk") });
check("B8", "saving a pack equal to its default writes nothing of it (the built-in packs are never stored)", same.ok && j(box("region-settings").packs) === j({}) && kinds().length === ev0 + 1);
const ed = RS.setPack(AARAV, "uk", { minOtMin: 15, otRate: { weekday: 1.25 } });
check("B9", "the Admin edits UK (15 min, weekday 1.25): only the UK pack is stored, whole, and reads back; audited", ed.ok && Object.keys(box("region-settings").packs).join() === "uk" && box("region-settings").packs.uk.minOtMin === 15 && box("region-settings").packs.uk.otRate.weekday === 1.25 && RS.packOf("uk").minOtMin === 15 && RS.allPacks().find((p) => p.id === "uk").edited && kinds().length === ev0 + 2);
const bad = (f) => RS.setPack(PRIYA, "india", f);
check("B10", "the checks: a rate under 1 or over 4, a part minute, a rest under an hour, a break with no length, a daily AND a weekly threshold, no working day, a short name",
  bad({ otRate: { weekday: 0.5 } }).field === "rate-weekday" && bad({ otRate: { holiday: 4.5 } }).field === "rate-holiday" && bad({ minOtMin: 12.5 }).field === "minOtMin" && bad({ dailyRestMin: 30 }).field === "dailyRestMin"
  && bad({ breakAfterMin: 360 }).field === "breakMin" && bad({ dailyOtAfterMin: 480, weeklyOtAfterMin: 2400 }).field === "weeklyOtAfterMin" && bad({ weeklyOff: [0, 1, 2, 3, 4, 5, 6] }).field === "weeklyOff" && bad({ name: "I" }).field === "name"
  && bad({ otRate: { weekday: 4 } }).ok && kinds().length === ev0 + 3, j([bad({ otRate: { weekday: 0.5 } }).field]));
const rs = RS.resetPack(PRIYA, "uk");
check("B11", "Reset to default removes the UK pack from storage (India's edit stays); audited", rs.ok && RS.packOf("uk").minOtMin === 30 && !("uk" in box("region-settings").packs) && "india" in box("region-settings").packs && kinds().length === ev0 + 4);
RS.resetPack(PRIYA, "india");
const back = RS.setOfficePack(PRIYA, LON, "india");
check("B12", "London back to India and no pack edited: the store is removed (the defaults again)", back.ok && box("region-settings") === null && RS.officePack(LON) === "india");
check("B13", "the longest session: 12 h stored as 720; 16 h (the default) removes it; 3 and 25 refused", RS.setMaxSessionHours(PRIYA, 12).ok && box("region-settings").maxSessionMin === 720 && RS.maxSessionMin() === 720 && RS.setMaxSessionHours(PRIYA, 16).ok && box("region-settings") === null && RS.setMaxSessionHours(PRIYA, 3).field === "hours" && RS.setMaxSessionHours(PRIYA, 25).field === "hours" && RS.setMaxSessionHours(TARA, 12).ok === false);
mem.set("officeos:region-settings", "{not json");
check("B14", "a damaged stored value reads as the defaults, never an error", RS.officePack(LON) === "india" && RS.maxSessionMin() === 960 && RS.packOf("uk").dailyRestMin === 660);
mem.delete("officeos:region-settings");

// ---------- A ----------
section("A  the shift-day (night shift by the dashboard's punch)");
const i1 = punchIn(NEEL, "2026-12-10", "22:05");
check("A1", "Thu 10 Dec 22:05: Neel checks in on the dashboard: the 10th's record", i1.ok && A.storedRecord(NEEL, "2026-12-10")?.checkIn === "22:05", j(i1));
const st = CI.punchStatus(NEEL, now("2026-12-11", "06:58"));
const o1 = punchOut(NEEL, "2026-12-11", "06:58");
check("A2", "Fri 11 Dec 06:58: the check-out closes the 10th's session; nothing is opened for the 11th", st.action === "check-out" && st.date === "2026-12-10" && o1.ok && A.storedRecord(NEEL, "2026-12-10").checkOut === "06:58" && A.storedRecord(NEEL, "2026-12-11") === null, j([st.action, st.date, o1.error]));
const d10 = SD.shiftDayFor(NEEL, "2026-12-10", at("2026-12-20", "10:00"));
check("A3", "the 10th reads as one day: present (22:05 is inside the grace), 8 h 23 worked after the 30 min break", d10.status === "present" && d10.minutesLate === 0 && d10.minutesWorked === 503, j([d10.status, d10.minutesLate, d10.minutesWorked]));
// the 11th: on time, a break 02:00-02:30, back until 08:10 next morning
punchIn(NEEL, "2026-12-11", "21:55"); punchOut(NEEL, "2026-12-12", "02:00");
const again = punchIn(NEEL, "2026-12-12", "02:30");
const late2 = punchOut(NEEL, "2026-12-12", "08:10");
check("A4a", "RD2-D: the dashboard refuses the check-out at 08:10 (the night shift ended at 07:00); the session stays open", !late2.ok && late2.code === "shift-over" && A.storedRecord(NEEL, "2026-12-11").checkOut === null, j(late2));
const o2 = fixOut(NEEL, "2026-12-12", "08:10");   // RD2-D (setup; was the dashboard's punch)
const r11 = A.storedRecord(NEEL, "2026-12-11");
check("A4", "a break in the night: back at 02:30 is a second session of the 11th; 08:10 closes it; the 12th has no record", again.ok && o2.ok && r11.sessions?.length === 2 && r11.checkIn === "21:55" && r11.checkOut === "08:10" && A.storedRecord(NEEL, "2026-12-12") === null, j([again.error, o2.error, r11?.sessions?.length]));
const d11 = SD.shiftDayFor(NEEL, "2026-12-11", at("2026-12-20", "10:00"));
check("A5", "late is judged on the FIRST check-in (21:55: on time), not the second (02:30)", d11.minutesLate === 0 && (d11.status === "present"), j([d11.status, d11.minutesLate]));
const sum11 = DS.shiftDaySummary(r11, EN.shiftShape(SH.getShift("SH-3", "2026-12-11")));
check("A6", "the shift-day summary: two sessions 245 + 340 = 585 min worked, the 30 min gap not worked; 21:55 is the shift-day's minute 1315, 08:10 is 1930", sum11.count === 2 && sum11.workedMinutes === 585 && sum11.gapMinutes === 30 && sum11.firstInRel === 1315 && sum11.lastOutRel === 1930, j(sum11));
// a forgotten check-out: Monday 14 Dec 22:00, never closed
punchIn(NEEL, "2026-12-14", "22:00");
const r14 = A.storedRecord(NEEL, "2026-12-14");
const night = EN.shiftShape(SH.getShift("SH-3", "2026-12-14"));
const rel = (date, t) => (EN.dayNo(date) - EN.dayNo("2026-12-14")) * 1440 + EN.toMin(t);
check("A7", "forgotCheckOut: open 15 h 59 no; 16 h (14:00 next day) yes", !DS.forgotCheckOut(r14, rel("2026-12-15", "13:59"), 960, night) && DS.forgotCheckOut(r14, rel("2026-12-15", "14:00"), 960, night));
const s14 = snapshot();
const f1 = OT.overtimeFor(NEEL, "2026-12-14", { now: at("2026-12-15", "13:59") }), f2 = OT.overtimeFor(NEEL, "2026-12-14", { now: at("2026-12-15", "14:00") });
check("A8", "the day shows \"Forgot to check out\" from 16 h on, read at read time: nothing is closed or written", !f1.flags.some((f) => f.key === "forgot") && f2.flags.some((f) => f.key === "forgot" && f.label === "Forgot to check out" && f.tone === "danger") && snapshot() === s14 && A.storedRecord(NEEL, "2026-12-14").checkOut === null, j([f1.flags, f2.flags]));
RS.setMaxSessionHours(PRIYA, 12);
check("A9", "HR's setting moves it: at 12 h the flag shows at 10:00 next morning", OT.overtimeFor(NEEL, "2026-12-14", { now: at("2026-12-15", "10:00") }).flags.some((f) => f.key === "forgot") && !OT.overtimeFor(NEEL, "2026-12-14", { now: at("2026-12-15", "09:59") }).flags.some((f) => f.key === "forgot"));
RS.setMaxSessionHours(PRIYA, 16);
const i15 = punchIn(NEEL, "2026-12-15", "21:30");
check("A10", "a flag never blocks: with the 14th forgotten, Tuesday's check-in at 21:30 (its window) is made, on the 15th", i15.ok && A.storedRecord(NEEL, "2026-12-15")?.checkIn === "21:30", j(i15));
punchOut(NEEL, "2026-12-16", "06:30");
// the next shift-day's early window while the night is still open: Wed 16 Dec night, then a swap to General on Thu 17 Dec (window 08:30)
AS.swapShift(PRIYA, NEEL, "2026-12-17", SH.GENERAL_ID, "Day cover", T0);
punchIn(NEEL, "2026-12-16", "22:00");
const early = punchIn(NEEL, "2026-12-17", "08:40");
check("A11", "17 Dec 08:40 (General's window is open) while the 16th's night is still open: refused, check out first; nothing written for the 17th", !early.ok && /Wednesday's Night shift: check out first/.test(early.error) && A.storedRecord(NEEL, "2026-12-17") === null, j(early));
const o16 = fixOut(NEEL, "2026-12-17", "08:45");   // RD2-D (setup; was the dashboard's punch: the night ended at 07:00)
const i17 = punchIn(NEEL, "2026-12-17", "08:50");
check("A12", "once checked out (08:45 closes the 16th), 08:50 checks in to the 17th's General day", o16.ok && A.storedRecord(NEEL, "2026-12-16").checkOut === "08:45" && i17.ok && A.storedRecord(NEEL, "2026-12-17")?.checkIn === "08:50", j([o16.error, i17.error]));
fixOut(NEEL, "2026-12-17", "18:35");   // RD2-D (setup; after General's 18:30)
// a day shift reads as before: Tara, General, two sessions on the 10th
punchIn(TARA, "2026-12-10", "09:20"); punchOut(TARA, "2026-12-10", "13:00"); punchIn(TARA, "2026-12-10", "13:45"); fixOut(TARA, "2026-12-10", "18:40");   // RD2-D (setup: 18:40 is after the shift's end)
const t10 = SD.shiftDayFor(TARA, "2026-12-10", at("2026-12-20", "10:00"));
const tsum = DS.shiftDaySummary(A.storedRecord(TARA, "2026-12-10"), EN.shiftShape(SH.getShift(SH.GENERAL_ID, "2026-12-10")));
check("A13", "a day shift is the calendar day as before: Tara's two sessions 220 + 295 = 515 min, the same as SH1's reading; present", t10.status === "present" && t10.minutesWorked === 515 && tsum.workedMinutes === 515 && tsum.firstInRel === 560 && tsum.lastOutRel === 1120, j([t10.status, t10.minutesWorked, tsum.workedMinutes]));
check("A14", "with no shape the times read as one calendar day (the plain helper)", DS.shiftDaySummary({ checkIn: "09:00", checkOut: "17:00" }).workedMinutes === 480 && DS.sessionSpans({ checkIn: "22:00", checkOut: "06:00" })[0].outRel === 1800);

// ---------- C ----------
section("C  the overtime engine (data/overtime.js)");
const P = (id) => ({ id, ...RS.packDefault(id) });
const G = { start: "09:30", end: "18:30", breakMin: 0 };
const day = (worked, more = {}) => OT.overtimeOfDay({ date: "2026-12-10", record: { checkIn: "09:00", checkOut: EN.hhmm(540 + worked) }, shift: G, pack: P("india"), ...more });
check("C1", "India, a weekday (General, 9 h): 9 h 29 is all regular (29 min is under the 30 min minimum); 9 h 30 gives 30 min at 2.0", day(569).overtimeMin === 0 && day(569).regularMin === 569 && day(570).overtimeMin === 30 && day(570).regularMin === 540 && day(570).rate === 2 && day(570).kind === "weekday");
const sun = OT.overtimeOfDay({ date: "2026-12-13", record: { checkIn: "10:00", checkOut: "13:00" }, shift: G, pack: P("india") });
const hol = OT.overtimeOfDay({ date: "2026-12-10", record: { checkIn: "10:00", checkOut: "13:00" }, shift: G, pack: P("us"), holiday: true });
check("C2", "the kinds: Sunday is India's weekly off (all 180 min overtime at 2.0); a closed holiday on the US pack is all overtime at 1.0", sun.kind === "weeklyOff" && sun.overtimeMin === 180 && sun.regularMin === 0 && sun.rate === 2 && hol.kind === "holiday" && hol.overtimeMin === 180 && hol.rate === 1);
// US: four 10 h days reach 40 h, no overtime on any; Friday's 2 h is all overtime at 1.5
let wr = 0;
const us = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"].map((date, i) => { const d = OT.overtimeOfDay({ date, record: { checkIn: "08:00", checkOut: i < 4 ? "18:00" : "10:00" }, shift: G, pack: P("us"), weekRegularBefore: wr }); wr = d.weekRegularAfter; return d; });
check("C3", "US: 40 h in the week, not 8 a day: four 10 h days have no overtime; Friday's 2 h (past 40 h) are 120 min at 1.5", j(us.map((d) => d.overtimeMin)) === j([0, 0, 0, 0, 120]) && us[4].rate === 1.5, j(us.map((d) => d.overtimeMin)));
const uk = (prev, inT, more = {}) => OT.overtimeOfDay({ date: "2026-12-10", record: { checkIn: inT, checkOut: "17:00", ...more }, shift: G, pack: P("uk"), prevLastOutAbs: prev === null ? null : EN.dayNo("2026-12-09") * 1440 + EN.toMin(prev) });
check("C4", "UK rest: out at 23:00, in at 08:00 (9 h): \"Less than 11 h rest\"; in at 10:00 (11 h): none; India never flags it", uk("23:00", "08:00").flags.some((f) => f.key === "rest" && f.label === "Less than 11 h rest") && !uk("23:00", "10:00").flags.some((f) => f.key === "rest") && !day(480, { prevLastOutAbs: EN.dayNo("2026-12-09") * 1440 + 1380 }).flags.length);
check("C5", "UK break: 7 h in one go: \"Break not taken\"; a 20 min gap, or a shift with a 30 min break, takes it", uk(null, "10:00").flags.some((f) => f.key === "break" && f.label === "Break not taken")
  && !uk(null, "09:00", { sessions: [{ in: "09:00", out: "13:00" }, { in: "13:20", out: "17:00" }] }).flags.some((f) => f.key === "break")
  && !OT.overtimeOfDay({ date: "2026-12-10", record: { checkIn: "10:00", checkOut: "17:00" }, shift: { ...G, breakMin: 30 }, pack: P("uk") }).flags.some((f) => f.key === "break"));
check("C6", "the maxima: India's 48 h a week (2 h on top of 47 h: flagged); a daily maximum when a pack has one (none by default)", day(120, { weekWorkedBefore: 2820 }).flags.some((f) => f.key === "weekly-max") && !day(120, { weekWorkedBefore: 2700 }).flags.length && day(600, { pack: { ...P("india"), maxDailyMin: 540 } }).flags.some((f) => f.key === "daily-max") && !day(600).flags.some((f) => f.key === "daily-max"));
check("C7", "approved minutes only from an approved request: none -> 0; approved 60 over 30 min of overtime -> 30; approved 20 -> 20", day(570).approvedMin === 0 && day(570, { approvedMinutes: 60 }).approvedMin === 30 && day(570, { approvedMinutes: 20 }).approvedMin === 20);
// the stores: Neel's 11th on India (the head office's rules: Austin has no pack yet)
const n11 = OT.overtimeFor(NEEL, "2026-12-11", { now: at("2026-12-20", "10:00") });
check("C8", "Neel's night of the 11th (India): one row, worked 585 (the gap not counted), 540 regular, 45 overtime at 2.0, weekday, night", n11.night && n11.workedMin === 585 && n11.regularMin === 540 && n11.overtimeMin === 45 && n11.rate === 2 && n11.kind === "weekday" && n11.packId === "india" && n11.approvedMin === 0, j(n11));
const sh1ot = SD.shiftDayFor(NEEL, "2026-12-11", at("2026-12-20", "10:00")).overtimeMinutes;
const dec = OTS.decideOvertime(PRIYA, NEEL, "2026-12-11", "approved", "", at("2026-12-20", "10:00"));
const rej = OTS.decideOvertime(PRIYA, NEEL, "2026-12-16", "rejected", "Not agreed", at("2026-12-20", "10:00"));
const n11b = OT.overtimeFor(NEEL, "2026-12-11", { now: at("2026-12-20", "10:00") });
const n16 = OT.overtimeFor(NEEL, "2026-12-16", { now: at("2026-12-20", "10:00") });
check("C9", "HR approves SH1's overtime of the 11th (30 min): approvedMin 30 of 45; the 16th's rejected request approves nothing", dec.ok && sh1ot === 30 && n11b.approvedMin === 30 && n11b.overtimeMin === 45 && rej.ok && n16.overtimeMin > 0 && n16.approvedMin === 0, j([dec.error, sh1ot, n11b.approvedMin, rej.error, n16.overtimeMin, n16.approvedMin]));
RS.setOfficePack(PRIYA, AUS, "us");
const n11us = OT.overtimeFor(NEEL, "2026-12-11", { now: at("2026-12-20", "10:00") });
const wk = OT.overtimeForWeek(NEEL, "2026-12-09", { now: at("2026-12-20", "10:00") });
check("C10", "Austin on the US rules: Neel's 585 min on the 11th is regular (the week is under 40 h); the week from Monday 7 Dec sums its days (533 + 585: worked is the sum of the sessions)", n11us.packId === "us" && n11us.overtimeMin === 0 && n11us.regularMin === 585 && n11us.rate === 1.5 && wk.weekStart === "2026-12-07" && wk.weekEnd === "2026-12-13" && wk.days.length === 7 && wk.workedMin === 533 + 585 && wk.overtimeMin === 0, j([n11us.overtimeMin, wk.weekStart, wk.workedMin]));
// Tara on the UK rules: out at 23:30 on the 16th, in at 08:30 on the 17th (9 h of rest); the 17th in one go
RS.setOfficePack(PRIYA, LON, "uk");
punchIn(TARA, "2026-12-16", "09:30"); fixOut(TARA, "2026-12-16", "23:30");   // RD2-D (setup: 23:30 is after the shift's end)
const t17 = punchIn(TARA, "2026-12-17", "08:30");
punchOut(TARA, "2026-12-17", "18:00");
const tr = OT.overtimeForRange(TARA, "2026-12-16", "2026-12-17", { now: at("2026-12-20", "10:00") });
check("C11", "Tara (UK, the London office): 14 h on the 16th: 300 min overtime at 1.0; the 17th: \"Less than 11 h rest\" and \"Break not taken\"; the check-in was made all the same", t17.ok && tr[0].overtimeMin === 300 && tr[0].rate === 1 && tr[1].flags.some((f) => f.key === "rest") && tr[1].flags.some((f) => f.key === "break") && A.storedRecord(TARA, "2026-12-17").checkIn === "08:30", j(tr.map((d) => [d.overtimeMin, d.flags.map((f) => f.key)])));
const t10o = OT.overtimeFor(TARA, "2026-12-10", { now: at("2026-12-20", "10:00") });
check("C12", "Tara's 10th took a 45 min break: no break flag; 515 min, all regular (under the 9 h shift)", t10o.workedMin === 515 && t10o.overtimeMin === 0 && !t10o.flags.some((f) => f.key === "break"), j(t10o));
const sR = snapshot();
for (const u of S.getAllUsers()) { OT.overtimeForRange(u.id, "2026-11-01", "2026-12-20", { now: at("2026-12-20", "10:00") }); RS.packOn(u.id, "2026-12-01"); }
check("C13", "reading every person's overtime for 1 Nov to 20 Dec writes nothing", snapshot() === sR);
check("C14", "unknown people and bad dates read as null", OT.overtimeFor("EMP-9999", "2026-12-10") === null && OT.overtimeForRange(NEEL, "2026-12-10", "2026-12-01") === null && OT.overtimeForWeek(NEEL, "x") === null);
check("C15", "a person with no record that day: nothing worked, nothing flagged", (() => { const d = OT.overtimeFor(NEEL, "2026-12-08", { now: at("2026-12-20", "10:00") }); return d.workedMin === 0 && d.overtimeMin === 0 && !d.flags.length && !d.night; })());

const XR = await import("./js/data/export-records.js");
const cols = XR.RECORD_MODULES.attendance.columns().map((c) => c.header);
const OLD = ["Date (YYYY-MM-DD)", "Status", "Shift", "Check-in", "Check-out", "Hours", "Minutes late", "Mode", "Corrected"];
const NEWC = ["Regular hours", "Overtime (region rules)", "Overtime rate", "Overtime approved", "Overtime flags"];
check("C16", "the Attendance record export: every old column first and in order, the five new ones last", j(cols.slice(-5)) === j(NEWC) && j(cols.slice(cols.length - 5 - OLD.length, cols.length - 5)) === j(OLD), j(cols));
const xr = XR.RECORD_MODULES.attendance.rows(PRIYA, { from: "2026-12-16", to: "2026-12-17" }).filter((r) => r.personId === TARA || r.person === "Tara Bose");
check("C17", "its rows: Tara's 16th 9.00 regular, 5.00 overtime at 1; the 17th's flags in words", xr.length === 2 && xr[0].otRegular === "9.00" && xr[0].otMinutes === "5.00" && xr[0].otRate === "1" && /Less than 11 h rest/.test(xr[1].otFlags) && /Break not taken/.test(xr[1].otFlags), j(xr.map((r) => [r.otRegular, r.otMinutes, r.otRate, r.otFlags])));

console.log(`\nrs1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);