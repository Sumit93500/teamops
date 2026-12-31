// usage: node rd2d.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// RD2-D: the attendance punch rules (approved by Sumit; the round's one behaviour change), on the data layer (data/punch-window.js,
// data/check-in.js, data/saved-places.js judgePunch strict, data/attendance-store.js's today rule for a missed check-out).
//   A  the window: one function, from the early check-in allowance (else start - 60) to the shift's END; before it "Check-in opens at HH:MM.",
//      after it "Your shift ended at HH:MM. If you missed a check-out, ask for a fix."; every session and the check-out too; every role (Admin)
//   B  a night shift: its window runs to the next morning; a check-out after its end is refused and the session stays open
//   C  the location on every punch: none (denied / unavailable) refused on both sides, outside the radius refused in every place mode, a visit
//      with none or a poor one refused; nothing stored on a refusal; the rounded location stored with each punch
//   D  R4: an open session at the shift's end is not closed; punchStatus says closed + open; a regularization for TODAY is refused while the
//      window is open and accepted after it
//   E  R5: the day's figures from the sessions (late = the first in, worked = the sessions' sum)
//   F  R6: a weekly off, a holiday and the old rules (before the shift rules start) behave as before
// Every clock is 14:00 India time or later and before 05:30 the next day India time, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const A = await import("./js/data/attendance-store.js");
const CI = await import("./js/data/check-in.js");
const PW = await import("./js/data/punch-window.js");
const PS = await import("./js/data/place-settings.js");
const SA = await import("./js/data/shift-assignments.js");
const SD = await import("./js/data/shift-days.js");
const VS = await import("./js/data/visits-store.js");
const H = await import("./js/data/holidays.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const ADMIN = "EMP-1001", PRIYA = "EMP-1003", ARJUN = "EMP-1105";
const DAY = "2026-12-10";   // a Thursday
const T = (c) => c.repeat(32);
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return { date, minutes: h * 60 + mi }; };
// the next morning, for a night shift (a clock before 05:30 India time keeps the date the same in every zone)
const fresh = (date = DAY, hm = "14:00") => { mem.clear(); const n = clock(date, hm); A.monthFor(ADMIN, Number(date.slice(0, 4)), Number(date.slice(5, 7))); return n; };
const rec = (id, date = DAY) => A.storedRecord(id, date);
const snapshot = () => j([...mem.entries()].filter(([k]) => k !== "officeos:audit-trail").sort());
const err = (r) => (r.ok ? "ok" : `${r.code ?? ""} ${r.error}`);
const HEAD = { lat: 28.4524123, lng: 77.0722456, accuracyM: 23 };  // at Arjun's head office (the seed: 28.4523, 77.0723, 150 m): inside
const FAR = { lat: 28.4712, lng: 77.0391, accuracyM: 15 };          // about 1.7 km away: outside every radius
const inAt = (hm, reading = HEAD, who = ARJUN, date = DAY, place = "head") => CI.checkInFrom(who, { kind: "place", place }, reading, clock(date, hm), T("a"));
const outAt = (hm, reading = HEAD, who = ARJUN, date = DAY) => CI.checkOutNow(who, reading, clock(date, hm), T("a"));
const OVER = (t) => `Your shift ended at ${t}. If you missed a check-out, ask for a fix.`;

section("A. The punch window (General: 09:30 to 18:30, check-in from 08:30)");
{
  fresh();
  const w = PW.shiftWindowOn(ARJUN, DAY);
  check("A1", "one window: opens at the early allowance (08:30), closes at the shift's end (18:30)", w && w.opens === 510 && w.closes === 1110 && !w.crossesMidnight, j(w));
  check("A2", "the phases: before, open (inclusive of the opening), after (from the end on)",
    PW.phaseOf(w, { date: DAY, minutes: 509 }) === "before" && PW.phaseOf(w, { date: DAY, minutes: 510 }) === "open" && PW.phaseOf(w, { date: DAY, minutes: 1109 }) === "open" && PW.phaseOf(w, { date: DAY, minutes: 1110 }) === "after");
  check("A3", "the old rules (before the shift rules start) have no window here", PW.shiftWindowOn(ARJUN, "2026-11-10") === null);
  const a = inAt("14:00");
  check("A4", "a check-in inside the window goes through", a.ok, err(a));
  const o = outAt("18:29");
  check("A5", "a check-out before the end goes through", o.ok && rec(ARJUN)?.checkOut === "18:29", err(o));
  const b = snapshot();
  const again = inAt("18:30");
  check("A6", "another session at the shift's end is refused in the agreed words, nothing written", !again.ok && again.code === "shift-over" && again.error === OVER("18:30") && snapshot() === b, err(again));
  const st = CI.punchStatus(ARJUN, clock(DAY, "19:00"));
  check("A7", "after the end the card is closed (the button disabled), not Check in", st.action === "closed" && st.open === false && st.ended === "18:30" && st.reason === OVER("18:30"), j(st));
  check("A8", "the picker says the same (every choice)", CI.choiceRefusal(ARJUN, { kind: "place", place: "head" }, clock(DAY, "19:00")) === OVER("18:30") && CI.choiceRefusal(ARJUN, { kind: "client" }, clock(DAY, "19:00")) === OVER("18:30"));
  fresh();
  const ad = CI.checkInFrom(ADMIN, { kind: "place", place: "head" }, HEAD, clock(DAY, "19:10"), T("a"));
  check("A9", "the Admin too: no punch after the shift is over (the rule is the service's)", !ad.ok && ad.code === "shift-over", err(ad));
}

