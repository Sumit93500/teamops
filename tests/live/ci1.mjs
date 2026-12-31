// usage: node ci1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// CI1: the dashboard's one Check in / Check out button (data/check-in.js, data/clients.js) on the QF1 direct punch.
//   A  every punch has a source (manual for the web); a record without one reads as manual; the visit punch's own "source" doesn't confuse it
//   B  the location: read once by the page, stored ROUNDED (3 decimals, accuracy to 10 m); none, denied or unusable = "location not captured"
//      RD2-D (behaviour, approved): with none the punch is REFUSED, check-in and check-out (tests/live/rd2d.mjs has the punch rules)
//   C  the choices: the person's places (homes only when HR approved and they set one), Client visit only with visits:request
//   D  where the day stands: check-in, check-out with the time so far, done, a missing check-out on an earlier day
//   E  a client visit: from the list, a typed new client (provisional, flagged for review), today's own visit, no location (needs the manager's OK)
//   F  nothing else moved: reads write nothing, the permission count is unchanged, the stored records have no new field unless a punch gave one
// Every clock is 14:00 India time or later and before 05:30 the next day India time, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const S = await import("./js/data/store.js");
const A = await import("./js/data/attendance-store.js");
const CI = await import("./js/data/check-in.js");
const CL = await import("./js/data/clients.js");
const L = await import("./js/data/locations-store.js");
const VS = await import("./js/data/visits-store.js");
const PM = await import("./js/config/permissions.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const PRIYA = "EMP-1003", ARJUN = "EMP-1105", ROHAN = "EMP-1042", SNEHA = "EMP-1029", ADMIN = "EMP-1001";
const T = (c) => c.repeat(32);
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return { date, minutes: h * 60 + mi }; };
const fresh = (date, hm = "14:00") => { mem.clear(); const n = clock(date, hm); A.monthFor(ADMIN, Number(date.slice(0, 4)), Number(date.slice(5, 7))); return n; };
const rec = (id, date) => A.storedRecord(id, date);
const snapshot = () => j([...mem.entries()].sort());
const err = (r) => (r.ok ? "ok" : `${r.code ?? ""} ${r.error}`);
const HOME = { address: "12 MG Road, Gurugram", lat: 28.48, lng: 77.08 };
const READING = { lat: 28.4524123, lng: 77.0722456, accuracyM: 23 };   // RD2-D (setup; was 28.459497, 77.026638, 4.4 km from the Head office: outside is refused now)
const HOME_AT = { lat: 28.4800123, lng: 77.0800456, accuracyM: 23 };   // RD2-D (setup): at HOME

// ---------- A ----------
section("A. The source of a punch");
{ let now = fresh("2026-12-10");
  const r = CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, READING, now, T("a"));
  const x = rec(ARJUN, "2026-12-10");
  check("A1", "a web check-in is source manual", r.ok && x?.checkInSource === "manual", err(r));
  now = clock("2026-12-10", "18:20");   // RD2-D (setup; was 18:40: after the shift's end a check-out is refused now)
  const o = CI.checkOutNow(ARJUN, READING, now, T("a"));
  check("A2", "a web check-out is source manual", o.ok && rec(ARJUN, "2026-12-10").checkOutSource === "manual", err(o));
  check("A3", "punchSourceOf reads the stored source", CI.punchSourceOf(rec(ARJUN, "2026-12-10"), "checkIn") === "manual" && CI.punchSourceOf(rec(ARJUN, "2026-12-10"), "checkOut") === "manual");
  check("A4", "a record made before CI1 (no source field) reads as manual, and nothing is written to give it one", (() => { const b = snapshot(); const old = { checkIn: "09:00", source: "punch" }; return CI.punchSourceOf(old) === "manual" && CI.punchSourceOf(old, "checkOut") === "manual" && snapshot() === b; })());
  check("A5", "an unknown source value reads as manual; the four sources are kept", CI.punchSourceOf({ checkInSource: "gps" }) === "manual" && j(CI.PUNCH_SOURCES) === j(["manual", "mobile", "biometric", "integration"]) && ["mobile", "biometric", "integration"].every((s) => CI.punchSourceOf({ checkInSource: s }) === s));
  check("A6", "the record's own `source` field (punch) is left as it was", rec(ARJUN, "2026-12-10").source === "punch");
}

