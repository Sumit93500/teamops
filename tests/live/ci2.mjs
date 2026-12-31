// usage: node ci2.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// CI2: a day of several check-ins (data/day-sessions.js), saved check-in places (data/saved-places.js), HR's settings and extra offices
// (data/place-settings.js), and the punch rules on top of them (data/check-in.js).
//   A  the adapter: one session for a record made before CI2; worked = the sum of the sessions (no gaps); late on the FIRST in, early on the LAST out
//   B  the punch rules: no check-in while one is open, no check-out without one, a second press within a minute ignored, the most sessions a day
//      (HR's setting), the device limit still refusing; hours on the attendance and shift paths are the sum of the sessions
//   C  the places offered: the person's office plus the extra ones HR adds (no one else's); Home only when HR turned it on
//   D  Home's first capture: 50 m or better, saved at 5 decimals, waiting for HR's check; the session keeps 3 decimals; distance from the
//      full reading; outside the radius flagged (Review), refused (Block), kept quiet (Record); no location flagged, never refused
//      RD2-D (behaviour, approved): the app's punch now refuses outside the radius and with no location in EVERY mode (judgePunch strict);
//      judgePunch's own answer for older callers is unchanged and still checked here
//   E  HR's check: confirm; reject voids the place and flags the sessions that used it; the manager sees but doesn't decide; nobody edits a
//      saved place directly (not the person, not their manager; IT or an Admin may pin, and that waits for HR's check too)
//   F  a temporary place: asked, approved by the manager, offered only inside its dates, refused after its end
//   G  a location change: one open request per place, the manager approves, an IT desk request, IT pins or arms a 7-day capture; it lapses;
//      HR may name another department to complete them; the audit trail
//   H  HR's settings: checked, only HR or an Admin saves them
//   I  nothing else moved: the permission count (145 in 51 modules), and the reads write nothing
// Every clock is 14:00 India time or later and before 05:30 the next day India time, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const A = await import("./js/data/attendance-store.js");
const DS = await import("./js/data/day-sessions.js");
const CI = await import("./js/data/check-in.js");
const SP = await import("./js/data/saved-places.js");
const PS = await import("./js/data/place-settings.js");
const L = await import("./js/data/locations-store.js");
const O = await import("./js/data/offices-store.js");
const D = await import("./js/data/devices-store.js");
const PL = await import("./js/data/places.js");
const SE = await import("./js/data/shift-engine.js");
const SD = await import("./js/data/shift-days.js");
const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const ADMIN = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const DAY = "2026-12-10";
const T = (c) => c.repeat(32);
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return { date, minutes: h * 60 + mi }; };
const fresh = (date = DAY, hm = "14:00") => { mem.clear(); const n = clock(date, hm); A.monthFor(ADMIN, Number(date.slice(0, 4)), Number(date.slice(5, 7))); return n; };
const rec = (id, date = DAY) => A.storedRecord(id, date);
const snapshot = () => j([...mem.entries()].sort());
const err = (r) => (r.ok ? "ok" : `${r.code ?? ""} ${r.error}`);
const audit = () => (JSON.parse(mem.get("officeos:audit-trail") ?? "null")?.events ?? []).map((e) => e.kind);
const AT_HEAD = { lat: 28.4524123, lng: 77.0722456, accuracyM: 23 };   // RD2-D (setup): at the Head office (28.4523, 77.0723, 150 m); a punch needs a location now
const inAt = (hm, place = "head", reading = AT_HEAD /* RD2-D (setup; was null) */, token = T("a")) => CI.checkInFrom(ARJUN, { kind: "place", place }, reading, clock(DAY, hm), token);
const outAt = (hm, reading = AT_HEAD /* RD2-D (setup; was null) */, token = T("a")) => CI.checkOutNow(ARJUN, reading, clock(DAY, hm), token);
// the full-precision readings a phone gives; the saved Home point is 28.48001, 77.08005 (5 decimals)
const GOOD = { lat: 28.4800123, lng: 77.0800456, accuracyM: 23 };
const FAR = { lat: 28.48231, lng: 77.08127, accuracyM: 15 };
const HOME_PT = { lat: 28.48001, lng: 77.08005 };
const homeOn = () => { const r = L.setHomeEligible(PRIYA, ARJUN, true); if (!r.ok) throw new Error(r.error); };
const capturedHome = (confirm = true) => {   // Home saved by a first capture at 14:00 (checked out at 14:30), confirmed by HR unless told not to
  homeOn();
  const r = inAt("14:00", "home", GOOD);
  if (!r.ok) throw new Error(err(r));
  outAt("14:30", GOOD);
  const p = SP.homePlaceOf(ARJUN);
  if (confirm) SP.decideReview(PRIYA, p.id, "confirm");
  return p.id;
};

