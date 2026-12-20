// usage: node fx1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// FX1: fixes (docs/core-hr.md, docs/check-in.md, docs/nova.md).
//   A  no new permission: 160 in 58 modules as CH1 left them; the audit kind of the Admin's Nova voice switch
//   B  the employee form's edits reach Job history: recordFormEdit writes one APPLIED entry per field that really changed (dated today,
//      "Edited on the employee form", recorded by the editor); nothing for an unchanged field; never a pending entry; no audit event of
//      its own; employmentOn() answers for a form edit; a person created on the form records nothing; stored records are never rewritten
//   C  the home radius has one source, HR's check-in settings (data/place-settings.js, Home radius): the older locations code reads it,
//      150 only if it can't be read; no stored record changes
//   D  data/nova-settings.js: "Voice for Nova" is on until an Admin turns it off; only settings:edit changes it; only that is audited
// Every clock is 14:00 India time, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const S = await import("./js/data/store.js");
const EH = await import("./js/data/employment-history.js");
const L = await import("./js/data/locations-store.js");
const PS = await import("./js/data/place-settings.js");
const NS = await import("./js/data/nova-settings.js");
const AU = await import("./js/data/audit-trail.js");
const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return date; };
const fresh = (date = "2026-12-10") => { mem.clear(); clock(date); S.getAllUsers(); };
const snapshot = () => j([...mem.entries()].sort());
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const events = () => box("audit-trail")?.events ?? [];
const kinds = () => events().map((e) => e.kind);
// what the employee form does on Save changes for an existing person: the five job fields as they are, the store's edit, then the record
const formEdit = (actor, id, fields) => {
  const before = EH.employmentNow(S.getUser(id));
  const r = S.updateUser(actor, id, fields);
  return { r, rec: r.ok ? EH.recordFormEdit(actor, id, before) : null };
};
const list = () => box("employment-history")?.list ?? [];

section("A  no new permission; the audit kind");
fresh();
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("A1", "still 173 permissions in 67 modules: Admin 168, HR 102, Finance 76, Employee 43, IT 58", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j([PM.ALL_PERMISSIONS.length, Object.keys(PM.PERMISSIONS).length, counts]));
check("A2", "the audit kind nova-voice-changed exists with a label", AU.AUDIT_KINDS.includes("nova-voice-changed") && Boolean(AU.AUDIT_LABEL["nova-voice-changed"]));

section("B  the employee form's edits reach Job history");
fresh();
const startUsers = box("users");
const s0 = snapshot();
check("B1", "nothing before any edit: no history is stored; reading writes nothing", box("employment-history") === null && (EH.employmentOn(ROHAN, "2026-12-10"), EH.jobHistoryFor(PRIYA, ROHAN), snapshot() === s0));
let e = formEdit(AARAV, ROHAN, { phone: "+91 98100 12345" });
check("B2", "a form save that changes none of the five fields writes no history", e.r.ok && e.rec.ok && e.rec.recorded.length === 0 && box("employment-history") === null, j(e.rec));
const oldDesig = S.getUser(ROHAN).designation, oldDept = S.getUser(ROHAN).department;
e = formEdit(AARAV, ROHAN, { designation: "Team Lead" });
let rows = list();
check("B3", "a changed designation is ONE applied entry: from the old, to the new, today, recorded by the editor, reason \"Edited on the employee form\"",
  e.rec.ok && e.rec.recorded.length === 1 && rows.length === 1 && rows[0].field === "designation" && rows[0].from === oldDesig && rows[0].to === "Team Lead" && rows[0].effective === "2026-12-10"
  && rows[0].status === "applied" && rows[0].recordedBy === AARAV && rows[0].reason === "Edited on the employee form" && Boolean(rows[0].appliedAt) && rows[0].id === "EH-1", j(rows));