// ---------- B ----------
section("B. The location: read once, rounded, never blocking");
{ check("B1", "roundCoord keeps 3 decimals", CI.roundCoord(28.459497) === 28.459 && CI.roundCoord(77.026638) === 77.027 && CI.LOCATION_DECIMALS === 3);
  const l = CI.locationFields(READING);
  check("B2", "a reading is rounded (3 decimals) and its accuracy to the nearest 10 m (at least 10)", l.lat === 28.452 && l.lng === 77.072 /* RD2-D (the reading moved; was 28.459, 77.027) */ && l.accuracyM === 20 && l.note === null && CI.locationFields({ ...READING, accuracyM: 3 }).accuracyM === 10, j(l));
  for (const [name, bad] of [["null", null], ["undefined", undefined], ["a word", "denied"], ["no numbers", {}], ["a latitude off the planet", { lat: 95, lng: 10, accuracyM: 5 }], ["NaN", { lat: NaN, lng: 1 }]]) {
    const f = CI.locationFields(bad);
    check(`B3`, `${name}: location not captured, no numbers`, f.lat === null && f.lng === null && f.accuracyM === null && f.note === "location not captured");
  }
  let now = fresh("2026-12-10");
  const r = CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, READING, now, T("a"));
  const x = rec(ARJUN, "2026-12-10");
  check("B4", "the record keeps the rounded place only", r.ok && x.checkInLat === 28.452 && x.checkInLng === 77.072 /* RD2-D (the reading moved) */ && x.checkInAccuracyM === 20 && x.checkInLocationNote === null && r.located === true, j([x.checkInLat, x.checkInLng, x.checkInAccuracyM]));
  check("B5", "the exact reading is nowhere in the stored data", !snapshot().includes("28.4524123") && !snapshot().includes("77.0722456") /* RD2-D (the reading moved) */);
  now = fresh("2026-12-10");
  const n = CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, null, now, T("a"));
  const y = rec(ARJUN, "2026-12-10");
  check("B6", "denied / unavailable / timed out (no reading): the punch is refused, nothing written", !n.ok && n.code === "no-location" && y === null /* RD2-D (behaviour, approved; was: made, stored as location not captured) */, err(n));
  CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, READING, now, T("a"));
  const o = CI.checkOutNow(ARJUN, null, clock("2026-12-10", "18:20"), T("a"));
  check("B7", "the same for a check-out", !o.ok && o.code === "no-location" && rec(ARJUN, "2026-12-10").checkOut === null /* RD2-D (behaviour, approved; was: made as not captured at 18:40) */, err(o));
  const src = (await import("node:fs")).readFileSync(new URL("./js/data/check-in.js", import.meta.url), "utf8");
  check("B8", "the data module never reads the device's location itself (the page does, on the press)", !/geolocation|getCurrentPosition|watchPosition/.test(src));
}

// ---------- C ----------
section("C. The choices");
{ fresh("2026-12-10");
  let c = CI.checkInChoices(ARJUN);
  check("C1", "an employee: their own office, then Client visit", c.length >= 2 && c[0].kind === "place" && c[0].place === "head" && c[c.length - 1].kind === "client", j(c.map((x) => x.key)));
  check("C2", "no home place until HR approves it and the person sets one", !c.some((x) => /home/i.test(x.place ?? "")));
  L.setHomeEligible(PRIYA, ARJUN, true);
  check("C3", "approved but no home set yet: Home is offered, to be captured at the first check-in there", CI.checkInChoices(ARJUN).some((x) => x.place === "home" && x.hint === "Not saved yet, will be captured") /* CI2 (behaviour; was still none: Home is saved at its first check-in) */);
  L.setOwnHome(ARJUN, "permanent", HOME);
  c = CI.checkInChoices(ARJUN);
  check("C4", "approved and set: Permanent home appears (by its name), still no Temporary home", c.some((x) => x.place === "home" && x.label === "Home") /* CI2 (behaviour; was homePermanent, "Permanent home": the saved Home) */ && !c.some((x) => x.place === "homeTemporary"), j(c.map((x) => x.key)));
  L.setOwnHome(ARJUN, "temporary", { address: "5 Park Street, Delhi", lat: 28.61, lng: 77.2 });
  check("C5", "a temporary home too", !CI.checkInChoices(ARJUN).some((x) => x.place === "homeTemporary") /* CI2 (behaviour; was offered: temporary places replace the temporary home) */);
  L.setHomeEligible(PRIYA, ARJUN, false);
  check("C6", "HR turns it off: the homes go", !CI.checkInChoices(ARJUN).some((x) => /home/i.test(x.place ?? "")));
  check("C7", "the Admin may check in from every active office (as before)", CI.checkInChoices(ADMIN).filter((x) => x.kind === "place").length === (await import("./js/data/offices-store.js")).getOffices().length, j(CI.checkInChoices(ADMIN).map((x) => x.key)));
  check("C8", "someone who isn't there gets no choices", CI.checkInChoices("EMP-9999").length === 0);
  L.setHomeEligible(PRIYA, ARJUN, true);
  const now = fresh("2026-12-10"); L.setHomeEligible(PRIYA, ARJUN, true); L.setOwnHome(ARJUN, "permanent", HOME);
  const h = CI.checkInFrom(ARJUN, { kind: "place", place: "home" /* CI2 (behaviour; was homePermanent) */ }, HOME_AT /* RD2-D (setup; was null) */, now, T("a"));
  check("C9", "checking in from the permanent home: work from home, the home named", h.ok && rec(ARJUN, "2026-12-10").mode === "wfh" && rec(ARJUN, "2026-12-10").checkInPlace === "home" /* CI2 (behaviour; was homePermanent) */, err(h));
  const n2 = fresh("2026-12-10");
  const bad = CI.checkInFrom(ARJUN, { kind: "place", place: "homeTemporary" }, null, n2, T("a"));
  check("C10", "a home that isn't approved is refused, nothing written", !bad.ok && bad.code === "not-allowed" && rec(ARJUN, "2026-12-10") === null, err(bad));
}