// ---------- A ----------
section("A. The adapter (data/day-sessions.js)");
{ const old = { checkIn: "09:20", checkOut: "18:10", checkInPlace: "head", mode: "office", flagReasons: [] };
  const one = DS.sessionsOf(old);
  check("A1", "a record made before CI2 reads as one session (its own check-in and check-out); no gaps", one.length === 1 && one[0].in === "09:20" && one[0].out === "18:10" && one[0].placeType === "head" && DS.gapMinutes(old) === 0, j(one));
  check("A2", "...and reading it changes nothing in the record", j(old) === j({ checkIn: "09:20", checkOut: "18:10", checkInPlace: "head", mode: "office", flagReasons: [] }));
  const day = { checkIn: "09:05", checkOut: "18:00", sessions: [{ in: "09:05", out: "12:00", placeType: "head" }, { in: "13:30", out: "15:00", placeType: "client" }, { in: "16:00", out: "18:00", placeType: "head" }] };
  const s = DS.daySummary(day, { start: 540, end: 1080 + 30, graceMin: 10 });
  check("A3", "worked = the sum of the sessions (175 + 90 + 120), the gaps (90 + 60) not counted", s.workedMinutes === 385 && DS.gapMinutes(day) === 150 && s.count === 3, j([s.workedMinutes, DS.gapMinutes(day)]));
  check("A4", "first in and last out; late is judged on the FIRST check-in (09:05, inside the grace: on time, though later ones start after it)", s.firstIn === "09:05" && s.lastOut === "18:00" && s.late === false && s.minutesLate === 0, j(s));
  check("A5", "early leave is judged on the LAST check-out (18:00 against 18:30: 30 min early, though the first session ended at 12:00)", s.earlyLeave === true && s.minutesEarly === 30, j([s.earlyLeave, s.minutesEarly]));
  const late = DS.daySummary({ ...day, checkIn: "09:25", sessions: [{ ...day.sessions[0], in: "09:25" }, ...day.sessions.slice(1)] }, { start: 540, graceMin: 10 });
  check("A6", "a first check-in at 09:25 is 25 minutes late", late.late === true && late.minutesLate === 25);
  const open = DS.daySummary({ checkIn: "09:00", checkOut: null, sessions: [{ in: "09:00", out: "12:00" }, { in: "13:00", out: null }] }, { nowMin: 14 * 60 });
  check("A7", "an open session counts up to now; the day has no last out while it is open", open.workedMinutes === 180 + 60 && open.lastOut === null && open.open?.in === "13:00", j(open));
  const night = DS.daySummary({ checkIn: "22:00", checkOut: "06:00", sessions: [{ in: "22:00", out: "01:00" }, { in: "01:30", out: "06:00" }] });
  check("A8", "a night shift's sessions over midnight: 180 + 270 minutes, the 30-minute gap not worked", night.workedMinutes === 450 && DS.gapMinutes({ sessions: [{ in: "22:00", out: "01:00" }, { in: "01:30", out: "06:00" }] }) === 30, j(night.workedMinutes));
  check("A9", "the five place types", j(DS.PLACE_TYPES) === j(["head", "branch", "client", "home", "temporary"]) && DS.placeTypeOf("office:OFF-3") === "branch" && DS.placeTypeOf("temp:PL-2") === "temporary" && DS.placeTypeOf("visit:V-1") === "client" && DS.placeTypeOf("home") === "home");
}