check("B4", "its history reads recorded, applied; there is no pending entry", j(rows[0].history.map((h) => h.what)) === j(["recorded", "applied"]) && rows.every((c) => c.status === "applied"));
check("B5", "employmentOn answers for the form edit: the old designation before today, the new one from today", EH.employmentOn(ROHAN, "2026-12-09").designation === oldDesig && EH.employmentOn(ROHAN, "2026-12-10").designation === "Team Lead" && EH.employmentOn(ROHAN, "2026-12-10").department === oldDept);
check("B6", "the entry shows in Rohan's Job history for HR, and for Rohan", (EH.jobHistoryFor(PRIYA, ROHAN) ?? []).some((c) => c.id === "EH-1") && (EH.jobHistoryFor(ROHAN, ROHAN) ?? []).some((c) => c.id === "EH-1"));
check("B7", "the function writes no audit event of its own (the form's save and its audit are as before)", !kinds().some((k) => k.startsWith("job-change")), j(kinds()));
// the whole record again with one real change among unchanged fields (what the form really sends)
const whole = { ...S.getUser(ROHAN) };
e = formEdit(AARAV, ROHAN, { ...whole, department: "SAL" });
rows = list();
check("B8", "the whole record sent with one change: only that field is logged (unchanged fields are not)", e.rec.recorded.length === 1 && rows.length === 2 && rows[1].field === "department" && rows[1].from === oldDept && rows[1].to === "SAL" && rows[1].id === "EH-2", j(rows.map((c) => [c.id, c.field])));
e = formEdit(AARAV, ROHAN, { location: "Remote", employmentType: "Contract", reportingManagerId: KABIR, designation: "Senior Software Engineer" });
rows = list();
check("B9", "several fields in one save: one entry each, in order, all today and applied", e.rec.recorded.length === 4 && rows.length === 6 && j(rows.slice(2).map((c) => c.field).sort()) === j(["designation", "employmentType", "office", "reportingManager"])
  && rows.slice(2).every((c) => c.status === "applied" && c.effective === "2026-12-10" && c.reason === "Edited on the employee form") && j(rows.map((c) => c.id)) === j(["EH-1", "EH-2", "EH-3", "EH-4", "EH-5", "EH-6"]), j(rows.map((c) => [c.id, c.field, c.from, c.to])));
const mgr = rows.find((c) => c.field === "reportingManager");
check("B10", "the manager is kept by id (to = the new manager's id)", mgr.to === KABIR && S.getUser(ROHAN).reportingManagerId === KABIR, j(mgr));
e = formEdit(AARAV, ROHAN, { reportingManagerId: null });
rows = list();
check("B11", "clearing the manager is one entry with to null and from the old id", e.rec.recorded.length === 1 && rows.at(-1).field === "reportingManager" && rows.at(-1).from === KABIR && rows.at(-1).to === null, j(rows.at(-1)));
const histBefore = j(box("employment-history"));
e = formEdit(AARAV, ROHAN, { designation: S.getUser(ROHAN).designation });
check("B12", "saving the same values again writes nothing at all", e.rec.recorded.length === 0 && list().length === 7 && j(box("employment-history")) === histBefore);
check("B13", "no entry was ever pending, and earlier entries were never rewritten", list().every((c) => c.status === "applied") && list()[0].to === "Team Lead" && list()[0].id === "EH-1");
// HR's dated change keeps its own rules next to a form edit
fresh();
formEdit(AARAV, ROHAN, { designation: "Team Lead" });
const hr = EH.recordJobChange(PRIYA, ROHAN, { field: "designation", to: "Senior Software Engineer", effective: "2026-12-05", reason: "Back-dated correction" }, "2026-12-10");
check("B14", "HR can't back-date a change to before a form edit that already took effect (the existing rule now sees form edits)", !hr.ok && /later change/i.test(hr.error), j(hr));
// the form shows a default for an empty Work location / Employment type: saving that default is not an edit (the form names what was touched)
fresh();
{
  const b = EH.employmentNow(S.getUser(ROHAN));
  S.updateUser(AARAV, ROHAN, { location: "Head office", employmentType: "Full-time", designation: "Team Lead" });
  const one = EH.recordFormEdit(AARAV, ROHAN, b, ["designation"]);
  check("B17", "only the fields the editor touched are logged: location and type changed on the record by the form's defaults, designation touched: ONE entry", one.recorded.length === 1 && list().length === 1 && list()[0].field === "designation", j(list().map((c) => c.field)));
  const none2 = EH.recordFormEdit(AARAV, ROHAN, b, []);
  check("B18", "an empty touched list logs nothing", none2.recorded.length === 0 && list().length === 1);
}
// a person created on the form: nothing before, nothing recorded
fresh();
const created = S.addUser(AARAV, { name: "Test Person", email: "test.person@example.com", department: "ENG", designation: "Software Engineer", role: "emp", status: "active", dateOfJoining: "10 Dec 2026", employmentType: "Full-time", location: "Head office" });
const none = EH.recordFormEdit(AARAV, created.record.id, null);
check("B15", "a new employee records nothing (the form doesn't call it, and with no 'before' it writes nothing)", created.ok && none.ok && none.recorded.length === 0 && box("employment-history") === null, j(none));
check("B16", "a person who isn't on record records nothing", EH.recordFormEdit(AARAV, "EMP-9999", { designation: "x" }).recorded.length === 0 && box("employment-history") === null);