// ---------- D ----------
section("D. Where the day stands");
{ let now = fresh("2026-12-10");
  let s = CI.punchStatus(ARJUN, now);
  check("D1", "before any punch: check-in is next, no refusal", s.action === "check-in" && s.refusal === null && s.missed === null, j(s));
  now = fresh("2026-12-10", "06:00");
  s = CI.punchStatus(ARJUN, now);
  check("D2", "before the window opens: check-in next, with the attendance rules' words as the refusal", s.action === "check-in" && /opens at/i.test(s.refusal ?? ""), j(s));
  now = fresh("2026-12-10", "14:00");
  CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, READING /* RD2-D (setup; was null) */, now, T("a"));
  now = clock("2026-12-10", "17:05");
  s = CI.punchStatus(ARJUN, now);
  check("D3", "checked in: the same button is Check out, with 3 h 05 m so far", s.action === "check-out" && s.via === "office" && s.since === "14:00" && s.minutes === 185 && CI.soFar(s.minutes) === "3h 05m", j(s));
  check("D4", "the time so far in words", CI.soFar(45) === "45 min" && CI.soFar(60) === "1h 00m" && CI.soFar(-5) === "0 min");
  CI.checkOutNow(ARJUN, READING /* RD2-D (setup; was null) */, now, T("a"));
  s = CI.punchStatus(ARJUN, now);
  check("D5", "checked out: done, with both times", s.action === "check-in" && s.again === true && s.lastOut === "17:05" /* CI2 (behaviour; was done with both times: another check-in may follow) */, j(s));
  check("D6", "a second check-in is refused in the rules' words, nothing more written", (() => { const b = snapshot(); const r = CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, null, now, T("a")); return !r.ok && r.code === "too-soon" /* CI2 (behaviour; was /already/: a second check-in may follow, but not in the same minute) */ && snapshot() === b; })());
  // a missing check-out on an earlier day
  now = fresh("2026-12-10");
  CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, READING /* RD2-D (setup; was null) */, now, T("a"));
  now = clock("2026-12-14", "14:00");
  s = CI.punchStatus(ARJUN, now);
  check("D7", "a check-in left open on an earlier day: said, with the day, and today's check-in still works", s.missed?.date === "2026-12-10" && s.missed.checkIn === "14:00" && s.action === "check-in", j(s));
  check("D8", "no missing check-out when it is today's open one", (() => { fresh("2026-12-10"); CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, READING /* RD2-D (setup; was null) */, clock("2026-12-10"), T("a")); return CI.punchStatus(ARJUN, clock("2026-12-10", "16:00")).missed === null; })());
  check("D9", "someone who isn't there: none", CI.punchStatus("EMP-9999", now).action === "none");
  check("D10", "check out with no check-in: refused, nothing written", (() => { fresh("2026-12-10"); const b = snapshot(); const r = CI.checkOutNow(ARJUN, null, clock("2026-12-10"), T("a")); return !r.ok && r.code === "no-check-in" && snapshot() === b; })());
}