// ---------- B ----------
section("B. The punch rules");
{ fresh();
  check("B1", "no check-out without a check-in (nothing written)", (() => { const b = snapshot(); const r = outAt("14:00"); return !r.ok && r.code === "no-check-in" && snapshot() === b; })());
  const a = inAt("14:00");
  check("B2", "checked in at 14:00 from the head office: one open session", a.ok && rec(ARJUN).checkIn === "14:00" && rec(ARJUN).checkOut === null && rec(ARJUN).sessions?.length === 1 && rec(ARJUN).sessions[0].out === null, err(a));
  let before = snapshot();
  const again = inAt("14:10");
  check("B3", "no second check-in while a session is open; nothing written", !again.ok && /already checked in today at 14:00/i.test(again.error) && snapshot() === before, err(again));
  clock(DAY, "14:00"); NOW += 30000;
  before = snapshot();
  const tap = CI.checkOutNow(ARJUN, null, { date: DAY, minutes: 14 * 60 }, T("a"));
  check("B4", "a check-out 30 seconds after the check-in is the same tap: ignored, said in plain words, nothing written", !tap.ok && tap.code === "too-soon" && /less than a minute ago/.test(tap.error) && snapshot() === before, err(tap));
  const o1 = outAt("15:00");
  check("B5", "checked out at 15:00: the session closes, the day's last out is 15:00", o1.ok && rec(ARJUN).checkOut === "15:00" && rec(ARJUN).sessions[0].out === "15:00", err(o1));
  check("B6", "the panel offers Check in again and names the last check-out", (() => { const st = CI.punchStatus(ARJUN, clock(DAY, "15:30")); return st.action === "check-in" && st.again === true && st.lastOut === "15:00"; })());
  // RD2-D (setup): the second session is 16:00 to 18:00 (was 17:00 to 19:00: after the shift's end, 18:30, a check-out is refused now)
  const b2 = inAt("16:00");
  const x = rec(ARJUN);
  check("B7", "back at 16:00: a second session; the record's checkIn stays the FIRST in, its checkOut empties while one is open", b2.ok && x.checkIn === "14:00" && x.checkOut === null && x.sessions.length === 2 && x.sessions[1].in === "16:00" && x.sessions[1].out === null, err(b2));
  const st = CI.punchStatus(ARJUN, clock(DAY, "17:30"));
  check("B8", "...the button is Check out, since 16:00 (the open session's own check-in)", st.action === "check-out" && st.since === "16:00", j(st));
  const o2 = outAt("18:00");
  const y = rec(ARJUN);
  check("B9", "checked out at 18:00: the last out is the record's checkOut", o2.ok && y.checkOut === "18:00" && y.sessions[1].out === "18:00", err(o2));
  const day = A.dayFor(ARJUN, DAY);
  check("B10", "Hours (attendance): 60 + 120 minutes worked; the two-hour gap is not counted (a gap longer than the break is the break)", day.minutesWorked === 180 && day.hours === 3, j([day.minutesWorked, day.hours, day.status]));
  check("B11", "the day carries its sessions for the tables (in, out, minutes)", j(day.sessions?.map((s) => [s.in, s.out, s.minutes])) === j([["14:00", "15:00", 60], ["16:00", "18:00", 120]]) /* RD2-D (setup times) */, j(day.sessions));
  const RULES = { start: "09:30", end: "18:30", graceMin: 15, breakMin: 60 };
  const cd = SE.classifyDay({ date: DAY, rules: RULES, checkIn: "14:00", checkOut: "19:00", now: clock(DAY, "23:00"), sessions: [{ in: "14:00", out: "15:00" }, { in: "17:00", out: "19:00" }] });
  const cd0 = SE.classifyDay({ date: DAY, rules: RULES, checkIn: "14:00", checkOut: "19:00", now: clock(DAY, "23:00") });
  const sd = SD.shiftDayFor(ARJUN, DAY, clock(DAY, "23:00"));
  check("B12", "Hours (shift rules): 180 with the sessions; the same day without them (one stretch, less the hour's break) is 240", cd.minutesWorked === 180 && cd0.minutesWorked === 240 && sd?.minutesWorked === 180, j([cd.minutesWorked, cd0.minutesWorked, sd?.minutesWorked]));
  // the most a day allows
  fresh();
  PS.savePlaceSettings(PRIYA, { maxSessions: 2 });
  inAt("14:00"); outAt("14:30"); inAt("15:00"); outAt("15:30");
  before = snapshot();
  const third = inAt("16:00");
  check("B13", "HR set 2 sessions a day: a third check-in is refused in plain words, nothing written", !third.ok && /checked in 2 times today, the most a day allows/.test(third.error) && snapshot() === before, err(third));
  check("B14", "...and the button says the day is done", CI.punchStatus(ARJUN, clock(DAY, "16:00")).action === "done");
  check("B15", "the default is 8 sessions a day", fresh() && PS.maxSessions() === 8 && PS.DEFAULT_SETTINGS.maxSessions === 8);
  // the device limit still applies to a later session
  fresh();
  inAt("14:00"); outAt("14:30");
  D.useDevice(ARJUN, T("b")); D.useDevice(ARJUN, T("c"));
  before = snapshot();
  const lim = inAt("15:00", "head", AT_HEAD /* RD2-D (setup; was null: the location is checked before the device now) */, T("d"));
  check("B16", "the device limit refuses a second session from a fourth device; nothing written", !lim.ok && lim.code === "device-limit" && snapshot() === before, err(lim));
}

