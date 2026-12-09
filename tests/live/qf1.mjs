// usage: node qf1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// QF1: checking in and out with one press, without the device location (data/direct-punch.js).
//   A  a check-in: the chosen place (one of the person's) is named, no distance, no location needed; a place that isn't theirs, an
//      unknown person and the device limit are refused before anything is written; someone with no place checks in with none;
//      home is work from home; the attendance rules still refuse (the window, a day off) in their own words
//   B  a check-out: stamped with the open check-in's place (never "a different place"); a different or shared device still flagged;
//      a night shift's check-out next morning finds yesterday's place
//   C  the old path before the shift rules (26 Nov): the same
//   D  nothing else moved: the place check (checkInAt / checkOutAt / judgePlace) still refuses without a reading; reads write nothing;
//      Nova's answer no longer says checking in reads the location
// Every clock is 14:00 India time or later and before 05:30 the next day India time, so the date is the same in India, UTC and Los Angeles
// (the night shift's next morning is read in office time by the shift path, whatever the zone).
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const S = await import("./js/data/store.js");
const A = await import("./js/data/attendance-store.js");
const DP = await import("./js/data/direct-punch.js");
const L = await import("./js/data/locations-store.js");
const D = await import("./js/data/devices-store.js");
const SP = await import("./js/data/shift-punch.js");
const SA = await import("./js/data/shift-assignments.js");
const NV = await import("./js/data/nova.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const ADMIN = "EMP-1001", PRIYA = "EMP-1003", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const T = (c) => c.repeat(32);
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return { date, minutes: h * 60 + mi }; };
// the old path (before the shift rules) reads the LOCAL clock, as it always has (att3 runs it at 09:20 local in each zone): 14:00 local
const local = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = new RealDate(y, m - 1, d, h, mi).getTime(); return { date, minutes: h * 60 + mi }; };
const fresh = (date, hm = "14:00") => { mem.clear(); const n = clock(date, hm); A.monthFor(ADMIN, Number(date.slice(0, 4)), Number(date.slice(5, 7))); return n; };
const rec = (id, date) => A.storedRecord(id, date);
// a new hire (no seeded attendance): AT1's way
const hire = () => { const r = S.addUser(ADMIN, { name: "Nia Hart", email: "nia.hart@northwind.com", department: "ENG", designation: "Software Engineer", role: "emp", dateOfJoining: "2 Nov 2026", employmentType: "Full-time", reportingManagerId: SNEHA }); if (!r.ok) throw new Error(r.error); return S.getAllUsers().find((u) => u.email === "nia.hart@northwind.com").id; };
const snapshot = () => j([...mem.entries()].sort());
const err = (r) => (r.ok ? "ok" : `${r.code ?? ""} ${r.error}`);
const HOME = { address: "12 MG Road, Gurugram", lat: 28.48, lng: 77.08 };