section("B. A night shift (22:00 to 07:00, check-in from 21:30)");
{
  fresh();
  const as = SA.assignShift(PRIYA, ARJUN, "SH-3", DAY, "2026-12-11", "", DAY);
  check("B0", "fixture: Arjun on the night shift on 10 and 11 Dec", as.ok, err(as));
  const w = PW.shiftWindowOn(ARJUN, DAY);
  check("B1", "the window runs to the next morning (21:30 to 07:00 next day)", w && w.opens === 1290 && w.closes === 1860 && w.crossesMidnight, j(w));
  const b = snapshot();
  const early = inAt("21:00");
  check("B2", "before the window: \"Check-in opens at 21:30.\", nothing written", !early.ok && early.code === "too-early" && early.error === "Check-in opens at 21:30." && snapshot() === b, err(early));
  const st0 = CI.punchStatus(ARJUN, clock(DAY, "21:00"));
  check("B3", "the card before the window: Check in, disabled with the same words", st0.action === "check-in" && st0.refusal === "Check-in opens at 21:30.", j(st0));
  const i = inAt("22:05");
  check("B4", "a check-in at 22:05 goes through", i.ok && rec(ARJUN)?.checkIn === "22:05", err(i));
  const mid = CI.punchStatus(ARJUN, clock("2026-12-11", "02:00"));
  check("B5", "at 02:00 the next morning the session is open for a check-out (the shift's day)", mid.action === "check-out" && mid.date === DAY, j(mid));
  const late = outAt("07:10", HEAD, ARJUN, "2026-12-11");
  check("B6", "a check-out after the shift's end (07:00) is refused in the agreed words", !late.ok && late.code === "shift-over" && late.error === OVER("07:00"), err(late));
  check("B7", "R4: the session is not closed (no check-out written)", rec(ARJUN)?.checkOut === null, j(rec(ARJUN)?.checkOut));
  const st = CI.punchStatus(ARJUN, clock("2026-12-11", "07:10"));
  check("B8", "the card says closed, with the open session (a missed check-out)", st.action === "closed" && st.open === true && st.date === DAY && st.ended === "07:00", j(st));
  const ok = outAt("06:55", HEAD, ARJUN, "2026-12-11");
  check("B9", "a check-out before 07:00 goes through on the shift's day", ok.ok && rec(ARJUN)?.checkOut === "06:55", err(ok));
}

section("C. The location on every punch");
{
  fresh();
  let b = snapshot();
  const none = inAt("14:00", null);
  check("C1", "a check-in with no location (denied / unavailable) is refused, with the regularisation words, nothing written", !none.ok && none.code === "no-location" && /Turn on location/.test(none.error) && /regularisation/.test(none.error) && snapshot() === b, err(none));
  const bad = inAt("14:00", { lat: "x", lng: null });
  check("C2", "an unusable reading is the same as none", !bad.ok && bad.code === "no-location", err(bad));
  for (const mode of ["record", "review", "block"]) {
    fresh();
    PS.savePlaceSettings(PRIYA, { mode: { office: mode } });
    b = snapshot();
    const far = inAt("14:00", FAR);
    check(`C3.${mode}`, `outside the radius is refused in "${mode}" mode too, nothing written`, !far.ok && far.code === "outside" && /outside Head office/i.test(far.error) && snapshot() === b, err(far));
  }
  fresh();
  const i = inAt("14:00");
  const r = rec(ARJUN);
  check("C4", "inside: the punch goes through and its location is stored, rounded (3 decimals)", i.ok && r.checkInLat === 28.452 && r.checkInLng === 77.072 && r.sessions?.[0]?.lat === 28.452, j({ lat: r?.checkInLat, lng: r?.checkInLng, s: r?.sessions?.[0] }));
  b = snapshot();
  const outNone = outAt("15:00", null);
  check("C5", "a check-out with no location is refused (before RD2-D it went on), the session stays open", !outNone.ok && outNone.code === "no-location" && /check out/.test(outNone.error) && snapshot() === b && rec(ARJUN).checkOut === null, err(outNone));
  const outFar = outAt("15:00", FAR);
  check("C6", "a check-out outside the place is refused, the session stays open", !outFar.ok && outFar.code === "outside" && rec(ARJUN).checkOut === null, err(outFar));
  const o = outAt("15:01");
  check("C7", "inside, the check-out goes through and keeps its location", o.ok && rec(ARJUN).checkOut === "15:01" && rec(ARJUN).checkOutLat === 28.452, err(o));
  fresh();
  b = snapshot();
  const vNone = CI.checkInFrom(ARJUN, { kind: "client", clientId: "C-1" }, null, clock(DAY, "14:00"), T("a"));
  check("C8", "a client visit with no location is refused, and no visit is made", !vNone.ok && vNone.code === "no-location" && snapshot() === b && VS.visitsFor(ARJUN).length === 0, err(vNone));
  const vPoor = CI.checkInFrom(ARJUN, { kind: "client", clientName: "Acme Gadgets Ltd" }, { ...HEAD, accuracyM: 500 }, clock(DAY, "14:00"), T("a"));
  check("C9", "a visit with a poor reading (500 m) is refused (before RD2-D it waited for the manager's OK), no new client written", !vPoor.ok && vPoor.code === "inaccurate" && snapshot() === b, err(vPoor));
}