// ---------- C ----------
section("C. The places offered");
{ fresh();
  const pune = O.createOffice(ADMIN, { name: "Pune branch", type: "branch", address: "Hinjewadi Phase 1, Pune 411057", state: "Maharashtra", lat: 18.5913, lng: 73.7389, radiusM: 200 }).record;
  const mumbai = O.createOffice(ADMIN, { name: "Mumbai branch", type: "branch", address: "Andheri East, Mumbai 400069", state: "Maharashtra", lat: 19.1136, lng: 72.8697, radiusM: 200 }).record;
  const places = (id) => CI.checkInChoices(id, DAY).filter((c) => c.kind === "place").map((c) => c.place);
  check("C1", "Arjun is offered his own office only (no branch HR hasn't added, no Home)", j(places(ARJUN)) === j(["head"]), j(places(ARJUN)));
  check("C2", "only HR or an Admin adds an office for someone (Arjun can't add his own; Sneha, his manager, can't)", !PS.setExtraOffices(ARJUN, ARJUN, [pune.id]).ok && !PS.setExtraOffices(SNEHA, ARJUN, [pune.id]).ok && PS.extraOfficesOf(ARJUN).length === 0);
  const add = PS.setExtraOffices(PRIYA, ARJUN, [pune.id, "head-not-an-id"].slice(0, 1));
  check("C3", "Priya (HR) adds Pune: Arjun is offered his office, then Pune (a branch office), and nothing else", add.ok && j(places(ARJUN)) === j(["head", `office:${pune.id}`]) && CI.checkInChoices(ARJUN, DAY).find((c) => c.place === `office:${pune.id}`)?.type === "branch", j(places(ARJUN)));
  check("C4", "the extra office is his only: Rohan isn't offered it", !places(ROHAN).includes(`office:${pune.id}`), j(places(ROHAN)));
  check("C5", "an office from outside the list is refused", !PS.setExtraOffices(PRIYA, ARJUN, ["OFF-99"]).ok);
  check("C6", "the audit trail has the change", audit().includes("place-office-added"));
  const before = snapshot();
  const nope = inAt("14:00", `office:${mumbai.id}`);
  check("C7", "checking in from an office not on his list (Mumbai) is refused; nothing written", !nope.ok && nope.code === "not-allowed" && snapshot() === before, err(nope));
  const yes = inAt("14:00", `office:${pune.id}`, { lat: 18.5913123, lng: 73.7389456, accuracyM: 20 } /* RD2-D (setup): at Pune */);
  const s = rec(ARJUN)?.sessions?.[0];
  check("C8", "checking in from Pune: the session is a branch office session, named", yes.ok && s?.placeType === "branch" && s.placeRef === `office:${pune.id}` && s.placeName === "Pune branch", j(s));
  check("C9", "RT4a: offices start in Review on fresh data; a located check-in inside the radius is not flagged", PS.placeSettings().mode.office === "review" && (s?.flags ?? []).length === 0 /* RD2-D (behaviour, approved; was: no location goes through, flagged: refused now, tests/live/rd2d.mjs C1) */, j(s?.flags));
  fresh();
  check("C10", "Home is not offered until HR turns it on; a check-in from it is refused", !places(ARJUN).includes("home") && !inAt("14:00", "home", GOOD).ok);
  homeOn();
  const h = CI.checkInChoices(ARJUN, DAY).find((c) => c.place === "home");
  check("C11", "HR turned it on (audited): Home is offered, 'Not saved yet, will be captured'", h?.type === "home" && h.hint === "Not saved yet, will be captured" && !h.disabled, j(h));
}

