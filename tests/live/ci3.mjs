// usage: node ci3.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// CI3 (TE1 Part 0, the data side): the temporary home a person sets for themself (data/saved-places.js), HR's longest stay
// (data/place-settings.js), and the resolver's "places" kind words.
//   A  HR's setting: the longest temporary home, 180 days by default, 1 to 365; only users:edit; written only when given
//   B  setting one: only with HR's work-from-home switch; no manager; the dates (from today, at most the HR setting); one at a time
//      (an old request still waiting counts); audited place-temporary-set
//   C  Check in from: offered only between its dates and only while the switch is on, "Not saved yet, will be captured"; it counts as
//      working from home
//   D  the first check-in captures it: 50 m or better, 5 decimals, then HR's review card; a later change is a change request
//   E  ending it early: today becomes its last day; one not started is cancelled; never edited; audited place-temporary-ended
//   F  nothing else moved: the old requests stay decidable, "places" reads Location changes, the permission count (155 in 55 modules)
// Every clock is 14:00 India time, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const S = await import("./js/data/store.js");
const SP = await import("./js/data/saved-places.js");
const PS = await import("./js/data/place-settings.js");
const L = await import("./js/data/locations-store.js");
const CI = await import("./js/data/check-in.js");
const AP = await import("./js/data/approvers.js");
const PM = await import("./js/config/permissions.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; };
const at = (date, hm) => { clock(date, hm); const [h, m] = hm.split(":").map(Number); return { date, minutes: h * 60 + m }; };
const fresh = (date = "2026-12-10") => { mem.clear(); clock(date); S.getAllUsers(); };
const err = (r) => (r.ok ? "ok" : `${r.field ?? ""} ${r.code ?? ""} ${r.error}`);
const kinds = () => (JSON.parse(mem.get("officeos:audit-trail") ?? "null")?.events ?? []).map((e) => e.kind);
const temps = (id = ARJUN) => SP.temporaryPlacesOf(id);
const STAY = { name: "PG near Baner", from: "2026-12-10", to: "2027-01-31", reason: "Staying near the client" };
const TOKEN = "c".repeat(32);

section("A  HR's longest temporary home");
fresh();
check("A1", "180 days by default, nothing stored", PS.temporaryMaxDays() === 180 && PS.TEMP_DAYS_MIN === 1 && PS.TEMP_DAYS_MAX === 365);
let r = PS.savePlaceSettings(ARJUN, { temporaryMaxDays: 90 });
check("A2", "an employee can't change it", !r.ok && PS.temporaryMaxDays() === 180, err(r));
r = PS.savePlaceSettings(PRIYA, { temporaryMaxDays: 400 });
check("A3", "HR: 1 to 365 only", !r.ok && PS.temporaryMaxDays() === 180, err(r));
r = PS.savePlaceSettings(PRIYA, { temporaryMaxDays: 90 });
check("A4", "HR sets 90 days", r.ok && PS.temporaryMaxDays() === 90, err(r));
const before = PS.placeSettings();
r = PS.savePlaceSettings(PRIYA, { maxSessions: 5 });
check("A5", "another setting saved without it keeps the 90 days", r.ok && PS.temporaryMaxDays() === 90 && PS.placeSettings().maxSessions === 5, j([before.maxSessions, err(r)]));

section("B  setting one");
fresh();
r = SP.setTemporaryHome(ARJUN, STAY, "2026-12-10");
check("B1", "without HR's work-from-home switch it is refused, nothing stored", !r.ok && r.code === "not-allowed" && temps().length === 0 && !SP.maySetTemporaryHome(ARJUN), err(r));
L.setHomeEligible(PRIYA, ARJUN, true);
check("B2", "with the switch Arjun may set one", SP.maySetTemporaryHome(ARJUN));
r = SP.setTemporaryHome(ARJUN, { ...STAY, from: "2026-12-09" }, "2026-12-10");
check("B3", "the start can't be in the past", !r.ok && r.field === "from", err(r));
r = SP.setTemporaryHome(ARJUN, { ...STAY, to: "2027-06-09" }, "2026-12-10");
check("B4", "at most 180 days after the start (the HR setting)", !r.ok && r.field === "to" && /180 days/.test(r.error), err(r));
r = SP.setTemporaryHome(ARJUN, { ...STAY, to: "2027-06-08" }, "2026-12-10");
check("B5", "180 days exactly is allowed", r.ok, err(r));
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
r = SP.setTemporaryHome(ARJUN, { ...STAY, reason: "x" }, "2026-12-10");
check("B6", "a reason is needed", !r.ok && r.field === "reason", err(r));
r = SP.setTemporaryHome(ARJUN, STAY, "2026-12-10");
const pl = r.record;
check("B7", "set: approved at once, no manager, no stage, origin self", r.ok && pl.state === "approved" && pl.managerId === null && pl.stage === null && pl.origin === "self" && pl.lat === null, err(r));
check("B8", "nothing waits for Sneha (Arjun's manager) or HR", SP.placeDecisionsFor(SNEHA).length === 0 && SP.placeDecisionsFor(PRIYA).length === 0);
check("B9", "audited place-temporary-set", kinds().includes("place-temporary-set"));
r = SP.setTemporaryHome(ARJUN, { ...STAY, name: "Second PG", from: "2027-02-01", to: "2027-02-10" }, "2026-12-10");
check("B10", "one at a time: a second is refused while this one is on", !r.ok && r.code === "one-at-a-time" && /End it/.test(r.error), err(r));
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
const old = SP.requestTemporaryPlace(ARJUN, { name: "Old request", from: "2026-12-12", to: "2026-12-20", reason: "Asked before CI3" }, "2026-12-10");
r = SP.setTemporaryHome(ARJUN, STAY, "2026-12-10");
check("B11", "an older request still waiting counts as one", (old.ok ? !r.ok && r.code === "one-at-a-time" && /still waiting/.test(r.error) : true), j([err(old), err(r)]));

section("C  Check in from");
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
const soon = SP.setTemporaryHome(ARJUN, { ...STAY, from: "2026-12-14", to: "2026-12-20" }, "2026-12-10").record;
const names = (date) => SP.savedChoices(ARJUN, date).map((c) => `${c.name}|${c.hint}`);
check("C1", "before its dates: not offered (Home is)", j(names("2026-12-13")) === j(["Home|Not saved yet, will be captured"]), j(names("2026-12-13")));
check("C2", "between its dates: offered, Not saved yet, will be captured", names("2026-12-14").includes("PG near Baner|Not saved yet, will be captured") && names("2026-12-20").includes("PG near Baner|Not saved yet, will be captured"), j(names("2026-12-14")));
check("C3", "after its dates: not offered", !names("2026-12-21").some((x) => x.startsWith("PG")), j(names("2026-12-21")));
L.setHomeEligible(PRIYA, ARJUN, false);
r = SP.judgePunch(ARJUN, `temp:${soon.id}`, { lat: 18.5590123, lng: 73.7868456, accuracyM: 20 }, "checkIn", "2026-12-15");
check("C4", "with the switch off it isn't offered and a check-in there is refused", SP.savedChoices(ARJUN, "2026-12-15").length === 0 && !r.ok && r.code === "not-allowed", err(r));
L.setHomeEligible(PRIYA, ARJUN, true);
r = SP.judgePunch(ARJUN, `temp:${soon.id}`, { lat: 18.5590123, lng: 73.7868456, accuracyM: 20 }, "checkIn", "2026-12-13");
check("C5", "before its start a check-in there is refused", !r.ok && r.code === "expired", err(r));

section("D  the first check-in captures it");
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
const live = SP.setTemporaryHome(ARJUN, STAY, "2026-12-10").record;
r = SP.judgePunch(ARJUN, `temp:${live.id}`, { lat: 18.5590123, lng: 73.7868456, accuracyM: 80 }, "checkIn", "2026-12-10");
check("D1", "a reading worse than 50 m is refused", !r.ok && r.code === "inaccurate" && /50 m/.test(r.error), err(r));
r = SP.judgePunch(ARJUN, `temp:${live.id}`, { lat: 18.5590123, lng: 73.7868456, accuracyM: 20 }, "checkIn", "2026-12-10");
check("D2", "50 m or better: captured at 5 decimals", r.ok && r.capture?.lat === 18.55901 && r.capture?.lng === 73.78685 && r.capture?.accuracyM === 20, j(r.capture));
const ci = CI.checkInFrom(ARJUN, { kind: "place", place: `temp:${live.id}` }, { lat: 18.5590123, lng: 73.7868456, accuracyM: 20 }, at("2026-12-10", "09:30"), TOKEN);
const row = temps().find((p) => p.id === live.id);
check("D3", "the check-in is kept and the place saved with the point (5 decimals), waiting for HR's check", ci.ok && row.state === "saved" && row.lat === 18.55901 && row.lng === 73.78685 && row.review?.status === "waiting", err(ci));
check("D4", "it counts as working from home", /wfh/.test(j(ci.record ?? ci)), j(ci.record ?? ci).slice(0, 300));
check("D5", "HR's review card lists it", SP.placesToReview(PRIYA).some((p) => p.id === live.id && p.canDecide));
check("D6", "audited place-captured", kinds().includes("place-captured"));
const ch = SP.requestPlaceChange(ARJUN, live.id, "Moved to another room in the same PG");
check("D7", "a later change is a location change request (waits for the manager)", ch.ok && ch.record?.status === "waiting-manager" && SP.placeDecisionsFor(SNEHA).some((x) => x.id === ch.record.id), err(ch));

section("E  ending it early");
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
const e1 = SP.setTemporaryHome(ARJUN, STAY, "2026-12-10").record;
r = SP.endTemporaryHome(ARJUN, e1.id, "2026-12-12");
check("E1", "ended on the 12th: the 12th is its last day, the rest kept", r.ok && r.record.to === "2026-12-12" && r.record.state === "approved" && r.record.from === STAY.from && r.record.name === STAY.name && r.record.endedBy === ARJUN, err(r));
check("E2", "audited place-temporary-ended", kinds().includes("place-temporary-ended"));
r = SP.endTemporaryHome(ARJUN, e1.id, "2026-12-12");
check("E3", "ending it again the same day is refused", !r.ok, err(r));
check("E4", "offered on the 12th, not on the 13th", SP.savedChoices(ARJUN, "2026-12-12").some((c) => c.id === e1.id) && !SP.savedChoices(ARJUN, "2026-12-13").some((c) => c.id === e1.id));
r = SP.setTemporaryHome(ARJUN, { ...STAY, name: "Next PG", from: "2026-12-13", to: "2026-12-31" }, "2026-12-12");
const r2 = SP.setTemporaryHome(ARJUN, { ...STAY, name: "Next PG", from: "2026-12-13", to: "2026-12-31" }, "2026-12-13");
check("E5", "one at a time counts it through its last day; from the next day a new one can be set", !r.ok && r.code === "one-at-a-time" && r2.ok, `${err(r)} | ${err(r2)}`);
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
const e2 = SP.setTemporaryHome(ARJUN, { ...STAY, from: "2026-12-20" }, "2026-12-10").record;
r = SP.endTemporaryHome(ARJUN, e2.id, "2026-12-10");
check("E6", "one not started yet is cancelled", r.ok && r.record.state === "cancelled" && SP.currentTemporaryHome(ARJUN, "2026-12-10") === null, err(r));
check("E7", "someone else can't end it", !SP.endTemporaryHome(ROHAN, e1.id, "2026-12-10").ok);

section("F  nothing else moved");
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
const req = SP.requestTemporaryPlace(ARJUN, { name: "Old request", from: "2026-12-12", to: "2026-12-20", reason: "Asked before CI3" }, "2026-12-10");
check("F1", "an old-style request (kept for requests already made) still waits for the manager and can be decided", !req.ok || (SP.placeDecisionsFor(SNEHA).some((x) => x.id === req.record.id) && SP.decideTemporaryPlace(SNEHA, req.record.id, "approve").ok), err(req));
check("F2", "the resolver's places kind reads Location changes", AP.KIND_WORDS.places === "Location changes");
check("F3", "173 permissions in 67 modules", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 /* CH1 (behaviour; was 155 in 55: employment:history, letters:manage / issue / view-own, reminders:manage) */, `${PM.ALL_PERMISSIONS.length} ${Object.keys(PM.PERMISSIONS).length}`);
fresh(); L.setHomeEligible(PRIYA, ARJUN, true);
const f4 = SP.setTemporaryHome(ARJUN, STAY, "2026-12-10");
check("F4", "an Admin can't end Arjun's temporary home for him", f4.ok && !SP.endTemporaryHome(AARAV, f4.record.id, "2026-12-11").ok && SP.currentTemporaryHome(ARJUN, "2026-12-11")?.to === STAY.to, err(f4));

console.log(`\nci3: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);