// ---------- E ----------
section("E. A client visit");
{ let now = fresh("2026-12-10");
  check("E1", "the client list: the fixed clients first, none provisional", CL.clientsList().length === CL.CLIENTS.length && CL.clientsList().every((c) => !c.provisional) && CL.CLIENTS.length >= 3);
  const r = CI.checkInFrom(ARJUN, { kind: "client", clientId: "C-1" }, READING, now, T("a"));
  const v = VS.visitsFor(ARJUN)[0];
  check("E2", "a client from the list: a same-day visit for it, checked in (the reading is the visit punch)", r.ok && r.via === "visit" && v?.siteName === "Northwind Traders" && v.kind === "client" && v.status === "in-progress" && v.days["2026-12-10"].in.time === "14:00", err(r));
  check("E3", "no provisional client was made for a listed one", CL.clientsList().length === CL.CLIENTS.length && r.newClient === false);
  check("E4", "no office check-in is made for a visit (the visit is the day's record)", rec(ARJUN, "2026-12-10") === null);
  const s = CI.punchStatus(ARJUN, clock("2026-12-10", "16:30"));
  check("E5", "the status says check-out via the visit, with the site and the time so far", s.action === "check-out" && s.via === "visit" && s.siteName === "Northwind Traders" && s.minutes === 150, j(s));
  const o0 = CI.checkOutNow(ARJUN, null, clock("2026-12-10", "17:30"));
  const o = CI.checkOutNow(ARJUN, READING, clock("2026-12-10", "17:30"));
  check("E6", "checked out of the visit (no location: refused; with one: made); the visit completes", !o0.ok && o0.code === "no-location" && o.ok && o.via === "visit" && VS.visitsFor(ARJUN)[0].days["2026-12-10"].out.source === "gps" && VS.visitsFor(ARJUN)[0].status === "completed" /* RD2-D (behaviour, approved; was: stored as unavailable, waiting for the manager's OK) */, `${err(o0)} / ${err(o)}`);
  check("E7", "done for the day", CI.punchStatus(ARJUN, clock("2026-12-10", "17:31")).action === "check-in" /* CI2 (behaviour; was done: another check-in may follow) */);
  // a new client typed by hand
  now = fresh("2026-12-10");
  const before9 = snapshot();
  const n0 = CI.checkInFrom(ARJUN, { kind: "client", clientName: "  Acme   Gadgets Ltd " }, null, now, T("a"));
  const unchanged9 = snapshot() === before9;
  const n = CI.checkInFrom(ARJUN, { kind: "client", clientName: "  Acme   Gadgets Ltd " }, READING /* RD2-D (setup; was null) */, now, T("a"));
  const added = CL.clientsList().find((c) => c.name === "Acme Gadgets Ltd");
  check("E8", "a typed client: visit made under the tidied name, saved as a provisional client", n.ok && n.newClient === true && added?.provisional === true && VS.visitsFor(ARJUN)[0].siteName === "Acme Gadgets Ltd", err(n));
  check("E9", "no location: the visit punch is refused, and neither the visit nor the new client is written", !n0.ok && n0.code === "no-location" && unchanged9 /* RD2-D (behaviour, approved; was: stored unavailable, waiting for an OK) */, err(n0));
  const rv = CL.clientsToReview(ROHAN), mgr = S.getUser(ARJUN) && CL.clientsToReview(PRIYA);
  const arjunsManager = (await import("./js/data/reporting.js")).managerOf(ARJUN);
  check("E10", "flagged for review: the adder's manager and HR see it, an unrelated colleague doesn't", CL.clientsToReview(arjunsManager).some((c) => c.name === "Acme Gadgets Ltd") && CL.clientsToReview(PRIYA).some((c) => c.name === "Acme Gadgets Ltd") && !CL.clientsToReview(ROHAN === arjunsManager ? SNEHA : ROHAN).some((c) => c.name === "Acme Gadgets Ltd"), j([arjunsManager, rv.length, mgr.length]));
  const cf = CL.confirmClient(PRIYA, added.id);
  check("E11", "reviewed: confirmed, no longer provisional, off the review list", cf.ok && !CL.clientsList().find((c) => c.id === added.id).provisional && CL.clientsToReview(PRIYA).length === 0, err(cf));
  check("E12", "an unrelated person can't confirm", (() => { const x = CL.addProvisionalClient(ARJUN, "Zed Corp"); return !CL.confirmClient(ROHAN === arjunsManager ? SNEHA : ROHAN, x.client.id).ok; })());
  // the same name typed again is the same client; a name on the list isn't added
  check("E13", "a name already known (any case) is not added again", (() => { const a = CL.addProvisionalClient(ARJUN, "northwind  traders"); return a.ok && a.created === false && a.client.id === "C-1"; })());
  check("E14", "a name too short or too long is refused", !CL.addProvisionalClient(ARJUN, "A").ok && !CL.addProvisionalClient(ARJUN, "x".repeat(81)).ok);
  // today's own visit is used
  now = fresh("2026-12-10");
  CI.checkInFrom(ARJUN, { kind: "client", clientId: "C-2" }, READING, now, T("a"));
  check("E15", "picking nothing when today already has a visit uses that visit (no second visit)", (() => { CI.checkOutNow(ARJUN, READING, clock("2026-12-10", "15:00")); return VS.visitsFor(ARJUN).length === 1; })());
  now = fresh("2026-12-10");
  const noname = CI.checkInFrom(ARJUN, { kind: "client" }, READING /* RD2-D (setup; was null: the location is checked first now) */, now, T("a"));
  check("E16", "no client chosen and none typed: refused, nothing written", !noname.ok && noname.code === "client" && VS.visitsFor(ARJUN).length === 0, err(noname));
  // an office check-in today stops a visit check-in
  now = fresh("2026-12-10");
  CI.checkInFrom(ARJUN, { kind: "place", place: "head" }, READING /* RD2-D (setup; was null) */, now, T("a"));
  const b = snapshot();
  const late = CI.checkInFrom(ARJUN, { kind: "client", clientId: "C-1" }, null, now, T("a"));
  check("E17", "already checked in at the office: a client visit is refused, nothing written", !late.ok && /already checked in at the office/i.test(late.error) && snapshot() === b, err(late));
  // a good reading is stored as the visit's punch
  now = fresh("2026-12-10");
  CI.checkInFrom(ARJUN, { kind: "client", clientId: "C-3" }, READING, now, T("a"));
  const p = VS.visitsFor(ARJUN)[0].days["2026-12-10"].in;
  check("E18", "with a reading the visit punch is a located one, stored rounded (not waiting for an OK)", p.source === "gps" && p.needsOk === false && p.lat === 28.452 && p.lng === 77.072 /* RD2-D (the reading moved) */, j(p));
  const poor = fresh("2026-12-10");
  const pr = CI.checkInFrom(ARJUN, { kind: "client", clientId: "C-3" }, { ...READING, accuracyM: 500 }, poor, T("a"));
  check("E19", "a reading worse than 200 m is refused, no visit made", !pr.ok && pr.code === "inaccurate" && VS.visitsFor(ARJUN).length === 0 /* RD2-D (behaviour, approved; was: never blocks, made as unavailable) */, err(pr));
}