// ---------- D ----------
section("D. Home: the first capture, the distance, the radius");
{ fresh(); homeOn();
  let before = snapshot();
  const rough = inAt("14:00", "home", { ...GOOD, accuracyM: 80 });
  check("D1", "a reading good to 80 m can't save the place: refused in plain words, nothing written", !rough.ok && rough.code === "inaccurate" && /about 80 m.*50 m or better/.test(rough.error) && snapshot() === before, err(rough));
  const r = inAt("14:00", "home", GOOD);
  const p = SP.homePlaceOf(ARJUN);
  check("D2", "at 23 m: the check-in goes through and Home is saved at 5 decimals", r.ok && r.captured === true && p.lat === 28.48001 && p.lng === 77.08005 && p.state === "saved" && SP.SAVE_DECIMALS === 5, j([err(r), p]));
  check("D3", "...marked a first capture, waiting for HR's check", p.review?.how === "first-capture" && p.review.status === "waiting", j(p.review));
  const s = rec(ARJUN).sessions[0];
  check("D4", "the session keeps the 3-decimal point only, its type and name", s.lat === 28.48 && s.lng === 77.08 && s.placeType === "home" && s.placeName === "Home" && s.placeRef === "home", j(s));
  check("D5", "the full reading is stored nowhere", !snapshot().includes("28.4800123") && !snapshot().includes("77.0800456"));
  check("D6", "the audit trail has the capture", audit().includes("place-captured"));
  check("D7", "Home now reads 'Saved, 100 m radius. Waiting for HR's check'", CI.checkInChoices(ARJUN, DAY).find((c) => c.place === "home")?.hint === "Saved, 100 m radius. Waiting for HR's check");
  outAt("14:30", GOOD);
  // outside the radius (Review, the default for Home)
  const full = Math.round(PL.distanceM(FAR, HOME_PT));
  const rounded = Math.round(PL.distanceM({ lat: CI.roundCoord(FAR.lat), lng: CI.roundCoord(FAR.lng) }, HOME_PT));
  // RD2-D (behaviour, approved): the app's punch outside the radius, or with no location, is refused in every mode; judgePunch's own answer for
  // older callers (no strict) is unchanged: D8 and D10 read it
  before = snapshot();
  const far = inAt("15:00", "home", FAR);
  const jf = SP.judgePunch(ARJUN, "home", FAR, "checkIn", DAY);
  check("D8", "the distance comes from the full reading, not the stored 3-decimal point", jf.ok && jf.extra.distanceM === full && full !== rounded /* RD2-D (read from judgePunch: the punch is refused now) */, j([jf.extra?.distanceM, full, rounded]));
  check("D9", "outside the 100 m radius: refused, saying by how much; nothing written", !far.ok && far.code === "outside" && far.error.includes(`${full - 100} m outside Home`) && snapshot() === before /* RD2-D (behaviour, approved; was: allowed, flagged) */, err(far));
  check("D10", "...judgePunch without strict (Review) still flags it 'outside the place' by the metres past it", jf.extra.outsideByM === full - 100 && jf.extra.flagReasons.includes("outside-place") && jf.extra.radiusM === 100 /* RD2-D (was: the record flagged) */, j(jf.extra));
  const none = inAt("16:00", "home", null);
  check("D11", "no location (denied): refused, nothing written", !none.ok && none.code === "no-location" && snapshot() === before /* RD2-D (behaviour, approved; was: allowed, flagged 'no location') */, err(none));
  // Record: refused too; Block: refused
  PS.savePlaceSettings(PRIYA, { mode: { home: "record" } });
  before = snapshot();
  const quiet = inAt("17:00", "home", FAR);
  check("D12", "Record: outside the radius is refused too (no mode lets it through)", !quiet.ok && quiet.code === "outside" && snapshot() === before /* RD2-D (behaviour, approved; was: kept, nothing flagged) */, err(quiet));
  PS.savePlaceSettings(PRIYA, { mode: { home: "block" } });
  before = snapshot();
  const blocked = inAt("18:00", "home", FAR);
  check("D13", "Block: a check-in outside the radius is refused, saying by how much; nothing written", !blocked.ok && blocked.code === "outside" && blocked.error.includes(`${full - 100} m outside Home`) && snapshot() === before, err(blocked));
  before = snapshot();
  const unread = inAt("18:00", "home", null);
  check("D14", "RT4a: Block refuses a check-in with no location, in plain words; nothing written", !unread.ok && unread.code === "no-location" && unread.error === "Turn on location to check in here, or ask for a regularisation." && snapshot() === before, err(unread));
  check("D15", "the radius per type: Home 100, Temporary 100, offices their own (null)", j(PS.DEFAULT_SETTINGS.radius) === j({ office: null, home: 100, temporary: 100 }) && j(PS.DEFAULT_SETTINGS.mode) === j({ office: "review", home: "review", temporary: "review" }));   // RT4a: offices "review" (was "record")
}