// ---------- A ----------
section("A. A check-in with one press (the shift path, Thu 10 Dec)");
{ let now = fresh("2026-12-10");
  const r = DP.checkInDirect(ARJUN, "office", "head", T("a"), now);
  const x = rec(ARJUN, "2026-12-10");
  check("A1", "no location given or read: checked in at 14:00 from the head office, no distance, office work", r.ok && x?.checkIn === "14:00" && x.checkInPlace === "head" && x.checkInDistanceM === null && x.mode === "office", err(r));
  check("A2", "...this browser registered as Arjun's device, the record names it, not flagged", D.devicesFor(ARJUN, ARJUN).records?.length === 1 && x.checkInDeviceId === D.devicesFor(ARJUN, ARJUN).records[0].id && x.flagged === false);
  check("A3", "a second check-in the same day is refused in the attendance rules' words", /already checked in/i.test(err(DP.checkInDirect(ARJUN, "office", "head", T("a"), now))));
  now = fresh("2026-12-10");
  const r2 = DP.checkInDirect(ARJUN, "office", undefined, T("a"), now);
  check("A4", "no place chosen: the person's first place (their office)", r2.ok && rec(ARJUN, "2026-12-10")?.checkInPlace === "head", err(r2));
  now = fresh("2026-12-10");
  let before = snapshot();
  const bad = DP.checkInDirect(ARJUN, "office", "office:OFF-9", T("a"), now);
  check("A5", "a place that isn't one of the person's is refused (not-allowed) and nothing is written", !bad.ok && bad.code === "not-allowed" && snapshot() === before, err(bad));
  before = snapshot();
  const nobody = DP.checkInDirect("EMP-9999", "office", undefined, T("a"), now);
  check("A6", "an unknown person is refused and nothing is written", !nobody.ok && nobody.code === "no-employee" && snapshot() === before, err(nobody));
  D.useDevice(ARJUN, T("b")); D.useDevice(ARJUN, T("c"));
  before = snapshot();
  const lim = DP.checkInDirect(ARJUN, "office", "head", T("d"), now);
  check("A7", "the device limit still refuses (the device check stays) and nothing is written", !lim.ok && lim.code === "device-limit" && snapshot() === before, err(lim));
  // home: home-eligible with a permanent home; work from home
  now = fresh("2026-12-10");
  L.setHomeEligible(PRIYA, ARJUN, true); L.setOwnHome(ARJUN, "permanent", HOME);
  const h = DP.checkInDirect(ARJUN, "wfh", "homePermanent", T("a"), now);
  check("A8", "from the permanent home: work from home, the home named, no distance", h.ok && rec(ARJUN, "2026-12-10")?.mode === "wfh" && rec(ARJUN, "2026-12-10").checkInPlace === "homePermanent" && rec(ARJUN, "2026-12-10").checkInDistanceM === null, err(h));
  // no place at all: no office anywhere
  now = fresh("2026-12-10");
  mem.set("officeos:offices", j({ version: 1, nextNum: 1, assignments: {}, records: [] }));
  check("A9", "someone with no place set: placesFor is empty, and directPlaceFor answers none (no refusal)", L.placesFor(ARJUN).length === 0 && DP.directPlaceFor(ARJUN).ok && DP.directPlaceFor(ARJUN).place === null);
  const np = DP.checkInDirect(ARJUN, "office", undefined, T("a"), now);
  check("A10", "...checks in all the same, as office work, no place named (QF1: the location never blocks)", np.ok && rec(ARJUN, "2026-12-10")?.checkInPlace === null && rec(ARJUN, "2026-12-10").mode === "office", err(np));
  // the attendance rules still decide: before the window, on a weekly off (Sunday)
  now = fresh("2026-12-10", "06:00");
  check("A11", "before the check-in window opens: refused in the shift path's words, nothing written", (() => { const b = snapshot(); const z = DP.checkInDirect(ARJUN, "office", "head", T("a"), now); return !z.ok && /opens at/i.test(z.error) && snapshot() === b; })());
  now = fresh("2026-12-13");
  check("A12", "on the weekly off (Sunday 13 Dec): refused as before", /weekly off|no attendance is needed/i.test(err(DP.checkInDirect(ARJUN, "office", "head", T("a"), now))));
}

// ---------- B ----------
section("B. A check-out with one press");
{ let now = fresh("2026-12-10");
  DP.checkInDirect(ARJUN, "office", "head", T("a"), now);
  now = clock("2026-12-10", "18:40");
  const o = DP.checkOutDirect(ARJUN, T("a"), now);
  const x = rec(ARJUN, "2026-12-10");
  check("B1", "checked out at 18:40: the check-in's place, no distance, not flagged", o.ok && x?.checkOut === "18:40" && x.checkOutPlace === "head" && x.checkOutDistanceM === null && x.flagged === false, err(o));
  check("B2", "a second check-out is refused in the rules' words", /already checked out/i.test(err(DP.checkOutDirect(ARJUN, T("a"), now))));
  // checked in from home: the check-out is stamped home (no place-changed, whatever the device's position would be)
  now = fresh("2026-12-10");
  L.setHomeEligible(PRIYA, ARJUN, true); L.setOwnHome(ARJUN, "permanent", HOME);
  DP.checkInDirect(ARJUN, "wfh", "homePermanent", T("a"), now);
  DP.checkOutDirect(ARJUN, T("a"), clock("2026-12-10", "18:40"));
  const hx = rec(ARJUN, "2026-12-10");
  check("B3", "in at home, out: stamped home, never flagged place-changed", hx?.checkOutPlace === "homePermanent" && !hx.flagReasons.includes("place-changed") && hx.flagged === false, j(hx));
  // another device for the check-out: still flagged device-changed
  now = fresh("2026-12-10");
  DP.checkInDirect(ARJUN, "office", "head", T("a"), now);
  DP.checkOutDirect(ARJUN, T("b"), clock("2026-12-10", "18:40"));
  const dx = rec(ARJUN, "2026-12-10");
  check("B4", "checked out from another device: flagged device-changed (as before)", dx?.flagged === true && j(dx.flagReasons) === j(["device-changed"]), j(dx?.flagReasons));
  // a device registered to someone else: flagged shared-device on the check-in
  now = fresh("2026-12-10");
  D.useDevice(SNEHA, T("e"));
  DP.checkInDirect(ARJUN, "office", "head", T("e"), now);
  check("B5", "a device registered to someone else: the check-in goes through, flagged shared-device", rec(ARJUN, "2026-12-10")?.flagged === true && j(rec(ARJUN, "2026-12-10").flagReasons) === j(["shared-device"]));
  now = fresh("2026-12-10");
  check("B6", "check out before checking in: refused, nothing written", (() => { const b = snapshot(); const z = DP.checkOutDirect(ARJUN, T("a"), now); return !z.ok && /check in first/i.test(z.error) && snapshot() === b; })());
  // a night shift: in at 22:10 on 10 Dec, out at 07:05 on 11 Dec: yesterday's record, its place
  now = fresh("2026-12-01");
  const NIA = hire();
  const as = SA.assignShift(PRIYA, NIA, "SH-3", "2026-12-10", "2026-12-10", "", "2026-12-01");
  now = clock("2026-12-10", "22:10");
  const ni = DP.checkInDirect(NIA, "office", "head", T("f"), now);
  now = clock("2026-12-11", "07:05");
  const no = DP.checkOutDirect(NIA, T("f"), { date: "2026-12-11", minutes: 7 * 60 + 5 });
  const nx = rec(NIA, "2026-12-10");
  check("B7", "a night shift: the next morning's check-out completes 10 Dec, stamped with its check-in's place, not flagged", as.ok && ni.ok && no.ok && nx?.checkOut === "07:05" && nx.checkOutPlace === "head" && nx.flagged === false, j([err(as), err(ni), err(no), nx]));
}