// ---------- F ----------
section("F. Nothing else moved");
{ const now = fresh("2026-12-10");
  const before = snapshot();
  CI.checkInChoices(ARJUN); CI.punchStatus(ARJUN, now); CI.missedCheckOut(ARJUN, now); CI.choiceRefusal(ARJUN, { kind: "place", place: "head" }, now); CL.clientsList(); CL.clientsToReview(PRIYA); CI.locationFields(READING);
  check("F1", "reads write nothing", snapshot() === before);
  check("F2", "the permission count is unchanged by CI1 (142; CI2 made it 145, MG1 147)", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ /* CH1 (behaviour; was 155: employment:history, letters:manage / issue / view-own, reminders:manage) */ /* TE1 (behaviour; was 147: the travel, advances, petty cash and budgets permissions) */ /* MG1 (behaviour; was 145: approvals:delegate, approvals:settings) */ /* CI2 (behaviour; was 142: places:request, places:approve, places:manage) */ && PM.ALL_PERMISSIONS.includes("attendance:mark"), String(PM.ALL_PERMISSIONS.length));
}
{ const DP = await import("./js/data/direct-punch.js");
  const now = fresh("2026-12-10");
  const r = DP.checkInDirect(ARJUN, "office", "head", T("a"), now);
  const x = rec(ARJUN, "2026-12-10");
  check("F4", "QF1's own call (no extra) records no source and no location field, as before", r.ok && !("checkInSource" in x) && !("checkInLat" in x) && !("checkInLocationNote" in x), j(Object.keys(x)));
  check("F5", "...and such a record reads as manual", CI.punchSourceOf(x) === "manual");
}
console.log(`\nci1: ${passed} passed, ${failed} failed`);