// ---------- E ----------
section("E. HR's check, and nobody edits a saved place directly");
{ fresh();
  const id = capturedHome(false);
  const hr = SP.placesToReview(PRIYA), mgr = SP.placesToReview(SNEHA);
  check("E1", "HR sees Arjun's new Home to check, and may decide", hr.length === 1 && hr[0].id === id && hr[0].canDecide === true && hr[0].personName === "Arjun Kapoor", j(hr));
  check("E2", "Sneha (his manager) sees it read only", mgr.length === 1 && mgr[0].canDecide === false && SP.placesToReview(ROHAN).length === 0);
  check("E3", "the manager can't decide it, nor Arjun his own", !SP.decideReview(SNEHA, id, "confirm").ok && !SP.decideReview(ARJUN, id, "confirm").ok);
  check("E4", "a rejection needs a reason", SP.decideReview(PRIYA, id, "reject", "").field === "note");
  const c = SP.decideReview(PRIYA, id, "confirm");
  check("E5", "HR confirms: the check is done, by Priya; nothing left to check", c.ok && SP.homePlaceOf(ARJUN).review.status === "confirmed" && SP.homePlaceOf(ARJUN).review.by === PRIYA && SP.placesToReview(PRIYA).length === 0 && audit().includes("place-confirmed"), err(c));
  fresh();
  const id2 = capturedHome(false);
  inAt("15:00", "home", GOOD);
  const rj = SP.decideReview(PRIYA, id2, "reject", "That is a cafe, not a home");
  const after = SP.homePlaceOf(ARJUN);
  check("E6", "HR rejects: the place is voided (its point gone) and both sessions that used it are flagged", rj.ok && rj.flagged === 2 && after.state === "voided" && after.lat === null && rec(ARJUN).sessions.every((s) => s.flags.includes("place-rejected")), j([err(rj), rj.flagged, after.state]));
  check("E7", "...Home is shown but can't be used: 'Location rejected: ask for a change'", (() => { const h = CI.checkInChoices(ARJUN, DAY).find((x) => x.place === "home"); return h?.disabled === true && h.hint === "Location rejected: ask for a change"; })());
  check("E8", "the audit trail has the rejection with the count of flagged sessions", (JSON.parse(mem.get("officeos:audit-trail")).events.find((e) => e.kind === "place-rejected")?.detail ?? "").includes("2 sessions flagged"));
  // nobody edits a saved place directly
  fresh();
  const id3 = capturedHome(true);
  const before = snapshot();
  const self = SP.editPlace(ARJUN, ARJUN, id3, { lat: 28.5, lng: 77.1, note: "moved" });
  const boss = SP.editPlace(SNEHA, ARJUN, id3, { lat: 28.5, lng: 77.1, note: "moved" });
  const recapture = SP.saveCapture(ARJUN, "home", { lat: 28.5, lng: 77.1, accuracyM: 5 }, DAY);
  check("E9", "Arjun can't edit his own saved place, nor capture it again; his manager can't edit it; nothing written", !self.ok && !boss.ok && !recapture.ok && snapshot() === before, j([err(self), err(boss), err(recapture)]));
  const pin = SP.editPlace(ADMIN, ARJUN, id3, { lat: 28.4612345, lng: 77.0287654, note: "Moved house, address checked" });
  check("E10", "an Admin (places:manage) may pin it: 5 decimals, and it waits for HR's check again", pin.ok && pin.record.lat === 28.46123 && pin.record.lng === 77.02877 && pin.record.review.how === "pinned" && pin.record.review.status === "waiting", err(pin));
}

// ---------- F ----------
section("F. A temporary place");
{ fresh();
  const ask = (f) => SP.requestTemporaryPlace(ARJUN, { name: "Client site, Pune", from: "2026-12-11", to: "2026-12-12", reason: "Two days at the client", ...f }, DAY);
  check("F1", "checked: a first day in the past, a last day before the first, no reason", ask({ from: "2026-12-09" }).field === "from" && ask({ to: "2026-12-10" }).field === "to" && ask({ reason: "" }).field === "reason");
  const r = ask({});
  const offered = (date) => CI.checkInChoices(ARJUN, date).filter((c) => c.type === "temporary").map((c) => c.label);
  check("F2", "asked: waiting for the manager, not offered yet", r.ok && r.record.state === "pending" && offered("2026-12-11").length === 0, err(r));
  check("F3", "it waits in Sneha's approvals (his manager), not Rohan's", SP.placeDecisionsFor(SNEHA).some((x) => x.id === r.record.id) && SP.placeDecisionsFor(ROHAN).length === 0);
  check("F4", "the same place for the same days can't be asked twice", ask({}).field === "name");
  const ok = SP.decideTemporaryPlace(SNEHA, r.record.id, "approve");
  check("F5", "Sneha approves: offered on 11 and 12 Dec only (not today, not after its end)", ok.ok && j(offered("2026-12-11")) === j(["Client site, Pune"]) && j(offered("2026-12-12")) === j(["Client site, Pune"]) && offered(DAY).length === 0 && offered("2026-12-13").length === 0, err(ok));
  const ref = `temp:${r.record.id}`;
  clock("2026-12-11", "14:00");
  const first = CI.checkInFrom(ARJUN, { kind: "place", place: ref }, GOOD, clock("2026-12-11", "14:00"), T("a"));
  const p = SP.placeById(ARJUN, r.record.id);
  check("F6", "the first check-in there (11 Dec) saves its location, waiting for HR's check; a Temporary place session", first.ok && p.state === "saved" && p.lat === 28.48001 && p.review.how === "first-capture" && rec(ARJUN, "2026-12-11").sessions[0].placeType === "temporary", err(first));
  const lateTry = CI.checkInFrom(ARJUN, { kind: "place", place: ref }, GOOD, clock("2026-12-13", "14:00"), T("a"));
  const judged = SP.judgePunch(ARJUN, ref, GOOD, "checkIn", "2026-12-13");
  check("F7", "after its end date (13 Dec) it can't be used: refused, nothing written for that day", !lateTry.ok && lateTry.code === "not-allowed" && !rec(ARJUN, "2026-12-13")?.checkIn && !judged.ok && judged.code === "expired", j([err(lateTry), err(judged)]));
  check("F8", "a declined request is never offered", (() => { const x = SP.requestTemporaryPlace(ARJUN, { name: "Warehouse", from: "2026-12-14", to: "2026-12-14", reason: "Stock count" }, DAY); SP.decideTemporaryPlace(SNEHA, x.record.id, "reject", "Not needed"); return !offered("2026-12-14").includes("Warehouse"); })());
}