// ---------- C ----------
section("C. The old path before the shift rules (Thu 26 Nov)");
{ let now = fresh("2026-11-26"); now = local("2026-11-26");
  const r = DP.checkInDirect(ARJUN, "office", "head", T("a"), now);
  const x = rec(ARJUN, "2026-11-26");
  check("C1", "checked in at 14:00 through the old path, the head office named, no distance", r.ok && x?.checkIn === "14:00" && x.checkInPlace === "head" && x.checkInDistanceM === null, err(r));
  DP.checkOutDirect(ARJUN, T("a"), local("2026-11-26", "18:40"));
  const y = rec(ARJUN, "2026-11-26");
  check("C2", "checked out at 18:40, the check-in's place, not flagged", y?.checkOut === "18:40" && y.checkOutPlace === "head" && y.flagged === false, j(y));
  now = fresh("2026-11-28"); now = local("2026-11-28");
  check("C3", "on a Saturday (28 Nov): refused as the old path refuses a weekend", /weekend|no attendance/i.test(err(DP.checkInDirect(ARJUN, "office", "head", T("a"), now))));
}

// ---------- D ----------
section("D. Nothing else moved");
{ fresh("2026-12-10");
  const at = L.checkInAt(ARJUN, "office", null, T("a"), "head");
  check("D1", "the place check is unchanged: checkInAt without a reading still refuses (no-location), nothing written", !at.ok && at.code === "no-location" && rec(ARJUN, "2026-12-10") === null, err(at));
  check("D2", "...and the shift path's shiftCheckInAt too", SP.shiftCheckInAt(ARJUN, "office", null, T("a"), "head").code === "no-location");
  check("D3", "judgePlace still measures: 40 m north of the head office is inside", L.judgePlace({ lat: 28.4523 + 40 / 111195.08, lng: 77.0723, accuracyM: 20 }, L.placesFor(ARJUN), "head").ok === true);
  const before = snapshot();
  DP.directPlaceFor(ARJUN); DP.directPlaceFor(ARJUN, "head"); DP.directPlaceFor(ARJUN, "nowhere");
  check("D4", "directPlaceFor reads only: nothing written", snapshot() === before);
  const pages = [{ label: "Mark attendance", group: "My work", href: "attendance/mark-attendance.html" }, { label: "My attendance", group: "My work", href: "attendance/my-attendance.html" }];
  const said = NV.novaAnswer("Have I checked in?", { userId: ARJUN, now: NOW, pages, help: [], waiting: {} });
  check("D5", "Nova: \"You haven't checked in yet ... Check in with one press on the Mark attendance page.\", nothing about the location, Open Mark attendance linked",
    said.intent === "attendance" && /Check in on your dashboard\.$/.test(said.text) /* MG1 (behaviour; was "Check in with one press on the Mark attendance page.": CI2 ruling 3) */ && !/location/i.test(said.text) && said.links.some((l) => l.label === "Check in on your dashboard") /* CI2 (behaviour; was "Open Mark attendance": CI1 ruling item 2) */, j(said));
  DP.checkInDirect(ARJUN, "office", "head", T("a"), clock("2026-12-10"));
  const after = NV.novaAnswer("Have I checked in?", { userId: ARJUN, now: NOW, pages, help: [], waiting: {} });
  check("D6", "Nova once checked in: \"You checked in at 14:00.\" (unchanged)", /^You checked in at 14:00\.$/.test(after.text), after.text);
}

console.log(`\n${passed} passed, ${failed} failed`);