section("D. R4: an open session at the shift's end, and the fix");
{
  fresh();
  inAt("14:00");
  const early = A.requestRegularization(ARJUN, { date: DAY, issue: "missed-check-out", time: "18:30", reason: "Forgot to check out" });
  check("D1", "while the window is open, today's check-out is still the button's (the old words)", !early.ok && early.error === "You can still check out today from Mark attendance.", err(early));
  clock(DAY, "19:00");
  check("D2", "nothing closes the session at the end (no auto check-out)", rec(ARJUN).checkOut === null && CI.punchStatus(ARJUN, clock(DAY, "19:00")).action === "closed");
  const fix = A.requestRegularization(ARJUN, { date: DAY, issue: "missed-check-out", time: "18:30", reason: "Forgot to check out" });
  check("D3", "after the end a regularization for today is accepted (the only way to close it)", fix.ok && fix.record?.status === "pending", err(fix));
  const tomorrow = CI.punchStatus(ARJUN, clock("2026-12-11", "14:00"));
  check("D4", "the next day the open day is the missed check-out line, as before", tomorrow.missed?.date === DAY, j(tomorrow.missed));
}

section("E. R5: the day's figures from the sessions");
{
  fresh();
  inAt("14:00"); outAt("15:00"); inAt("16:00"); outAt("18:00");
  const d = SD.shiftDayFor(ARJUN, DAY, clock(DAY, "19:00"));
  check("E1", "late is the FIRST check-in's (14:00 against 09:30), worked is the sessions' sum (60 + 120 min)", d.minutesLate === 270 && d.minutesWorked === 180 && d.checkIn === "14:00" && d.checkOut === "18:00", j({ late: d.minutesLate, worked: d.minutesWorked, in: d.checkIn, out: d.checkOut }));
}

section("F. R6: days off and the old rules, as before");
{
  fresh("2026-12-13");
  const off = inAt("14:00", HEAD, ARJUN, "2026-12-13");
  check("F1", "a weekly off (Sunday): its own words, at 14:00", !off.ok && /weekly off/.test(off.error), err(off));
  const offLate = inAt("20:00", HEAD, ARJUN, "2026-12-13");
  check("F2", "and after the shift's end the same words (not the window's)", !offLate.ok && /weekly off/.test(offLate.error), err(offLate));
  fresh("2026-12-11");
  const fd = H.addHoliday(ADMIN, { name: "Founders Day", date: "2026-12-11", kind: "company" });   // the seed has no closed weekday holiday ahead (Christmas is optional)
  const hol = inAt("20:00", HEAD, ARJUN, "2026-12-11");
  check("F3", "a holiday (a company holiday on a Friday): its own words, even after the shift's end", fd.ok && !hol.ok && /holiday/.test(hol.error), err(hol));
  fresh("2026-12-25");
  const xmas = CI.punchStatus(ARJUN, clock("2026-12-25", "20:00"));
  check("F3b", "an optional holiday (Christmas) is a working day: its window applies", xmas.action === "closed", j(xmas));
  // the old rules read the machine's own clock (data/attendance-store.js), so only what RD2-D adds is checked here, in every zone
  fresh("2026-11-10");
  const old = CI.choiceRefusal(ARJUN, { kind: "place", place: "head" }, clock("2026-11-10", "19:30"));
  const oldSt = CI.punchStatus(ARJUN, clock("2026-11-10", "19:30"));
  check("F4", "the old rules (no shift, before the shift rules start): no RD2-D window, the old rule's own words", !String(old ?? "").startsWith("Your shift ended") && oldSt.action !== "closed", j({ old, action: oldSt.action }));
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);