// ---------- G ----------
section("G. A location change");
{ fresh();
  const id = capturedHome(true);
  check("G1", "a change needs a reason", SP.requestPlaceChange(ARJUN, id, "").field === "reason");
  const r = SP.requestPlaceChange(ARJUN, id, "I moved house");
  check("G2", "asked: waiting for the manager, in plain words", r.ok && r.record.status === "waiting-manager" && SP.CHANGE_WORDS["waiting-manager"] === "Waiting for your manager", err(r));
  const two = SP.requestPlaceChange(ARJUN, id, "Again");
  check("G3", "a second request for the same place is refused while one is open", !two.ok && two.field === "placeId" && /already waiting/.test(two.error), err(two));
  check("G4", "it waits in Sneha's approvals", SP.placeDecisionsFor(SNEHA).some((x) => x.id === r.record.id && x.kind === "change"));
  check("G5", "Rohan can't decide it", !SP.decidePlaceChange(ROHAN, r.record.id, "approve").ok);
  const ap = SP.decidePlaceChange(SNEHA, r.record.id, "approve");
  const desk = JSON.parse(mem.get("officeos:it-desk") ?? "null")?.requests ?? [];
  const itr = desk.find((x) => x.id === ap.record?.itRequestId);
  check("G6", "Sneha approves: an IT desk request (place-change) is opened for it", ap.ok && ap.record.status === "waiting-it" && itr?.type === "place-change" && itr.payload?.changeId === r.record.id, j([err(ap), itr]));
  check("G7", "Arjun can't complete his own change; Rohan (no places:manage) can't either", !SP.completePlaceChange(ARJUN, r.record.id, { how: "pin", lat: 28.5, lng: 77.1, note: "done" }).ok && !SP.completePlaceChange(ROHAN, r.record.id, { how: "pin", lat: 28.5, lng: 77.1, note: "done" }).ok);
  const done = SP.completePlaceChange(ADMIN, r.record.id, { how: "pin", lat: 28.4612345, lng: 77.0287654, note: "Address checked on the map" });
  const p = SP.homePlaceOf(ARJUN);
  check("G8", "pinned: the change is done, Home holds the new point (5 decimals), waiting for HR's check", done.ok && done.record.status === "done" && p.lat === 28.46123 && p.review.how === "pinned" && p.review.status === "waiting", err(done));
  check("G9", "...the IT desk request is closed", (JSON.parse(mem.get("officeos:it-desk")).requests.find((x) => x.id === itr?.id)?.status ?? "") !== "open");
  SP.decideReview(PRIYA, p.id, "confirm");
  // a capture at the next check-in
  const r2 = SP.requestPlaceChange(ARJUN, p.id, "Moved again");
  SP.decidePlaceChange(SNEHA, r2.record.id, "approve");
  const arm = SP.completePlaceChange(ADMIN, r2.record.id, { how: "capture", note: "Capture it at the next check-in" }, DAY);
  check("G10", "armed: a capture at the next check-in, for 7 days", arm.ok && arm.record.status === "armed" && arm.record.armedUntil === "2026-12-17" && SP.ARM_DAYS === 7, err(arm));
  check("G11", "Home reads 'A new location will be captured'", CI.checkInChoices(ARJUN, DAY).find((c) => c.place === "home")?.hint === "A new location will be captured");
  const cap = inAt("16:00", "home", { lat: 28.4700049, lng: 77.0500051, accuracyM: 12 });
  const p2 = SP.homePlaceOf(ARJUN);
  check("G12", "the next check-in captures the new point: the change is done, the place waits for HR's check", cap.ok && p2.lat === 28.47 && p2.lng === 77.05001 && p2.review.status === "waiting" && SP.placeChangesOf(ARJUN, DAY).find((c) => c.id === r2.record.id)?.status === "done", j([err(cap), p2.lat, p2.lng]));
  SP.decideReview(PRIYA, p2.id, "confirm");
  const r3 = SP.requestPlaceChange(ARJUN, p2.id, "Once more");
  SP.decidePlaceChange(SNEHA, r3.record.id, "approve");
  SP.completePlaceChange(ADMIN, r3.record.id, { how: "capture", note: "Capture it" }, DAY);
  check("G13", "an armed capture nobody used lapses after 7 days: 'ask again'", SP.placeChangesOf(ARJUN, "2026-12-18").find((c) => c.id === r3.record.id)?.status === "expired" && SP.placeChangesOf(ARJUN, "2026-12-17").find((c) => c.id === r3.record.id)?.status === "armed");
  check("G14", "the audit trail has every step", ["place-change-requested", "place-change-approved", "place-changed", "place-change-armed", "place-captured"].every((k) => audit().includes(k)), j([...new Set(audit())]));
  check("G15", "IT and Admins hold places:manage; HR may name another department (Finance) whose people may then complete them", PS.mayManagePlaces(ADMIN) && !PS.mayManagePlaces(KABIR) && PS.savePlaceSettings(PRIYA, { manageDepartment: "FIN" }).ok && PS.mayManagePlaces(KABIR) && !PS.mayManagePlaces(ROHAN));
}