section("C  the home radius: one number, HR's");
fresh();
const HOME = { address: "12 Palm Grove, Gurugram", lat: 28.4595, lng: 77.0266 };
const north = (p, m) => ({ lat: p.lat + m / 111194.93, lng: p.lng, accuracyM: 5 });
L.setHomeEligible(PRIYA, ARJUN, true);
L.setOwnHome(ARJUN, "permanent", HOME);
const homesBefore = mem.get("officeos:home-locations");
check("C1", "HR's Home radius is 100 m until HR changes it, and the locations code reads that number (homeRadiusM)", PS.placeSettings().radius.home === 100 && L.homeRadiusM() === 100);
check("C2", "the old fixed number stays exported, only as the fallback", L.HOME_RADIUS_M === 150);
check("C3", "placesFor gives the home the same radius: 100", L.placesFor(ARJUN).find((p) => p.place === "homePermanent")?.radiusM === 100);
check("C4", "99 m from home counts, 101 m is outside (it was 149 and 151 when the number was 150)", L.checkPlace(north(HOME, 99), ARJUN).ok && L.checkPlace(north(HOME, 101), ARJUN).reason === "101 m from your permanent home", j(L.checkPlace(north(HOME, 101), ARJUN)));
const saved = PS.savePlaceSettings(PRIYA, { radius: { home: 200 } });
check("C5", "HR saves Home radius 200 m: the locations code follows at once", saved.ok && L.homeRadiusM() === 200 && L.placesFor(ARJUN).find((p) => p.place === "homePermanent")?.radiusM === 200 && L.checkPlace(north(HOME, 199), ARJUN).ok && !L.checkPlace(north(HOME, 201), ARJUN).ok);
check("C6", "no stored home record was changed by any of this", mem.get("officeos:home-locations") === homesBefore);
// a stored setting that can't be read as a radius: 150 is the fallback (an unreadable value, not a missing one)
const raw = JSON.parse(mem.get("officeos:place-settings"));
const wasSaved = j(raw);
raw.radius.home = "wide";
mem.set("officeos:place-settings", JSON.stringify(raw));
check("C7", "if the setting can't be read as a number, 150 is used", L.homeRadiusM() === 150 && L.placesFor(ARJUN).find((p) => p.place === "homePermanent")?.radiusM === 150, String(L.homeRadiusM()));
mem.set("officeos:place-settings", wasSaved);
check("C8", "the temporary kind uses the Home radius too (one number for both homes)", (L.setOwnHome(ARJUN, "temporary", { address: "4 Lake View, Pune", lat: 18.52, lng: 73.85 }), L.placesFor(ARJUN).filter((p) => p.place.startsWith("home")).every((p) => p.radiusM === 200)));

section("D  Voice for Nova (the Admin's switch)");
fresh();
const d0 = snapshot();
check("D1", "on by default, and reading it stores nothing", NS.novaVoiceEnabled() === true && snapshot() === d0 && box("nova-settings") === null);
check("D2", "only settings:edit may change it: the Admin yes; HR, Finance, an employee, a manager and nobody (no id) no", NS.mayChangeNovaSettings(AARAV) && !NS.mayChangeNovaSettings(PRIYA) && !NS.mayChangeNovaSettings(KABIR) && !NS.mayChangeNovaSettings(ARJUN) && !NS.mayChangeNovaSettings(SNEHA) && !NS.mayChangeNovaSettings(null));
const refused = NS.setNovaVoice(PRIYA, false);
check("D3", "HR is refused in words and nothing is stored or audited", !refused.ok && /Admin/.test(refused.error) && NS.novaVoiceEnabled() === true && box("nova-settings") === null && !kinds().includes("nova-voice-changed"), j(refused));
const off = NS.setNovaVoice(AARAV, false);
check("D4", "the Admin turns it off: stored, off for everyone, ONE audit event naming who and what", off.ok && off.voice === false && NS.novaVoiceEnabled() === false && j(box("nova-settings")) === j({ version: 1, voice: false })
  && events().filter((x) => x.kind === "nova-voice-changed").length === 1 && events().at(-1).actorId === AARAV && /off/.test(events().at(-1).detail), j(events().at(-1)));
const again = NS.setNovaVoice(AARAV, false);
check("D5", "turning it off again changes and audits nothing", again.ok && events().filter((x) => x.kind === "nova-voice-changed").length === 1);
NS.setNovaVoice(AARAV, true);
check("D6", "turning it on is audited too, and the switch reads on again", NS.novaVoiceEnabled() === true && events().filter((x) => x.kind === "nova-voice-changed").length === 2 && /on/.test(events().at(-1).detail));
check("D7", "no event carries any words someone said (the detail is the switch only)", events().filter((x) => x.kind === "nova-voice-changed").every((x) => /^Voice for Nova turned (on|off)\.$/.test(x.detail)));
mem.set("officeos:nova-settings", "{not json");
check("D8", "a damaged stored value reads as the default (on), never an error", NS.novaVoiceEnabled() === true);

console.log(`\nfx1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);