// ---------- H ----------
section("H. HR's settings");
{ fresh();
  check("H1", "only HR or an Admin saves them", !PS.savePlaceSettings(ARJUN, { maxSessions: 4 }).ok && !PS.savePlaceSettings(SNEHA, { maxSessions: 4 }).ok && PS.savePlaceSettings(ADMIN, { maxSessions: 4 }).ok);
  check("H2", "checked at the field: sessions 1 to 20, a radius 10 to 5000 m, a mode of the three, a real department", PS.savePlaceSettings(PRIYA, { maxSessions: 0 }).field === "maxSessions" && PS.savePlaceSettings(PRIYA, { radius: { home: 5 } }).field === "radius-home" && PS.savePlaceSettings(PRIYA, { mode: { temporary: "maybe" } }).field === "mode-temporary" && PS.savePlaceSettings(PRIYA, { manageDepartment: "NOPE" }).field === "manageDepartment");
  const ok = PS.savePlaceSettings(PRIYA, { radius: { home: 250, office: 300 } });
  check("H3", "saved and audited; an office radius applies to every office", ok.ok && PS.placeSettings().radius.home === 250 && CI.checkInChoices(ARJUN, DAY)[0].hint === "300 m radius" && audit().includes("place-settings-changed"), j(PS.placeSettings()));
}

// ---------- I ----------
section("I. Nothing else moved");
{ fresh();
  check("I1", "147 permissions in 51 modules (MG1; 145 at CI2): places request, approve, manage", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ /* CH1 (behaviour; was 155: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 147: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 145: approvals:delegate, approvals:settings) */ && Object.keys(PM.PERMISSIONS).length === 67 /* CH1 (behaviour; was 55 modules: employment, letters, reminders) */ /* TE1 (behaviour; was 51 modules: travel, advances, pettycash, budgets) */ && j(PM.PERMISSIONS.places) === j(["request", "approve", "manage"]));
  check("I2", "everyone may ask and decide (as their manager); only IT and Admins manage", RO.ROLE_KEYS.every((k) => RO.ROLES[k].permissions.includes("places:request") && RO.ROLES[k].permissions.includes("places:approve")) && j(RO.ROLE_KEYS.filter((k) => RO.ROLES[k].permissions.includes("places:manage"))) === j(["admin", "it"]));
  const before = snapshot();
  CI.checkInChoices(ARJUN, DAY); CI.punchStatus(ARJUN, clock(DAY, "14:00")); CI.todaySessions(ARJUN, clock(DAY, "14:00")); SP.placesToReview(PRIYA); SP.placeDecisionsFor(SNEHA); SP.allPlaceChanges(DAY); PS.placeSettings(); A.dayFor(ARJUN, "2026-12-09"); DS.daySummary(rec(ARJUN, "2026-12-09"));
  check("I3", "the reads write nothing", snapshot() === before);
  const seeded = rec(ARJUN, "2026-12-09") ?? rec(ROHAN, "2026-12-09");
  check("I4", "a seeded record has no sessions field and reads as one session", seeded && !("sessions" in seeded) && DS.sessionsOf(seeded).length === 1 && DS.gapMinutes(seeded) === 0, j(seeded));
  check("I5", "no new person in the seed", S.getAllUsers().every((u) => u.id !== "EMP-1106"));
}

console.log(`\nci2: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);